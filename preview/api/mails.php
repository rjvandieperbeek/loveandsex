<?php
/* Alle mails: de teksten en de opmaak. Elke mail is een lijst blokken; daaruit komen de mooie versie (HTML) en de gewone tekst.
   Mailprogramma's kennen geen gewone CSS, daarom tabellen en stijl per regel. De beelden staan in /mail/, buiten /preview, want daar kan een mailprogramma niet bij.
   Het onderwerp en de eerste regel (preheader) verraden niets: er kan iemand meekijken. */
declare(strict_types=1);

const MAIL_BG = '#1d070b';
const MAIL_IVOOR = '#f8eee2';
const MAIL_ZACHT = '#d9c3b2';
const MAIL_GOUD = '#ecc88a';
const MAIL_KOPLETTER = "Playfair,'Playfair Display',Georgia,'Times New Roman',serif";
const MAIL_LETTER = "DM,'DM Sans',-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";

/* Per personage: kop en tekst van de bevestiging, de twee alinea's en de slotzin van het welkom, en de kop bij de inloglink. */
const MAIL_STEMMEN = [
    'sophie' => ['Ik heb de deur vast op een kier gezet.', 'Nu jij nog. Eén tik, dan weet ik zeker dat jij het bent en doe ik hem helemaal open.',
        'Hij past ook op zeven andere deuren. Maar jij klopte bij mij aan, dus ik vind dat ik voor mag.', 'Ik weet een platenzaak die eigenlijk al dicht is. Trek iets aan waarin je je lekker voelt. De rest bedenk ik onderweg.', 'Ik heb al iets opgezet. Ga je mee?', 'Ik hoorde je stap al. Kom je?'],
    'romy' => ['De bar is dicht. Behalve voor jou.', 'Wedden dat je niet kunt wachten tot morgen? Eén tik en je hebt gewonnen.',
        'Raak hem niet kwijt, want ik draai het slot maar voor weinig mensen open.', 'Vanavond wil ik een weddenschap met je. Ik raad in één keer wat jij drinkt. Heb ik gelijk, dan vertel jij me een geheim.', 'Ik zet je glas vast klaar. Of moet ik het zelf opdrinken?', 'We zijn dicht. Behalve voor jou.'],
    'malik' => ['Ik heb de stoel naast me vrijgehouden.', 'Neem gerust je tijd. Al zou ik het waarderen als je nu komt. Eén tik, en de deur gaat open.',
        'Ik geef hem niet zomaar weg. Houd hem dus dicht bij je.', 'Straks is de zaal leeg en wordt het eindelijk stil. Dat is het moment waarop ik iemand naast me wil die blijft zitten.', 'De laatste noot bewaar ik voor jou.', 'Precies op tijd.'],
    'amara' => ['Ik wacht zelden op iemand.', 'Voor jou maak ik een uitzondering. Eén tik, en laat me er geen spijt van krijgen.',
        'Ik heb hem niet ingepakt. Jij lijkt me iemand die liever meteen begint.', 'Vanavond heb ik één stoel vrij, en die is niet voor iedereen. Kom je zitten, dan kijk ik op van mijn werk. Dat doe ik niet vaak.', 'De lift gaat maar één kant op. Stap in.', 'Er is nog precies plek voor één.'],
    'ravi' => ['Ik heb een goede grap over deuren.', 'Maar die vertel ik pas als jij binnen bent. Eén tik, en doe alsof je hem nog niet kent.',
        'Officieel is het een sleutel. Officieus is het een toegangspas voor de eerste rij.', 'Ik heb drie grappen en één compliment voor vanavond. Die grappen probeer ik op je uit. Het compliment meen ik.', 'Jij de eerste zin, ik de rest. Kom op het podium.', 'Wachtwoord? Grapje. Kom binnen.'],
    'yuna' => ['Nog wakker? Mooi.', 'Ik heb de muziek zachter gezet, zodat ik je hoor binnenkomen. Eén tik is genoeg.',
        'Draai hem zachtjes om. Ik hoor je toch wel.', 'Het is laat en ik mag nog één plaat draaien. Jij mag kiezen. Maar dan wil ik wel weten aan wie je denkt.', 'Dit nummer deed me aan jou denken.', 'Zachtjes. Ik wil alleen jou horen.'],
    'mateo' => ['Er is plek voor twee.', 'Ik heb de boot al losgemaakt. Jij hoeft alleen nog de deur open te doen. Eén tik, en we gaan.',
        'Hij zakt als een steen, dus laat hem niet in het water vallen.', 'Vanavond heb ik geen haast en geen plan. Alleen een boot, een deken en een plek naast me die nog leeg is.', 'Geef me je hand maar.', 'Geef me je hand maar.'],
    'samira' => ['Kom iets dichterbij.', 'Ik wil raden welk parfum je draagt, en dat lukt me niet door een dichte deur. Eén tik, meer vraag ik niet. Nog niet.',
        'Hij is nog warm van mijn hand. Vind je dat erg?', 'Ik werk aan een nieuwe geur. Hij begint onschuldig en eindigt totaal niet zo. Ik zoek iemand die hem met me durft af te maken.', 'Blijf nog even. Ik ben nog niet met je klaar.', 'Ik wist dat jij het was.'],
];

function public_url(string $path = ''): string
{
    return (config()['public_url'] ?? 'https://loveandsex.nl/') . $path;
}

/* Wie de mail schrijft: de deur die de klant koos. */
function mail_writer(?array $u): string
{
    return isset(MAIL_STEMMEN[$u['door'] ?? '']) ? $u['door'] : 'sophie';
}

/* Van blokken naar [onderwerp, gewone tekst, HTML]. Alles wat erin gaat wordt hier veilig gemaakt, dus geef gewone tekst mee en nooit HTML.
   Blokken: foto (bestand, omschrijving, adres of null), kop, tussenkop, tekst, let (opvallend), zin (schuin), klein, knop (tekst, adres), link (zin, linktekst, adres),
   naam, regels (rijen met links en rechts), acht (functie die per personage een adres geeft), lijn. */
function make_mail(string $subject, string $pre, array $blocks, string $writer, array $footer = []): array
{
    $h = fn (string $s) => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $img = public_url('mail/beeld/');
    $row = fn (string $x, string $p = '0 28px') => "<tr><td style=\"padding:$p\">$x</td></tr>\n";
    $font = fn (string $f, string $c = MAIL_IVOOR) => "margin:0;font:$f;color:$c";
    $link = fn (string $t, string $u) => "<a href=\"{$h($u)}\" style=\"color:" . MAIL_GOUD . ";text-decoration:underline\">{$h($t)}</a>";
    $line = $row('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="1" bgcolor="#4d2028" style="height:1px;font-size:0;line-height:0">&nbsp;</td></tr></table>', '40px 28px 0');
    $small = '400 15px/1.55 ' . MAIL_LETTER;
    $html = '';
    $text = [];
    foreach ($blocks as $b) {
        [$kind, $a, $c, $d] = $b + [1 => '', 2 => '', 3 => null];
        switch ($kind) {
            case 'foto':
                $i = "<img src=\"$img$a\" width=\"600\" alt=\"{$h($c)}\" style=\"display:block;width:100%;max-width:600px;height:auto;border:0;clip-path:inset(1px 0);font:italic 20px/1.4 " . MAIL_KOPLETTER . ';color:' . MAIL_ZACHT . '">';
                $html .= $row($d ? "<a href=\"{$h($d)}\" style=\"color:" . MAIL_ZACHT . ";text-decoration:none\">$i</a>" : $i, $html === '' ? '0' : '28px 0 0');
                break;
            case 'kop':
                $html .= $row("<h1 style=\"{$font('500 32px/1.16 ' . MAIL_KOPLETTER)}\">{$h($a)}</h1>", '26px 28px 0');
                $text[] = $a;
                break;
            case 'tussenkop':
                $html .= $row("<h2 style=\"{$font('500 26px/1.2 ' . MAIL_KOPLETTER)}\">{$h($a)}</h2>", '26px 28px 0');
                $text[] = $a;
                break;
            case 'tekst':
                $html .= $row("<p style=\"{$font('400 18px/1.55 ' . MAIL_LETTER)}\">{$h($a)}</p>", '14px 28px 0');
                $text[] = $a;
                break;
            case 'let':
                $html .= $row("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td bgcolor=\"#4d1524\" style=\"padding:14px 18px;border-radius:12px;{$font('600 17px/1.45 ' . MAIL_LETTER)}\">{$h($a)}</td></tr></table>", '20px 28px 0');
                $text[] = $a;
                break;
            case 'zin':
                $html .= $row("<p style=\"{$font('italic 500 25px/1.35 ' . MAIL_KOPLETTER)}\">{$h($a)}</p>", '22px 28px 0');
                $text[] = $a;
                break;
            case 'klein':
                $html .= $row("<p style=\"{$font($small, MAIL_ZACHT)}\">{$h($a)}</p>", '20px 28px 0');
                $text[] = $a;
                break;
            case 'knop':
                $html .= $row('<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="' . MAIL_GOUD . '" style="border-radius:28px;background:' . MAIL_GOUD . "\"><a href=\"{$h($c)}\" style=\"display:inline-block;padding:16px 30px;font:600 18px/1.3 " . MAIL_LETTER . ";color:#2a0f16;text-decoration:none;border-radius:28px\">{$h($a)}</a></td></tr></table>", '26px 28px 0');
                $text[] = "$a:\n$c";
                break;
            case 'link':
                $html .= $row("<p style=\"{$font('400 18px/1.55 ' . MAIL_LETTER)}\">{$h($a)} {$link($c, $d)}</p>", '14px 28px 0');
                $text[] = "$a\n$c:\n$d";
                break;
            case 'naam':
                $html .= $row("<p style=\"{$font('italic 500 27px/1.2 ' . MAIL_KOPLETTER, MAIL_GOUD)}\">" . ucfirst($writer) . '</p>', '20px 28px 0');
                $text[] = ucfirst($writer);
                break;
            case 'regels':
                $cells = '';
                foreach ($a as [$l, $r]) {
                    $cell = 'padding:12px 0;border-bottom:1px solid #4d2028;';
                    $cells .= "<tr><td style=\"$cell{$font('400 16px/1.4 ' . MAIL_LETTER, MAIL_ZACHT)};margin:0\">{$h($l)}</td><td align=\"right\" style=\"$cell{$font('600 16px/1.4 ' . MAIL_LETTER)}\">{$h($r)}</td></tr>";
                }
                $html .= $row("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\">$cells</table>", '16px 28px 0');
                $text[] = implode("\n", array_map(fn ($r) => "{$r[0]}: {$r[1]}", $a));
                break;
            case 'acht':
                $cells = '';
                foreach (array_keys(MAIL_STEMMEN) as $n => $id) {
                    $cells .= ($n === 4 ? '</tr><tr>' : '') . "<td width=\"25%\" valign=\"top\" style=\"padding:0 4px 14px\"><a href=\"{$h($a($id))}\" style=\"text-decoration:none;color:" . MAIL_IVOOR . "\"><img src=\"{$img}k-$id.jpg\" width=\"128\" alt=\"\" style=\"display:block;width:100%;height:auto;border:0;border-radius:8px\"><span style=\"display:block;padding-top:7px;font:400 15px/1.3 " . MAIL_LETTER . ';color:' . MAIL_IVOOR . '">' . ucfirst($id) . '</span></a></td>';
                }
                $html .= $row("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr>$cells</tr></table>", '18px 24px 0');
                $text[] = implode(', ', array_map('ucfirst', array_keys(MAIL_STEMMEN))) . '.';
                break;
            case 'lijn':
                $html .= $line;
                break;
            default:
                throw new LogicException("onbekend mailblok $kind");
        }
    }
    $who = in_array('acht', array_column($blocks, 0), true) ? 'Alle acht zijn verzonnen AI-personages.' : ucfirst($writer) . ' is een verzonnen AI-personage.';
    $foot = "$who Alleen voor 18 jaar en ouder.";
    $extra = $footer ? "<br>{$h($footer[0])} {$link($footer[1], $footer[2])}." : '';
    $html .= $line . $row('<img src="' . $img . 'logo.png" width="174" height="32" alt="LoveAndSex" style="display:block;border:0;font:500 18px/32px ' . MAIL_KOPLETTER . ';color:' . MAIL_IVOOR . '">', '26px 28px 0')
        . $row("<p style=\"{$font($small, MAIL_ZACHT)}\">{$h($foot)}$extra<br>Vragen? {$link('info@loveandsex.nl', 'mailto:info@loveandsex.nl')}</p>", '14px 28px 40px');
    if ($footer) {
        $text[] = "$footer[0] $footer[1]:\n$footer[2]";
    }
    $text[] = "$foot\nVragen? Mail info@loveandsex.nl\nLoveAndSex.nl";
    $face = fn (string $n, string $f, string $s, string $w) => "@font-face{font-family:$n;src:url(" . public_url("mail/fonts/$f") . ") format('woff2');font-style:$s;font-weight:$w}";
    $css = ':root{color-scheme:dark;supported-color-schemes:dark}' . $face('Playfair', 'playfair-display-latin-wght-normal.woff2', 'normal', '400 900') . $face('Playfair', 'pi.woff2', 'italic', '400 900') . $face('DM', 'dm-sans-latin-wght-normal.woff2', 'normal', '100 1000');
    $bg = MAIL_BG;
    $page = <<<HTML
        <!DOCTYPE html>
        <html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>{$h($subject)}</title><style>$css</style></head>
        <body style="margin:0;padding:0;background:$bg" bgcolor="$bg"><div style="display:none;max-height:0;overflow:hidden">{$h($pre)}</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="$bg" style="background:$bg"><tr><td align="center">
        <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;text-align:left">
        $html</table>
        <!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>
        HTML;
    return [$subject, implode("\n\n", $text) . "\n", $page];
}

/* ---------- Accounts ---------- */

/* Wilde iemand iets kopen, dan staat dat als korte code achter de sleutel in de link (purchase() in index.php), en komt die na de klik bij de kassa uit. */
function mail_buys(string $url): bool
{
    return (bool) preg_match('/=\w+\.\w+$/D', $url);
}

/* Zonder de naam van de klant: dit adres is nog niet bevestigd, dus een ander kan het hebben ingevuld. */
function confirm_mail(?array $u, string $url): array
{
    $w = mail_writer($u);
    return make_mail('Je sleutel ligt klaar', 'Nog één tik, dan is hij van jou.', [
        ['foto', "deur-$w.gif", 'Een deur op een kier, met ' . ucfirst($w) . ' erachter', $url],
        ['kop', MAIL_STEMMEN[$w][0]], ['tekst', MAIL_STEMMEN[$w][1]],
        ...(mail_buys($url) ? [['tekst', 'Wat je koos, staat klaar. Na de klik sta je meteen bij de kassa.']] : []), ['knop', 'Doe de deur open', $url], ['naam'],
        ['klein', 'Met de knop bevestig je je e-mailadres. De link werkt 24 uur. Heb jij dit niet aangevraagd? Dan hoef je niets te doen en verdwijnt de aanvraag vanzelf.'],
    ], $w);
}

function welcome_mail(array $u): array
{
    $w = mail_writer($u);
    $name = ucfirst($w);
    $room = fn (string $id) => page_url("kamer.html#$id");
    return make_mail('Hij past', 'Bewaar hem goed.', [
        ['foto', "sleutel-$w.jpg", 'Een gouden sleutel met een label: voor jou'],
        ['kop', ($u['name'] ?? '') === '' ? 'Deze is van jou.' : "{$u['name']}, deze is van jou."], ['tekst', MAIL_STEMMEN[$w][2]], ['tekst', MAIL_STEMMEN[$w][3]],
        ['foto', $w === 'sophie' ? 'foto-sophie.gif' : "foto-$w.jpg", "$name kijkt je aan", $room($w)],
        ['zin', MAIL_STEMMEN[$w][4]], ['knop', "Ga met $name mee", $room($w)],
        ['klein', 'Je eerste avond is gratis. Het is een geschreven verhaal waarin jij kiest wat er gebeurt.'],
        ['lijn'], ['tussenkop', 'Hij past op alle acht deuren'], ['acht', $room],
        ['foto', 'stel.jpg', 'Een smaragdgroene stof met een gouden rits', page_url('voor-stellen.html')],
        ['tussenkop', 'Met z’n tweeën op de bank?'],
        ['link', 'Speel dan Avond voor drie. Jullie pakken allebei je telefoon, een van ons leidt de avond.', 'Kijk hoe het werkt', page_url('voor-stellen.html')],
    ], $w);
}

function known_mail(?array $u, string $url): array
{
    $w = mail_writer($u);
    return make_mail('Je hebt al een sleutel', 'Kijk nog eens goed.', [
        ['foto', "sleutel-$w.jpg", 'Een gouden sleutel met een label: voor jou'],
        ['kop', 'Je hebt al een sleutel. Van mij, nog wel.'],
        ['tekst', 'Met dit e-mailadres is net geprobeerd een account te maken, maar je hebt er al een. Kom gewoon binnen.'], ['knop', 'Inloggen', $url], ['naam'],
        ['klein', 'Wachtwoord vergeten? Dat kun je daar opnieuw instellen. Was jij dit niet? Dan hoef je niets te doen.'],
    ], $w);
}

function reset_mail(array $u, string $url): array
{
    $w = mail_writer($u);
    return make_mail('Een nieuwe sleutel', 'Kwijt? Kan gebeuren.', [
        ['foto', "sleutel-$w.jpg", 'Een gouden sleutel met een label: voor jou'],
        ['kop', 'Sleutel kwijt? Ik laat een nieuwe maken.'],
        ['tekst', 'Kies een nieuw wachtwoord, dan kun je er meteen weer in. Ik loop niet weg.'], ['knop', 'Kies een nieuw wachtwoord', $url], ['naam'],
        ['klein', 'De link werkt een uur. Heb jij dit niet aangevraagd? Dan verandert er niets.'],
    ], $w);
}

function login_mail(array $u, string $url): array
{
    $w = mail_writer($u);
    return make_mail('Je sleutel voor vanavond', 'Hij werkt een half uur.', [
        ['foto', "foto-$w.jpg", ucfirst($w) . ' kijkt je aan', $url],
        ['kop', MAIL_STEMMEN[$w][5]], ['tekst', 'Vanavond heb je geen wachtwoord nodig. Deze sleutel is genoeg.' . (mail_buys($url) ? ' Wat je koos, staat klaar: na de klik sta je meteen bij de kassa.' : '')], ['knop', 'Kom binnen', $url], ['naam'],
        ['klein', 'De link werkt een half uur en maar één keer. Heb jij dit niet aangevraagd? Dan hoef je niets te doen. Stuur de link niet door: wie hem heeft, kan in je account.'],
    ], $w);
}

/* ---------- De kassa ---------- */
function order_mail(array $u, array $order): array
{
    $w = mail_writer($u);
    $evening = $order['wat'] === 'avond';
    $euro = '€ ' . number_format($order['cents'] / 100, 2, ',', '.');
    $blocks = [['foto', "foto-$w.jpg", ucfirst($w) . ' kijkt je aan'], ['kop', $evening ? 'Jullie avond staat klaar.' : 'Je vonken zijn binnen.']];
    if ($order['test']) {
        $blocks[] = ['let', 'DIT WAS EEN TEST. Er is geen echt geld afgeschreven.'];
    }
    $blocks[] = ['tekst', $evening ? 'Hij staat in je account, en jullie kunnen hem zo vaak spelen als je wilt. Dim het licht vast.' : 'Ze staan op je account. Aan jou wie je ermee wakker houdt.'];
    $blocks[] = ['regels', [
        ['Je kocht', $evening ? 'Avond voor drie' : "{$order['credits']} vonken"],
        ['Bedrag', $euro . ($order['monthly'] ? ' per maand' : '')],
        ['Bestelnummer', (string) $order['nr']],
    ]];
    $blocks[] = ['knop', $evening ? 'Begin jullie avond' : 'Naar mijn vonken', page_url($evening ? 'samen.html' : 'dashboard.html#vonken')];
    if ($order['monthly']) {
        $blocks[] = ['link', 'Elke maand krijg je nieuwe vonken, tot je opzegt. Opzeggen doe je in je account, bij Vonken.', 'Opzeggen of bekijken', page_url('dashboard.html#vonken')];
    }
    $blocks[] = ['klein', 'Je vroeg ons om ' . ($evening ? 'de avond meteen klaar te zetten en weet dat je hem' : 'de vonken meteen klaar te zetten en weet dat je ze') . ' daarna niet meer kunt teruggeven.'];
    return make_mail('Je bestelling', 'Alles staat klaar.', $blocks, $w);
}

/* ---------- De lijst voor de opening: tot de opening alleen Sophie ---------- */
function list_mail(bool $known, string $confirm, string $leave): array
{
    $away = ['Toch liever niet?', 'Haal me van de lijst', $leave];
    if ($known) {
        return make_mail('Je staat er al op', 'Je hoeft niets te doen.', [
            ['foto', 'rits.gif', 'Sophie, half verscholen achter rode stof met een gouden rits'],
            ['kop', 'Zo ongeduldig? Leuk.'], ['tekst', 'Je hebt dit adres nog een keer ingevuld, maar je stond al op de lijst. Je hoeft niets te doen. Je krijgt één mail als we opengaan.'], ['naam'],
        ], 'sophie', $away);
    }
    return make_mail('Nog één tik', 'Dan is het geregeld.', [
        ['foto', 'rits.gif', 'Sophie, half verscholen achter rode stof met een gouden rits', $confirm],
        ['kop', 'Zeg jij ja, dan doe ik open.'],
        ['tekst', 'Ik heb je adres gekregen, maar ik wil zeker weten dat jij het bent. Bevestig het even, dan mail ik je één keer: op de dag dat we opengaan.'],
        ['knop', 'Ja, mail me als jullie opengaan', $confirm], ['naam'],
        ['klein', 'De link werkt zeven dagen. Bevestig je niet, dan wissen we je adres. Heb jij dit niet ingevuld? Dan hoef je niets te doen.'],
    ], 'sophie', $away);
}

/* De mail voor de openingsdag. WORDT NOG NERGENS VERSTUURD: dat mag pas als Robert-Jan de datum geeft, één keer en alleen aan bevestigde adressen (README, "Mails"). */
function opening_mail(string $leave): array
{
    $home = public_url();
    return make_mail('Het is zover', 'Je weet wel.', [
        ['foto', 'rits-acht.gif', 'Een gouden rits gaat open, met acht mensen erachter', $home],
        ['kop', 'De rits is los. Helemaal.'],
        ['tekst', 'Ik had je één mail beloofd, op de dag dat we opengaan. Dit is hem. Vandaag is die dag.'],
        ['tekst', 'Ik moet je wel iets opbiechten: ik ben niet alleen. Achter elke deur wacht iemand anders, en ze weten allemaal dat je komt.'],
        ['knop', 'Kom binnen', $home], ['klein', 'Je eerste avond is gratis. Het is een geschreven verhaal waarin jij kiest wat er gebeurt.'],
        ['lijn'], ['tussenkop', 'Bij wie klop jij aan?'], ['acht', fn (string $id) => $home],
        ['zin', 'Begin gerust bij een ander. Je komt toch wel bij mij terug.'], ['naam'],
        ['klein', 'Je krijgt deze mail omdat je je hebt ingeschreven voor de opening. Hierna krijg je via deze lijst niets meer van ons.'],
    ], 'sophie', ['Toch van de lijst af?', 'Haal me eraf', $leave]);
}
