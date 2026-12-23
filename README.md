# LoveAndSex.nl

Premium Dutch-language AI companion platform for adults (18+).

## Current stage
The root (`index.html`) is a Coming Soon page. The site itself is a static preview in `/preview/`, protected by a login on the server. There is no live AI chat, account system, payment processing or server-side storage. The age notice is kept in sessionStorage and favourites in localStorage.

## Design direction
Deep espresso / aubergine / near-black, champagne gold, ivory, editorial typography and cinematic photography. Avoid neon, vulgar styling and generic adult-site visuals.

## Run locally
Run `python3 -m http.server` in the repository root and open `/preview/`. There is no build step. Preview fonts are self-hosted in `preview/fonts/` (Playfair Display and DM Sans, SIL Open Font License).

## Important
- AI companions are fictional adult characters.
- Never commit API keys, passwords, database credentials, private user data, or chat logs.
- The five portraits other than Sophie are about 600 x 600 px, cropped from screenshots. Replace them with the original files when available.
- Age confirmation is a lightweight front-end notice, not robust age assurance or legal compliance.
- No payment or AI provider is connected.


## Companion preview

Profiles: `preview/companions.html?profile=<slug>` with `sophie`, `isabella`, `mila`, `lucas`, `alexander` and `noah`.

- `companions-data.js`: all companion texts, used by the homepage and the profiles.
- `app.js`: menu, age notice, favourites, cards and the hero chat animation.
- `companions.js`: the profile page and its scripted sample conversation.
- `styles.css`: all styling.

To replace a portrait, put the files in `preview/images/companions/` and update `photo` in `companions-data.js` (size, crop position and srcset).
