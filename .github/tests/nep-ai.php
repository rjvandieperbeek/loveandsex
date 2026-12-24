<?php
/* Doet alsof hij de AI-aanbieder is. Router voor php -S; hoe hij reageert staat in het bestand NEP_AI. Verzoeken komen in NEP_AI.log. */
$file = getenv('NEP_AI');
$mode = trim((string) @file_get_contents($file));
$in = json_decode(file_get_contents('php://input'), true);
file_put_contents("$file.log", json_encode(['pad' => $_SERVER['REQUEST_URI'], 'sleutel' => $_SERVER['HTTP_AUTHORIZATION'] ?? '', 'in' => $in], JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);
header('Content-Type: application/json');
if ($_SERVER['REQUEST_URI'] === '/controle') {
    if ($mode === 'controle-stuk') { http_response_code(500); exit('{}'); }
    exit(json_encode(['results' => [['categories' => ['sexual/minors' => $mode === 'verboden', 'self-harm/instructions' => false]]]]));
}
if ($mode === 'traag') sleep(2);
if ($mode === 'stuk') { http_response_code(500); exit('{"error":{"code":"server_error"}}'); }
if ($mode === 'saldo-op') { http_response_code(429); exit('{"error":{"code":"insufficient_quota"}}'); }
$text = $mode === 'leeg' ? '' : ($mode === 'afgekapt' ? 'Eerste zin. Tweede zin die nooit' : 'Antwoord op: ' . end($in['input'])['content']);
echo json_encode(['status' => $mode === 'afgekapt' ? 'incomplete' : 'completed', 'output' => [['type' => 'reasoning', 'summary' => []], ['type' => 'message', 'content' => [['type' => 'output_text', 'text' => $text]]]], 'usage' => ['input_tokens' => 900, 'output_tokens' => 40]]);
