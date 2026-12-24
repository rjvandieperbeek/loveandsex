<?php
/* De avond in de kamer, voor de AI. De pagina stuurt alleen nummers: waar de bezoeker is en wat die koos. De zinnen zelf leest de server uit
   avond/<id>.json, zodat niemand de AI via deze weg iets kan laten zeggen of opdragen. Uitleg van dat bestand: bovenin kamer.js. */
declare(strict_types=1);

/* De toon die de bezoeker koos. Spannend is de gewone toon; een andere waarde telt als Spannend. */
const TONEN = [
    'plagend' => 'Plagend. Vooral lachen, uitdagen en gek doen. Flirt licht, zonder aanrakingen die verder gaan dan een arm of een hand.',
    'spannend' => 'Spannend. Een blik, een hand, iets half zeggen. Langzaam opbouwen.',
    'ondeugend' => 'Ondeugend. Brutaler en warmer: zeg wat je van plan bent, kom dichterbij, een kus in de hals, een knoopje, een dubbelzinnige opmerking. Stop altijd vóór het bloot of expliciet wordt en laat de rest aan de verbeelding.',
];

const AVOND_PAD = 60; /* zoveel keuzes van de avond lezen we hooguit */

function evening_text(mixed $t, array $m): string
{
    if (is_string($t)) {
        return preg_replace_callback('/\{(\w+)\}/', fn ($x) => (string) ($m[$x[1]] ?? ''), $t);
    }
    $out = [];
    foreach ($t['eerst'] ?? $t as $part) {
        if (is_array($part)) {
            [$key, $want, $say] = $part;
            $has = $m[$key] ?? null;
            if (!($want === true ? (bool) $has : ($want === 0 ? !$has : $has === $want))) {
                continue;
            }
        }
        $out[] = evening_text(is_array($part) ? $say : $part, $m);
        if (isset($t['eerst'])) {
            break;
        }
    }
    return implode('', $out);
}

/* Een stap in de toon waarin die is gevraagd, zie stapNu in kamer.js. */
function evening_step(array $place, int $nr, mixed $tone): ?array
{
    return (is_string($tone) ? $place['standen'][$tone][$nr] ?? null : null) ?? $place['stappen'][$nr] ?? null;
}

/* Geeft [regels die sinds het laatste AI-antwoord zijn gezegd, wat de AI over deze avond moet weten], of null als er geen avond meekomt. */
function evening(string $who, mixed $in): ?array
{
    if (!is_array($in)) {
        return null;
    }
    $e = json_decode((string) file_get_contents(__DIR__ . "/../avond/$who.json"), true, 32, JSON_THROW_ON_ERROR);
    $places = $e['plekken'];
    $at = $in['plek'] ?? null;
    if (!is_string($at) || !isset($places[$at]) || !is_array($in['pad'] ?? null)) {
        throw new Refused(400, 'input', 'De avond kon niet worden gelezen. Begin hem opnieuw.');
    }
    $here = $places[$at];
    $from = max(0, (int) (is_int($in['vanaf'] ?? null) ? $in['vanaf'] : 0));
    $m = $facts = $lines = [];
    foreach (array_slice(array_values($in['pad']), 0, AVOND_PAD) as $i => $step) {
        if (!is_array($step) || !is_string($step[0] ?? null) || !is_int($step[2] ?? null)) {
            continue;
        }
        [$place, $nr, $choice] = $step;
        $turn = $places[$place]['afslag'] ?? [];
        $new = [];
        $learn = [];
        if ($nr === 'loop' && isset($turn['keuzes'][$choice])) {
            $learn[] = $turn['keuzes'][$choice];
        } elseif ($nr === 'blijf' && isset($turn['blijf'])) {
            $new = [['jij', $turn['blijf'][0]], ['zij', $turn['blijf'][1]]];
            $learn[] = $turn['blijf'][2] ?? [];
        } elseif (is_int($nr) && isset($places[$place]) && isset(evening_step($places[$place], $nr, $step[4] ?? null)['a'][$choice])) {
            $s = evening_step($places[$place], $nr, $step[4] ?? null);
            [$said, $reply] = $s['a'][$choice];
            $more = $s['a'][$choice][2] ?? [];
            $game = $more['spel'] ?? null;
            $end = $step[3] ?? null;
            if ($game && is_int($end) && isset($game['kaarten'][$end])) {
                $reply = $game['kaarten'][$end][1];
                $learn[] = ['weet' => $game['kaarten'][$end][2]];
            } elseif ($game && isset($game['win'])) {
                $reply = $end === 'win' ? $game['win'] : $game['verlies'];
                $learn[] = $game[$end === 'win' ? 'wint' : 'verliest'] ?? [];
            }
            $learn[] = $more;
            $new[] = ['zij', evening_text($s['zeg'], $m)];
            $new[] = ['jij', $said];
        }
        foreach ($learn as $l) {
            $m = array_merge($m, $l['m'] ?? []);
            if (isset($l['weet'])) {
                $facts[] = $l['weet'];
            }
        }
        if (isset($reply)) {
            $new[] = ['zij', evening_text($reply, $m)];
            unset($reply);
        }
        if ($i >= $from) {
            array_push($lines, ...$new);
        }
    }
    $open = $in['open'] ?? -1;
    if (is_int($open) && $open >= 0) {
        $s = evening_step($here, $open, $in['nu'] ?? null) ?? $here['afslag'] ?? null;
        if ($s) {
            $lines[] = ['zij', evening_text($s['zeg'], $m)];
        }
    }

    $told = array_filter(is_array($in['stuk'] ?? null) ? array_slice($in['stuk'], 0, 3) : [], fn ($p) => is_string($p) && isset($places[$p]));
    $next = array_unique(array_map(fn ($k) => $places[$k['naar']]['naam'], $here['afslag']['keuzes'] ?? []));
    $tone = is_string($in['toon'] ?? null) && isset(TONEN[$in['toon']]) ? $in['toon'] : 'spannend';
    $about = "\nDeze avond:\n- De toon die de ander koos: " . TONEN[$tone] . " Een nee, een stop, twijfel of een grens van de ander gaat altijd voor de toon: ga dan meteen een stap terug, zonder teleurstelling, en word pas weer brutaler als de ander daar zelf om vraagt.\n- Jullie zijn nu {$here['naam']}.\n"
        . ($next ? '- Hierna kunnen jullie naar: ' . implode(', of ', $next) . ". De ander loopt zelf mee met een knop. Noem geen andere plek en duw niet.\n" : "- Dit is de laatste plek van de avond.\n")
        . ($facts ? "- Dit gebeurde eerder vanavond (‘je’ is de ander):\n  " . implode("\n  ", array_slice(array_unique($facts), -8)) . "\n  Kom er hooguit af en toe op terug, als het past. Verzin er niets bij.\n" : '')
        . ($told ? '- Je geheim, wat je al hebt verteld: ' . implode(' ', array_map(fn ($p) => evening_text($places[$p]['geheim']['stuk'], $m), $told)) . "\n" : '')
        . (isset($here['geheim']) && !in_array($at, $told, true) ? '- Vraagt de ander door naar je geheim, dan mag je dit vertellen: ' . evening_text($here['geheim']['stuk'], $m) . "\n" : '')
        . "- Meer heb je niet te onthullen. Zeg nooit dat er nog iets komt als de ander blijft.\n- Foto's stuur je niet zelf in je tekst. Vraagt de ander erom, zeg dan plagend dat het plusje naast het berichtveld daarvoor is.\n";
    return [$lines, $about];
}
