<?php
/* Accounts van de preview. Alles gaat via POST met JSON: api/index.php?do=<actie>. */
declare(strict_types=1);
require __DIR__ . '/lib.php';
require __DIR__ . '/chat.php';
require __DIR__ . '/betalen.php';
require __DIR__ . '/samen.php';
require __DIR__ . '/kaartenbeheer.php';
require __DIR__ . '/weet.php';

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

function name(array $in): string
{
    $name = trim(preg_replace('/[\p{C}\s]+/u', ' ', text($in, 'naam', 40)));
    if ($name === '' || mb_strlen($name) > 16) {
        throw new Refused(400, 'input', 'Vul een naam in van 1 tot 16 tekens.', 'naam');
    }
    return $name;
}

function choice(array $in, string $key, array $options): string
{
    if (!in_array($in[$key] ?? null, $options, true)) {
        throw new Refused(400, 'input', 'Deze keuze kennen we niet.', $key);
    }
    return $in[$key];
}

function new_pass(array $in, string $key, string $email): string
{
    $pass = text($in, $key);
    $low = mb_strtolower($pass);
    if (mb_strlen($pass) < 10) {
        throw new Refused(400, 'input', 'Gebruik minstens 10 tekens. Een korte zin werkt goed.', $key);
    }
    if (count(array_unique(mb_str_split($low))) < 4 || str_contains($low, explode('@', $email)[0]) && strlen(explode('@', $email)[0]) > 3
        || preg_match('/^(1234567890?|qwertyuiop|wachtwoord|welkom|password|loveandsex)[\d!.?]*$/', $low)) {
        throw new Refused(400, 'input', 'Dit wachtwoord is te makkelijk te raden. Kies iets anders.', $key);
    }
    return $pass;
}

/* Wat er met de vonken gebeurde, nieuwste eerst: gekocht (met het bedrag van de bestelling) of gebruikt (per dag bij elkaar), en gekochte avonden. */
function overview(int $user): array
{
    $list = run("SELECT CAST(SUM(amount) AS SIGNED) AS aantal, MAX(reason) AS wat, MAX(kind) AS soort, MAX(created_at) AS op, MAX(ref) AS ref FROM las_credits WHERE user_id = ?
        GROUP BY IF(reason = 'Berichten', CONCAT('dag', FLOOR(created_at / 86400)), id) HAVING aantal <> 0 ORDER BY op DESC, MAX(id) DESC LIMIT 50", [$user])->fetchAll();
    $orders = [];
    foreach (run("SELECT provider, ref, cents, monthly, test, wat, paid_at FROM las_orders WHERE user_id = ? AND state = 'betaald' ORDER BY id DESC LIMIT 100", [$user])->fetchAll() as $o) {
        $paid = ['centen' => (int) $o['cents'], 'maand' => (bool) $o['monthly'], 'test' => (bool) $o['test']];
        $orders["{$o['provider']}:{$o['ref']}"] = $paid;
        if ($o['wat'] === 'avond') {
            $list[] = ['aantal' => 0, 'wat' => 'Avond voor drie', 'soort' => 'betaald', 'op' => (int) $o['paid_at'], 'ref' => "{$o['provider']}:{$o['ref']}"];
        }
    }
    usort($list, fn ($a, $b) => $b['op'] <=> $a['op']);
    return array_map(function ($row) use ($orders) {
        $paid = $orders[$row['ref'] ?? ''] ?? null;
        unset($row['ref']);
        return $row + ['betaald' => $paid];
    }, $list);
}

function profile(array $u): array
{
    return [
        'naam' => $u['name'], 'mail' => $u['email'], 'avond' => $u['mood'], 'deur' => $u['door'], 'wachtwoord' => $u['pass_hash'] !== '', 'sinds' => (int) $u['created_at'],
        'leeftijd' => $u['age_checked_at'] !== null, 'onthoud' => $u['remember_at'] !== null, 'credits' => balance((int) $u['id']), 'gratis' => balance((int) $u['id'], 'gratis'), 'ai' => ai_info($u), 'betalen' => pay_info($u), 'avonden' => evenings((int) $u['id']),
        'gesprekken' => run('SELECT companion AS id, messages AS berichten, last_at AS laatst FROM las_contacts WHERE user_id = ? ORDER BY last_at DESC', [$u['id']])->fetchAll(),
        'weken_aan' => $u['remember_at'] !== null && $u['weken_at'] !== null,
        'weken' => run('SELECT companion AS id, week, messages AS berichten FROM las_weken WHERE user_id = ? AND week >= ? ORDER BY week', [$u['id'], monday(WEKEN - 1)])->fetchAll(),
        'weet' => memories((int) $u['id']), 'weet_mag' => $u['weet_uit'] === null,
        'overzicht' => overview((int) $u['id']),
    ];
}

/* De lijst voor de opening, alleen voor de eigenaar en zonder account. De codes uit de mails gaan niet mee. */
function opening_list(): never
{
    if (!preview_locked()) {
        throw new Refused(403, 'open', 'Dit overzicht gaat alleen open als de site achter het wachtwoord van de preview staat. Dat kon de server nu niet vaststellen.');
    }
    clean_up();
    $list = run('SELECT email AS mail, asked_at AS op, confirmed_at AS bevestigd FROM las_opening ORDER BY asked_at DESC, email')->fetchAll();
    answer(['ok' => true, 'lijst' => $list]);
}

/* Controleert het huidige wachtwoord bij gevoelige acties. */
function check_pass(array $u, array $in): void
{
    if ($u['pass_hash'] === '') {
        throw new Refused(403, 'geen_pass', 'Je hebt nog geen wachtwoord. Vraag bij Gegevens eerst een link aan om er een te kiezen.', 'pass');
    }
    $bucket = limit('pass', (string) $u['id'], 10, 900);
    if (!pass_ok(text($in, 'pass'), $u['pass_hash'])) {
        throw new Refused(403, 'pass', 'Dit wachtwoord klopt niet.', 'pass');
    }
    forget($bucket);
}

/* Wat iemand wilde kopen reist mee in de link van de mail, want die gaat vaak open in een ander tabblad of in de browser van de mailapp.
   p0 t/m p4 is een pakket, b5 t/m b75 een eigen bedrag, a een Avond voor drie. Alleen een geheugensteun: de kassa rekent zelf. Nooit met wie iemand praat. */
function purchase(array $in): string
{
    $what = $in['koop'] ?? '';
    return is_string($what) && preg_match('/^(?:p[0-4]|b[1-7]?\d|a)$/D', $what) ? ".$what" : '';
}

function mail_confirm(string $email, string $token, string $purchase): void
{
    send_mail($email, confirm_mail(find_user($email), link_to("bevestig=$token$purchase")));
}

/* Wie iets wil kopen ('koper'), geeft alleen e-mailadres, geboortedatum en akkoord. Een naam, een deur en een wachtwoord kunnen later, in het account.
   Zo'n account heeft een lege pass_hash: inloggen kan dan alleen met een link per mail. */
function register(array $in): never
{
    limit('register', ip(), 10, 3600);
    $email = email($in);
    $buyer = ($in['koper'] ?? false) === true;
    $name = $buyer ? '' : name($in);
    $mood = $buyer ? MOODS[0] : choice($in, 'avond', MOODS);
    $door = choice($in, 'deur', COMPANIONS);
    $pass = $buyer ? null : new_pass($in, 'pass', $email);
    if (($in['akkoord'] ?? false) !== true) {
        throw new Refused(400, 'input', 'Ga akkoord met de voorwaarden om verder te gaan.', 'akkoord');
    }
    check_age($in);
    limit('mail', $email, 5, 3600);
    clean_up();

    $purchase = purchase($in);
    $hash = $buyer ? '' : pass_hash($pass);
    $pending = token();
    $confirm = null;
    $known = find_user($email);
    if (!$known || !$known['confirmed_at']) {
        $now = time();
        /* confirmed_at staat niet in de lijst: een bevestigd account kan hier nooit overschreven worden. */
        run('INSERT IGNORE INTO las_users (email, name, mood, door, pass_hash, adult_at, age_checked_at, terms, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [$email, $name, $mood, $door, $hash, $now, $now, TERMS, $now]);
        run('UPDATE las_users SET name = ?, mood = ?, door = ?, pass_hash = ?, pending_hash = ?, adult_at = ?, age_checked_at = ?, terms = ?, remember_at = ?, created_at = ? WHERE email = ? AND confirmed_at IS NULL',
            [$name, $mood, $door, $hash, hashed($pending), $now, $now, TERMS, ($in['onthoud'] ?? false) === true ? $now : null, $now, $email]);
        $known = find_user($email);
        if ($known && !$known['confirmed_at']) {
            $confirm = make_token((int) $known['id'], 'confirm', 86400);
        }
    }
    cookie(COOKIE_PENDING, $pending, time() + 86400);
    tel_koper('aangevraagd', $in);
    /* Een koper met een account krijgt een inloglink, en staat na de klik ook bij de kassa. */
    if ($buyer && !$confirm) {
        $login = make_token((int) $known['id'], 'login', 1800);
        answer(['ok' => true], 200, fn () => send_mail($email, login_mail($known, link_to("inloglink=$login$purchase"))));
    }
    /* Zelfde antwoord bij een bestaand account: alleen de eigenaar van het adres hoort dat, per mail. */
    answer(['ok' => true], 200, fn () => $confirm
        ? mail_confirm($email, $confirm, $purchase)
        : send_mail($email, known_mail($known, link_to("inloggen$purchase"))));
}

/* Wie de link opent in een andere browser dan waarin het account is gemaakt, vult ook het wachtwoord in.
   Zo kan niemand een account op andermans adres laten bevestigen en er daarna zelf in.
   Zonder wachtwoord hoeft dat niet: dan kan alleen wie de mail heeft erin. */
function confirm(array $in): never
{
    limit('token', ip(), 30, 900);
    $token = text($in, 'token');
    $u = read_token($token, 'confirm');
    $cookie = $_COOKIE[COOKIE_PENDING] ?? '';
    if ($u['pass_hash'] !== '' && (!is_string($cookie) || !$u['pending_hash'] || !hash_equals($u['pending_hash'], hashed($cookie)))) {
        if (text($in, 'pass') === '') {
            answer(['ok' => false, 'error' => 'need_pass', 'message' => 'Vul het wachtwoord in dat je net hebt gekozen.', 'field' => 'pass'], 403);
        }
        check_pass($u, $in);
    }
    $db = db();
    $db->beginTransaction();
    $first = run('UPDATE las_users SET confirmed_at = ?, pending_hash = NULL WHERE id = ? AND confirmed_at IS NULL', [time(), $u['id']])->rowCount() === 1;
    run('DELETE FROM las_tokens WHERE user_id = ?', [$u['id']]);
    $db->commit();
    cookie(COOKIE_PENDING, '', 1);
    tel_koper('bevestigd', $in);
    start_session((int) $u['id'], false);
    answer(['ok' => true, 'ik' => profile($u)], 200, $first ? fn () => send_mail($u['email'], welcome_mail($u)) : null);
}

function login(array $in): never
{
    limit('login-ip', ip(), 30, 900);
    $email = email($in);
    $bucket = limit('login', $email . '|' . ip(), 8, 900);
    limit('login-mail', $email, 100, 3600);
    $u = find_user($email);
    if (!pass_ok(text($in, 'pass'), $u['pass_hash'] ?? null)) {
        throw new Refused(403, 'pass', 'Dit e-mailadres en wachtwoord horen niet bij elkaar.', 'pass');
    }
    forget($bucket);
    if (!$u['confirmed_at']) {
        limit('mail', $email, 5, 3600);
        $token = make_token((int) $u['id'], 'confirm', 86400);
        answer(['ok' => false, 'error' => 'confirm', 'message' => 'Je e-mailadres is nog niet bevestigd. We hebben je een nieuwe mail gestuurd.'], 403, fn () => mail_confirm($email, $token, purchase($in)));
    }
    clean_up();
    start_session((int) $u['id'], ($in['blijf'] ?? false) === true);
    tel_koper('ingelogd', $in);
    answer(['ok' => true, 'ik' => profile($u)]);
}

/* Leeftijd controleren: tijdens het aanmaken, of eenmalig bij een account van voor deze vraag. */
function age(array $in): never
{
    limit('age', ip(), 30, 3600);
    if (!isset($_COOKIE[COOKIE])) {
        check_age($in);
        answer(['ok' => true]);
    }
    $u = user(true);
    if ($u['age_checked_at'] === null) {
        check_age($in, (int) $u['id']);
        run('UPDATE las_users SET age_checked_at = ? WHERE id = ?', [time(), $u['id']]);
    }
    answer(['ok' => true, 'ik' => profile(user())]);
}

function forgot(array $in): never
{
    limit('forgot', ip(), 10, 3600);
    $email = email($in);
    limit('mail', $email, 5, 3600);
    $u = find_user($email);
    $token = $u ? make_token((int) $u['id'], 'reset', 3600) : null;
    answer(['ok' => true], 200, $token ? fn () => send_mail($email, reset_mail($u, link_to("herstel=$token" . purchase($in)))) : null);
}

/* Inloggen zonder wachtwoord: een link per mail die een half uur en maar een keer werkt. Het antwoord is altijd hetzelfde, ook bij een onbekend adres. */
function mail_login(array $in): never
{
    limit('forgot', ip(), 10, 3600);
    $email = email($in);
    limit('mail', $email, 5, 3600);
    $u = find_user($email);
    $purchase = purchase($in);
    if ($u && !$u['confirmed_at']) {
        $token = make_token((int) $u['id'], 'confirm', 86400);
        answer(['ok' => true], 200, fn () => mail_confirm($email, $token, $purchase));
    }
    $token = $u ? make_token((int) $u['id'], 'login', 1800) : null;
    answer(['ok' => true], 200, $token ? fn () => send_mail($email, login_mail($u, link_to("inloglink=$token$purchase"))) : null);
}

/* De link logt pas in na een klik op de knop. Zo maakt een mailprogramma dat links alvast opent hem niet op. */
function use_login(array $in): never
{
    limit('token', ip(), 30, 900);
    $token = text($in, 'token');
    $u = read_token($token, 'login');
    if (run("DELETE FROM las_tokens WHERE hash = ? AND kind = 'login'", [hashed($token)])->rowCount() !== 1) {
        throw new Refused(410, 'token', 'Deze link is verlopen of al gebruikt.');
    }
    clean_up();
    start_session((int) $u['id'], ($in['blijf'] ?? false) === true);
    tel_koper('bevestigd', $in);
    answer(['ok' => true, 'ik' => profile($u)]);
}

function reset_pass(array $in): never
{
    limit('token', ip(), 30, 900);
    $u = read_token(text($in, 'token'), 'reset');
    $hash = pass_hash(new_pass($in, 'pass', $u['email']));
    $db = db();
    $db->beginTransaction();
    run('UPDATE las_users SET pass_hash = ? WHERE id = ?', [$hash, $u['id']]);
    $first = run('UPDATE las_users SET confirmed_at = ?, pending_hash = NULL WHERE id = ? AND confirmed_at IS NULL', [time(), $u['id']])->rowCount() === 1;
    run('DELETE FROM las_tokens WHERE user_id = ?', [$u['id']]);
    run('DELETE FROM las_sessions WHERE user_id = ?', [$u['id']]);
    $db->commit();
    start_session((int) $u['id'], false);
    tel_koper('ingelogd', $in);
    answer(['ok' => true, 'ik' => profile(['pass_hash' => $hash] + $u)], 200, $first ? fn () => send_mail($u['email'], welcome_mail($u)) : null);
}

function me(): never
{
    $u = user(true);
    settle_orders($u);
    answer(['ok' => true, 'ik' => profile($u)]);
}

function logout(): never
{
    if (is_string($_COOKIE[COOKIE] ?? null)) {
        run('DELETE FROM las_sessions WHERE hash = ?', [hashed($_COOKIE[COOKIE])]);
    }
    cookie(COOKIE, '', 1);
    answer(['ok' => true]);
}

/* Telt een bericht. Alleen het aantal, nooit de tekst, en alleen met toestemming. */
function seen(array $in): never
{
    $u = user();
    $id = choice($in, 'wie', COMPANIONS);
    if ($u['remember_at'] !== null) {
        limit('seen', (string) $u['id'], 600, 3600);
        run('INSERT INTO las_contacts VALUES (?, ?, 1, ?) ON DUPLICATE KEY UPDATE messages = messages + 1, last_at = VALUES(last_at)', [$u['id'], $id, time()]);
        if ($u['weken_at'] !== null) {
            run('INSERT INTO las_weken VALUES (?, ?, ?, 1) ON DUPLICATE KEY UPDATE messages = messages + 1', [$u['id'], $id, monday()]);
        }
    }
    answer(['ok' => true]);
}

function change(array $in): never
{
    $u = user();
    run('UPDATE las_users SET name = ?, mood = ?, door = ? WHERE id = ?', [name($in), choice($in, 'avond', MOODS), choice($in, 'deur', COMPANIONS), $u['id']]);
    answer(['ok' => true, 'ik' => profile(user())]);
}

function remember(array $in): never
{
    $u = user();
    $on = ($in['onthoud'] ?? false) === true;
    $now = $on ? time() : null;
    run('UPDATE las_users SET remember_at = ?, weken_at = ? WHERE id = ?', [$on ? $u['remember_at'] ?? $now : null, $now, $u['id']]);
    if (!$on) {
        run('DELETE FROM las_contacts WHERE user_id = ?', [$u['id']]);
        run('DELETE FROM las_weken WHERE user_id = ?', [$u['id']]);
    }
    answer(['ok' => true, 'ik' => profile(user())]);
}

function change_pass(array $in): never
{
    $u = user();
    check_pass($u, $in);
    run('UPDATE las_users SET pass_hash = ? WHERE id = ?', [pass_hash(new_pass($in, 'nieuw', $u['email'])), $u['id']]);
    run('DELETE FROM las_sessions WHERE user_id = ?', [$u['id']]);
    run('DELETE FROM las_tokens WHERE user_id = ?', [$u['id']]);
    start_session((int) $u['id'], false);
    answer(['ok' => true]);
}

function export(): never
{
    $u = user(true);
    $day = fn ($t) => $t === null ? null : gmdate('Y-m-d H:i:s', (int) $t) . ' UTC';
    $p = profile($u);
    answer(['ok' => true, 'gegevens' => [
        'naam' => $u['name'], 'emailadres' => $u['email'], 'stemming' => $u['mood'], 'deur' => $u['door'],
        'account_gemaakt' => $day($u['created_at']), 'emailadres_bevestigd' => $day($u['confirmed_at']), 'laatst_ingelogd' => $day($u['last_login']),
        'bevestigd_18_plus' => $day($u['adult_at']), 'leeftijd_gecontroleerd' => $day($u['age_checked_at']), 'voorwaarden_versie' => $u['terms'], 'onthoud_gesprekken_sinds' => $day($u['remember_at']), 'berichten_per_week_sinds' => $day($u['weken_at']), 'toestemming_ai' => $u['ai_ok'],
        'gesprekken' => array_map(fn ($c) => ['met' => $c['id'], 'aantal_berichten' => $c['berichten'], 'laatste' => $day($c['laatst'])], $p['gesprekken']),
        'berichten_per_week' => array_map(fn ($c) => ['met' => $c['id'], 'week_vanaf' => $c['week'], 'aantal_berichten' => $c['berichten']], $p['weken']),
        'mag_onthouden' => array_map(fn ($w) => ['wie' => $w['wie'], 'zin' => $w['tekst'], 'sinds' => $day($w['op'])], $p['weet']), 'nooit_meer_vragen_sinds' => $day($u['weet_uit']),
        'vonken' => $p['credits'], 'waarvan_gratis' => $p['gratis'],
        'vonkenoverzicht' => array_map(fn ($c) => ['aantal' => $c['aantal'], 'wat' => $c['wat'], 'op' => $day($c['op'])], $p['overzicht']),
        'avonden_voor_drie' => array_map(fn ($a) => ['met' => $a['wie'], 'hoe' => $a['hoe'], 'sinds' => $day($a['sinds'])], $p['avonden']),
        'maximum_per_maand' => (int) $u['pay_max'], 'maximum_zelf_gekozen' => $day($u['pay_max_at']),
        'bestellingen' => array_map(fn ($o) => ['nummer' => $o['nr'], 'wat' => $o['wat'], 'vonken' => $o['credits'], 'bedrag_in_centen' => $o['cents'], 'per_maand' => (bool) $o['monthly'], 'test' => (bool) $o['test'], 'betaald' => $day($o['paid_at'])],
            run("SELECT * FROM las_orders WHERE user_id = ? AND state = 'betaald' ORDER BY id", [$u['id']])->fetchAll()),
    ]]);
}

function delete_account(array $in): never
{
    $u = user(true);
    if ($u['pass_hash'] !== '') {
        check_pass($u, $in);
    } elseif (email($in) !== $u['email']) {
        throw new Refused(403, 'mail', 'Dit is niet het e-mailadres van dit account.', 'mail');
    }
    stop_paying((int) $u['id']);
    run('DELETE FROM las_users WHERE id = ?', [$u['id']]);
    cookie(COOKIE, '', 1);
    answer(['ok' => true]);
}

try {
    /* Alleen onze eigen pagina's mogen dit aanroepen: andere sites kunnen deze kop niet meesturen. */
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $own = $origin === '' || preg_replace('#^https?://#', '', $origin) === ($_SERVER['HTTP_HOST'] ?? '');
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || ($_SERVER['HTTP_X_LAS'] ?? '') !== '1' || !$own) {
        throw new Refused(405, 'method', 'Zo kan dit niet worden opgevraagd.');
    }
    $in = json_decode((string) file_get_contents('php://input', false, null, 0, 60000), true);
    $in = is_array($in) ? $in : [];
    match ($_GET['do'] ?? '') {
        'register' => register($in),
        'confirm' => confirm($in),
        'login' => login($in),
        'age' => age($in),
        'forgot' => forgot($in),
        'inloglink' => mail_login($in),
        'linklogin' => use_login($in),
        'reset' => reset_pass($in),
        'logout' => logout(),
        'me' => me(),
        'tel' => tel_pagina($in),
        'cijfers' => tel_overzicht(),
        'seen' => seen($in),
        'weet' => memory($in),
        'ai' => ai_consent($in),
        'chat' => chat($in),
        'brief' => check_letter($in),
        'samen' => samen($in),
        'ronde4' => set_ronde4($in),
        'kaarten' => manage_cards($in),
        'koop' => buy($in),
        'akkoord' => agree_order($in),
        'bestelling' => order_state($in),
        'maximum' => set_max($in),
        'opzeggen' => cancel_subscription(),
        'change' => change($in),
        'remember' => remember($in),
        'password' => change_pass($in),
        'inschrijvingen' => opening_list(),
        'export' => export(),
        'delete' => delete_account($in),
        default => throw new Refused(404, 'unknown', 'Dit bestaat niet.'),
    };
} catch (Refused $e) {
    answer(['ok' => false, 'error' => $e->error, 'message' => $e->getMessage(), 'field' => $e->field], $e->status);
} catch (Throwable $e) {
    error_log('LAS: ' . get_class($e) . ' ' . $e->getMessage() . ' ' . basename($e->getFile()) . ':' . $e->getLine());
    answer(['ok' => false, 'error' => 'server', 'message' => 'Er ging iets mis bij ons. Probeer het zo nog eens.'], 500);
}
