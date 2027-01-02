<?php
/* Test de accounts tegen een lege testdatabase. Zie README. Gebruik: php accounts.php <basis-url> <mailbestand> */
[$_, $base, $mailFile] = $argv;
$fails = 0;
final class Browser
{
    public array $jar = [];
    public array $set = [];
    public function __construct(private string $base) {}
    public function post(string $do, array $data = [], array $headers = ['X-LAS: 1']): array
    {
        $this->set = [];
        $c = curl_init("{$this->base}api/index.php?do=$do");
        curl_setopt_array($c, [
            CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($data), CURLOPT_PROXY => '',
            CURLOPT_HTTPHEADER => [...$headers, 'Content-Type: application/json', 'Cookie: ' . http_build_query($this->jar, '', '; ')],
            CURLOPT_HEADERFUNCTION => function ($_, $line) {
                if (preg_match('/^set-cookie: ([^=]+)=([^;]*)(.*)/i', $line, $m)) {
                    $this->set[$m[1]] = $m[3];
                    if ($m[2] === '' || $m[2] === 'deleted') unset($this->jar[$m[1]]); else $this->jar[$m[1]] = $m[2];
                }
                return strlen($line);
            },
        ]);
        $body = json_decode((string) curl_exec($c), true) ?? [];
        return ['status' => curl_getinfo($c, CURLINFO_RESPONSE_CODE)] + $body;
    }
}
function check(string $what, bool $ok): void { global $fails; echo $ok ? 'ok   ' : 'FOUT ', $what, "\n"; $fails += $ok ? 0 : 1; }
function mails(): array { global $mailFile; return is_file($mailFile) ? array_map(fn ($l) => json_decode($l, true), file($mailFile)) : []; }
function key_from(string $kind): string { preg_match("/#$kind=(\w+)/", end($GLOBALS['m'])[2], $x); return $x[1] ?? ''; }
$new = fn (string $mail, array $extra = []) => $extra + ['naam' => 'Robin', 'avond' => 'rust', 'deur' => 'yuna', 'mail' => $mail, 'pass' => 'avond aan zee', 'geboren' => ['dag' => 3, 'maand' => 4, 'jaar' => 1990], 'akkoord' => true, 'onthoud' => true];

$a = new Browser($base);
check('zonder eigen kop geweigerd', $a->post('me', [], [])['status'] === 405);
check('andere site geweigerd', $a->post('me', [], ['X-LAS: 1', 'Origin: https://elders.example'])['status'] === 405);
check('niet ingelogd', $a->post('me')['status'] === 401);
check('zonder akkoord geweigerd', $a->post('register', $new('a@voorbeeld.nl', ['akkoord' => false]))['field'] === 'akkoord');
$on = fn (string $when) => ['geboren' => array_combine(['dag', 'maand', 'jaar'], array_map('intval', explode('-', (new DateTime($when, new DateTimeZone('Europe/Amsterdam')))->format('j-n-Y'))))];
check('onmogelijke datum', $a->post('age', ['geboren' => ['dag' => 31, 'maand' => 2, 'jaar' => 1990]])['field'] === 'geboren');
check('datum in de toekomst', $a->post('age', $on('+1 day'))['field'] === 'geboren');
check('geen datum', $a->post('register', $new('a@voorbeeld.nl', ['geboren' => null]))['field'] === 'geboren');
check('vandaag 18 mag', $a->post('age', $on('-18 years'))['ok'] === true);
$y = new Browser($base);
check('morgen 18 mag niet', $y->post('register', $new('jong@voorbeeld.nl', $on('-18 years +1 day')))['error'] === 'young');
check('daarna helpt een andere datum niet', $y->post('register', $new('jong@voorbeeld.nl'))['error'] === 'young' && $y->post('age', $on('-40 years'))['error'] === 'young');
check('geen account en geen mail', mails() === []);
check('kort wachtwoord geweigerd', $a->post('register', $new('a@voorbeeld.nl', ['pass' => 'kort']))['field'] === 'pass');
check('raadbaar wachtwoord geweigerd', $a->post('register', $new('a@voorbeeld.nl', ['pass' => 'wachtwoord1']))['field'] === 'pass');
check('onbekende deur geweigerd', $a->post('register', $new('a@voorbeeld.nl', ['deur' => 'x']))['field'] === 'deur');
$first = $a->post('register', $new('A@voorbeeld.nl'));
check('account aangevraagd', $first === ['status' => 200, 'ok' => true]);
$m = mails();
check('bevestigingsmail', end($m)[0] === 'a@voorbeeld.nl' && key_from('bevestig') !== '');
$token = key_from('bevestig');
check('nog niet binnen', $a->post('me')['status'] === 401);
$b = new Browser($base);
check('andere browser moet wachtwoord geven', $b->post('confirm', ['token' => $token])['error'] === 'need_pass');
check('andere browser, fout wachtwoord', $b->post('confirm', ['token' => $token, 'pass' => 'iets anders'])['error'] === 'pass');
check('inloggen voor bevestiging stuurt nieuwe mail', $b->post('login', ['mail' => 'a@voorbeeld.nl', 'pass' => 'avond aan zee'])['error'] === 'confirm');
$m = mails();
check('oude link vervalt', $a->post('confirm', ['token' => $token])['status'] === 410);
$token = key_from('bevestig');
$in = $a->post('confirm', ['token' => $token]);
check('bevestigd en binnen', ($in['ik']['naam'] ?? '') === 'Robin' && $in['ik']['credits'] === 0);
check('daarna één welkomstmail, met naam en knop', count(mails()) === count($m) + 1 && end($GLOBALS['m']) !== ($wm = mails()[count($m)]) && $wm[1] === 'Hij past' && str_contains($wm[2], 'Robin, deze is van jou') && str_contains($wm[4], 'kamer.html#yuna'));
check('cookie is afgeschermd', preg_match('/secure.*httponly.*samesite=lax/i', $a->set['las_sessie'] ?? '') === 1);
check('link werkt maar een keer', $a->post('confirm', ['token' => $token])['status'] === 410);
check('sessie werkt', $a->post('me')['ik']['mail'] === 'a@voorbeeld.nl');

check('tellen: onbekende stap geweigerd', $a->post('tel', ['stap' => 'betaald', 'wat' => 'vonken'])['status'] === 400 && $a->post('tel', ['stap' => 'prijs', 'wat' => 'avond'])['ok']);
check('cijfers alleen achter het slot', $a->post('cijfers')['status'] === 403);

$c = new Browser($base);
$again = $c->post('register', $new('a@voorbeeld.nl', ['naam' => 'Indringer', 'pass' => 'gestolen sleutel']));
$m = mails();
check('bestaand adres krijgt hetzelfde antwoord', $again === $first && isset($c->jar['las_wacht']));
check('eigenaar hoort het per mail', str_contains(end($m)[1], 'al een sleutel'));
check('bestaand account onveranderd', $a->post('me')['ik']['naam'] === 'Robin' && $c->post('login', ['mail' => 'a@voorbeeld.nl', 'pass' => 'gestolen sleutel'])['status'] === 403);

$a->post('seen', ['wie' => 'yuna']); $a->post('seen', ['wie' => 'yuna']); $a->post('seen', ['wie' => 'romy']);
$ik = $a->post('me')['ik'];
check('berichten geteld', array_column($ik['gesprekken'], 'berichten', 'id') == ['yuna' => 2, 'romy' => 1]);
check('download bevat gegevens, geen wachtwoord', ($d = $a->post('export'))['gegevens']['emailadres'] === 'a@voorbeeld.nl' && !str_contains(json_encode($d), 'argon'));
check('onthouden uit wist de telling', $a->post('remember', ['onthoud' => false])['ik']['gesprekken'] === []);
$a->post('seen', ['wie' => 'yuna']);
check('zonder toestemming niets geteld', $a->post('me')['ik']['gesprekken'] === []);
check('naam en stemming wijzigen', $a->post('change', ['naam' => '<b>Zoë</b>', 'avond' => 'lachen', 'deur' => 'romy'])['ik']['naam'] === '<b>Zoë</b>');

check('blijf ingelogd', $b->post('login', ['mail' => 'a@voorbeeld.nl', 'pass' => 'avond aan zee', 'blijf' => true])['ok'] && str_contains($b->set['las_sessie'], 'expires'));
check('nieuw wachtwoord vraagt het oude', $a->post('password', ['pass' => 'fout fout fout', 'nieuw' => 'een nieuwe zin'])['field'] === 'pass');
check('wachtwoord gewijzigd', $a->post('password', ['pass' => 'avond aan zee', 'nieuw' => 'een nieuwe zin'])['ok'] === true);
check('andere apparaten uitgelogd, dit apparaat niet', $b->post('me')['status'] === 401 && $a->post('me')['status'] === 200);

$n = count(mails());
check('onbekend adres bij vergeten: zelfde antwoord, geen mail', $c->post('forgot', ['mail' => 'niemand@voorbeeld.nl']) === ['status' => 200, 'ok' => true] && count(mails()) === $n);
check('vergeten', $c->post('forgot', ['mail' => 'a@voorbeeld.nl']) === ['status' => 200, 'ok' => true]);
$m = mails(); $token = key_from('herstel');
check('herstellink is geen bevestiglink', $c->post('confirm', ['token' => $token])['status'] === 410);
check('wachtwoord hersteld', ($c->post('reset', ['token' => $token, 'pass' => 'de derde zin'])['ok'] ?? false) === true);
check('oude sessie weg na herstel', $a->post('me')['status'] === 401);
check('herstellink werkt maar een keer', $c->post('reset', ['token' => $token, 'pass' => 'de vierde zin'])['status'] === 410);

/* Een account van voor de leeftijdsvraag */
$db = require getenv('LAS_CONFIG');
[$host, $port] = explode(':', $db['db_host']);
$pdo = new PDO("mysql:host=$host;port=$port;dbname={$db['db_name']}", $db['db_user'], $db['db_pass']);
$pdo->exec('UPDATE las_users SET age_checked_at = NULL');
check('oud account moet leeftijd invullen', $c->post('me')['ik']['leeftijd'] === false && $c->post('remember', ['onthoud' => true])['error'] === 'age');
check('oud account mag wel gegevens ophalen', $c->post('export')['ok'] === true);
check('oud account: ingevuld en verder', $c->post('age', $on('-30 years'))['ik']['leeftijd'] === true && $c->post('remember', ['onthoud' => true])['ok'] === true);
$pdo->exec('UPDATE las_users SET age_checked_at = NULL');
check('oud account onder 18: uitgelogd', $c->post('age', $on('-17 years'))['error'] === 'young' && $c->post('me')['status'] === 401);
$c = new Browser($base); $c->post('login', ['mail' => 'a@voorbeeld.nl', 'pass' => 'de derde zin']);
check('ook in een andere browser geen nieuwe poging', $c->post('age', $on('-30 years'))['error'] === 'young');
$pdo->exec('UPDATE las_users SET age_checked_at = 1');
check('nergens een geboortedatum', !preg_match('/geboren|birth/i', json_encode($pdo->query('SHOW COLUMNS FROM las_users')->fetchAll()) . json_encode($c->post('export'))));

$old = $c->jar;
$c->post('logout');
$b->jar = $old;
check('uitgelogde sessie is echt weg', $b->post('me')['status'] === 401);
$a->post('login', ['mail' => 'a@voorbeeld.nl', 'pass' => 'de derde zin']);
check('wissen vraagt wachtwoord', $a->post('delete', ['pass' => ''])['status'] === 403 && $a->post('me')['status'] === 200);
check('account gewist', $a->post('delete', ['pass' => 'de derde zin'])['ok'] && $a->post('login', ['mail' => 'a@voorbeeld.nl', 'pass' => 'de derde zin'])['status'] === 403);

for ($i = 0, $s = 0; $i < 12 && $s !== 429; $i++) $s = $b->post('login', ['mail' => 'raad@voorbeeld.nl', 'pass' => "gok nummer $i"])['status'];
check('raden wordt geremd', $s === 429 && $i <= 9);
check('SQL in velden doet niets', in_array($b->post('login', ['mail' => "x'OR'1'='1@voorbeeld.nl", 'pass' => "' OR 1=1 -- "])['status'], [400, 403], true));
check('verkeerd soort invoer', $b->post('login', ['mail' => ['x'], 'pass' => 5])['status'] === 400);
/* De aankoop reist mee in de link van de mail */
$k = new Browser($base);
$k->post('register', $new('koper@voorbeeld.nl', ['koop' => 'p1']));
$m = mails();
check('aankoop staat in de bevestigingslink', (bool) preg_match('/#bevestig=\w+\.p1\s/', end($m)[2]));
$k->post('login', ['mail' => 'koper@voorbeeld.nl', 'pass' => 'avond aan zee', 'koop' => 'a']);
$m = mails();
check('en in een nieuwe bevestigingsmail', (bool) preg_match('/#bevestig=\w+\.a\s/', end($m)[2]));
check('de link werkt gewoon', $k->post('confirm', ['token' => key_from('bevestig')])['ok']);
$k->post('forgot', ['mail' => 'koper@voorbeeld.nl', 'koop' => "p1\nhttps://elders.example"]);
$m = mails();
check('iets anders komt niet in de mail', (bool) preg_match('/#herstel=\w+\s/', end($m)[2]) && !str_contains(end($m)[2], 'elders'));

/* Inloggen met een link per mail */
$l = new Browser($base);
$n = count(mails());
check('inloglink, onbekend adres: zelfde antwoord, geen mail', $l->post('inloglink', ['mail' => 'niemand2@voorbeeld.nl']) === ['status' => 200, 'ok' => true] && count(mails()) === $n);
check('inloglink aangevraagd', $l->post('inloglink', ['mail' => 'koper@voorbeeld.nl', 'koop' => 'b20']) === ['status' => 200, 'ok' => true]);
$m = mails(); $link = key_from('inloglink');
check('aankoop staat in de inloglink', (bool) preg_match('/#inloglink=\w+\.b20\s/', end($m)[2]));
check('inloglink is geen herstellink', $l->post('reset', ['token' => $link, 'pass' => 'een heel andere zin'])['status'] === 410 && $l->post('confirm', ['token' => $link])['status'] === 410);
check('inloglink opent het account', $l->post('linklogin', ['token' => $link, 'blijf' => true])['ik']['mail'] === 'koper@voorbeeld.nl' && str_contains($l->set['las_sessie'], 'expires'));
check('inloglink werkt maar een keer', $l->post('linklogin', ['token' => $link])['status'] === 410);
$l->post('inloglink', ['mail' => 'koper@voorbeeld.nl']); $m = mails(); $link = key_from('inloglink');
$pdo->exec("UPDATE las_tokens SET expires_at = 1 WHERE kind = 'login'");
check('verlopen inloglink', $l->post('linklogin', ['token' => $link])['status'] === 410);
$pdo->exec('DELETE FROM las_attempts'); $l->post('register', $new('nieuw@voorbeeld.nl')); $l->post('inloglink', ['mail' => 'nieuw@voorbeeld.nl']); $m = mails();
check('niet bevestigd: gewone bevestigingsmail', key_from('bevestig') !== '' && key_from('inloglink') === '');

/* Berichten per week, alleen met de toestemming daarvoor */
check('begint uit', ($ik = $l->post('me')['ik'])['weken_aan'] === false && $ik['weken'] === [] && $l->post('seen', ['wie' => 'romy'])['ok']);
check('aangezet', ($l->post('remember', ['onthoud' => true])['ik']['weken_aan'] ?? null) === true);
$l->post('seen', ['wie' => 'romy']); $l->post('seen', ['wie' => 'romy']); $l->post('seen', ['wie' => 'sophie']);
$monday = (new DateTime('monday this week', new DateTimeZone('Europe/Amsterdam')))->format('Y-m-d');
check('deze week geteld', array_column($w = $l->post('me')['ik']['weken'], 'berichten', 'id') == ['romy' => 2, 'sophie' => 1] && $w[0]['week'] === $monday);
$pdo->exec('UPDATE las_users SET weken_at = NULL'); $l->post('seen', ['wie' => 'romy']);
$ik = $l->post('me')['ik'];
check('alleen de oude toestemming: wel per personage, niet per week', $ik['onthoud'] === true && $ik['weken_aan'] === false && array_column($ik['gesprekken'], 'berichten', 'id')['romy'] === 4 && array_column($ik['weken'], 'berichten', 'id')['romy'] === 2);
$pdo->exec("INSERT INTO las_weken SELECT user_id, 'yuna', '2020-01-06', 5 FROM las_weken LIMIT 1");
check('oude weken niet in beeld', !in_array('2020-01-06', array_column($l->post('me')['ik']['weken'], 'week')));
check('download bevat de weken', count($l->post('export')['gegevens']['berichten_per_week']) === 2);
check('uitzetten wist ook de weken', $l->post('remember', ['onthoud' => false])['ik']['weken'] === [] && !$pdo->query('SELECT 1 FROM las_weken')->fetch());

/* Wat een personage de volgende avond nog mag weten (weet.php) */
check('weten: begint leeg en mag vragen', ($ik = $l->post('me')['ik'])['weet'] === [] && $ik['weet_mag'] === true);
$w = $l->post('weet', ['wie' => 'sophie', 'zinnen' => ['drink.wijn', 'brug.zoen', 'morgen.werk']])['ik']['weet'] ?? [];
check('weten: gekozen zinnen bewaard, met onze tekst', count($w) === 3 && in_array('Je drinkt rode wijn.', array_column($w, 'tekst')) && !$w[0]['gezien']);
check('weten: eigen tekst en onbekende zinnen geweigerd', $l->post('weet', ['wie' => 'sophie', 'zinnen' => ['ik heet Jan']])['status'] === 400 && $l->post('weet', ['wie' => 'romy', 'zinnen' => ['drink.wijn']])['status'] === 400 && $l->post('weet', ['wie' => '../x', 'zinnen' => []])['status'] === 400 && count($l->post('me')['ik']['weet']) === 3);
check('weten: rare vorm doet niets', ($l->post('weet', ['wie' => 'sophie', 'zinnen' => 'x', 'weg' => [['a']], 'gezien' => 4])['ok'] ?? false) && count($l->post('me')['ik']['weet']) === 3);
$w = $l->post('weet', ['wie' => 'sophie', 'zinnen' => ['drink.koffie'], 'weg' => ['brug'], 'gezien' => ['morgen']])['ik']['weet'];
check('weten: nieuwe zin vervangt de oude, de rest vervaagt', array_column($w, 'gezien', 'zin') == ['drink.koffie' => false, 'morgen.werk' => true]);
check('weten: een zin vergeten', array_column($l->post('weet', ['wie' => 'sophie', 'vergeet' => 'morgen.werk'])['ik']['weet'], 'zin') === ['drink.koffie']);
check('weten: staat in de download', $l->post('export')['gegevens']['mag_onthouden'][0]['zin'] === 'Je drinkt je koffie zwart, ook ’s avonds.');
$z = new Browser($base); check('weten: niet zonder inloggen', $z->post('weet', ['wie' => 'sophie', 'zinnen' => ['drink.wijn']])['status'] === 401);
$pdo->exec('UPDATE las_weet SET at = 1'); check('weten: na een jaar weg', $l->post('me')['ik']['weet'] === []);
$l->post('weet', ['wie' => 'sophie', 'zinnen' => ['drink.wijn']]);
$ik = $l->post('weet', ['mag' => false])['ik'];
check('weten: uitzetten wist alles en weigert nieuwe', $ik['weet'] === [] && $ik['weet_mag'] === false && !$pdo->query('SELECT 1 FROM las_weet WHERE at > 1')->fetch() && $l->post('weet', ['wie' => 'sophie', 'zinnen' => ['drink.wijn']])['status'] === 403);
check('weten: weer aan', $l->post('weet', ['mag' => true])['ik']['weet_mag'] === true && $l->post('weet', ['wie' => 'sophie', 'zinnen' => ['drink.wijn']])['ok']);
foreach (['sophie', 'romy', 'malik', 'amara', 'ravi', 'yuna', 'mateo', 'samira'] as $who) {
    $next = json_decode(file_get_contents(__DIR__ . "/../../preview/avond/$who-morgen.json"), true);
    $ids = array_keys($next['zinnen']); $evening = file_get_contents(__DIR__ . "/../../preview/avond/$who.json");
    preg_match_all('/"bewaar"\s*:\s*"([^"]+)"/', $evening, $m); $set = array_values(array_unique($m[1])); sort($set); $sorted = $ids; sort($sorted);
    $one = array_values(array_combine(array_map(fn ($i) => explode('.', $i)[0], $ids), $ids));
    $l->post('weet', ['wie' => $who, 'zinnen' => $one]);
    $mine = array_filter($l->post('me')['ik']['weet'], fn ($x) => $x['wie'] === $who);
    check("weten: $who, avond en volgende avond passen bij elkaar", $set === $sorted && count($next['volgorde']) === 4 && count($mine) === 4);
}
check('weten: vergeet alles', $l->post('weet', ['vergeet' => 'alles'])['ik']['weet'] === []);

echo $fails ? "\n$fails FOUT\n" : "\nAlles goed\n";
exit($fails ? 1 : 0);
