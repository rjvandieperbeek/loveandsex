<?php
/* Doet alsof hij Stripe is. Router voor php -S. De stand staat in het JSON-bestand NEP_STRIPE; de test past die aan. Verzoeken komen in NEP_STRIPE.log. */
$file = getenv('NEP_STRIPE');
$path = explode('?', substr($_SERVER['REQUEST_URI'], 4))[0];
parse_str(file_get_contents('php://input'), $in);
file_put_contents("$file.log", json_encode(['wat' => "{$_SERVER['REQUEST_METHOD']} $path", 'sleutel' => $_SERVER['HTTP_AUTHORIZATION'] ?? '', 'versie' => $_SERVER['HTTP_STRIPE_VERSION'] ?? '', 'in' => $in]) . "\n", FILE_APPEND | LOCK_EX);
$h = fopen($file, 'c+'); flock($h, LOCK_EX);
$db = json_decode((string) stream_get_contents($h), true) ?: [];
header('Content-Type: application/json');
$out = null;
if ($db['stuk'] ?? false) { http_response_code(500); exit('{"error":{"type":"api_error"}}'); }
if ($path === 'checkout/sessions') {
    $id = 'cs_test_' . bin2hex(random_bytes(6));
    $sub = $in['mode'] === 'subscription';
    $out = $db[$id] = ['id' => $id, 'client_secret' => "{$id}_secret_x", 'status' => 'open', 'payment_status' => 'unpaid', 'amount_total' => (int) $in['line_items'][0]['price_data']['unit_amount'],
        'currency' => $in['line_items'][0]['price_data']['currency'], 'metadata' => $in['metadata'], 'livemode' => false, 'subscription' => $sub ? 'sub_' . substr($id, 8) : null];
    if ($sub) $db[$out['subscription']] = ['id' => $out['subscription'], 'status' => 'active', 'items' => ['data' => [['current_period_end' => time() + 2592000]]]];
} elseif (preg_match('#^(?:checkout/sessions|subscriptions)/(\w+)$#', $path, $m) && isset($db[$m[1]])) {
    if ($_SERVER['REQUEST_METHOD'] === 'DELETE') $db[$m[1]]['status'] = 'canceled';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') $db[$m[1]]['cancel_at_period_end'] = true;
    $out = $db[$m[1]];
}
rewind($h); ftruncate($h, 0); fwrite($h, json_encode($db)); fclose($h);
if (!$out) { http_response_code(404); exit('{"error":{"code":"resource_missing"}}'); }
echo json_encode($out);
