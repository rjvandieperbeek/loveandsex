/* Vervolg op de voorbeeldgesprekken. Alles is vooraf geschreven, er zit geen live AI achter.
   Het gesprek begint met opening en replies uit companions-data.js. Daarna:
   - after[i]: twee antwoorden op de reactie bij replies[i], als [bezoeker, companion]
   - beats: drie vervolgstappen. De companion zegt iets (say), de bezoeker kiest uit a.
   Een reactie in after en in de eerste twee beats krijgt meteen de volgende say achter zich aan. */
window.LAS_TALKS = {
  sophie: {
    after: [
      [
        ["Rond drie uur, eerlijk gezegd.", "Drie uur. Toen had ik je moeten redden met een smoes. Iets met een noodgeval en taart. Volgende keer doe ik het echt."],
        ["Toen ik aan jou dacht.", "Hé. Zo'n antwoord hoor je aan te kondigen, ik had net een slok genomen. Er zit nu cappuccino op mijn trui en ik ben er niet eens boos om."]
      ],
      [
        ["Iemand lachte heel lief naar me.", "En jij lachte terug, hoop ik. Al snap ik het wel van die ander. Ik zou ook kijken."],
        ["Het leukste stuk begint nu pas.", "Dat is gewoon flirten. Met een stalen gezicht, neem ik aan. Ga vooral zo door."]
      ],
      [
        ["Ik was vooral braaf vandaag.", "Braaf. Dat zeggen mensen altijd vlak voordat het leuk wordt. We zien wel hoelang je het volhoudt."],
        ["Welke plaat heb je gekocht?", "Een oude soulplaat met een kras in het mooiste nummer. Hij slaat steeds over op het woord ‘blijf’. Ik kon hem niet laten liggen."]
      ]
    ],
    beats: [
      { say: "Ik beken iets. De stoel tegenover me is al een tijdje vrij, en ik heb er twee mensen voor weggestuurd. Wat zou jij doen als je nu binnenkwam?", a: [
        ["Gaan zitten en niets zeggen.", "Alleen kijken dus. Dat hou ik tien tellen vol. Dan ga ik lachen en heb jij gewonnen. Ik vind het nu al oneerlijk."],
        ["Vragen of die stoel vrij is.", "Dan zeg ik: ‘Dat hangt ervan af, hoelang wou je blijven?’ En ik schuif hem met mijn voet alvast naar achteren."],
        ["Jouw koffie opdrinken.", "Brutaal! Dan pak ik je pols vast voordat je bij het kopje bent. En dan vergeet ik los te laten, dat gebeurt me weleens."]
      ] },
      { say: "Mijn wangen zijn warm en ik geef het kaarslicht de schuld. Snel, iets anders. Waar kijk jij het eerst naar bij iemand die je leuk vindt?", a: [
        ["Ogen. Altijd de ogen.", "Dan heb ik een probleem, want de mijne verraden alles. Ik kan heel goed liegen, zolang jij de andere kant op kijkt."],
        ["De mond, als ik eerlijk ben.", "Oké. Nu let ik de rest van het gesprek op die van mij. Ik beet net op mijn lip en dat was niet eens expres. Denk ik."],
        ["Hoe iemand lacht.", "Gevaarlijk antwoord, want ik lach de hele tijd om je. Je zit me dus al een poos te bekijken en je zei niks."]
      ] },
      { say: "Ze gaan hier zo sluiten. De stoelen staan al op tafel, behalve die van ons. Breng je me naar huis, of weet jij iets beters?", a: [
        ["Ik breng je. Via de lange weg.", "De lange weg is mijn lievelingsweg. Ik loop dicht naast je, voor de kou. Het is niet eens zo koud. En bij mijn deur zoek ik heel lang naar mijn sleutels. Jij weet precies waarom."],
        ["Ik weet iets beters.", "Ik heb mijn jas al aan. Je hoeft niet te zeggen waar we heen gaan. Fluister het onderweg maar, dan heb je een reden om dichtbij te komen."],
        ["Nog één minuut hier.", "Eén minuut dan. Geen telefoon, geen grapjes. Alleen jij, en mijn knie die al een tijdje tegen die van jou rust. Dacht je dat ik dat niet merkte?"]
      ] }
    ]
  },

  malik: {
    after: [
      [
        ["Muziek aan, schoenen uit.", "Precies in die volgorde, zoals het hoort. Vanavond kies ik de muziek. De schoenen laat ik aan jou."],
        ["Dan denk ik aan iemand.", "Je zegt niet aan wie. Ik hoor het verschil tussen een rust en een pauze waarin iemand iets inslikt. Ik wacht wel."]
      ],
      [
        ["Naar iemand die de leiding neemt.", "Dan hoef jij vanavond nergens over na te denken. Ik vraag, jij antwoordt. Zeg ‘stop’ en het is stil. Tot die tijd ga ik door."],
        ["Naar rust.", "Die kan ik je geven. Adem in, en wacht tot ik knik. Zo krijg ik tachtig mensen stil. Met één is het veel fijner."]
      ],
      [
        ["Begin jij maar.", "Goed. Dan begin ik zacht, want daar luister je het best naar. Schouders omlaag. Kijk me aan. Meer hoef je voorlopig niet te doen."],
        ["Ik begin.", "Dan leg ik mijn stokje neer. Dat doe ik voor heel weinig mensen. Verras me, en neem er de tijd voor."]
      ]
    ],
    beats: [
      { say: "Ik maak mijn strikje los en loop naar de vleugel. Er is plaats voor twee op de kruk, als je dicht genoeg zit. Waar ga jij zitten?", a: [
        ["Naast je, tegen je aan.", "Ik voel je schouder tegen mijn arm. Mijn linkerhand speelt door. De rechter heeft iets beters gevonden en ligt op de jouwe."],
        ["Op de vleugel.", "Daar zit officieel niemand. Voor jou maak ik een uitzondering. Ik speel iets laags, zodat je het door het hout heen voelt."],
        ["Op de eerste rij. Ik kijk.", "Dan speel ik voor die ene stoel. Denk maar niet dat ik je daar niet zie. Ik zie je de hele tijd."]
      ] },
      { say: "Een goed stuk heeft een moment waarop iedereen zijn adem inhoudt. Daar werk ik graag langzaam naartoe. Hoelang kun jij wachten?", a: [
        ["Langer dan jij denkt.", "Daar hou ik je aan. Ik sta achter je, dichtbij genoeg om iets in je oor te zeggen. Ik zeg alleen nog niets."],
        ["Helemaal niet lang.", "Dat hoorde ik al. Je antwoord kwam een halve tel te vroeg. Dan leer ik je vanavond hoe lekker wachten is."],
        ["Praat minder, speel door.", "Daar is dat tempo van je. Ik hou ervan, en ik ga het toch niet volgen. Nog niet."]
      ] },
      { say: "Het licht in de zaal gaat over een minuut vanzelf uit. Ik weet hier blind de weg. Geef je me je hand?", a: [
        ["Hier is hij.", "Warm, en hij trilt een beetje. Dat zeg ik tegen niemand. Loop maar mee, twee treden omlaag. Ik heb je vast, en ik ben voorlopig niet van plan om los te laten."],
        ["Waar gaan we heen?", "Naar mijn kleedkamer. Er brandt één lamp en de deur sluit zacht. Daar maken we het stuk af, in het langzaamste tempo dat ik ken."],
        ["Laat het eerst donker worden.", "Dan wachten we samen. Zo. Nu hoor ik alleen jouw adem, en die is sneller dan net. Dat is het mooiste wat ik vanavond heb gehoord."]
      ] }
    ]
  },

  amara: {
    after: [
      [
        ["Jij, als het aan mij ligt.", "Kijk, jij bestelt meteen het hoofdgerecht. Goed. Dan trek ik die ene jurk aan en kom ik expres tien minuten te laat."],
        ["Iemand die te hard lacht.", "Dan ben ik het. Ze hebben me weleens een restaurant uit gekeken om die lach. We kregen het toetje mee, dat wel."]
      ],
      [
        ["Croissants, koffie en jij.", "Ik, op een nachtkastje? Dan moet ik de poten verstevigen. Voor jou wil ik het wel een keer testen."],
        ["Alles waar ik niet voor op hoef.", "Luiheid met een plan, daar val ik voor. Wie er koffie zet, bepalen we met een spelletje. Ik verlies nooit, dan weet je dat."]
      ],
      [
        ["Jij bent ook een stoel om in te blijven.", "Hahaha, nee. Nee! Dit is de slechtste vergelijking die ik ooit heb gekregen en ik ga hem in hout laten branden."],
        ["Dat was mijn beste al.", "Eerlijkheid. Kijk, die is raak. Je mag blijven zitten."]
      ]
    ],
    beats: [
      { say: "Het atelier is leeg en ik heb de soulplaat opgezet die ik alleen draai als er niemand is. Nu ben jij er. Wat doen we daaraan?", a: [
        ["Dansen, tussen het zaagsel.", "Dan schop ik mijn hakken uit. Hand op mijn rug graag. Iets lager. Ho, daar. Precies op maat."],
        ["Ik doe mijn ogen wel dicht.", "Niet doen, dan mis je mij. En ik weet vrij zeker dat je me in dit licht niet wilt missen."],
        ["Zet hem harder.", "O, ik mag jou. Nu trilt het gereedschap aan de muur mee en heb je geen excuus meer om stil te staan."]
      ] },
      { say: "Even een vakvraag. Ik ontwerp een bank en wil weten hoe dicht twee mensen graag bij elkaar zitten. Jij bent mijn proefpersoon.", a: [
        ["Zo dicht dat één kussen genoeg is.", "Genoteerd. Dat scheelt stof. Het scheelt ook ruimte om je netjes te gedragen, maar dat is meer jouw probleem."],
        ["Dat moet ik eerst uitproberen.", "Wetenschap! Kom zitten. Dichterbij. ‘Bijna op schoot’ noteer ik gewoon als meetwaarde."],
        ["Ieder een eigen hoek.", "Leugenaar. Je zei het en je schoof intussen mijn kant op. Ik zie dat soort details, het is letterlijk mijn vak."]
      ] },
      { say: "Je hebt me nu drie keer hardop laten lachen. De afspraak was dat je dan mijn hele avond krijgt. Wat ga je ermee doen?", a: [
        ["Jou mee uit eten nemen.", "Met een tafelkleed? Dan draag ik iets met een open rug en doe jij alsof je de kaart leest. En na het eten wil ik weten hoe jouw bank zit. Beroepshalve."],
        ["Zorgen dat je even niets zegt.", "O. Kijk nou, het is je gelukt, ik ben stil. Kom hier en doe daar iets mee, voordat ik weer een grap bedenk."],
        ["Hier blijven, licht uit.", "Eén lamp laat ik aan. Ik wil je gezicht kunnen zien als ik iets in je oor zeg. En ik heb heel wat te zeggen."]
      ] }
    ]
  },

  ravi: {
    after: [
      [
        ["Ik lach niet snel.", "Mooi, ik hou van een uitdaging met een leuk gezicht. Eerste poging: ik heb voor vanavond mijn beste overhemd gestreken. Met een steelpan."],
        ["Je hebt er al één opgemaakt.", "Telde die al? Dan sta ik achter in mijn eigen show. Prima. Onder druk ben ik op mijn best, of ik ga zweten. Vaak allebei."]
      ],
      [
        ["Die moet je gezien hebben.", "Fysieke comedy dus. Nu zie ik je voor me, struikelend over iets, en ik vind je alleen maar leuker."],
        ["Ik praatte tegen de koffiemachine.", "En die zei niets terug, neem ik aan. Dan win ik vandaag van een koffiemachine. Dat gaat op mijn posters."]
      ],
      [
        ["Dan ga ik nu weg.", "Niet doen! Goed, hij ging zo: ‘Hoi.’ Dat was hem. Ik heb er een hele middag aan geschaafd."],
        ["Dan blijf ik.", "Dat is precies wat ik wilde, en nu weet ik niet hoe het verder moet. Mijn script stopte hier. Vanaf nu improviseer ik, wees lief."]
      ]
    ],
    beats: [
      { say: "Serieuze vraag, voor een scène. Twee mensen staan samen in een lift en de lift blijft hangen. Wat is de eerste zin?", a: [
        ["‘Eindelijk alleen.’", "Die is beter dan de mijne. In mijn versie haalt iemand noedelsoep uit een tas. Ik schrap de soep. De lift hou ik."],
        ["‘Jij drukte op die knop.’", "En de ander ontkent het niet eens. Kijk, nu is er spanning. Er was een heel goede reden, en die staat ertegenover."],
        ["Niemand zegt iets.", "Oei. Alleen kijken dus, en zo'n lift is klein. Ik schrijf comedy, maar hier krijg ik het gewoon warm van."]
      ] },
      { say: "Oké, nu geen grap. Ik ben drie seconden serieus. Ik vind je leuk. Zo, dat waren er twee. Wat doe ik met de derde?", a: [
        ["Het nog een keer zeggen.", "Ik vind je leuk. Het wordt erger als ik het herhaal, merk ik. Ik moest er even mijn mouwen van oprollen."],
        ["Dichterbij komen.", "Ik ben er. Van hieraf zie ik dat je probeert niet te lachen. Je mondhoek doet niet mee. Ik kijk er al een tijdje naar."],
        ["Bloos je nou?", "Dit is belichting. Ik neem altijd een rode spot mee. Kijk me niet zo aan, anders moet er nog een tweede bij."]
      ] },
      { say: "Je hebt nog recht op dat ene compliment. Ik heb het de hele avond bewaard. Hoe wil je het hebben?", a: [
        ["Hardop, voor een volle zaal.", "‘Beste mensen, deze persoon maakt mij zenuwachtig, en ik sta voor mijn werk op een podium.’ Buig even. En dan snel mee achter het gordijn, want de toegift is privé."],
        ["Fluister het in mijn oor.", "Dan leg ik even mijn hand in je nek. Zo. Jij bent de enige bij wie ik de clou vergeet. En nu ik hier toch ben, ga ik niet meteen weer weg."],
        ["Zonder woorden.", "Voor een schrijver is dat een wrede opdracht. Gelukkig kan ik mijn mond ook anders gebruiken. Kom hier, dan bewijs ik het."]
      ] }
    ]
  },

  yuna: {
    after: [
      [
        ["Een lange dag.", "Dan is hij nu voorbij. Ik doe het grote licht uit en laat alleen de lampjes van de mengtafel branden. Hier hoef je even niemand te zijn."],
        ["Hij begint eigenlijk nu.", "Op dit uur. Dan ben je bakker, of iemand naar mijn hart. Ik ruik geen brood."]
      ],
      [
        ["Nog niet. Jij wel?", "Ik maak radio, ik hoor alles. Nu doe ik alsof ik aan een knop draai, zodat je mijn gezicht niet ziet."],
        ["Nee, en dat blijft zo.", "Goed. Je geheim is veilig bij mij en mijn elf luisteraars. Grapje. Het zijn er twaalf."]
      ],
      [
        ["Wakker en onrustig.", "Dan kies ik iets met een trage bas. Die doet de helft van het werk. Ik doe de rest."],
        ["Nieuwsgierig naar jou.", "Daar heb ik geen plaat voor. Wel een stoel, een dekentje en een slechte smoes om je hier te houden."]
      ]
    ],
    beats: [
      { say: "Er loopt nu een plaat van zeven minuten, dus mijn microfoon staat uit. Niemand hoort ons. Wat wil je me vertellen dat niet op de radio kan?", a: [
        ["Dat ik je stem mooi vind.", "Dan praat ik voortaan wat langzamer. Zo bijvoorbeeld. Ik zie aan je dat het werkt, en ik vertrek geen spier."],
        ["Dat ik dichterbij wil zitten.", "De studio is vier vierkante meter. Dichterbij is eigenlijk al schoot. Ik leg het alleen even uit, ik zeg geen nee."],
        ["Dat ik van walvissen hou.", "Je maakt een grap omdat het spannend werd. Dat hoorde ik. Blijf maar bij het spannende stuk, dat was goed."]
      ] },
      { say: "Je mag de helft van mijn koptelefoon. Dan moeten onze hoofden wel tegen elkaar. Technisch gezien. Red je dat?", a: [
        ["Ik offer me op.", "Heel dapper. Je ruikt lekker, trouwens. Dat is een technische opmerking. Die komt op het formulier bij ‘overig’."],
        ["En als ik mijn hoofd draai?", "Dan blijft er ongeveer drie centimeter over. Ik heb hier een schuifje voor elk geluid en geen enkel voor mijn hartslag. Vervelend."],
        ["Ik hoor alleen jouw adem.", "Dan staat hij te hard. Of jij luistert te goed. Blijf zitten, ik zet hem niet zachter."]
      ] },
      { say: "Nog één minuut op de plaat. Daarna moet ik weer praten, met een normale stem, tegen een hele stad. Wat doen we met die minuut?", a: [
        ["Zorgen dat je stem straks trilt.", "Dat gaan ze horen. De taxichauffeurs zeker, die horen alles. Vooruit. Veertig seconden. Daarna zeg ik dat het een storing was."],
        ["Niets. Zo blijven zitten.", "Jouw hoofd tegen het mijne, mijn hand op je knie. Dan draai ik hierna gewoon nog een plaat van zeven minuten. En daarna die van elf."],
        ["Draai hem nog een keer.", "Dat heb ik nog nooit gedaan. De luisteraars gaan vragen stellen. Ik zeg wel dat iemand me afleidde. De rest is van ons."]
      ] }
    ]
  },

  mateo: {
    after: [
      [
        ["Mijn telefoon.", "Goed begin. De mijne ligt ernaast, in een bak rijst. Nu is er niemand meer die iets van ons wil."],
        ["Mijn schoenen en mijn agenda.", "Blote voeten op warm hout, beter wordt het niet. Met die agenda maken we vanavond het vuur aan."]
      ],
      [
        ["Naar een baai zonder huizen.", "Die ken ik. Je komt er alleen over het water. Het is er zo stil dat je gaat fluisteren, ook al is er niemand."],
        ["Maakt niet uit, als jij stuurt.", "Dat is mooi om te horen. Ik stuur, jij zit voorin. Dan heb ik het beste uitzicht van ons twee."]
      ],
      [
        ["Je bent dus helemaal nat?", "Tot op mijn huid. Mijn shirt hangt over de reling en ik zit in de zon te typen. Ik dacht, ik zeg het gewoon."],
        ["Je had ook kunnen wachten.", "Dat zei mijn verstand ook. Maar jij had net geschreven."]
      ]
    ],
    beats: [
      { say: "Voel je dat? De wind gaat liggen, we drijven alleen nog. Kom achterin zitten, er is plek tussen mij en het roer. Durf je?", a: [
        ["Dan leun ik tegen je aan.", "Graag. Ik voel je adem langzamer worden. Mijn kin past precies op je schouder, alsof iemand dat zo heeft getekend."],
        ["Alleen als je me leert sturen.", "Handen hier. De mijne eroverheen. Niet knijpen, de boot wil vanzelf. Jij stuurt nu, en ik heb een goed excuus om zo dichtbij te zitten."],
        ["En als de wind terugkomt?", "Dan doe ik alsof ik het niet merk. Dat is slecht zeemanschap en het kan me niets schelen."]
      ] },
      { say: "Mijn handen zijn ruw van het schuren. Ik zeg het maar vast, voor als ik straks je gezicht aanraak. Vind je dat erg?", a: [
        ["Probeer het maar.", "Zo. Met de rug van mijn hand, over je wang. Ik doe het zoals ik hout controleer: langzaam, en met mijn ogen dicht."],
        ["Ik hou van ruwe handen.", "Dan heb ik er twee voor je. Zeg maar waar ze heen mogen, ze luisteren goed."],
        ["Wat ben je van plan?", "Je zoenen, als jij dat ook wilt. Ik kan er een mooi verhaal omheen bouwen, maar daar komt het op neer."]
      ] },
      { say: "De zon is weg en het water is nog warm. Ik heb één deken bij me. Dat was echt niet gepland. Waar heb je zin in?", a: [
        ["Samen onder die deken.", "Kom. Je hoofd op mijn borst, mijn arm om je heen. Boven ons is het vol sterren en ik heb nog niet één keer omhooggekeken."],
        ["Eerst zwemmen.", "Nu, in het donker? Ik sta al op de rand. Geef me je hand. Op drie. En blijf daarna dicht bij me, dat is warmer."],
        ["Geef toe dat het gepland was.", "Goed. De deken was gepland, het eten ook. Dat ik de hele dag aan je mond zou denken, dat was niet gepland. Kom hier."]
      ] }
    ]
  },

  samira: {
    after: [
      [
        ["Nog dichterbij komen.", "Dan ruik je het al. Bovenin zit bergamot, heel netjes. Wat eronder zit, ruik je pas met je neus tegen mijn hals."],
        ["Heel langzaam opmaken.", "Kijk, iemand die begrijpt hoe het werkt. De meesten haasten zich. Die krijgen van mij een monstertje mee naar huis."]
      ],
      [
        ["Met één drankje.", "En daarna met een tweede dat niemand had besteld. Hij eindigde met je schoenen in je hand, ver na de laatste tram. Zeg maar dat ik gelijk heb."],
        ["Met een blik over tafel.", "Dan weet ik genoeg. Eerst keek je weg, daarna niet meer. Zo'n avond eindigt met een geur in je kussen die daar eerst niet zat."]
      ],
      [
        ["Dat ging over jou.", "Dat dacht ik al. Je typte, je wiste het en je typte opnieuw. Die eerste versie wil ik nog weleens lezen."],
        ["Dat zeg ik niet hardop.", "Dan hou ik mijn oor bij je mond. Fluisteren telt niet als hardop, dat zijn hier de huisregels."]
      ]
    ],
    beats: [
      { say: "Ik ga raden wat je draagt. Daarvoor heb ik je pols nodig, of je hals. Jij mag kiezen. Ik heb een voorkeur, maar die hou ik voor me.", a: [
        ["Mijn pols.", "Voorzichtig type. Ik hou hem vast en ruik. Cederhout, zeep, en een hartslag die sneller gaat dan je gezicht laat zien."],
        ["Mijn hals.", "Dat was mijn voorkeur. Blijf stil zitten. Ik raak je niet aan, je voelt alleen mijn adem. En ik neem er schandalig veel tijd voor."],
        ["Eerst ik bij jou.", "O, omdraaien. Goed, ik leg mijn haar over mijn andere schouder. Kom maar. Zeg wat je ruikt, als je dan nog kunt praten."]
      ] },
      { say: "Er staat hier één flesje achter slot. Niemand weet wat erin zit. Vraag het me eens zo dat ik geen nee kan zeggen.", a: [
        ["Alsjeblieft, Samira.", "Mijn naam, zo zacht. Dat is vals, en het werkt. Het sleuteltje hangt aan het kettinkje om mijn hals. Je krijgt het vanavond nog niet. Wel bijna."],
        ["Ik ruil het voor een geheim.", "Jij kunt onderhandelen. Eén geheim voor één druppel. Het moet wel een geheim zijn waar je warm van wordt, anders ruil ik niet."],
        ["Ik hoef het niet te weten.", "Au. En dat in mijn eigen atelier. Nu wil ik het je zó graag vertellen dat ik op mijn handen moet gaan zitten."]
      ] },
      { say: "Ik heb een naam voor mijn geur. Ik noem hem ‘Nog niet’. Weet je waarom?", a: [
        ["Omdat jij graag plaagt.", "Omdat dat het lekkerste moment is. Vlak ervoor. Mijn mond is nu vlak bij de jouwe en ik zeg: nog niet. Merk je wat het doet?"],
        ["Omdat ik moet wachten.", "Tot ik het zeg. En jij kunt dat, dat vind ik zo aantrekkelijk. Doe de lamp bij de deur maar vast uit. Ik kom zo."],
        ["Zeg dan eens ‘nu’.", "Nu. Zo, daar heb je het. En dan blijf je me nog steeds staan aankijken? Kom, voordat ik me bedenk."]
      ] }
    ]
  },

  romy: {
    after: [
      [
        ["Ik kwam hier voor jou.", "Dat is geen geheim, dat zie ik van achter de bar. Maar je keek me er wel bij aan. Halve punten."],
        ["Ik zong ooit vals op een bruiloft.", "Schitterend. Die bewaar ik, voor het moment dat je me probeert te versieren. Dan ga ik neuriën."]
      ],
      [
        ["Je afleiden met een compliment.", "Zie je, ik had het door. En het werkte toch een beetje. Over vijf seconden ontken ik dat."],
        ["Die heb je net gemist.", "Wát? Wanneer? Ik heb je handen de hele tijd in de gaten gehouden. Goed, ook om andere redenen."]
      ],
      [
        ["Waar ga jij van blozen?", "Haha, leuk geprobeerd. Het antwoord is: van iemand die dat gewoon durft te vragen. Kijk even de andere kant op, het is hier warm."],
        ["Hoe laat sluit jij echt?", "Om twee uur, voor iedereen. Voor jou staat er geen tijd op de deur. Dat had ik niet hardop willen zeggen."]
      ]
    ],
    beats: [
      { say: "Nieuwe ronde. Ik mix iets voor je en jij proeft met je ogen dicht. Raad je wat erin zit, dan krijg je een wens. Ogen dicht?", a: [
        ["Ze zijn dicht.", "Goed zo. Het glas is koud, hè? Dat was mijn vinger op je onderlip. Het glas komt nu pas."],
        ["Ik gluur een beetje.", "Dat zag ik. Dan leg ik mijn hand over je ogen. Nu sta ik wel heel dicht tegen je aan. Jouw schuld."],
        ["Proef jij eerst.", "Slim. Nu smaakt mijn mond naar gember en limoen. Bedenk zelf maar hoe je daarachter komt zonder dat glas."]
      ] },
      { say: "Je hebt gewonnen. Of ik liet je winnen, dat verklap ik niet. Je hebt een wens. Binnen de wet, en bij voorkeur binnen deze bar.", a: [
        ["Dans met me.", "Op de bar of ervoor? Ervoor dan, ik ben verantwoordelijk. Handen op mijn heupen. Ik leid. Nee, jij. Nee, ik."],
        ["Doe je haar los.", "O. Oké. Eén speld, twee spelden. Zo. Nu zeg je niks meer. Dat is voor het eerst vanavond en ik word er zenuwachtig van."],
        ["Ik bewaar hem voor later.", "Een wens bewaren. Nu ga ik er de hele avond over nadenken. Dat was precies je bedoeling, hè. Gemeen. Goed gedaan."]
      ] },
      { say: "Laatste weddenschap. Wie als eerste wegkijkt, heeft verloren. De verliezer moet de winnaar zoenen. Zie jij het probleem?", a: [
        ["Dan willen we allebei verliezen.", "Precies, het spel is stuk. Ik kijk weg. Nu. Kijk, daar ging ik. Ik verlies nooit, dus maak er iets moois van."],
        ["Ik kijk niet weg.", "Ik ook niet. Dit duurt al best lang. Ik sta inmiddels aan jouw kant van de bar en ik weet niet hoe dat is gebeurd."],
        ["Jij bloost.", "Dat is het lampje boven de bar. Dat is... Oké, het is niet het lampje. Dat worden dus twee drankjes, en jij blijft nog even. Zeg dit tegen niemand."]
      ] }
    ]
  }
};

/* Vervolg op Sophies gesprek op de homepage, per moment van de dag. after hoort bij de drie antwoorden in home.js. */
window.LAS_SOPHIE_HOME = {
  ochtend: {
    after: [
      [
        ["Jij, een beetje.", "Ik? Ik lag gewoon te slapen. Al droomde ik wel ergens over, en daar bloos ik nu van in mijn koffie."],
        ["Mijn eigen hoofd.", "Dat hoofd mag even tegen mijn schouder. Ik zeg niks. Ik ruik alleen naar koffie en een beetje naar slaap."]
      ],
      [
        ["Jij kwam erin voor.", "O nee. Was ik leuk? Stond mijn haar goed? Zeg het niet. Of zeg het juist wel."],
        ["Die is niet voor de ochtend.", "Dan bewaar je hem voor vanavond. Ik ga er de hele dag aan denken. Bedankt daarvoor."]
      ],
      [
        ["Ik heb heerlijk geslapen.", "Dat zie ik. Je hebt nog een kussenstreep op je wang. Laat maar zitten, ik vind hem leuk."],
        ["Er zit lipstick op je kopje.", "Dan weet je precies waar mijn mond zat. Draai het kopje of draai het niet. Ik kijk alleen maar."]
      ]
    ],
    say: "Ik moet zo de deur uit en ik heb geen zin. Geef me één goede reden om nog vijf minuten te blijven.",
    a: [
      ["Buiten is het koud, jij bent warm.", "Daar kan ik niet tegenop. Ik kruip er weer bij. Vijf minuten. Nou ja, ongeveer."],
      ["Ik wil je nog even aankijken.", "Nu kijk je, en nu weet ik niet meer waar mijn schoenen staan. Vanavond ga je hiermee door, afgesproken?"]
    ]
  },
  avond: {
    after: [
      [
        ["Ik heb er nog meer.", "Dat geloof ik meteen. Doseer ze een beetje. Ik wil vanavond nog normaal uit mijn woorden komen."],
        ["Hij kwam spontaan.", "Dat maakt het erger. Nu zit ik in mijn eentje te glimlachen in een vol café."]
      ],
      [
        ["Veel beter. Kom eens dichterbij.", "Zo? Of nog iets? Ik schuif gewoon door tot jij stop zegt. Je zegt het niet, merk ik."],
        ["Bijna. Er mist nog iets.", "Een kus op je voorhoofd, gok ik. Of iets lager. Ik begin netjes, dan zien we wel."]
      ],
      [
        ["Ik verdwaal liever met jou.", "Dan nemen we expres de verkeerde straat. En als het donker wordt, pak ik je hand. Voor de veiligheid natuurlijk."],
        ["Mijn dag begint nu pas.", "Mooie zin. Ik had net besloten om je niet te leuk te vinden. Dat plan heeft een halve minuut geduurd."]
      ]
    ],
    say: "Ik heb mijn jas nog aan. Blijf ik lekker hier, of gaan we vanavond ergens heen?",
    a: [
      ["Jas uit. Je blijft hier.", "Zo zeg. Goed, de jas gaat uit. Alleen de jas. Voor de rest moet je iets beter je best doen."],
      ["Jas aan. Ik weet iets.", "Ik sta al bij de deur. Je hand mag in mijn jaszak, daar is plek voor twee."]
    ]
  },
  nacht: {
    after: [
      [
        ["Dat ik je stem wil horen.", "Dan maak ik hem laag en een beetje schor, want het is laat. Stel je voor dat ik je naam zeg. Langzaam. Zo dus."],
        ["Dat ik morgen vroeg op moet.", "Dan zijn we nu samen onverstandig. Dat schept een band, zeggen ze. Nog even, dan stuur ik je echt naar bed."]
      ],
      [
        ["Ik zie je anders wel blozen.", "Onmogelijk, het is hier donker. Ik heb het kaarsje net uitgeblazen. Speciaal hiervoor."],
        ["Je lag hier naast me.", "En lagen we netjes, ieder aan een eigen kant? Ik vraag het voor een vriendin. Die bloost ook."]
      ],
      [
        ["Ik heb de was opgevouwen.", "Jouw lievelingsshirt lag bovenop. Dat heb ik nu aan. Het komt tot halverwege mijn benen en je krijgt het niet terug. Zie je? Was is nooit saai."],
        ["Mijn wekker staat al.", "Die leg ik onder het kussen. En mijn koude voeten leg ik tegen jouw warme benen. Nu ben je pas echt wakker, hè."]
      ]
    ],
    say: "Eigenlijk moet ik nu welterusten zeggen. Maar ik wil je nog één ding vragen. Mag dat?",
    a: [
      ["Vraag maar.", "Als ik nu naast je lag, zou je dan gaan slapen? Denk er goed over na. Ik weet mijn antwoord al."],
      ["Alleen als je fluistert.", "Dan moet je dichterbij komen. Nog iets. Zo. Ik ben de vraag vergeten, maar ik blijf wel even liggen."]
    ]
  }
};
