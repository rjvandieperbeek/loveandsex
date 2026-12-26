# Voorbeeld 3D-homepage (nog niet live)

Alles van dit voorbeeld staat in deze map. Geen bestaand bestand is gewijzigd en er zijn geen instellingen of omgevingsvariabelen bijgekomen.
Opruimen: verwijder de map `preview/ontwerp-3d`.

- `index.html`: gemaakt door `bron/bouw.py` uit de echte `preview/index.html`, plus de lagen. "Vóór" zet `na.css` uit en toont zo de bestaande homepage.
- `na.css`: de hele nieuwe vormgeving (versie 2). Geen regels voor de spelblokken (`.kamers`, `.beeld`, `.samen`).
- `lagen.js`: lagen in de banner en licht kantelende kaarten met een muis. Uit bij minder beweging, databesparing en zwakke apparaten.
- `fotos.js`: andere foto's (Sophie in de rij, een foto op de plek van elk verhaal) en diepte in de acht portretten. "Vóór" zet alles terug.
- `gesprek.js`: het gesprek met Sophie met de bestaande teksten: hartjes over en weer, foto in twee lagen, groot scherm op de telefoon.
- `hart.min.js` en `hart-model.json`: het draaiende hart (three 0.188.0, MIT), ook op de telefoon, niet op 2g/3g. Bron: `bron/hart.src.js`.
- `beeld/`: eigen renders, gemaakt met `bron/voorwerpen.py` (Blender 5.3.1, `pip install bpy`).
- `schakel.css` en `schakel.js`: alleen voor de knop Vóór / Na in dit voorbeeld.
- `python3 bron/bouw.py <map>` maakt een losse kopie om te delen.

## Tweede voorbeeld: slot, dashboard, kamer van Sophie en Avond voor drie

- `onderdelen/`: per pagina een stylesheet (`na-account.css`, `na-dashboard.css`, `na-kamer.css`, `na-samen.css`) die bovenop het bestaande laadt, plus `diepte.js` (foto in twee lagen, rollende cijfers), `profiel.js` (foto achter je sleutel volgt je keuze) en `na-kamer.js` (hartjes). `index.html` en `voorbeeld.js` (nagemaakte serverantwoorden) zijn alleen voor het voorbeeld en gaan nooit live.
- `bron/bouw-onderdelen.py <lege map>` maakt het losse voorbeeld uit de echte pagina's. Er staat dus geen kopie van een pagina in deze map.
- Beelden: `slot`, `beugel`, `stam`, `schotel`, `blad` komen uit `bron/voorwerpen.py` (Blender) en `bron/kleur.py`, `vlam` uit `bron/vlam.py`.
- Niet aangeraakt: spelletjes, kaarten, velden, stappen, server, routes. De hoogte van de kaars op het dashboard blijft het aantal vonken.
- Omgevingsvariabelen: geen. Opruimen: deze map weggooien, buiten deze map is niets veranderd.
