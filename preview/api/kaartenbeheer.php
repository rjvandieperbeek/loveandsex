<?php
/* De kaarten die de eigenaar zelf toevoegt, aanpast of weghaalt, op kaarten.html. Ze staan in de database (las_kaarten), dus een publicatie van de site raakt ze niet.
   Een rij met de code van een vaste kaart uit kaarten/romy.php gaat voor die kaart. Weggehaald is nooit gewist: een avond die al loopt kan de kaart nog nodig hebben, en terugzetten kan altijd. */
declare(strict_types=1);

/* Per ronde de velden van een kaart: [naam in de melding, hoogste aantal tekens]. Zo veel past er op een kleine telefoon. kaarten.js krijgt deze lijst mee. */
const KAART_VELDEN = [
    'plagen' => [['De opdracht', 110]],
    'waarheid' => [['De vraag', 130]],
    'doen' => [['Voor wie de opdracht doet', 140], ['Voor de ander', 140]],
    'rand' => [['De ene helft', 120], ['De andere helft', 120], ['Wat Romy zegt', 70]],
    'plekken' => [['De naam van de plek', 22], ['De ene helft', 120], ['De andere helft', 120], ['Wat Romy zegt', 70], ['De rustige uitleg', 330]],
];
/* De tekeningen in plek.js. Alleen een plek of een voorwerp, nooit mensen. */
const KAART_TEKENINGEN = ['stoel', 'bed', 'spiegel', 'trap', 'haard', 'kussen', 'bank', 'tafel', 'douche', 'raam', 'kaars'];

/* De vaste kaarten in dezelfde vorm als die uit de database: code => [ronde, stapel, velden, tekening]. */
function fixed_cards(): array
{
    static $all = null;
    if ($all !== null) {
        return $all;
    }
    $k = require __DIR__ . '/kaarten/romy.php';
    $all = [];
    foreach (['eerste', 'tweede'] as $pile) {
        foreach ($k['plagen'][$pile] as $code => $text) {
            $all[$code] = ['ronde' => 'plagen', 'stapel' => $pile, 'velden' => [$text], 'teken' => ''];
        }
    }
    foreach (['waarheid', 'doen', 'rand'] as $round) {
        foreach ($k[$round] as $code => $text) {
            $all[$code] = ['ronde' => $round, 'stapel' => '', 'velden' => (array) $text, 'teken' => ''];
        }
    }
    foreach ($k['plekken'] as $code => $c) {
        $all[$code] = ['ronde' => 'plekken', 'stapel' => '', 'velden' => [$c['naam'], $c['a'], $c['b'], $c['regel'], $c['hoe']], 'teken' => $c['teken'] ?? $code];
    }
    return $all;
}

/* Alle kaarten, vast en zelf gemaakt, ook de weggehaalde. */
function all_cards(): array
{
    $all = array_map(fn ($c) => $c + ['vast' => true, 'anders' => false, 'weg' => false], fixed_cards());
    foreach (run('SELECT * FROM las_kaarten ORDER BY created_at, code')->fetchAll() as $r) {
        $fixed = isset($all[$r['code']]);
        $all[$r['code']] = ['ronde' => $r['ronde'], 'stapel' => $r['stapel'], 'velden' => json_decode($r['velden'], true), 'teken' => $r['teken'],
            'vast' => $fixed, 'anders' => $fixed && json_decode($r['velden'], true) !== $all[$r['code']]['velden'] || $fixed && $r['teken'] !== $all[$r['code']]['teken'], 'weg' => (bool) $r['weg']];
    }
    return $all;
}

/* In de vorm die het spel gebruikt, zie kaarten/romy.php. Voor een nieuwe avond zonder de weggehaalde kaarten. */
function game_cards(bool $removed): array
{
    $k = ['plagen' => ['eerste' => [], 'tweede' => []], 'waarheid' => [], 'doen' => [], 'rand' => [], 'plekken' => []];
    foreach (all_cards() as $code => $c) {
        if ($c['weg'] && !$removed) {
            continue;
        }
        $v = $c['velden'];
        match ($c['ronde']) {
            'plagen' => $k['plagen'][$c['stapel']][$code] = $v[0],
            'waarheid' => $k['waarheid'][$code] = $v[0],
            'plekken' => $k['plekken'][$code] = ['naam' => $v[0], 'a' => $v[1], 'b' => $v[2], 'regel' => $v[3], 'hoe' => $v[4], 'teken' => $c['teken']],
            default => $k[$c['ronde']][$code] = $v,
        };
    }
    return $k;
}

/* Controleert de velden van één kaart. $where komt voor de melding, bijvoorbeeld "Kaart 3: ". */
function card_fields(string $round, mixed $fields, string $where): array
{
    $rules = KAART_VELDEN[$round];
    if (!is_array($fields) || !array_is_list($fields) || count($fields) !== count($rules)) {
        throw new Refused(400, 'input', $where . 'er ontbreekt een tekst.');
    }
    foreach ($rules as $i => [$label, $max]) {
        $text = is_string($fields[$i]) && mb_check_encoding($fields[$i], 'UTF-8') ? trim(preg_replace('/[\s\p{Cc}]+/u', ' ', $fields[$i])) : '';
        $shared = $label === 'Wat Romy zegt' || $label === 'De naam van de plek' || $label === 'De rustige uitleg';
        $wrong = match (true) {
            $text === '' => 'is nog leeg.',
            mb_strlen($text) > $max => "is te lang: " . mb_strlen($text) . " tekens, er passen er $max.",
            $shared && str_contains($text, '{ander}') => 'staat op allebei de telefoons. Daar kan geen naam in.',
            preg_match('/[<>{}]/', str_replace('{ander}', '', $text)) === 1 => 'mag geen < > { of } bevatten.',
            default => null,
        };
        if ($wrong) {
            throw new Refused(400, 'input', "$where$label $wrong", (string) $i);
        }
        $fields[$i] = $text;
    }
    return $fields;
}

function store_card(string $code, string $round, string $pile, array $fields, string $drawing, bool $gone): void
{
    run('INSERT INTO las_kaarten (code, ronde, stapel, velden, teken, weg, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE velden = VALUES(velden), teken = VALUES(teken), weg = VALUES(weg)',
        [$code, $round, $pile, json_encode($fields, JSON_UNESCAPED_UNICODE), $drawing, (int) $gone, time()]);
}

function manage_cards(array $in): never
{
    owner_only('Deze pagina');
    $all = all_cards();
    $what = $in['wat'] ?? 'lijst';
    $code = is_string($in['code'] ?? null) ? $in['code'] : '';
    $old = $all[$code] ?? null;
    if ($what !== 'lijst' && $what !== 'nieuw' && !$old) {
        throw new Refused(404, 'kaart', 'Deze kaart bestaat niet meer. Ververs de pagina.');
    }
    $in_use = fn (string $round, string $pile) => count(array_filter($all, fn ($c) => !$c['weg'] && $c['ronde'] === $round && $c['stapel'] === $pile));
    $drawing = fn (string $round, mixed $x) => $round !== 'plekken' ? '' : (in_array($x, KAART_TEKENINGEN, true) ? $x : 'kaars');
    $new = [];
    db()->beginTransaction();
    try {
        switch ($what) {
            case 'nieuw':
                $round = $in['ronde'] ?? '';
                $cards = $in['kaarten'] ?? null;
                if (!is_string($round) || !isset(KAART_VELDEN[$round]) || !is_array($cards) || !array_is_list($cards) || !$cards || count($cards) > 40) {
                    throw new Refused(400, 'input', 'Voeg één tot veertig kaarten tegelijk toe.');
                }
                if (count($all) + count($cards) > 1500) {
                    throw new Refused(400, 'input', 'Er passen hooguit 1500 kaarten in.');
                }
                /* Plagen heeft twee stapels, voor elke telefoon een. De kleinste krijgt de nieuwe kaart. */
                $size = ['eerste' => $in_use('plagen', 'eerste'), 'tweede' => $in_use('plagen', 'tweede')];
                foreach ($cards as $i => $c) {
                    $fields = card_fields($round, $c['velden'] ?? null, count($cards) > 1 ? 'Kaart ' . ($i + 1) . ': ' : '');
                    $pile = $round === 'plagen' ? ($size['eerste'] <= $size['tweede'] ? 'eerste' : 'tweede') : '';
                    $pile && $size[$pile]++;
                    store_card($new[] = 'e' . bin2hex(random_bytes(5)), $round, $pile, $fields, $drawing($round, $c['teken'] ?? ''), false);
                }
                break;
            case 'wijzig':
                store_card($code, $old['ronde'], $old['stapel'], card_fields($old['ronde'], $in['velden'] ?? null, ''), $drawing($old['ronde'], $in['teken'] ?? ''), $old['weg']);
                break;
            case 'weg':
                if (!$old['weg'] && $in_use($old['ronde'], $old['stapel']) < 2) {
                    throw new Refused(409, 'laatste', 'Dit is de laatste kaart van deze stapel. Voeg eerst een andere toe.');
                }
                store_card($code, $old['ronde'], $old['stapel'], $old['velden'], $old['teken'], true);
                break;
            case 'terug':
                store_card($code, $old['ronde'], $old['stapel'], $old['velden'], $old['teken'], false);
                break;
            case 'eerst':
                if ($old['vast']) {
                    run('DELETE FROM las_kaarten WHERE code = ?', [$code]);
                }
                break;
        }
        db()->commit();
    } catch (Throwable $e) {
        db()->rollBack();
        throw $e;
    }
    $list = [];
    foreach (all_cards() as $id => $c) {
        $list[] = ['code' => (string) $id] + $c;
    }
    answer(['ok' => true, 'kaarten' => $list, 'nieuw' => $new, 'velden' => KAART_VELDEN, 'tekeningen' => KAART_TEKENINGEN]);
}
