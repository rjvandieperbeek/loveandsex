# LoveAndSex.nl

Premium Dutch-language AI companion platform for adults (18+).

## Current stage
The root (`index.html`) is a Coming Soon page with a sign-up for the opening (see Sign-up for the opening). The site itself is a preview in `/preview/`, protected by a login on the server. It has real accounts (PHP and MySQL, see below). The live AI chat is built for Sophie but stays off until a key is set on the server. Buying is built for Stripe but takes no real money (see Payments). The age notice is kept in sessionStorage and favourites in localStorage.

## Design direction
Deep espresso / aubergine / near-black, champagne gold, ivory, editorial typography and cinematic photography. Avoid neon, vulgar styling and generic adult-site visuals.

`preview/merk.css` loads last on every preview page and holds the logo, menu bar and button style (candlelight). The logo is `preview/images/logo.svg`, the tab icon `preview/images/icoon.svg`.

## Run locally
Run `python3 -m http.server` in the repository root and open `/preview/`. There is no build step. Preview fonts are self-hosted in `preview/fonts/` (Playfair Display and DM Sans, SIL Open Font License).

## Accounts
- `preview/account.html` (sign-up, login, login link, reset, age lock) and `preview/dashboard.html` (Mijn wereld, Companions, Vonken, Ontmoetingen, Gegevens; one page, the part is in the `#`) are one 3D corridor since 31 December 2026. Everything is in `preview/gang/`, see The corridor. They use `preview/sleutel.js` and talk to `preview/api/index.php`. Tables are created automatically on first use. Needs PHP 8.1 or newer.
- Database settings live on the server in `private/loveandsex-config.php`, next to the public folder and never in this repository. It returns an array with `db_host`, `db_name`, `db_user` and `db_pass`. Optional: `mail_from`, `site_url`, and for tests `mail_file` (writes mail to a file instead of sending it).
- Sign-up asks for a date of birth; the server checks 18+ and stores only when that was checked, never the date. Older accounts are asked once. This is self-declared, not age verification.
- New accounts must confirm their e-mail address and start with 0 credits. Credits from earlier free gifts stay visible as `gratis` but cannot be used for the AI. Messages per companion, and per week for twelve weeks (`las_weken`), are only counted with the user's consent; message text is never stored.
- `preview/kamer.html#<slug>` (`kamer.js`, `kamer.css`) is the companion's room: one evening that moves through three places. Without an account a visitor plays the first chapter (the first place, up to the fork) after the 18+ notice; no request goes to the AI. Whoever then makes a key or signs in continues at that point (`las-hoofdstuk` in sessionStorage, and in `las-wacht` until the account is confirmed; wiped when read).
- `preview/kaart.js` and `kaart.css` show "De kaart van vanavond" on the dashboard: a different companion every evening, 32 prewritten cards, the same card for everyone on a day. The line in `mee` is taken along to the room.
  - `preview/avond/<slug>.json` holds everything of an evening: places, lines, sent photos, cards, game and the secret in three pieces. The format is explained at the top of `kamer.js`. Everything in it is prewritten and always free; the secret can never be missed.
  - Typing: the text field only shows while the real AI chat is on and there are vonken. In a prewritten evening the visitor picks an answer; "Liever rustiger" (in the bar, always in the plus menu) lowers the tone.
  - Tone: the first evening is always *Spannend* (the normal lines). After it the visitor picks *Plagend*, *Spannend* or *Ondeugend* at the end or in the plus menu, and can switch at any time. Only the steps that differ are written again, under `standen` in the JSON; bold and suggestive is fine, nudity or explicit text is not. A typed "nee", "stop" or similar lowers the tone at once. The choice lives in the browser (`las-toon`); the rules per tone for the AI are in `api/avond.php`.
  - `spellen.js` holds the games, `leven.js` the depth, weather and sound (generated, no files). `images/avond/<photo>-ruimte.webp` and `-lijf.webp` are the background and the cut-out of a photo; the person is never distorted.
  - Romy's key photo and Samira's jazz photo only appear after the bet or the right guess.
  - When the companion is live, only what a visitor types goes to the AI and costs 1 paid credit. The page sends the place and choices as numbers; `api/avond.php` looks up the lines itself.
- Whoever picked something at the prices first goes on to the till after making a key, logging in or choosing a new password. The choice travels as a short code in the link of the mail (`purchase()` in `api/index.php`, `koop()` and `pakKoop()` in `gang/poort.js`), because mail often opens in another tab or browser. Never put the companion in it.
- Login link: `do=inloglink` mails a link that works once, for half an hour; the answer is the same for an unknown address. `do=linklogin` uses it.
- The account pages load no Analytics or other outside scripts; a Content-Security-Policy enforces that.
- The corridor: `gang/gang.css`, `basis.js` (shared), `poort.js` (login and sign-up), `binnen.js` (dashboard) and `wereld.js` (3D, built from `bron/wereld.js` with three 0.180: `npx esbuild bron/wereld.js --bundle --minify --format=iife --global-name=LAS_WERELD --target=safari15 --outfile=wereld.js --legal-comments=eof`, run in `gang/`). `licht/` holds the model and the light, made in Blender: `GANG_MAP=/some/folder/ python3 bron/gang.py bak 120`, then `bron/pak.py` (needs `bpy`); copy the numbers to `bron/schaal.json` and raise `?v=` in `bron/wereld.js`. Without WebGL the page shows `stil.webp`; with reduced motion nothing moves. After changing a file, raise its `?v=` in both pages (`wereld.js` is loaded by `basis.js`).
- API tests: start an empty MySQL/MariaDB database (host with port), export `LAS_CONFIG`, run `LAS_CONFIG=/path/config.php PHP_CLI_SERVER_WORKERS=4 php -S localhost:8099` in the repository root and then `php .github/tests/accounts.php http://localhost:8099/preview/ /path/mail_file`.

## Mails
- All texts and the layout are in `preview/api/mails.php`. A mail is a list of blocks; `make_mail()` turns it into plain text and HTML, and `send_mail()` in `lib.php` sends both. Mail programs know little CSS, so: tables and inline styles only.
- The companion whose door the customer chose writes the mail (`MAIL_STEMMEN`). The list for the opening only shows Sophie until the opening day.
- Subject, preheader and sender (LAS) must not reveal what the site is: someone may be looking along.
- The welcome mail goes out once, after the first confirmation. Only that mail holds the customer's name, because before that the address is not proven.
- Images and fonts are in `/mail/`, outside `/preview`, because mail programs cannot pass its password. Keep files that were ever sent: old mails still load them. Animations are GIFs; old Outlook shows the first frame, so that frame must work on its own. How they were made: `ontwerp/mails/` in the project files.
- Test: `LAS_CONFIG=/path/config.php php .github/tests/mails.php [folder]` checks every mail for all eight and writes them to the folder.

## Sign-up for the opening
- The public page (`index.html`): `coming-soon/rits.js` and `.css` hold the wine red cloth with the golden zip and the scripted chat with Sophie about the opening. Each reply opens the zip further, Sophie then asks for the e-mail address, and the zip opens fully after signing up. The texts are at the top of `rits.js`; `PLEK` sets how far the zip is open per step. The cloth is the shader of `preview/uitleg/rits.js` in another colour.
- The form on the public page (`coming-soon/inschrijven.js`) talks to `inschrijven/api.php`. It stands outside `/preview` because that folder has a password, but it uses `preview/api/lib.php` and the same database (table `las_opening`).
- Only an e-mail address is asked, never a favourite companion. Someone is on the list only after confirming by mail and a click on `inschrijven/`. Every mail holds a link to leave; leaving deletes the row. Unconfirmed addresses go after seven days (`clean_up()`).
- `consent` holds the version of the text people agreed to (`TOESTEMMING` in `api.php`). Change it together with that text. The privacy statement is `privacy.html#inschrijving`.
- `preview/inschrijvingen.html` shows the list to whoever has the login of `/preview`, which only the owner has. Do not share that login with others while this page exists. The server checks that the lock is really there (`preview_locked()`), so the list closes by itself when the password goes at launch; choose another way for the owner then, and remove the link in the footer of `preview/index.html`.
- The mail for the opening is written (`opening_mail()` in `preview/api/mails.php`) but nothing sends it yet. Send it once, after the owner gives the date, only to rows with `confirmed_at`, in portions (Cloud86 allows 250 mails an hour), with the sender LAS and the link to leave. Consent must stay provable for up to five years after sending, so from then on do not delete that proof when someone leaves.
- Optional setting: `public_url`. Test: `php .github/tests/inschrijven.php http://localhost:8099/ /path/mail_file`, with the setup from Accounts.

## First meeting and blind date
- `preview/ontmoeting.html` (five questions, then one door opens; opened from `spellen.html`) and `preview/blind-date.html` share `spel.js`, `spel.css` and the texts in `spel-teksten.js`. Prewritten, free, no account needed.
- The choice for a man or a woman is used on the page only: never stored, never sent. These pages load no Analytics. One sentence is handed to `kamer.html` through sessionStorage (`las-meegenomen`) and removed when read.
- When changing answers or words, keep every companion reachable as an outcome in all three filters.

## AI chat
- Visitors see credits as *vonken* (1 vonk = 1 message). Code, API and database keep the word credits. The price list stands in `prijzen.js` (`PACKS`) and, for the server, in `api/betalen.php` (`PAKKETTEN`); change both, the test compares them.
- `preview/api/chat.php` handles a message: checks, reserves one credit, asks the AI, then settles or refunds. `preview/api/personages.php` holds the instructions per companion; only companions listed there can be live (now Sophie).
- Off by default. To turn it on, add to `private/loveandsex-config.php` on the server (never here): `'ai_provider' => 'openai'` or `'grok'`, plus `'openai_key'` and/or `'grok_key'`. Optional: `'ai_compare' => true` (with both keys: switch provider inside the room), `'ai_day_max' => 200` (messages per day for the whole site), `'ai_stop' => true` (emergency stop).
- Abuse limits are constants at the top of `chat.php`. All spending goes through one database lock in `reserve()`. Anything that adds credits must run on the server; there is no way to transfer them.
- Costs (`preview/api/kosten.php`): before every message the highest possible cost is set aside; if there is not enough, nothing goes to the AI. History is trimmed so a message can never cost more than `PLAFOND` (1.2 cent), counting every byte a visitor types as a token. Afterwards the real usage is booked, also when the message failed. Cost records hold numbers only.
  - Paid credits (`kind = 'betaald'`) exist only through `add_paid_credits()`, which puts 1.2 cent per credit in the pot `las_ai_pot`. Only `add_bought()` in `api/betalen.php` calls it, after a confirmed real payment. Move that money to the prepaid AI balance as well.
  - Only paid credits reach the AI; `reserve()` refuses everyone else. Free visitors play the prewritten evenings and cost nothing. Credits from a test payment (`kind = 'gratis'`) do not reach the AI either, so trying the live chat needs a separate, deliberate way in.
  - Update `TARIEF` first when a price or model changes. `KOERS` counts a dollar as a full euro. Prices exclude VAT.
  - Grok can charge $0.05 for a request it refuses, more than one credit brings in. The pot must hold that amount before a Grok message goes out.
- "Jouw eerste zin" (`brief.js`, `brief.css`): at the end of every evening the companion offers a card. The visitor writes one sentence, seals it, buys vonken in the till and gets an answer to that sentence. Card texts per companion are at the top of `brief.js`. The sentence stays in sessionStorage (`las-brief`) and `api/index.php?do=brief` checks it before anyone pays. While the companion is not live, or the till is not real, the answer is a labelled example; with a real till and no live companion the card is not offered at all.
- Conversation text is never stored or logged. The browser holds the history, signed by the server so it cannot be altered.
- Tests: `NEP_AI=/path/mode php -S 127.0.0.1:8098 .github/tests/nep-ai.php` (with `PHP_CLI_SERVER_WORKERS=8`), then with the setup above but `PHP_CLI_SERVER_WORKERS=60` (with fewer, simultaneous requests share a worker and those checks fail at random), an empty MariaDB database and the same `NEP_AI`: `php .github/tests/chat.php http://localhost:8099/preview/ /path/mail_file`. The test rewrites the config file, so use a copy.

## Payments
- Say honestly what vonken do: the line under "Hoe lang wil je blijven?" (`index.html` and `prijzen.js`) says live chat is still off. Change it when the AI goes live. The till builds its own line from the companions that are live (`liveLine()` in `kassa-pagina.js`).
- Flow: `prijzen.js` stores the choice in sessionStorage (`las-kassa`), `kassa.html` shows the till. `kassa.js` and `kassa.css` are the design ("Steek het licht aan": every bought vonk flies to the candle), `kassa-pagina.js` talks to the server and Stripe, `kassa-proef.js` is the pretend till that shows while no provider is connected.
- Server: `api/betalen.php` (orders, monthly maximum, subscriptions; knows no provider) and `api/stripe.php` (everything specific to Stripe, without a library). Another provider gets its own file with the same functions and its own pay object with `mount()` and `confirm()`.
- Settings in `private/loveandsex-config.php`: `stripe_secret_key` and `stripe_public_key`. Without them the till is only an example. With test keys (`sk_test_`, `pk_test_`) no real money moves and the vonken count as free ones, so they put nothing in the AI pot. Live keys are ignored unless `'pay_live' => true` is set too. `'pay_stop' => true` closes the till.
- Payment choices: `STRIPE_KEUZES` in `api/stripe.php` (iDEAL, card, Bancontact). Stripe shows only those that are also switched on in its dashboard under Settings > Payment methods, so iDEAL must be switched on there, separately for test mode and live. Link is switched off on purpose (`wallet_options`): it puts its own block and an SMS code in the till.
- Only Stripe's own answer counts as proof of payment (amount, currency, order number and test/live must match). It is asked when the customer returns, and again at the next visit if they did not. Each payment is credited once (`ref`).
- Stripe gets the number of vonken, the amount, the e-mail address and an order number. Never the companion, not even in the return address.
- `api/melding.php` receives Stripe's messages (setting `stripe_webhook`). It cannot be reached behind the /preview password, so monthly renewals do not arrive there.
- Before real payments: written approval from Stripe for this kind of site, and separately for iDEAL | Wero (own ban on adult content); webhook with `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `invoice.paid` and `customer.subscription.deleted`; what happens to vonken after a refund or chargeback; Apple Pay domain; VAT; terms, privacy statement, withdrawal text and cancelling checked by a lawyer; company details on the site.
- Tests: `NEP_STRIPE=/path/stand PHP_CLI_SERVER_WORKERS=8 php -S 127.0.0.1:8097 .github/tests/nep-stripe.php`, then with the setup from Accounts (at least 9 workers, an empty database, a copy of the config): `NEP_STRIPE=/path/stand NEP_STRIPE_POORT=8097 php .github/tests/betalen.php http://localhost:8099/preview/ /path/mail_file`.

## Avond voor drie
- A game for couples with Romy as host: `preview/samen.html`, `samen.css`, `samen.js` (one phone's screen) and `api/samen.php` (the server deals every card and tells each phone only what that player may see). Door on the homepage (`#samen`), evenings bought are on the profile (`#avonden`).
- **Cards, for the owner**: `preview/kaarten.html` (`kaarten.js`, `api/kaartenbeheer.php`) adds, changes, removes and restores cards, one at a time or pasted in bulk, with the real game screen as preview. These cards live in the database (`las_kaarten`), so a deploy never touches them; back up the database, not the repository. A row with the code of a built-in card replaces that card. Removed cards stay in the table because a running evening may still hold one. Lengths per field are in `KAART_VELDEN`: that is what fits on a small phone. Only works behind the /preview password, and shows that login everything on `inschrijvingen.html` too, so never give it to a writer: the page has a button that copies a brief, and the owner pastes the texts.
- **Built-in cards**: `api/kaarten/romy.php`, a plain list per round; the comment at the top explains how to add one. A code, once used, keeps its card: browsers remember codes so the next evening starts with unseen cards. A new place for round 4 also needs a drawing in `plek.js` (and its name in `KAART_TEKENINGEN`): only the place or object in gold lines, never people. Everything is prewritten, playing costs nothing.
- Two cards for one place (bank and bank2) share a name and are one tile in round 4 (`place()` in `api/samen.php`): choosing the tile chooses both cards, and the second card comes after every other place had one.
- Pairing: a link that works once, or a short code, both for one hour. Each phone gets its own token (hashed in the database). No account needed; only the buyer has one. While the site is locked, the partner's phone needs the /preview login too.
- Privacy: only a place both chose is dealt, and now and then Romy holds one back, so a missing card proves nothing. Never show how many are left, or what the other chose. Loose choices are removed as soon as they are used, the evening two days after the last tap.
- Round 1 is free. One evening costs € 7,99 once (`AVOND_CENTEN` in `api/samen.php`, `kassa-pagina.js` and the text in `samen.js`), through the normal till; it adds no vonken and nothing to the AI pot. De gouden sleutel includes one evening a month. An evening from a test payment stops counting once the till is real. "Alle acht" is shown but not for sale until all eight are written.
- Round 4 (the position cards) has its own switch for the owner on `preview/inschrijvingen.html`, stored in `las_schakelaars`. Like the list there, it only works behind the /preview password.
- Test: with the setup from Payments, `php .github/tests/samen.php http://localhost:8099/preview/ /path/mail_file`.

- **Card box** (31 December 2026): six hours after the goodbye, reopening the page (state `donker`, field `stap`: vraag, kies, leg, leeg, nee) lets Romy ask each phone separately whether to keep cards. Only after two yeses may each pick, and only cards both picked go into `las_dozen` (two names, card codes; now and then Romy holds one back). Each phone makes its own random key (`las-doos` in the browser); the server stores only the hash and no account. The next evening the start screen shows the box (`wat: doos`). The box joins an evening only if both phones bring a key of the same box: its cards are then placed among the top three of every pile and are wine red. Either partner alone can take out a card or wipe everything. A box not opened for a year is deleted (`DOOS_BEWAREN`, and `clean_up()` in `lib.php`). This replaces the old "which card may come back".
- **Holding together** (31 December 2026): when both chose round 4 the game goes to `houd` first. Each phone reports a finger on the card about twice a second (`actie: houd`); the server opens round 4 once both held for `AVOND_VOL` at the same time, and treats a phone that is silent for `AVOND_STIL` as let go. "Liever iets rustigers" (`rustig`) brings both back to choosing. The filling of the card on screen is only a picture; the server decides.
- **Cards in 3D** (31 December 2026): `samen3d/tafel.js` (three.js 0.188.0, own code) shuffles, deals, gathers and hands out the cards of every round on top of the normal buttons, `samen3d/houd.js` draws the card that fills with light, `samen3d/doos.js` the card box. They are fetched when an evening starts, at round 4, and when the box is shown; three.js itself is the shared `samen3d/drie-*.js`. Without WebGL, with reduced motion or when loading fails the buttons simply appear. Build after a change in `samen3d/bron/`: `npx esbuild tafel=preview/samen3d/bron/tafel.js houd=preview/samen3d/bron/houd.js doos=preview/samen3d/bron/doos.js --bundle --splitting --chunk-names=drie-[hash] --minify --format=esm --target=safari15 --outdir=preview/samen3d` (remove the old `drie-*.js`), then raise `VERSIE` and the `?v=` of `samen.js`.
- Look: `samen-spel.css` loads last on `samen.html` and holds the green look of 30 December 2026. It follows `data-st`, `data-ik` and `data-hoe` on `#tel`, which `samen.js` sets. No candles: the two minutes of round 3 are a gold circle, in the code still called `kaars`.

- Phone on its side: the last block of `samen-spel.css` (game) and of `uitleg/rits.css` (explainer), both for screens at most 500 px high.
- iPhone check: `.github/workflows/iphone.yml` (Actions, "Test op iPhone", Run workflow) touches the explainer and the start of the game in real Safari on simulated iPhones; screenshots are in the log, see `beelden.sh`. It publishes nothing.

## Explainer pages (uitleg)
- `preview/voor-stellen.html` explains "Avond voor drie" to couples: two 3D phones play the evening in nine steps while the visitor scrolls. `preview/spellen.html` is a short overview of all four games. Linked from the homepage (menu, `#samen`, below the prices) and from the start screen of the game. An invited partner takes the invitation along (`#kom=`), so the buttons there lead back to the same evening. Both use `preview/uitleg/uitleg.css` and `uitleg.js`; raise their `?v=` after a change.
- `voor-stellen.html` also loads `uitleg/rits.css` and `rits.js` (30 December 2026): the golden zip that opens by hand or by scrolling, one giant word per step (`W`), one large phone in front on small screens, and the ring of position cards. They only change the look; steps and choices stay in `uitleg.js`. Without WebGL or with reduced motion the zip is left out.
- The game itself is not touched. The cards shown are examples written for this page, not cards from the game. The text describes the real rules and prices, so change it here too when the rounds, the price or the free part change. When round 4 is switched off on `inschrijvingen.html`, this page still mentions it.
- In `uitleg.js`, `T` holds the moments per step (sets `data-b`), scrolling sets `data-s`, and the CSS does the rest. `.podium` must not catch taps: its flat plane lies in front of turned phones.
- Nothing a visitor taps here is sent or stored, and there is no Analytics on these pages.

## Remembering (31 December 2026, all eight)
- After an evening a logged-in customer picks what the companion may still know next time: hold a sentence until it is gold. Default is nothing. The next visit starts at a place of their own ("terug"), where they come back to it. All prewritten, no AI, no cost.
- Stored in `las_weet`: account, companion and the id of OUR sentence (`group.sentence`, such as `drink.wijn`), never typed text and never the conversation. One sentence per group. Removed after a year (`WEET_TIJD`), per sentence or all at once in the account, and when the switch there goes off (`las_users.weet_uit`; she then stops asking).
- A sentence can say something about sexual preference, so choosing it is separate consent; its version is `WEET_TOESTEMMING` in `api/weet.php`. Change that date when the text on the screen (`onthoud.js`) or `privacy.html#onthouden` changes.
- Texts: `avond/sophie-morgen.json` (`zinnen`: `weet` = what the customer sees, `zeg` = how she comes back to it, `a` = answers, `alvast` = when it is still the same day; `{Toen}` becomes "Van gisteren" and so on). `morgen.*` sentences ("tomorrow you have a talk") are deleted once she has asked. Do not rename an id that customers have; removing one hides it.
- In `avond/sophie.json` an option gets `bewaar` with the id; `eens` marks a question she skips when she already knows the answer, then saying `al`. The numbers in `standen` are step numbers: shift them when adding a step (`.github/tests/chat.php` uses them too).
- Every companion has one `eens` question of their own (Sophie drink, Romy kruk, Malik muziek, Amara stof, Ravi snack, Yuna horen, Mateo bankje, Samira geur) and the `morgen` question. The first group in `volgorde` is the greeting; it is used again on every return. At most four groups, or the choosing screen no longer fits a small iPhone. Never mention an id in one file only: `<id>.json` (`bewaar`) and `<id>-morgen.json` (`zinnen`) must match.
- The live AI does not get these sentences. Telling it needs new consent text first.
- Code: `onthoud.js` + `onthoud.css` (own names with `k-`; `kamer.css` has a global `.weg`), `kamer.js` (place `terug`), `api/weet.php`, account in `gang/binnen.js` (`#weet`).

## Page "Waarom LoveAndSex" and the footer (31 December 2026)
- `preview/waarom.html` + `preview/waarom/`: why this is not the same as making your own companion in an AI chat. Linked from the menu (`menu.js`) and the footer. `waarom.js`: the empty box you pull open (`OOG` is the crop on the eyes), the prompt (`STUK`), eight answers (`ACHT`), what we keep and forget, the two halves (`PLEK`). `huis.js`: scrolling drives the same 3D corridor as the account (`gang/wereld.js`, `gang/licht/`); without WebGL `gang/stil.webp` stays.
- The name typed there stays in the page and is not stored. No Analytics on this page.
- Colours: dark wine red like the homepage, on request (31 December 2026). Do not make it white again.
- The text promises only what exists: the account keeps name, door, mood, vonken, purchases and maximum, and message counts only with consent. companions remember chosen sentences (see "Remembering"). Change the comparison, "Ze onthoudt wat jij wilt" and the questions when live chat, remembering or a price changes.
- Footer: `voet.css` + `voet.js` (everything under `.las-voet`), the HTML is the same `<footer class="las-voet">` in `index`, `companions`, `favorieten`, `privacy`, `voorwaarden`, `18plus`, `spellen`, `voor-stellen`, `waarom` and `dashboard`: change it in all ten. The Cookies button is only on pages that load `cookies.js`. Signed in, `voet.js` replaces "Inloggen" and "Maak je sleutel" (`data-las`, `data-t`). The login page, games, rooms and till keep no big footer on purpose.

## Private page
`plan/` is a private page outside `/preview`, not linked anywhere and not for search engines. Its content is encrypted in `inhoud.bin` and opens only in the browser with a code. This repository is public: never commit the readable source, the code or a description of the content. Both are kept in the project's own files, with the script that builds `inhoud.bin`. To withdraw access, build it again with a new code.

## Depth design (diepte)

Live on `/preview` since 26 December 2026: homepage, account, dashboard with profile, rooms and the start of "Avond voor drie". Everything is in `preview/diepte/`: one stylesheet per page that loads last, small scripts and `beeld/` (our own 3D renders). The pages underneath did not change: forms, games, server calls and routes are untouched. The homepage left this layer on 30 December 2026, the account and the dashboard on 31 December 2026.

- Going back: revert the pull request, or remove the `diepte/` lines from the page. No settings or environment variables are involved.
- After changing a file in `diepte/`, raise its `?v=` in the page.
- The candle on the dashboard shows how many vonken are left (`--c`). Candles appear only where they mean something, that is a wish of the owner.
- Games and cards get no rules here. In `kamer.css` never style `.spel`, `.kaarten`, `.krt`, `.mee` or `.gooi`.
- The gold 3D heart was removed on 27 December 2026 at the owner's request. Do not bring it back.
- Blender scripts, the heart source and the before/after examples are kept in the project files (`ontwerp/3d-2027/`), not on the server.

## Version 3 look (v3)

Live on `/preview` since 27 December 2026, as one layer on top of ten pages (homepage, profiles, rooms, first meeting, blind date, Avond voor drie, account, dashboard, till, favourites). Everything is in `preview/v3/`: `v3.css` (all rules start with the class `v3` on `<html>`), `v3.js` (light, small phones, flying hearts) and `beeld/`. No settings, environment variables or database changes.

- The scripts of the games, forms, till and server calls did not change.
- `v3.js` reads the page name from `data-pagina` on `<html>`. It keeps still with reduced motion.
- The account and the dashboard left this layer on 31 December 2026.
- After changing a file in `v3/`, raise its `?v=` in the ten pages.
- Going back: revert the pull request. Or remove `class="v3"`, the `v3.css` line and the `v3.js` line from a page.

## Important
- AI companions are fictional adult characters.
- Never commit API keys, passwords, database credentials, private user data, or chat logs.
- Age confirmation is a lightweight front-end notice, not robust age assurance or legal compliance.
- No real payments: live Stripe keys do nothing without `pay_live`, which needs the owner's explicit approval. The AI provider is off until a key is set on the server.


## Companion preview

Profiles: `preview/companions.html?profile=<slug>` with `sophie`, `malik`, `amara`, `ravi`, `yuna`, `mateo`, `samira` and `romy`.

- `companions-data.js`: all companion texts, used by the homepage and the profiles. `color`, `focus` (horizontal crop) and `hello` (first line) are used by the homepage panels.
- `index.html`, `home.css`, `home.js` and `thuis/`: the homepage only (since 30 December 2026; it no longer uses `v3/`, `diepte/` or `merk.css`). Six blocks: a spinning phone from which the eight characters appear, with a short prewritten chat (`thuis/telefoon.js`), "Hoe werkt het?" as a 3D theatre with eight boxes (`thuis/theater/`), the eight characters one at a time, the blind date in the dark, the couples zip (`thuis/rits.js`, same shader as `uitleg/rits.js`) and the prices from `prijzen.js`. Cutout photos are in `thuis/beeld/`. Sophie's photo is not animated: no wink or smile. All replies are prewritten. The owner pages `inschrijvingen.html` and `kaarten.html` are not linked from the footer. The other games, and the evening stories are on `spellen.html`. Keep one gold button per block.
- `thuis/telefoon.js` is built from `thuis/telefoon-bron/` (three.js 0.188.0, own code). After a change: `npm i --no-save three@0.188.0 esbuild`, then `npx esbuild preview/thuis/telefoon-bron/main.js --bundle --minify --format=iife --target=safari15 --loader:.svg=dataurl --outfile=preview/thuis/telefoon.js`, and bump `?v=` in `index.html`. Photos are in `thuis/telefoon/`. Without WebGL the banner shows Sophie's still photo and the same link. To undo the banner, revert the pull request that added it; that also brings back the cloth.
- The theatre lamp (31 December 2026) is `thuis/theater-bron/lamp.js`: it swings to the chosen box, the name plate and the curtain. `SPOT` gives its light to the walls, curtains, photos and plate in `theater.js`.
- `thuis/theater/`: the four steps (`#hoe-werkt-het`, also the target of "Hoe werkt het?" in the menu). `stappen.js` and `theater-*.js` are built from `thuis/theater-bron/` (three.js 0.188.0, own code and own 3D model): remove the old `theater-*.js`, then `npx esbuild stappen=preview/thuis/theater-bron/main.js --bundle --splitting --minify --format=esm --target=safari15 --loader:.bin=binary --chunk-names=theater-[hash] --outdir=preview/thuis/theater`, and raise `?v=` in `index.html`. The large part is only fetched when the visitor comes near the block. Texts: `mensen.js` (questions and answers) and `index.html`. Photos come from `images/avond/`, `images/galerij/` and `thuis/telefoon/`. Without WebGL the block shows a still image with the four steps below it. The name typed in step 3 stays in the browser and is not sent or stored.
- `app.js`: age notice, favourites, cards and, signed in, the four own links (Vanavond, Personages, Samen, Profiel): on top on a computer, as a bar at the bottom on a phone.
- `menu.js` + `menu.css` + `menu/`: the menu with photos, one source for all pages with a `.burger` in the header. Computer: names on the left, every name has its own full-screen scene (the zip of "Voor stellen" uses `thuis/rits.js`). Phone: five photo strips, side by side when tilted. The names and links are in `REGELS`; the target of "Hoe werkt het?" is `HOE`. The links in the header itself are plain HTML in each page. The games, rooms, till and login page have no menu on purpose. Raise the `?v=` after a change.
- `favorieten.html` and `favorieten.js`: the visitor's saved favourites, read from localStorage. The heart with the counter in every header comes from `app.js`.
- `companions.js`: the profile page.
- `images/kamers/`: rendered door (five angles), door leaf, candle table and key. Used by the homepage, the games, the account pages and the dashboard.
- `gesprekken.js`: the longer scripted conversations, continuing from `opening` and `replies` in `companions-data.js`, and the follow-up of the homepage chat with Sophie.
- `verhalen.js`: one choose-your-path evening per companion, used on the profiles and linked from `spellen.html`.
- `galerijen.js`: photo galleries with a short message per photo, shown on the profile. Companions without an entry show no gallery. Files go in `preview/images/galerij/`.
- `styles.css`: styling of the profile, account and terms pages.

To replace a portrait, put the files in `preview/images/companions/` and update `photo` in `companions-data.js` (size, crop position and srcset).
