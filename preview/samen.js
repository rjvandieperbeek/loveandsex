/* Avond voor drie: het scherm van één telefoon. De server (api/samen.php) deelt de kaarten uit en vertelt alleen wat deze speler mag zien.
   De kaarten staan in api/kaarten/romy.php en, als de eigenaar ze zelf maakte, in de database (api/kaartenbeheer.php). Hier staat wat Romy tussendoor zegt, en hoe alles eruitziet.
   In deze browser: las-samen-tafel (de sleutel van de lopende avond) en las-samen (codes van kaarten die al langskwamen, zodat een volgende avond anders is)
   en las-doos (de sleutel van de kaartendoos, als ze er samen een hebben). */
(() => {
/* De tekeningen bij de standjeskaarten staan in plek.js. */
const PLEK = { ...window.LAS_PLEK, ...window.LAS_BEELD };

const RONDES = { 2: ["Doen of de waarheid", "Bekennen of bewijzen"], 3: ["Op het randje", "Langer, dichterbij, minder aan"], 4: ["De standjeskaarten", "Ieder de helft van de kaart"], 0: ["Genoeg voor vanavond", "Ook een goed einde"] };
const FOTO = { start: "romy", kom: "romy", wacht: "romy", klopt: "romy", rand: "romy-sleutel", kaars: "romy-sleutel", doos: "romy", houd: "romy-sleutel", plekken: "romy-sleutel", half: "romy-sleutel", op: "romy-sleutel", afscheid: "romy-sleutel", donker: "romy-sleutel" };

const $ = (q) => document.querySelector(q), vloer = $("#vloer"), tel = $("#tel");
const lees = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const zet = (k, v) => { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch { /* opslag uit */ } };
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const voorbeeld = location.hash === "#voorbeeld" && parent !== window;
let tafel = lees("las-samen-tafel"), V = null, scherm = "start", fout = "", aanbod = null, bezig = false, hoe = false, mag = new Set(), html = "", kaarsTot = 0;
/* De kaartendoos op het beginscherm: B is wat erin ligt, blad is waar je kijkt. */
let B = null, blad = "dicht", open = null;
const uitnodiging = () => location.hash.match(/^#kom=([0-9a-f]{32})$/)?.[1];

const api = async (wat, data = {}) => {
  try {
    const r = await fetch("api/index.php?do=samen", { method: "POST", headers: { "Content-Type": "application/json", "X-LAS": "1" }, body: JSON.stringify({ wat, ...data }) });
    return await r.json();
  } catch { return { ok: false, error: "offline", message: "Er is even geen verbinding. Probeer het zo nog eens." }; }
};

/* ---------- Bouwstenen ---------- */
const zeg = (t) => `<p class="zeg">${t}</p>`, stil = (t) => `<p class="stil">${t}</p>`;
const knop = (doe, t, soort = "hout", extra = "") => `<button type="button" class="${soort}" data-doe="${doe}" ${extra}>${t}</button>`;
const rij = (...k) => `<div class="rij">${k.join("")}</div>`;
const links = (...k) => `<div class="links">${k.join("")}</div>`;
const link = (doe, t) => `<button type="button" data-doe="${doe}">${t}</button>`;
const wacht = (t) => zeg(t) + `<p class="wacht"><i></i>${ander()} is nog bezig</p>`;
const naam = (p) => esc(V.namen[p]), ander = () => naam(V.ik === "n" ? "d" : "n");
const teken = (id) => PLEK[id] ? `<svg viewBox="0 0 200 112" aria-hidden="true">${PLEK[id]}</svg>` : "";
const kaart = (t, id) => `<button type="button" class="kaart${id ? " groot" : ""}${V.wijn ? " wijn" : ""}" aria-label="Geheime kaart. Houd vast om te lezen."><span class="om"><span class="rug"><b>Houd vast</b></span><span class="papier${id ? " foelie" : ""}">${id ? teken(id) : ""}<span>${esc(t)}</span></span></span></button>`;
const gelezen = (t = "Gedaan") => knop("klaar", t, "hout", "data-na-lezen disabled");
const kaars = (c = "") => `<div class="kaars ${c}" aria-hidden="true"><i class="was"><i class="vlam"></i></i></div>`;
const veld = () => `<label>Hoe heet je vanavond?<input id="naam" value="${esc(uitnodiging() && lees("las-doos")?.naam || "")}" maxlength="16" autocomplete="given-name" required></label>`;
const vraag = (t) => `<div class="papier vraag vliegt" data-van="boven"><span>${esc(t)}</span></div>`;
const tegel = ([id, n, t, w], extra) => `<button type="button" class="${w ? "wijn" : ""}" ${extra}>${teken(t)}<span>${esc(n)}</span></button>`;
const doosVak = '<div class="doos"><canvas aria-hidden="true"></canvas></div>';
const hoeveel = (n) => n === 1 ? "Eén kaart" : `${["", "", "Twee", "Drie", "Vier", "Vijf", "Zes"][n] || n} kaarten`;
const akkoord = `<p class="klein">Je partner ziet nooit wat jij apart kiest. Je keuzes worden na het afscheid gewist, en de hele avond na twee dagen. Met de knop vind je dat goed. <a href="privacy.html#samen">Meer hierover</a></p>`;

/* De uitleg. Wie is uitgenodigd neemt de uitnodiging mee, zodat de knop daar weer hier uitkomt en niet bij een nieuwe avond. */
const uitleg = () => `<a href="voor-stellen.html${uitnodiging() ? "#kom=" + uitnodiging() : ""}">Bekijk hoe het werkt</a>`;

/* De doos op het beginscherm. Eén van de twee mag alles, zonder de ander. */
const doosBlad = () => {
  const o = esc(B.namen[B.ik === "n" ? "d" : "n"]), n = B.kaarten.length;
  if (blad === "bekijk") {
    const k = B.kaarten.find(([id]) => id === open);
    return zeg("Van jullie. Tik een kaart aan om hem terug te lezen.") + `<div class="plekken" style="--k:${Math.min(3, n)}">${B.kaarten.map(([id, naam, t]) => tegel([id, naam, t, true], `data-lees="${id}" aria-pressed="${id === open}"`)).join("")}</div><div class="lees-kaart" aria-live="polite">${k ? `<div class="papier">${esc(k[3] || "Deze lees je pas als ik hem deel. Ieder de helft.")}</div>${links(link("eruit:" + k[0], "Haal deze eruit"))}` : stil("Een kaart eruit halen mag jullie allebei. Zonder uitleg.")}</div>` + knop("blad:dicht", "Doe de doos dicht");
  }
  if (blad === "zeker") return doosVak + zeg("Alles weg, ook jullie namen?") + stil(`Op allebei de telefoons, en voorgoed. ${o} hoeft niet mee te tikken.`) + `<p class="fout" role="alert">${esc(fout)}</p>` + rij(knop("blad:dicht", "Toch bewaren"), knop("gooi", "Gooi alles weg"));
  if (blad === "weg") return doosVak + zeg("Weg. Ik weet van niets.") + stil("Er is niets van jullie bewaard.") + knop("begin", "Een nieuwe avond");
  return doosVak + zeg(`Daar zijn jullie weer. ${hoeveel(n)} ${n === 1 ? "ligt" : "liggen"} klaar.`) + `<p class="fout" role="alert">${esc(fout)}</p>` + knop("schud", "Schud ze ertussen", "goud") + links(link("blad:bekijk", "Bekijk hem"), link("begin", "Zonder doos"), link("blad:zeker", "Gooi alles weg")) + `<p class="klein">Hiermee nodig je ${o} uit. Je bent 18+ en vindt goed dat we de avond twee dagen bewaren. <a href="privacy.html#samen">Meer hierover</a></p>`;
};
/* De ochtend erna. */
const ochtend = () => {
  const o = ander();
  switch (V.stap) {
    case "vraag": return doosVak + (V.ja[V.ik] ? zeg(`Jouw naam staat erop. Nu ${o} nog.`) + `<p class="wacht"><i></i>${o} denkt na</p>` + links(link("nee", "Toch maar niet"))
      : zeg("Goed geslapen? Zal ik jullie beste kaarten bewaren?") + stil(`Alleen jullie namen en de kaarten die jullie allebei kiezen. Weggooien kan altijd, en één van jullie is genoeg.${lees("las-doos") ? " Jullie vorige doos maakt er plaats voor." : ""}`) + rij(knop("nee", "Liever niet"), knop("ja", "Ja, bewaar ze", "goud")));
    case "kies": return V.gekozen ? doosVak + wacht("Ik leg ze naast elkaar.")
      : zeg(V.erbij ? "Goed geslapen? Welke mogen erbij? Zeg het alleen tegen mij." : "Welke waren goed? Zeg het alleen tegen mij.") + `<div class="plekken">${V.kaarten.map((k) => tegel(k.slice(0, 3), `data-plek="${k[0]}" aria-pressed="${mag.has(k[0])}"`)).join("")}</div>` + stil("Alleen wat jullie allebei kiezen, gaat in de doos.") + knop("bewaar", mag.size ? "Klaar" : "Geen van deze", mag.size ? "goud" : "hout");
    case "leg": return doosVak + zeg(`${hoeveel(V.aantal)}. De rest houd ik voor me.`) + stil("Mis je er een? Soms houd ik er zelf een achter.") + links(link("nieuw", "Een nieuwe avond"), '<a href="index.html">Naar de homepage</a>');
    case "leeg": return doosVak + zeg("Deze keer niets. Dat blijft onder ons.") + links(link("nieuw", "Een nieuwe avond"), '<a href="index.html">Naar de homepage</a>');
  }
  return doosVak + zeg("Dan bewaar ik niets. Ook goed.") + stil("De avond verdwijnt vanzelf, zoals altijd.") + links(link("nieuw", "Een nieuwe avond"), '<a href="index.html">Naar de homepage</a>');
};

const inhoud = () => {
  if (scherm === "doos") return B ? doosBlad() : zeg("Even de doos pakken.");
  if (scherm === "start") return `<h1>Avond voor drie</h1><p class="lees">Romy ontvangt jullie allebei, ieder op je eigen telefoon.</p><form data-form="maak">${veld()}<p class="fout" role="alert">${esc(fout)}</p><button class="goud">Ik ben 18+ en nodig mijn partner uit</button></form>${akkoord}${links(uitleg(), link("code", "Ik heb een code"), lees("las-samen") ? link("vergeet", "Vergeet wat we speelden") : "")}`;
  if (scherm === "kom") return `<h1>${uitnodiging() ? "Romy wacht op je" : "Je hebt een code"}</h1>${uitnodiging() ? '<p class="lees">Vanavond zijn jullie met z’n drieën. Meedoen is gratis, en je hebt geen account nodig.</p>' : ""}<form data-form="kom">${uitnodiging() ? "" : '<label>De code van je partner<input id="code" maxlength="24" autocomplete="off" autocapitalize="characters" placeholder="GEMBER 2718" required></label>'}${veld()}<p class="fout" role="alert">${esc(fout)}</p><button class="goud">Ik ben 18+ en kom erbij</button></form>${akkoord}${links(uitleg(), link("begin", "Zelf een avond beginnen"))}`;
  if (!V) return zeg("Even de deur openen.");
  const o = ander();
  if (V.pauze) return V.klaar ? wacht("Goed. We gaan verder zodra jullie het allebei willen.") : zeg("Even pauze. Niemand hoeft te zeggen waarom.") + rij(knop("stop", "Hier stoppen"), knop("verder", "Verder"));
  switch (V.st) {
    case "wacht": return zeg("Stuur je partner de link. En doe daarna alsof er niets is.") + knop("deel", "Stuur de link", "goud") + `<div class="code"><small>Of laat deze code intikken op loveandsex.nl</small><b>${esc(tafel.code || "")}</b></div><p class="wacht"><i></i>Je partner is er nog niet</p>` + links(link("nieuw", "Begin opnieuw"));
    case "klopt": return V.ik === "n" ? zeg(V.doos ? `${o} klopt aan. Ik schud jullie kaarten ertussen. Rood is van jullie.` : V.doos === false ? `${o} klopt aan, maar zonder de sleutel van jullie doos. Dan blijft die vanavond dicht.` : `${o} klopt aan. Zijn jullie er klaar voor?`) + knop("begin", "Laat binnen", "goud") + links(link("nieuw", "Dit is niet mijn partner")) : wacht(`Dag ${naam(V.ik)}. Ik zeg even dat je er bent.`);
    case "plagen": return V.klaar ? wacht(`Mooi. Nu geen gezicht trekken, ${naam(V.ik)}.`)
      : zeg(V.geruild ? "Geruild. Daar hoor je mij niet over." : `Daar ben je. Deze is alleen voor jou, ${naam(V.ik)}.`) + kaart(V.tekst) + rij(V.geruild < 2 ? knop("ruil", "Andere kaart") : knop("klaar", "Sla over"), gelezen());
    case "stemmen": return V.klaar_stem ? wacht("Ik schrijf het op.") : zeg("Kaarten op tafel. Wie heeft gewonnen?") + `<div class="twee">${["n", "d"].map((p) => `<figure class="papier open vliegt" data-van="${p === V.ik ? "onder" : "boven"}"><span>${esc(V.kaarten[p])}</span><figcaption>${naam(p)}</figcaption></figure>`).join("")}</div>` + rij(knop("stem:n", naam("n")), knop("stem:d", naam("d")));
    case "winnaar": return zeg(V.munt ? `Jullie zijn het niet eens. Dan beslist mijn munt. ${naam(V.wint)} dus. Nee, je mag hem niet zien.` : `${naam(V.wint)} dus. Die mag straks beginnen.`) + knop("door", "Verder", "goud");
    case "kassa": return V.ik === "d" ? zeg("Ik schenk nog iets in. Praten jullie even.") : !aanbod ? zeg("Zal ik nog even blijven?")
      : `<h2>Zal ik nog even blijven?</h2><div class="bon"><div class="ja"><span><b>Eén avond met Romy</b><small>Alle rondes, voor jullie samen. Je betaalt één keer en speelt zo vaak je wilt.</small></span><strong>${aanbod.cadeau ? "cadeau" : "€ 7,99"}</strong></div>${aanbod.cadeau ? "" : '<div><span><b>Alle acht</b><small>Te koop zodra ze alle acht klaar zijn.</small></span><strong>€ 24,99</strong></div>'}</div>${aanbod.cadeau ? stil("Hoort bij De gouden sleutel: elke maand één avond.") + knop("cadeau", "Neem hem aan", "goud") : knop("betaal", "Romy mag blijven", "goud")}<p class="fout" role="alert">${esc(fout)}</p>${links(link("stop", "Hier stoppen is ook goed"))}${aanbod.ingelogd || aanbod.cadeau ? "" : '<p class="klein">Alleen wie koopt, heeft een account nodig. Daar blijft de avond staan.</p>'}`;
    case "kies": return V.gekozen ? wacht("Genoteerd. Ik begin bij de rustigste van jullie twee.") : zeg(V.rustig ? "Goed. Dan wordt het iets anders. Waar heb je zin in?" : V.opnieuw ? "En nu? Zeg het alleen tegen mij." : "Licht aan, deur op slot. Waar heb je zin in?") + `<div class="lijst">${V.rondes.map((r) => knop("kies:" + r, `<b>${RONDES[r][0]}</b><small>${RONDES[r][1]}</small>`)).join("")}</div>`;
    case "tod": {
      const ik = V.beurt === V.ik;
      if (!V.soort) return ik ? zeg(`${naam(V.ik)}, jij bent. Praten of doen? Pak een kaart.`) + `<div class="plekken groot-twee">${tegel(["", "De waarheid", "praat"], 'data-doe="soort:waarheid"')}${tegel(["", "Doen", "doen"], 'data-doe="soort:doen"')}</div>` : zeg(`${o} kiest. Kijk maar alvast streng.`);
      if (V.soort === "waarheid") return ik ? zeg(`${o} heeft jouw vraag. Kijk op, en eerlijk zijn.`) + knop("anders", "Liever een andere vraag") : zeg(`Lees voor, en kijk ${o} daarbij aan.`) + vraag(V.tekst) + rij(knop("anders", "Andere vraag"), knop("beurt", "Beantwoord", "goud"));
      return zeg(ik ? "Niet praten. Doen." : `${o} heeft een opdracht. Dit is jouw rol.`) + vraag(V.tekst) + rij(knop("anders", "Iets anders"), knop("beurt", "Gedaan", "goud"));
    }
    case "rand": return V.klaar ? wacht("Ik houd de tijd bij.") : zeg(esc(V.regel)) + kaart(V.tekst) + rij(knop("anders", "Andere kaart"), gelezen("Start de tijd"));
    case "kaars": return Date.now() >= kaarsTot ? kaars("uit") + zeg("De tijd is om. Dat betekent niet dat jullie moeten ophouden.") + knop("door", "Verder", "goud") : kaars("brandt") + zeg("Tot de cirkel rond is.") + rij(knop("terug", "Lees opnieuw"), knop("door", "Verder"));
    case "houd": return zeg(HOUDT) + `<button type="button" class="samenkaart" aria-label="Houd vast, tegelijk met ${o}"><canvas aria-hidden="true"></canvas><span class="wie" aria-hidden="true">${["n", "d"].map((p) => `<i>${p === V.ik ? "Jij" : naam(p)}</i>`).join("")}</span></button>` + links(link("rustig", "Liever iets rustigers"));
    case "plekken": return V.klaar ? wacht("Ik zoek de goede kaart erbij. Spreek intussen een stopwoord af.") : zeg(V.plekken.some((k) => k[3]) ? "Waar mag het vanavond? De rode kennen jullie al." : "Waar mag het vanavond? Tik aan wat jij wilt.") + `<div class="plekken">${V.plekken.map((k) => tegel(k, `data-plek="${k[0]}" aria-pressed="${mag.has(k[0])}"`)).join("")}</div>${stil("Wat je overslaat, blijft tussen jou en mij.")}${knop("mag", "Klaar")}`;
    case "half":
      if (hoe) return `<div class="hoe"><h2>${esc(V.naam)}</h2><p>${esc(V.hoe)}</p><p>Doet iets pijn of voelt het niet goed? Dan stop je, zonder uitleg.</p></div>` + knop("hoe", "Terug naar de kaart", "goud") + links(link("genoeg", "Klaar met deze ronde"));
      return V.klaar ? wacht("Ik kijk naar het plafond. Mooi plafond.") : kaart(V.tekst, V.teken) + zeg(esc(V.regel)) + rij(knop("hoe", "Hoe dan?"), gelezen()) + links(link("ruil", "Ruil de helften"), link("anders", "Andere kaart"));
    case "op": return zeg("De rest van mijn kaarten hou ik vanavond zelf. Dat doe ik soms, ook als er nog iets bij zat.") + knop("door", "Verder", "goud");
    case "afscheid": return V.klaar ? kaars("uit") + zeg(`Nu ${o} nog.`) : kaars() + zeg("Ik pak mijn jas. Vanaf hier hebben jullie mij niet meer nodig.") + knop("klaar", "Doe het licht uit", "goud");
    case "donker":
      if (V.stap) return ochtend();
      return `<h2>Leg jullie telefoon maar weg.</h2>${V.morgen ? stil("Morgen heb ik nog één vraag. Open dan deze pagina.") : ""}${links(link("nieuw", "Een nieuwe avond"))}`;
    case "gestopt": return `<h2>Dan doe ik het licht uit.</h2>${stil("Het was gezellig. Tot een andere avond.")}${links(link("nieuw", "Een nieuwe avond"), '<a href="index.html">Naar de homepage</a>')}`;
  }
  return "";
};

/* ---------- De kaarten in 3D (samen3d/) ----------
   Alleen hoe het eruitziet: de knoppen staan er al, de 3D-kaarten landen er precies op. Zonder WebGL, met minder beweging of als het laden mislukt, verschijnen ze gewoon. */
const HOUDT = "Leg allebei je vinger op de kaart. Dan pas deel ik.", VERSIE = "20261231b";
const kalm = matchMedia("(prefers-reduced-motion: reduce)"), vloei = (el) => el.animate?.([{ opacity: .1 }, { opacity: 1 }], 280);
let tafel3d = null, laadt = null, vorig = null, show = 0, dek = null;
const haal = () => laadt ??= import(`./samen3d/tafel.js?v=${VERSIE}`).then((m) => { tafel3d = m.maakTafel(tel, vloer); addEventListener("resize", stopShow); }).catch(() => { /* geen 3D */ });
const stopShow = () => { if (!vorig?.show) return; show++; vorig.show = false; dek = null; tafel3d?.stop(); vloer.classList.remove("deelt", "geeft", "komt"); tel.classList.remove("schudt"); };
/* Speelt één stuk af. Verandert het scherm intussen, dan stopt het en staat alles er meteen. */
const speelAf = async (klas, f) => {
  const s = ++show; vorig.show = true; vloer.classList.add(klas);
  await new Promise((k) => requestAnimationFrame(() => requestAnimationFrame(k)));
  if (s === show) try { await f(() => s === show); } catch { /* dan zonder */ }
  if (s !== show) return;
  vorig.show = false; vloer.classList.add("ligt"); vloer.classList.remove(klas); tel.classList.remove("schudt");
  setTimeout(() => s === show && tafel3d.stop(), 260);
};
/* Wat Romy zegt terwijl ze bezig is: [na zoveel duizendsten, tekst]. Daarna staat er weer wat er stond. */
const praat = async (nog, zinnen, f) => {
  const z = vloer.querySelector(".zeg"), t = z.textContent, zegt = (x) => { if (nog()) { z.textContent = x; vloei(z); } };
  const k = zinnen.map(([ms, x]) => setTimeout(zegt, ms, x));
  try { await f(); } finally { k.forEach(clearTimeout); if (z.isConnected) z.textContent = t; }
};
const metZinnen = (zinnen, f) => speelAf("deelt", (nog) => { tel.classList.add("schudt"); return praat(nog, zinnen, f); });
const SCHUD = [0, "Eerst even schudden."], naar = () => V.ik === "n" ? 1 : -1, ruw = () => V.namen[V.ik === "n" ? "d" : "n"];
const deelt = (...z) => metZinnen([SCHUD, ...z], () => tafel3d.deel());
const elkEen = (zin) => metZinnen([SCHUD, [950, zin], [2500, `Eén voor ${ruw()}. Eén voor jou.`]], () => tafel3d.geef({ schud: true, naar: naar() }));
const ruilt = () => metZinnen([[0, "Even zoeken."]], () => tafel3d.geef());
const geeft = () => speelAf("geeft", () => tafel3d.geef());
const komt = () => speelAf("komt", () => tafel3d.kom());
/* Een stuk dat nog bij het vorige scherm hoort; pas daarna komt het volgende. mag zegt bij welke stand het mag uitspelen. */
const eerst = async (mag, nu, klas, zin, f) => {
  dek = mag; const s = ++show; vorig = { ...vorig, ...nu, show: true };
  vloer.classList.remove("ligt"); vloer.classList.add(klas); vloer.querySelector(".zeg").textContent = zin;
  try { await f(() => s === show); } catch { /* dan zonder */ }
  if (s !== show) return;
  dek = null; vorig.show = false; teken_alles();
  if (V?.st !== "half" && !vorig?.show) tafel3d?.stop();
};
/* Na Klaar gaan de kaarten eerst terug op de stapel. */
const raapt = () => eerst((v) => v.st === "plekken" && v.klaar || v.st === "half" || v.st === "op", { klaar: true }, "deelt", "Ik zoek de goede kaart erbij.", () => tafel3d.raap());
const keurt = () => eerst((v) => v.st === "tod" && v.soort, { soort: V.soort }, "komt", V.soort === "waarheid" ? `Die is voor ${ruw()}.` : "Goed. Even kijken.", () => tafel3d.keur(V.soort === "waarheid" ? 0 : 1, naar()));

/* ---------- De kaartendoos in 3D ----------
   Eén doos die blijft staan terwijl het scherm eromheen verandert. Zonder WebGL staat er een vlak met een gouden rand. */
let D = null, doosHaal = null, doosWas = null;
const even = (ms) => new Promise((k) => setTimeout(k, ms));
const doosNu = () => scherm === "doos" && B ? { stap: blad, n: 1, d: 1, kaarten: B.kaarten.length, namen: B.namen }
  : V?.stap ? { stap: V.stap, n: V.stap === "vraag" ? +V.ja.n : +(V.stap !== "nee"), d: V.stap === "vraag" ? +V.ja.d : +(V.stap !== "nee"), open: V.stap === "kies" ? 1 : 0, kaarten: V.stap === "leg" ? V.aantal : 0, namen: V.namen } : null;
const doosStaat = (q) => q.stap === "weg" ? {} : q;
const valt = (nu, was) => (nu.stap === "leg" || nu.stap === "leeg") && was?.stap === "kies" && !kalm.matches;
const doosTeken = async () => {
  const c = vloer.querySelector(".doos canvas"), nu = doosNu(), was = doosWas;
  if (c && D && JSON.stringify(nu) === JSON.stringify(was)) return;
  doosWas = nu;
  if (!c) { D?.weg(); D = null; return; }
  if (!D) {
    doosHaal ??= Promise.all([import(`./samen3d/doos.js?v=${VERSIE}`), document.fonts.load('italic 500 40px "Playfair Display"').catch(() => {})]);
    try {
      const [m] = await doosHaal; if (!c.isConnected || D) return;
      D = m.maakDoos(c, { namen: [nu.namen.n, nu.namen.d], stil: kalm.matches });
    } catch { /* geen 3D */ }
    if (!D) { c.parentNode.classList.add("plat"); return; }
    D.doek = c; const q = doosNu() || nu;
    if (q.stap !== nu.stap || !valt(nu, was)) { D.zet(doosStaat(q)); return; }
    D.zet({ n: 1, d: 1, open: 1 });
  }
  const nog = () => D && doosWas === nu, zelf = D;
  if (nu.stap === "vraag" && was?.stap === "vraag") { ["n", "d"].forEach((p, i) => { if (nu[p] && !was[p]) zelf.graveer(i); }); return; }
  if (nu.stap === "nee") { ["n", "d"].forEach((p, i) => { if (was?.[p]) zelf.graveer(i, true); }); return; }
  if (valt(nu, was)) { await even(300); if (nog() && nu.kaarten) await zelf.erin(nu.kaarten); if (nog()) await zelf.dicht(); return; }
  if (nu.stap === "weg") { await zelf.open(); if (nog()) await zelf.eruit(); if (nog()) await zelf.dicht(); if (nog()) await Promise.all([zelf.graveer(0, true), zelf.graveer(1, true)]); if (nog()) vloer.querySelector(".doos")?.classList.add("zakt"); return; }
  zelf.zet(doosStaat(nu));
};
/* Twee keer ja: de laatste naam komt erin en het slot springt open. */
const doosOpen = () => { const w = doosWas; doosWas = { ...w, stap: "kies", n: 1, d: 1 }; return eerst((v) => v.st === "donker" && v.stap === "kies", { stap: "kies" }, "leeg", "Allebei. Dan is hij van jullie.", async (nog) => { await Promise.all([w.n ? 0 : D.graveer(0), w.d ? 0 : D.graveer(1)]); if (nog()) await D?.open(); if (nog()) await even(700); }); };
tel.addEventListener("pointerdown", () => { if (tel.classList.contains("schudt")) tafel3d?.sla(); });

/* ---------- Samen vasthouden, voor ronde 4 ----------
   Elke telefoon meldt een paar keer per seconde dat er een vinger op de kaart ligt. De server beslist wanneer ze het samen lang genoeg deden. */
const VOL = 2.1;
let H = null;
const houdStart = () => {
  if (H) return;
  const k = vloer.querySelector(".samenkaart"), z = vloer.querySelector(".zeg"), mij = V.ik === "n" ? 0 : 1, S = { vol: [0, 0], golf: [0, 0], druk: [0, 0], klaar: 0, open: 0, t: 0 };
  const h = H = { k, ik: false, ander: V.ander, los: false, af: 0, sinds: Date.now(), raf: 0, klok: 0, gl: null };
  import(`./samen3d/houd.js?v=${VERSIE}`).then((m) => { if (H !== h) return; h.gl = m.maakHoud(k.querySelector("canvas"), 34); h.gl?.maat(); if (!h.gl) k.classList.add("plat"); }).catch(() => k.classList.add("plat"));
  const woord = () => h.af ? "Goed. Dan deel ik." : h.ik && h.ander ? "Niet loslaten." : h.ik ? `Nu ${V.namen[mij ? "n" : "d"]} nog.` : h.ander ? `${V.namen[mij ? "n" : "d"]} is er al.` : S.vol[0] + S.vol[1] > .25 ? "Samen, anders telt het niet." : HOUDT;
  let v = 0, w = HOUDT;
  const lus = (q) => {
    if (H !== h) return;
    const d = Math.min(.05, (q - v) / 1000 || 0); v = q; S.t += d * (kalm.matches ? .1 : 1);
    [0, 1].forEach((i) => {
      const aan = h.af || (i === mij ? h.ik : h.ander), was = S.vol[i];
      S.vol[i] = Math.min(1, Math.max(0, was + (aan ? d / (h.af ? .5 : VOL) : -d / 1.1)));
      S.druk[i] += ((aan ? 1 : 0) - S.druk[i]) * Math.min(1, d * 9);
      S.golf[i] += ((was === S.vol[i] ? .12 : aan ? .45 : 1) - S.golf[i]) * Math.min(1, d * 4);
    });
    if (h.af) { const e = (q - h.af) / 1000; S.klaar = Math.min(1, e / .4); S.open = e < .35 ? 0 : 1 - (1 - Math.min(1, (e - .35) / .9)) ** 3; }
    k.style.setProperty("--l", `${S.vol[0] * 100}%`); k.style.setProperty("--r", `${S.vol[1] * 100}%`);
    h.gl?.teken(S);
    if (woord() !== w) { w = woord(); z.textContent = w; vloei(z); }
    h.raf = requestAnimationFrame(lus);
  };
  h.raf = requestAnimationFrame(lus);
  houdMeld();
};
const houdStop = () => { if (!H) return; cancelAnimationFrame(H.raf); clearTimeout(H.klok); H.gl?.weg(); H = null; };
/* Eén verzoek tegelijk. Een vinger die net neerkomt of loslaat, gaat zodra het vorige antwoord er is. */
const houdMeld = async () => {
  const h = H; if (!h || h.af || h.bezig || document.hidden) return;
  clearTimeout(h.klok); h.bezig = true;
  const ik = h.ik, id = tafel.id, sleutel = { id, token: tafel.token }, r = await api(ik || h.los ? "doe" : "kijk", ik || h.los ? { ...sleutel, sid: V.sid, actie: "houd", x: ik } : sleutel);
  h.bezig = false;
  if (H !== h || tafel?.id !== id) return;
  if (r.ok) h.los = false;
  if (!bezig) klaar(r);
  if (H !== h || h.af) return;
  if (V.st === "houd") h.ander = !!V.ander && r.ok;
  if (ik || h.ander) h.sinds = Date.now();
  const stilte = Date.now() - h.sinds;
  h.klok = setTimeout(houdMeld, h.ik !== ik || h.los ? 0 : h.ik || h.ander ? 400 : stilte < 9e4 ? 900 : 4000);
};
const houd = (aan) => { if (!H || H.af || H.ik === aan) return; H.ik = aan; if (!aan) H.los = true; else navigator.vibrate?.(8); H.sinds = Date.now(); houdMeld(); };
/* Vol: het slot draait open, het licht komt eruit, en dan pas de kaarten. */
const gaatOpen = () => {
  const h = H; h.af = performance.now(); h.k.classList.add("af"); navigator.vibrate?.([18, 60, 30]);
  setTimeout(() => { if (H === h) h.k.classList.add("weg"); }, kalm.matches ? 500 : 1650);
  setTimeout(() => { if (H !== h) return; houdStop(); teken_alles(); }, kalm.matches ? 600 : 2050);
};

const teken_alles = () => {
  /* Een stuk dat nog loopt, mag uitspelen; pauze en stoppen gaan altijd voor. */
  if (H && scherm === "spel" && V?.st === "plekken" && !V.pauze && !V.klaar) { if (!H.af) gaatOpen(); return; }
  if (dek && scherm === "spel" && V && !V.pauze && dek(V)) return;
  const st = scherm === "spel" ? V?.stap ? "doos" : V?.st : scherm, donker = !!V && !V.pauze && scherm === "spel" && (st === "gestopt" || st === "donker"), foto = FOTO[st] || "romy-kaart";
  if (tel.dataset.foto !== foto) { tel.dataset.foto = foto; $(".ruimte").src = `images/avond/${foto}-ruimte.webp`; $(".lijf").src = `images/avond/${foto}-lijf.webp`; }
  tel.classList.toggle("donker", donker); tel.dataset.st = V?.pauze ? "pauze" : st || ""; tel.dataset.ik = V?.ik || ""; tel.dataset.hoe = hoe ? 1 : ""; tel.dataset.blad = scherm === "doos" ? blad : "";
  const speelt = scherm === "spel" && V && !["wacht", "klopt", "kassa", "donker", "gestopt"].includes(V.st);
  $("#pauze").hidden = !speelt || V.pauze; $(".merk").hidden = speelt;
  const nieuw = inhoud();
  if (nieuw === html) { if (D) doosTeken(); return; }
  const was = vorig, nu = scherm === "spel" && V && !V.pauze ? V : null;
  if (nu && !["donker", "gestopt", "kassa"].includes(nu.st) && !kalm.matches && !voorbeeld) haal();
  const mag3d = tafel3d && was && nu && !kalm.matches && !voorbeeld && !document.hidden;
  if (mag3d && was.st === "plekken" && !was.klaar && nu.st === "plekken" && nu.klaar && !was.show) { raapt(); return; }
  if (mag3d && was.st === "tod" && nu.st === "tod" && !was.soort && nu.soort && was.beurt === V.ik && !was.show && vloer.querySelector(".groot-twee")) { keurt(); return; }
  if (D && was?.stap === "vraag" && nu?.stap === "kies" && !kalm.matches && !document.hidden) { doosOpen(); return; }
  const zelfdeStap = was && nu && was.sid === nu.sid && was.st === nu.st && was.klaar === (nu.klaar || nu.klaar_stem) && was.id === nu.id;
  if (!zelfdeStap) stopShow();
  houdStop();
  const zelfde = html.includes('class="plekken"') && nieuw.includes('class="plekken"');
  html = nieuw; vloer.classList.toggle("rustig", zelfde);
  const hoog = vloer.querySelector(".plekken")?.scrollTop || 0;
  const doos = D?.doek, top = doos?.isConnected ? doos.getBoundingClientRect().top : null;
  vloer.innerHTML = html;
  const plaats = vloer.querySelector(".doos canvas");
  if (doos && plaats) {
    plaats.replaceWith(doos); D.maat();
    const d = top === null ? 0 : top - doos.getBoundingClientRect().top;
    if (d && !kalm.matches) doos.parentNode.animate?.([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.3,.8,.3,1)" });
  }
  doosTeken();
  if (zelfde) vloer.querySelector(".plekken").scrollTop = hoog;
  if (!zelfdeStap) vloer.classList.remove("ligt", "deelt", "geeft", "komt", "leeg");
  vorig = nu && { st: nu.st, sid: nu.sid, klaar: nu.klaar || nu.klaar_stem, id: nu.id, soort: nu.soort, beurt: nu.beurt, stap: nu.stap, show: zelfdeStap && was.show };
  if (nu?.st === "houd") houdStart();
  if (mag3d && nu.st === "plekken" && !nu.klaar && was.st !== "plekken") deelt([950, "Niet meekijken."], [2500, "Deze zijn voor jullie."]);
  if (mag3d && nu.st === "half" && !nu.klaar && !hoe && (was.st !== "half" || was.id !== nu.id)) geeft();
  if (mag3d && nu.st === "plagen" && !nu.klaar) { if (was.st !== "plagen") elkEen("Niet meekijken."); else if (was.id !== nu.id) ruilt(); }
  if (mag3d && nu.st === "rand" && !nu.klaar) { if (was.st === "kies") elkEen("Deze zijn langzamer."); else if (was.st === "rand" && was.id !== nu.id) ruilt(); }
  if (mag3d && nu.st === "tod" && !nu.soort && nu.beurt === nu.ik && was.sid !== nu.sid) deelt([950, "Praten of doen."], [2500, "Jij kiest."]);
  if (mag3d && (nu.st === "stemmen" && !nu.klaar_stem && was.st !== "stemmen" || nu.st === "tod" && nu.tekst && was.id !== nu.id)) komt();
  const w = vloer.querySelector(".brandt"); if (w) { w.style.setProperty("--duur", `${V.duur}s`); w.firstChild.style.animationDelay = `${(kaarsTot - Date.now()) / 1000 - V.duur}s`; }
};

/* ---------- Contact met de server ---------- */
const net = (weg) => { $("#net").hidden = !weg; };
const weg = (tekst) => {
  /* Een sleutel die nog wacht op antwoord: misschien is de doos er toch. Bestaat hij niet, dan zegt de server dat vanzelf. */
  if (tafel?.sleutel && !lees("las-doos")) zet("las-doos", { sleutel: tafel.sleutel, naam: tafel.naam, misschien: true });
  tafel = null; V = null; zet("las-samen-tafel", null); fout = tekst || ""; begin();
};
/* Hebben ze een doos, dan staat die klaar in plaats van het lege beginscherm. */
const begin = () => { if (!lees("las-doos")) { scherm = "start"; return; } scherm = "doos"; B = null; blad = "dicht"; open = null; doos(); };
const doos = async (actie = "", x = "") => {
  const m = lees("las-doos"); if (!m || bezig) return false;
  bezig = true; const r = await api("doos", { sleutel: m.sleutel, actie, x }); bezig = false;
  if (scherm !== "doos") return false;
  if (r.ok && !r.leeg) { B = r; if (m.misschien) zet("las-doos", { sleutel: m.sleutel, naam: r.namen[r.ik] }); }
  else if (r.ok || r.error === "weg") { zet("las-doos", null); if (r.ok) { blad = "weg"; } else { scherm = "start"; if (!m.misschien) fout = r.message; } }
  else if (B) fout = r.message; else { scherm = "start"; fout = "De doos wil even niet open. Ververs de pagina om het nog eens te proberen."; }
  teken_alles(); return r.ok;
};
const neem = (z) => {
  if (V && z.rev < V.rev) return;
  if (!V || z.sid !== V.sid) { hoe = false; if (z.st !== "plekken") mag.clear(); }
  if (z.st === "kaars" && (!V || V.st !== "kaars" || V.sid !== z.sid)) kaarsTot = Date.now() + z.rest * 1000;
  V = z; scherm = "spel";
  /* Alleen codes van kaarten, geen tekst. Hiermee krijgt een volgende avond andere kaarten. */
  const m = lees("las-samen") || { gehad: [], boven: null };
  if (z.id && !m.gehad.includes(z.id)) { m.gehad.push(z.id); zet("las-samen", m); }
  /* Ligt er iets in de doos, dan is de sleutel van deze telefoon voortaan geldig. */
  if (tafel.sleutel && ["leg", "leeg", "nee"].includes(z.stap)) {
    if (z.stap === "leg") { const oud = lees("las-doos"); zet("las-doos", { sleutel: tafel.sleutel, naam: z.namen[z.ik] }); if (oud) api("doos", { sleutel: oud.sleutel, actie: "wis" }); }
    delete tafel.sleutel; zet("las-samen-tafel", tafel);
  }
  if (z.st === "kassa" && z.ik === "n" && !aanbod) opendeur("open");
};
const klaar = (r) => { bezig = false; net(r.error === "offline"); if (r.ok && r.zie) neem(r.zie); else if (r.error === "weg") weg(r.message); teken_alles(); };
const kijk = async () => {
  if (!tafel || scherm !== "spel" || bezig || H || document.hidden) return;
  const id = tafel.id, r = await api("kijk", { id, token: tafel.token, rev: V?.rev ?? null });
  if (tafel?.id === id && !bezig) klaar(r);
};
const speel = async (actie, x) => { if (bezig) return; bezig = true; klaar(await api("doe", { id: tafel.id, token: tafel.token, sid: V.sid, actie, x })); clearTimeout(klok); klok = setTimeout(tik, 1500); };
const opendeur = async (wat) => {
  const r = await api(wat, { id: tafel.id, token: tafel.token });
  if (r.ok && !r.open) aanbod = r; else if (!r.ok) { aanbod = aanbod || { ingelogd: false }; fout = r.message; }
  if (wat === "open" && r.ok && !r.open && !r.cadeau) window.LAS_TEL?.("prijs", "avond");
  klaar(r);
};
/* Vaak kijken zolang er iets gebeurt, rustiger als het lang stil is. */
let laatst = Date.now(), klok;
const tik = async () => {
  const rev = V?.rev; await kijk(); if (V?.rev !== rev) laatst = Date.now();
  if (V?.st === "kaars") teken_alles();
  const stilte = Date.now() - laatst;
  klok = setTimeout(tik, V && (V.st === "gestopt" || V.st === "donker" && !["vraag", "kies"].includes(V.stap)) ? 30000 : stilte < 9e4 ? 1500 : stilte < 6e5 ? 4000 : 15000);
};
const wakker = () => { if (document.hidden) { houd(false); return; } houdMeld(); laatst = Date.now(); clearTimeout(klok); tik(); };
document.addEventListener("visibilitychange", wakker);

/* ---------- Knoppen ---------- */
const deel = async () => {
  const tekst = "Vanavond zijn we met z’n drieën. Romy wacht op je.";
  if (navigator.share) { try { await navigator.share({ text: tekst, url: tafel.link }); return; } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(`${tekst} ${tafel.link}`); vloer.querySelector('[data-doe="deel"]').textContent = "Gekopieerd. Plak hem in een bericht."; } catch { vloer.querySelector('[data-doe="deel"]').textContent = "Gebruik de code hieronder"; }
};
const eigen = {
  code() { scherm = "kom"; fout = ""; }, begin() { history.replaceState(null, "", location.pathname); scherm = "start"; fout = ""; },
  vergeet() { zet("las-samen", null); }, hoe() { hoe = !hoe; },
  blad(x) { blad = x; open = null; fout = ""; }, eruit(x) { open = null; return doos("eruit", x); }, gooi() { return doos("wis"); },
  async schud() {
    const m = lees("las-doos"), r = await aan(true, { naam: B.namen[B.ik], volwassen: true, doos: m.sleutel });
    if (!r.ok) { fout = r.message; if (r.error === "weg") { zet("las-doos", null); scherm = "start"; } return; }
    if (D && !kalm.matches) { vloer.querySelector(".zeg").textContent = "Kom maar."; vloer.classList.add("leeg"); await D.open(); await D?.eruit(); }
    binnen(r, true);
  },
  ja() { tafel.sleutel = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join(""); tafel.naam = V.namen[V.ik]; zet("las-samen-tafel", tafel); return speel("ja", tafel.sleutel); },
  async nieuw() { if (V && ["wacht", "klopt"].includes(V.st) && V.ik === "n") await api("doe", { id: tafel.id, token: tafel.token, sid: V.sid, actie: "stop" }); aanbod = null; weg(); },
  deel, cadeau() { return opendeur("cadeau"); },
  betaal() { window.LAS_TEL?.("gekozen", "avond"); try { sessionStorage.setItem("las-kassa", JSON.stringify({ wie: "romy", avond: true })); } catch { /* opslag uit */ } location.href = aanbod.ingelogd ? "kassa.html" : "account.html#registreren"; }
};
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.lees) { open = b.dataset.lees === open ? null : b.dataset.lees; teken_alles(); return; }
  if (b.dataset.plek) { const id = b.dataset.plek; if (!mag.delete(id)) mag.add(id); teken_alles(); return; }
  if (!b.dataset.doe) return;
  laatst = Date.now();
  const [w, x] = b.dataset.doe.split(":");
  if (eigen[w] && !(w === "begin" && scherm === "spel")) { await eigen[w](x); teken_alles(); return; }
  speel(w, w === "mag" || w === "bewaar" ? [...mag] : w === "kies" ? +x : x);
});
/* Een avond maken of erbij komen, en dan naar binnen. */
const aan = async (maak, wat) => { if (bezig) return { ok: false, message: "" }; bezig = true; const m = lees("las-samen") || {}, r = await api(maak ? "maak" : "kom", maak ? { ...wat, gehad: m.gehad, boven: m.boven } : wat); bezig = false; return r; };
const binnen = (r, maak) => {
  const m = lees("las-samen");
  tafel = { id: r.id, token: r.token, link: r.link, code: r.code }; zet("las-samen-tafel", tafel);
  if (maak && m?.boven) zet("las-samen", { ...m, boven: null });
  history.replaceState(null, "", location.pathname);
  fout = ""; V = null; aanbod = null; neem(r.zie); teken_alles(); wakker();
  /* Heeft wie begint de avond al, dan komt de kassa niet meer langs. */
  if (maak && localStorage.getItem("las-in") === "1") opendeur("open");
};
vloer.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (bezig) return;
  const f = e.target, maak = f.dataset.form === "maak", ingetikt = [...f.querySelectorAll("input")].map((i) => i.value);
  const wie = { naam: f.querySelector("#naam").value, volwassen: true };
  const r = await aan(maak, maak ? wie : { ...wie, doos: lees("las-doos")?.sleutel || "", ...(uitnodiging() ? { link: uitnodiging() } : { code: f.querySelector("#code").value }) });
  if (!r.ok) { f.querySelector(".fout").textContent = r.message; f.querySelectorAll("input").forEach((i, n) => { i.value = ingetikt[n]; }); return; }
  binnen(r, maak);
});

/* De kaart is open zolang je hem vasthoudt. */
const draai = (k, aan) => { k.classList.toggle("open", aan); if (aan) { const b = vloer.querySelector("[data-na-lezen]"); b.disabled = false; b.classList.replace("hout", "goud"); k.setAttribute("aria-label", k.querySelector(".papier").textContent); } };
const dicht = () => vloer.querySelectorAll(".kaart.open").forEach((k) => draai(k, false));
vloer.addEventListener("pointerdown", (e) => { const k = e.target.closest(".kaart"); if (k) draai(k, true); if (e.target.closest(".samenkaart") && !e.button) houd(true); });
/* Lang indrukken mag op een iPhone geen menu of vergrootglas openen. */
vloer.addEventListener("touchstart", (e) => { if (e.target.closest(".samenkaart")) e.preventDefault(); }, { passive: false });
/* Een schermlezer kan niet vasthouden: daar is tikken vasthouden, en nog eens tikken loslaten. */
vloer.addEventListener("click", (e) => { if (e.detail === 0 && e.target.closest(".samenkaart")) houd(!H?.ik); });
for (const t of ["pointerup", "pointercancel", "blur"]) addEventListener(t, () => { dicht(); houd(false); });
vloer.addEventListener("contextmenu", (e) => e.target.closest(".kaart,.samenkaart") && e.preventDefault());
vloer.addEventListener("keydown", (e) => { const k = e.target.closest(".kaart"); if (k && (e.key === " " || e.key === "Enter")) { e.preventDefault(); draai(k, true); }
  if (e.target.closest(".samenkaart") && (e.key === " " || e.key === "Enter")) { e.preventDefault(); if (!e.repeat) houd(true); } });
vloer.addEventListener("keyup", (e) => { dicht(); if (e.target.closest(".samenkaart") && (e.key === " " || e.key === "Enter")) { e.preventDefault(); houd(false); } });
addEventListener("resize", () => { H?.gl?.maat(); D?.maat(); });

/* Een nieuwe uitnodiging gaat voor een oude avond. */
const start = () => { if (uitnodiging()) { scherm = "kom"; fout = ""; } else if (tafel) scherm = "spel"; else if (!voorbeeld) begin(); teken_alles(); };
addEventListener("hashchange", start);
addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
/* Het voorbeeld op kaarten.html: dezelfde schermen, maar zonder server en met de kaart open. */
if (voorbeeld) {
  document.body.classList.add("voorbeeld"); tel.inert = true;
  window.LAS_VOORBEELD = (v, uitleg) => { V = v; hoe = uitleg; scherm = "spel"; teken_alles(); vloer.querySelector(".kaart")?.classList.add("open"); };
  parent.postMessage("las-voorbeeld", location.origin);
  return;
}
start(); tik();
})();
