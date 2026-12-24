# LoveAndSex.nl

Premium Dutch-language AI companion platform for adults (18+).

## Current stage
The root (`index.html`) is a Coming Soon page. The site itself is a preview in `/preview/`, protected by a login on the server. It has real accounts (PHP and MySQL, see below). There is no live AI chat and no payment processing. The age notice is kept in sessionStorage and favourites in localStorage.

## Design direction
Deep espresso / aubergine / near-black, champagne gold, ivory, editorial typography and cinematic photography. Avoid neon, vulgar styling and generic adult-site visuals.

## Run locally
Run `python3 -m http.server` in the repository root and open `/preview/`. There is no build step. Preview fonts are self-hosted in `preview/fonts/` (Playfair Display and DM Sans, SIL Open Font License).

## Accounts
- `preview/account.html` (sign-up, login, reset) and `preview/dashboard.html` (dashboard and profile) use `preview/sleutel.js` and talk to `preview/api/index.php`. Tables are created automatically on first use. Needs PHP 8.1 or newer.
- Database settings live on the server in `private/loveandsex-config.php`, next to the public folder and never in this repository. It returns an array with `db_host`, `db_name`, `db_user` and `db_pass`. Optional: `mail_from`, `site_url`, and for tests `mail_file` (writes mail to a file instead of sending it).
- Sign-up asks for a date of birth; the server checks 18+ and stores only when that was checked, never the date. Older accounts are asked once. This is self-declared, not age verification.
- New accounts must confirm their e-mail address and get 100 test credits. Nothing spends credits yet. Messages per companion are only counted with the user's consent; message text is never stored.
- `preview/kamer.html#<slug>` (`kamer.js`, `kamer.css`) is the companion's room: the chat for signed-in visitors. Guests get the sample conversation on the profile. Replies are prewritten and the text stays in the page; nothing is sent except the count above. A live AI goes in `volgende()`, and `KOST` becomes 1 when the server starts spending credits.
- The account pages load no Analytics or other outside scripts; a Content-Security-Policy enforces that.
- API tests: start an empty MySQL/MariaDB database (host with port), export `LAS_CONFIG`, run `LAS_CONFIG=/path/config.php PHP_CLI_SERVER_WORKERS=4 php -S localhost:8099` in the repository root and then `php .github/tests/accounts.php http://localhost:8099/preview/ /path/mail_file`.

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
