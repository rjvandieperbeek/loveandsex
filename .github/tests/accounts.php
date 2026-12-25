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
check('bevestigd en binnen', ($in['ik']['naam'] ?? '') === 'Robin' && $in['ik']['credits'] === 5);
check('cookie is afgeschermd', preg_match('/secure.*httponly.*samesite=lax/i', $a->set['las_sessie'] ?? '') === 1);
check('link werkt maar een keer', $a->post('confirm', ['token' => $token])['status'] === 410);
check('sessie werkt', $a->post('me')['ik']['mail'] === 'a@voorbeeld.nl');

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

$ownerFile = dirname(getenv('LAS_CONFIG')) . '/loveandsex-eigenaar.txt';
@unlink($ownerFile);
$pdo->exec("INSERT INTO las_opening VALUES ('lijst@voorbeeld.nl', '" . str_repeat('a', 64) . "', '2026-12-25', " . time() . ', NULL)');
check('inschrijvingen: niet zonder inloggen', (new Browser($base))->post('inschrijvingen')['status'] === 401);
check('inschrijvingen: zonder eigenaar niemand', $c->post('inschrijvingen')['error'] === 'no_owner');
file_put_contents($ownerFile, 'ander@voorbeeld.nl');
check('inschrijvingen: niet voor een gewoon account', ($r = $c->post('inschrijvingen'))['status'] === 403 && !isset($r['lijst']) && $c->post('me')['ik']['eigenaar'] === false);
file_put_contents($ownerFile, "\xEF\xBB\xBF A@voorbeeld.nl\r\n");
check('inschrijvingen: wel voor de eigenaar, zonder codes', array_map('array_keys', $c->post('inschrijvingen')['lijst'] ?? []) === [['mail', 'op', 'bevestigd']] && $c->post('me')['ik']['eigenaar'] === true);
$pdo->exec('UPDATE las_users SET age_checked_at = NULL');
check('inschrijvingen: ook voor de eigenaar pas na de leeftijd', $c->post('inschrijvingen')['error'] === 'age');
$pdo->exec('UPDATE las_users SET age_checked_at = 1');
unlink($ownerFile);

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
echo $fails ? "\n$fails FOUT\n" : "\nAlles goed\n";
exit($fails ? 1 : 0);
