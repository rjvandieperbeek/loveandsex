<?php
/* De lijst voor de opening. Staat buiten /preview, want die map zit achter een wachtwoord.
   Alles gaat via POST met JSON: inschrijven/api.php?do=<actie>. */
declare(strict_types=1);
require dirname(__DIR__) . '/preview/api/lib.php';

/* Versie van de tekst bij het formulier op de voorpagina. Verander je wat mensen daar beloven of krijgen, verander dan ook deze datum. */
const TOESTEMMING = '2026-12-25';
/* Cloud86 verstuurt hooguit 250 mails per uur, en de accounts mailen ook. */
const MAILS_PER_UUR = 150;

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

/* De code staat achter een #, zodat hij niet in serverlogboeken komt. */
function list_link(string $what, string $code): string
{
    return (config()['public_url'] ?? 'https://loveandsex.nl/') . "inschrijven/#$what=$code";
}

/* Het antwoord is altijd hetzelfde, ook als het adres al op de lijst staat. */
function sign_up(array $in): never
{
    $mail = email($in);
    limit('lijst-ip', ip(), 10, 3600);
    limit('lijst-mail', $mail, 3, 86400);
    limit('lijst-alles', '', MAILS_PER_UUR, 3600);
    clean_up();
    /* Wie al op de lijst staat houdt zijn code en toestemming, anders zou een ander die kunnen veranderen. */
    run(
        'INSERT INTO las_opening (email, code, consent, asked_at) VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE consent = IF(confirmed_at IS NULL, VALUES(consent), consent), asked_at = IF(confirmed_at IS NULL, VALUES(asked_at), asked_at)',
        [$mail, token(), TOESTEMMING, time()]
    );
    $row = run('SELECT code, confirmed_at FROM las_opening WHERE email = ?', [$mail])->fetch();
    $leave = "Toch liever niet? Hier haal je je adres van de lijst:\n" . list_link('uitschrijven', $row['code']);
    $text = $row['confirmed_at'] === null
        ? "Hoi,\n\nJe hebt dit adres ingevuld op LoveAndSex.nl. Bevestig met deze link dat we je één keer mogen mailen, op de dag dat we opengaan:\n"
            . list_link('bevestigen', $row['code']) . "\n\nDe link werkt zeven dagen. Bevestig je niet, dan wissen we je adres.\n\n"
            . "Heb jij dit niet ingevuld? Dan hoef je niets te doen.\n\n$leave"
        : "Hoi,\n\nJe hebt dit adres nog een keer ingevuld op LoveAndSex.nl. Je stond al op de lijst, dus je hoeft niets te doen. Je krijgt één mail als we opengaan.\n\n$leave";
    $subject = $row['confirmed_at'] === null ? 'Je inschrijving bevestigen' : 'Je inschrijving staat al klaar';
    /* Hier versturen we eerst en antwoorden we daarna: lukt het niet, dan moet iemand dat weten. Elk adres krijgt een mail, dus het tempo verraadt niets. */
    if (!send_mail($mail, $subject, "$text\n\nLoveAndSex.nl\ninfo@loveandsex.nl", 'LoveAndSex.nl')) {
        throw new Refused(503, 'mail', 'De mail versturen lukt nu even niet. Probeer het later nog eens.');
    }
    answer(['ok' => true]);
}

function code(array $in): string
{
    limit('lijst-code', ip(), 30, 3600);
    $code = text($in, 'code', 64);
    if (!preg_match('/^[0-9a-f]{64}$/', $code)) {
        throw new Refused(410, 'code', 'Staat de link in je mail op twee regels? Kopieer hem dan in zijn geheel.');
    }
    return $code;
}

function confirm_list(array $in): never
{
    $code = code($in);
    run('UPDATE las_opening SET confirmed_at = ? WHERE code = ? AND confirmed_at IS NULL AND asked_at > ?', [time(), $code, time() - OPENING_WACHT]);
    if (!run('SELECT 1 FROM las_opening WHERE code = ? AND confirmed_at IS NOT NULL', [$code])->fetch()) {
        throw new Refused(410, 'code', 'Hij is verlopen, of je hebt je al uitgeschreven. Vul je adres op de voorpagina opnieuw in, dan sturen we een nieuwe.');
    }
    answer(['ok' => true]);
}

/* Twee keer uitschrijven geeft gewoon weer 'gelukt'. */
function leave_list(array $in): never
{
    run('DELETE FROM las_opening WHERE code = ?', [code($in)]);
    answer(['ok' => true]);
}

try {
    $origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
    if ($_SERVER['REQUEST_METHOD'] !== 'POST' || ($_SERVER['HTTP_X_LAS'] ?? '') !== '1'
        || $origin && $origin !== parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) {
        throw new Refused(405, 'method', 'Dit kan alleen vanaf de site zelf.');
    }
    $in = json_decode((string) file_get_contents('php://input', false, null, 0, 4000), true);
    $in = is_array($in) ? $in : [];
    match ($_GET['do'] ?? '') {
        'slot' => (function () { limit('slot', ip(), 10, 3600); answer(['ok' => true, 'dicht' => preview_locked()]); })(), /* TIJDELIJK */
        'inschrijven' => sign_up($in),
        'bevestigen' => confirm_list($in),
        'uitschrijven' => leave_list($in),
        default => throw new Refused(404, 'unknown', 'Dit bestaat niet.'),
    };
} catch (Refused $e) {
    /* Hoe de server is ingesteld, hoeft een bezoeker niet te weten. */
    $message = $e->error === 'setup' ? 'Inschrijven lukt nu even niet. Probeer het later nog eens.' : $e->getMessage();
    if ($e->error === 'setup') {
        error_log('LAS inschrijven: ' . $e->getMessage());
    }
    answer(['ok' => false, 'error' => $e->error, 'message' => $message, 'field' => $e->field], $e->status);
} catch (Throwable $e) {
    error_log('LAS inschrijven: ' . get_class($e) . ' ' . $e->getMessage() . ' ' . basename($e->getFile()) . ':' . $e->getLine());
    answer(['ok' => false, 'error' => 'server', 'message' => 'Er ging iets mis bij ons. Probeer het zo nog eens.'], 500);
}
