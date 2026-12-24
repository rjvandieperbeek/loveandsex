/* Fotogalerijen op de profielpagina. Een personage zonder galerij hier krijgt geen galerij op het profiel.
   Nieuwe foto: zet <id>-<file>-640.webp en <id>-<file>-1086.webp (staand 3:4, 1086x1448) in images/galerij/
   en voeg hieronder een regel toe. place = waar en wanneer, say = het berichtje bij de foto.
   Optioneel: sub = eigen regel onder de titel. secret = tekst op een knop; de foto blijft verborgen tot de bezoeker
   daarop klikt. Haal secret weg en de foto staat er gewoon meteen. */
window.LAS_GALLERIES = {
  sophie: {
    title: "Van de eerste koffie tot de laatste kaars",
    photos: [
      { file: "cafe", place: "In het café, half negen",
        say: "Ik heb jouw koffie vast besteld. Kom je snel? Anders drink ik hem zelf op, en dan ben ik de hele dag onhandelbaar.",
        alt: "Sophie in een crèmekleurige gebreide trui, met een grote kop cappuccino bij een beregend caféraam" },
      { file: "gracht", place: "Langs de gracht, de lampen net aan",
        say: "Eén keer omkijken is toeval. Dit was de derde keer. Loop je nou nog mee, of moet ik langzamer gaan?",
        alt: "Sophie in een lange camelkleurige jas kijkt over haar schouder, 's avonds langs een Amsterdamse gracht" },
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
  }
};
