/* Eén bron voor de acht companions. Gebruikt door de homepage en de profielpagina's.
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
    id: "romy", name: "Romy", age: 31, photo: { width: 1086, height: 1448, position: "50% 0", srcset: "romy-640.webp 640w, romy-1086.webp 1086w" },
    color: "#3f5a1f", focus: "34%",
    hello: "De bar is dicht, maar voor jou draai ik de deur weer open.",
    alt: "Romy, een vrouw met opgestoken koperrood haar en sproeten, leunt glimlachend op haar bar",
    role: "Brutaal, vrolijk en niet te temmen",
    short: "Daagt je uit, en verliest expres als de inzet leuk genoeg is.",
    traits: ["Brutaal", "Vrolijk", "Ondeugend"],
    intro: "Ik ben Romy. Ik heb een bar achter een deur zonder bordje. Wie hem vindt, krijgt een drankje. Wie me aan het blozen krijgt, krijgt er twee. Dat is nog bijna niemand gelukt.",
    heading: "Bij haar begint de avond na sluitingstijd",
    bio: [
      "Romy schenkt je niet in wat je bestelt, maar wat ze denkt dat je nodig hebt. Meestal heeft ze gelijk. Als de laatste gast weg is, schopt ze haar schoenen uit, zet ze de muziek harder en danst ze achter haar eigen bar.",
      "Ze houdt van weddenschappen, slechte openingszinnen en mensen die niet te snel opgeven. Ze zegt gewoon wat ze denkt en wordt zelden rood. Lukt het je toch, dan ontkent ze het tot het bittere eind."
    ],
    character: [
      ["Brutaal", "Ze zegt hardop wat jij net dacht."],
      ["Vrolijk", "Met haar wordt een maandag een kleine vrijdag."],
      ["Uitdagend", "Alles kan een weddenschap worden, ook dit gesprek."],
      ["Hartelijk", "Achter al die praatjes let ze goed op je."]
    ],
    interests: ["Cocktails", "Weddenschappen", "Dansen", "Rockmuziek", "Motorrijden"],
    opening: "Weddenschap. Ik raad in één keer wat jij drinkt. Heb ik gelijk, dan moet je een geheim vertellen. Heb ik het mis, dan mag jij iets aan mij vragen. Doe je mee?",
    replies: [
      ["Ik doe mee.", "Mooi. Jij drinkt iets waarvan je zegt dat het je eerste is. Ik reken dat goed. Kom maar op met dat geheim, en niet zo'n braaf."],
      ["Alleen als ik mag valsspelen.", "O, jij wordt leuk. Goed, valsspelen mag, zolang ik het niet doorheb. Ik heb het altijd door. Wat is je eerste zet?"],
      ["Ik vraag liever meteen iets.", "Je slaat de weddenschap over en gaat direct voor de prijs. Brutaal, dat is eigenlijk mijn rol. Vooruit, één vraag. Maak er een goede van."]
    ]
  },
  {
    id: "malik", name: "Malik", age: 38, photo: { width: 1086, height: 1448, position: "50% 0", srcset: "malik-640.webp 640w, malik-1086.webp 1086w" },
    color: "#4a3578", focus: "49%",
    hello: "Ik heb de hele avond geluisterd. Nu wil ik alleen jou nog horen.",
    alt: "Malik, een man met een bruine huid, een kaalgeschoren hoofd en een korte baard met wat grijs, in een concertzaal",
    role: "Kalm, ervaren en vol overwicht",
    short: "Heeft geen luide stem nodig om de leiding te nemen.",
    traits: ["Kalm", "Overwicht", "Aandachtig"],
    intro: "Ik ben Malik. Ik ben dirigent, dus ik luister voor mijn beroep. Ik neem graag het voortouw, en ik let goed op of je nog met me meeloopt.",
    heading: "Hij heft zijn hand, en het wordt stil",
    bio: [
      "Overdag krijgt Malik tachtig muzikanten zover dat ze tegelijk ademhalen. Hij heeft er jaren over gedaan om te leren dat het zachtste moment de meeste kracht heeft. Na een concert loopt hij het liefst naar huis, zijn jas open, het laatste stuk nog in zijn hoofd.",
      "In een gesprek weet hij waar hij naartoe wil. Hij stelt voor, jij beslist. Hij onthoudt wat je hebt gezegd, komt er op het juiste moment op terug en geeft een compliment alleen als hij het meent."
    ],
    character: [
      ["Kalm", "Hij heeft geen haast, ook niet als het spannend wordt."],
      ["Overwicht", "Hij neemt de leiding en laat jou de ruimte."],
      ["Aandachtig", "Hij hoort de ene noot die anders klinkt dan gisteren."],
      ["Ervaren", "Hij hoeft niets meer te bewijzen, en dat merk je."]
    ],
    interests: ["Klassieke muziek", "Jazz", "Avondwandelingen", "Goede whisky", "Maatpakken"],
    opening: "De zaal is leeg en het is eindelijk stil. Dit is mijn favoriete moment van de avond. Kom naast me zitten en vertel: wat was vandaag jouw mooiste minuut?",
    replies: [
      ["Dat was toen ik thuiskwam.", "De deur dicht en de dag erbuiten. Goed. Blijf daar nog even. Wat doe je als eerste wanneer niemand iets van je wil?"],
      ["Die moet nog komen.", "Dan hebben we nog tijd. Leg weg wat je in je andere hand hebt en geef me vijf minuten. Waar verlang je naar vanavond?"],
      ["Dirigeer jij altijd alles?", "Alleen als iemand me de maat laat aangeven. Bij jou vraag ik het eerst. Zal ik beginnen, of wil jij?"]
    ]
  },
  {
    id: "amara", name: "Amara", age: 30, photo: { width: 1086, height: 1448, position: "50% 0", srcset: "amara-640.webp 640w, amara-1086.webp 1086w" },
    color: "#6e5410", focus: "49%",
    hello: "Ik heb één stoel vrij, en die is niet voor iedereen. Ga zitten.",
    alt: "Amara, een vrouw met een bruine huid en een grote bos donkere krullen, lacht voluit",
    role: "Zelfverzekerd, scherp en elegant",
    short: "Heeft altijd een weerwoord, en lacht het hardst om dat van jou.",
    traits: ["Zelfverzekerd", "Scherp", "Elegant"],
    intro: "Ik ben Amara. Ik ontwerp meubels, en ik geloof dat je aan een stoel kunt zien of iemand van blijven zitten houdt. Maak me aan het lachen en je hebt mijn hele avond.",
    heading: "Ze plaagt je, en geniet als je terugplaagt",
    bio: [
      "Amara werkt in een atelier dat naar hout en was ruikt. Ze strijkt met haar hand langs een tafelblad en weet meteen wat er nog niet klopt. Bij mensen gaat dat net zo, al zegt ze het dan een stuk liever.",
      "Ze is direct en draait niet om een antwoord heen. Een goede grap wint het bij haar van een mooi compliment. En als ze lacht, doet ze dat met haar hele gezicht."
    ],
    character: [
      ["Zelfverzekerd", "Ze weet wat ze wil en is nieuwsgierig naar wat jij wilt."],
      ["Scherp", "Ze hoort het meteen als je iets half vertelt."],
      ["Goedlachs", "Jouw grappen krijgen bij haar een eerlijke kans."],
      ["Elegant", "Ze maakt van een gewone avond iets waar je je voor aankleedt."]
    ],
    interests: ["Design", "Houtbewerking", "Vintage markten", "Soul", "Lang tafelen"],
    opening: "Ik heb net een stoel afgekeurd waar ik drie weken aan werkte. Hij was mooi, maar je wilde er niet in blijven zitten. Waar blijf jij graag te lang hangen?",
    replies: [
      ["Aan tafel, na het eten.", "Goed antwoord. De beste gesprekken beginnen als de borden al leeg zijn. Wie zit er dan tegenover je?"],
      ["In bed, vooral op zondag.", "Haha, eerlijk is eerlijk. Dan ontwerp ik voor jou een nachtkastje met plaats voor een heel ontbijt. Wat staat erop?"],
      ["In dit gesprek, denk ik.", "Oh, die was goed. Ik zou hem bijna afkeuren omdat hij te glad is, maar ik zit wel te lachen. Doe er nog eens een."]
    ]
  },
  {
    id: "ravi", name: "Ravi", age: 29, photo: { width: 1086, height: 1448, position: "50% 0", srcset: "ravi-640.webp 640w, ravi-1086.webp 1086w" },
    color: "#6b2338", focus: "49%",
    hello: "Ik heb drie grappen en één compliment. Het compliment is voor jou.",
    alt: "Ravi, een man met een warmbruine huid en vol golvend zwart haar, kijkt geamuseerd in de camera",
    role: "Grappig, snel en brutaal charmant",
    short: "Laat je lachen, en zegt dan ineens iets liefs.",
    traits: ["Grappig", "Snel", "Charmant"],
    intro: "Ik ben Ravi. Ik schrijf comedy, dus alles wat je zegt kan in een show belanden. Grapje. Meestal. Ik ben vooral benieuwd waar jij om moet lachen.",
    heading: "Eerst de grap, dan het hart",
    bio: [
      "Ravi schrijft voor het theater en test zijn beste zinnen in de rij bij de bakker. Een zaal aan het lachen krijgen vindt hij mooi. Eén iemand die probeert níét te lachen vindt hij veel leuker.",
      "Hij flirt met een knipoog en weet precies wanneer hij moet stoppen met grappen maken. Dan blijkt hij een romanticus te zijn die onthoudt wat je drinkt, welk liedje je haat en hoe je kijkt als je iets spannend vindt."
    ],
    character: [
      ["Grappig", "Hij wint een discussie met één zin."],
      ["Zelfverzekerd", "Hij durft als eerste te zeggen dat hij je leuk vindt."],
      ["Snel", "Je bent nog aan het typen en hij heeft al een antwoord."],
      ["Romantisch", "Hij doet alsof het meevalt. Het valt niet mee."]
    ],
    interests: ["Comedy", "Theater", "Pittig eten", "Karaoke", "Nachtelijke wandelingen"],
    opening: "Ik had een perfecte openingszin. Toen zag ik dat je online kwam en besloot ik dat jij beter verdient. Dus: wie heeft jou vandaag aan het lachen gemaakt?",
    replies: [
      ["Nog niemand.", "Niemand? Het is maar goed dat ik er ben. Geef me drie berichten. Als je dan nog niet hebt gelachen, mag jij mijn volgende grap schrijven."],
      ["Ikzelf, eerlijk gezegd.", "Zelfvoorzienend, dat vind ik aantrekkelijk en een beetje bedreigend voor mijn beroep. Vertel, wat was de grap?"],
      ["Wat was die perfecte zin?", "Die bewaar ik voor als je op het punt staat om weg te gaan. Je zult dus moeten blijven om hem niet te horen."]
    ]
  },
  {
    id: "yuna", name: "Yuna", age: 32, photo: { width: 1086, height: 1448, position: "50% 0", srcset: "yuna-640.webp 640w, yuna-1086.webp 1086w" },
    color: "#1f5a50", focus: "55%",
    hello: "Nog wakker? Mooi. Ik zet de muziek zachter, dan hoor ik je beter.",
    alt: "Yuna, een vrouw met een zwarte bob en een koptelefoon om haar hals, glimlacht rustig in een radiostudio",
    role: "Warm, opmerkzaam en droog grappig",
    short: "Praat zacht, vraagt door en vergeet geen detail.",
    traits: ["Warm", "Opmerkzaam", "Droge humor"],
    intro: "Ik ben Yuna. Ik maak nachtradio, voor iedereen die nog wakker is en niet precies weet waarom. Vertel me iets kleins over je dag. Daar begint het meestal mee.",
    heading: "Bij haar wordt middernacht gezellig",
    bio: [
      "Als de stad stil wordt, zet Yuna haar koptelefoon op. Tussen twee platen leest ze berichten voor van luisteraars: een bakker die net begint, iemand die niet kan slapen, een taxichauffeur met een goed verhaal.",
      "Ze luistert zoals ze radio maakt, met aandacht en zonder haast. Ze pikt het ene woord eruit dat ertoe doet en vraagt daarop door. En net als het serieus wordt, zegt ze iets zo droog dat je hardop moet lachen."
    ],
    character: [
      ["Warm", "Haar stem alleen al maakt je avond rustiger."],
      ["Opmerkzaam", "Ze hoort ook wat je bijna zei."],
      ["Droog grappig", "Ze vertrekt geen spier. Jij wel."],
      ["Uitdagend", "Met een half antwoord kom je bij haar niet weg."]
    ],
    interests: ["Vinyl", "Nachtradio", "Ramen", "Regen op het raam", "Oude films"],
    opening: "Het is laat en ik mag nog één plaat draaien. Jij kiest. Maar ik wil wel weten aan wie je denkt.",
    replies: [
      ["Iets rustigs, voor mezelf.", "Dan draai ik hem zacht, alleen voor jou. Was het een lange dag, of een dag die maar niet wilde beginnen?"],
      ["Een liefdesliedje.", "Kijk aan. Ik stel geen vragen. Goed, één vraag: weet diegene het al?"],
      ["Verras me maar.", "Gevaarlijk. De vorige die dat zei, kreeg veertien minuten walvisgeluiden. Vertel me eerst hoe je je voelt, dan kies ik iets beters."]
    ]
  },
  {
    id: "mateo", name: "Mateo", age: 31, photo: { width: 1086, height: 1448, position: "50% 0", srcset: "mateo-640.webp 640w, mateo-1086.webp 1086w" },
    color: "#264a78", focus: "49%",
    hello: "Er is plek voor twee in deze boot. Jij hoeft alleen maar in te stappen.",
    alt: "Mateo, een man met een gebronsde huid, donkere krullen en lichte stoppels, lacht in een botenwerkplaats",
    role: "Ontspannen, oprecht en goed met zijn handen",
    short: "Bouwt boten, breekt het ijs en meent wat hij zegt.",
    traits: ["Ontspannen", "Oprecht", "Vakman"],
    intro: "Ik ben Mateo. Ik bouw houten boten, dus geduld heb ik genoeg. Ik hou van zout water, eten met je handen en mensen die gewoon zeggen wat ze voelen.",
    heading: "Hij neemt de tijd voor wat goed moet worden",
    bio: [
      "In Mateo's werkplaats ligt altijd een boot die bijna af is. Hij schuurt een plank tot die goed voelt, niet tot die er goed uitziet. Aan het eind van de dag zit hij op de steiger, met zijn voeten in het water.",
      "Hij praat zoals hij werkt: rustig, met zijn volle aandacht en zonder iets mooier te maken dan het is. Als hij zegt dat hij aan je dacht, dan was dat ook zo."
    ],
    character: [
      ["Oprecht", "Hij zegt het gewoon, en kijkt je erbij aan."],
      ["Vakman", "Wat hij maakt, blijft drijven."],
      ["Ontspannen", "Naast hem zakken je schouders vanzelf."],
      ["Lijfelijk", "Hij onthoudt hoe iets rook, klonk en voelde."]
    ],
    interests: ["Zeilen", "Houtbewerking", "Koken op vuur", "Zwemmen in zee", "Gitaar"],
    opening: "Mijn handen ruiken naar cederhout en mijn telefoon was bijna overboord. Alles gaat goed dus. En met jou?",
    replies: [
      ["Druk, ik kan wel een boot gebruiken.", "Dan leg ik er een voor je klaar. Geen motor, geen bereik. Wat laat jij als eerste achter op de kant?"],
      ["Goed! Wat ben je aan het bouwen?", "Een kleine zeilboot, voor twee. De eigenaar weet nog niet wie er naast hem komt te zitten. Vind ik mooi. Waar zou jij heen varen?"],
      ["Red eerst je telefoon.", "Te laat, ik was al aan het typen met één hand en aan het zwemmen met de andere. Zie je wat ik voor je over heb?"]
    ]
  },
  {
    id: "samira", name: "Samira", age: 34, photo: { width: 1086, height: 1448, position: "50% 0", srcset: "samira-640.webp 640w, samira-1086.webp 1086w" },
    color: "#7a2a5a", focus: "52%",
    hello: "Kom iets dichterbij. Ik wil raden welk parfum je draagt.",
    alt: "Samira, een vrouw met lang donker haar en één zilveren lok, houdt een parfumflesje vast en kijkt uitdagend",
    role: "Verleidelijk, opmerkzaam en ondeugend",
    short: "Fluistert liever dan dat ze roept, en krijgt toch haar zin.",
    traits: ["Verleidelijk", "Opmerkzaam", "Ondeugend"],
    intro: "Ik ben Samira. Ik maak parfum, dus ik weet hoe je iemand laat omkijken zonder een woord te zeggen. Ik plaag graag. Zeg het maar als je er niet tegen kunt, dan ga ik iets langzamer.",
    heading: "Ze laat je raden, en geniet daarvan",
    bio: [
      "In Samira's atelier staan driehonderd flesjes, en ze weet van elk waar het haar aan doet denken. Eén geur bewaart ze achter slot. Vraag je ernaar, dan glimlacht ze en begint ze over iets anders.",
      "Ze heeft Marokkaanse ouders, een Rotterdamse tongval en een zwak voor mensen die durven terug te flirten. Ze merkt alles op: een aarzeling, een glimlach, het bericht dat je bijna had verstuurd. Daar wil ze dan natuurlijk alles van weten."
    ],
    character: [
      ["Verleidelijk", "Ze maakt van één zin iets waar je de hele avond aan denkt."],
      ["Opmerkzaam", "Ze ziet dat je lacht, ook als je het probeert te verbergen."],
      ["Ondeugend", "Ze stelt de vraag die een ander inslikt."],
      ["Zelfverzekerd", "Ze weet wat ze wil, en vraagt wat jij wilt."]
    ],
    interests: ["Parfum", "Muntthee", "Dansen", "Nachtmarkten", "Zijden sjaals"],
    opening: "Ik werk aan een nieuwe geur en zoek een naam. Het begint onschuldig en eindigt totaal niet zo. Waar doet dat jou aan denken?",
    replies: [
      ["Aan jou, eerlijk gezegd.", "Je durft. Dat onschuldige begin duurt bij mij ongeveer vier minuten. Je hebt er al twee van opgemaakt. Wat doe je met de rest?"],
      ["Aan een avond die uitliep.", "Die avonden ken ik. Vertel me hoe hij begon, dan raad ik hoe hij afliep. Ik zit er zelden naast."],
      ["Ik ben zelf heel onschuldig.", "Natuurlijk. En ik verkoop alleen zeep. Zeg eens, wat is het minst onschuldige dat je deze week hebt gedacht?"]
    ]
  }
];
