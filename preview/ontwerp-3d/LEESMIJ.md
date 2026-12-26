# Voorbeeld 3D-homepage (nog niet live)

Alles van dit voorbeeld staat in deze map. Geen bestaand bestand is gewijzigd en er zijn geen instellingen of omgevingsvariabelen bijgekomen.
Opruimen: verwijder de map `preview/ontwerp-3d`.

- `index.html`: gemaakt door `bron/bouw.py` uit de echte `preview/index.html`, plus de lagen. "Vóór" zet `na.css` uit en toont zo de bestaande homepage.
- `na.css`: de hele nieuwe vormgeving. Geen regels voor de spelblokken (`.kamers`, `.beeld`, `.samen`).
- `lagen.js`: lagen in de banner en kantelende kaarten, alleen met een muis. Uit bij minder beweging, databesparing en zwakke apparaten.
- `gesprek.js`: het gesprek met Sophie met de bestaande teksten.
- `hart.min.js` en `hart-model.json`: het draaiende hart (three 0.188.0, MIT), alleen op een computer met muis. Bron: `bron/hart.src.js`.
- `beeld/`: eigen renders, gemaakt met `bron/voorwerpen.py` (Blender 5.3.1, `pip install bpy`).
- `schakel.css` en `schakel.js`: alleen voor de knop Vóór / Na in dit voorbeeld.
- `python3 bron/bouw.py <map>` maakt een losse kopie om te delen.
