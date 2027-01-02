<?php
/* Test het kopen van vonken met een nagemaakt Stripe. Zie README. Gebruik: php betalen.php <basis-url> <mailbestand>, met LAS_CONFIG en NEP_STRIPE.
   De config wordt tijdens de test aangepast, dus gebruik een kopie en een lege database. */
[$_, $base, $mailFile] = $argv;
$fails = 0;
function check(string $what, bool $ok, mixed $got = null): void { global $fails; echo $ok ? 'ok   ' : 'FOUT ', $what, $ok ? '' : ' ' . json_encode($got, JSON_UNESCAPED_UNICODE), "\n"; $fails += $ok ? 0 : 1; }
$cfgFile = getenv('LAS_CONFIG');
$start = include $cfgFile;
function cfg(array $extra): void { global $cfgFile, $start; file_put_contents($cfgFile, '<?php return ' . var_export($extra + $start, true) . ';', LOCK_EX); sleep(3); }
function stripe(callable $change): void { $f = getenv('NEP_STRIPE'); $h = fopen($f, 'c+'); flock($h, LOCK_EX); $d = json_decode((string) stream_get_contents($h), true) ?: []; $change($d); rewind($h); ftruncate($h, 0); fwrite($h, json_encode($d)); fclose($h); }
function sent(): array { return array_map(fn ($l) => json_decode($l, true), file(getenv('NEP_STRIPE') . '.log')); }
function mails(): array { global $mailFile; return is_file($mailFile) ? array_map(fn ($l) => json_decode($l, true), file($mailFile)) : []; }
[$host, $port] = explode(':', $start['db_host']);
$pdo = new PDO("mysql:host=$host;port=$port;dbname={$start['db_name']}", $start['db_user'], $start['db_pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$one = fn (string $sql) => $pdo->query($sql)->fetchColumn();
final class Browser
{
    public array $jar = [];
    public function __construct(private string $base) {}
    public function handle(string $do, array $data): CurlHandle
    {
        $c = curl_init("{$this->base}api/index.php?do=$do");
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($data), CURLOPT_PROXY => '',
            CURLOPT_HTTPHEADER => ['X-LAS: 1', 'Content-Type: application/json', 'Cookie: ' . http_build_query($this->jar, '', '; ')],
            CURLOPT_HEADERFUNCTION => function ($_, $line) { if (preg_match('/^set-cookie: ([^=]+)=([^;]*)/i', $line, $m)) $this->jar[$m[1]] = $m[2]; return strlen($line); }]);
        return $c;
    }
    public function post(string $do, array $data = []): array { $c = $this->handle($do, $data); $b = json_decode((string) curl_exec($c), true) ?? []; return ['status' => curl_getinfo($c, CURLINFO_RESPONSE_CODE)] + $b; }
}
function together(array $handles): array
{
    $m = curl_multi_init();
    foreach ($handles as $h) curl_multi_add_handle($m, $h);
    do { curl_multi_exec($m, $busy); curl_multi_select($m, .1); } while ($busy);
    return array_map(fn ($h) => json_decode((string) curl_multi_getcontent($h), true) ?? [], $handles);
}
function member(string $mail): Browser
{
    global $base, $pdo;
    $b = new Browser($base);
    $b->post('register', ['naam' => 'Robin', 'avond' => 'rust', 'deur' => 'sophie', 'mail' => $mail, 'pass' => 'avond aan zee', 'geboren' => ['dag' => 3, 'maand' => 4, 'jaar' => 1990], 'akkoord' => true]);
    $m = mails(); preg_match('/#bevestig=(\w+)/', end($m)[2], $x);
    $b->post('confirm', ['token' => $x[1] ?? '']);
    $pdo->exec('DELETE FROM las_attempts');
    return $b;
}
function news(string $raw, string $header): int
{
    global $base;
    $c = curl_init("{$base}api/melding.php");
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true, CURLOPT_POSTFIELDS => $raw, CURLOPT_PROXY => '', CURLOPT_HTTPHEADER => ['Content-Type: application/json', "Stripe-Signature: $header"]]);
    curl_exec($c);
    return curl_getinfo($c, CURLINFO_RESPONSE_CODE);
}
$sign = fn (string $raw, ?int $t = null, string $key = 'whsec_test') => 't=' . ($t ??= time()) . ',v1=' . str_repeat('0', 64) . ',v1=' . hash_hmac('sha256', "$t.$raw", $key) . ',v0=x';
$pay = fn (string $nr, array $extra = []) => stripe(function (&$d) use ($pdo, $nr, $extra) { $ref = $pdo->query("SELECT ref FROM las_orders WHERE nr = '$nr'")->fetchColumn(); $d[$ref] = $extra + ['status' => 'complete', 'payment_status' => 'paid'] + $d[$ref]; });
$test = ['stripe_secret_key' => 'sk_test_nep', 'stripe_public_key' => 'pk_test_nep', 'stripe_webhook' => 'whsec_test', 'stripe_test_url' => 'http://127.0.0.1:' . getenv('NEP_STRIPE_POORT')];

echo "Zelfde prijzen op de server en op de site\n";
$js = file_get_contents(__DIR__ . '/../../preview/prijzen.js');
preg_match_all('/name: "[^"]+", n: (\d+), price: ([\d.]+)(, tip: true)?(, monthly: true)?/', $js, $m, PREG_SET_ORDER);
preg_match('/const PAKKETTEN = (.*);/', file_get_contents(__DIR__ . '/../../preview/api/betalen.php'), $p);
check('pakketten gelijk', array_map(fn ($x) => [(int) $x[1], (int) round($x[2] * 100), ($x[4] ?? '') !== ''], $m) === json_decode($p[1]), $m);

echo "\nKopen zonder naam en wachtwoord\n";
member('vast@voorbeeld.nl');
$last = function () { $m = mails(); return end($m)[2]; };
$key = fn (string $kind) => preg_match("/#$kind=(\w+)/", $last(), $x) ? $x[1] : '';
$k = new Browser($base); $buy = ['koper' => true, 'deur' => 'sophie', 'mail' => 'koper@voorbeeld.nl', 'geboren' => ['dag' => 3, 'maand' => 4, 'jaar' => 1990], 'akkoord' => true, 'koop' => 'p1'];
check('koper: ook dan 18+ en akkoord', $k->post('register', ['akkoord' => false] + $buy)['field'] === 'akkoord' && $k->post('register', ['geboren' => null] + $buy)['field'] === 'geboren');
check('koper: aangevraagd', $k->post('register', $buy) === ['status' => 200, 'ok' => true]);
check('koper: aankoop in de link', preg_match('/#bevestig=\w+\.p1\b/', $last()) === 1);
check('koper: zonder wachtwoord niet in te loggen', $k->post('login', ['mail' => 'koper@voorbeeld.nl', 'pass' => ''])['error'] === 'pass');
$o = new Browser($base); $r = $o->post('confirm', ['token' => $key('bevestig'), 'koop' => 'p1']);
check('koper: andere browser, zonder wachtwoord binnen', ($r['ok'] ?? false) && $r['ik']['naam'] === '' && $r['ik']['wachtwoord'] === false);
check('koper: wachtwoord wijzigen kan niet zomaar', $o->post('password', ['pass' => '', 'nieuw' => 'avond aan zee'])['error'] === 'geen_pass');
check('koper: nog een keer geeft hetzelfde antwoord', $k->post('register', $buy) === ['status' => 200, 'ok' => true]);
check('koper: dan een inloglink met de aankoop', preg_match('/#inloglink=\w+\.p1\b/', $last()) === 1 && ($k->post('linklogin', ['token' => $key('inloglink')])['ok'] ?? false));
check('koper: wissen met e-mailadres', $o->post('delete', ['mail' => 'ander@voorbeeld.nl'])['error'] === 'mail' && $o->post('delete', ['mail' => 'koper@voorbeeld.nl'])['ok'] && $k->post('me')['status'] === 401);
check('koper: bestaand wachtwoord blijft werken', $k->post('register', ['mail' => 'vast@voorbeeld.nl'] + $buy)['ok'] && $o->post('login', ['mail' => 'vast@voorbeeld.nl', 'pass' => 'avond aan zee'])['ok']);
$pdo->exec('DELETE FROM las_attempts');
$pdo->exec('DELETE FROM las_tel');

echo "\nZonder sleutels\n";
$a = member('a@voorbeeld.nl');
$r = $a->post('koop', ['pakket' => 1]);
check('alleen een voorbeeld, niets bewaard', ($r['voorbeeld'] ?? false) === true && !isset($r['venster']) && (int) $one('SELECT COUNT(*) FROM las_orders') === 0, $r);
check('melding gaat niet open', news('{}', $sign('{}')) === 400);
cfg(['stripe_secret_key' => 'sk_live_nep', 'stripe_public_key' => 'pk_live_nep'] + $test);
check('echte sleutels doen niets zonder toestemming', ($a->post('koop', ['pakket' => 1])['voorbeeld'] ?? false) === true);
cfg(['stripe_public_key' => 'pk_live_nep', 'pay_live' => true] + $test);
check('sleutels van twee soorten doen niets', ($a->post('koop', ['pakket' => 1])['voorbeeld'] ?? false) === true);

echo "\nEén keer kopen, met testsleutels\n";
cfg($test);
check('niet ingelogd', (new Browser($base))->post('koop', ['pakket' => 1])['error'] === 'login');
check('onbekend pakket en bedrag', $a->post('koop', ['pakket' => 9])['status'] === 400 && $a->post('koop', ['bedrag' => 4])['status'] === 400 && $a->post('koop', ['pakket' => '1'])['status'] === 400);
$r = $a->post('koop', ['pakket' => 1, 'vonken' => 99999, 'cents' => 1]);
$log = sent(); $call = end($log);
check('venster met testsleutel, nooit de geheime sleutel', $r['test'] === true && $r['venster']['sleutel'] === 'pk_test_nep' && !str_contains(json_encode($r), 'sk_test'), $r);
check('Stripe krijgt ons bedrag en niets over personages', $call['in']['line_items'][0]['price_data']['unit_amount'] === '999' && $call['in']['mode'] === 'payment' && $call['in']['ui_mode'] === 'elements' && !preg_match('/sophie|romy|deur/i', json_encode($call)), $call);
check('alleen onze betaalkeuzes', $call['in']['allowed_payment_method_types'] === ['ideal', 'card', 'bancontact'] && $call['in']['wallet_options']['link']['display'] === 'never', $call['in']);
$nr = $r['nr'];
check('zonder vinkje niet verder', $a->post('akkoord', ['nr' => $nr])['field'] === 'akkoord' && $a->post('akkoord', ['nr' => $nr, 'akkoord' => true])['ok']);
$r = $a->post('bestelling', ['nr' => $nr]);
check('nog niet betaald: geen vonken', $r['stand'] === 'open' && $r['ik']['credits'] === 0, $r);
$b = member('b@voorbeeld.nl');
check('bestelling van een ander', $b->post('bestelling', ['nr' => $nr])['status'] === 404);
$pay($nr, ['amount_total' => 1]);
check('ander bedrag telt niet', $a->post('bestelling', ['nr' => $nr])['stand'] === 'onbekend');
$pay($nr, ['amount_total' => 999, 'livemode' => true]);
check('echt en test door elkaar telt niet', $a->post('bestelling', ['nr' => $nr])['stand'] === 'onbekend');
$pay($nr, ['amount_total' => 999, 'livemode' => false]);
$n = count(mails());
$raw = json_encode(['type' => 'checkout.session.completed', 'livemode' => false, 'data' => ['object' => ['client_reference_id' => $nr]]]);
together(array_map(fn () => $a->handle('bestelling', ['nr' => $nr]), range(1, 8)));
check('melding erbij', news($raw, $sign($raw)) === 200);
$r = $a->post('bestelling', ['nr' => $nr]);
check('tien keer nagevraagd, één keer 200 vonken', $r['stand'] === 'betaald' && $r['ik']['credits'] === 200, $r);
check('één mail', count(mails()) === $n + 1 && str_contains(mails()[$n][2], 'DIT WAS EEN TEST') && str_contains(mails()[$n][2], '9,99'));
check('testvonken zijn gratis vonken: geen AI-geld in het potje', $r['ik']['gratis'] === 200 && (int) $one("SELECT rest FROM las_ai_pot WHERE naam = 'betaald'") === 0);
check('uitgaven bijgehouden', $r['ik']['betalen']['uitgegeven'] === 999);
check('overzicht toont het bedrag van de testbetaling', ($k = $r['ik']['overzicht'][0])['aantal'] === 200 && $k['betaald'] === ['centen' => 999, 'maand' => false, 'test' => true] && !isset($k['ref']), $k);

echo "\nMaximum\n";
check('boven onze standaardgrens: niet "zelf gekozen"', ($r = $a->post('koop', ['bedrag' => 21]))['error'] === 'maximum' && str_contains($r['message'], 'standaard') && $a->post('me')['ik']['betalen']['gekozen'] === false && ($a->post('koop', ['bedrag' => 20])['ok'] ?? false));
check('maximum aanpassen', $a->post('maximum', ['maximum' => 45])['status'] === 400 && $a->post('maximum', ['maximum' => 60])['ik']['betalen'] === ['kassa' => 'test', 'maximum' => 60, 'gekozen' => true, 'uitgegeven' => 999, 'abo' => null]);
check('boven het zelf gekozen maximum', str_contains($a->post('koop', ['bedrag' => 75])['message'], 'zelf koos'));
$r1 = $a->post('koop', ['bedrag' => 50]); $r2 = $a->post('koop', ['bedrag' => 50]);
check('eigen bedrag: 25 vonken per euro', (int) $one("SELECT credits FROM las_orders WHERE nr = '{$r1['nr']}'") === 1250);
$a->post('akkoord', ['nr' => $r1['nr'], 'akkoord' => true]); $pay($r1['nr']);
check('niet teruggekomen naar de site: vonken komen er toch bij', $a->post('me')['ik']['credits'] === 1450);
check('tweede venster stopt bij het maximum', $a->post('akkoord', ['nr' => $r2['nr'], 'akkoord' => true])['error'] === 'maximum');

$tel = $pdo->query("SELECT stap, n FROM las_tel WHERE wat = 'vonken' AND test = 1")->fetchAll(PDO::FETCH_KEY_PAIR);
check('stappen geteld: betaald één keer per bestelling', $tel['betaald'] === 2 && $tel['betaalknop'] === 2 && $tel['grens'] === 3 && $tel['kassa'] >= 2, $tel);
echo "\nPer maand\n";
$r = $b->post('koop', ['pakket' => 3]); $other = $b->post('koop', ['pakket' => 3]);
$b->post('akkoord', ['nr' => $r['nr'], 'akkoord' => true]); $pay($r['nr']);
$r = $b->post('bestelling', ['nr' => $r['nr']]);
check('maandpakket loopt', $r['ik']['credits'] === 400 && $r['ik']['betalen']['abo'] === ['pakket' => 3, 'stopt' => null], $r);
check('geen tweede maandpakket', $b->post('koop', ['pakket' => 4])['error'] === 'abo' && $b->post('akkoord', ['nr' => $other['nr'], 'akkoord' => true])['error'] === 'abo');
$sub = $one('SELECT ref FROM las_abos');
$month = fn (string $id, int $cents = 1499, string $why = 'subscription_cycle') => json_encode(['type' => 'invoice.paid', 'livemode' => false, 'data' => ['object' => ['id' => $id, 'billing_reason' => $why, 'amount_paid' => $cents, 'parent' => ['subscription_details' => ['subscription' => $sub]]]]]);
$raw = $month('in_1');
check('valse handtekening', news($raw, $sign($raw, null, 'whsec_fout')) === 400 && news($raw, '') === 400 && news($raw . ' ', $sign($raw)) === 400);
check('oude handtekening', news($raw, $sign($raw, time() - 4000)) === 400);
check('nog 400', $b->post('me')['ik']['credits'] === 400);
news($raw, $sign($raw)); news($raw, $sign($raw));
$x = $month('in_0', 1499, 'subscription_create'); news($x, $sign($x)); $x = $month('in_2', 1); news($x, $sign($x));
check('nieuwe maand één keer, eerste maand niet dubbel, ander bedrag niet', $b->post('me')['ik']['credits'] === 800);
stripe(function (&$d) { $d['stuk'] = true; });
check('storing: opzeggen en wissen zeggen eerlijk dat het niet lukte', $b->post('opzeggen')['status'] === 502 && $b->post('delete', ['pass' => 'avond aan zee'])['status'] === 502 && $b->post('me')['status'] === 200);
check('storing: kopen ook', $a->post('koop', ['pakket' => 0])['error'] === 'kassa' || $a->post('maximum', ['maximum' => 0])['ok'] && $a->post('koop', ['pakket' => 0])['error'] === 'kassa');
stripe(function (&$d) { unset($d['stuk']); });
check('opgezegd, loopt nog door', ($b->post('opzeggen')['ik']['betalen']['abo']['stopt'] ?? 0) > time());
$raw = json_encode(['type' => 'customer.subscription.deleted', 'data' => ['object' => ['id' => $sub]]]);
news($raw, $sign($raw));
check('afgelopen: vonken blijven', ($ik = $b->post('me')['ik'])['betalen']['abo'] === null && $ik['credits'] === 800);
$r = $b->post('maximum', ['maximum' => 0]); $r = $b->post('koop', ['pakket' => 4]); $b->post('akkoord', ['nr' => $r['nr'], 'akkoord' => true]); $pay($r['nr']); $b->post('bestelling', ['nr' => $r['nr']]);
check('download bevat bestellingen', count($b->post('export')['gegevens']['bestellingen']) === 3);
check('account wissen', $b->post('delete', ['pass' => 'avond aan zee'])['ok'] === true);
$log = sent();
check('abonnement is dan echt gestopt bij Stripe', str_starts_with(end($log)['wat'], 'DELETE subscriptions/sub_'), end($log));
check('bestelling blijft zonder naam staan', (int) $one("SELECT COUNT(*) FROM las_orders WHERE user_id IS NULL AND state = 'betaald'") === 3 && (int) $one('SELECT COUNT(*) FROM las_abos WHERE user_id IS NOT NULL') === 0);

echo "\nNoodstop\n";
cfg(['pay_stop' => true] + $test);
check('kassa dicht', ($a->post('koop', ['pakket' => 0])['voorbeeld'] ?? false) === true);
echo $fails ? "\n$fails FOUT\n" : "\nAlles goed\n";
exit($fails ? 1 : 0);
