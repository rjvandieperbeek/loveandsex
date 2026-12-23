/* Fotogalerijen op de profielpagina. Een personage zonder galerij hier krijgt geen galerij op het profiel.
   Nieuwe foto: zet <id>-<file>-640.webp en <id>-<file>-1086.webp (staand 3:4, 1086x1448) in images/galerij/
   en voeg hieronder een regel toe. place = waar en wanneer, say = het berichtje bij de foto. */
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
  }
};
