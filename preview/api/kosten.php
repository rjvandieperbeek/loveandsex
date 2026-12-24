<?php
/* Wat de AI mag kosten. Bedragen zijn miljoensten van een euro: 10.000 = 1 cent.
   Regel: vóór elk bericht wordt het hoogste bedrag dat het kan kosten apart gezet. Lukt dat niet, dan gaat er niets naar de AI.
   Na het antwoord gaat het verschil met de echte kosten terug. Zo geven de potjes nooit meer uit dan erin zit. */
declare(strict_types=1);

const PLAFOND = 12000;         /* 1,2 cent: hoogste kosten van één bericht, en wat elke betaalde credit in het potje legt */
const GRATIS_PER_DAG = 500000; /* 50 cent: hoogste kosten van alle gratis berichten samen per dag; aan te passen met ai_free_day (in centen) */
const GRATIS_CREDITS = 5;      /* per nieuwe klant */
const KOERS = 1.0;             /* euro per dollar. Bewust te hoog: op 18 december 2026 was het 0,934 */
const MAX_ANTWOORD = 200;      /* tokens */

/* Dollar per miljoen tokens, zonder btw, gecontroleerd op 24 december 2026. bewaar = invoer die de aanbieder in zijn cache zet, het duurste soort.
   weiger = vast bedrag per vooraf geweigerd verzoek. Verandert de prijs of het model, pas dit dan eerst aan. */
const TARIEF = [
    'openai' => ['in' => 1.0, 'cache' => 0.05, 'bewaar' => 1.25, 'uit' => 5.0, 'weiger' => 0.0],
    'grok' => ['in' => 1.25, 'cache' => 0.2, 'bewaar' => 1.25, 'uit' => 2.5, 'weiger' => 0.05],
];

/* Zoveel tokens mag de invoer hebben: wat er van het plafond over is als het antwoord zo lang mogelijk wordt. */
function max_input(string $provider): int
{
    $t = TARIEF[$provider];
    return (int) floor((PLAFOND / KOERS - MAX_ANTWOORD * $t['uit']) / max($t['in'], $t['bewaar']));
}

/* Bovengrens in tokens, zonder de telling van de aanbieder te kennen. Een token is minstens één byte. Dat geldt ook voor vreemde tekens
   en emoji, dus voor tekst van de bezoeker tellen we elke byte. Onze eigen tekst is gewoon Nederlands (bijna 4 bytes per token), daar tellen we de helft. */
function max_tokens(string $system, array $lines): int
{
    $n = 50 + intdiv(strlen($system), 2);
    foreach ($lines as $l) {
        $n += 10 + ($l[0] === 'jij' ? strlen($l[1]) : intdiv(strlen($l[1]), 2) + 1);
    }
    return $n;
}

/* Laat de oudste berichten vallen tot het zeker binnen het plafond past. Het nieuwe bericht zelf blijft altijd staan. */
function fit(string $provider, string $system, array $lines): array
{
    while (count($lines) > 1 && max_tokens($system, $lines) > max_input($provider)) {
        array_shift($lines);
    }
    if (max_tokens($system, $lines) > max_input($provider)) {
        throw new RuntimeException('AI: de handleiding is te lang voor het plafond');
    }
    return $lines;
}

/* Wat we apart zetten: het plafond, of de boete voor een geweigerd verzoek als die hoger is. */
function hold(string $provider): int
{
    return max(PLAFOND, (int) ceil(TARIEF[$provider]['weiger'] * KOERS * 1e6));
}

/* De echte kosten, uit de telling die de aanbieder meestuurt. Zonder leesbare telling rekenen we het hoogste bedrag. */
function cost(string $provider, mixed $usage): int
{
    $in = $usage['input_tokens'] ?? null;
    $out = $usage['output_tokens'] ?? null;
    if (!is_int($in) || !is_int($out) || $in < 1 || $out < 0) {
        return hold($provider);
    }
    $t = TARIEF[$provider];
    $cached = max(0, min($in, (int) ($usage['input_tokens_details']['cached_tokens'] ?? 0)));
    $saved = max(0, min($in - $cached, (int) ($usage['input_tokens_details']['cache_write_tokens'] ?? 0)));
    $cost = (int) ceil((($in - $cached - $saved) * $t['in'] + $cached * $t['cache'] + $saved * $t['bewaar'] + $out * $t['uit']) * KOERS);
    if ($cost > PLAFOND) {
        error_log("LAS AI: antwoord boven het plafond, $provider $in in $out uit");
    }
    return $cost;
}

function free_day(): int
{
    $max = config()['ai_free_day'] ?? null;
    return is_int($max) && $max >= 0 ? $max * 10000 : GRATIS_PER_DAG;
}

/* Zet geld apart. Alleen aanroepen achter de sloten van reserve(). Geeft false als het potje te leeg is. */
function set_aside(string $kind, int $amount, string $day): bool
{
    return $kind === 'betaald'
        ? run("UPDATE las_ai_pot SET rest = rest - ? WHERE naam = 'betaald' AND rest >= ?", [$amount, $amount])->rowCount() === 1
        : run('UPDATE las_ai_days SET free = free + ? WHERE day = ? AND free + ? <= ?', [$amount, $day, $amount, free_day()])->rowCount() === 1;
}

/* Betaalde credits, met voor elke credit het AI-geld in het potje. De enige plek waar betaalde credits ontstaan.
   Alleen voor de betaaldienst straks, na een bevestigde betaling; er is bewust geen adres op de site dat dit aanroept.
   $ref is het nummer van de betaling: dezelfde betaling telt nooit twee keer. */
function add_paid_credits(int $user, int $n, string $ref): bool
{
    if ($n < 1 || $ref === '') {
        throw new InvalidArgumentException('credits');
    }
    $db = db();
    $db->beginTransaction();
    try {
        $new = run("INSERT IGNORE INTO las_credits (user_id, amount, kind, reason, ref, created_at) VALUES (?, ?, 'betaald', 'Gekocht', ?, ?)", [$user, $n, $ref, time()])->rowCount() === 1;
        if ($new) {
            run("UPDATE las_ai_pot SET rest = rest + ? WHERE naam = 'betaald'", [$n * PLAFOND]);
        }
        $db->commit();
        return $new;
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}
