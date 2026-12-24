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
- Age confirmation is a lightweight front-end notice, not robust age assurance or legal compliance.
- No payment or AI provider is connected.


## Companion preview

Profiles: `preview/companions.html?profile=<slug>` with `sophie`, `malik`, `amara`, `ravi`, `yuna`, `mateo`, `samira` and `romy`.

- `companions-data.js`: all companion texts, used by the homepage and the profiles. `color`, `focus` (horizontal crop) and `hello` (first line) are used by the homepage panels.
- `home.css` and `home.js`: the homepage only (hero chat with Sophie, portrait panels, three-question test, choice story). All replies are prewritten.
- `app.js`: shared menu, age notice, favourites and cards.
- `favorieten.html` and `favorieten.js`: the visitor's saved favourites, read from localStorage. The heart with the counter in every header comes from `app.js`.
- `companions.js`: the profile page and its scripted sample conversation.
- `gesprekken.js`: the longer scripted conversations, continuing from `opening` and `replies` in `companions-data.js`, and the follow-up of the homepage chat with Sophie.
- `verhalen.js`: one choose-your-path evening per companion, used on the homepage and the profiles.
- `galerijen.js`: photo galleries with a short message per photo, shown on the profile. Companions without an entry show no gallery. Files go in `preview/images/galerij/`.
- `styles.css`: styling of the profile, account and terms pages.

To replace a portrait, put the files in `preview/images/companions/` and update `photo` in `companions-data.js` (size, crop position and srcset).
