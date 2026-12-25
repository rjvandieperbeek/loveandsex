<?php
/* Test de lijst voor de opening tegen een lege testdatabase. Zie README. Gebruik: php inschrijven.php <basis-url> <mailbestand> */
[$_, $base, $mailFile] = $argv;
$fails = 0;
function check(string $what, bool $ok): void { global $fails; echo $ok ? 'ok   ' : 'FOUT ', $what, "\n"; $fails += $ok ? 0 : 1; }
function post(string $do, array $data = [], array $headers = ['X-LAS: 1']): array
{
    $c = curl_init($GLOBALS['base'] . (str_starts_with($do, '../') ? substr($do, 3) : "inschrijven/api.php?do=$do"));
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($data), CURLOPT_PROXY => '', CURLOPT_HTTPHEADER => [...$headers, 'Content-Type: application/json']]);
    $body = json_decode((string) curl_exec($c), true) ?? [];
    return ['status' => curl_getinfo($c, CURLINFO_RESPONSE_CODE)] + $body;
}
function mails(): array { global $mailFile; return is_file($mailFile) ? array_map(fn ($l) => json_decode($l, true), file($mailFile)) : []; }
function code_from(string $kind): string { $m = mails(); preg_match("/#$kind=(\w+)/", end($m)[2] ?? '', $x); return $x[1] ?? ''; }
$db = require getenv('LAS_CONFIG');
[$host, $port] = explode(':', $db['db_host']);
$pdo = new PDO("mysql:host=$host;port=$port;dbname={$db['db_name']}", $db['db_user'], $db['db_pass'], [PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
$row = fn (string $mail) => $pdo->query("SELECT * FROM las_opening WHERE email = " . $pdo->quote($mail))->fetch();
$again = fn () => $pdo->exec('DELETE FROM las_attempts');

check('zonder eigen kop geweigerd', post('inschrijven', ['mail' => 'a@voorbeeld.nl'], [])['status'] === 405);
check('andere site geweigerd', post('inschrijven', ['mail' => 'a@voorbeeld.nl'], ['X-LAS: 1', 'Origin: https://elders.example'])['status'] === 405);
check('geen adres', post('inschrijven', ['mail' => 'geen adres'])['field'] === 'mail' && post('inschrijven', ['mail' => ['x']])['field'] === 'mail');
check('extra mailkop geweigerd', post('inschrijven', ['mail' => "a@voorbeeld.nl\r\nBcc: b@voorbeeld.nl"])['field'] === 'mail');
check('nog geen mail', mails() === []);

$first = post('inschrijven', ['mail' => ' A@voorbeeld.nl ']);
check('ingeschreven', $first === ['status' => 200, 'ok' => true]);
$m = mails();
check('mail met herkenbare afzender en neutraal onderwerp', count($m) === 1 && $m[0][0] === 'a@voorbeeld.nl' && $m[0][1] === 'Je inschrijving bevestigen' && $m[0][3] === '"LoveAndSex.nl" <noreply@loveandsex.nl>');
$code = code_from('bevestigen');
check('elke mail heeft een link om je uit te schrijven', code_from('uitschrijven') === $code && $code !== '');
check('nog niet op de lijst', $row('a@voorbeeld.nl')['confirmed_at'] === null);
check('verkeerde code', post('bevestigen', ['code' => str_repeat('0', 64)])['status'] === 410 && post('bevestigen', ['code' => 'x'])['status'] === 410 && post('bevestigen')['status'] === 410);
check('bevestigd', post('bevestigen', ['code' => $code])['ok'] === true);
$r = $row('a@voorbeeld.nl');
check('toestemming is aan te tonen', $r['confirmed_at'] > 0 && $r['asked_at'] > 0 && preg_match('/^\d{4}-\d\d-\d\d$/', $r['consent']) === 1);
check('nog een keer klikken mag', post('bevestigen', ['code' => $code])['ok'] === true);

check('bekend adres krijgt hetzelfde antwoord', post('inschrijven', ['mail' => 'a@voorbeeld.nl']) === $first);
$m = mails();
check('en hoort dat het al op de lijst staat', end($m)[1] === 'Je inschrijving staat al klaar' && $row('a@voorbeeld.nl') === $r);
post('inschrijven', ['mail' => 'a@voorbeeld.nl']);
check('hooguit drie mails per dag naar een adres', post('inschrijven', ['mail' => 'a@voorbeeld.nl'])['status'] === 429 && count(mails()) === 3);
$again();

post('inschrijven', ['mail' => 'laat@voorbeeld.nl']);
$late = code_from('bevestigen');
$pdo->exec("UPDATE las_opening SET asked_at = asked_at - 8 * 86400");
check('na zeven dagen verlopen', post('bevestigen', ['code' => $late])['error'] === 'code');
post('inschrijven', ['mail' => 'b@voorbeeld.nl']);
check('onbevestigd wordt gewist, bevestigd blijft', $row('laat@voorbeeld.nl') === false && $row('a@voorbeeld.nl') !== false);

check('uitgeschreven', post('uitschrijven', ['code' => $code])['ok'] === true && $row('a@voorbeeld.nl') === false);
check('twee keer uitschrijven mag', post('uitschrijven', ['code' => $code])['ok'] === true);
check('oude link zet je niet terug', post('bevestigen', ['code' => $code])['status'] === 410);

$again();
for ($i = 0; $i < 10; $i++) { $last = post('inschrijven', ['mail' => "c$i@voorbeeld.nl"]); }
check('elfde keer in een uur geweigerd', $last['ok'] === true && post('inschrijven', ['mail' => 'd@voorbeeld.nl'])['status'] === 429);
check('adressen staan niet leesbaar in de telling', !str_contains(json_encode($pdo->query('SELECT * FROM las_attempts')->fetchAll()), '@'));

/* Het overzicht: alleen als het adres van de site zonder wachtwoord een 401 geeft. Een nepserver speelt het slot. */
$cfgFile = getenv('LAS_CONFIG'); $start = include $cfgFile;
$cfg = function (string $site) use ($cfgFile, $start) { file_put_contents($cfgFile, '<?php return ' . var_export(['site_url' => $site] + $start, true) . ';'); sleep(3); };
file_put_contents($router = tempnam(sys_get_temp_dir(), 'slot'), '<?php http_response_code((int) explode("/", $_SERVER["REQUEST_URI"])[1]);');
$slot = proc_open([PHP_BINARY, '-S', 'localhost:8096', $router], [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes);
$list = fn () => post('../preview/api/index.php?do=inschrijvingen');
$cfg("{$base}preview/");
check('overzicht: zonder slot dicht', ($r = $list())['status'] === 403 && !isset($r['lijst']));
$cfg('http://localhost:8096/200/');
check('overzicht: open slot is dicht', $list()['status'] === 403);
$cfg('http://localhost:8095/401/');
check('overzicht: geen antwoord is dicht', $list()['status'] === 403);
$cfg('http://127.0.0.1:8096/401/');
check('overzicht: via een ander adres dicht', $list()['status'] === 403);
$cfg('https://localhost:8096/401/');
check('overzicht: zonder https dicht', $list()['status'] === 403);
$cfg('http://localhost:8096/401/');
check('overzicht: achter het slot open, zonder codes', array_keys($list()['lijst'][0] ?? []) === ['mail', 'op', 'bevestigd']);
proc_terminate($slot); unlink($router); file_put_contents($cfgFile, '<?php return ' . var_export($start, true) . ';');

echo $fails ? "\n$fails fout\n" : "\nalles goed\n";
exit($fails ? 1 : 0);
