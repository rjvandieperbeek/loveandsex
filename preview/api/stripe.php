<?php
/* Alles wat alleen over Stripe gaat. Een ander betaalbedrijf krijgt een eigen bestand met dezelfde functies: _aan, _start, _stand, _stop en _nieuws.
   Sleutels staan alleen in private/loveandsex-config.php: stripe_secret_key, stripe_public_key en later stripe_webhook. Zie README, "Betalen". */
declare(strict_types=1);

const STRIPE_VERSIE = '2026-11-18.endive'; /* hoort bij js.stripe.com/endive/stripe.js in kassa-pagina.js */

/* De enige betaalkeuzes in de kassa. Stripe toont hiervan alleen wat in het Stripe-dashboard aanstaat en bij de betaling past. */
const STRIPE_KEUZES = ['ideal', 'card', 'bancontact'];

/* 'test', 'echt' of null (uit). Een echte sleutel doet niets zonder 'pay_live' => true, en beide sleutels moeten van dezelfde soort zijn. */
function stripe_aan(): ?string
{
    $c = config();
    $kind = fn ($key, $start) => is_string($key) && preg_match("/^(?:$start)_(test|live)_\w+$/", trim($key), $m) ? $m[1] : null;
    $secret = $kind($c['stripe_secret_key'] ?? null, 'sk|rk');
    if ($secret === null || $secret !== $kind($c['stripe_public_key'] ?? null, 'pk') || !empty($c['pay_stop'])) {
        return null;
    }
    return $secret === 'test' ? 'test' : (($c['pay_live'] ?? false) === true ? 'echt' : null);
}

/* Geeft het antwoord van Stripe, of null bij een fout. In het logboek komt alleen de foutcode. */
function stripe_api(string $method, string $path, array $body = [], string $once = ''): ?array
{
    $c = curl_init((config()['stripe_test_url'] ?? 'https://api.stripe.com') . "/v1/$path");
    $head = ['Authorization: Bearer ' . trim((string) (config()['stripe_secret_key'] ?? '')), 'Stripe-Version: ' . STRIPE_VERSIE];
    curl_setopt_array($c, [
        CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_TIMEOUT => 15,
        CURLOPT_HTTPHEADER => $once === '' ? $head : [...$head, "Idempotency-Key: $once"],
    ] + ($method === 'POST' ? [CURLOPT_POSTFIELDS => http_build_query($body)] : []));
    $data = json_decode((string) curl_exec($c), true);
    $status = curl_getinfo($c, CURLINFO_RESPONSE_CODE);
    if ($status !== 200 || !is_array($data)) {
        $code = $data['error']['code'] ?? $data['error']['type'] ?? '';
        error_log("LAS Stripe: status $status fout " . curl_errno($c) . ' ' . (is_string($code) ? substr(preg_replace('/\W+/', '_', $code), 0, 60) : ''));
        return null;
    }
    return $data;
}

/* Maakt een betaling aan. Stripe krijgt wat er is gekocht (een aantal vonken of een avond), het bedrag, het e-mailadres en ons bestelnummer. Nooit met welk personage iemand praat. */
function stripe_start(array $order, string $email): ?array
{
    $price = ['currency' => 'eur', 'unit_amount' => $order['cents'], 'product_data' => ['name' => $order['wat'] === 'avond' ? '1 avond op LoveAndSex.nl' : "{$order['credits']} vonken"]];
    $body = [
        'ui_mode' => 'elements', 'mode' => $order['monthly'] ? 'subscription' : 'payment', 'customer_email' => $email,
        'client_reference_id' => $order['nr'], 'metadata' => ['nr' => $order['nr']], 'allowed_payment_method_types' => STRIPE_KEUZES,
        'wallet_options' => ['link' => ['display' => 'never']], /* anders zet Stripe Link alsnog bij de kaart */
        'line_items' => [['quantity' => 1, 'price_data' => $price + ($order['monthly'] ? ['recurring' => ['interval' => 'month']] : [])]],
        'return_url' => page_url("kassa.html?bestelling={$order['nr']}"),
    ];
    if ($order['monthly']) {
        $body['subscription_data'] = ['metadata' => ['nr' => $order['nr']]];
    }
    $s = stripe_api('POST', 'checkout/sessions', $body, "las-{$order['nr']}");
    return is_string($s['id'] ?? null) && is_string($s['client_secret'] ?? null)
        ? ['ref' => $s['id'], 'venster' => ['soort' => 'stripe', 'geheim' => $s['client_secret'], 'sleutel' => trim(config()['stripe_public_key'])]] : null;
}

/* Vraagt bij Stripe zelf na of een bestelling is betaald. Alleen dit antwoord telt, nooit wat de browser zegt. */
function stripe_stand(array $order): array
{
    $s = stripe_api('GET', 'checkout/sessions/' . rawurlencode($order['ref']));
    if (!$s) {
        return ['stand' => 'onbekend'];
    }
    $paid = ($s['status'] ?? '') === 'complete' && ($s['payment_status'] ?? '') === 'paid';
    if ($paid && (($s['amount_total'] ?? null) !== (int) $order['cents'] || ($s['currency'] ?? '') !== 'eur' || ($s['metadata']['nr'] ?? '') !== $order['nr']
        || ($s['livemode'] ?? null) !== !$order['test'])) {
        error_log('LAS Stripe: betaling past niet bij de bestelling');
        return ['stand' => 'onbekend'];
    }
    $sub = $s['subscription'] ?? null;
    return ['stand' => $paid ? 'betaald' : (['complete' => 'wacht', 'expired' => 'mislukt'][$s['status'] ?? ''] ?? 'open'), 'abo' => is_array($sub) ? $sub['id'] ?? null : $sub];
}

/* Stopt een abonnement: aan het eind van de betaalde maand, of meteen als het account wordt gewist. */
function stripe_stop(string $ref, bool $now): ?int
{
    $path = 'subscriptions/' . rawurlencode($ref);
    $s = $now ? stripe_api('DELETE', $path) : stripe_api('POST', $path, ['cancel_at_period_end' => 'true']);
    if (!$s) {
        /* Misschien was het al gestopt. */
        $s = stripe_api('GET', $path);
        if (($s['status'] ?? '') !== 'canceled') {
            return null;
        }
    }
    return (int) ($s['items']['data'][0]['current_period_end'] ?? $s['cancel_at'] ?? time());
}

/* Controleert de handtekening onder een bericht van Stripe en vertaalt het naar onze eigen woorden. null = niet van Stripe. */
function stripe_nieuws(string $raw, string $signature): ?array
{
    $secret = config()['stripe_webhook'] ?? '';
    preg_match('/(?:^|,)\s*t=(\d+)/', $signature, $t);
    preg_match_all('/(?:^|,)\s*v1=([0-9a-f]{64})/', $signature, $v);
    if (!is_string($secret) || $secret === '' || !$t || abs(time() - (int) $t[1]) > 300) {
        return null;
    }
    $good = hash_hmac('sha256', "$t[1].$raw", trim($secret));
    if (!array_filter($v[1], fn ($one) => hash_equals($good, $one))) {
        return null;
    }
    $e = json_decode($raw, true);
    $o = $e['data']['object'] ?? [];
    $sub = $o['parent']['subscription_details']['subscription'] ?? null;
    return match ($e['type'] ?? '') {
        'checkout.session.completed', 'checkout.session.async_payment_succeeded' => ['wat' => 'bestelling', 'nr' => (string) ($o['client_reference_id'] ?? '')],
        /* De eerste maand loopt via de bestelling, daarom hier alleen de volgende maanden. */
        'invoice.paid' => ($o['billing_reason'] ?? '') === 'subscription_cycle' && is_string($sub)
            ? ['wat' => 'maand', 'abo' => $sub, 'ref' => (string) $o['id'], 'cents' => $o['amount_paid'] ?? 0, 'test' => !($e['livemode'] ?? false)] : ['wat' => 'niets'],
        'customer.subscription.deleted' => ['wat' => 'einde', 'abo' => (string) ($o['id'] ?? '')],
        default => ['wat' => 'niets'],
    };
}
