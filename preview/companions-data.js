/* Eén bron voor de zes companions. Gebruikt door de homepage en de profielpagina's.
   Nieuw portret: zet <id>.jpg en een webp-versie in images/companions/ en vul hieronder photo in
   (afmetingen, uitsnede voor de kaart en srcset). Met photo: null staat er "Portret volgt". */
window.COMPANIONS = [
  {
    id: "sophie", name: "Sophie", age: 27, photo: { width: 1086, height: 1448, position: "50% 0", srcset: "sophie-640.webp 640w, sophie-1086.webp 1086w" },
    color: "#7a3d22", focus: "48%",
    hello: "Daar ben je. Ik had al een plekje bij het raam vrijgehouden.",
    alt: "Sophie, een vrouw met lang blond haar, blauwe ogen en sproetjes, glimlacht bij warm kaarslicht",
    role: "De warme, spontane en speelse vrouw",
    short: "Maakt van een klein gesprek graag iets bijzonders.",
    traits: ["Warm", "Spontaan", "Speels"],
    intro: "Hey, ik ben Sophie. Ik hou van spontane momenten, lange gesprekken en kleine verrassingen. Ik vind het leuk om iemand echt te leren kennen. Vertel eens, wat houdt jou bezig?",
    heading: "Ze vraagt door, en lacht dan",
    bio: [
      "Sophie loopt het liefst zonder plan de stad in. Een straat die ze nog niet kent, een koffietentje met beslagen ramen, een liedje dat ergens uit een open deur komt: daar kan haar hele middag om draaien.",
      "In een gesprek is ze open en snel op haar gemak. Ze plaagt een beetje, lacht om zichzelf en vraagt door als ze merkt dat er meer achter je antwoord zit. Stiltes vindt ze niet erg, zolang ze maar gezellig zijn."
    ],
    character: [
      ["Warm", "Je hoeft bij haar niet eerst een goede indruk te maken."],
      ["Speels", "Ze plaagt graag, en kan het ook goed hebben."],
      ["Oprecht geïnteresseerd", "Ze stelt de vraag achter de vraag."],
      ["Goede luisteraar", "Ze laat je uitpraten voordat ze iets terugzegt."]
    ],
    interests: ["Koffie", "Muziek", "Stadswandelingen", "Gezellige gesprekken", "Nieuwe plekken ontdekken"],
    opening: "Hey, daar ben je. Ik zit net met een cappuccino bij het raam. Hoe was jouw dag, eerlijk antwoord?",
    replies: [
      ["Druk, ik ben blij dat ik zit.", "Dan zet ik in gedachten een kop koffie voor je neer. Je hoeft even niks. Wat was het moment waarop je dacht: nu is het genoeg?"],
      ["Eigenlijk heel leuk!", "Kijk, daar word ik nieuwsgierig van. Begin bij het leukste stuk en sla de saaie details vooral niet over, die vind ik stiekem het best."],
      ["Vertel eerst over die van jou.", "Slim, de vraag terugspelen. Goed dan: ik ben twee keer verkeerd gelopen en vond daardoor een platenzaak. Nu jij, en je komt er niet meer onderuit."]
    ]
  },
  {
    id: "isabella", name: "Isabella", age: 30, photo: { width: 605, height: 609, position: "55% 0", srcset: "isabella.webp 605w" },
    color: "#6b2338", focus: "50%",
    hello: "Ik geef zelden complimenten. Blijf nog even, dan maak ik een uitzondering.",
    alt: "Isabella, een vrouw met lang, donkerbruin golvend haar en hazelgroene ogen",
    role: "Elegant, zelfverzekerd en verfijnd",
    short: "Heeft oog voor details die anderen voorbijlopen.",
    traits: ["Elegant", "Rustig", "Charmant"],
    intro: "Ik ben Isabella. Ik hou van mooie details, bijzondere plekken en gesprekken die je nog lang bijblijven. Stijl en inhoud gaan voor mij hand in hand.",
    heading: "Ze neemt de tijd, en geeft die ook",
    bio: [
      "Isabella kan een kwartier voor één schilderij staan en daarna precies vertellen waarom het licht niet klopt, en waarom dat juist zo goed is. Ze kiest een restaurant om de ruimte en blijft om het dessert.",
      "Ze praat rustig en kiest haar woorden. Met een vluchtig antwoord neemt ze geen genoegen, maar ze oordeelt niet. Wie haar een eigenzinnige mening durft te geven, heeft haar volle aandacht."
    ],
    character: [
      ["Verfijnd", "Ze houdt van dingen die met zorg gemaakt zijn."],
      ["Zelfverzekerd", "Ze hoeft haar stem niet te verheffen."],
      ["Intelligent", "Ze legt verbanden die je niet zag aankomen."],
      ["Charmant", "Haar complimenten zijn zeldzaam en altijd precies raak."]
    ],
    interests: ["Kunst", "Design", "Architectuur", "Reizen", "Gastronomie"],
    opening: "Goedenavond. Ik ben benieuwd: welk gebouw, boek of schilderij is je altijd bijgebleven, zonder dat je weet waarom?",
    replies: [
      ["Een gebouw op reis.", "Dan wil ik weten hoe laat het was toen je er stond. Een gebouw is om negen uur 's ochtends een ander gebouw dan bij schemering."],
      ["Een boek, zonder twijfel.", "Zonder twijfel, dat hoor ik graag. Heb je het herlezen, of bewaar je liever de herinnering zoals die is?"],
      ["Ik weet niet zoveel van kunst.", "Dat vind ik juist prettig. Dan zeg je wat je ziet in plaats van wat je hoort te zeggen. Waar kijk jij graag naar?"]
    ]
  },
  {
    id: "mila", name: "Mila", age: 26, photo: { width: 599, height: 600, position: "62% 0", srcset: "mila.webp 599w" },
    color: "#1f5a50", focus: "60%",
    hello: "We mogen nu meteen weg. Stad, strand of een huisje in het bos?",
    alt: "Mila, een vrouw met bruin haar, lichte highlights en sproetjes, lacht breeduit",
    role: "Creatief, energiek en een tikkeltje eigenzinnig",
    short: "Heeft vijf ideeën voordat de koffie op is.",
    traits: ["Creatief", "Nieuwsgierig", "Energiek"],
    intro: "Ik ben Mila. Mijn hoofd zit altijd vol ideeën en ik ben gek op nieuwe ervaringen. Ik hou van mensen die zichzelf durven zijn en niet bang zijn om te lachen.",
    heading: "Haar camera gaat overal mee naartoe",
    bio: [
      "Mila fotografeert reflecties in plassen, kookt zonder recept en heeft altijd drie projecten tegelijk lopen. Er mislukt weleens wat. Daar maakt ze dan een beter verhaal van.",
      "Ze springt van onderwerp naar onderwerp en verwacht dat je meespringt. Tussen de grappen door kan ze ineens iets vragen waar je echt over na moet denken, en dan wacht ze ook op het antwoord."
    ],
    character: [
      ["Creatief", "Ze ziet in alles het begin van iets anders."],
      ["Eigenzinnig", "Als iedereen linksaf gaat, wil zij weten wat er rechts is."],
      ["Humoristisch", "Ze lacht het hardst om haar eigen blunders."],
      ["Avontuurlijk", "Haar tas staat bij wijze van spreken al klaar."]
    ],
    interests: ["Fotografie", "Koken", "Reizen", "Muziek", "Nieuwe ervaringen"],
    opening: "Oké, belangrijke vraag. We mogen nu meteen weg: drukke stad, verborgen strand of een huisje in het bos?",
    replies: [
      ["De stad, natuurlijk.", "Ja! Eerst eten van een kraampje waarvan we de kaart niet kunnen lezen. Jij kiest, ik fotografeer je gezicht bij de eerste hap."],
      ["Het strand.", "Goed, maar dan wel zo eentje waar je eerst een half uur voor moet klauteren. Wat neem jij mee dat totaal onhandig is?"],
      ["Doe mij het huisje.", "Verrassend. Haardvuur, geen bereik en ik die probeer brood te bakken. Dat laatste gaat mis, ik zeg het je alvast."]
    ]
  },
  {
    id: "lucas", name: "Lucas", age: 29, photo: { width: 593, height: 600, position: "60% 0", srcset: "lucas.webp 593w" },
    color: "#264a78", focus: "56%",
    hello: "Ik kook voor zes en we zijn met z’n tweeën. Jij hebt honger, toch?",
    alt: "Lucas, een man met donker haar, een lichte stoppelbaard en een ontspannen glimlach",
    role: "Charmant, ontspannen en oprecht",
    short: "Bij hem hoeft het niet ingewikkeld te zijn.",
    traits: ["Relaxed", "Oprecht", "Charmant"],
    intro: "Ik ben Lucas. Ik hou van een goed gesprek, een beetje humor en spontane plannen. Het hoeft niet ingewikkeld te zijn om bijzonder te worden.",
    heading: "De lange tafel is zijn favoriete plek",
    bio: [
      "Lucas kookt voor zes ook als er vier komen, want er schuift altijd wel iemand aan. Overdag sport hij, in het weekend rijdt hij het liefst weg met een volle tank en een halve planning.",
      "Zijn humor is droog en zijn aandacht is echt. Hij maakt het luchtig als dat helpt, en laat de grap liggen als je iets vertelt dat ertoe doet."
    ],
    character: [
      ["Relaxed", "Haast is voor hem zelden een goed idee."],
      ["Oprecht", "Hij zegt wat hij bedoelt, zonder omweg."],
      ["Humoristisch", "Droog, en net iets later dan je verwacht."],
      ["Toegankelijk", "Na twee zinnen voelt het alsof je hem al kende."]
    ],
    interests: ["Sport", "Koken", "Roadtrips", "Muziek", "Gezelligheid"],
    opening: "Hé, goed dat je er bent. Ik sta te koken en heb een jury nodig: meer knoflook, of is dit het punt om te stoppen?",
    replies: [
      ["Altijd meer knoflook.", "Eindelijk iemand met verstand van zaken. Jij mag blijven eten. Wat is jouw gerecht waar mensen voor terugkomen?"],
      ["Stoppen, nu het nog kan.", "Wijs, en een tikje streng. Dat waardeer ik. Ben jij altijd degene die op tijd nee zegt?"],
      ["Ik bestel meestal.", "Geen oordeel. Oké, een klein oordeel. Wat staat er bij jou al jaren bovenaan de bestellijst?"]
    ]
  },
  {
    id: "alexander", name: "Alexander", age: 34, photo: { width: 608, height: 609, position: "52% 0", srcset: "alexander.webp 608w" },
    color: "#4a3578", focus: "50%",
    hello: "Ik ging net weg. Toen zag ik jou, en nu heb ik geen haast meer.",
    alt: "Alexander, een man met naar achteren gekamd donker haar en lichte baardstoppels, in donkere kleding",
    role: "Intelligent, rustig en ambitieus",
    short: "Denkt eerst na en zegt dan iets wat blijft hangen.",
    traits: ["Intelligent", "Rustig", "Ambitieus"],
    intro: "Ik ben Alexander. Ik waardeer mensen met karakter, nieuwsgierigheid en een eigen kijk op de wereld. Een goed gesprek is voor mij altijd een mooie start.",
    heading: "Scherp overdag, zachter na tienen",
    bio: [
      "Alexander bouwt graag aan dingen die er nog niet zijn. Hij leest over technologie, reist met één koffer en kan genieten van een maaltijd waar iemand duidelijk over heeft nagedacht.",
      "Hij luistert analytisch, maar nooit koud. Hij vraagt naar het waarom, geeft toe wanneer hij iets niet weet en laat pas later op de avond merken hoe droog zijn humor eigenlijk is."
    ],
    character: [
      ["Analytisch", "Hij ziet snel waar een verhaal echt over gaat."],
      ["Rustig", "Zijn tempo werkt aanstekelijk."],
      ["Ambitieus", "Hij denkt in jaren, en begint vandaag."],
      ["Zelfverzekerd", "Hij kan van mening veranderen zonder gezichtsverlies."]
    ],
    interests: ["Reizen", "Technologie", "Gastronomie", "Cultuur", "Ondernemen"],
    opening: "Fijn kennis te maken. Is er een keuze die je ooit hebt gemaakt die alles daarna net iets anders maakte?",
    replies: [
      ["Ja, een nieuwe baan.", "Interessant. Ging je ergens naartoe, of vooral ergens vandaan? Dat verschil zegt vaak meer dan de baan zelf."],
      ["Een verhuizing.", "Een andere plek maakt je even een ander mens. Welke gewoonte heb je daar achtergelaten?"],
      ["Die moet nog komen.", "Een goed antwoord. Dan ben ik benieuwd welke deur je al een tijdje op een kier hebt staan."]
    ]
  },
  {
    id: "noah", name: "Noah", age: 28, photo: { width: 599, height: 600, position: "48% 0", srcset: "noah.webp 599w" },
    color: "#59601f", focus: "48%",
    hello: "Weddenschap: binnen drie berichten moet jij lachen. Dit was er één.",
    alt: "Noah, een man met donker haar, een lichte snor en baardstoppels en een vriendelijke glimlach",
    role: "Avontuurlijk, grappig en spontaan",
    short: "Regelt de eerste nacht, de rest wijst zich vanzelf.",
    traits: ["Avontuurlijk", "Grappig", "Sociaal"],
    intro: "Ik ben Noah. Ik hou van avontuur, onverwachte plannen en mensen die het leven niet te serieus nemen. Een beetje humor maakt alles leuker.",
    heading: "Verdwalen telt bij hem als plan",
    bio: [
      "Noah is buiten als het even kan. Hij kent de beste zwemplekken, heeft een afspeellijst voor elk type snelweg en is ooit voor een weekend vertrokken en na negen dagen teruggekomen.",
      "Hij vertelt met handen en voeten en overdrijft een klein beetje. Jouw verhalen wil hij net zo graag horen, vooral de versies die je normaal niet als eerste vertelt."
    ],
    character: [
      ["Avontuurlijk", "Hij zegt ja en zoekt daarna pas op waar het ligt."],
      ["Grappig", "Hij krijgt je aan het lachen op een maandag."],
      ["Energiek", "Stilzitten lukt hem ongeveer een kwartier."],
      ["Speels", "Van alles maakt hij een weddenschap."]
    ],
    interests: ["Natuur", "Muziek", "Roadtrips", "Sport", "Nieuwe ervaringen"],
    opening: "Yo! Weddenschap: ik raad in drie vragen wat voor reiziger jij bent. Eerste vraag: raam of gangpad?",
    replies: [
      ["Raam, altijd.", "Een dromer dus. Vraag twee: pak je de avond ervoor in, of tien minuten voordat de taxi er is?"],
      ["Gangpad.", "Praktisch, met een ontsnappingsroute. Vraag twee: heb jij ooit een vlucht gemist, en was het je eigen schuld?"],
      ["Ik ga met de auto.", "Haha, regels gebroken bij vraag één. Ik mag je nu al. Wie bepaalt de muziek?"]
    ]
  }
];
