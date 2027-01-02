<?php
/* Gedeelde onderdelen van de accounts en de inschrijving (/inschrijven): antwoorden, instellingen, database, sessies, limieten en mail.
   De databasegegevens staan NIET hier, maar in private/loveandsex-config.php naast de openbare map. */
declare(strict_types=1);
require __DIR__ . '/mails.php';

const COOKIE = 'las_sessie';
const COOKIE_PENDING = 'las_wacht';
const COOKIE_YOUNG = 'las_later';
const COOKIE_PATH = '/preview/';
const TERMS = '2026-12-24';
const OPENING_WACHT = 7 * 86400; /* zo lang kun je een inschrijving bevestigen */
const TABLE = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
const WEET_TIJD = 365 * 86400; /* wat een personage van je weet, wissen we na een jaar vanzelf */
const TEL_DAGEN = 400; /* zo lang bewaren we de tellingen van tellen.php */
const WEKEN = 12; /* zo veel weken laten we zien; wat ouder is, verdwijnt */
const COMPANIONS = ['sophie', 'romy', 'malik', 'amara', 'ravi', 'yuna', 'mateo', 'samira'];
const MOODS = ['verras', 'rust', 'spanning', 'lachen'];

/* Een fout die de bezoeker mag zien. */
final class Refused extends Exception
{
    public function __construct(public int $status, public string $error, string $message, public ?string $field = null)
    {
        parent::__construct($message);
    }
}

/* Stuurt het antwoord, en laat daarna pas de mail versturen: zo is het tempo altijd gelijk. */
function answer(array $data, int $status = 200, ?callable $after = null): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    if ($after) {
        foreach (['litespeed_finish_request', 'fastcgi_finish_request'] as $finish) {
            if (function_exists($finish)) {
                $finish();
                break;
            }
        }
        $after();
    }
    exit;
}

function text(array $in, string $key, int $max = 200): string
{
    $value = $in[$key] ?? '';
    if (!is_string($value) || strlen($value) > $max * 4 || !mb_check_encoding($value, 'UTF-8') || mb_strlen($value) > $max) {
        throw new Refused(400, 'input', 'Dit is te lang of niet leesbaar.', $key);
    }
    return $value;
}

function email(array $in): string
{
    $mail = mb_strtolower(trim(text($in, 'mail', 190)));
    if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) {
        throw new Refused(400, 'input', 'Vul een geldig e-mailadres in, zoals naam@voorbeeld.nl.', 'mail');
    }
    return $mail;
}

function config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }
    /* preview/api/lib.php -> preview -> httpdocs -> map daarnaast */
    $file = getenv('LAS_CONFIG') ?: dirname(__DIR__, 3) . '/private/loveandsex-config.php';
    if (!@is_file($file) || !@is_readable($file)) {
        throw new Refused(503, 'setup', 'Accounts zijn nog niet aangesloten: het instellingenbestand is niet gevonden.');
    }
    $config = include $file;
    foreach (['db_host', 'db_name', 'db_user', 'db_pass'] as $key) {
        if (!is_array($config) || !is_string($config[$key] ?? null) || $config[$key] === '') {
            $config = null;
            throw new Refused(503, 'setup', "Accounts zijn nog niet aangesloten: $key ontbreekt in het instellingenbestand.");
        }
    }
    return $config;
}

/* De inschrijvingen zijn voor wie de login van /preview heeft: dat wachtwoord heeft alleen de eigenaar.
   De server vraagt daarom eerst zelf, zonder wachtwoord, zijn eigen adres op. Alleen als dat wordt geweigerd (401) staat het slot er echt op,
   en is wie hier binnenkomt er dus langs gekomen. Verdwijnt het slot, bijvoorbeeld bij de lancering, dan ziet niemand de lijst meer.
   REMOTE_USER is geen bewijs: die kan een bezoeker zonder slot zelf invullen. Het verzoek is een GET, en die weigert index.php meteen (405), dus dit kan niet rondzingen. */
function preview_locked(): bool
{
    $site = config()['site_url'] ?? 'https://loveandsex.nl/preview/';
    if (parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST) !== parse_url($site, PHP_URL_HOST)
        || str_starts_with($site, 'https:') && in_array(strtolower($_SERVER['HTTPS'] ?? ''), ['', 'off'], true)) {
        return false;
    }
    $c = curl_init("{$site}api/index.php?do=inschrijvingen");
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => false, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 8]);
    curl_exec($c);
    $status = curl_getinfo($c, CURLINFO_RESPONSE_CODE);
    if ($status !== 401) {
        error_log("LAS inschrijvingen: het slot op /preview gaf $status in plaats van 401");
    }
    return $status === 401;
}

function db(): PDO
{
    static $db = null;
    if ($db) {
        return $db;
    }
    $c = config();
    [$host, $port] = array_pad(explode(':', $c['db_host'], 2), 2, '');
    try {
        $db = new PDO(
            "mysql:host=$host;" . (ctype_digit($port) ? "port=$port;" : '') . "dbname={$c['db_name']};charset=utf8mb4",
            $c['db_user'],
            $c['db_pass'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false]
        );
    } catch (PDOException $e) {
        error_log('LAS database: code ' . $e->getCode());
        throw new Refused(503, 'setup', 'Accounts zijn nog niet aangesloten: de database is niet bereikbaar. Klopt wat er in het instellingenbestand staat?');
    }
    schema($db);
    return $db;
}

/* Maakt de tabellen de eerste keer vanzelf aan. Tijden zijn seconden sinds 1970. */
function schema(PDO $db): void
{
    if ($db->query("SHOW TABLES LIKE 'las_meta'")->fetch()) {
        if ((int) $db->query('SELECT MAX(version) FROM las_meta')->fetchColumn() < 12) {
            upgrade($db);
        }
        return;
    }
    foreach ([
        'CREATE TABLE IF NOT EXISTS las_users (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, email VARCHAR(190) NOT NULL UNIQUE, name VARCHAR(16) NOT NULL,
            mood VARCHAR(16) NOT NULL, door VARCHAR(16) NOT NULL, pass_hash VARCHAR(255) NOT NULL, pending_hash CHAR(64) NULL,
            adult_at BIGINT NOT NULL, terms VARCHAR(16) NOT NULL, remember_at BIGINT NULL, created_at BIGINT NOT NULL,
            confirmed_at BIGINT NULL, last_login BIGINT NULL)',
        'CREATE TABLE IF NOT EXISTS las_sessions (
            hash CHAR(64) PRIMARY KEY, user_id INT UNSIGNED NOT NULL, created_at BIGINT NOT NULL, expires_at BIGINT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES las_users(id) ON DELETE CASCADE)',
        'CREATE TABLE IF NOT EXISTS las_tokens (
            hash CHAR(64) PRIMARY KEY, user_id INT UNSIGNED NOT NULL, kind VARCHAR(8) NOT NULL, expires_at BIGINT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES las_users(id) ON DELETE CASCADE)',
        'CREATE TABLE IF NOT EXISTS las_contacts (
            user_id INT UNSIGNED NOT NULL, companion VARCHAR(16) NOT NULL, messages INT UNSIGNED NOT NULL, last_at BIGINT NOT NULL,
            PRIMARY KEY (user_id, companion), FOREIGN KEY (user_id) REFERENCES las_users(id) ON DELETE CASCADE)',
        'CREATE TABLE IF NOT EXISTS las_credits (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id INT UNSIGNED NOT NULL, amount INT NOT NULL, reason VARCHAR(40) NOT NULL,
            created_at BIGINT NOT NULL, FOREIGN KEY (user_id) REFERENCES las_users(id) ON DELETE CASCADE)',
        'CREATE TABLE IF NOT EXISTS las_attempts (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, bucket CHAR(64) NOT NULL, at BIGINT NOT NULL, INDEX (bucket, at), INDEX (at))',
        'CREATE TABLE IF NOT EXISTS las_meta (version INT NOT NULL)',
    ] as $sql) {
        $db->exec($sql . TABLE);
    }
    upgrade($db);
}

/* Versie 2: wanneer de leeftijd is gecontroleerd. De geboortedatum zelf wordt nooit bewaard.
   Versie 3: de AI-chat. Alleen aantallen en tijden, nooit tekst en nooit met welk personage.
   Versie 4: gratis en betaalde credits apart, en de potjes voor de AI-kosten. Alles van voor die tijd, ook de testcredits, telt als gratis.
   Sinds 25 december 2026 geven we geen gratis credits meer. las_gifts (codes van wie ze kreeg) loopt vanzelf leeg, zie clean_up().
   Versie 5: bestellingen en abonnementen. Wist iemand het account, dan blijft de bestelling zonder naam staan voor de boekhouding.
   Versie 6: de lijst voor de opening, van de openbare pagina. Staat los van de accounts.
   Versie 7: Avond voor drie (samen.php): de lopende avonden, welke avond iemand heeft gekocht, en de knop voor ronde 4.
   Versie 8: de kaarten die de eigenaar zelf maakt (kaartenbeheer.php).
   Versie 11: wat een personage de volgende avond nog mag weten (weet.php). weet_uit: vraag er niet meer naar.
   Versie 12: tellingen per stap naar de kassa (tellen.php), en of iemand het maximum per maand zelf koos (pay_max_at).
   Versie 9: berichten per week, voor de balkjes bij Ontmoetingen. weken_at is de toestemming daarvoor; wie alleen de oude telling aanzette, wordt niet per week geteld. */
function upgrade(PDO $db): void
{
    $columns = function (string $table, array $list) use ($db) {
        foreach ($list as $column) {
            try {
                $db->exec("ALTER TABLE $table ADD COLUMN $column");
            } catch (PDOException $e) {
                if (($e->errorInfo[1] ?? 0) !== 1060) { /* 1060: de kolom is er al, een ander verzoek was eerder */
                    throw $e;
                }
            }
        }
    };
    $columns('las_users', ['age_checked_at BIGINT NULL AFTER adult_at', 'ai_ok VARCHAR(40) NULL', 'chat_session CHAR(64) NULL', 'chat_at BIGINT NULL']);
    $columns('las_credits', ["kind VARCHAR(8) NOT NULL DEFAULT 'gratis'", 'ref VARCHAR(80) NULL UNIQUE']);
    $db->exec("CREATE TABLE IF NOT EXISTS las_ai_calls (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id INT UNSIGNED NOT NULL, nr VARCHAR(40) NOT NULL, net CHAR(64) NOT NULL,
        state VARCHAR(8) NOT NULL, at BIGINT NOT NULL, UNIQUE (user_id, nr), INDEX (user_id, at), INDEX (net, at), INDEX (state, at),
        FOREIGN KEY (user_id) REFERENCES las_users(id) ON DELETE CASCADE)" . TABLE);
    $db->exec('CREATE TABLE IF NOT EXISTS las_ai_days (
        day DATE PRIMARY KEY, calls INT UNSIGNED NOT NULL DEFAULT 0, failed INT UNSIGNED NOT NULL DEFAULT 0,
        tokens_in BIGINT UNSIGNED NOT NULL DEFAULT 0, tokens_out BIGINT UNSIGNED NOT NULL DEFAULT 0)' . TABLE);
    $columns('las_ai_calls', ["kind VARCHAR(8) NOT NULL DEFAULT 'gratis'", 'held INT NOT NULL DEFAULT 0', 'cost INT NOT NULL DEFAULT 0']);
    $columns('las_ai_days', ['free BIGINT NOT NULL DEFAULT 0', 'cost BIGINT NOT NULL DEFAULT 0']);
    $db->exec('CREATE TABLE IF NOT EXISTS las_ai_pot (naam VARCHAR(8) PRIMARY KEY, rest BIGINT NOT NULL)' . TABLE);
    $db->exec("INSERT IGNORE INTO las_ai_pot VALUES ('betaald', 0)");
    $db->exec('CREATE TABLE IF NOT EXISTS las_gifts (hash CHAR(64) PRIMARY KEY, at BIGINT NOT NULL, INDEX (at))' . TABLE);
    $columns('las_users', ['pay_max INT NOT NULL DEFAULT 30']);
    $db->exec("CREATE TABLE IF NOT EXISTS las_orders (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, nr CHAR(32) NOT NULL UNIQUE, user_id INT UNSIGNED NULL, pack TINYINT NULL, credits INT NOT NULL, cents INT NOT NULL,
        monthly TINYINT NOT NULL, provider VARCHAR(16) NOT NULL, ref VARCHAR(120) NOT NULL UNIQUE, test TINYINT NOT NULL, state VARCHAR(8) NOT NULL,
        created_at BIGINT NOT NULL, agreed_at BIGINT NULL, checked_at BIGINT NOT NULL DEFAULT 0, paid_at BIGINT NULL, INDEX (user_id, state),
        FOREIGN KEY (user_id) REFERENCES las_users(id) ON DELETE SET NULL)" . TABLE);
    $db->exec("CREATE TABLE IF NOT EXISTS las_abos (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id INT UNSIGNED NULL, pack TINYINT NOT NULL, provider VARCHAR(16) NOT NULL, ref VARCHAR(120) NOT NULL UNIQUE,
        test TINYINT NOT NULL, state VARCHAR(8) NOT NULL, created_at BIGINT NOT NULL, ends_at BIGINT NULL,
        FOREIGN KEY (user_id) REFERENCES las_users(id) ON DELETE SET NULL)" . TABLE);
    $db->exec('CREATE TABLE IF NOT EXISTS las_opening (
        email VARCHAR(190) PRIMARY KEY, code CHAR(64) NOT NULL UNIQUE, consent VARCHAR(16) NOT NULL, asked_at BIGINT NOT NULL,
        confirmed_at BIGINT NULL, INDEX (confirmed_at, asked_at))' . TABLE);
    $db->exec("CREATE TABLE IF NOT EXISTS las_avonden (
        id CHAR(32) PRIMARY KEY, link CHAR(64) NULL UNIQUE, code CHAR(64) NULL UNIQUE, token_n CHAR(64) NOT NULL, token_d CHAR(64) NULL,
        naam_n VARCHAR(16) NOT NULL, naam_d VARCHAR(16) NULL, stand TEXT NOT NULL, rev INT UNSIGNED NOT NULL, betaald TINYINT NOT NULL,
        created_at BIGINT NOT NULL, op BIGINT NOT NULL, INDEX (op))" . TABLE);
    $db->exec('CREATE TABLE IF NOT EXISTS las_bezit (
        user_id INT UNSIGNED NOT NULL, wat VARCHAR(16) NOT NULL, hoe VARCHAR(8) NOT NULL, created_at BIGINT NOT NULL,
        PRIMARY KEY (user_id, wat), FOREIGN KEY (user_id) REFERENCES las_users(id) ON DELETE CASCADE)' . TABLE);
    $db->exec('CREATE TABLE IF NOT EXISTS las_schakelaars (naam VARCHAR(16) PRIMARY KEY, aan TINYINT NOT NULL)' . TABLE);
    $columns('las_orders', ["wat VARCHAR(8) NOT NULL DEFAULT 'vonken'"]);
    $db->exec('CREATE TABLE IF NOT EXISTS las_kaarten (
        code VARCHAR(16) PRIMARY KEY, ronde VARCHAR(8) NOT NULL, stapel VARCHAR(8) NOT NULL, velden TEXT NOT NULL, teken VARCHAR(8) NOT NULL,
        weg TINYINT NOT NULL, created_at BIGINT NOT NULL)' . TABLE);
    $columns('las_users', ['weken_at BIGINT NULL']);
    $db->exec('CREATE TABLE IF NOT EXISTS las_weken (
        user_id INT UNSIGNED NOT NULL, companion VARCHAR(16) NOT NULL, week DATE NOT NULL, messages INT UNSIGNED NOT NULL,
        PRIMARY KEY (user_id, companion, week), INDEX (week), FOREIGN KEY (user_id) REFERENCES las_users(id) ON DELETE CASCADE)' . TABLE);
    $db->exec('CREATE TABLE IF NOT EXISTS las_dozen (
        id CHAR(32) PRIMARY KEY, token_n CHAR(64) NOT NULL UNIQUE, token_d CHAR(64) NOT NULL UNIQUE, naam_n VARCHAR(16) NOT NULL, naam_d VARCHAR(16) NOT NULL,
        kaarten TEXT NOT NULL, created_at BIGINT NOT NULL, op BIGINT NOT NULL, INDEX (op))' . TABLE);
    $columns('las_users', ['weet_uit BIGINT NULL']);
    $db->exec('CREATE TABLE IF NOT EXISTS las_weet (
        user_id INT UNSIGNED NOT NULL, companion VARCHAR(16) NOT NULL, groep VARCHAR(16) NOT NULL, zin VARCHAR(32) NOT NULL, consent VARCHAR(16) NOT NULL,
        at BIGINT NOT NULL, gezien TINYINT NOT NULL DEFAULT 0, PRIMARY KEY (user_id, companion, groep), INDEX (at),
        FOREIGN KEY (user_id) REFERENCES las_users(id) ON DELETE CASCADE)' . TABLE);
    $db->exec('CREATE TABLE IF NOT EXISTS las_tel (
        dag DATE NOT NULL, test TINYINT NOT NULL, wat VARCHAR(8) NOT NULL, stap VARCHAR(12) NOT NULL, n INT UNSIGNED NOT NULL, PRIMARY KEY (dag, test, wat, stap))' . TABLE);
    $columns('las_users', ['pay_max_at BIGINT NULL']);
    /* Wie al iets anders dan de standaard had, koos dat zelf. */
    $db->exec('UPDATE las_users SET pay_max_at = created_at WHERE pay_max <> 30 AND pay_max_at IS NULL');
    $db->exec('INSERT INTO las_meta (version) VALUES (12)');
}

function run(string $sql, array $values = []): PDOStatement
{
    $q = db()->prepare($sql);
    $q->execute($values);
    return $q;
}

function token(): string
{
    return bin2hex(random_bytes(32));
}

function hashed(string $token): string
{
    return hash('sha256', $token);
}

/* Telt pogingen. IP- en e-mailadressen staan alleen als onomkeerbare code in de tabel. */
function limit(string $what, string $who, int $max, int $seconds): string
{
    $bucket = hash_hmac('sha256', "$what|$who", 'las|' . config()['db_pass']);
    run('INSERT INTO las_attempts (bucket, at) VALUES (?, ?)', [$bucket, time()]);
    if ((int) run('SELECT COUNT(*) FROM las_attempts WHERE bucket = ? AND at > ?', [$bucket, time() - $seconds])->fetchColumn() > $max) {
        throw new Refused(429, 'wait', 'Dat waren veel pogingen achter elkaar. Wacht even en probeer het straks opnieuw.');
    }
    return $bucket;
}

function forget(string $bucket): void
{
    run('DELETE FROM las_attempts WHERE bucket = ?', [$bucket]);
}

function ip(): string
{
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '');
}

function cookie(string $name, string $value, int $expires): void
{
    setcookie($name, $value, ['expires' => $expires, 'path' => COOKIE_PATH, 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']);
}

function start_session(int $user, bool $stay): void
{
    if (is_string($_COOKIE[COOKIE] ?? null)) {
        run('DELETE FROM las_sessions WHERE hash = ?', [hashed($_COOKIE[COOKIE])]);
    }
    $token = token();
    $end = time() + ($stay ? 30 * 86400 : 12 * 3600);
    run('INSERT INTO las_sessions VALUES (?, ?, ?, ?)', [hashed($token), $user, time(), $end]);
    run('UPDATE las_users SET last_login = ? WHERE id = ?', [time(), $user]);
    cookie(COOKIE, $token, $stay ? $end : 0);
}

/* Zonder gecontroleerde leeftijd kan een account alleen dat nog doen, of gegevens ophalen en wissen. */
function user(bool $any_age = false): array
{
    $token = $_COOKIE[COOKIE] ?? null;
    $user = is_string($token) ? run(
        'SELECT u.* FROM las_sessions s JOIN las_users u ON u.id = s.user_id WHERE s.hash = ? AND s.expires_at > ? AND u.confirmed_at IS NOT NULL',
        [hashed($token), time()]
    )->fetch() : false;
    if (!$user) {
        throw new Refused(401, 'login', 'Je bent niet ingelogd.');
    }
    if (!$any_age && $user['age_checked_at'] === null) {
        throw new Refused(403, 'age', 'Vul eerst eenmalig je geboortedatum in.');
    }
    return $user;
}

/* Controleert de geboortedatum. Die wordt alleen hier gebruikt: niet bewaard en niet in een logboek gezet.
   Na een leeftijd onder de 18 helpt een andere datum invullen een dag lang niet. */
function check_age(array $in, ?int $user = null): void
{
    $young = new Refused(403, 'young', 'LoveAndSex.nl is alleen voor mensen van 18 jaar en ouder.');
    $bucket = $user ? hash_hmac('sha256', "young|$user", 'las|' . config()['db_pass']) : '';
    if (isset($_COOKIE[COOKIE_YOUNG]) || $user && run('SELECT 1 FROM las_attempts WHERE bucket = ? AND at > ?', [$bucket, time() - 86400])->fetch()) {
        throw $young;
    }
    $born = is_array($in['geboren'] ?? null) ? array_map(fn ($k) => is_int($in['geboren'][$k] ?? null) ? $in['geboren'][$k] : 0, ['dag', 'maand', 'jaar']) : [0, 0, 0];
    [$day, $month, $year] = $born;
    $zone = new DateTimeZone('Europe/Amsterdam');
    $today = new DateTimeImmutable('today', $zone);
    if ($year < 1900 || $year > 9999 || !checkdate($month, $day, $year) || ($date = new DateTimeImmutable(sprintf('%04d-%02d-%02d', $year, $month, $day), $zone)) > $today) {
        throw new Refused(400, 'input', 'Deze datum bestaat niet. Kijk nog even naar de ringen.', 'geboren');
    }
    if ($date->diff($today)->y < 18) {
        cookie(COOKIE_YOUNG, '1', time() + 86400);
        if ($user) {
            run('INSERT INTO las_attempts (bucket, at) VALUES (?, ?)', [$bucket, time()]);
            run('DELETE FROM las_sessions WHERE user_id = ?', [$user]);
            cookie(COOKIE, '', 1);
        }
        throw $young;
    }
}

function find_user(string $email): ?array
{
    return run('SELECT * FROM las_users WHERE email = ?', [$email])->fetch() ?: null;
}

function pass_hash(string $pass): string
{
    return password_hash($pass, defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_BCRYPT);
}

/* Even traag bij een onbekend adres, zodat het tempo niet verraadt of iemand een account heeft. */
function pass_ok(string $pass, ?string $hash): bool
{
    if ($hash === null || $hash === '') { /* leeg: een account zonder wachtwoord, zie register() */
        pass_hash($pass);
        return false;
    }
    return password_verify($pass, $hash);
}

function make_token(int $user, string $kind, int $seconds): string
{
    run('DELETE FROM las_tokens WHERE user_id = ? AND kind = ?', [$user, $kind]);
    $token = token();
    run('INSERT INTO las_tokens VALUES (?, ?, ?, ?)', [hashed($token), $user, $kind, time() + $seconds]);
    return $token;
}

function read_token(string $token, string $kind): array
{
    $user = run(
        'SELECT u.* FROM las_tokens t JOIN las_users u ON u.id = t.user_id WHERE t.hash = ? AND t.kind = ? AND t.expires_at > ?',
        [hashed($token), $kind, time()]
    )->fetch();
    if (!$user) {
        throw new Refused(410, 'token', 'Deze link is verlopen of al gebruikt.');
    }
    return $user;
}

/* De maandag van deze week, of van zo veel weken terug. */
function monday(int $back = 0): string
{
    return (new DateTimeImmutable('monday this week', new DateTimeZone('Europe/Amsterdam')))->modify("-$back weeks")->format('Y-m-d');
}

function clean_up(): void
{
    $now = time();
    run('DELETE FROM las_sessions WHERE expires_at < ?', [$now]);
    run('DELETE FROM las_tokens WHERE expires_at < ?', [$now]);
    run('DELETE FROM las_attempts WHERE at < ?', [$now - 86400]);
    run('DELETE FROM las_ai_calls WHERE at < ?', [$now - 2 * 86400]);
    run('DELETE FROM las_gifts WHERE at < ?', [$now - 365 * 86400]);
    run("DELETE FROM las_orders WHERE state IN ('open', 'mislukt') AND created_at < ?", [$now - 30 * 86400]);
    run('DELETE FROM las_users WHERE confirmed_at IS NULL AND created_at < ?', [$now - 2 * 86400]);
    run('DELETE FROM las_avonden WHERE op < ?', [$now - 2 * 86400]);
    run('DELETE FROM las_dozen WHERE op < ?', [$now - 365 * 86400]);
    run('DELETE FROM las_weken WHERE week < ?', [monday(WEKEN - 1)]);
    run('DELETE FROM las_weet WHERE at < ?', [$now - WEET_TIJD]);
    run('DELETE FROM las_tel WHERE dag < ?', [gmdate('Y-m-d', $now - TEL_DAGEN * 86400)]);
    run('DELETE FROM las_opening WHERE confirmed_at IS NULL AND asked_at < ?', [$now - OPENING_WACHT]);
}

/* De link wijst altijd naar de eigen site en staat achter een #, zodat hij niet in serverlogboeken komt. */
function link_to(string $hash): string
{
    return (config()['site_url'] ?? 'https://loveandsex.nl/preview/') . "account.html#$hash";
}

/* Een mail uit mails.php: [onderwerp, gewone tekst, HTML]. De gewone tekst gaat altijd mee, voor wie geen HTML wil of kan tonen. */
function send_mail(string $to, array $mail, string $name = 'LAS'): bool
{
    [$subject, $text, $html] = $mail;
    $address = config()['mail_from'] ?? 'noreply@loveandsex.nl';
    /* De naam moet tussen aanhalingstekens: met een punt erin is de afzender anders ongeldig en weigeren mailbedrijven de mail. */
    $from = "\"$name\" <$address>";
    if (isset(config()['mail_file'])) {
        file_put_contents(config()['mail_file'], json_encode([$to, $subject, $text, $from, $html]) . "\n", FILE_APPEND);
        return true;
    }
    $edge = 'las-' . bin2hex(random_bytes(12));
    $headers = [
        'From' => $from, 'MIME-Version' => '1.0', 'Content-Type' => "multipart/alternative; boundary=\"$edge\"", 'Auto-Submitted' => 'auto-generated',
    ];
    /* De mooiste versie staat achteraan: een mailprogramma kiest de laatste die het kent. */
    $body = '';
    foreach (['plain' => $text, 'html' => $html] as $kind => $part) {
        $body .= "--$edge\r\nContent-Type: text/$kind; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($part)) . "\r\n";
    }
    if (!@mail($to, mb_encode_mimeheader($subject, 'UTF-8', 'B'), "$body--$edge--\r\n", $headers, "-f$address")) {
        error_log('LAS mail: versturen mislukt');
        return false;
    }
    return true;
}
