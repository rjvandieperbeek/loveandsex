<?php
/* Maakt elke mail voor alle acht personages en kijkt ze na. Geen database of server nodig, wel LAS_CONFIG (README).
   Gebruik: php mails.php [map]. Met een map komt elke mail daar als los HTML-bestand in te staan, om te bekijken. */
declare(strict_types=1);
require __DIR__ . '/../../preview/api/lib.php';
require __DIR__ . '/../../preview/api/betalen.php';
$fails = 0;
function check(string $what, bool $ok, mixed $got = null): void { global $fails; if (!$ok) { $fails++; echo "FOUT $what ", json_encode($got, JSON_UNESCAPED_UNICODE), "\n"; } }

$url = 'https://voorbeeld.nl/account.html#sleutel=abc.p1';
$all = ['lijst' => list_mail(false, $url, "$url-weg"), 'lijst-al' => list_mail(true, $url, "$url-weg"), 'opening' => opening_mail($url)];
foreach (COMPANIONS as $w) {
    $u = ['name' => '<b>"Noor"&', 'door' => $w];
    $order = ['wat' => 'vonken', 'credits' => 200, 'cents' => 999, 'monthly' => 0, 'test' => 1, 'nr' => 'abc123'];
    $all += ["bevestig-$w" => confirm_mail($u, $url), "welkom-$w" => welcome_mail($u), "al-$w" => known_mail($u, $url), "herstel-$w" => reset_mail($u, $url), "inlog-$w" => login_mail($u, $url),
        "bestelling-$w" => order_mail($u, $order), "maand-$w" => order_mail($u, ['monthly' => 1, 'test' => 0] + $order), "avond-$w" => order_mail($u, ['wat' => 'avond', 'test' => 0] + $order)];
}
check('wie iets koos, hoort dat de kassa volgt', str_contains($all['bevestig-sophie'][1], 'kassa') && str_contains($all['inlog-sophie'][1], 'kassa') && !str_contains(confirm_mail(null, 'https://voorbeeld.nl/#bevestig=abc')[1], 'kassa'));
check('welkom zonder naam', str_starts_with(welcome_mail(['name' => '', 'door' => 'romy'])[1], "Deze is van jou."));
foreach ($all as $name => [$subject, $text, $html]) {
    check("$name: onderwerp verraadt niets", !preg_match('/love|sex|sophie|romy|malik|amara|ravi|yuna|mateo|samira/i', $subject), $subject);
    check("$name: geen opmaak in de gewone tekst", !preg_match('/<(?!b>)\w/', $text) && str_contains($text, 'info@loveandsex.nl'), $text);
    check("$name: klein genoeg voor Gmail", strlen($html) < 90000, strlen($html));
    check("$name: naam kan geen opmaak worden", !str_contains($html, '<b>'));
    $doc = new DOMDocument();
    libxml_use_internal_errors(true);
    $doc->loadHTML('<?xml encoding="UTF-8">' . $html);
    $bad = array_filter(libxml_get_errors(), fn ($e) => $e->code !== 801 && $e->code !== 513);
    libxml_clear_errors();
    check("$name: HTML klopt", !$bad, array_map(fn ($e) => trim($e->message), $bad));
    foreach ($doc->getElementsByTagName('img') as $i) {
        check("$name: beeld bestaat", is_file(dirname(__DIR__, 2) . '/' . substr($i->getAttribute('src'), strlen(public_url()))), $i->getAttribute('src'));
    }
    foreach ($doc->getElementsByTagName('a') as $a) {
        check("$name: link is volledig", (bool) preg_match('~^(https?://|mailto:)~', $a->getAttribute('href')), $a->getAttribute('href'));
    }
    if (isset($argv[1])) {
        file_put_contents("$argv[1]/$name.html", $html);
        file_put_contents("$argv[1]/$name.txt", "$subject\n\n$text");
    }
}
echo $fails ? "$fails FOUT\n" : 'ok, ' . count($all) . " mails\n";
exit($fails ? 1 : 0);
