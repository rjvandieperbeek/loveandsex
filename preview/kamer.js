/* De kamer: een avond met een personage, kamer.html#<id>. Zonder account speelt een bezoeker het eerste hoofdstuk: de
   eerste plek, tot de afslag. Wie daar een sleutel maakt, gaat verder waar die was (las-hoofdstuk in de browser, gewist zodra het is gelezen).
   De avond staat in avond/<id>.json (plekken, zinnen, spelletjes, geheim), de spelletjes in spellen.js, licht en geluid in leven.js.
   Kiezen, spelen en meelopen is vooraf geschreven en altijd vrij. Zegt de server dat het personage live praat (ik.ai.wie), dan gaat
   wat de bezoeker zelf typt via api/chat.php naar de AI en kost het 1 betaalde credit. Gratis en testcredits tellen daar niet voor. De server telt de credits en bewaart de tekst niet.

   avond/<id>.json   stappen: { concept, foto, zeg, a: [[bezoeker, personage, opties], ...] }   concept = wat er begint te staan en weer wordt gewist
     opties          m = wat het personage onthoudt, weet = hoe dat aan het eind op het lijstje komt, stuk = nu komt het stukje geheim van deze plek,
                     spel = een spel uit spellen.js; win en verlies (of de kaart) zijn dan het antwoord
     bewaar          deze zin mag de bezoeker na afloop laten onthouden: groep.zin uit avond/<id>-morgen.json. Per groep telt de laatste keuze.
     eens, al        een vraag die ze niet opnieuw stelt als ze die groep nog weet; dan zegt ze al
     morgen          true = avond/<id>-morgen.json bestaat. Weet ze nog iets, dan begint de volgende avond daar ("terug"). Zie onthoud.js en api/weet.php.
     geheim          elke plek heeft één stukje. Vraagt de bezoeker er niet naar, dan komt het vanzelf (toch). Je mist het dus nooit.
     afslag          fotos die dan worden gestuurd, en waar je heen kunt; munt = eerst een munt gooien, raad = eerst iets raden
     standen         dezelfde stap in een andere toon: { plagend: { nummer: stap }, ondeugend: {...} }. Zonder eigen versie geldt de gewone stap,
                     en dat is de toon Spannend. De eerste avond is altijd Spannend; daarna kiest de bezoeker zelf.
     groet, rustig   de begroeting bij een volgende avond per toon, en het antwoord als de bezoeker nee of stop zegt
     tekst           een zin, of een rij stukken met een voorwaarde [sleutel, waarde, zin] over m, of { eerst: [...] } voor de eerste die klopt.
                     waarde 0 = niet bekend, true = bekend. {sleutel} in een zin wordt ingevuld. api/avond.php leest deze teksten ook. */
(() => {
const $ = (id) => document.getElementById(id);
const { el, countMessage } = window.LAS;
const { door, api, signedIn } = window.LAS_KEY;
const { speel, schets } = window.SPELLEN;
/* De foto achter elke deur in de gang, en de uitsnede. */
const DEUR = { sophie: ["companions/sophie", "50%"], romy: ["companions/romy", "42%"], malik: ["galerij/malik-zaal", "46%"], amara: ["galerij/amara-atelier", "50%"], ravi: ["galerij/ravi-karaoke", "45%"], yuna: ["companions/yuna", "55%"], mateo: ["galerij/mateo-boot", "42%"], samira: ["companions/samira", "45%"] };
const VERSIE = document.currentScript.src.split("?")[1] || "";
const KORT = matchMedia("(prefers-reduced-motion:reduce)");
let gast = false, credits = 0, ik, wie, w, S, beurt = 0, bezig = false, ai = 0;   /* S: de avond van wie er nu is. ai: welke aanbieder antwoordt, als er meer dan een is */
const live = () => ik.ai.wie.includes(wie);
const telt = (x) => x.ai.wie.length ? x.credits - x.gratis : x.credits;   /* staat de AI aan, dan tellen alleen gekochte vonken */
const op = () => live() && credits < 1;
const bijna = () => live() && credits > 0 && credits < 4;
const staat = {}, avonden = {};        /* per personage: de avond tot nu toe, en de teksten */
const mens = (id) => window.COMPANIONS.find((c) => c.id === id);
const wacht = (ms) => new Promise((r) => setTimeout(r, ms));
const plek = () => w.plekken[S.plek];

/* De toon. Kiezen kan na de eerste avond en is altijd terug te zetten. Alleen de toon zelf wordt onthouden, in de browser. */
const TONEN = { plagend: ["Plagend", "Lachen, uitdagen en vreemde weddenschappen."], spannend: ["Spannend", "Zoals je eerste avond: een blik, een hand, iets wat half gezegd blijft."], ondeugend: ["Ondeugend", "Brutaler, warmer en dichterbij. Niet bloot en niet expliciet."] };
const TOON_KEY = "las-toon";
/* Een nee of een grens die de bezoeker zelf typt, gaat altijd voor: dan zakt de toon meteen. */
const GRENS = /^\W*(nee+|ho|genoeg|niet doen)\W*$|\bstop\b(?! niet)|\b(te ver|te snel|te veel|hou(d)? op|ophouden|liever niet|wil(len)? (ik |dit |dat |je |we )*niet|niet (fijn|prettig|leuk)|ongemakkelijk|rustig aan|rustiger|geen zin)\b/i;
let stand = "spannend", kiesbaar = false;
try { const t = localStorage.getItem(TOON_KEY); if (Object.hasOwn(TONEN, t)) { stand = t; kiesbaar = true; } } catch { /* opslag uit */ }
const bewaarToon = () => { if (kiesbaar) try { localStorage.setItem(TOON_KEY, stand); } catch { /* opslag uit */ } };
const geweest = new Set();             /* bij wie de avond op deze pagina al eens af was; dan past "jij weer" */
/* De stap waar we zijn, in de toon waarin die is gevraagd (S.nu). */
const stapNu = () => plek().standen?.[S.nu]?.[S.stap] || plek().stappen[S.stap];
const andereVraag = () => !S.klaar && S.gezegd && S.nu !== stand && [S.nu, stand].some((t) => plek().standen?.[t]?.[S.stap]);

/* Teksten met een voorwaarde, zie de uitleg bovenaan. */
const klopt = (sleutel, waarde) => { const x = S.m[sleutel]; return waarde === true ? !!x : waarde === 0 ? !x : x === waarde; };
const tekst = (t) => {
  if (typeof t === "string") return t.replace(/\{(\w+)\}/g, (_, k) => S.m[k] ?? "");
  const rij = t.eerst || t, goed = rij.filter((x) => typeof x === "string" || klopt(x[0], x[1])).map((x) => tekst(typeof x === "string" ? x : x[2]));
  return t.eerst ? goed[0] : goed.join("");
};
const onthoud = (o) => { if (!o) return; Object.assign(S.m, o.m); if (o.bewaar) S.bewaar[o.bewaar.split(".")[0]] = o.bewaar; if (o.weet) S.weet.push({ plek: S.plek, tekst: o.weet }); };

const naarOnder = (meteen) => { $("rol").scrollTo({ top: 1e6, behavior: meteen || KORT.matches ? "auto" : "smooth" }); };
const toon = (n) => { n.classList.add("nieuw"); $("lijst").append(n); naarOnder(); return n; };
const klok = () => { const m = S.tijd % 1440; return $("klok").textContent = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
const warm = (x) => { S.hitte = Math.min(.48, x); $("kamer").style.setProperty("--hitte", S.hitte); };
const stippen = (wat) => { const n = el("p", "denkt"), d = el("span"); d.append(el("i"), el("i"), el("i")); n.append(d, wat); return n; };

/* Typend moment. Met een concept zie je het personage beginnen, twijfelen en het weer wissen. Geeft false als de bezoeker intussen weg is. */
const typt = async (lengte, mijn, concept) => {
  if (concept && !KORT.matches) {
    const n = toon(el("p", "zij concept")); n.setAttribute("aria-hidden", "true");
    for (const c of concept) { n.textContent += c; await wacht(c === "." ? 260 : 45); if (mijn !== beurt) return false; }
    naarOnder(); await wacht(950);
    while (n.textContent) { n.textContent = n.textContent.slice(0, -1); await wacht(17); if (mijn !== beurt) return false; }
    n.remove();
  }
  const d = toon(stippen(concept ? `${mens(wie).name} begint opnieuw` : w.denkt));
  await wacht(Math.min(2000, 700 + lengte * 8)); d.remove();
  return mijn === beurt;
};
/* nog: de zin van de vorige keer waar ze nu op terugkomt. */
const zeg = async (t, mijn, concept, nog) => {
  if (!await typt(t.length, mijn, concept)) return false;
  const n = el("p", nog ? "zij nog" : "zij", t); if (nog) n.append(el("small", "", nog)); toon(n); await wacht(300);
  return mijn === beurt;
};

/* Een gestuurde foto: uit de galerij, of "portret". Zonder bestand blijft hij dicht. */
const maakFoto = ([bestand, zegt]) => {
  const f = el("figure", "beeld"), c = el("figcaption");
  if (!bestand) { f.classList.add("toe"); f.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/></svg>'; c.textContent = zegt; f.append(c); return f; }
  const p = window.LAS_GALLERIES[wie].photos.find((q) => q.file === bestand), b = el("button"), i = el("img");
  i.src = p ? `images/galerij/${wie}-${bestand}-640.webp` : `images/companions/${wie}-640.webp`; i.width = 640; i.height = 853; i.alt = p ? p.alt : mens(wie).alt;
  b.type = "button"; b.setAttribute("aria-label", "Bekijk de hele foto"); b.append(i);
  b.onclick = () => { const heel = f.classList.toggle("heel"); b.setAttribute("aria-label", heel ? "Maak de foto kleiner" : "Bekijk de hele foto"); f.scrollIntoView({ block: "nearest" }); };
  if (p) c.append(el("small", "", p.place)); c.append(zegt); f.append(b, c); f.dataset.foto = bestand;
  return f;
};
const stuurFotos = async (rij, mijn) => {
  rij = rij.filter(([b]) => !b || !S.fotos.includes(b)); if (!rij.length) return true;
  if (!await typt(90, mijn)) return false;
  const n = rij.map(maakFoto); rij.forEach(([b]) => { if (b) S.fotos.push(b); });
  if (n.length > 1) { const d = el("div", "paar"); d.append(...n); toon(d); } else toon(n[0]);
  await wacht(KORT.matches ? 300 : 1500); naarOnder();
  return mijn === beurt;
};

/* Het geheim: drie stukjes papier, op elke plek één. */
const tekenGeheim = () => {
  $("g-n").textContent = `${S.stukken.length}/3`;
  $("geheim").setAttribute("aria-label", `${w.haar} geheim, ${S.stukken.length} van 3 stukjes`); $("g-kop").textContent = `${w.haar} geheim`;
  $("g-brief").replaceChildren(...[0, 1, 2].map((i) => el("p", S.stukken[i] ? "" : "dicht", S.stukken[i]?.tekst || (i === S.stukken.length ? "Dit stukje is nog dicht." : ""))));
};
const heeftStuk = () => S.stukken.some((s) => s.plek === S.plek);
const geefStuk = async (mijn) => {
  const t = tekst(plek().geheim.stuk), n = el("div", "snipper"); S.stukken.push({ plek: S.plek, tekst: t });
  n.append(el("small", "", `${w.haar} geheim, stukje ${S.stukken.length} van 3`), el("p", "", t));
  toon(n); tekenGeheim(); $("geheim").classList.remove("nieuw-stuk"); void $("geheim").offsetWidth; $("geheim").classList.add("nieuw-stuk");
  if (!mijn) return true;
  navigator.vibrate?.(20); await wacht(1900); return mijn === beurt;
};

/* De knoppen boven het invoerveld */
const leeg = () => { $("zinnen").replaceChildren(); $("zinnen").className = "zinnen"; };
const knop = (t, doe, c = "") => { const b = el("button", c, t); b.type = "button"; b.onclick = doe; $("zinnen").append(b); return b; };

/* Vasthouden om mee te lopen: de ruimte beweegt mee, loslaten brengt je gewoon terug.
   Met toetsenbord, schermlezer of 'minder beweging' is één keer drukken genoeg. */
const meeKnop = (k, samen) => {
  const b = knop("", null, "mee"); b.append(el("b", "", k.knop), el("small", "", `${KORT.matches ? "Tik" : "Houd vast"}${samen ? "" : " om mee te lopen"}`));
  let v = 0, vast = false, t0 = 0, raf = 0, klaar = false;
  const tik = (t) => {
    const dt = Math.min(200, Math.max(0, t - t0)); t0 = t; v = Math.max(0, Math.min(1, v + dt / (vast ? 1500 : -500)));
    b.style.setProperty("--v", v); $("kamer").style.setProperty("--p", v * v * .8);
    if (v >= 1) { klaar = true; loop(k); return; }
    if (vast || v > 0) raf = requestAnimationFrame(tik); else $("kamer").classList.remove("pakt");
  };
  b.onpointerdown = (e) => { if (e.button || KORT.matches || klaar) return; b.setPointerCapture(e.pointerId); vast = true; b.classList.add("vast"); $("kamer").classList.add("pakt"); navigator.vibrate?.(12); cancelAnimationFrame(raf); t0 = performance.now(); raf = requestAnimationFrame(tik); };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { vast = false; b.classList.remove("vast"); };
  b.oncontextmenu = (e) => e.preventDefault();
  b.onclick = (e) => { if (!klaar && (e.detail === 0 || KORT.matches)) { klaar = true; cancelAnimationFrame(raf); loop(k); } };
};

/* ---------- wat ze nog weet van de vorige keer ---------- */
const morgens = {};                    /* avond/<id>-morgen.json per personage */
const groepVan = (zin) => zin.split(".")[0];
const weetVan = (id) => (ik.weet || []).filter((x) => x.wie === id && morgens[id]?.zinnen[x.zin]);
const dagen = (op) => { const d = (t) => { const x = new Date(t - 5 * 36e5); return Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5; }; return d(Date.now()) - d(op * 1000); };   /* een avond loopt door tot vijf uur */
/* De volgende avond, gebouwd uit wat ze weet. inVerhaal: de bezoeker klopte meteen aan, dan is het in het verhaal een dag later. */
const bouwTerug = (id, inVerhaal) => {
  const M = morgens[id], weet = weetVan(id), nieuws = weet.filter((x) => !x.gezien && (inVerhaal || dagen(x.op) || !M.zinnen[x.zin].alvast)); if (!nieuws.length) return null;
  const rij = M.volgorde.map((g) => weet.find((x) => groepVan(x.zin) === g)).filter((x) => x && (!x.gezien || groepVan(x.zin) === M.volgorde[0]));
  const gezien = [], weg = [], stappen = rij.map((x) => {
    const z = M.zinnen[x.zin], n = inVerhaal ? 1 : dagen(x.op), g = groepVan(x.zin), straks = !n && z.alvast, toen = ["Net", "Gisteren"][n] || "De vorige keer";
    if (!x.gezien && !straks) (z.alvast ? weg : gezien).push(g);   /* over morgen vraagt ze één keer, daarna is het voorbij */
    return { zeg: (straks ? z.alvast : z.zeg).replace("{Toen}", toen), a: straks ? z.alvast_a : z.a, nog: `Van ${["net", "gisteren"][n] || "de vorige keer"}: ${z.weet[0].toLowerCase()}${z.weet.slice(1)}` };
  });
  return { ...M.plek, naam: inVerhaal || dagen(nieuws[0].op) ? M.plek.naam : M.plek.naam.replace(/, een (avond|nacht) later$/, ""), stappen, tot: M.tot, gezien, weg };
};
const terugKlaar = async (mijn) => {
  const p = plek(); if (!await zeg(p.tot, mijn)) return;
  S.gezegd = true; const id = wie, r = await api("weet", { wie: id, gezien: p.gezien, weg: p.weg }); if (r.ok) ik.weet = r.ik.weet;
  if (mijn === beurt) klaarMetPraten();
};
const magVragen = () => !gast && w.morgen && morgens[wie] && ik.weet_mag && !S.gevraagd && Object.keys(S.bewaar).length > 0;
const onthoudOpties = () => {
  const s = S, id = wie, M = morgens[id], foto = s.route.map((r) => w.plekken[r.id].foto).find((f) => f !== id) || id;
  return {
    id, naam: mens(id).name, hij: w.hem === "hem" ? "hij" : "ze", foto: foto === id ? `images/companions/${id}-1086.webp` : `images/galerij/${foto}-1086.webp`, gy: Object.values(w.plekken).find((p) => p.foto === foto)?.gy,
    zinnen: M.volgorde.filter((g) => s.bewaar[g] && M.zinnen[s.bewaar[g]]).map((g) => ({ id: s.bewaar[g], tekst: M.zinnen[s.bewaar[g]].weet })),
    bewaar: async (ja, nee) => { const r = await api("weet", { wie: id, zinnen: ja, weg: nee.map(groepVan) }); if (r.error === "login") weg(); if (r.ok) { ik.weet = r.ik.weet; s.gevraagd = true; } return r; },
    weet: () => weetVan(id).filter((x) => !x.gezien).length,
    klop: () => { if (wie === id) { staat[id] = null; ga(id, false, true); } },
    dicht: () => { if (s === S && !bezig) knoppen(); }
  };
};

/* Zonder account eindigt het eerste hoofdstuk bij de afslag. */
const hoofdstukUit = () => {
  const naar = plek().afslag.keuzes[0].naar, d = el("div", "hoofdstuk");
  d.append(el("small", "", "Einde van hoofdstuk 1"), el("p", "", `Hoofdstuk 2 speelt ${w.plekken[naar].naam}`), el("small", "", `Met een gratis sleutel ga je hier verder. ${w.haar} geheim gaat mee, met het stukje dat je al hebt.`));
  toon(d); S.uit = true;
};
const naarSleutel = (heeft) => {
  const { lijst, bezig, antw, uit, ...avond } = S;
  try { sessionStorage.removeItem("las-kassa"); sessionStorage.setItem("las-hoofdstuk", JSON.stringify({ wie, avond })); } catch { /* opslag uit: dan begint de avond opnieuw */ }
  location.href = `account.html${heeft ? "" : "#registreren"}`;
};
const afslagKnoppen = () => {
  if (gast) {
    leeg(); if (!S.uit) hoofdstukUit();
    $("zinnen").classList.add("schuif"); knop("Maak een sleutel en ga mee", () => naarSleutel(false), "gooi"); knop("Ik heb al een sleutel", () => naarSleutel(true)); knop("Bij iemand anders aankloppen", gang);
    naarOnder(true); return;
  }
  const a = plek().afslag, open = a.keuzes.filter((k) => !S.gehad.includes(k.naar)); leeg();
  if (a.raad && !S.geraden) { a.raad.opties.forEach(([t, hint]) => knop(t, () => raad(t, hint))); return; }
  if (a.munt && !S.gebleven && open.length > 1) knop("Gooi de munt", () => gooi(a), "gooi"); else open.forEach((k) => meeKnop(k, open.length > 1));
  if (!S.gebleven) knop(a.blijf[0], () => blijf(a.blijf[0]));
  naarOnder(true);
};
/* Wat er nu te kiezen valt. */
const knoppen = () => {
  leeg(); if (bezig || S.bezig) return;
  const s = stapNu();
  if (S.klaar) eindKnoppen();
  else if (S.plek === "terug" && !s) {
    $("zinnen").classList.add("schuif"); knop("Neem me weer mee uit", () => { staat[wie] = null; ga(wie); }, "gooi"); knop("Bij iemand anders aankloppen", gang);
    const a = el("a", "link-knop", `Bekijk wat ${mens(wie).name} van je weet`); a.href = "dashboard.html#weet"; $("zinnen").append(a);
  }
  else if (s) { $("zinnen").classList.add("schuif"); s.a.forEach(([ikzelf, zij, o], i) => knop(ikzelf, () => kies(ikzelf, zij, o, i))); }
  else afslagKnoppen();
  naarOnder(true);
};
const klaarMetPraten = () => {
  bezig = false;
  if (andereVraag()) { S.gezegd = false; verder(++beurt); return; }   /* de toon is veranderd: dezelfde vraag, maar dan zo */
  knoppen();
};

const blijf = async (t, antwoord) => {
  const a = plek().afslag, mijn = stuur(t); if (!mijn) return;
  S.gebleven = true; S.pad.push([S.plek, "blijf", 0]); S.antw = { t: antwoord || a.blijf[1] }; if (!antwoord) onthoud(a.blijf[2]);
  if (!await zeg(S.antw.t, mijn)) return;
  S.antw = null; klaarMetPraten();
};
const raad = async (t, hint) => {
  const mijn = stuur(t), r = plek().afslag.raad; if (!mijn) return;
  if (hint) { S.antw = { t: hint }; if (!await zeg(hint, mijn)) return; S.antw = null; klaarMetPraten(); return; }
  S.geraden = true; S.gezegd = false; onthoud({ weet: r.weet }); $("lijst").querySelectorAll(".toe").forEach((n) => n.remove());
  if (await zeg(r.goed, mijn)) verder(mijn);
};
const gooi = async (a) => {
  const mijn = ++beurt, i = Math.random() < .5 ? 0 : 1; leeg(); bezig = true;
  const m = el("div", "munt"), s = el("span"); s.style.setProperty("--eind", `${1800 + i * 180}deg`); s.append(el("i", "", "Kop"), el("i", "", "Munt")); m.append(s); m.setAttribute("aria-hidden", "true"); toon(m);
  await wacht(KORT.matches ? 300 : 2200); if (mijn !== beurt) return;
  toon(el("p", "regel", `${a.keuzes[i].kant}. De munt heeft gesproken.`)); bezig = false; leeg(); meeKnop(a.keuzes[i]);
  knop("Toch de andere kant op", () => { onthoud({ m: { zelf: 1 }, weet: "De munt zei iets anders, jij koos zelf." }); S.gebleven = true; afslagKnoppen(); }); naarOnder();
};

/* Het volgende moment: een vraag, de afslag of het einde. S.gezegd: de vraag staat er al, dan komen alleen de knoppen terug. */
const verder = async (mijn) => {
  bezig = true; leeg();
  if (!S.gezegd) S.nu = stand;
  const q = plek(), s = stapNu(), a = q.afslag, einde = !a && S.stap === q.stappen.length - 1;
  if (S.klaar || S.plek === "terug" && !s && S.gezegd) { klaarMetPraten(); return; }
  if (S.plek === "terug" && !s) { terugKlaar(mijn); return; }
  if (s?.eens && !S.gezegd) {          /* dat weet ze nog, dus dat vraagt ze niet nog eens */
    const x = weetVan(wie).find((y) => groepVan(y.zin) === s.eens);
    if (x) { S.m[s.eens] = x.zin.split(".")[1]; S.stap++; if (await zeg(tekst(s.al), mijn, null, `${w.hem === "hem" ? "Hij" : "Ze"} weet nog: ${x.tekst[0].toLowerCase()}${x.tekst.slice(1)}`)) verder(mijn); return; }
  }
  if (!S.gezegd) {
    if (q.geheim && !heeftStuk() && (!s || einde)) { if (!await zeg(tekst(q.geheim.toch), mijn) || !await geefStuk(mijn)) return; }
    if (!s && !a) { slot(); return; }
    const nu = s || (a.raad && !S.geraden ? { zeg: a.raad.zeg, fotos: [[null, a.raad.dicht]] } : a);
    if (!await stuurFotos(nu.fotos || (nu.foto ? [nu.foto] : []), mijn) || !await zeg(tekst(nu.zeg), mijn, nu.concept, nu.nog)) return;
    S.gezegd = true;
  }
  klaarMetPraten();
};

/* Een bericht van de bezoeker, gekozen of (als de avond vooraf geschreven is) getypt. Geeft het nummer van deze beurt, of 0 als het nu niet kan. */
const stuur = (t) => {
  if (bezig || S.bezig || !t) return 0;
  bezig = true; leeg(); toon(el("p", "jij", t)); countMessage(wie);
  S.tijd += 4; klok(); warm(S.hitte + .07); S.route.at(-1).zin = t; kijkOp();
  return ++beurt;
};
const kijkOp = () => { $("lijf").classList.remove("kijkt"); void $("lijf").offsetWidth; $("lijf").classList.add("kijkt"); };

const kies = async (ikzelf, zij, o, nr) => {
  const mijn = stuur(ikzelf); if (!mijn) return;
  const regel = [S.plek, S.stap, nr, null, S.nu];
  if (o?.spel) {
    const s = o.spel, bel = $("lijst").lastChild; await wacht(500); if (mijn !== beurt) { bel.remove(); return; }
    const uit = await speel[s.soort](s, () => mijn === beurt, w.hem, toon);
    /* Halverwege een spel weggelopen: bij terugkomst staat de vraag er gewoon nog. */
    if (uit === null || mijn !== beurt) { bel.remove(); S.lijst = S.lijst?.filter((n) => n !== bel); return; }
    if (s.soort === "kaarten") { zij = s.kaarten[uit][1]; onthoud({ weet: s.kaarten[uit][2] }); } else { zij = uit ? s.win : s.verlies; onthoud(uit ? s.wint : s.verliest); }
    if (s.soort === "schets") { const n = el("div", "vel klein-vel"); n.append(schets(!uit)); toon(n); }
    regel[3] = s.soort === "kaarten" ? uit : uit ? "win" : "verlies";
  }
  onthoud(o); S.stap++; S.gezegd = false; if (nr !== undefined) S.pad.push(regel);
  S.antw = { t: tekst(zij), stuk: o?.stuk && !heeftStuk() };
  const { t, stuk } = S.antw;
  if (!await zeg(t, mijn)) return;
  S.antw = null;
  if (stuk && !await geefStuk(mijn)) return;
  await wacht(500); if (mijn === beurt) verder(mijn);
};

const beeldVan = (foto, soort) => `images/avond/${foto}-${soort}.webp`;
/* Zet de ruimte neer zoals hij hoort bij de plek waar we zijn. */
const zetRuimte = () => {
  const q = plek(), k = $("kamer").style;
  $("ruimte").src = beeldVan(q.foto, "ruimte"); $("lijf").src = beeldVan(q.foto, "lijf");
  document.documentElement.style.setProperty("--tint", q.tint); k.setProperty("--licht", q.licht); k.setProperty("--gx", q.gx); k.setProperty("--gy", q.gy);
  $("waar").textContent = q.naam; klok(); LEVEN.weer(q.weer); LEVEN.plekGeluid(q.geluid, $("geluid").getAttribute("aria-pressed") === "true");
  for (const x of q.afslag?.keuzes || []) for (const s of ["ruimte", "lijf"]) new Image().src = beeldVan(w.plekken[x.naar].foto, s);
};
const naarPlek = (id) => { S.plek = id; S.stap = 0; S.gezegd = S.gebleven = false; S.tijd = Math.max(S.tijd, plek().tijd); zetRuimte(); S.route.push({ id, tijd: klok(), zin: "" }); };

/* Elke plek begint met een leeg blad. Wat eerder is gezegd, kun je openklappen. */
const eerder = () => {
  const oud = $("lijst").querySelector(".eerder"), rest = [...$("lijst").children].filter((n) => n !== oud), d = oud || el("details", "eerder");
  if (!oud) d.append(el("summary", "", "Eerder vanavond"));
  rest.forEach((n) => n.classList.remove("nieuw")); d.append(...rest); d.open = false; $("lijst").replaceChildren(d);
};
/* Van donker weer naar licht op de nieuwe plek. */
const verloop = async (van, naar, ms) => {
  if (KORT.matches || document.hidden) { $("kamer").style.setProperty("--p", naar); return; }
  const t0 = performance.now();
  await new Promise((r) => { const f = (t) => { const x = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - x) ** 3; $("kamer").style.setProperty("--p", van + (naar - van) * e); x < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
};
const loop = async (k) => {
  const mijn = ++beurt; bezig = true; leeg(); S.pad.push([S.plek, "loop", plek().afslag.keuzes.indexOf(k)]); onthoud(k);
  naarPlekStraks = k.naar;
  $("onderweg").firstChild.textContent = k.loop; $("kamer").classList.remove("pakt"); $("kamer").classList.add("loopt"); $("onderweg").classList.add("aan");
  await verloop(KORT.matches ? 1 : .8, 1, 500);
  await wacht(Math.max(2300, k.loop.length * 38)); if (mijn !== beurt) return;
  aankomst();
  await Promise.all([$("ruimte"), $("lijf")].map((i) => i.decode().catch(() => {})));
  if (mijn !== beurt) return;
  $("onderweg").classList.remove("aan"); await verloop(1, 0, 1500);
  if (mijn !== beurt) return;
  $("kamer").classList.remove("loopt"); $("naam").focus({ preventScroll: true });
  verder(mijn);
};
let naarPlekStraks = null;             /* onderweg hierheen; loopt de bezoeker weg, dan komt die daar gewoon aan */
const aankomst = () => { const id = naarPlekStraks; naarPlekStraks = null; naarPlek(id); eerder(); toon(el("p", "regel", `${$("klok").textContent}, ${plek().naam}`)); };

/* Het einde: de avond in foto's, het hele geheim en wat het personage onthoudt. */
const splitsing = () => Object.keys(w.plekken).find((id) => { const k = w.plekken[id].afslag?.keuzes; return k && k.some((x) => x.naar !== k[0].naar); });
const slot = () => {
  const d = el("div", "avond"), ol = el("ol"), g = el("div", "brief"), u = el("ul");
  g.append(el("small", "", `${w.haar} geheim`), ...S.stukken.map((s) => el("p", "", s.tekst)));
  if (!w.morgen) S.weet.filter((x, i) => S.weet.findIndex((y) => y.tekst === x.tekst) === i).slice(-4).forEach((x) => u.append(el("li", "", x.tekst)));
  d.append(el("h2", "", "Jullie avond"), ol, g); if (u.children.length) d.append(el("h3", "", `Wat ${mens(wie).name} vanavond onthield`), u);
  for (const r of S.route) {
    const li = el("li"), f = el("div", "pol"), foto = w.plekken[r.id].foto;
    for (const s of ["ruimte", "lijf"]) { const i = el("img"); i.src = beeldVan(foto, s); i.alt = ""; f.append(i); }
    li.append(f, el("b", "", r.tijd), r.zin ? `Jij: “${r.zin}”` : w.plekken[r.id].naam); ol.append(li);
  }
  toon(d); if (briefKan()) toon(el("p", "regel", `${mens(wie).name} schuift nog een kaartje naar je toe.`));
  S.klaar = kiesbaar = true; bewaarToon(); bezig = false; teken(); knoppen();
  const boven = () => $("rol").scrollTo({ top: d.offsetTop - 60, behavior: "auto" }); boven(); setTimeout(boven, 600);
};
const eindKnoppen = () => {
  $("zinnen").classList.add("schuif");
  const s = splitsing(), kaartje = briefKan(), naam = mens(wie).name;
  if (magVragen()) knop(`Wat mag ${naam} onthouden?`, () => ONTHOUD.vraag(onthoudOpties()), "gooi");
  else if (S.gevraagd && weetVan(wie).some((x) => !x.gezien)) knop("Naar de volgende avond", () => ONTHOUD.nacht(onthoudOpties()), "gooi");
  if (kaartje) knop(S.zin ? "Pak je brief er weer bij" : `Pak ${w.haar.toLowerCase()} kaartje aan`, () => brief(), "gooi");
  if (kaartje && S.zin) knop("Schrijf een andere zin", () => { S.zin = ""; brief(); });
  if (s && w.plekken[s].afslag.keuzes.some((k) => !S.route.some((r) => r.id === k.naar))) knop("Neem de andere afslag", () => andereAfslag(s), kaartje ? "" : "gooi");
  knop("Nog een avond, kies de toon", vraagToon); knop("Bij iemand anders aankloppen", gang);
};
/* Terug naar de splitsing; het begin van de avond blijft staan. */
const andereAfslag = (id) => {
  const tot = S.route.findIndex((r) => r.id === id), hier = S.route.slice(0, tot + 1).map((r) => r.id), t = tot + 1, gehad = S.route[t].id;
  const s = nieuw(w), m = { ...S.m }; delete m.zelf;
  Object.assign(s, { m, bewaar: { ...S.bewaar }, draad: S.draad, weet: S.weet.filter((x) => hier.includes(x.plek) && !x.tekst.includes("koos zelf")), stukken: S.stukken.filter((x) => hier.includes(x.plek)), route: S.route.slice(0, tot), pad: S.pad.filter((x) => hier.includes(x[0]) && !(x[0] === id && x[1] === "loop")), hitte: .3, gehad: [gehad] });
  s.vanaf = s.pad.length; staat[wie] = S = s; const mijn = ++beurt;
  $("lijst").replaceChildren(); naarPlek(id); S.stap = plek().stappen.length; S.gebleven = true; warm(.3); teken(); tekenGeheim(); verder(mijn);
};
const opnieuw = () => { if (S.klaar) geweest.add(wie); staat[wie] = null; ga(wie); };

/* De toon kiezen: aan het einde voor de volgende avond, of tussendoor via het plusje. */
const vraagToon = () => {
  $("to-keuzes").replaceChildren(...Object.entries(TONEN).map(([t, [naam, wat]]) => {
    const b = el("button"); b.type = "button"; b.append(el("b", "", naam), el("span", "", wat));
    if (t === stand) { b.setAttribute("aria-current", "true"); b.append(el("small", "", "Staat nu aan")); }
    b.onclick = () => { $("toonkeuze").close(); kiesToon(t); };
    return b;
  }));
  $("toonkeuze").showModal();
};
const zetToon = (t) => { if (t === stand) return; stand = t; bewaarToon(); teken(); toon(el("p", "regel", `De toon is nu ${TONEN[t][0]}.`)); };
const kiesToon = async (t) => {
  if (S.klaar) { stand = t; bewaarToon(); opnieuw(); return; }
  const rij = Object.keys(TONEN), lager = rij.indexOf(t) < rij.indexOf(stand);
  zetToon(t); if (bezig || S.bezig) return;       /* nog aan het praten: de volgende vraag komt vanzelf in de nieuwe toon */
  const mijn = ++beurt; bezig = true; leeg();
  if (lager && !await zeg(w.rustig, mijn)) return;
  klaarMetPraten();
};
const grens = async (t) => {
  const mijn = stuur(t); if (!mijn) return;
  zetToon("plagend");
  if (await zeg(w.rustig, mijn)) klaarMetPraten();
};

/* Live: het bericht gaat naar de server, die een credit afboekt en de AI vraagt. Loopt de bezoeker naar een andere kamer,
   dan staat het antwoord klaar bij terugkomst. s.draad is de geschiedenis, door de server ondertekend. */
const praat = async (bericht, soort = "") => {
  const s = S, id = wie;
  if (!ik.ai.akkoord) { if (await vraagToestemming("Ja, verstuur mijn bericht")) praat(bericht, soort); else $("bericht").value = bericht; return; }
  const mijn = toon(el("p", `jij ${soort}`, bericht)), n = toon(stippen(w.denkt)), daar = () => s === S && wie === id;
  /* Een antwoord dat komt als de bezoeker bij iemand anders is, gaat in de bewaarde lijst. */
  const erbij = (soort, t) => { const r = el("p", soort, t); if (daar()) toon(r); else s.lijst.push(r); };
  const weghalen = (x) => { x.remove(); if (s.lijst) s.lijst = s.lijst.filter((y) => y !== x); };
  if (GRENS.test(bericht)) { zetToon("plagend"); $("lijst").append(n); }
  s.bezig = true; s.route.at(-1).zin = bericht; kijkOp(); knoppen();
  const nr = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join(""), tot = s.pad.length;
  const r = await api("chat", { wie: id, tekst: bericht, nr, draad: s.draad, ai: ik.ai.aanbieders[ai].id,
    avond: s.plek === "terug" ? undefined : { plek: s.plek, pad: s.pad, vanaf: s.vanaf, open: s.gezegd && !s.klaar ? s.stap : -1, nu: s.nu, toon: stand, stuk: s.stukken.map((x) => x.plek) } });
  weghalen(n); s.bezig = false;
  if (r.error === "login") { weg(); return; }
  if (r.ok) {
    if (soort) s.beantwoord = true;
    s.draad = r.draad; s.vanaf = tot; credits = r.credits;
    erbij("zij", r.zegt); countMessage(id);
    if (daar()) { S.tijd += 3; klok(); warm(S.hitte + .05); }
  } else {
    /* Niet gelukt: het bericht gaat terug in het invoerveld en de stand komt van de server. */
    weghalen(mijn);
    if (daar() && !$("bericht").value && !["hulp", "leeftijd", "grens"].includes(r.error)) $("bericht").value = bericht;
    erbij(r.error === "hulp" ? "regel hulp" : "regel melding", r.message);
    if (r.error === "draad") { s.draad = ""; s.vanaf = 0; }
    const nu = await api("me");
    if (nu.ok) { ik.ai = nu.ik.ai; credits = telt(nu.ik); ai = Math.min(ai, Math.max(0, ik.ai.aanbieders.length - 1)); uitleg(); }
  }
  teken();
  if (daar()) { klaarMetPraten(); if (!op()) $("bericht").focus({ preventScroll: true }); }
};

const namen = (wat) => ik.ai.aanbieders.map((a) => a[wat]).join(" en ");
/* Geeft true als de bezoeker toestemming geeft. */
const vraagToestemming = (ja) => new Promise((klaar) => {
  $("t-tekst").textContent = `${mens(wie).name} antwoordt met AI van ${namen("bedrijf")}. Wat je typt, wat je die avond koos en de toon die je koos, gaat daarnaartoe, ook buiten Europa, en kan daar tot 30 dagen worden bewaard om misbruik op te sporen. Je naam en e-mailadres sturen we niet mee. Zelf bewaren we de tekst van je gesprek niet.`;
  $("t-ja").textContent = ja;
  $("t-ja").onclick = async () => {
    $("t-ja").disabled = true;
    const r = await api("ai", { akkoord: true });
    $("t-ja").disabled = false;
    if (r.error === "login") { weg(); return; }
    if (!r.ok || !r.ik.ai.akkoord) { $("t-fout").textContent = r.message || "Dit lukte niet. Probeer het zo nog eens."; return; }
    ik.ai = r.ik.ai; uitleg(); $("toestemming").close();
  };
  $("t-nee").onclick = () => { $("toestemming").close(); };
  $("toestemming").onclose = () => klaar(ik.ai.akkoord);
  $("t-fout").textContent = "";
  $("toestemming").showModal();
});

/* Het kaartje aan het einde van de avond, zie brief.js. Echt als het personage live praat en er vonken zijn of te koop zijn. Anders is het een voorbeeld,
   en dat laten we alleen zien zolang de kassa niet echt is: niemand betaalt voor een vooraf geschreven antwoord. */
const briefEcht = () => live() && (credits > 0 || ik.betalen.kassa === "echt");
const briefKan = () => !gast && !S.beantwoord && (briefEcht() || ik.betalen.kassa !== "echt");
const brief = (betaald = live() && credits > 0) => {
  const s = S, id = wie;
  BRIEF.begin({
    id, naam: mens(id).name, hij: w.hem === "hem" ? "hij" : "ze", live: briefEcht(), betaald, zin: s.zin,
    keur: (t) => api("brief", { tekst: t, live: briefEcht() }),
    akkoord: async () => !briefEcht() || ik.ai.akkoord || vraagToestemming("Ja, dat is goed"),
    kassa: (pakket, zin) => {
      const { lijst, bezig, antw, ...avond } = s; BRIEF.bewaar({ wie: id, zin, avond });
      try { sessionStorage.setItem("las-kassa", JSON.stringify({ wie: id, pakket, brief: true })); } catch { /* opslag uit */ }
      window.LAS_TEL?.("gekozen");
      location.href = "kassa.html";
    },
    geef: async (zin, voorbeeld) => {
      s.zin = "";
      if (live() && credits > 0) { praat(zin, "brief-zin"); return; }
      const mijn = ++beurt; bezig = true; leeg(); toon(el("p", "jij brief-zin", zin));
      if (!await zeg(voorbeeld, mijn)) return;
      s.beantwoord = true; toon(el("p", "noot", `Dit antwoord is een voorbeeld en vooraf geschreven. Straks leest de AI je zin en antwoordt ${mens(id).name} daar live op.`)); klaarMetPraten();
    },
    weg: async (t, antwoord, zin) => {
      s.zin = zin; const mijn = ++beurt; bezig = true; leeg(); if (t) toon(el("p", "jij", t));
      if (await zeg(antwoord, mijn)) klaarMetPraten();
    }
  });
};

/* De teksten in de wolkjes, passend bij live of vooraf geschreven. */
const uitleg = () => {
  $("pc-tekst").textContent = live() ? "Wat je zelf typt kost 1 vonk per bericht. Komt er geen antwoord, dan gaat er niets af. Kiezen, spelen, meelopen en foto's zijn vrij."
    : "Deze avond is vooraf geschreven, dus er gaat niets af.";
  $("pa-tekst").textContent = `Het personage is verzonnen en er zit geen mens achter. ${live() ? `Op wat je zelf typt, antwoordt kunstmatige intelligentie (${namen("naam")}). Dat kan fout zijn. De rest van de avond is vooraf geschreven.` : "De antwoorden zijn vooraf geschreven."} Afspreken in het echt kan niet.`;
  $("pa-stop").hidden = !live() || !ik.ai.akkoord;
  $("x-toon").hidden = !kiesbaar; $("x-toon").textContent = `Kies de toon (nu ${TONEN[stand][0]})`;
  $("x-ai").hidden = !live() || ik.ai.aanbieders.length < 2;
  if (!$("x-ai").hidden) $("x-ai").textContent = `Laat ${ik.ai.aanbieders[1 - ai].naam} antwoorden`;
};

/* Kop, credits en invoerveld */
const teken = () => {
  uitleg();
  const c = Math.max(0, Math.min(1, Math.sqrt(credits / 140)));
  $("kamer").className = `kamer ${wie}${op() ? " op" : bijna() ? " bijna" : ""}${S.klaar && !live() ? " klaar" : ""}`;
  $("kamer").style.setProperty("--c", c);
  $("credits").textContent = credits; $("credits-w").textContent = credits === 1 ? "vonk" : "vonken";
  $("pc-n").textContent = `Nog ${credits} ${credits === 1 ? "vonk" : "vonken"}`;
  $("bericht").hidden = $("vorm").querySelector(".stuur").hidden = !live() || op(); $("zelf").hidden = !op();
  $("kies-regel").hidden = live(); $("rustig").hidden = live() && !op(); $("naar-huis").href = gast ? "index.html" : "dashboard.html"; $("naar-huis").setAttribute("aria-label", gast ? "Terug naar de homepage" : "Terug naar je avond"); $("tegoed").hidden = gast; $("inlog").hidden = !gast;
  $("onder-tekst").textContent = gast ? "Het eerste hoofdstuk is vrij, zonder account. Alles is vooraf geschreven." : op() ? "Kiezen, spelen en het geheim zijn gratis." : bijna() ? `De kaars brandt laag. Nog ${credits} ${credits === 1 ? "vonk" : "vonken"}. Kiezen blijft vrij.` : live() ? `${ik.ai.aanbieders.length > 1 ? `${ik.ai.aanbieders[ai].naam} antwoordt. ` : ""}Kiezen is vrij. Zelf typen is 1 vonk per bericht.` : "Vooraf geschreven avond. Er gaan nu geen vonken af.";
};

/* Vraag om een foto: de volgende uit de galerij die nog niet is gestuurd. Verborgen foto's komen alleen via de avond zelf. */
const vraagFoto = async () => {
  if (bezig || S.bezig) return;
  const f = window.LAS_GALLERIES[wie].photos.find((p) => !p.secret && !p.guess && !S.fotos.includes(p.file));
  if (!f) { const n = [...$("lijst").querySelectorAll("[data-foto]")].at(-1); n?.closest("details")?.setAttribute("open", ""); n?.scrollIntoView({ block: "center" }); return; }
  const mijn = ++beurt; bezig = true; leeg();
  if (await stuurFotos([[f.file, f.say]], mijn)) klaarMetPraten();
};

const nieuw = () => ({ plek: "", stap: 0, gezegd: false, gebleven: false, geraden: false, klaar: false, m: {}, bewaar: {}, gevraagd: false, weet: [], stukken: [], zin: "", beantwoord: false, route: [], fotos: [], gehad: [], pad: [], vanaf: 0, draad: "", tijd: 0, hitte: .05, bezig: false, antw: null, lijst: null });

/* Naar een personage: een nieuwe avond, of verder waar je was. */
const ga = async (id, zwaai, inVerhaal) => {
  const m = mens(id), mijn = ++beurt;
  BRIEF.sluit();
  if (S && wie !== id) {               /* de avond van wie je achterlaat, blijft staan */
    if (naarPlekStraks) aankomst();
    S.lijst = [...$("lijst").children].filter((n) => !n.matches(".concept,.kaarten,.munt") && (S.bezig || !n.matches(".denkt")));
  }
  naarPlekStraks = null; bezig = true;
  const deur = $("deurblad");
  if (zwaai && !KORT.matches) {
    document.documentElement.style.setProperty("--tint", m.color); deur.lastElementChild.textContent = door(id).knock;
    deur.hidden = false; deur.classList.remove("open"); void deur.offsetWidth;
  }
  try { avonden[id] ??= await (async () => { const r = await fetch(`avond/${id}.json?${VERSIE}`); if (!r.ok) throw 0; return r.json(); })(); }
  catch { if (mijn === beurt) { deur.hidden = true; $("kamer").hidden = true; $("wacht").hidden = false; $("wacht-tekst").textContent = "De deur klemt. Kijk of je internet hebt en probeer het nog eens."; $("opnieuw").hidden = false; history.replaceState(null, "", `#${id}`); } return; }
  /* Lukt dit bestand niet, dan is het een gewone avond. */
  if (avonden[id].morgen && !gast) try { morgens[id] ??= await (async () => { const r = await fetch(`avond/${id}-morgen.json?${VERSIE}`); if (!r.ok) throw 0; return r.json(); })(); } catch { /* niets onthouden */ }
  if (mijn !== beurt) return;
  wie = id; w = avonden[id]; S = staat[id] ||= nieuw();
  /* Verder na het eerste hoofdstuk: de avond van voor het inloggen terugzetten. De foto's en de vraag bij de afslag komen dan nog eens. */
  let verdergaan = false;
  /* Terug uit de kassa: de avond van toen, met de brief dicht op tafel. */
  const post = !gast && BRIEF.lees(), terugMetBrief = !S.plek && post?.wie === id && !!w.plekken[post.avond?.plek] && !!post.zin;
  if (terugMetBrief) S = staat[id] = Object.assign(nieuw(), post.avond, { zin: post.zin, klaar: true, gezegd: true });
  if (!gast) try {
    const h = JSON.parse(sessionStorage.getItem("las-hoofdstuk"));
    if (h?.wie === id && !S.plek && w.plekken[h.avond.plek]) { S = staat[id] = Object.assign(nieuw(), h.avond, { gezegd: false, fotos: [] }); verdergaan = true; }
    if (h) sessionStorage.removeItem("las-hoofdstuk");
  } catch { /* opslag uit */ }
  const eerste = !S.plek, terug = S.lijst; S.lijst = null;
  $("spel").hidden = true; $("onderweg").classList.remove("aan"); $("kamer").style.setProperty("--p", 0);
  $("naam").textContent = m.name;
  $("pa-n").textContent = `${m.name} is een AI-personage`;
  $("bericht").placeholder = w.leeg; $("bericht").value = "";
  $("x-foto").textContent = `Vraag ${m.name} om een foto`; $("x-verhaal").href = `companions.html?profile=${id}#avond`; $("x-verhaal").textContent = `Lees het avondverhaal van ${m.name}`;
  $("x-profiel").textContent = `Profiel en alle foto's van ${m.name}`; $("x-profiel").href = `companions.html?profile=${id}`;
  document.title = `${m.name}: LoveAndSex.nl`;
  teken(); leeg();
  terug?.forEach((n) => n.classList.remove("nieuw")); $("lijst").replaceChildren(...(terug || []));
  const terugzien = eerste && bouwTerug(id, inVerhaal);
  if (terugzien) w.plekken.terug = terugzien;
  if (eerste) naarPlek(terugzien ? "terug" : w.begin); else zetRuimte();
  warm(S.hitte); tekenGeheim(); $("rol").scrollTo(0, 1e6);
  if (location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
  if (!deur.hidden) deur.classList.add("open");
  if (zwaai) { $("naam").focus({ preventScroll: true }); if (!KORT.matches) await wacht(900); if (mijn !== beurt) return; }
  if (terugMetBrief) {
    toon(el("p", "regel", `${$("klok").textContent}, ${plek().naam}`)); bezig = false; knoppen();
    if (briefKan()) brief(!!post.betaald || (live() && credits > 0)); else BRIEF.vergeet();
    return;
  }
  if (verdergaan) toon(el("p", "regel", `${$("klok").textContent}, ${plek().naam}. Jullie gaan verder waar je was.`));
  if (eerste && kiesbaar && !terugzien) {
    toon(el("p", "regel", `De toon is ${TONEN[stand][0]}. Veranderen kan bij het plusje.`));
    if (geweest.has(id) && w.groet[stand]) S.antw = { t: w.groet[stand] };
  }
  /* Net binnen vanuit de eerste ontmoeting of de blind date: één zin meegenomen, die daarna meteen weg is. */
  if (eerste) try {
    const mee = JSON.parse(sessionStorage.getItem("las-meegenomen")); sessionStorage.removeItem("las-meegenomen");
    if (mee?.wie === id) S.antw = { t: String(mee.regel) };
  } catch { /* opslag uit */ }
  if (S.antw) { const { t, stuk } = S.antw; S.antw = null; toon(el("p", "zij", t)); if (stuk && !heeftStuk()) geefStuk(); }
  if (S.bezig) { bezig = false; knoppen(); return; }
  verder(mijn);
};
$("deurblad").onanimationend = () => { $("deurblad").hidden = true; };

const gang = () => {
  $("deuren").replaceChildren(...window.COMPANIONS.map((c) => {
    const b = el("button"), l = el("span", "lijst8"), i = el("img"), blad = el("span", "blad");
    b.type = "button"; b.style.setProperty("--tint", c.color); b.style.setProperty("--x", DEUR[c.id][1]);
    if (c.id === wie) b.setAttribute("aria-current", "true");
    i.src = `images/${DEUR[c.id][0]}-640.webp`; i.alt = "";
    blad.append(el("i"), el("i"), el("i")); l.append(i, blad);
    b.append(l, el("strong", "", c.name), el("small", "", c.id === wie ? "Hier ben je nu" : staat[c.id] ? "Jullie avond loopt nog" : c.id === ik.deur ? "Verwacht je" : "Klop eens aan"));
    b.onclick = () => { $("gang").close(); if (c.id !== wie) ga(c.id, true); };
    return b;
  }));
  $("gang").showModal();
};

/* Kleine wolkjes bij de knop waar je op drukt. */
for (const id of ["p-credits", "p-ai", "p-extra", "p-geheim"]) $(id).addEventListener("toggle", (e) => {
  if (e.newState !== "open") return;
  const r = document.querySelector(`[popovertarget=${id}]`).getBoundingClientRect(), p = $(id), h = p.offsetHeight, w = p.offsetWidth;
  p.style.left = `${Math.max(16, Math.min(innerWidth - w - 16, r.left))}px`;
  p.style.top = `${r.bottom + h + 12 > innerHeight ? r.top - h - 10 : r.bottom + 10}px`;
});

/* Typen kan alleen als de AI echt meeleest. In een vooraf geschreven avond kies je een antwoord. */
$("vorm").onsubmit = (e) => {
  e.preventDefault(); const t = $("bericht").value.trim(); if (!t || bezig || S.bezig || !live() || op()) return;
  $("bericht").value = ""; praat(t);
};
/* Een grens gaat altijd voor. Praat het personage nog, dan geldt de rustiger toon vanaf de volgende zin. */
$("rustig").onclick = () => {
  if (S.klaar || bezig || S.bezig) { zetToon("plagend"); $("onder-tekst").textContent = "Goed, rustiger. Dat geldt vanaf de volgende zin."; return; }
  grens("Liever rustiger.");
};
$("x-rustig").onclick = () => { $("p-extra").hidePopover(); $("rustig").onclick(); };
$("x-foto").onclick = () => { $("p-extra").hidePopover(); vraagFoto(); };
$("x-opnieuw").onclick = () => { $("p-extra").hidePopover(); if (!S.bezig) opnieuw(); };
$("x-toon").onclick = () => { $("p-extra").hidePopover(); vraagToon(); };
$("to-dicht").onclick = () => $("toonkeuze").close();
$("geluid").onclick = () => { const wel = $("geluid").getAttribute("aria-pressed") !== "true"; $("geluid").setAttribute("aria-pressed", wel); LEVEN.geluid(wel); };
$("x-ai").onclick = () => { ai = 1 - ai; $("p-extra").hidePopover(); teken(); };
$("pa-stop").onclick = async () => {
  const r = await api("ai", { akkoord: false });
  if (r.ok) { ik.ai = r.ik.ai; uitleg(); $("p-ai").hidePopover(); }
};
$("gang-open").onclick = gang;
$("gang-dicht").onclick = () => $("gang").close();
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (ik && DEUR[h] && h !== wie) ga(h, true); });

const weg = () => { signedIn(false); location.replace("account.html"); };
const laad = async () => {
  $("opnieuw").hidden = true; $("wacht-tekst").textContent = "Even je deur openen...";
  const r = await api("me");
  /* Geen account, of een sessie die is verlopen. Wie was ingelogd, gaat naar de deur; de rest speelt het eerste hoofdstuk. */
  if (r.error === "login" && window.LAS.signedIn) { weg(); return; }
  if (r.error === "login") {
    $("wacht").hidden = true; await window.LAS.askAge();
    gast = true; stand = "spannend"; kiesbaar = false; ik = { gesprekken: [], ai: { wie: [], aanbieders: [] } };
    $("naar-dash").href = "index.html"; $("naar-dash").textContent = "Naar de homepage"; binnen(); return;
  }
  if (r.ok && !r.ik.leeftijd) { location.replace("account.html#leeftijd"); return; }
  if (!r.ok) { $("wacht-tekst").textContent = r.message; $("opnieuw").hidden = false; return; }
  ik = r.ik; credits = telt(ik);
  signedIn(true); binnen();
};
const binnen = () => {
  $("wacht").hidden = true; $("kamer").hidden = false; LEVEN.meet();
  const h = location.hash.slice(1);
  ga(DEUR[h] ? h : ik.gesprekken[0]?.id || ik.deur || "sophie", true);
};
$("opnieuw").onclick = laad;
/* Na uitloggen mag de terugknop geen oud gesprek tonen. */
addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
laad();
})();
