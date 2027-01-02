<?php
/* Vonken kopen. Dit bestand weet niets van een bepaald betaalbedrijf: dat staat in api/stripe.php.
   Volgorde: koop (bestelling en betaalvenster), akkoord (vlak voor het betalen), en daarna vraagt settle_order() het bedrijf zelf of er is betaald.
   Zonder sleutels staat alles uit en toont de kassa een voorbeeld. Met testsleutels komen er alleen gratis vonken bij: die tellen niet als inkomsten
   en leggen dus ook geen AI-geld in het potje. */
declare(strict_types=1);
require __DIR__ . '/stripe.php';
require __DIR__ . '/tellen.php';

/* Zelfde volgorde, aantallen en bedragen als PACKS in prijzen.js. De test controleert dat. Bedragen in centen. */
const PAKKETTEN = [[75, 499, false], [200, 999, false], [500, 1999, false], [400, 1499, true], [800, 2999, true]];
const MAXIMA = [15, 30, 60, 100, 0]; /* euro per maand; 0 = geen. Iedereen begint op 30 (pay_max), tot de klant zelf kiest: dan is pay_max_at gevuld */

function page_url(string $page): string
{
    return (config()['site_url'] ?? 'https://loveandsex.nl/preview/') . $page;
}

/* Wat deze maand is uitgegeven, in centen. */
function spent(int $user): int
{
    $month = (new DateTimeImmutable('first day of this month midnight', new DateTimeZone('Europe/Amsterdam')))->getTimestamp();
    return (int) run("SELECT COALESCE(SUM(cents), 0) FROM las_orders WHERE user_id = ? AND state = 'betaald' AND paid_at >= ?", [$user, $month])->fetchColumn();
}

function subscription(int $user): ?array
{
    return run("SELECT * FROM las_abos WHERE user_id = ? AND state <> 'einde' ORDER BY id DESC LIMIT 1", [$user])->fetch() ?: null;
}

/* Voor het profiel. */
function pay_info(array $u): array
{
    $abo = subscription((int) $u['id']);
    return [
        'kassa' => stripe_aan(), 'maximum' => (int) $u['pay_max'], 'gekozen' => $u['pay_max_at'] !== null, 'uitgegeven' => spent((int) $u['id']),
        'abo' => $abo ? ['pakket' => (int) $abo['pack'], 'stopt' => $abo['ends_at'] === null ? null : (int) $abo['ends_at']] : null,
    ];
}

function check_max(array $u, int $cents, string $what): void
{
    $max = (int) $u['pay_max'] * 100;
    if ($max && spent((int) $u['id']) + $cents > $max) {
        tel('grens', $what);
        throw new Refused(409, 'maximum', $u['pay_max_at'] === null
            ? "Dit gaat over de € {$u['pay_max']} per maand die wij standaard instellen. Je kunt zelf een maximum kiezen in je account, bij Vonken."
            : "Dit gaat over het maximum van € {$u['pay_max']} per maand dat je zelf koos. Je kunt het aanpassen in je account, bij Vonken.");
    }
}

function buy(array $in): never
{
    $u = user();
    $mode = stripe_aan();
    $what = 'vonken';
    if (($in['avond'] ?? false) === true) {
        if (owns_evening((int) $u['id'])) {
            throw new Refused(409, 'bezit', 'Deze avond is al van jullie. Je vindt hem in je account.');
        }
        [$what, $pack, $credits, $cents, $monthly] = ['avond', null, 0, AVOND_CENTEN, false];
    } elseif (is_int($in['bedrag'] ?? null)) {
        $euro = $in['bedrag'];
        if ($euro < 5 || $euro > 75) {
            throw new Refused(400, 'input', 'Kies een bedrag tussen € 5 en € 75.', 'bedrag');
        }
        [$pack, $credits, $cents, $monthly] = [null, $euro * ($euro >= 20 ? 25 : ($euro >= 10 ? 20 : 15)), $euro * 100, false];
    } else {
        $pack = $in['pakket'] ?? null;
        if (!is_int($pack) || !isset(PAKKETTEN[$pack])) {
            throw new Refused(400, 'input', 'Dit pakket kennen we niet.', 'pakket');
        }
        [$credits, $cents, $monthly] = PAKKETTEN[$pack];
    }
    if ($monthly && subscription((int) $u['id'])) {
        throw new Refused(409, 'abo', 'Je hebt al een maandpakket. Zeg dat eerst op, in je account bij Vonken.');
    }
    check_max($u, $cents, $what);
    if (!$mode) {
        tel('kassa', $what);
        answer(['ok' => true, 'voorbeeld' => true, 'ik' => profile($u)]);
    }
    limit('koop', (string) $u['id'], 30, 3600);
    $order = ['nr' => bin2hex(random_bytes(16)), 'wat' => $what, 'credits' => $credits, 'cents' => $cents, 'monthly' => $monthly];
    $start = stripe_start($order, $u['email']);
    if (!$start) {
        throw new Refused(502, 'kassa', 'De kassa is even niet bereikbaar. Er is niets afgeschreven. Probeer het zo nog eens.');
    }
    /* De kassa opnieuw laden telt niet nog een keer. */
    if (!run("SELECT 1 FROM las_orders WHERE user_id = ? AND wat = ? AND state = 'open' AND created_at > ?", [$u['id'], $what, time() - 3600])->fetch()) {
        tel('kassa', $what);
    }
    run("INSERT INTO las_orders (nr, user_id, pack, credits, cents, monthly, provider, ref, test, state, created_at, wat) VALUES (?, ?, ?, ?, ?, ?, 'stripe', ?, ?, 'open', ?, ?)",
        [$order['nr'], $u['id'], $pack, $credits, $cents, (int) $monthly, $start['ref'], (int) ($mode === 'test'), time(), $what]);
    answer(['ok' => true, 'nr' => $order['nr'], 'test' => $mode === 'test', 'venster' => $start['venster'], 'ik' => profile($u)]);
}

function own_order(array $u, array $in): array
{
    $order = run('SELECT * FROM las_orders WHERE nr = ? AND user_id = ?', [text($in, 'nr', 32), $u['id']])->fetch();
    if (!$order) {
        throw new Refused(404, 'bestelling', 'Deze bestelling kennen we niet.');
    }
    return $order;
}

/* Vlak voor het betalen: het vinkje vastleggen en nog één keer het maximum en het abonnement controleren. */
function agree_order(array $in): never
{
    $u = user();
    $order = own_order($u, $in);
    if (($in['akkoord'] ?? false) !== true) {
        throw new Refused(400, 'input', 'Zet eerst het vinkje aan.', 'akkoord');
    }
    if ($order['state'] !== 'open') {
        throw new Refused(409, 'bestelling', 'Deze bestelling is al afgerond.');
    }
    if ($order['monthly'] && subscription((int) $u['id'])) {
        throw new Refused(409, 'abo', 'Je hebt al een maandpakket. Zeg dat eerst op, in je account bij Vonken.');
    }
    if ($order['wat'] === 'avond' && owns_evening((int) $u['id'])) {
        throw new Refused(409, 'bezit', 'Deze avond is al van jullie. Je vindt hem in je account.');
    }
    check_max($u, (int) $order['cents'], $order['wat']);
    if ($order['agreed_at'] === null) {
        tel('betaalknop', $order['wat']);
    }
    run('UPDATE las_orders SET agreed_at = ? WHERE nr = ?', [time(), $order['nr']]);
    answer(['ok' => true]);
}

/* Schrijft vonken bij. $ref maakt dat dezelfde betaling nooit twee keer telt. */
function add_bought(int $user, int $n, string $ref, bool $test): void
{
    if ($test) {
        run("INSERT IGNORE INTO las_credits (user_id, amount, kind, reason, ref, created_at) VALUES (?, ?, 'gratis', 'Testbetaling', ?, ?)", [$user, $n, $ref, time()]);
    } else {
        add_paid_credits($user, $n, $ref);
    }
}

/* Vraagt na of er is betaald en levert dan. Mag zo vaak worden aangeroepen als nodig, ook tegelijk: vonken, abonnement en mail komen één keer. */
function settle_order(array $order): string
{
    if ($order['state'] !== 'open' || $order['user_id'] === null) {
        return $order['state'];
    }
    $now = stripe_stand($order);
    if ($now['stand'] === 'mislukt') {
        run("UPDATE las_orders SET state = 'mislukt' WHERE nr = ? AND state = 'open'", [$order['nr']]);
    }
    if ($now['stand'] !== 'betaald') {
        return $now['stand'];
    }
    $user = (int) $order['user_id'];
    if ($order['monthly']) {
        if (!is_string($now['abo'] ?? null)) {
            throw new RuntimeException('betaald maandpakket zonder abonnement');
        }
        run("INSERT IGNORE INTO las_abos (user_id, pack, provider, ref, test, state, created_at) VALUES (?, ?, 'stripe', ?, ?, 'loopt', ?)", [$user, $order['pack'], $now['abo'], $order['test'], time()]);
    }
    $evening = $order['wat'] === 'avond';
    if ($evening) {
        give_evening($user, $order['test'] ? 'test' : 'gekocht');
    } else {
        add_bought($user, (int) $order['credits'], "stripe:{$order['ref']}", (bool) $order['test']);
    }
    if (run("UPDATE las_orders SET state = 'betaald', paid_at = ? WHERE nr = ? AND state = 'open'", [time(), $order['nr']])->rowCount()) {
        tel('betaald', $order['wat']);
        $buyer = run('SELECT * FROM las_users WHERE id = ?', [$user])->fetch();
        if ($buyer) {
            send_mail($buyer['email'], order_mail($buyer, $order));
        }
    }
    return 'betaald';
}

/* Bestellingen waarvan de klant niet terugkwam op de site. Hooguit eens per minuut, en een storing houdt niets tegen. */
function settle_orders(array $u): void
{
    if (!stripe_aan()) {
        return;
    }
    foreach (run("SELECT * FROM las_orders WHERE user_id = ? AND state = 'open' AND agreed_at > ? AND checked_at < ? ORDER BY id DESC LIMIT 2", [$u['id'], time() - 3 * 86400, time() - 60])->fetchAll() as $order) {
        run('UPDATE las_orders SET checked_at = ? WHERE nr = ?', [time(), $order['nr']]);
        try {
            settle_order($order);
        } catch (Throwable $e) {
            error_log('LAS betalen: ' . $e->getMessage());
        }
    }
}

function order_state(array $in): never
{
    $u = user();
    limit('bestelling', (string) $u['id'], 120, 3600);
    $order = own_order($u, $in);
    $state = settle_order($order);
    answer(['ok' => true, 'stand' => $state, 'test' => (bool) $order['test'], 'ik' => profile(user()),
        'bestelling' => ['wat' => $order['wat'], 'pakket' => $order['pack'] === null ? null : (int) $order['pack'], 'vonken' => (int) $order['credits'], 'bedrag' => (int) $order['cents'], 'maand' => (bool) $order['monthly']]]);
}

function set_max(array $in): never
{
    $u = user();
    if (!in_array($in['maximum'] ?? null, MAXIMA, true)) {
        throw new Refused(400, 'input', 'Dit maximum kennen we niet.', 'maximum');
    }
    run('UPDATE las_users SET pay_max = ?, pay_max_at = ? WHERE id = ?', [$in['maximum'], time(), $u['id']]);
    answer(['ok' => true, 'ik' => profile(user())]);
}

function cancel_subscription(): never
{
    $u = user(true);
    $abo = subscription((int) $u['id']);
    if (!$abo) {
        throw new Refused(404, 'abo', 'Je hebt geen maandpakket.');
    }
    if ($abo['ends_at'] === null) {
        $end = stripe_stop($abo['ref'], false);
        if ($end === null) {
            throw new Refused(502, 'kassa', 'Opzeggen lukte nu niet. Probeer het zo nog eens, of mail info@loveandsex.nl.');
        }
        run('UPDATE las_abos SET ends_at = ? WHERE id = ?', [$end, $abo['id']]);
    }
    answer(['ok' => true, 'ik' => profile($u)]);
}

/* Voor het wissen van een account: eerst het abonnement stoppen, anders blijft er geld afgaan. */
function stop_paying(int $user): void
{
    $abo = subscription($user);
    if ($abo && stripe_stop($abo['ref'], true) === null) {
        throw new Refused(502, 'kassa', 'Je maandpakket stoppen lukte niet, daarom is je account nog niet gewist. Probeer het zo nog eens, of mail info@loveandsex.nl.');
    }
    run("UPDATE las_abos SET state = 'einde' WHERE user_id = ?", [$user]);
}

/* Een bericht van het betaalbedrijf, al gecontroleerd. */
function pay_news(array $news): void
{
    if ($news['wat'] === 'bestelling') {
        $order = run('SELECT * FROM las_orders WHERE nr = ?', [$news['nr']])->fetch();
        if ($order && in_array(settle_order($order), ['onbekend'], true)) {
            throw new RuntimeException('bestelling nog niet na te vragen'); /* dan stuurt Stripe het bericht later opnieuw */
        }
    } elseif ($news['wat'] === 'maand') {
        $abo = run('SELECT * FROM las_abos WHERE ref = ?', [$news['abo']])->fetch();
        if (!$abo) {
            throw new RuntimeException('maandbetaling voor een onbekend abonnement');
        }
        [$credits, $cents] = PAKKETTEN[$abo['pack']];
        if ($abo['user_id'] === null || $news['cents'] !== $cents || $news['test'] !== (bool) $abo['test']) {
            error_log('LAS betalen: maandbetaling past niet bij het abonnement');
            return;
        }
        add_bought((int) $abo['user_id'], $credits, "stripe:{$news['ref']}", (bool) $abo['test']);
        run("INSERT IGNORE INTO las_orders (nr, user_id, pack, credits, cents, monthly, provider, ref, test, state, created_at, paid_at) VALUES (?, ?, ?, ?, ?, 1, 'stripe', ?, ?, 'betaald', ?, ?)",
            [substr(hash('sha256', $news['ref']), 0, 32), $abo['user_id'], $abo['pack'], $credits, $cents, $news['ref'], $abo['test'], time(), time()]);
    } elseif ($news['wat'] === 'einde') {
        run("UPDATE las_abos SET state = 'einde', ends_at = COALESCE(ends_at, ?) WHERE ref = ?", [time(), $news['abo']]);
    }
}
