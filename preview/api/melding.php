<?php
/* Hier meldt Stripe zelf dat er is betaald. Alleen berichten met een kloppende handtekening tellen.
   Achter het wachtwoord van /preview kan Stripe hier niet bij: daar vraagt de site het zelf na. Voor de lancering is dit adres nodig, zie README. */
declare(strict_types=1);
require __DIR__ . '/lib.php';
require __DIR__ . '/chat.php';
require __DIR__ . '/betalen.php';
require __DIR__ . '/samen.php';

ini_set('display_errors', '0');
header('Content-Type: text/plain; charset=utf-8');
header('X-Robots-Tag: noindex');
try {
    $news = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && stripe_aan()
        ? stripe_nieuws((string) file_get_contents('php://input', false, null, 0, 500000), (string) ($_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '')) : null;
    if (!$news) {
        http_response_code(400);
        exit('nee');
    }
    pay_news($news);
    echo 'ok';
} catch (Throwable $e) {
    error_log('LAS melding: ' . get_class($e) . ' ' . $e->getMessage());
    http_response_code(500);
    echo 'later';
}
