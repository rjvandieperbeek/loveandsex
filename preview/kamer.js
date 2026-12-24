/* De kamer: het gesprek met een personage, kamer.html#<id>. Alleen voor wie is ingelogd.
   Eén bediening voor iedereen; per kamer verschillen foto, plek, kleur (companions-data.js), licht (kamer.css) en de zinnen in KAMERS.
   De antwoorden zijn vooraf geschreven, tenzij de server zegt dat het personage live praat (ik.ai.wie). Dan gaat een bericht
   via api/chat.php naar de AI en kost het 1 credit. De server telt de credits en bewaart de tekst van het gesprek niet. */
(() => {
const $ = (id) => document.getElementById(id);
const { el, countMessage } = window.LAS;
const { door, api, signedIn } = window.LAS_KEY;
const KAMERS = {
  sophie: { foto: "companions/sophie", x: "50%", plek: "Aan het raam, bij kaarslicht", stuurt: "gracht", denkt: "Sophie lacht en typt", leeg: "Schrijf Sophie iets terug" },
  romy: { foto: "companions/romy", x: "42%", plek: "In haar bar, na sluitingstijd", stuurt: "kaart", denkt: "Romy verzint iets brutaals", leeg: "Daag Romy uit" },
  malik: { foto: "galerij/malik-zaal", x: "46%", plek: "In de lege concertzaal, na het applaus", stuurt: "regen", denkt: "Malik neemt even de tijd", leeg: "Zeg het Malik rustig" },
  amara: { foto: "galerij/amara-atelier", x: "50%", plek: "In haar atelier, als iedereen naar huis is", stuurt: "lift", denkt: "Amara legt haar potlood neer", leeg: "Geef Amara weerwoord" },
  ravi: { foto: "galerij/ravi-karaoke", x: "45%", plek: "In de karaokebar, de laatste ronde", stuurt: "backstage", denkt: "Ravi schrapt de eerste grap", leeg: "Maak Ravi aan het lachen" },
  yuna: { foto: "companions/yuna", x: "55%", plek: "In de studio, kwart voor twee", stuurt: "ramen", denkt: "Yuna zet de muziek zachter", leeg: "Fluister iets naar Yuna" },
  mateo: { foto: "galerij/mateo-boot", x: "42%", plek: "Aan boord, net na zonsondergang", stuurt: "werkplaats", denkt: "Mateo veegt zijn handen af", leeg: "Vertel het Mateo gewoon" },
  samira: { foto: "companions/samira", x: "45%", plek: "In haar atelier, tussen driehonderd flesjes", stuurt: "tafel", denkt: "Samira laat je even wachten", leeg: "Plaag Samira terug" },
};
const KORT = matchMedia("(prefers-reduced-motion:reduce)");
let credits = 0, ik, wie, beurt = 0, ai = 0;   /* ai: welke aanbieder antwoordt, als er meer dan een is */
const live = () => ik.ai.wie.includes(wie);
const op = () => live() && credits < 1;
const bijna = () => live() && credits > 0 && credits < 4;
const staat = {};                      /* per personage: het gesprek tot nu toe */
const mens = (id) => window.COMPANIONS.find((c) => c.id === id);
const wacht = (ms) => new Promise((r) => setTimeout(r, ms));

/* Het gesprek: opening, een vervolg en drie stappen. Geeft de zinnen die de bezoeker nu kan kiezen. */
const keuzes = (s) => {
  const t = window.LAS_TALKS[wie];
  if (live()) return s.draad ? [] : mens(wie).replies;
  if (s.stap === 0) return mens(wie).replies;
  if (s.stap === 1) return t.after[s.tak];
  return t.beats[s.stap - 2]?.a || [];
};

const naarOnder = () => { $("rol").scrollTo({ top: 1e6, behavior: KORT.matches ? "auto" : "smooth" }); };
const toon = (node, stil) => { if (!stil) node.classList.add("nieuw"); $("lijst").append(node); naarOnder(); };
const zeg = (soort, tekst, s) => { const n = el("p", soort, tekst); s.nodes.push(n); if (s === staat[wie]) toon(n); };

const foto = (s, stil) => {
  const k = KAMERS[wie], p = window.LAS_GALLERIES[wie].photos.find((q) => q.file === k.stuurt);
  const f = el("figure", "beeld"), b = el("button"), i = el("img"), c = el("figcaption");
  i.src = `images/galerij/${wie}-${k.stuurt}-640.webp`; i.width = 640; i.height = 853; i.alt = p.alt;
  b.type = "button"; b.setAttribute("aria-label", "Bekijk de hele foto"); b.append(i);
  b.onclick = () => { const heel = f.classList.toggle("heel"); b.setAttribute("aria-label", heel ? "Maak de foto kleiner" : "Bekijk de hele foto"); f.scrollIntoView({ block: "nearest" }); };
  c.append(el("small", "", p.place), p.say); f.append(b, c);
  s.foto = true; s.nodes.push(f); toon(f, stil);
};

/* Typend moment. Geeft false als de bezoeker intussen naar een andere kamer is gegaan. */
const typt = async (tekst, mijn) => {
  const n = el("p", "denkt"), d = el("span");
  d.append(el("i"), el("i"), el("i")); n.append(d, KAMERS[wie].denkt); toon(n);
  await wacht(Math.min(2300, 900 + tekst.length * 9));
  n.remove();
  return mijn === beurt;
};

const teken = () => {
  const s = staat[wie], leeg = op() && !s.verhaal && !s.bezig, c = Math.max(0, Math.min(1, credits / 140));
  $("kamer").className = `kamer ${wie}${op() ? " op" : bijna() ? " bijna" : ""}`;
  $("kamer").style.setProperty("--c", c);
  $("credits").textContent = credits; $("credits-w").textContent = credits === 1 ? "credit" : "credits";
  $("pc-n").textContent = `Nog ${credits} ${credits === 1 ? "credit" : "credits"}`;
  $("onder").hidden = leeg; $("einde").hidden = !leeg;
  $("vorm").hidden = op();
  $("onder").lastElementChild.textContent = op() ? "Het verhaal is vrij. Je kaars mag gewoon uit blijven." : bijna() ? `De kaars is bijna op: nog ${credits === 1 ? "1 bericht" : `${credits} berichten`}.` : live() ? `${ik.ai.aanbieders.length > 1 ? `${ik.ai.aanbieders[ai].naam} antwoordt. ` : ""}1 bericht is 1 credit. Foto's en verhalen zijn vrij.` : "Vooraf geschreven gesprek. Er gaan nu geen credits af.";
  const z = $("zinnen"); z.replaceChildren(); z.className = "zinnen"; $("tip").textContent = "";
  const knop = (tekst, doe) => { const b = el("button", "", tekst); b.type = "button"; b.onclick = doe; z.append(b); };
  if (s.verhaal) {
    const [, ...k] = window.LAS_STORIES[wie].scenes[s.verhaal];
    $("tip").textContent = k.length ? "Hoe gaat het verder?" : "";
    k.forEach(([t, volgende]) => knop(t, () => scene(volgende, t)));
    knop(k.length ? "Stop het verhaal" : "Terug naar het gesprek", () => { s.verhaal = null; teken(); naarOnder(); $("bericht").focus({ preventScroll: true }); });
  } else if (!s.bezig && !op()) {
    const k = keuzes(s);
    if (k.length) { z.classList.add("schuif"); k.forEach((q, i) => knop(q[0], () => stuur(q[0], i))); }
    else if (!live()) { $("tip").textContent = "Hier stopt het voorgeschreven gesprek. Je kunt nog wel:"; knop(`Het avondverhaal van ${mens(wie).name} beginnen`, () => scene("a")); knop("Opnieuw beginnen", () => { begin(wie); ga(wie); }); knop("Bij iemand anders aankloppen", gang); }
  }
  naarOnder();
};

/* Live: het bericht gaat naar de server, die een credit afboekt en de AI vraagt. Loopt de bezoeker naar een andere kamer,
   dan staat het antwoord klaar bij terugkomst. s.draad is de geschiedenis, door de server ondertekend. */
const praat = async (tekst) => {
  const s = staat[wie], id = wie;
  if (!ik.ai.akkoord) { vraagToestemming(tekst); return; }
  const mijn = el("p", "jij", tekst), n = el("p", "denkt"), d = el("span");
  d.append(el("i"), el("i"), el("i")); n.append(d, KAMERS[id].denkt);
  s.verhaal = null; s.bezig = true; s.denkt = n;
  s.nodes.push(mijn); toon(mijn); toon(n); teken();
  const nr = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
  const r = await api("chat", { wie: id, tekst, nr, draad: s.draad, ai: ik.ai.aanbieders[ai].id });
  n.remove(); s.denkt = null; s.bezig = false;
  if (r.error === "login") { weg(); return; }
  if (r.ok) {
    s.draad = r.draad; credits = r.credits;
    zeg("zij", r.zegt, s);
    if (credits < 1) zeg("zij", door(id).empty, s);
    window.LAS.countMessage(id);
  } else {
    /* Niet gelukt: het bericht gaat terug in het invoerveld en de stand komt van de server. */
    mijn.remove(); s.nodes.splice(s.nodes.indexOf(mijn), 1);
    if (s === staat[wie] && !$("bericht").value && !["hulp", "leeftijd", "grens"].includes(r.error)) $("bericht").value = tekst;
    zeg(r.error === "hulp" ? "regel hulp" : "regel", r.message, s);
    if (r.error === "draad") s.draad = "";
    const nu = await api("me");
    if (nu.ok) { ik.ai = nu.ik.ai; credits = nu.ik.credits; ai = Math.min(ai, Math.max(0, ik.ai.aanbieders.length - 1)); uitleg(); }
  }
  teken();
  if (s === staat[wie] && !op()) $("bericht").focus({ preventScroll: true });
};

const namen = (wat) => ik.ai.aanbieders.map((a) => a[wat]).join(" en ");
const vraagToestemming = (tekst) => {
  $("t-tekst").textContent = `${mens(wie).name} antwoordt met AI van ${namen("bedrijf")}. Wat je typt gaat daarnaartoe, ook buiten Europa, en kan daar tot 30 dagen worden bewaard om misbruik op te sporen. Je naam en e-mailadres sturen we niet mee. Zelf bewaren we de tekst van je gesprek niet.`;
  $("t-ja").onclick = async () => {
    $("t-ja").disabled = true;
    const r = await api("ai", { akkoord: true });
    $("t-ja").disabled = false;
    if (r.error === "login") { weg(); return; }
    if (!r.ok || !r.ik.ai.akkoord) { $("t-fout").textContent = r.message || "Dit lukte niet. Probeer het zo nog eens."; return; }
    ik.ai = r.ik.ai; uitleg(); $("toestemming").close(); praat(tekst);
  };
  $("t-nee").onclick = () => { $("toestemming").close(); $("bericht").value = tekst; };
  $("t-fout").textContent = "";
  $("toestemming").showModal();
};

/* De teksten in de wolkjes, passend bij live of vooraf geschreven. */
const uitleg = () => {
  $("pc-tekst").textContent = live() ? "Een bericht van jou kost 1 credit. Komt er geen antwoord, dan gaat er niets af. Foto's en verhalen zijn vrij."
    : "Dit gesprek is vooraf geschreven, dus er gaat niets af. Foto's en verhalen zijn vrij.";
  $("pa-tekst").textContent = `Het personage is verzonnen en er zit geen mens achter. ${live() ? `De antwoorden komen van kunstmatige intelligentie (${namen("naam")}) en kunnen fout zijn.` : "De antwoorden zijn vooraf geschreven."} Afspreken in het echt kan niet.`;
  $("pa-stop").hidden = !live() || !ik.ai.akkoord;
  $("x-ai").hidden = !live() || ik.ai.aanbieders.length < 2;
  if (!$("x-ai").hidden) $("x-ai").textContent = `Laat ${ik.ai.aanbieders[1 - ai].naam} antwoorden`;
};

/* Vooraf geschreven: een rij teksten, met foto als er een foto komt. Zelf getypte tekst wordt dan niet gelezen;
   het personage gaat verder met de volgende stap. */
const volgende = (s, tekst, i) => {
  const t = window.LAS_TALKS[wie], reeks = [];
  if (i !== undefined) reeks.push(keuzes(s)[i][1]);
  if (s.stap === 0) { s.tak = i ?? 0; s.stap = i === undefined ? 2 : 1; if (i === undefined) reeks.push(t.beats[0].say); }
  else { s.stap++; const b = t.beats[s.stap - 2]; if (b) { if (s.stap === 3 && !s.foto) reeks.push(foto); reeks.push(b.say); } }
  if (!reeks.length) reeks.push(door(wie).last);
  if (op()) reeks.splice(i === undefined ? 0 : 1, 9, door(wie).empty);
  return reeks;
};

const antwoord = async (tekst, i) => {
  const s = staat[wie], mijn = ++beurt;
  s.bezig = true; teken();
  /* Loopt de bezoeker weg, dan staan de resterende berichten klaar bij terugkomst. */
  s.rest = volgende(s, tekst, i);
  while (s.rest.length) {
    const r = s.rest[0];
    if (!await typt(r === foto ? "een foto voor jou" : r, mijn)) return;
    s.rest.shift();
    if (r === foto) foto(s); else zeg("zij", r, s);
    await wacht(350);
    if (mijn !== beurt) return;
  }
  s.bezig = false; teken();
};

const stuur = (tekst, i) => {
  const s = staat[wie];
  if (s.bezig || op() || !tekst) return;
  if (live()) { praat(tekst); return; }
  s.verhaal = null;
  zeg("jij", tekst, s);
  if (s.stap > 4) { zeg("regel", "Hier stopt het voorgeschreven gesprek.", s); teken(); return; }
  countMessage(wie);
  antwoord(tekst, i);
  $("bericht").focus({ preventScroll: true });
};

const scene = (id, gekozen) => {
  const s = staat[wie], v = window.LAS_STORIES[wie], n = el("p", "verhaal");
  if (s.bezig) return;
  if (gekozen) zeg("keus", gekozen, s);
  if (id === "a") n.append(el("b", "", v.place));
  n.append(v.scenes[id][0]);
  s.nodes.push(n); s.verhaal = id; toon(n); teken();
  $("zinnen").firstChild.focus({ preventScroll: true });
};

const vraagFoto = async () => {
  const s = staat[wie];
  if (s.bezig) return;
  if (s.foto) { s.nodes.find((n) => n.matches("figure")).scrollIntoView({ block: "center" }); return; }
  const mijn = ++beurt; s.bezig = true; s.rest = [foto]; teken();
  if (!await typt("een foto voor jou", mijn)) return;
  s.rest = []; foto(s); s.bezig = false; teken();
};

const begin = (id) => {
  const m = mens(id);
  staat[id] = { stap: 0, tak: 0, nodes: [el("p", "zij", m.opening)], rest: [], draad: "" };
};

const ga = (id, zwaai) => {
  const m = mens(id), k = KAMERS[id];
  beurt++; wie = id;
  if (!staat[id]) begin(id);
  const s = staat[id];
  for (const r of s.rest) if (r === foto) foto(s, true); else s.nodes.push(el("p", "zij", r));
  s.rest = []; s.bezig = !!s.denkt;
  document.documentElement.style.setProperty("--tint", m.color);
  $("kamer").style.setProperty("--x", k.x);
  $("foto").src = `images/${k.foto}-1086.webp`;
  $("naam").textContent = m.name; $("plek").textContent = k.plek;
  $("pa-n").textContent = `${m.name} is een AI-personage`;
  $("bericht").placeholder = k.leeg; $("bericht").value = "";
  $("x-foto").textContent = `Vraag ${m.name} om een foto`; $("x-verhaal").textContent = "Begin het avondverhaal"; $("e-verhaal").textContent = "Lees het avondverhaal";
  $("x-profiel").textContent = `Profiel en alle foto's van ${m.name}`; $("x-profiel").href = `companions.html?profile=${id}`;
  document.title = `${m.name}: LoveAndSex.nl`;
  s.nodes.forEach((n) => n.classList.remove("nieuw"));
  $("lijst").replaceChildren(...s.nodes, ...(s.denkt ? [s.denkt] : []));
  uitleg();
  teken(); $("rol").scrollTo(0, 1e6);
  if (location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
  if (zwaai && !KORT.matches) {
    const d = $("deurblad");
    d.lastElementChild.textContent = door(id).knock;
    d.hidden = false; d.classList.remove("open"); void d.offsetWidth; d.classList.add("open");
  }
  if (zwaai) $("naam").focus({ preventScroll: true });
};
$("deurblad").onanimationend = () => { $("deurblad").hidden = true; };

const gang = () => {
  $("deuren").replaceChildren(...window.COMPANIONS.map((c) => {
    const b = el("button"), l = el("span", "lijst8"), i = el("img"), blad = el("span", "blad");
    b.type = "button"; b.style.setProperty("--tint", c.color); b.style.setProperty("--x", KAMERS[c.id].x);
    if (c.id === wie) b.setAttribute("aria-current", "true");
    i.src = `images/${KAMERS[c.id].foto}-640.webp`; i.alt = "";
    blad.append(el("i"), el("i"), el("i")); l.append(i, blad);
    b.append(l, el("strong", "", c.name), el("small", "", c.id === wie ? "Hier ben je nu" : staat[c.id] ? "Praat verder" : c.id === ik.deur ? "Verwacht je" : "Klop eens aan"));
    b.onclick = () => { $("gang").close(); if (c.id !== wie) ga(c.id, true); };
    return b;
  }));
  $("gang").showModal();
};

/* Kleine wolkjes bij de knop waar je op drukt. */
for (const id of ["p-credits", "p-ai", "p-extra"]) $(id).addEventListener("toggle", (e) => {
  if (e.newState !== "open") return;
  const r = document.querySelector(`[popovertarget=${id}]`).getBoundingClientRect(), p = $(id), h = p.offsetHeight, w = p.offsetWidth;
  p.style.left = `${Math.max(16, Math.min(innerWidth - w - 16, r.left))}px`;
  p.style.top = `${r.bottom + h + 12 > innerHeight ? r.top - h - 10 : r.bottom + 10}px`;
});

$("vorm").onsubmit = (e) => { e.preventDefault(); const t = $("bericht").value.trim(); if (!t || staat[wie].bezig) return; $("bericht").value = ""; stuur(t); };
$("x-foto").onclick = () => { $("p-extra").hidePopover(); vraagFoto(); };
$("x-verhaal").onclick = () => { $("p-extra").hidePopover(); scene("a"); };
$("x-ai").onclick = () => { ai = 1 - ai; $("p-extra").hidePopover(); uitleg(); teken(); };
$("pa-stop").onclick = async () => {
  const r = await api("ai", { akkoord: false });
  if (r.ok) { ik.ai = r.ik.ai; uitleg(); $("p-ai").hidePopover(); }
};
$("e-verhaal").onclick = () => scene("a");
$("gang-open").onclick = $("e-gang").onclick = gang;
$("gang-dicht").onclick = () => $("gang").close();
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (ik && KAMERS[h] && h !== wie) ga(h, true); });

const weg = () => { signedIn(false); location.replace("account.html"); };
const laad = async () => {
  $("opnieuw").hidden = true; $("wacht-tekst").textContent = "Even je deur openen...";
  const r = await api("me");
  if (r.error === "login") { weg(); return; }
  if (r.ok && !r.ik.leeftijd) { location.replace("account.html#leeftijd"); return; }
  if (!r.ok) { $("wacht-tekst").textContent = r.message; $("opnieuw").hidden = false; return; }
  ik = r.ik; credits = ik.credits;
  signedIn(true);
  $("wacht").hidden = true; $("kamer").hidden = false;
  const h = location.hash.slice(1);
  ga(KAMERS[h] ? h : ik.gesprekken[0]?.id || ik.deur, true);
};
$("opnieuw").onclick = laad;
/* Na uitloggen mag de terugknop geen oud gesprek tonen. */
addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
laad();
})();
