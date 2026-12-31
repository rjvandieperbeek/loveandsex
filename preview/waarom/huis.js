/* Het huis: dezelfde 3D-wereld als achter het inloggen (gang/wereld.js), hier bestuurd door te scrollen.
   Zonder WebGL of met minder beweging blijft het stilstaande beeld staan; de tekst werkt altijd. */
{
const $ = (s, o = document) => o.querySelector(s), klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const kalm = matchMedia("(prefers-reduced-motion:reduce)").matches, breed = matchMedia("(min-width:900px),(min-width:640px) and (max-height:500px)");
const ACHT = [
  ["sophie", "Sophie", .49, "#ff9a5c", "Ik hoorde je stap al. Kom je?"], ["romy", "Romy", .42, "#ffb14a", "We zijn dicht. Behalve voor jou."],
  ["malik", "Malik", .505, "#b48cff", "Precies op tijd."], ["amara", "Amara", .51, "#ffb640", "Er is nog precies plek voor één."],
  ["ravi", "Ravi", .48, "#ff6a6a", "Wachtwoord? Grapje. Of nee, toch niet."], ["yuna", "Yuna", .51, "#58d6b0", "Zachtjes. Ik wil alleen jou horen."],
  ["mateo", "Mateo", .5, "#7fb4ff", "Geef me je hand maar."], ["samira", "Samira", .51, "#f08ad0", "Ik wist dat jij het was."]
];
const huis = $("#huis"), doek = $("#doek"), flits = $("#flits"), stukken = [...huis.querySelectorAll("article")], dn = $("#dn"), dz = $("#dz"), naam = $("#naam");
/* Waar elk stuk begint, als deel van het scrollen */
const OPEN = .15, GANG = .31, BOL = .85;
const hoogte = () => huis.firstElementChild.clientHeight; /* zonder de vaste balk */
let Z = null, stuk = -1, deur = -1, vorm = "", gevraagd = false;
const deel = () => klem((scrollY - huis.offsetTop) / (huis.offsetHeight - innerHeight));

const zetStand = (s) => {
  const b = breed.matches, laag = hoogte() < 640;
  vorm = s + b + innerWidth + innerHeight;
  if (s === "gang") { Z.vrij(b ? { x: .12, y: .03, b: .76, h: .94 } : { x: 0, y: .15, b: 1, h: .66 }); Z.stand("gang"); }
  else if (s === "fles") { Z.vrij(b ? { x: .22, y: 0, b: .5, h: .86 } : { x: 0, y: .2, b: 1, h: .5 }); Z.stand("fles"); }
  else { Z.vrij(b ? { x: .21, y: 0, b: .5, h: .96 } : { x: 0, y: laag ? .27 : .24, b: 1, h: laag ? .44 : .5 }); Z.stand("voor"); }
  Z.maat();
};
const toon = () => {
  const q = deel(), s = q < OPEN ? 0 : q < GANG ? 1 : q < BOL ? 2 : 3;
  if (s !== stuk) { stuk = s; stukken.forEach((a, i) => { a.classList.toggle("aan", i === s); a.inert = i !== s; }); }
  /* door de gang: bij elke deur even stilstaan */
  const g = klem((q - GANG) / (BOL - GANG)) * 8, n = Math.min(7, Math.floor(g)), r = klem((g - n - .62) / .38), plek = Math.min(7, n + r * r * (3 - 2 * r)), dichtst = Math.round(plek);
  if (dichtst !== deur) { deur = dichtst; const [, a, , , z] = ACHT[deur]; dn.textContent = a; dz.textContent = `“${z}”`; if (!kalm) for (const e of [dn, dz]) { e.classList.remove("nieuw"); void e.offsetWidth; e.classList.add("nieuw"); } }
  /* het licht van de open deur verbindt de drie ruimtes */
  if (!kalm) flits.style.opacity = Math.max(1 - Math.abs(q - GANG) / .022, 1 - Math.abs(q - BOL) / .018, 0).toFixed(3);
  if (!Z) return;
  const st = s < 2 ? "voor" : s === 2 ? "gang" : "fles";
  if (vorm !== st + breed.matches + innerWidth + innerHeight) zetStand(st);
  if (s < 2) {
    const o = klem((q - OPEN + .02) / (GANG - OPEN - .03));
    Z.voorOpen(.1 + o * 1.35); Z.licht(.75 + o * .25);
    const b = breed.matches, laag = hoogte() < 640;
    Z.sleutel(o > .3 ? { zicht: 0 } : b ? { zicht: 1, x: .2, y: -.16, b: innerHeight < 500 ? .36 : .4 } : { zicht: 1, x: .02, y: laag ? .2 : .16, b: laag ? .6 : .74 });
  } else Z.sleutel({ zicht: 0 });
  if (s === 2) { Z.licht(1); Z.plek(plek); Z.actief(deur, .98); }
  if (s === 3) Z.fles(0, 60 + 440 * klem((q - BOL) / (1 - BOL - .04)));
};
const script = (src) => new Promise((ok, nee) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = nee; document.head.append(s); });
const start = async () => {
  if (gevraagd) return; gevraagd = true;
  try {
    const [vormen] = await Promise.all([fetch("gang/licht/gang.bin?v=2").then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }), script("gang/wereld.js?v=2"), document.fonts?.load('500 40px "Playfair Display"')]);
    const W = ACHT.map(([id, n, cx, warm]) => ({ id, naam: n, cx, warm, vh: 1448 / 1086, ruimte: `images/avond/${id}-ruimte.webp`, mens: `thuis/telefoon/${id}.webp` }));
    const z = window.LAS_WERELD.maakWereld(doek, W, { stil: kalm, vormen });
    z.wie(0); z.steen("#d98a4e"); z.naam(naam.value.trim()); z.tellen([14, 6, 3, 9, 2, 5, 1, 7]);
    await z.geladen; Z = window.Z = z; toon(); z.beeld(.016); huis.classList.add("klaar");
  } catch { return; }
  let zicht = false, loopt = false, vorig = 0;
  const lus = (t) => { loopt = zicht && !document.hidden; if (!loopt) return; requestAnimationFrame(lus); const d = Math.min(.05, (t - vorig) / 1000 || 0); Z.tempo(t - vorig); vorig = t; Z.beeld(d); };
  const wek = () => { if (!loopt) { loopt = true; vorig = performance.now(); requestAnimationFrame(lus); } };
  new IntersectionObserver((e) => { zicht = e[0].isIntersecting; wek(); }).observe(huis);
  document.addEventListener("visibilitychange", wek);
  huis.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") Z.muis(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); });
  /* de sleutel en de bol kun je draaien; gewoon naar beneden vegen blijft scrollen */
  let x = null; doek.style.touchAction = "pan-y"; $(".stappen", huis).style.touchAction = "pan-y";
  huis.addEventListener("pointerdown", (e) => { if (!e.target.closest("a,input,label")) x = e.clientX; });
  addEventListener("pointermove", (e) => { if (x == null) return; const d = (e.clientX - x) * .012; x = e.clientX; stuk === 3 ? Z.flesDuw(d) : stuk === 0 && Z.draaiSleutel(d, 0); });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { x = null; });
};
naam.addEventListener("input", () => Z?.naam(naam.value.trim()));
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); start(); } }, { rootMargin: "120% 0px" }).observe(huis);
addEventListener("scroll", toon, { passive: true }); addEventListener("resize", toon); toon();
}
