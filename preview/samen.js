/* Avond voor drie: het scherm van één telefoon. De server (api/samen.php) deelt de kaarten uit en vertelt alleen wat deze speler mag zien.
   De kaarten staan in api/kaarten/romy.php en, als de eigenaar ze zelf maakte, in de database (api/kaartenbeheer.php). Hier staat wat Romy tussendoor zegt, en hoe alles eruitziet.
   In deze browser: las-samen-tafel (de sleutel van de lopende avond) en las-samen (codes van kaarten die al langskwamen, zodat een volgende avond anders is). */
(() => {
/* De tekeningen bij de standjeskaarten staan in plek.js. */
const PLEK = window.LAS_PLEK;

const RONDES = { 2: ["Doen of de waarheid", "Bekennen of bewijzen"], 3: ["Op het randje", "Langer, dichterbij, minder aan"], 4: ["De standjeskaarten", "Ieder de helft van de kaart"], 0: ["Genoeg voor vanavond", "Ook een goed einde"] };
const FOTO = { start: "romy", kom: "romy", wacht: "romy", klopt: "romy", rand: "romy-sleutel", kaars: "romy-sleutel", plekken: "romy-sleutel", half: "romy-sleutel", op: "romy-sleutel", afscheid: "romy-sleutel", donker: "romy-sleutel" };

const $ = (q) => document.querySelector(q), vloer = $("#vloer"), tel = $("#tel");
const lees = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const zet = (k, v) => { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch { /* opslag uit */ } };
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

let tafel = lees("las-samen-tafel"), V = null, scherm = "start", fout = "", aanbod = null, bezig = false, hoe = false, mag = new Set(), html = "", kaarsTot = 0;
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
const kaart = (t, id) => `<button type="button" class="kaart${id ? " groot" : ""}" aria-label="Geheime kaart. Houd vast om te lezen."><span class="om"><span class="rug"><b>Houd vast</b></span><span class="papier${id ? " foelie" : ""}">${id ? teken(id) : ""}<span>${esc(t)}</span></span></span></button>`;
const gelezen = (t = "Gedaan") => knop("klaar", t, "hout", "data-na-lezen disabled");
const kaars = (c = "") => `<div class="kaars ${c}" aria-hidden="true"><i class="was"><i class="vlam"></i></i></div>`;
const veld = `<label>Hoe heet je vanavond?<input id="naam" maxlength="16" autocomplete="given-name" required></label>`;
const akkoord = `<p class="klein">Je partner ziet nooit wat jij apart kiest. Je keuzes worden na het afscheid gewist, en de hele avond na twee dagen. Met de knop vind je dat goed. <a href="privacy.html#samen">Meer hierover</a></p>`;

/* De uitleg. Wie is uitgenodigd neemt de uitnodiging mee, zodat de knop daar weer hier uitkomt en niet bij een nieuwe avond. */
const uitleg = () => `<a href="voor-stellen.html${uitnodiging() ? "#kom=" + uitnodiging() : ""}">Bekijk hoe het werkt</a>`;

const inhoud = () => {
  if (scherm === "start") return `<h1>Avond voor drie</h1><p class="lees">Romy ontvangt jullie allebei, ieder op je eigen telefoon.</p><form data-form="maak">${veld}<p class="fout" role="alert">${esc(fout)}</p><button class="goud">Ik ben 18+ en nodig mijn partner uit</button></form>${akkoord}${links(uitleg(), link("code", "Ik heb een code"), lees("las-samen") ? link("vergeet", "Vergeet wat we speelden") : "")}`;
  if (scherm === "kom") return `<h1>${uitnodiging() ? "Romy wacht op je" : "Je hebt een code"}</h1>${uitnodiging() ? '<p class="lees">Vanavond zijn jullie met z’n drieën. Meedoen is gratis, en je hebt geen account nodig.</p>' : ""}<form data-form="kom">${uitnodiging() ? "" : '<label>De code van je partner<input id="code" maxlength="24" autocomplete="off" autocapitalize="characters" placeholder="GEMBER 2718" required></label>'}${veld}<p class="fout" role="alert">${esc(fout)}</p><button class="goud">Ik ben 18+ en kom erbij</button></form>${akkoord}${links(uitleg(), link("begin", "Zelf een avond beginnen"))}`;
  if (!V) return zeg("Even de deur openen.");
  const o = ander();
  if (V.pauze) return V.klaar ? wacht("Goed. We gaan verder zodra jullie het allebei willen.") : zeg("Even pauze. Niemand hoeft te zeggen waarom.") + rij(knop("stop", "Hier stoppen"), knop("verder", "Verder"));
  switch (V.st) {
    case "wacht": return zeg("Stuur je partner de link. En doe daarna alsof er niets is.") + knop("deel", "Stuur de link", "goud") + `<div class="code"><small>Of laat deze code intikken op loveandsex.nl</small><b>${esc(tafel.code || "")}</b></div><p class="wacht"><i></i>Je partner is er nog niet</p>` + links(link("nieuw", "Begin opnieuw"));
    case "klopt": return V.ik === "n" ? zeg(`${o} klopt aan. Zijn jullie er klaar voor?`) + knop("begin", "Laat binnen", "goud") + links(link("nieuw", "Dit is niet mijn partner")) : wacht(`Dag ${naam(V.ik)}. Ik zeg even dat je er bent.`);
    case "plagen": return V.klaar ? wacht(`Mooi. Nu geen gezicht trekken, ${naam(V.ik)}.`)
      : zeg(V.geruild ? "Geruild. Daar hoor je mij niet over." : `Daar ben je. Deze is alleen voor jou, ${naam(V.ik)}.`) + kaart(V.tekst) + rij(V.geruild < 2 ? knop("ruil", "Andere kaart") : knop("klaar", "Sla over"), gelezen());
    case "stemmen": return V.klaar_stem ? wacht("Ik schrijf het op.") : zeg("Kaarten op tafel. Wie heeft gewonnen?") + `<div class="twee">${["n", "d"].map((p) => `<figure class="papier open">${esc(V.kaarten[p])}<figcaption>${naam(p)}</figcaption></figure>`).join("")}</div>` + rij(knop("stem:n", naam("n")), knop("stem:d", naam("d")));
    case "winnaar": return zeg(V.munt ? `Jullie zijn het niet eens. Dan beslist mijn munt. ${naam(V.wint)} dus. Nee, je mag hem niet zien.` : `${naam(V.wint)} dus. Die mag straks beginnen.`) + knop("door", "Verder", "goud");
    case "kassa": return V.ik === "d" ? zeg("Ik schenk nog iets in. Praten jullie even.") : !aanbod ? zeg("Zal ik nog even blijven?")
      : `<h2>Zal ik nog even blijven?</h2><div class="bon"><div class="ja"><span><b>Eén avond met Romy</b><small>Alle rondes, voor jullie samen. Je betaalt één keer en speelt zo vaak je wilt.</small></span><strong>${aanbod.cadeau ? "cadeau" : "€ 7,99"}</strong></div>${aanbod.cadeau ? "" : '<div><span><b>Alle acht</b><small>Te koop zodra ze alle acht klaar zijn.</small></span><strong>€ 24,99</strong></div>'}</div>${aanbod.cadeau ? stil("Hoort bij De gouden sleutel: elke maand één avond.") + knop("cadeau", "Neem hem aan", "goud") : knop("betaal", "Romy mag blijven", "goud")}<p class="fout" role="alert">${esc(fout)}</p>${links(link("stop", "Hier stoppen is ook goed"))}${aanbod.ingelogd || aanbod.cadeau ? "" : '<p class="klein">Alleen wie koopt, heeft een account nodig. Daar blijft de avond staan.</p>'}`;
    case "kies": return V.gekozen ? wacht("Genoteerd. Ik begin bij de rustigste van jullie twee.") : zeg(V.opnieuw ? "En nu? Zeg het alleen tegen mij." : "Licht aan, deur op slot. Waar heb je zin in?") + `<div class="lijst">${V.rondes.map((r) => knop("kies:" + r, `<b>${RONDES[r][0]}</b><small>${RONDES[r][1]}</small>`)).join("")}</div>`;
    case "tod": {
      const ik = V.beurt === V.ik;
      if (!V.soort) return ik ? zeg(`${naam(V.ik)}, jij bent. Durf je te praten of durf je te doen?`) + rij(knop("soort:waarheid", "De waarheid"), knop("soort:doen", "Doen")) : zeg(`${o} kiest. Kijk maar alvast streng.`);
      if (V.soort === "waarheid") return ik ? zeg(`${o} heeft jouw vraag. Kijk op, en eerlijk zijn.`) + knop("anders", "Liever een andere vraag") : zeg(`Lees voor, en kijk ${o} daarbij aan.`) + `<div class="papier vraag">${esc(V.tekst)}</div>` + rij(knop("anders", "Andere vraag"), knop("beurt", "Beantwoord", "goud"));
      return zeg(ik ? "Niet praten. Doen." : `${o} heeft een opdracht. Dit is jouw rol.`) + `<div class="papier vraag">${esc(V.tekst)}</div>` + rij(knop("anders", "Iets anders"), knop("beurt", "Gedaan", "goud"));
    }
    case "rand": return V.klaar ? wacht("Ik houd de tijd bij.") : zeg(esc(V.regel)) + kaart(V.tekst) + rij(knop("anders", "Andere kaart"), gelezen("Start de tijd"));
    case "kaars": return Date.now() >= kaarsTot ? kaars("uit") + zeg("De tijd is om. Dat betekent niet dat jullie moeten ophouden.") + knop("door", "Verder", "goud") : kaars("brandt") + zeg("Tot de cirkel rond is.") + rij(knop("terug", "Lees opnieuw"), knop("door", "Verder"));
    case "plekken": return V.klaar ? wacht("Ik zoek de goede kaart erbij. Spreek intussen een stopwoord af.") : zeg("Waar mag het vanavond? Tik aan wat jij wilt.") + `<div class="plekken">${V.plekken.map(([id, n, t]) => `<button type="button" data-plek="${id}" aria-pressed="${mag.has(id)}">${teken(t)}<span>${esc(n)}</span></button>`).join("")}</div>${stil("Wat je overslaat, blijft tussen jou en mij.")}${knop("mag", "Klaar")}`;
    case "half":
      if (hoe) return `<div class="hoe"><h2>${esc(V.naam)}</h2><p>${esc(V.hoe)}</p><p>Doet iets pijn of voelt het niet goed? Dan stop je, zonder uitleg.</p></div>` + knop("hoe", "Terug naar de kaart", "goud") + links(link("genoeg", "Klaar met deze ronde"));
      return V.klaar ? wacht("Ik kijk naar het plafond. Mooi plafond.") : kaart(V.tekst, V.teken) + zeg(esc(V.regel)) + rij(knop("hoe", "Hoe dan?"), gelezen()) + links(link("ruil", "Ruil de helften"), link("anders", "Andere kaart"));
    case "op": return zeg("De rest van mijn kaarten hou ik vanavond zelf. Dat doe ik soms, ook als er nog iets bij zat.") + knop("door", "Verder", "goud");
    case "afscheid": return V.klaar ? kaars("uit") + zeg(`Nu ${o} nog.`) : kaars() + zeg("Ik pak mijn jas. Vanaf hier hebben jullie mij niet meer nodig.") + knop("klaar", "Doe het licht uit", "goud");
    case "donker":
      if (V.uitslag !== undefined) return zeg(V.uitslag ? `Allebei dezelfde. ${esc(V.opties.find(([id]) => id === V.uitslag)?.[1] || "Die kaart")} ligt de volgende keer bovenop.` : "Twee kaarten, twee geheimen. Ik schud ze er allebei weer in.") + links(link("nieuw", "Een nieuwe avond"), '<a href="index.html">Naar de homepage</a>');
      if (V.ochtend && V.opties.length > 1) return V.gekozen ? wacht("Goede keuze. Ik zeg nog niets.") : zeg("Goed geslapen? Welke kaart mag terugkomen?") + `<div class="lijst">${V.opties.map(([id, n]) => knop("ochtend:" + id, `<b>${esc(n)}</b>`)).join("")}</div>`;
      return `<h2>Leg jullie telefoon maar weg.</h2>${V.opties.length > 1 ? stil("Morgen heb ik nog één vraag. Open dan deze pagina.") : ""}${links(link("nieuw", "Een nieuwe avond"))}`;
    case "gestopt": return `<h2>Dan doe ik het licht uit.</h2>${stil("Het was gezellig. Tot een andere avond.")}${links(link("nieuw", "Een nieuwe avond"), '<a href="index.html">Naar de homepage</a>')}`;
  }
  return "";
};

const teken_alles = () => {
  const st = scherm === "spel" ? V?.st : scherm, donker = !!V && !V.pauze && scherm === "spel" && (st === "gestopt" || st === "donker" && !(V.ochtend && V.opties.length > 1)), foto = st === "donker" && V.ochtend ? "romy" : FOTO[st] || "romy-kaart";
  if (tel.dataset.foto !== foto) { tel.dataset.foto = foto; $(".ruimte").src = `images/avond/${foto}-ruimte.webp`; $(".lijf").src = `images/avond/${foto}-lijf.webp`; }
  tel.classList.toggle("donker", donker); tel.dataset.st = V?.pauze ? "pauze" : st || ""; tel.dataset.ik = V?.ik || ""; tel.dataset.hoe = hoe ? 1 : "";
  const speelt = scherm === "spel" && V && !["wacht", "klopt", "kassa", "donker", "gestopt"].includes(V.st);
  $("#pauze").hidden = !speelt || V.pauze; $(".merk").hidden = speelt;
  const nieuw = inhoud();
  if (nieuw === html) return;
  const zelfde = html.includes('class="plekken"') && nieuw.includes('class="plekken"');
  html = nieuw; vloer.classList.toggle("rustig", zelfde);
  const hoog = vloer.querySelector(".plekken")?.scrollTop || 0;
  vloer.innerHTML = html;
  if (zelfde) vloer.querySelector(".plekken").scrollTop = hoog;
  const w = vloer.querySelector(".brandt"); if (w) { w.style.setProperty("--duur", `${V.duur}s`); w.firstChild.style.animationDelay = `${(kaarsTot - Date.now()) / 1000 - V.duur}s`; }
};

/* ---------- Contact met de server ---------- */
const net = (weg) => { $("#net").hidden = !weg; };
const weg = (tekst) => { tafel = null; V = null; zet("las-samen-tafel", null); scherm = "start"; fout = tekst || ""; };
const neem = (z) => {
  if (V && z.rev < V.rev) return;
  if (!V || z.sid !== V.sid) { hoe = false; if (z.st !== "plekken") mag.clear(); }
  if (z.st === "kaars" && (!V || V.st !== "kaars" || V.sid !== z.sid)) kaarsTot = Date.now() + z.rest * 1000;
  V = z; scherm = "spel";
  /* Alleen codes van kaarten, geen tekst. Hiermee krijgt een volgende avond andere kaarten. */
  const m = lees("las-samen") || { gehad: [], boven: null };
  if (z.id && !m.gehad.includes(z.id)) { m.gehad.push(z.id); zet("las-samen", m); }
  if (z.uitslag && m.boven !== z.uitslag && !tafel.geteld) { m.boven = z.uitslag; tafel.geteld = true; zet("las-samen", m); zet("las-samen-tafel", tafel); }
  if (z.st === "kassa" && z.ik === "n" && !aanbod) opendeur("open");
};
const klaar = (r) => { bezig = false; net(r.error === "offline"); if (r.ok && r.zie) neem(r.zie); else if (r.error === "weg") weg(r.message); teken_alles(); };
const kijk = async () => {
  if (!tafel || scherm !== "spel" || bezig || document.hidden) return;
  const id = tafel.id, r = await api("kijk", { id, token: tafel.token, rev: V?.rev ?? null });
  if (tafel?.id === id && !bezig) klaar(r);
};
const speel = async (actie, x) => { if (bezig) return; bezig = true; klaar(await api("doe", { id: tafel.id, token: tafel.token, sid: V.sid, actie, x })); clearTimeout(klok); klok = setTimeout(tik, 1500); };
const opendeur = async (wat) => {
  const r = await api(wat, { id: tafel.id, token: tafel.token });
  if (r.ok && !r.open) aanbod = r; else if (!r.ok) { aanbod = aanbod || { ingelogd: false }; fout = r.message; }
  klaar(r);
};
/* Vaak kijken zolang er iets gebeurt, rustiger als het lang stil is. */
let laatst = Date.now(), klok;
const tik = async () => {
  const rev = V?.rev; await kijk(); if (V?.rev !== rev) laatst = Date.now();
  if (V?.st === "kaars") teken_alles();
  const stilte = Date.now() - laatst;
  klok = setTimeout(tik, V && (V.st === "gestopt" || V.st === "donker" && !(V.gekozen && V.uitslag === undefined)) ? 30000 : stilte < 9e4 ? 1500 : stilte < 6e5 ? 4000 : 15000);
};
const wakker = () => { if (document.hidden) return; laatst = Date.now(); clearTimeout(klok); tik(); };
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
  async nieuw() { if (V && ["wacht", "klopt"].includes(V.st) && V.ik === "n") await api("doe", { id: tafel.id, token: tafel.token, sid: V.sid, actie: "stop" }); aanbod = null; weg(); },
  deel, cadeau() { return opendeur("cadeau"); },
  betaal() { try { sessionStorage.setItem("las-kassa", JSON.stringify({ wie: "romy", avond: true })); } catch { /* opslag uit */ } location.href = aanbod.ingelogd ? "kassa.html" : "account.html#registreren"; }
};
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.plek) { const id = b.dataset.plek; if (!mag.delete(id)) mag.add(id); teken_alles(); return; }
  if (!b.dataset.doe) return;
  laatst = Date.now();
  const [w, x] = b.dataset.doe.split(":");
  if (eigen[w] && !(w === "begin" && scherm === "spel")) { await eigen[w](); teken_alles(); return; }
  speel(w, w === "mag" ? [...mag] : w === "kies" ? +x : x);
});
vloer.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (bezig) return;
  bezig = true;
  const f = e.target, maak = f.dataset.form === "maak", m = lees("las-samen") || {}, ingetikt = [...f.querySelectorAll("input")].map((i) => i.value);
  const wie = { naam: f.querySelector("#naam").value, volwassen: true };
  const r = await api(maak ? "maak" : "kom", maak ? { ...wie, gehad: m.gehad, boven: m.boven } : uitnodiging() ? { ...wie, link: uitnodiging() } : { ...wie, code: f.querySelector("#code").value });
  bezig = false;
  if (!r.ok) { f.querySelector(".fout").textContent = r.message; f.querySelectorAll("input").forEach((i, n) => { i.value = ingetikt[n]; }); return; }
  tafel = { id: r.id, token: r.token, link: r.link, code: r.code }; zet("las-samen-tafel", tafel);
  if (maak && m.boven) zet("las-samen", { ...m, boven: null });
  history.replaceState(null, "", location.pathname);
  fout = ""; V = null; aanbod = null; neem(r.zie); teken_alles(); wakker();
  /* Heeft wie begint de avond al, dan komt de kassa niet meer langs. */
  if (maak && localStorage.getItem("las-in") === "1") opendeur("open");
});

/* De kaart is open zolang je hem vasthoudt. */
const draai = (k, aan) => { k.classList.toggle("open", aan); if (aan) { const b = vloer.querySelector("[data-na-lezen]"); b.disabled = false; b.classList.replace("hout", "goud"); k.setAttribute("aria-label", k.querySelector(".papier").textContent); } };
const dicht = () => vloer.querySelectorAll(".kaart.open").forEach((k) => draai(k, false));
vloer.addEventListener("pointerdown", (e) => { const k = e.target.closest(".kaart"); if (k) draai(k, true); });
for (const t of ["pointerup", "pointercancel", "blur"]) addEventListener(t, dicht);
vloer.addEventListener("contextmenu", (e) => e.target.closest(".kaart") && e.preventDefault());
vloer.addEventListener("keydown", (e) => { const k = e.target.closest(".kaart"); if (k && (e.key === " " || e.key === "Enter")) { e.preventDefault(); draai(k, true); } });
vloer.addEventListener("keyup", dicht);

/* Een nieuwe uitnodiging gaat voor een oude avond. */
const start = () => { if (uitnodiging()) { scherm = "kom"; fout = ""; } else if (tafel) scherm = "spel"; teken_alles(); };
addEventListener("hashchange", start);
addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
/* Het voorbeeld op kaarten.html: dezelfde schermen, maar zonder server en met de kaart open. */
if (location.hash === "#voorbeeld" && parent !== window) {
  document.body.classList.add("voorbeeld"); tel.inert = true;
  window.LAS_VOORBEELD = (v, uitleg) => { V = v; hoe = uitleg; scherm = "spel"; teken_alles(); vloer.querySelector(".kaart")?.classList.add("open"); };
  parent.postMessage("las-voorbeeld", location.origin);
  return;
}
start(); tik();
})();
