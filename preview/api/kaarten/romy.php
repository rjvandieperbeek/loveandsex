<?php
/* De kaarten van "Avond voor drie" met Romy. Alles is vooraf geschreven, er komt geen AI aan te pas.

   De eigenaar maakt eigen kaarten op kaarten.html; die staan in de database, niet hier (zie ../kaartenbeheer.php).
   Een vaste kaart erbij? Zet een regel onder de andere, met een eigen code vooraan (p.., w.., d.., r.. of een woord bij de standjes).
   Verander nooit de code van een bestaande kaart: de browser van een stel onthoudt daarmee wat al is langsgekomen.
   {ander} wordt de naam van de partner. Schrijf niets waaruit blijkt of iemand een man of een vrouw is, behalve met die naam.
   De server deelt de kaarten uit, dus wie niet heeft betaald kan ze ook niet lezen. */
declare(strict_types=1);

return [
    'naam' => 'Romy',

    /* Ronde 1, plagen (gratis). Twee stapels: wie begint krijgt een kaart uit 'eerste', de partner een uit 'tweede'. */
    'plagen' => [
        'eerste' => [
            'pa1' => 'Kijk {ander} recht aan tot die als eerste lacht. Zeg niet waarom.',
            'pa2' => 'Raak drie keer zogenaamd per ongeluk de hand van {ander} aan.',
            'pa3' => 'Neem een slok en kijk heel onschuldig.',
        ],
        'tweede' => [
            'pb1' => '{ander} gaat zo iets proberen. Vertrek geen spier, wat er ook gebeurt.',
            'pb2' => 'Geef {ander} een compliment dat je nog nooit hebt gegeven.',
            'pb3' => 'Neem een slok en kijk alsof je iets weet.',
        ],
    ],

    /* Ronde 2, de waarheid. De vraag komt op de telefoon van de partner, die hem hardop stelt. */
    'waarheid' => [
        'w1' => 'Wat wil je vaker, maar vraag je nooit?',
        'w2' => 'Waar moet ik je aanraken als ik wil dat je alles vergeet?',
        'w3' => 'Wat is het spannendste dat je ooit over mij hebt gedroomd?',
        'w4' => 'Welke plek in huis hebben wij nog niet gehad?',
        'w5' => 'Wanneer had je me het liefst ter plekke meegenomen?',
        'w6' => 'Wat vond je vandaag het aantrekkelijkst aan mij?',
        'w7' => 'Maak deze zin af: vanavond hoop ik stiekem dat…',
        'w8' => 'Wat viel je als eerste op toen je mij leerde kennen?',
        'w9' => 'Welke kleine aanraking van mij vind je altijd bijzonder?',
        'w10' => 'Waar zou je met mij het liefst een nacht doorbrengen? En hoe ziet die avond eruit?',
        'w11' => 'Welke gedachte over ons heb je nog nooit hardop gezegd?',
        'w12' => 'Wat zie je mij het liefst dragen? En waarom juist dat?',
        'w13' => 'Welk klein gebaar van mij vind je stiekem heel aantrekkelijk?',
        'w14' => 'Noem drie verrassingen voor vanavond. Welke maak je waar?',
        'w15' => 'Welke blik van mij vergeet je nooit?',
        'w16' => 'Wat mis je het meest als we elkaar een dag niet zien?',
        'w17' => 'Wat zou je nog eens samen met mij willen ontdekken?',
        'w18' => 'Welke herinnering aan ons samen wil je nooit vergeten?',
        'w19' => 'Welke titel zou jij ons liefdesverhaal geven?',
        'w20' => 'Verzin een naam voor onze volgende date, met één onverwachte regel.',
    ],

    /* Ronde 2, doen: [wie de opdracht doet, wie hem ondergaat]. */
    'doen' => [
        'd1' => ['Kies één plek tussen de hals en navel van {ander}. Zoen die een minuut lang. Alleen die.', 'Leun achterover en blijf stil. Beweeg je toch, dan gaat er iets uit.'],
        'd2' => ['Blinddoek {ander}. Raak drie plekken aan en laat raden waarmee.', 'Je krijgt een blinddoek om. Raad drie keer. Fout raden is ook leuk.'],
        'd3' => ['Trek {ander} één ding uit. Je handen doen niet mee.', 'Help niet mee. Lachen mag wel.'],
        'd4' => ['Masseer {ander} drie minuten. Sla één plek heel opvallend over.', 'Ga op je buik liggen. Zeg hardop welke plek is overgeslagen.'],
    ],

    /* Ronde 3, op het randje: [de ene helft, de andere helft, wat Romy zegt]. */
    'rand' => [
        'r1' => ['Eén kledingstuk van {ander} gaat uit. Je doet er de hele kaars over.', 'Zeg alleen ‘warmer’ of ‘kouder’. Voor de rest hou je je mond.', 'Haast is vals spelen. En dat mag alleen ik.'],
        'r2' => ['Ga met je mond van oor tot heup, zo dichtbij als kan. Raak niets aan tot de kaars op is.', 'Ga liggen, met zo min mogelijk aan. Vragen mag. Smeken ook.', 'Wie als eerste toegeeft, wint eigenlijk.'],
        'r3' => ['Geef je hand uit handen. {ander} bepaalt waar die heen gaat.', 'Pak de hand van {ander}. Leg die waar jij wilt, zo lang als jij wilt.', 'Niet praten. Je hand zegt genoeg.'],
    ],

    /* Ronde 4, de standjeskaarten. Het beeld bij een plek staat in plek.js, met dezelfde naam als de code: alleen het voorwerp, nooit mensen.
       a en b zijn de twee helften, regel is wat Romy zegt, hoe is de rustige uitleg.
       Een tweede kaart voor dezelfde plek krijgt dezelfde naam, een eigen code en met 'teken' de naam van het beeld. In het spel is dat samen één tegel. */
    'plekken' => [
        'stoel' => [
            'naam' => 'De stoel',
            'a' => 'Ga zitten. Handen op de leuning achter je, en daar blijven ze.',
            'b' => 'Ga op schoot zitten, met je gezicht naar {ander}. Jij bepaalt het tempo.',
            'regel' => 'Wie het eerst iets zegt, begint opnieuw.',
            'hoe' => 'Neem een stevige stoel zonder armleuningen. Wie bovenop zit, houdt beide voeten op de grond. Kom je er net niet bij, leg dan een dik kussen onder je voeten. Beweeg klein en langzaam, vanuit je heupen.',
        ],
        'bed' => [
            'naam' => 'De rand van het bed',
            'a' => 'Ga op je rug liggen, met je heupen precies op de rand. Je voeten mogen op de schouders van {ander}.',
            'b' => 'Ga voor het bed staan of knielen. Jij houdt vast. Begin pas als {ander} het vraagt.',
            'regel' => 'Netjes vragen telt dubbel.',
            'hoe' => 'Is het bed laag, dan kniel je op een kussen. Is het hoog, dan blijf je staan. Een kussen onder de heupen maakt de hoek fijner. Trekt het in de benen, buig dan de knieën en zet de voeten op de rand.',
        ],
        'spiegel' => [
            'naam' => 'De spiegel',
            'a' => 'Ga voor de spiegel staan, je handen plat op de muur ernaast. Kijk niet weg.',
            'b' => 'Kom achter {ander} staan, zo dicht dat er niets meer tussen past. Kijk alleen in de spiegel.',
            'regel' => 'Wie wegkijkt, moet zeggen wat er te zien was.',
            'hoe' => 'Wie vooraan staat, buigt iets naar voren en houdt de knieën los. Verschillen jullie in lengte, dan zet de langste de voeten wijder uit elkaar. Steun op de muur, nooit op de spiegel zelf.',
        ],
        'trap' => [
            'naam' => 'De trap',
            'a' => 'Ga op de derde tree zitten en leun achterover op je ellebogen.',
            'b' => 'Kniel twee treden lager. Nu zijn jullie precies even hoog. Dat komt goed uit.',
            'regel' => 'De buren hoeven niet alles te weten.',
            'hoe' => 'Leg een opgevouwen deken op de tree en onder je knieën. Blijf laag op de trap en hou altijd één hand aan de leuning. Voelt de rand vervelend in je rug, schuif dan een tree omlaag.',
        ],
        'haard' => [
            'naam' => 'Het kleed',
            'a' => 'Ga met gekruiste benen op het kleed zitten. Armen open.',
            'b' => 'Kom op schoot zitten, je benen om {ander} heen. Voorhoofd tegen voorhoofd.',
            'regel' => 'Eerst tien tellen gelijk ademen. Dan pas bewegen.',
            'hoe' => 'Jullie bewegen samen heen en weer, niet op en neer. Gaan gekruiste benen niet lekker, strek ze dan uit. Een kussen onder wie onder zit, scheelt veel. Dit is de langzaamste kaart die ik heb.',
        ],
        'kussen' => [
            'naam' => 'Het lage lampje',
            'a' => 'Ga op je zij liggen en doe je ogen dicht.',
            'b' => 'Kom achter {ander} liggen, van top tot teen. Je hand gaat alleen waar {ander} hem neerlegt.',
            'regel' => 'Het licht blijft aan.',
            'hoe' => 'Schuif de knieën in elkaar, zoals lepeltjes. Wie voor ligt, trekt het bovenste been een beetje op. Dat maakt het makkelijker. Heerlijk als je moe bent en toch geen zin hebt om te slapen.',
        ],
        'bank' => [
            'naam' => 'De bank',
            'a' => 'Ga rechtop zitten, met je handen op je knieën. Niet opstaan en niet praten.',
            'b' => 'Kom naast {ander} zitten en bepaal zelf hoe dichtbij. Jij beslist hoe lang het wachten duurt.',
            'regel' => 'Ik geniet nu al van jullie geduld. Of van het gebrek daaraan.',
            'hoe' => 'Gebruik een stevige bank met voldoende zitruimte. Leg eventueel een kussen in de rug en zorg dat beide voeten comfortabel op de vloer staan.',
        ],
        'bank2' => [
            'naam' => 'De bank',
            'teken' => 'bank',
            'a' => 'Leun ontspannen achterover, met je handen naast je. Je beweegt pas als {ander} het zegt.',
            'b' => 'Ga voor {ander} staan en kijk rustig. Jij bepaalt wanneer je dichterbij komt, en wanneer je weer afstand neemt.',
            'regel' => 'Wat heerlijk om te zien wie hier de controle heeft.',
            'hoe' => 'Zorg voor voldoende steun in de rug. Gebruik een stevig zitkussen als dat nodig is en houd voldoende ruimte voor de bank vrij.',
        ],
        'tafel' => [
            'naam' => 'De eettafel',
            'a' => 'Ga op een stevige stoel zitten, met je handen op tafel. Niet praten en niet wegkijken.',
            'b' => 'Ga tegenover {ander} staan. Bepaal zelf hoe lang je blijft kijken voordat je dichterbij komt.',
            'regel' => 'Ik zou bijna zeggen: blijf nog even aan tafel.',
            'hoe' => 'Gebruik een stevige stoel op een vlakke vloer. Houd voldoende afstand tot de tafelrand en zorg dat er geen hete of scherpe spullen op tafel liggen.',
        ],
        'tafel2' => [
            'naam' => 'De eettafel',
            'teken' => 'tafel',
            'a' => 'Blijf rechtop zitten, met je handen op je bovenbenen. Niet opstaan en niet naar voren leunen.',
            'b' => 'Ga naast {ander} staan. Jij bepaalt wanneer je een stap dichterbij zet en wanneer het spel verdergaat.',
            'regel' => 'Ik zie dat wachten soms best een uitdaging is.',
            'hoe' => 'Gebruik een stabiele stoel met goede rugsteun. Houd beide voeten op de vloer en zorg dat er naast de tafel genoeg ruimte is om comfortabel te staan.',
        ],
        'douche' => [
            'naam' => 'De douche',
            'a' => 'Ga in de droge douche staan, met je handen langs je lichaam. Niet bewegen en niet praten.',
            'b' => 'Kom rustig naast {ander} staan. Jij kiest wanneer je dichterbij komt en wanneer het wachten voorbij is.',
            'regel' => 'Ik hoop dat jullie geduld een beetje waterdicht is.',
            'hoe' => 'Gebruik een antislipmat en zorg dat de vloer niet glad is. Houd voldoende ruimte om te bewegen en vermijd onnodige hoogteverschillen.',
        ],
        'douche2' => [
            'naam' => 'De douche',
            'teken' => 'douche',
            'a' => 'Ga op een stevige douchekruk zitten en kijk niet weg. Wil je {ander} dichterbij? Dan moet je het vragen.',
            'b' => 'Ga voor {ander} staan. Kom pas dichterbij als je gevraagd wordt. Vanaf dan bepaal jij het tempo.',
            'regel' => 'Ik ben benieuwd wie hier het langst rustig blijft.',
            'hoe' => 'Gebruik een waterbestendige douchekruk met antislipvoeten. Zet deze volledig vlak neer en controleer of er voldoende ruimte is om veilig te bewegen.',
        ],
        'raam' => [
            'naam' => 'Het raam',
            'a' => 'Ga op een stevige stoel zitten, met je handen op je knieën. Niet praten en niet omkijken.',
            'b' => 'Kom voor {ander} staan en bepaal hoe lang je blijft kijken. Jij beslist wanneer je weer een stap achteruit zet.',
            'regel' => 'Ik vind het prachtig hoe spannend stilte kan zijn.',
            'hoe' => 'Zet de stoel op een vlakke vloer en blijf op veilige afstand van het raam. Leun niet op de vensterbank en houd beide voeten stevig op de grond.',
        ],
        'raam2' => [
            'naam' => 'Het raam',
            'teken' => 'raam',
            'a' => 'Blijf rechtop staan, met je handen achter je rug. Niet dichterbij komen en niets zeggen.',
            'b' => 'Ga naast {ander} staan. Jij bepaalt wanneer je dichterbij komt en wanneer het spel stopt.',
            'regel' => 'Oeh, ik zou nu bijna jullie gedachten willen lezen.',
            'hoe' => 'Blijf op een vlakke ondergrond staan en houd afstand van het raam. Zorg dat er voldoende bewegingsruimte is en gebruik geen losse of instabiele verhoging.',
        ],
    ],
];
