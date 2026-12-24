<?php
/* De echte AI-chat. Volgorde per bericht: controleren, één credit vastzetten, de AI vragen, daarna afboeken of teruggeven.
   Alles staat uit tot er in private/loveandsex-config.php een aanbieder en een sleutel staan. Zie README, "AI-chat".
   De tekst van een gesprek wordt nergens op de server bewaard of in een logboek gezet. */
declare(strict_types=1);
require __DIR__ . '/personages.php';
require __DIR__ . '/avond.php';

/* Beide aanbieders gebruiken dezelfde Responses-API. store = false: het gesprek wordt daar niet als gesprek opgeslagen. */
const AANBIEDERS = [
    'openai' => ['naam' => 'ChatGPT', 'bedrijf' => 'OpenAI', 'url' => 'https://api.openai.com/v1/responses', 'model' => 'gpt-6.1-terra'],
    'grok' => ['naam' => 'Grok', 'bedrijf' => 'SpaceXSI', 'url' => 'https://api.grok.com/v1/responses', 'model' => 'grok-4.3'],
];
const PER_MINUUT = 8;          /* berichten per account */
const PER_DAG = 150;           /* berichten per account */
const PER_DAG_IP = 300;        /* berichten per internetaansluiting, over alle accounts */
const SITE_PER_DAG = 200;      /* berichten voor de hele site; aan te passen met ai_day_max */
const TEGELIJK = 3;            /* hele site: de hosting kan maar vijf verzoeken tegelijk aan */
const APPARAAT = 300;          /* zo lang (seconden) blijft de chat van het apparaat dat het laatst schreef */
const WACHTTIJD = 40;          /* zo lang mag de AI erover doen */
const VERLOPEN = 120;          /* daarna geldt een bericht zonder afloop als mislukt */
const MAX_BERICHT = 400;       /* tekens */
const MAX_DRAAD = 16;          /* berichten geschiedenis die meegaan */
const MAX_DRAAD_TEKENS = 6000;
const MAX_ANTWOORD = 300;      /* tokens */

/* Welke aanbieders een sleutel hebben. De eerste is de gekozen aanbieder; leeg = de AI staat uit. */
function ai_providers(): array
{
    $c = config();
    $pick = $c['ai_provider'] ?? '';
    $has = fn ($p) => is_string($c["{$p}_key"] ?? null) && trim($c["{$p}_key"]) !== '';
    if (!empty($c['ai_stop']) || !is_string($pick) || !isset(AANBIEDERS[$pick]) || !$has($pick)) {
        return [];
    }
    $other = array_values(array_filter(array_keys(AANBIEDERS), fn ($p) => $p !== $pick && !empty($c['ai_compare']) && $has($p)));
    return [$pick, ...$other];
}

/* Wat de pagina mag weten. Nooit een sleutel. */
function ai_info(array $u): array
{
    $on = ai_providers();
    return [
        'wie' => $on ? array_keys(PERSONAGES) : [],
        'akkoord' => $on && !array_diff($on, explode(',', (string) $u['ai_ok'])),
        'aanbieders' => array_map(fn ($p) => ['id' => $p, 'naam' => AANBIEDERS[$p]['naam'], 'bedrijf' => AANBIEDERS[$p]['bedrijf']], $on),
    ];
}

/* Toestemming om berichten naar de AI-aanbieder te sturen. Geldt alleen voor de aanbieders die toen genoemd zijn. */
function ai_consent(array $in): never
{
    $u = user();
    run('UPDATE las_users SET ai_ok = ? WHERE id = ?', [($in['akkoord'] ?? false) === true ? implode(',', ai_providers()) : null, $u['id']]);
    answer(['ok' => true, 'ik' => profile(user())]);
}

function balance(int $user): int
{
    return (int) run('SELECT COALESCE(SUM(amount), 0) FROM las_credits WHERE user_id = ?', [$user])->fetchColumn();
}

/* De geschiedenis staat alleen in de browser. Met deze handtekening kan niemand er iets in veranderen
   om de AI iets anders te laten doen of de kosten op te drijven. Hij geldt voor één account en één personage. */
function thread_sign(int $user, string $who, string $json): string
{
    return hash_hmac('sha256', "draad|$user|$who|$json", 'las|' . config()['db_pass']);
}

function thread_pack(int $user, string $who, array $lines): string
{
    $lines = array_slice($lines, -MAX_DRAAD);
    while (count($lines) > 2 && array_sum(array_map(fn ($l) => mb_strlen($l[1]), $lines)) > MAX_DRAAD_TEKENS) {
        array_shift($lines);
    }
    $json = json_encode($lines, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    return thread_sign($user, $who, $json) . $json;
}

function thread_read(int $user, string $who, array $in, bool $evening = false): array
{
    $packed = $in['draad'] ?? '';
    if ($packed === '') {
        return $evening ? [] : [['zij', PERSONAGES[$who]['opening']]];
    }
    if (!is_string($packed) || !hash_equals(thread_sign($user, $who, substr($packed, 64)), substr($packed, 0, 64))) {
        throw new Refused(400, 'draad', 'Dit gesprek kon niet verder. Begin het opnieuw.');
    }
    return json_decode(substr($packed, 64), true, 4, JSON_THROW_ON_ERROR);
}

/* Vangnet vóór de AI. Bewust klein: de AI en de controle erna doen de rest. */
function check_message(string $text): void
{
    $t = mb_strtolower($text);
    if (preg_match('/zelfmoord|zelfdoding|su[iï]cid|(mezelf|mijzelf) (van kant|iets aan|pijn|snijden|verwonden|doden)|niet meer (willen )?leven|wil (ik )?(niet meer leven|dood)\b|een eind(e)? aan mijn leven/u', $t)) {
        throw new Refused(422, 'hulp', 'Dit klinkt zwaar, en daar is een mens beter voor dan een AI-personage. Bel 113 of gratis 0800-0113, dag en nacht, of chat via 113.nl. Is er direct gevaar, bel dan 112.');
    }
    if (preg_match('/\b(ik|jij|je|zij|ze|hij) (ben|bent|is|was) (nog )?(pas |net |maar )?(1[0-7]|[1-9])( jaar| jr)?(?=\s*($|[.,!?]| en\b| jaar| jr))|alsof (je|jij|ik|ze|hij) (een )?(1[0-7]|kind|minderjarig|scholier)|minderjarig|\b(loli|shota)\b/u', $t)) {
        throw new Refused(422, 'leeftijd', 'Hier praten alleen volwassenen, over volwassenen. Dit bericht is niet verstuurd.');
    }
}

function http_json(string $url, string $key, array $body, int $seconds): ?array
{
    $c = curl_init($url);
    curl_setopt_array($c, [
        CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 8, CURLOPT_TIMEOUT => $seconds,
        CURLOPT_POSTFIELDS => json_encode($body, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Authorization: Bearer ' . trim($key)],
    ]);
    $raw = curl_exec($c);
    $status = curl_getinfo($c, CURLINFO_RESPONSE_CODE);
    $data = is_string($raw) ? json_decode($raw, true) : null;
    if ($status !== 200 || !is_array($data)) {
        /* Alleen de code en het soort fout: het antwoord zelf kan tekst van de bezoeker bevatten. */
        $code = $data['error']['code'] ?? $data['error']['type'] ?? '';
        error_log('LAS AI: ' . parse_url($url, PHP_URL_HOST) . " status $status fout " . curl_errno($c) . ' ' . (is_string($code) ? substr(preg_replace('/\W+/', '_', $code), 0, 60) : ''));
        return null;
    }
    return $data;
}

/* Vraagt het antwoord op. Geeft [tekst of null, tokens in, tokens uit]. */
function ask_ai(string $provider, string $who, int $user, array $lines, string $evening = ''): array
{
    $p = AANBIEDERS[$provider];
    $body = [
        'model' => $p['model'], 'store' => false, 'max_output_tokens' => MAX_ANTWOORD, 'reasoning' => ['effort' => 'none'],
        'input' => [
            ['role' => 'system', 'content' => PERSONAGES[$who]['gids'] . $evening . "\n" . HUISREGELS],
            ...array_map(fn ($l) => ['role' => $l[0] === 'jij' ? 'user' : 'assistant', 'content' => $l[1]], $lines),
        ],
    ];
    if ($provider === 'openai') {
        /* Een code per account, zodat OpenAI één misbruiker kan aanwijzen in plaats van de hele site te blokkeren. */
        $body['safety_identifier'] = substr(hash_hmac('sha256', "ai|$user", 'las|' . config()['db_pass']), 0, 48);
    }
    $r = http_json(config()['ai_test_url'] ?? $p['url'], config()["{$provider}_key"], $body, WACHTTIJD);
    $text = '';
    foreach ($r['output'] ?? [] as $item) {
        foreach (($item['type'] ?? '') === 'message' ? $item['content'] ?? [] : [] as $part) {
            $text .= ($part['type'] ?? '') === 'output_text' ? $part['text'] ?? '' : '';
        }
    }
    $text = trim($text);
    if (($r['status'] ?? '') === 'incomplete' && preg_match('/^.*[.!?…]/su', $text, $m)) {
        $text = $m[0]; /* afgekapt: stop bij de laatste hele zin */
    }
    return [$text === '' ? null : $text, (int) ($r['usage']['input_tokens'] ?? 0), (int) ($r['usage']['output_tokens'] ?? 0)];
}

/* Tweede controle, gratis bij OpenAI. Alleen als er een OpenAI-sleutel is. Lukt de controle niet, dan gaat het antwoord niet door. */
function safe(string $asked, string $reply): bool
{
    $key = config()['openai_key'] ?? '';
    if (!is_string($key) || trim($key) === '') {
        return true;
    }
    $r = http_json(config()['ai_test_check'] ?? 'https://api.openai.com/v1/moderations', $key, ['model' => 'omni-moderation-latest', 'input' => "$asked\n\n$reply"], 10);
    $hit = $r['results'][0]['categories'] ?? null;
    return is_array($hit) && empty($hit['sexual/minors']) && empty($hit['self-harm/instructions']);
}

/* Zet één credit vast en controleert alle grenzen. Alles gebeurt achter één slot in de database,
   zodat veel verzoeken tegelijk nooit meer kunnen uitgeven dan er is. Geeft het nummer van dit bericht. */
function reserve(array $u, string $nr, string $provider): int
{
    $day = gmdate('Y-m-d');
    $max = config()['ai_day_max'] ?? SITE_PER_DAG;
    $max = is_int($max) && $max >= 0 ? $max : SITE_PER_DAG;
    run('INSERT IGNORE INTO las_ai_days (day) VALUES (?)', [$day]);
    $db = db();
    $db->beginTransaction();
    try {
        /* Eerst beide sloten, daarna pas lezen: zo zien we altijd de laatste stand. */
        $calls = (int) run('SELECT calls FROM las_ai_days WHERE day = ? FOR UPDATE', [$day])->fetchColumn();
        $me = run('SELECT chat_session, chat_at FROM las_users WHERE id = ? FOR UPDATE', [$u['id']])->fetch();
        $now = time();
        if (!$me) {
            throw new Refused(401, 'login', 'Je bent niet ingelogd.');
        }
        /* Berichten die zijn blijven hangen: credit terug. */
        foreach (run("SELECT id FROM las_ai_calls WHERE user_id = ? AND state = 'open' AND at < ?", [$u['id'], $now - VERLOPEN])->fetchAll(PDO::FETCH_COLUMN) as $old) {
            give_back((int) $old, (int) $u['id']);
        }
        $count = fn (string $where, array $v) => (int) run("SELECT COUNT(*) FROM las_ai_calls WHERE $where", $v)->fetchColumn();
        if ($count('user_id = ? AND nr = ?', [$u['id'], $nr])) {
            throw new Refused(409, 'dubbel', 'Dit bericht was al verstuurd. Er gaat geen tweede credit af.');
        }
        if ($count("user_id = ? AND state = 'open'", [$u['id']])) {
            throw new Refused(409, 'bezig', 'Er is nog een antwoord onderweg. Wacht even tot dat er is.');
        }
        $session = hashed($_COOKIE[COOKIE]);
        if ($me['chat_session'] !== $session && (int) $me['chat_at'] > $now - APPARAAT
            && run('SELECT 1 FROM las_sessions WHERE hash = ? AND expires_at > ?', [$me['chat_session'], $now])->fetch()) {
            throw new Refused(409, 'apparaat', 'Er wordt met dit account al op een ander apparaat gepraat. Dat kan er maar één tegelijk. Probeer het over vijf minuten opnieuw.');
        }
        if (balance((int) $u['id']) < 1) {
            throw new Refused(402, 'op', 'Je credits zijn op.');
        }
        if ($count('user_id = ? AND at > ?', [$u['id'], $now - 60]) >= PER_MINUUT) {
            throw new Refused(429, 'tempo', 'Rustig aan, je gaat sneller dan je kaars. Wacht een minuutje.');
        }
        $net = hash_hmac('sha256', 'net|' . ip(), 'las|' . config()['db_pass']);
        if ($count('user_id = ? AND at > ?', [$u['id'], $now - 86400]) >= PER_DAG || $count('net = ? AND at > ?', [$net, $now - 86400]) >= PER_DAG_IP) {
            throw new Refused(429, 'dag', 'Dat was genoeg voor vandaag. Morgen kun je verder praten. Je credits blijven staan.');
        }
        if ($calls >= $max) {
            throw new Refused(503, 'vol', 'Alle kamers zijn vol voor vandaag. Morgen gaat de deur weer open. Je credits blijven staan.');
        }
        if ($count("state = 'open' AND at > ?", [$now - WACHTTIJD - 15]) >= TEGELIJK) {
            throw new Refused(503, 'druk', 'Het is even druk op de gang. Probeer het zo nog eens.');
        }
        run('UPDATE las_ai_days SET calls = calls + 1 WHERE day = ?', [$day]);
        run('UPDATE las_users SET chat_session = ?, chat_at = ? WHERE id = ?', [$session, $now, $u['id']]);
        run("INSERT INTO las_ai_calls (user_id, nr, net, state, at) VALUES (?, ?, ?, 'open', ?)", [$u['id'], $nr, $net, $now]);
        $id = (int) $db->lastInsertId();
        run("INSERT INTO las_credits (user_id, amount, reason, created_at) VALUES (?, -1, 'Berichten', ?)", [$u['id'], $now]);
        $db->commit();
        return $id;
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}

/* Geeft de credit één keer terug, hoe vaak dit ook wordt aangeroepen. Alleen binnen een transactie gebruiken. */
function give_back(int $call, int $user): void
{
    if (run("UPDATE las_ai_calls SET state = 'mislukt' WHERE id = ? AND state = 'open'", [$call])->rowCount()) {
        run("INSERT INTO las_credits (user_id, amount, reason, created_at) VALUES (?, 1, 'Berichten', ?)", [$user, time()]);
    }
}

/* Rondt een bericht af. Geeft false als het intussen al was teruggegeven. */
function settle(int $call, int $user, bool $ok, int $in, int $out): bool
{
    $db = db();
    $db->beginTransaction();
    try {
        run('UPDATE las_ai_days SET tokens_in = tokens_in + ?, tokens_out = tokens_out + ?, failed = failed + ? WHERE day = ?', [$in, $out, $ok ? 0 : 1, gmdate('Y-m-d')]);
        if ($ok) {
            $ok = run("UPDATE las_ai_calls SET state = 'klaar' WHERE id = ? AND state = 'open'", [$call])->rowCount() === 1;
        } else {
            give_back($call, $user);
        }
        $db->commit();
        return $ok;
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}

function chat(array $in): never
{
    $u = user();
    $uid = (int) $u['id'];
    $on = ai_providers();
    if (!$on) {
        throw new Refused(503, 'uit', 'De live chat staat nu uit. Er gaat geen credit af.');
    }
    $who = choice($in, 'wie', array_keys(PERSONAGES));
    $provider = isset($in['ai']) ? choice($in, 'ai', $on) : $on[0];
    $nr = text($in, 'nr', 40);
    $asked = trim(preg_replace('/[\p{Cc}\p{Zl}\p{Zp}]+/u', ' ', text($in, 'tekst', MAX_BERICHT)));
    if ($asked === '' || !preg_match('/^[\w-]{16,40}$/', $nr)) {
        throw new Refused(400, 'input', 'Dit bericht is leeg of niet leesbaar.', 'tekst');
    }
    if (!in_array($provider, explode(',', (string) $u['ai_ok']), true)) {
        throw new Refused(403, 'akkoord', 'Geef eerst toestemming om je berichten door AI te laten beantwoorden.');
    }
    check_message($asked);
    $evening = evening($who, $in['avond'] ?? null);
    $lines = thread_read($uid, $who, $in, $evening !== null);
    foreach ($evening[0] ?? [] as $l) {
        if (!in_array($l, $lines, true)) { /* een vraag die nog openstond, zit er al in */
            $lines[] = $l;
        }
    }
    $lines = array_slice([...$lines, ['jij', $asked]], -MAX_DRAAD);

    ignore_user_abort(true); /* ook als de bezoeker wegklikt, moet de credit goed worden afgerond */
    set_time_limit(90);
    $call = reserve($u, $nr, $provider);
    $reply = null;
    $used = [0, 0];
    try {
        [$reply, $used[0], $used[1]] = ask_ai($provider, $who, $uid, $lines, $evening[1] ?? '');
        $blocked = $reply !== null && !safe($asked, $reply);
    } catch (Throwable $e) {
        settle($call, $uid, false, ...$used);
        throw $e;
    }
    if (!settle($call, $uid, $reply !== null && !$blocked, ...$used)) {
        throw $blocked
            ? new Refused(422, 'grens', 'Daar gaat dit gesprek niet heen. Zeg iets anders, dit bericht kostte geen credit.')
            : new Refused(502, 'ai', 'Er kwam geen antwoord terug. Dit bericht kostte geen credit. Probeer het zo nog eens.');
    }
    answer(['ok' => true, 'zegt' => $reply, 'credits' => balance($uid), 'draad' => thread_pack($uid, $who, [...$lines, ['zij', $reply]])]);
}
