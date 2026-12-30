/* Fotogalerijen op de profielpagina. Een personage zonder galerij hier krijgt geen galerij op het profiel.
   Nieuwe foto: zet <id>-<file>-640.webp en <id>-<file>-1086.webp (staand 3:4, 1086x1448) in images/galerij/
   en voeg hieronder een regel toe. place = waar en wanneer, say = het berichtje bij de foto.
   Optioneel: sub = eigen regel onder de titel. secret = tekst op een knop; de foto blijft verborgen tot de bezoeker
   daarop klikt. Haal secret weg en de foto staat er gewoon meteen.
   guess = raadspelletje in plaats van secret: ask staat onder de verborgen foto, options zijn [antwoord, hint].
   film: true = de foto beweegt; zet dan ook <id>-<file>-640.mp4 en <id>-<file>-1086.mp4 (zonder geluid, naadloze lus) in images/galerij/.
   Het antwoord zonder hint is goed; dan verschijnt de foto met het berichtje uit say. */
window.LAS_GALLERIES = {
  sophie: {
    title: "Van de eerste koffie tot de laatste kaars",
    photos: [
      { file: "cafe", film: true, place: "In het café, half negen",
        say: "Ik heb jouw koffie vast besteld. Kom je snel? Anders drink ik hem zelf op, en dan ben ik de hele dag onhandelbaar.",
        alt: "Sophie in een crèmekleurige gebreide trui, met een grote kop cappuccino bij een beregend caféraam" },
      { file: "strand", film: true, place: "Aan zee, de zon bijna onder",
        say: "Schoenen uit, jas half aan, en jij loopt nog steeds achter me. Is dat voor het uitzicht, of voor mij?",
        alt: "Sophie loopt bij zonsondergang op blote voeten langs de zee en kijkt over haar schouder, in een crèmekleurige jurk met een spijkerjas van haar schouders gegleden" },
      { file: "gracht", place: "Langs de gracht, de lampen net aan",
        say: "Eén keer omkijken is toeval. Dit was de derde keer. Loop je nou nog mee, of moet ik langzamer gaan?",
        alt: "Sophie in een lange camelkleurige jas kijkt over haar schouder, 's avonds langs een Amsterdamse gracht" },
      { file: "fauteuil", film: true, place: "Bij haar thuis, kant A",
        say: "Ik kies de eerste plaat, jij de laatste. En wat daartussen gebeurt, zien we wel.",
        alt: "Sophie in een wijnrode coltrui zit in een groene fluwelen fauteuil met een platenhoes op schoot; achter haar draait een plaat bij een raam met uitzicht op de gracht" },
      { file: "vinyl", place: "Bij haar thuis, kant B",
        say: "Dit is die plaat die overslaat op het woord ‘blijf’. Ik zet hem nog één keer op. Kijken of je de hint nu wel snapt.",
        alt: "Sophie in een donkerpaarse satijnen blouse zit met een vinylplaat op het kleed, tussen kaarsen en een glas rode wijn" },
      { file: "sleutel", place: "In de hotelbar, bijna middernacht",
        say: "Kamer 27. Ik heb de sleutel, jij hebt nog vijf minuten om te twijfelen.",
        alt: "Sophie in een zwarte avondjurk op een bordeauxrode fluwelen bank, met een oude messing sleutel in haar hand" }
    ]
  },
  romy: {
    title: "Drie weddenschappen op één dag",
    sub: "De eerste twee foto's krijg je zo. Voor de laatste moet je iets durven.",
    photos: [
      { file: "munt", place: "Op de antiekmarkt, eind van de middag",
        say: "Kop, dan kies ik wat we vanavond doen. Munt, dan doe jij alsof jij het kiest.",
        alt: "Romy in een donkergroene corduroy jas en crèmekleurige coltrui houdt op een antiekmarkt een oude munt omhoog" },
      { file: "kaart", place: "Aan de kaarttafel, na elven",
        say: "Win jij, dan mag je me één ding vragen. Win ik, dan zeg je geen nee meer tegen nog een drankje. En ik speel vals.",
        alt: "Romy in een zwarte smokingjas schuift onder een lage lamp een gesloten speelkaart over de tafel naar je toe" },
      { file: "sleutel", place: "In haar bar, na sluitingstijd", secret: "Ik neem de weddenschap aan",
        say: "Iedereen is weg. De deur zit op slot, en ik heb nog één weddenschap over. Durf je?",
        alt: "Romy in een smaragdgroene fluwelen jurk leunt tegen de deur van haar bar, met een oude messing sleutel aan haar vinger" }
    ]
  },
  amara: {
    title: "Ga zitten, of stap in",
    photos: [
      { file: "atelier", place: "In haar atelier, als iedereen naar huis is",
        say: "Ga zitten. Ik wil weten hoelang jij stil kunt blijven als ik zo naar je kijk.",
        alt: "Amara in een roestkleurig pak zit op haar werkbank en wijst met een timmermanspotlood naar een lege stoel" },
      { file: "lift", place: "In de lift, na het gala",
        say: "Drie seconden. Dan gaat het hek dicht, en ik zeg niet naar welke verdieping we gaan.",
        alt: "Amara in een lange koperkleurige satijnen avondjurk houdt het hek van een oude messing lift voor je open" }
    ]
  },
  samira: {
    title: "Eén stoel, één geur en een lege plek naast haar",
    sub: "De eerste twee foto's krijg je zo. Voor de laatste moet je raden wat ze draagt. Op haar huid, bedoelt ze.",
    photos: [
      { file: "stoel", place: "Op bezoek in Amara's werkplaats",
        say: "Amara wil weten of haar nieuwe stoel lekker zit. Ik zei dat ik dat pas weet als jij er ook op zit. Ja, er is maar één stoel. Dat had ik gezien.",
        alt: "Samira in een roestrode linnen blouse leunt lachend over de rugleuning van een houten stoel in een zonnige houtwerkplaats" },
      { file: "tafel", place: "Aan tafel, de kaarsen half op",
        say: "De stoel naast me is nog vrij. Ik heb twee mensen weggestuurd en gezegd dat jij onderweg was. Maak me geen leugenaar.",
        alt: "Samira in een koperkleurige satijnen jurk zit bij kaarslicht aan een gedekte tafel, haar arm over de lege stoel naast haar" },
      { file: "jazz", place: "In de jazzclub, na het laatste nummer",
        guess: {
          ask: "Ik draag vanavond één geur. Raad hem, dan laat ik zien waar ik nu op je wacht.",
          options: [
            ["Zeep", "Zeep? Zo onschuldig heeft nog nooit iemand me ingeschat. Kom dichterbij en probeer het nog eens."],
            ["Saffraan"],
            ["Munt", "Dat is mijn thee, niet mijn hals. Nog een keer, en nu met je ogen dicht."]
          ]
        },
        say: "Saffraan. Goed geroken. De band is naar huis, mijn glas is nog halfvol en ik heb nergens haast mee. Waar ik het heb opgedaan, mag je hier komen raden.",
        alt: "Samira in een nachtblauwe satijnen jurk zit in een groene fluwelen fauteuil in een jazzclub, met een microfoon en een rood gordijn achter haar" }
    ]
  },
  yuna: {
    title: "Eerst de laatste plaat, dan pas eten",
    photos: [
      { file: "studio", place: "In de studio, kwart voor twee",
        say: "Ik zei net op de radio dat deze plaat voor niemand in het bijzonder was. Dat was gelogen, voor al mijn twaalf luisteraars. Zet je hem wat harder?",
        alt: "Yuna in een donkerblauwe wollen trui houdt een hand aan haar koptelefoon, achter de microfoon bij een beregend raam" },
      { file: "ramen", place: "In de ramenbar, na de uitzending",
        say: "Deze hap was voor jou, maar je bent laat. De volgende kost je een eerlijk antwoord: dacht je aan mij, of alleen aan de noedels?",
        alt: "Yuna in een zwarte jas en bordeauxrode coltrui tilt met stokjes noedels uit een dampende kom, onder een rode lampion" }
    ]
  },
  mateo: {
    title: "Overdag schaven, 's avonds varen",
    photos: [
      { file: "werkplaats", place: "In de werkplaats, de zon nog laag",
        say: "Deze plank moest alleen nog glad. Toen dacht ik even aan jou, en nu is hij te dun. Dat kost je een avond.",
        alt: "Mateo in een blauw linnen overhemd leunt lachend op een houten boot, met een schaaf in zijn hand en krullen hout ernaast" },
      { file: "boot", place: "Aan boord, net na zonsondergang",
        say: "Pak mijn hand maar. De boot wiebelt, dus je zult je aan me vast moeten houden. Nee, daar kan ik echt niets aan doen.",
        alt: "Mateo in een crèmekleurige kabeltrui steekt vanaf een houten zeilboot zijn hand naar je uit, bij een lantaarn en een avondrode lucht" }
    ]
  },
  malik: {
    title: "Eerst de stilte, dan de regen",
    photos: [
      { file: "zaal", place: "In de lege concertzaal, na het applaus",
        say: "Negenhonderd stoelen, en ik heb er één voor je vrijgehouden. Naast mij. Jij zegt wanneer we beginnen.",
        alt: "Malik in smoking met losse witte strik zit ontspannen in een rode theaterstoel, zijn dirigeerstok in de hand" },
      { file: "regen", place: "Op straat, ver na middernacht",
        say: "Ik heb geen paraplu, en jij woont dichterbij dan ik. Ik trek geen conclusies. Ik geef alleen de maat aan.",
        alt: "Malik in een donkere wollen jas met opgezette kraag en regendruppels op zijn schouder, in een natte straat met lantaarns" }
    ]
  },
  ravi: {
    title: "Backstage durft hij alles",
    photos: [
      { file: "backstage", place: "Backstage, tien minuten voor hij op moet",
        say: "Ik schrijf een grap over jou, maar hij wordt steeds liever. Zo krijg ik de zaal nooit plat. Kom me even boos maken.",
        alt: "Ravi in een okergeel corduroy overhemd zit backstage met een notitieboek, een potlood achter zijn oor en een spiegel met lampjes achter hem" },
      { file: "karaoke", place: "In de karaokebar, de laatste ronde",
        say: "Jouw beurt. Haal je de hoge noot, dan krijg je een kus. Haal je hem niet, dan ook, maar dan doe ik alsof het medelijden is.",
        alt: "Ravi in een bordeauxrood fluwelen jasje leunt op de bar en houdt je een microfoon voor, onder een rode neonlamp" }
    ]
  }
};
