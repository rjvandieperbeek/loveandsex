<?php
/* Test Avond voor drie: koppelen, wat elke telefoon ziet, de vier rondes, kopen en de knop van ronde 4. Zie README.
   Gebruik: php samen.php <basis-url> <mailbestand>, met LAS_CONFIG, NEP_STRIPE en NEP_STRIPE_POORT. Gebruik een kopie van de config en een lege database. */
[$_, $base, $mailFile] = $argv;
$fails = 0;
function check(string $what, bool $ok, mixed $got = null): void { global $fails; echo $ok ? 'ok   ' : 'FOUT ', $what, $ok ? '' : ' ' . json_encode($got, JSON_UNESCAPED_UNICODE), "\n"; $fails += $ok ? 0 : 1; }
$cfgFile = getenv('LAS_CONFIG');
$start = include $cfgFile;
function cfg(array $extra): void { global $cfgFile, $start; file_put_contents($cfgFile, '<?php return ' . var_export($extra + $start, true) . ';', LOCK_EX); sleep(3); }
function stripe(callable $change): void { $f = getenv('NEP_STRIPE'); $h = fopen($f, 'c+'); flock($h, LOCK_EX); $d = json_decode((string) stream_get_contents($h), true) ?: []; $change($d); rewind($h); ftruncate($h, 0); fwrite($h, json_encode($d)); fclose($h); }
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
$pay = fn (string $nr, array $extra = []) => stripe(function (&$d) use ($pdo, $nr, $extra) { $ref = $pdo->query("SELECT ref FROM las_orders WHERE nr = '$nr'")->fetchColumn(); $d[$ref] = $extra + ['status' => 'complete', 'payment_status' => 'paid'] + $d[$ref]; });
$test = ['stripe_secret_key' => 'sk_test_nep', 'stripe_public_key' => 'pk_test_nep', 'stripe_webhook' => 'whsec_test', 'stripe_test_url' => 'http://127.0.0.1:' . getenv('NEP_STRIPE_POORT')];

/* Eén telefoon. */
final class Phone
{
    public array $zie = [];
    public string $id = '';
    public string $token = '';
    public function __construct(public Browser $b) {}
    public function start(array $in): array { $r = $this->b->post('samen', $in + ['volwassen' => true]); [$this->id, $this->token, $this->zie] = [$r['id'] ?? '', $r['token'] ?? '', $r['zie'] ?? []]; return $r; }
    public function look(): array { $r = $this->b->post('samen', ['wat' => 'kijk', 'id' => $this->id, 'token' => $this->token]); return $this->zie = $r['zie'] ?? $r; }
    public function tap(string $do, mixed $x = null, ?int $sid = null): array { $this->look(); $r = $this->b->post('samen', ['wat' => 'doe', 'id' => $this->id, 'token' => $this->token, 'sid' => $sid ?? $this->zie['sid'] ?? 0, 'actie' => $do, 'x' => $x]); return $this->zie = $r['zie'] ?? $r; }
    public function open(string $wat = 'open'): array { return $this->b->post('samen', ['wat' => $wat, 'id' => $this->id, 'token' => $this->token]); }
}
$clean = fn () => $pdo->exec('DELETE FROM las_attempts');
$state = function (Phone $p, ?callable $change = null) use ($pdo) {
    $q = $pdo->prepare('SELECT stand FROM las_avonden WHERE id = ?'); $q->execute([$p->id]);
    $s = json_decode((string) $q->fetchColumn(), true);
    if ($change) { $change($s); $pdo->prepare('UPDATE las_avonden SET stand = ?, rev = rev + 1 WHERE id = ?')->execute([json_encode($s), $p->id]); }
    return $s;
};
$cards = require __DIR__ . '/../../preview/api/kaarten/romy.php';

echo "De kaarten\n";
$places = file_get_contents(__DIR__ . '/../../preview/plek.js');
foreach ($cards['plekken'] as $id => $c) check("plek $id is compleet en heeft een tekening", isset($c['naam'], $c['a'], $c['b'], $c['regel'], $c['hoe']) && preg_match('/\b' . ($c['teken'] ?? $id) . ': ?[\'"`]/', $places) === 1);
$codes = array_merge(...array_map(fn ($p) => array_map('strval', array_keys($p)), [...array_values($cards['plagen']), $cards['waarheid'], $cards['doen'], $cards['rand'], $cards['plekken']]));
check('elke code komt één keer voor', count($codes) === count(array_unique($codes)), $codes);

echo "Koppelen\n";
cfg($test);
$n = new Phone(member('noor@voorbeeld.nl')); $d = new Phone(new Browser($base));
check('zonder 18+ geen avond', $n->b->post('samen', ['wat' => 'maak', 'naam' => 'Noor'])['status'] === 400);
check('geen html in een naam', $n->start(['wat' => 'maak', 'naam' => '<b>x'])['status'] === 400);
$r = $n->start(['wat' => 'maak', 'naam' => 'Noor']);
check('een avond met link en code', $n->zie['st'] === 'wacht' && str_contains($r['link'], 'samen.html#kom=') && preg_match('/^[A-Z]+ \d{4}$/', $r['code']) === 1, $r);
check('verkeerde code', $d->start(['wat' => 'kom', 'code' => 'GEMBER 0', 'naam' => 'Daan'])['status'] === 404);
$x = $d->start(['wat' => 'kom', 'code' => strtolower(str_replace(' ', '', $r['code'])), 'naam' => 'Daan']);
check('partner komt binnen met de code', ($d->zie['st'] ?? '') === 'klopt', $x);
check('de link werkt daarna niet meer', (new Phone(new Browser($base)))->start(['wat' => 'kom', 'link' => explode('=', $r['link'])[1], 'naam' => 'Vreemde'])['status'] === 404);
check('een vreemde sleutel ziet niets', $d->b->post('samen', ['wat' => 'kijk', 'id' => $n->id, 'token' => str_repeat('a', 64)])['status'] === 410);
check('partner kan niet zelf beginnen', $d->tap('begin')['st'] === 'klopt');
$n->tap('begin');

echo "Ronde 1\n";
$d->look();
check('ieder een eigen kaart', $n->look()['tekst'] !== $d->zie['tekst'] && !str_contains($n->zie['tekst'] . $d->zie['tekst'], '{'), [$n->zie, $d->zie]);
$sid = $n->zie['sid'];
$n->tap('klaar');
check('de ander ziet niet wie klaar is', $d->look()['klaar'] === false);
$d->tap('klaar');
check('een oude tik telt niet', $n->tap('stem', 'n', $sid)['klaar_stem'] === false, $n->zie);
$n->tap('stem', 'n'); $d->tap('stem', 'n');
check('winnaar', $n->look()['wint'] === 'n' && $n->zie['munt'] === false);
$n->tap('door');
check('daarna de kassa', $d->look()['st'] === 'kassa' && $d->tap('kies', 2)['st'] === 'kassa');

echo "Kopen\n";
check('zonder account niet open', ($q = $d->open())['open'] === false && $q['ingelogd'] === false, $q);
check('met account nog niet gekocht', ($q = $n->open())['open'] === false && $q['ingelogd'] === true && $q['cadeau'] === false, $q);
$k = $n->b->post('koop', ['avond' => true]);
check('bestelling van 7,99 zonder vonken', $k['ok'] === true && $pdo->query("SELECT CONCAT(wat, cents, '/', credits) FROM las_orders WHERE nr = '{$k['nr']}'")->fetchColumn() === 'avond799/0', $k);
$n->b->post('akkoord', ['nr' => $k['nr'], 'akkoord' => true]);
check('nog niet betaald is niet open', $n->open()['open'] === false);
$pay($k['nr']);
$b = $n->b->post('bestelling', ['nr' => $k['nr']]);
check('betaald: de avond staat op het profiel, geen vonken erbij', $b['stand'] === 'betaald' && $b['bestelling']['wat'] === 'avond' && count($b['ik']['avonden']) === 1 && $b['ik']['credits'] === 0, $b);
check('nog eens kopen kan niet', $n->b->post('koop', ['avond' => true])['error'] === 'bezit');
check('de avond gaat voor allebei open', $n->open()['open'] === true && $d->look()['st'] === 'kies', $d->zie);

echo "Ronde 2, 3 en 4\n";
$n->tap('kies', 4);
check('de keuze van de ander blijft geheim', !str_contains(json_encode($d->look()), 'keus') && $d->zie['gekozen'] === false);
$d->tap('kies', 2);
check('de rustigste keuze wint', $n->look()['st'] === 'tod');
$who = $n->zie['beurt'] === 'n' ? [$n, $d] : [$d, $n];
check('alleen wie aan de beurt is kiest', $who[1]->tap('soort', 'doen')['soort'] === null);
$who[0]->tap('soort', 'waarheid');
check('de ander leest de vraag voor', !isset($who[0]->look()['tekst']) && isset($who[1]->look()['tekst']));
$who[1]->tap('beurt'); $who[1]->tap('soort', 'doen');
check('ieder een eigen rol', $n->look()['tekst'] !== $d->look()['tekst']);
$who[1]->tap('beurt');
check('na twee beurten kiezen', $n->look()['st'] === 'kies' && $n->zie['opnieuw'] === true);
$n->tap('kies', 3); $d->tap('kies', 3);
check('halve kaarten', $n->look()['st'] === 'rand' && $n->zie['tekst'] !== $d->look()['tekst']);
$n->tap('klaar'); $d->tap('klaar');
check('de kaars brandt', $n->look()['st'] === 'kaars' && $n->zie['rest'] > 110);
$n->tap('pauze');
check('pauze voor allebei', $d->look()['pauze'] === true && $d->tap('door')['pauze'] === true);
$n->tap('verder');
check('verder pas als beiden willen', $n->look()['pauze'] === true && $d->tap('verder')['pauze'] === false && $d->zie['rest'] > 100);
$d->tap('door'); $n->tap('kies', 4); $d->tap('kies', 4);
echo "Samen vasthouden\n";
/* Houdt een paar keer vast, met een halve seconde ertussen, zoals de telefoon doet. */
$hold = function (int $times, Phone ...$who) { for ($i = 0; $i < $times; $i++) { foreach ($who as $p) $p->tap('houd', true); usleep(450000); } };
check('ronde 4 begint met vasthouden', $n->look()['st'] === 'houd' && $d->look()['st'] === 'houd' && $n->zie['ander'] === false);
$hold(7, $n);
check('alleen vasthouden is niet genoeg', $n->look()['st'] === 'houd' && $d->look()['ander'] === true);
$d->tap('houd', true); $d->tap('houd', false);
check('loslaten ziet de ander', $n->look()['ander'] === false && $n->zie['st'] === 'houd');
$n->tap('houd', false); $n->tap('houd', true); sleep(3);
check('een telefoon die stilvalt telt als losgelaten', $d->look()['ander'] === false);
$n->tap('rustig');
check('liever iets rustigers: allebei terug naar kiezen', $d->look()['st'] === 'kies' && $d->zie['rustig'] === true && $d->zie['gekozen'] === false, $d->zie);
$n->tap('kies', 4); $d->tap('kies', 4);
$sure = function () use ($hold, $n, $d) { if ($n->look()['st'] === 'houd') $hold(6, $n, $d); };
$sure();
check('samen vasthouden opent ronde 4', $n->look()['st'] === 'plekken' && $d->look()['st'] === 'plekken', $n->zie);
$n->tap('mag', array_slice(array_keys($cards['plekken']), 0, 1)); $all = array_keys($cards['plekken']); $d->tap('mag', array_slice($all, 1));
check('geen dubbele keuze: geen kaart, geen uitleg', $n->look()['st'] === 'op' && $d->look()['st'] === 'op');
check('de keuzes zijn gewist', $state($n)['mag'] === ['n' => [], 'd' => []]);
$n->tap('door'); $n->tap('kies', 4); $d->tap('kies', 4); $sure();
$n->tap('mag', [...$all, 'verzonnen']); $d->tap('mag', $all);
check('ieder een helft van dezelfde kaart', $n->look()['st'] === 'half' && $n->zie['id'] === $d->look()['id'] && $n->zie['tekst'] !== $d->zie['tekst'], $n->zie);
check('nergens staat hoeveel er nog zijn', array_diff(array_keys($n->zie), ['rev', 'sid', 'st', 'ik', 'namen', 'pauze', 'betaald', 'klaar', 'id', 'teken', 'naam', 'tekst', 'regel', 'hoe', 'ok']) === [], array_keys($n->zie));
$first = $n->zie['tekst']; $n->tap('ruil');
check('helften ruilen', $d->look()['tekst'] === $first || str_replace('Noor', 'Daan', $d->zie['tekst']) === $first, [$first, $d->zie['tekst']]);
$n->tap('anders'); $n->look();
$n->tap('genoeg');
echo "Twee kaarten voor één plek\n";
$state($n, function (&$s) { $s['st'] = 'plekken'; $s['klaar'] = []; $s['mag'] = ['n' => [], 'd' => []]; });
$names = array_column($n->look()['plekken'], 1);
check('één tegel per plek', $names === array_values(array_unique(array_column($cards['plekken'], 'naam'))) && in_array('De bank', $names, true), $names);
$got = [];
for ($i = 0; $i < 12; $i++) {
    $state($n, function (&$s) { $s['st'] = 'plekken'; $s['klaar'] = []; $s['mag'] = ['n' => [], 'd' => []]; });
    $n->tap('mag', ['bank', 'raam']); $d->tap('mag', ['raam', 'bank']); $s = $state($n);
    $got[] = [$s['plek'], ...$s['over']];
}
$four = array_values(array_filter($got, fn ($g) => count($g) === 4));
check('allebei de bank en het raam: vier kaarten, eerst van elke plek één', $four && !array_filter($four, fn ($g) => rtrim($g[0], '2') === rtrim($g[1], '2')), $got);
check('wie dezelfde plek kiest, krijgt altijd een kaart', !array_filter($got, fn ($g) => $g[0] === null));
$n->look(); $n->tap('genoeg');
$held = 0;
for ($i = 0; $i < 60; $i++) { $state($n, function (&$s) use ($all) { $s['st'] = 'plekken'; $s['klaar'] = ['n' => 1]; $s['mag'] = ['n' => [$all[0]], 'd' => []]; }); if ($d->tap('mag', [$all[0]])['st'] === 'op') $held++; }
check('Romy houdt af en toe een kaart achter', $held > 0 && $held < 30, $held);

echo "Knop van ronde 4\n";
$owner = new Browser($base);
$set = $owner->post('ronde4', ['aan' => false]);
if ($set['status'] === 403) {
    check('zonder slot van /preview blijft de knop dicht', true);
    $pdo->exec("INSERT INTO las_schakelaars VALUES ('ronde4', 0)");
}
$state($n, function (&$s) { $s['st'] = 'kies'; $s['klaar'] = $s['keus'] = []; });
check('ronde 4 staat niet meer in de lijst', $n->look()['rondes'] === [2, 3, 0], $n->zie);
check('en is ook niet te kiezen', $n->tap('kies', 4)['gekozen'] === false);
$pdo->exec('DELETE FROM las_schakelaars');

echo "Eigen kaarten\n";
check('kaarten beheren kan niet zonder slot', $owner->post('kaarten')['status'] === 403);
file_put_contents($router = tempnam(sys_get_temp_dir(), 'slot'), '<?php http_response_code(401);');
$lock = proc_open([PHP_BINARY, '-S', 'localhost:8096', $router], [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $pipes);
cfg(['site_url' => 'http://localhost:8096/'] + $test);
$l = $owner->post('kaarten');
check('de eigenaar ziet alle vaste kaarten', ($l['ok'] ?? false) && count($l['kaarten']) === count($codes), $l);
check('elke vaste kaart past in de velden', array_filter($l['kaarten'], fn ($c) => count($c['velden']) !== count($l['velden'][$c['ronde']]) || array_filter($c['velden'], fn ($t, $i) => mb_strlen($t) > $l['velden'][$c['ronde']][$i][1], ARRAY_FILTER_USE_BOTH)) === []);
$add = fn (string $round, array ...$cards) => $owner->post('kaarten', ['wat' => 'nieuw', 'ronde' => $round, 'kaarten' => array_map(fn ($c) => ['velden' => $c, 'teken' => 'tafel'], $cards)]);
check('lege, te lange en foute teksten worden geweigerd', $add('waarheid', [' '])['status'] === 400 && $add('waarheid', [str_repeat('a', 131)])['status'] === 400 && $add('doen', ['een'])['status'] === 400 && $add('waarheid', ['<b>x'])['status'] === 400 && $add('rand', ['a', 'b', '{ander}'])['status'] === 400 && $add('niets', ['a'])['status'] === 400);
check('één foute kaart: niets bewaard', $add('waarheid', ['goed'], [''])['status'] === 400 && (int) $one('SELECT COUNT(*) FROM las_kaarten') === 0);
$p = $add('plagen', ['Proef een'], ['Proef twee']);
check('plagen wordt verdeeld over twee stapels', $one("SELECT GROUP_CONCAT(stapel ORDER BY stapel) FROM las_kaarten") === 'eerste,tweede', $p);
$t = $add('plekken', ['Proeftafel', 'Helft een {ander}', 'Helft twee', 'Regel', 'Uitleg'])['nieuw'][0];
$owner->post('kaarten', ['wat' => 'weg', 'code' => 'stoel']);
$q = new Phone(new Browser($base)); $q->start(['wat' => 'maak', 'naam' => 'Noor']); $deck = $state($q)['stapel']['plekken'];
check('een nieuwe avond heeft de nieuwe kaart en niet de weggehaalde', in_array($t, $deck, true) && !in_array('stoel', $deck, true), $deck);
$state($q, function (&$s) use ($t) { $s['st'] = 'half'; $s['plek'] = $t; $s['eerst'] = 'n'; });
$q->look(); check('de eigen kaart komt in het spel, met tekening', ($q->zie['naam'] ?? '') === 'Proeftafel' && $q->zie['teken'] === 'tafel', $q->zie);
$owner->post('kaarten', ['wat' => 'weg', 'code' => $t]);
check('een lopende avond houdt een weggehaalde kaart', $q->look()['naam'] === 'Proeftafel');
$state($q, function (&$s) { $s['st'] = 'plekken'; });
check('de lijst van een lopende avond verandert niet', in_array($t, array_column($q->look()['plekken'], 0), true) && !in_array('stoel', array_column($q->zie['plekken'], 0), true));
$owner->post('kaarten', ['wat' => 'terug', 'code' => 'stoel']);
$owner->post('kaarten', ['wat' => 'wijzig', 'code' => 'w1', 'velden' => ['Andere proefvraag?']]);
$find = fn (array $r, string $c) => array_values(array_filter($r['kaarten'], fn ($k) => $k['code'] === $c))[0];
check('aanpassen en terugzetten', $find($r = $owner->post('kaarten'), 'w1')['velden'] === ['Andere proefvraag?'] && $find($r, 'w1')['anders'] === true && $find($r, 'stoel')['weg'] === false && $find($r, 'stoel')['anders'] === false);
check('oorspronkelijke tekst terug', $find($owner->post('kaarten', ['wat' => 'eerst', 'code' => 'w1']), 'w1')['velden'] === [$cards['waarheid']['w1']]);
foreach (['r1', 'r2', 'r3'] as $c) $last = $owner->post('kaarten', ['wat' => 'weg', 'code' => $c]);
check('de laatste kaart van een stapel blijft', $last['status'] === 409);
$pdo->exec('DELETE FROM las_kaarten'); $pdo->exec("DELETE FROM las_avonden WHERE id = '{$q->id}'");
proc_terminate($lock); unlink($router); cfg($test);

echo "Afscheid en ochtend\n";
$n->tap('kies', 0); $d->tap('kies', 3);
$n->tap('klaar'); $d->tap('klaar');
check('het licht gaat uit', $n->look()['st'] === 'donker' && !isset($n->zie['stap']));
$s = $state($n); check('keuzes gewist na het afscheid', $s['stem'] === [] && $s['over'] === [] && $s['keus'] === []);
check('pas de ochtend erna komt de vraag', $n->zie['morgen'] === true && !isset($n->tap('ja', str_repeat('a', 64))['stap']));
check('niets bewaard voor de vraag', (int) $one('SELECT COUNT(*) FROM las_dozen') === 0);

echo "De kaartendoos\n";
/* Romy houdt af en toe een kaart achter. Deze proef kiest net zo lang tot er iets in ligt. */
$ready = function () use ($state, $n) { $state($n, function (&$s) { [$s['eind'], $s['stap'], $s['ja'], $s['kies'], $s['doos']] = [time() - 7 * 3600, null, [], [], null]; $s['had'] = ['pa3', 'w1', 'd4', 'r3', 'stoel', 'trap']; }); };
$state($n, function (&$s) { $s['had'] = ['bank', 'stoel', 'bank2']; $s['eind'] = time() - 7 * 3600; $s['stap'] = 'kies'; });
check('ook de ochtend erna één tegel per plek', array_column($n->look()['kaarten'], 0) === ['bank2', 'stoel'], $n->zie);
$box = fn (Phone $p, string $key, array $more = []) => $p->b->post('samen', ['wat' => 'doos', 'sleutel' => $key] + $more);
[$kn, $kd] = [bin2hex(random_bytes(32)), bin2hex(random_bytes(32))];
$ready();
check('de vraag, aan ieder apart', $n->look()['stap'] === 'vraag' && $d->look()['stap'] === 'vraag' && $n->zie['ja'] === ['n' => false, 'd' => false], $n->zie);
$n->tap('ja', $kn);
check('na één ja is er nog niets te kiezen en niets bewaard', $d->look()['stap'] === 'vraag' && $d->zie['ja'] === ['n' => true, 'd' => false] && $d->tap('bewaar', ['stoel'])['stap'] === 'vraag' && (int) $one('SELECT COUNT(*) FROM las_dozen') === 0);
check('dezelfde sleutel kan niet twee keer ja zeggen', $d->tap('ja', $kn)['stap'] === 'vraag');
$d->tap('nee');
check('één keer nee: niets bewaard', $n->look()['stap'] === 'nee' && $n->tap('ja', $kn)['stap'] === 'nee' && $state($n)['ja'] === [] && (int) $one('SELECT COUNT(*) FROM las_dozen') === 0);
$ready(); $n->tap('ja', $kn); $d->tap('ja', $kd);
check('twee keer ja: kiezen uit de kaarten van gisteren', $n->look()['stap'] === 'kies' && array_column($n->zie['kaarten'], 0) === ['trap', 'stoel', 'r3', 'd4', 'w1', 'pa3'], $n->zie);
check('van een plek komt geen tekst mee', $n->zie['kaarten'][0][3] === null && $n->zie['kaarten'][4][3] === $cards['waarheid']['w1'] && !str_contains(json_encode($n->zie), '{ander'));
$n->tap('bewaar', ['trap', 'verzonnen']);
check('de ander ziet niet wat is gekozen', $d->look()['gekozen'] === false && $state($n)['kies'] === ['n' => ['trap']] && !array_key_exists('kies', $d->zie));
$d->tap('bewaar', ['stoel']);
check('geen dubbele keuze: niets bewaard, niets te zien', $n->look()['stap'] === 'leeg' && $state($n)['kies'] === [] && (int) $one('SELECT COUNT(*) FROM las_dozen') === 0, $n->zie);
$held = 0;
for ($i = 0; $i < 20 && ($i === 0 || count(json_decode((string) $one('SELECT kaarten FROM las_dozen'), true) ?? []) < 3); $i++) {
    $pdo->exec('DELETE FROM las_dozen'); $ready(); $n->tap('ja', $kn); $d->tap('ja', $kd);
    $n->tap('bewaar', ['trap', 'stoel', 'w1', 'd4']); $d->tap('bewaar', ['w1', 'pa3', 'stoel', 'trap']);
}
$row = $pdo->query('SELECT * FROM las_dozen')->fetch(PDO::FETCH_ASSOC);
$in = json_decode($row['kaarten'], true); sort($in);
check('alleen wat ze allebei kozen ligt erin', $n->look()['stap'] === 'leg' && $n->zie['aantal'] === 3 && $in === ['stoel', 'trap', 'w1'], $row);
check('de sleutels staan er alleen als code', $row['token_n'] === hash('sha256', $kn) && $row['token_d'] === hash('sha256', $kd) && !str_contains(json_encode($row), $kn));
check('de avond onthoudt de losse keuzes niet', $state($n)['kies'] === [] && $state($n)['ja'] === []);
$x = $box($d, $kd);
check('met een eigen sleutel zie je de doos', $x['ok'] && $x['ik'] === 'd' && $x['namen'] === ['n' => 'Noor', 'd' => 'Daan'] && count($x['kaarten']) === 3, $x);
check('zonder goede sleutel niet', $box($n, str_repeat('b', 64))['status'] === 410 && $box($n, '')['status'] === 410);

echo "De volgende avond met de doos\n";
$clean();
$pair = function (string $a, string $b) use ($n, $clean, $base) {
    $clean(); $p = new Phone($n->b); $q = new Phone(new Browser($base));
    $r = $p->start(['wat' => 'maak', 'naam' => 'Noor', 'doos' => $a, 'gehad' => ['w1', 'stoel', 'trap']]);
    $q->start(['wat' => 'kom', 'code' => $r['code'], 'naam' => 'Daan', 'doos' => $b]);
    return [$p, $q];
};
[$p, $q] = $pair($kn, $kd); $s = $state($p);
check('allebei de sleutel: hun kaarten liggen bij de bovenste', $p->look()['doos'] === true && array_search('w1', $s['stapel']['waarheid'], true) < 3 && array_search('stoel', $s['stapel']['plekken'], true) < 4 && count($s['stapel']['waarheid']) === count($cards['waarheid']), $s['stapel']);
$state($p, function (&$s) { $s['st'] = 'plekken'; });
$red = array_column(array_filter($p->look()['plekken'], fn ($c) => $c[3]), 0); sort($red);
check('hun plekken zijn rood', $red === ['stoel', 'trap'], $p->zie);
$state($p, function (&$s) { $s['st'] = 'donker'; $s['eind'] = time() - 7 * 3600; $s['had'] = ['w1', 'd2', 'bed']; });
check('de ochtend erna meteen kiezen, zonder wat er al in ligt', $p->look()['stap'] === 'kies' && $p->zie['erbij'] === true && array_column($p->zie['kaarten'], 0) === ['bed', 'd2'], $p->zie);
$p->tap('bewaar', ['bed', 'd2']); $q->tap('bewaar', ['bed', 'd2']);
$after = $box($p, $kn); check('ze komen erbij in dezelfde doos', count($after['kaarten']) >= 4 && (int) $one('SELECT COUNT(*) FROM las_dozen') === 1, $after);
[$p, $q] = $pair($kd, $kn); check('ook de ander kan beginnen', $p->look()['doos'] === true);
[$p, $q] = $pair($kn, ''); $state($p, function (&$s) { $s['st'] = 'plekken'; });
check('zonder tweede sleutel blijft de doos dicht', !array_filter($p->look()['plekken'], fn ($c) => $c[3]) && $state($p)['doos'] === null);
[$p, $q] = $pair($kn, $kn); check('twee keer dezelfde sleutel opent niets', $p->look()['doos'] === false);

echo "Eruit halen en weggooien\n";
$x = $box($d, $kd, ['actie' => 'eruit', 'x' => 'stoel']);
check('één van de twee haalt een kaart eruit, voor allebei', !in_array('stoel', array_column($box($n, $kn)['kaarten'], 0), true) && count($x['kaarten']) === count($after['kaarten']) - 1, $x);
[$p, $q] = $pair($kn, $kd);
check('één van de twee gooit alles weg', $box($d, $kd, ['actie' => 'wis'])['leeg'] === true && (int) $one('SELECT COUNT(*) FROM las_dozen') === 0 && $box($n, $kn)['status'] === 410);
$clean(); check('met een weggegooide doos kan geen avond beginnen', $n->b->post('samen', ['wat' => 'maak', 'naam' => 'Noor', 'volwassen' => true, 'doos' => $kn])['status'] === 410);
$state($p, function (&$s) { $s['st'] = 'plekken'; });
check('een lopende avond kent ze dan ook niet meer', !array_filter($p->look()['plekken'], fn ($c) => $c[3]));
$state($p, function (&$s) { $s['st'] = 'donker'; $s['eind'] = time() - 7 * 3600; $s['had'] = ['bed']; });
check('en Romy vraagt het de ochtend erna opnieuw', $p->look()['stap'] === 'vraag');
$pdo->exec("INSERT INTO las_dozen VALUES ('x', '" . hash('sha256', $kn) . "', 'y', 'Noor', 'Daan', '[\"w1\"]', 1, " . (time() - 366 * 86400) . ')');
check('na een jaar dicht is hij weg', $box($n, $kn)['status'] === 410);
$pdo->exec("DELETE FROM las_avonden WHERE id <> '{$n->id}'"); $clean(); $opt = 'stoel';

echo "Opruimen\n";
$pdo->exec('UPDATE las_avonden SET op = op - 3 * 86400');
check('na twee dagen voorbij', $n->look()['status'] === 410);
$clean(); $m = new Phone($n->b); $m->start(['wat' => 'maak', 'naam' => 'Noor', 'gehad' => $codes, 'boven' => $opt]);
check('de oude avond is gewist', (int) $one('SELECT COUNT(*) FROM las_avonden') === 1);
$e = $m->open(); check('een doos die een jaar dicht bleef, is gewist', (int) $one('SELECT COUNT(*) FROM las_dozen') === 0);
check('een nieuwe avond is meteen open', $e['open'] === true && $e['zie']['betaald'] === true);
$m->tap('stop'); check('ingetrokken uitnodiging', $m->look()['st'] === 'gestopt');
$clean();
echo $fails ? "\n$fails fout\n" : "\nAlles goed\n";
exit($fails ? 1 : 0);
