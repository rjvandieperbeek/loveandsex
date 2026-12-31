<?php
/* Avond voor drie: twee telefoons, één avond. De server deelt de kaarten uit en houdt de stand bij, zodat elke telefoon alleen ziet wat voor die speler is.
   Alles via index.php?do=samen met 'wat': maak, kom, kijk, doe, open of cadeau. De kaarten staan in kaarten/<gastvrouw>.php, die van de eigenaar in de database, zie kaartenbeheer.php.
   Een avond is een rij in las_avonden. Daarin staat wat ze kozen, tot het afscheid; de hele rij verdwijnt twee dagen na de laatste keuze.
   n is wie de avond begon, d is de partner. */
declare(strict_types=1);

const AVOND_BEWAREN = 2 * 86400;
const AVOND_UITNODIGING = 3600;   /* zo lang werken de link en de code */
const AVOND_KAARS = 120;          /* seconden dat de kaars brandt in ronde 3 */
const AVOND_NACHT = 6 * 3600;     /* zo lang na het afscheid ligt de ochtendkaart klaar */
const AVOND_VOL = 2000;            /* zoveel duizendsten houden ze samen vast voordat ronde 4 begint; samen.js laat het licht even snel stijgen */
const AVOND_STIL = 2600;           /* hoort de server zo lang niets van een vinger op de kaart, dan geldt hij als losgelaten */
const AVOND_WOORDEN = ['GEMBER', 'KANEEL', 'FLUWEEL', 'MIDDERNACHT', 'KERS', 'HONING', 'SAFFRAAN', 'AMBER', 'ZIJDE', 'VANILLE', 'LIMOEN', 'KOPER', 'SCHEMER', 'KOMPAS', 'PERZIK', 'ROBIJN'];
const AVOND_CENTEN = 799;

/* Ook met de weggehaalde kaarten: een avond die al loopt, kan er nog een hebben. */
function samen_kaarten(): array
{
    static $k = null;
    return $k ??= game_cards(true);
}

/* De knop van de eigenaar op inschrijvingen.html. Staat hij uit, dan bestaat ronde 4 nergens meer. */
function ronde4(): bool
{
    $aan = run("SELECT aan FROM las_schakelaars WHERE naam = 'ronde4'")->fetchColumn();
    return $aan === false || (int) $aan === 1;
}

/* Alleen voor wie de login van /preview heeft, zie preview_locked() in lib.php. */
function owner_only(string $what): void
{
    if (!preview_locked()) {
        throw new Refused(403, 'open', "$what werkt alleen als de site achter het wachtwoord van de preview staat. Dat kon de server nu niet vaststellen.");
    }
}

function set_ronde4(array $in): never
{
    owner_only('Deze knop');
    if (is_bool($in['aan'] ?? null)) {
        run("INSERT INTO las_schakelaars (naam, aan) VALUES ('ronde4', ?) ON DUPLICATE KEY UPDATE aan = VALUES(aan)", [(int) $in['aan']]);
    }
    answer(['ok' => true, 'aan' => ronde4()]);
}

/* ---------- Kopen en houden ---------- */

/* Een avond uit een testbetaling telt niet meer zodra de kassa echt is. */
function owned(int $user): array
{
    return run('SELECT * FROM las_bezit WHERE user_id = ?' . (stripe_aan() === 'echt' ? " AND hoe <> 'test'" : '') . ' ORDER BY created_at', [$user])->fetchAll();
}

function owns_evening(int $user): bool
{
    return in_array('romy', array_column(owned($user), 'wat'), true);
}

function give_evening(int $user, string $how): void
{
    run("INSERT INTO las_bezit (user_id, wat, hoe, created_at) VALUES (?, 'romy', ?, ?) ON DUPLICATE KEY UPDATE hoe = VALUES(hoe)", [$user, $how, time()]);
}

/* Wie De gouden sleutel heeft, krijgt elke maand één avond. Zolang er één avond bestaat, is dat er dus één. */
function may_gift(int $user): bool
{
    $abo = subscription($user);
    $month = (new DateTimeImmutable('first day of this month midnight', new DateTimeZone('Europe/Amsterdam')))->getTimestamp();
    return $abo && (int) $abo['pack'] === 4 && !owns_evening($user)
        && !run("SELECT 1 FROM las_bezit WHERE user_id = ? AND hoe = 'cadeau' AND created_at >= ?", [$user, $month])->fetchColumn();
}

/* Voor het profiel. */
function evenings(int $user): array
{
    return array_map(fn ($r) => ['wie' => $r['wat'], 'sinds' => (int) $r['created_at'], 'hoe' => $r['hoe']], owned($user));
}

/* ---------- De stand ---------- */

/* Een stapel in willekeurige volgorde. Wat een stel al had, komt achteraan. */
function deck(array $cards, array $seen, ?string $first = null): array
{
    $ids = array_map('strval', array_keys($cards));
    shuffle($ids);
    $new = array_values(array_diff($ids, $seen));
    $old = array_values(array_intersect($ids, $seen));
    $all = [...$new, ...$old];
    return $first !== null && in_array($first, $all, true) ? [$first, ...array_values(array_diff($all, [$first]))] : $all;
}

function fresh_evening(array $seen, ?string $first): array
{
    $k = game_cards(false);
    return [
        'st' => 'wacht', 'sid' => 1, 'wint' => 'n', 'munt' => false, 'eerst' => random_int(0, 1) ? 'n' : 'd', 'ronde' => 0,
        'ruil' => ['n' => 0, 'd' => 0], 'klaar' => [], 'stem' => [], 'keus' => [], 'mag' => ['n' => [], 'd' => []], 'ochtend' => [],
        'beurt' => 'n', 'teller' => 0, 'soort' => null, 'plek' => null, 'over' => [], 'had' => [], 'pauze' => false, 'verder' => [], 'tot' => 0, 'rest' => 0, 'eind' => 0,
        'stapel' => [
            'n' => deck($k['plagen']['eerste'], $seen), 'd' => deck($k['plagen']['tweede'], $seen), 'waarheid' => deck($k['waarheid'], $seen, $first),
            'doen' => deck($k['doen'], $seen, $first), 'rand' => deck($k['rand'], $seen, $first), 'plekken' => deck($k['plekken'], $seen, $first),
        ],
    ];
}

function other(string $p): string
{
    return $p === 'n' ? 'd' : 'n';
}

/* De bovenste kaart van een stapel; volgende() legt hem onderop. */
function top(array $s, string $pile): string
{
    return $s['stapel'][$pile][0];
}

function next_card(array &$s, string $pile): void
{
    $s['stapel'][$pile][] = array_shift($s['stapel'][$pile]);
}

function had(array &$s, string $card): void
{
    if (!in_array($card, $s['had'], true)) {
        $s['had'][] = $card;
    }
}

function go(array &$s, string $to): void
{
    $s['st'] = $to;
    $s['sid']++;
    $s['klaar'] = $s['keus'] = $s['houd'] = [];
    if ($to !== 'kies') {
        $s['rustig'] = false;
    }
    if ($to === 'tod') {
        [$s['beurt'], $s['soort'], $s['teller']] = [$s['ronde'] % 2 ? $s['wint'] : other($s['wint']), null, 0];
    }
    if ($to === 'plekken') {
        [$s['mag'], $s['over'], $s['plek']] = [['n' => [], 'd' => []], [], null];
    }
    if ($to === 'kaars') {
        $s['tot'] = time() + AVOND_KAARS;
    }
    if (in_array($to, ['donker', 'gestopt'], true)) {
        /* Klaar. Alleen de namen van de kaarten blijven nog even, voor de volgende ochtend. */
        [$s['stem'], $s['mag'], $s['over'], $s['eind']] = [[], ['n' => [], 'd' => []], [], time()];
        if ($to === 'gestopt') {
            $s['had'] = [];
        }
    }
}

/* Legt de volgende plek neer die ze allebei kozen. Nooit te zien: hoeveel er nog zijn. */
function deal_place(array &$s): void
{
    $place = array_shift($s['over']);
    if ($place === null) {
        go($s, 'op');
        return;
    }
    $s['plek'] = $place;
    $s['eerst'] = other($s['eerst']);
    had($s, $place);
    go($s, 'half');
}

/* Wie zijn vinger op de kaart heeft: [sinds, laatst gehoord] in duizendsten van seconden. Een telefoon die stilvalt, telt als losgelaten. */
function holds(array $s, string $p): ?array
{
    $h = $s['houd'][$p] ?? null;
    return $h && now_ms() - $h[1] < AVOND_STIL ? $h : null;
}

function now_ms(): int
{
    return (int) (microtime(true) * 1000);
}

function both(array $x): bool
{
    return isset($x['n'], $x['d']);
}

/* Eén keuze van speler $p. Wat niet bij het moment past, verandert niets. */
function play(array &$s, string $p, string $do, mixed $x, bool $paid): void
{
    $o = other($p);
    if ($s['pauze']) {
        if ($do === 'verder') {
            $s['verder'][$p] = 1;
            if (both($s['verder'])) {
                [$s['pauze'], $s['verder'], $s['tot']] = [false, [], time() + $s['rest']];
                $s['sid']++;
            }
        } elseif ($do === 'stop') {
            $s['pauze'] = false;
            go($s, 'gestopt');
        }
        return;
    }
    $playing = !in_array($s['st'], ['wacht', 'klopt', 'donker', 'gestopt'], true);
    if ($do === 'pauze' && $playing) {
        [$s['pauze'], $s['verder'], $s['rest'], $s['houd']] = [true, [], max(0, $s['tot'] - time()), []];
        $s['sid']++;
        return;
    }
    if ($do === 'stop' && ($playing || in_array($s['st'], ['wacht', 'klopt'], true))) {
        go($s, 'gestopt');
        return;
    }
    $ready = function (string $to) use (&$s, $p) {
        $s['klaar'][$p] = 1;
        if (both($s['klaar'])) {
            go($s, $to);
        }
    };
    switch ($s['st']) {
        case 'klopt':
            if ($do === 'begin' && $p === 'n') {
                go($s, 'plagen');
            }
            break;
        case 'plagen':
            if ($do === 'ruil' && $s['ruil'][$p] < 2 && !isset($s['klaar'][$p])) {
                $s['ruil'][$p]++;
                next_card($s, $p);
            } elseif ($do === 'klaar') {
                had($s, top($s, $p));
                $ready('stemmen');
            }
            break;
        case 'stemmen':
            if ($do === 'stem' && in_array($x, ['n', 'd'], true) && !isset($s['stem'][$p])) {
                $s['stem'][$p] = $x;
                if (both($s['stem'])) {
                    $s['munt'] = $s['stem']['n'] !== $s['stem']['d'];
                    $s['wint'] = $s['munt'] ? ['n', 'd'][random_int(0, 1)] : $s['stem']['n'];
                    go($s, 'winnaar');
                }
            }
            break;
        case 'winnaar':
            if ($do === 'door') {
                go($s, $paid ? 'kies' : 'kassa');
            }
            break;
        case 'kies':
            $may = ronde4() ? [0, 2, 3, 4] : [0, 2, 3];
            if ($do === 'kies' && in_array($x, $may, true) && !isset($s['keus'][$p])) {
                $s['keus'][$p] = $x;
                if (both($s['keus'])) {
                    $round = min($s['keus']);
                    $s['ronde']++;
                    $round === 3 && $s['eerst'] = other($s['eerst']);
                    go($s, [0 => 'afscheid', 2 => 'tod', 3 => 'rand', 4 => 'houd'][$round]);
                }
            }
            break;
        case 'tod':
            if ($do === 'soort' && $p === $s['beurt'] && $s['soort'] === null && in_array($x, ['waarheid', 'doen'], true)) {
                $s['soort'] = $x;
                $s['sid']++;
            } elseif ($s['soort'] !== null && $do === 'anders') {
                next_card($s, $s['soort']);
                $s['sid']++;
            } elseif ($s['soort'] !== null && $do === 'beurt' && ($s['soort'] === 'doen' || $p !== $s['beurt'])) {
                had($s, top($s, $s['soort']));
                next_card($s, $s['soort']);
                $s['soort'] = null;
                $s['beurt'] = other($s['beurt']);
                $s['sid']++;
                if (++$s['teller'] > 1) {
                    go($s, 'kies');
                }
            }
            break;
        case 'rand':
            if ($do === 'anders') {
                next_card($s, 'rand');
                $s['klaar'] = [];
                $s['sid']++;
            } elseif ($do === 'klaar') {
                $ready('kaars');
            }
            break;
        case 'kaars':
            if ($do === 'terug') {
                go($s, 'rand');
            } elseif ($do === 'door') {
                had($s, top($s, 'rand'));
                next_card($s, 'rand');
                go($s, 'kies');
            }
            break;
        case 'houd':
            /* Ronde 4 begint pas als ze allebei tegelijk vasthouden, lang genoeg om de kaart vol te laten lopen. De telefoon meldt zich steeds opnieuw zolang de vinger erop ligt. */
            if ($do === 'houd' && $x === true) {
                $now = now_ms();
                $s['houd'][$p] = [holds($s, $p)[0] ?? $now, $now];
                $him = holds($s, $o);
                if ($him && $now - max($s['houd'][$p][0], $him[0]) >= AVOND_VOL) {
                    go($s, 'plekken');
                }
            } elseif ($do === 'houd') {
                unset($s['houd'][$p]);
            } elseif ($do === 'rustig') {
                go($s, 'kies');
                $s['rustig'] = true;
            }
            break;
        case 'plekken':
            if ($do === 'mag' && is_array($x) && !isset($s['klaar'][$p])) {
                $s['mag'][$p] = array_values(array_intersect($s['stapel']['plekken'], $x));
                $s['klaar'][$p] = 1;
                if (both($s['klaar'])) {
                    $match = array_values(array_intersect($s['stapel']['plekken'], $s['mag']['n'], $s['mag']['d']));
                    /* Af en toe houdt Romy er een achter. Daardoor bewijst een plek die niet komt nooit dat de ander nee zei. */
                    if ($match && random_int(1, 100) <= 15) {
                        array_splice($match, random_int(0, count($match) - 1), 1);
                    }
                    /* De keuzes zelf zijn daarna niet meer nodig. */
                    [$s['over'], $s['mag']] = [$match, ['n' => [], 'd' => []]];
                    deal_place($s);
                }
            }
            break;
        case 'half':
            if ($do === 'ruil') {
                $s['eerst'] = other($s['eerst']);
                $s['klaar'] = [];
                $s['sid']++;
            } elseif ($do === 'anders') {
                deal_place($s);
            } elseif ($do === 'klaar') {
                $s['klaar'][$p] = 1;
                if (both($s['klaar'])) {
                    deal_place($s);
                }
            } elseif ($do === 'genoeg') {
                go($s, 'kies');
            }
            break;
        case 'op':
            if ($do === 'door') {
                go($s, 'kies');
            }
            break;
        case 'afscheid':
            if ($do === 'klaar') {
                $ready('donker');
            }
            break;
        case 'donker':
            if ($do === 'ochtend' && time() - $s['eind'] >= AVOND_NACHT && in_array($x, array_column(morning($s), 0), true) && !isset($s['ochtend'][$p])) {
                $s['ochtend'][$p] = $x;
            }
            break;
    }
}

/* Hooguit vier kaarten van gisteren: [code, naam]. */
function morning(array $s): array
{
    $k = samen_kaarten();
    $list = [];
    foreach (array_reverse($s['had']) as $id) {
        $name = $k['plekken'][$id]['naam'] ?? (isset($k['rand'][$id]) ? 'De kaars van twee minuten' : (isset($k['doen'][$id]) ? 'De opdracht' : (isset($k['waarheid'][$id]) ? 'De bekentenis' : null)));
        if ($name !== null && !in_array($name, array_column($list, 1), true)) {
            $list[] = [$id, $name];
        }
    }
    return array_slice($list, 0, 4);
}

/* Wat speler $p nu mag zien. Van de partner alleen of die klaar is, nooit wat die koos. */
function seen_by(array $row, array $s, string $p): array
{
    $k = samen_kaarten();
    $o = other($p);
    $name = ['n' => $row['naam_n'], 'd' => $row['naam_d'] ?? ''];
    $fill = fn (string $t) => str_replace('{ander}', $name[$o], $t);
    $v = ['rev' => (int) $row['rev'], 'sid' => $s['sid'], 'st' => $s['st'], 'ik' => $p, 'namen' => $name, 'pauze' => $s['pauze'], 'betaald' => (bool) $row['betaald']];
    if ($s['pauze']) {
        return $v + ['klaar' => isset($s['verder'][$p])];
    }
    $v['klaar'] = isset($s['klaar'][$p]);
    return $v + match ($s['st']) {
        'plagen' => ['id' => top($s, $p), 'tekst' => $fill($k['plagen'][$p === 'n' ? 'eerste' : 'tweede'][top($s, $p)]), 'geruild' => $s['ruil'][$p], 'klaar' => $v['klaar']],
        'stemmen' => ['klaar_stem' => isset($s['stem'][$p]), 'kaarten' => [
            'n' => str_replace('{ander}', $name['d'], $k['plagen']['eerste'][top($s, 'n')]), 'd' => str_replace('{ander}', $name['n'], $k['plagen']['tweede'][top($s, 'd')])]],
        'winnaar' => ['wint' => $s['wint'], 'munt' => $s['munt']],
        'kies' => ['gekozen' => isset($s['keus'][$p]), 'opnieuw' => $s['ronde'] > 0, 'rondes' => ronde4() ? [2, 3, 4, 0] : [2, 3, 0], 'rustig' => !empty($s['rustig'])],
        'houd' => ['ander' => holds($s, $o) !== null],
        'tod' => ['beurt' => $s['beurt'], 'soort' => $s['soort']] + match (true) {
            $s['soort'] === 'waarheid' && $p !== $s['beurt'] => ['id' => top($s, 'waarheid'), 'tekst' => $fill($k['waarheid'][top($s, 'waarheid')])],
            $s['soort'] === 'doen' => ['id' => top($s, 'doen'), 'tekst' => $fill($k['doen'][top($s, 'doen')][$p === $s['beurt'] ? 0 : 1])],
            default => [],
        },
        'rand' => ['id' => top($s, 'rand'), 'tekst' => $fill($k['rand'][top($s, 'rand')][$p === $s['eerst'] ? 0 : 1]), 'regel' => $k['rand'][top($s, 'rand')][2]],
        'kaars' => ['rest' => max(0, $s['tot'] - time()), 'duur' => AVOND_KAARS],
        'plekken' => ['plekken' => array_map(fn ($id) => [$id, $k['plekken'][$id]['naam'], $k['plekken'][$id]['teken']],
            array_values(array_filter(array_map('strval', array_keys($k['plekken'])), fn ($id) => in_array($id, $s['stapel']['plekken'], true))))],
        'half' => ['id' => $s['plek'], 'teken' => $k['plekken'][$s['plek']]['teken'], 'naam' => $k['plekken'][$s['plek']]['naam'], 'tekst' => $fill($k['plekken'][$s['plek']][$p === $s['eerst'] ? 'a' : 'b']),
            'regel' => $k['plekken'][$s['plek']]['regel'], 'hoe' => $k['plekken'][$s['plek']]['hoe']],
        'donker' => ['ochtend' => time() - $s['eind'] >= AVOND_NACHT, 'opties' => morning($s), 'gekozen' => isset($s['ochtend'][$p])]
            + (both($s['ochtend']) ? ['uitslag' => $s['ochtend']['n'] === $s['ochtend']['d'] ? $s['ochtend']['n'] : false] : []),
        default => [],
    };
}

/* ---------- De acties ---------- */

function samen_naam(array $in): string
{
    $name = name($in);
    if (preg_match('/[<>&"{}]/', $name)) {
        throw new Refused(400, 'input', 'Gebruik alleen letters in je naam.', 'naam');
    }
    if (($in['volwassen'] ?? false) !== true) {
        throw new Refused(400, 'input', 'Dit spel is alleen voor mensen van 18 jaar en ouder.', 'volwassen');
    }
    return $name;
}

/* De korte code is makkelijk over te typen. Hij werkt één keer en hooguit een uur, en raden wordt beperkt. */
function short_code(string $text): string
{
    return hashed('samen|' . preg_replace('/[^A-Z0-9]/', '', mb_strtoupper($text)));
}

function new_evening(array $in): never
{
    limit('samen-maak', ip(), 20, 3600);
    $name = samen_naam($in);
    run('DELETE FROM las_avonden WHERE op < ?', [time() - AVOND_BEWAREN]);
    $words = fn ($v) => is_array($v) ? array_values(array_filter($v, fn ($x) => is_string($x) && preg_match('/^\w{1,16}$/', $x))) : [];
    $s = fresh_evening(array_slice($words($in['gehad'] ?? []), 0, 500), is_string($in['boven'] ?? null) ? $in['boven'] : null);
    [$id, $token, $secret] = [bin2hex(random_bytes(16)), token(), bin2hex(random_bytes(16))];
    for ($i = 0; ; $i++) {
        $code = AVOND_WOORDEN[array_rand(AVOND_WOORDEN)] . ' ' . random_int(1000, 9999);
        try {
            run('INSERT INTO las_avonden (id, link, code, token_n, naam_n, stand, rev, betaald, created_at, op) VALUES (?, ?, ?, ?, ?, ?, 1, 0, ?, ?)',
                [$id, hashed($secret), short_code($code), hashed($token), $name, json_encode($s), time(), time()]);
            break;
        } catch (PDOException $e) {
            if ($i > 4 || ($e->errorInfo[1] ?? 0) !== 1062) { /* 1062: deze code is net in gebruik */
                throw $e;
            }
        }
    }
    answer(['ok' => true, 'id' => $id, 'token' => $token, 'link' => page_url("samen.html#kom=$secret"), 'code' => $code, 'zie' => seen_by(['rev' => 1, 'betaald' => 0, 'naam_n' => $name, 'naam_d' => null], $s, 'n')]);
}

function join_evening(array $in): never
{
    limit('samen-kom', ip(), 20, 900);
    $name = samen_naam($in);
    $secret = text($in, 'link', 40);
    [$column, $value] = $secret !== '' ? ['link', hashed($secret)] : ['code', short_code(text($in, 'code', 40))];
    $token = token();
    $db = db();
    $db->beginTransaction();
    $row = run("SELECT * FROM las_avonden WHERE $column = ? AND naam_d IS NULL AND created_at > ? FOR UPDATE", [$value, time() - AVOND_UITNODIGING])->fetch();
    if (!$row) {
        $db->rollBack();
        throw new Refused(404, 'uitnodiging', 'Deze uitnodiging werkt niet meer. Ze werkt één keer en hooguit een uur. Vraag je partner om een nieuwe.', 'code');
    }
    $s = json_decode($row['stand'], true);
    if ($s['st'] !== 'wacht') {
        $db->rollBack();
        throw new Refused(404, 'uitnodiging', 'Je partner is met een nieuwe avond begonnen. Vraag om de nieuwe link.', 'code');
    }
    go($s, 'klopt');
    $row = ['naam_d' => $name, 'rev' => $row['rev'] + 1] + $row;
    run('UPDATE las_avonden SET naam_d = ?, token_d = ?, link = NULL, code = NULL, stand = ?, rev = ?, op = ? WHERE id = ?', [$name, hashed($token), json_encode($s), $row['rev'], time(), $row['id']]);
    $db->commit();
    answer(['ok' => true, 'id' => $row['id'], 'token' => $token, 'zie' => seen_by($row, $s, 'd')]);
}

/* Zoekt de avond bij de sleutel van deze telefoon. */
function find_evening(array $in, bool $lock = false): array
{
    $row = run('SELECT * FROM las_avonden WHERE id = ? AND op > ?' . ($lock ? ' FOR UPDATE' : ''), [text($in, 'id', 32), time() - AVOND_BEWAREN])->fetch();
    $hash = hashed(text($in, 'token', 64));
    $p = !$row ? null : (hash_equals($row['token_n'], $hash) ? 'n' : ($row['token_d'] !== null && hash_equals($row['token_d'], $hash) ? 'd' : null));
    if ($p === null) {
        if ($lock) {
            db()->rollBack();
        }
        throw new Refused(410, 'weg', 'Deze avond is voorbij. We bewaren hem hooguit twee dagen.');
    }
    return [$row, json_decode($row['stand'], true), $p];
}

function watch_evening(array $in): never
{
    [$row, $s, $p] = find_evening($in);
    if (($in['rev'] ?? null) === (int) $row['rev'] && !in_array($s['st'], ['donker', 'houd'], true)) {
        answer(['ok' => true, 'zelfde' => true]);
    }
    answer(['ok' => true, 'zie' => seen_by($row, $s, $p)]);
}

/* sid is het moment waarop iemand tikte. Is de avond intussen verder, bijvoorbeeld omdat de ander net eerder tikte, dan telt de tik niet. */
function play_evening(array $in): never
{
    db()->beginTransaction();
    [$row, $s, $p] = find_evening($in, true);
    $before = $s;
    $do = $in['actie'] ?? '';
    if (is_string($do) && (($in['sid'] ?? null) === $s['sid'] || $do === 'pauze')) {
        play($s, $p, $do, $in['x'] ?? null, (bool) $row['betaald']);
    }
    if ($s !== $before) {
        $row['rev']++;
        run('UPDATE las_avonden SET stand = ?, rev = ?, op = ? WHERE id = ?', [json_encode($s), $row['rev'], time(), $row['id']]);
    }
    db()->commit();
    answer(['ok' => true, 'zie' => seen_by($row, $s, $p)]);
}

/* Heeft wie hier is ingelogd de avond gekocht (of gekregen), dan gaat hij open voor allebei. */
function open_evening(array $in, bool $gift): never
{
    find_evening($in);
    try {
        $u = user();
    } catch (Refused $e) {
        answer(['ok' => true, 'open' => false, 'ingelogd' => false, 'cadeau' => false]);
    }
    $user = (int) $u['id'];
    settle_orders($u);
    if ($gift && may_gift($user)) {
        give_evening($user, 'cadeau');
    }
    if (!owns_evening($user)) {
        answer(['ok' => true, 'open' => false, 'ingelogd' => true, 'cadeau' => may_gift($user)]);
    }
    db()->beginTransaction();
    [$row, $s, $p] = find_evening($in, true);
    if (!$row['betaald']) {
        $row['betaald'] = 1;
        $row['rev']++;
        if ($s['st'] === 'kassa' && !$s['pauze']) {
            go($s, 'kies');
        }
        run('UPDATE las_avonden SET betaald = 1, stand = ?, rev = ?, op = ? WHERE id = ?', [json_encode($s), $row['rev'], time(), $row['id']]);
    }
    db()->commit();
    answer(['ok' => true, 'open' => true, 'zie' => seen_by($row, $s, $p)]);
}

function samen(array $in): never
{
    match ($in['wat'] ?? '') {
        'maak' => new_evening($in),
        'kom' => join_evening($in),
        'kijk' => watch_evening($in),
        'doe' => play_evening($in),
        'open' => open_evening($in, false),
        'cadeau' => open_evening($in, true),
        default => throw new Refused(404, 'unknown', 'Dit bestaat niet.'),
    };
}
