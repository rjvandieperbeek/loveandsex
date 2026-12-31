<?php
/* Avond voor drie: twee telefoons, één avond. De server deelt de kaarten uit en houdt de stand bij, zodat elke telefoon alleen ziet wat voor die speler is.
   Alles via index.php?do=samen met 'wat': maak, kom, kijk, doe, open, cadeau of doos. De kaarten staan in kaarten/<gastvrouw>.php, die van de eigenaar in de database, zie kaartenbeheer.php.
   Een avond is een rij in las_avonden. Daarin staat wat ze kozen, tot het afscheid; de hele rij verdwijnt twee dagen na de laatste keuze.
   Wat een stel wil houden, ligt in hun kaartendoos: een rij in las_dozen, met hun namen en de codes van kaarten die ze allebei kozen. Zie "De kaartendoos" hieronder.
   n is wie de avond begon, d is de partner. */
declare(strict_types=1);

const AVOND_BEWAREN = 2 * 86400;
const DOOS_BEWAREN = 365 * 86400;  /* een doos die zo lang niet is geopend, gaat weg */
const DOOS_WEG = 'Jullie doos is weg. Een van jullie gooide hem weg, of hij bleef een jaar dicht.';
const AVOND_UITNODIGING = 3600;   /* zo lang werken de link en de code */
const AVOND_KAARS = 120;          /* seconden dat de kaars brandt in ronde 3 */
const AVOND_NACHT = 6 * 3600;     /* zo lang na het afscheid vraagt Romy of ze kaarten mag bewaren */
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
        'ruil' => ['n' => 0, 'd' => 0], 'klaar' => [], 'stem' => [], 'keus' => [], 'mag' => ['n' => [], 'd' => []], 'doos' => null, 'stap' => null, 'ja' => [], 'kies' => [],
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
                $s['mag'][$p] = whole_places($s['stapel']['plekken'], $x);
                $s['klaar'][$p] = 1;
                if (both($s['klaar'])) {
                    $match = places_in_turn(array_values(array_intersect($s['stapel']['plekken'], $s['mag']['n'], $s['mag']['d'])));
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
            play_morning($s, $p, $do, $x);
            break;
    }
}

/* ---------- De kaartendoos ----------
   De ochtend erna vraagt Romy het aan ieder apart. Pas na twee keer ja mag ieder kaarten kiezen, en alleen wat ze allebei kozen gaat erin.
   Elke telefoon maakt zelf zijn sleutel; hier staat alleen de onomkeerbare code ervan. Eén sleutel is genoeg om er een kaart uit te halen of alles weg te gooien. */

/* Een plek kan meer dan één kaart hebben. Kaarten met dezelfde naam horen bij dezelfde plek; een andere kaart is haar eigen plek. */
function place(string $id): string
{
    $name = samen_kaarten()['plekken'][$id]['naam'] ?? null;
    return $name === null ? "#$id" : mb_strtolower($name);
}

/* Eén tegel per plek, anders tikken ze allebei de bank aan en toch elk een andere kaart: [code, naam, tekening, rood]. */
function place_tiles(array $pile, array $saved): array
{
    $tiles = [];
    foreach (samen_kaarten()['plekken'] as $id => $c) {
        $id = (string) $id;
        if (in_array($id, $pile, true)) {
            $tiles[place($id)] ??= [$id, $c['naam'], $c['teken'], false];
            $tiles[place($id)][3] = $tiles[place($id)][3] || in_array($id, $saved, true);
        }
    }
    return array_values($tiles);
}

/* Wie een plek aantikt, kiest alle kaarten ervan. */
function whole_places(array $pile, array $chosen): array
{
    $places = array_map(place(...), array_values(array_intersect($pile, array_filter($chosen, 'is_string'))));
    return array_values(array_filter($pile, fn ($id) => in_array(place($id), $places, true)));
}

/* Eerst van elke plek één kaart, daarna pas de tweede. */
function places_in_turn(array $ids): array
{
    [$first, $again] = [[], []];
    foreach ($ids as $id) {
        isset($first[place($id)]) ? $again[] = $id : $first[place($id)] = $id;
    }
    return [...array_values($first), ...$again];
}

/* Hoe een kaart op een tegel heet: [code, naam, tekening, tekst]. De tekst van een plek blijft geheim, die is in twee helften. */
function card_label(string $id, array $name): ?array
{
    $k = samen_kaarten();
    if (isset($k['plekken'][$id])) {
        static $on = null;
        return ($on ??= ronde4()) ? [$id, $k['plekken'][$id]['naam'], $k['plekken'][$id]['teken'], null] : null;
    }
    [$text, $drawing, $who] = match (true) {
        isset($k['plagen']['eerste'][$id]) => [$k['plagen']['eerste'][$id], 'glas', $name['d']],
        isset($k['plagen']['tweede'][$id]) => [$k['plagen']['tweede'][$id], 'brief', $name['n']],
        isset($k['waarheid'][$id]) => [$k['waarheid'][$id], 'praat', 'de ander'],
        isset($k['doen'][$id]) => [$k['doen'][$id][0], 'olie', 'de ander'],
        isset($k['rand'][$id]) => [$k['rand'][$id][0], 'doen', 'de ander'],
        default => [null, '', ''],
    };
    if ($text === null) {
        return null;
    }
    $text = str_replace('{ander}', $who, $text);
    $words = explode(' ', $text);
    return [$id, rtrim(implode(' ', array_slice($words, 0, 4)), '.,?!:;') . (count($words) > 4 ? '…' : ''), $drawing, mb_strtoupper(mb_substr($text, 0, 1)) . mb_substr($text, 1)];
}

function labels(array $ids, array $name): array
{
    return array_values(array_filter(array_map(fn ($id) => card_label($id, $name), $ids)));
}

/* Hooguit zes kaarten van gisteren, de laatste eerst, zonder wat al in de doos ligt. Van elke plek één, anders tikken ze elk een andere kaart van dezelfde plek aan. */
function morning(array $s): array
{
    $left = array_values(array_diff(array_reverse($s['had']), box_cards($s)));
    $left = array_values(array_filter($left, fn ($id, $i) => array_search(place($id), array_map(place(...), $left), true) === $i, ARRAY_FILTER_USE_BOTH));
    return array_slice(array_column(labels($left, ['n' => '', 'd' => '']), 0), 0, 6);
}

/* Bij welke vraag ze zijn. Wie met een open doos speelde, hoeft niet nog eens ja te zeggen. */
function morning_step(array $s): ?string
{
    if (time() - $s['eind'] < AVOND_NACHT) {
        return null;
    }
    return $s['stap'] ?? (morning($s) ? (box_of($s) ? 'kies' : 'vraag') : null);
}

function play_morning(array &$s, string $p, string $do, mixed $x): void
{
    $step = morning_step($s);
    if ($step === 'vraag' && $do === 'ja' && is_string($x) && preg_match('/^[0-9a-f]{64}$/', $x) && !isset($s['ja'][$p]) && ($s['ja'][other($p)] ?? '') !== hashed($x)) {
        $s['ja'][$p] = hashed($x);
        if (both($s['ja'])) {
            $s['stap'] = 'kies';
            $s['sid']++;
        }
    } elseif ($step === 'vraag' && $do === 'nee') {
        [$s['stap'], $s['ja']] = ['nee', []];
        $s['sid']++;
    } elseif ($step === 'kies' && $do === 'bewaar' && is_array($x) && !isset($s['kies'][$p])) {
        $s['kies'][$p] = array_values(array_intersect(morning($s), array_filter($x, 'is_string')));
        if (both($s['kies'])) {
            $match = array_values(array_intersect($s['kies']['n'], $s['kies']['d']));
            /* Net als bij de plekken: een kaart die ontbreekt, bewijst niets. */
            if ($match && random_int(1, 100) <= 15) {
                array_splice($match, random_int(0, count($match) - 1), 1);
            }
            [$s['kies'], $s['erin'], $s['stap']] = [[], $match, $match ? 'leg' : 'leeg'];
            if (!$match) {
                $s['ja'] = [];
            }
            $s['sid']++;
        }
    }
}

function seen_morning(array $s, string $p, array $name): array
{
    $step = morning_step($s);
    return match ($step) {
        null => ['morgen' => time() - $s['eind'] < AVOND_NACHT && morning($s) !== []],
        'vraag' => ['stap' => $step, 'ja' => ['n' => isset($s['ja']['n']), 'd' => isset($s['ja']['d'])]],
        'kies' => ['stap' => $step, 'gekozen' => isset($s['kies'][$p]), 'erbij' => box_of($s) !== null, 'kaarten' => labels(morning($s), $name)],
        'leg' => ['stap' => $step, 'aantal' => count($s['erin'])],
        default => ['stap' => $step],
    };
}

/* De doos waarmee deze avond wordt gespeeld, als die er nog is. */
function box_of(array $s, bool $lock = false): ?array
{
    return ($s['doos'] ?? null) === null ? null : (run('SELECT * FROM las_dozen WHERE id = ?' . ($lock ? ' FOR UPDATE' : ''), [$s['doos']])->fetch() ?: null);
}

function box_cards(array $s): array
{
    $box = box_of($s);
    return $box ? json_decode($box['kaarten'], true) : [];
}

/* Zoekt de doos bij de sleutel van deze telefoon: [rij, kant], of [null, null]. */
function find_box(array $in, string $field, bool $lock = false): array
{
    $key = text($in, $field, 64);
    if ($key === '') {
        return [null, null];
    }
    $hash = hashed($key);
    $row = run('SELECT * FROM las_dozen WHERE (token_n = ? OR token_d = ?) AND op > ?' . ($lock ? ' FOR UPDATE' : ''), [$hash, $hash, time() - DOOS_BEWAREN])->fetch();
    return $row ? [$row, $row['token_n'] === $hash ? 'n' : 'd'] : [null, null];
}

/* Legt hun eigen kaarten bij de bovenste drie van elke stapel. */
function shuffle_in(array &$s, array $box): void
{
    $s['doos'] = $box['id'];
    $saved = json_decode($box['kaarten'], true);
    foreach ($s['stapel'] as &$pile) {
        $mine = array_values(array_intersect($pile, $saved));
        $pile = array_values(array_diff($pile, $mine));
        foreach ($mine as $id) {
            array_splice($pile, random_int(0, min(2, count($pile))), 0, [$id]);
        }
    }
    unset($pile);
}

function save_box(array $row, array &$s): void
{
    $box = box_of($s, true);
    if ($box) {
        run('UPDATE las_dozen SET kaarten = ?, op = ? WHERE id = ?', [json_encode(array_values(array_unique([...json_decode($box['kaarten'], true), ...$s['erin']]))), time(), $box['id']]);
    } elseif (both($s['ja'])) {
        $s['doos'] = bin2hex(random_bytes(16));
        run('INSERT INTO las_dozen (id, token_n, token_d, naam_n, naam_d, kaarten, created_at, op) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [$s['doos'], $s['ja']['n'], $s['ja']['d'], $row['naam_n'], $row['naam_d'], json_encode($s['erin']), time(), time()]);
    } else {
        $s['stap'] = 'leeg'; /* net weggegooid terwijl ze kozen */
    }
    $s['ja'] = [];
}

/* Kijken, één kaart eruit halen of alles weggooien. Dat mag elk van de twee, zonder de ander. */
function open_box(array $in): never
{
    db()->beginTransaction();
    [$row, $p] = find_box($in, 'sleutel', true);
    if (!$row) {
        db()->rollBack();
        throw new Refused(410, 'weg', DOOS_WEG);
    }
    $cards = json_decode($row['kaarten'], true);
    $do = $in['actie'] ?? '';
    if ($do === 'eruit') {
        $cards = array_values(array_diff($cards, [text($in, 'x', 16)]));
    }
    if ($do === 'wis' || !$cards) {
        run('DELETE FROM las_dozen WHERE id = ?', [$row['id']]);
        db()->commit();
        answer(['ok' => true, 'leeg' => true]);
    }
    run('UPDATE las_dozen SET kaarten = ?, op = ? WHERE id = ?', [json_encode($cards), time(), $row['id']]);
    db()->commit();
    $name = ['n' => $row['naam_n'], 'd' => $row['naam_d']];
    answer(['ok' => true, 'ik' => $p, 'namen' => $name, 'kaarten' => labels($cards, $name)]);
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
    $saved = box_cards($s);
    $red = fn (string $id) => in_array($id, $saved, true) ? ['wijn' => true] : [];
    return $v + match ($s['st']) {
        'plagen' => ['id' => top($s, $p), 'tekst' => $fill($k['plagen'][$p === 'n' ? 'eerste' : 'tweede'][top($s, $p)]), 'geruild' => $s['ruil'][$p]] + $red(top($s, $p)),
        'klopt' => isset($s['doos_n']) ? ['doos' => ($s['doos'] ?? null) !== null] : [],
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
        'rand' => ['id' => top($s, 'rand'), 'tekst' => $fill($k['rand'][top($s, 'rand')][$p === $s['eerst'] ? 0 : 1]), 'regel' => $k['rand'][top($s, 'rand')][2]] + $red(top($s, 'rand')),
        'kaars' => ['rest' => max(0, $s['tot'] - time()), 'duur' => AVOND_KAARS],
        'plekken' => ['plekken' => place_tiles($s['stapel']['plekken'], $saved)],
        'half' => ['id' => $s['plek'], 'teken' => $k['plekken'][$s['plek']]['teken'], 'naam' => $k['plekken'][$s['plek']]['naam'], 'tekst' => $fill($k['plekken'][$s['plek']][$p === $s['eerst'] ? 'a' : 'b']),
            'regel' => $k['plekken'][$s['plek']]['regel'], 'hoe' => $k['plekken'][$s['plek']]['hoe']] + $red($s['plek']),
        'donker' => seen_morning($s, $p, $name),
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
    run('DELETE FROM las_dozen WHERE op < ?', [time() - DOOS_BEWAREN]);
    $words = fn ($v) => is_array($v) ? array_values(array_filter($v, fn ($x) => is_string($x) && preg_match('/^\w{1,16}$/', $x))) : [];
    $s = fresh_evening(array_slice($words($in['gehad'] ?? []), 0, 500), is_string($in['boven'] ?? null) ? $in['boven'] : null);
    [$box, $side] = find_box($in, 'doos');
    if (!$box && ($in['doos'] ?? '') !== '') {
        throw new Refused(410, 'weg', DOOS_WEG);
    }
    if ($box) {
        [$s['doos_n'], $s['doos_kant']] = [$box['id'], $side];
    }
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
    /* De doos gaat alleen open als allebei de telefoons een sleutel van dezelfde doos hebben. */
    [$box, $side] = find_box($in, 'doos');
    if ($box && ($s['doos_n'] ?? null) === $box['id'] && ($s['doos_kant'] ?? null) !== $side) {
        shuffle_in($s, $box);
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
    if (($s['stap'] ?? null) === 'leg' && ($before['stap'] ?? null) !== 'leg') {
        save_box($row, $s);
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
        'doos' => open_box($in),
        default => throw new Refused(404, 'unknown', 'Dit bestaat niet.'),
    };
}
