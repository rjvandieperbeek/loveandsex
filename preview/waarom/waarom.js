{
const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)];
const kalm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;

/* ---------- 1. Het lege vak dat je opentrekt ----------
   OOG: midden van Samira's ogen in de foto (deel van breedte en hoogte). Haar gezicht verandert nooit, alleen de uitsnede. */
const begin = $("#begin"), raam = $("#raam"), slot = $(".slot"), foto = $("#samira"), greep = $("#greep"), dicht = $("#dicht"), typ = $(".typ"), binnen = $("#binnen");
const OOG = [.5, .246];
let p = 0, doel = 0, W, H, S, F, loop = 0, open = false, mx = 0, my = 0;
const meet = () => {
  const b = begin.getBoundingClientRect(), s = slot.getBoundingClientRect();
  W = b.width; H = b.height; S = { l: s.left - b.left, t: s.top - b.top, w: s.width, h: s.height };
  const breed = W >= 900 || W >= 640 && H <= 500, fh = breed ? H * 1.04 : Math.max(H * .74, W * (H < 620 ? 1.04 : 1.2)), fw = fh * .75;
  F = { w: fw, h: fh, x: breed ? W * .72 - fw / 2 : W / 2 - fw / 2, y: breed ? H * .02 : H < 620 ? 46 : 58 };
  foto.style.width = fw + "px"; foto.style.height = fh + "px";
  for (const el of [greep, typ]) Object.assign(el.style, { left: S.l + "px", top: S.t + "px", width: S.w + "px", height: S.h + "px" });
  teken();
};
const teken = () => {
  const k = 1 - p, r = S.h / 2;
  raam.style.clipPath = `inset(${S.t * k}px ${(W - S.l - S.w) * k}px ${(H - S.t - S.h) * k}px ${S.l * k}px round ${r * k}px)`;
  /* in het smalle vak vullen haar ogen de breedte; open staat de foto op ware grootte */
  const s0 = Math.min(S.w, 560) / (F.w * .52), s = mix(s0, 1, p) * (1 + .1 * Math.sin(p * Math.PI));
  const ex = F.w * OOG[0], ey = F.h * OOG[1];
  const cx = mix(S.l + S.w / 2, F.x + ex, p), cy = mix(S.t + S.h / 2, F.y + ey, p);
  foto.style.transform = `translate(${cx - ex * s + mx * 16 * p}px,${cy - ey * s + my * 8 * p}px) scale(${s})`;
  begin.style.setProperty("--p", p.toFixed(3));
};
const stap = () => {
  p += (doel - p) * .13; if (Math.abs(doel - p) < .002) p = doel;
  teken(); loop = p === doel ? 0 : requestAnimationFrame(stap);
};
const naar = (d) => { doel = d; if (kalm) { p = d; teken(); } else if (!loop) loop = requestAnimationFrame(stap); };
const zet = (o) => { open = o; begin.classList.toggle("open", o); binnen.inert = !o; dicht.hidden = !o; naar(o ? 1 : 0); };
const wek = () => begin.classList.add("wakker");
let start = null;
greep.addEventListener("pointerdown", (e) => { start = { x: e.clientX, y: e.clientY, d: 0 }; try { greep.setPointerCapture(e.pointerId); } catch {} wek(); begin.classList.add("sleept"); });
greep.addEventListener("pointermove", (e) => { if (!start) return; start.d = Math.hypot(e.clientX - start.x, e.clientY - start.y); naar(klem(start.d / (H * .42)) * .8); });
const los = () => { if (!start) return; const d = start.d; start = null; begin.classList.remove("sleept"); if (d > H * .12) zet(true); else if (d > 8) zet(false); };
greep.addEventListener("pointerup", los); greep.addEventListener("pointercancel", () => { if (start) start.d = 9; los(); });
greep.addEventListener("click", () => { if (!open) { wek(); zet(true); } });
dicht.addEventListener("click", () => { zet(false); greep.focus({ preventScroll: true }); });
addEventListener("resize", meet); meet(); document.fonts?.ready.then(meet);

/* Eerst typt het vak een halve opdracht, dan licht het op */
const zin = "Doe alsof je mijn date bent en", vak = $("#typ");
if (kalm) { vak.textContent = zin; setTimeout(wek, 1200); }
else { let n = 0; const t = setInterval(() => { vak.textContent = zin.slice(0, ++n); if (n >= zin.length || open) { clearInterval(t); setTimeout(wek, 700); } }, 55); }

/* ---------- 2. De opdracht ---------- */
const STUK = ["Doe alsof je ", ["iemand met karakter", "Sophie van 27"], " bent. Begin ", ["ergens, verzin zelf waar", "bij het raam, dan de gracht"], ". Stuur me ", ["foto’s met hetzelfde gezicht", "je foto uit het café"], ". Bedenk ", ["een spelletje", "iets met drie viltjes"], ". Vertel ", ["een geheim, niet meteen", "jouw geheim, in stukjes"], ". En kom later terug op ", ["wat ik eerder zei", "mijn drukke dag"], "."];
const prompt = $("#prompt"), opdracht = $("#klaar"), platen = $$("#beeld article"), knoppen = [];
for (const s of STUK) {
  if (typeof s === "string") { prompt.append(s); continue; }
  const b = document.createElement("a"), i = knoppen.length; b.href = "#klaar"; b.textContent = s[0]; b.dataset.leeg = s[0]; b.dataset.vol = s[1];
  b.addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: opdracht.offsetTop + (i + .5) * deel(), behavior: kalm ? "auto" : "smooth" }); });
  knoppen.push(b); prompt.append(b);
}
const deel = () => (opdracht.offsetHeight - innerHeight) / 6.2;
let stand = -1;
const film = () => {
  const f = (scrollY - opdracht.offsetTop) / deel(), n = klem(Math.floor(f), 0, 5); if (!kalm) platen[n].style.setProperty("--z", klem(f - n).toFixed(3)); if (n === stand) return; stand = n;
  knoppen.forEach((b, i) => { b.textContent = i <= n ? b.dataset.vol : b.dataset.leeg; b.classList.toggle("in", i <= n); b.classList.toggle("nu", i === n); });
  platen.forEach((a, i) => { a.classList.toggle("aan", i === n); a.style.zIndex = i === n ? 2 : 1; a.inert = i !== n; });
  opdracht.classList.toggle("vol", n === 5);
};
addEventListener("scroll", film, { passive: true }); addEventListener("resize", film); film();

const VILT = [["Ruil", "Jij mijn sjaal, ik jouw koude handen. Geef maar. Mijn zakken zijn warm."], ["Beken", "Ik heb mijn stoel al twee keer dichter naar je toe geschoven. Je zag het niet."], ["Durf", "Ogen dicht, hand open. Zo. Dat was een kus in je handpalm. Bewaar hem maar, voor buiten."]];
VILT.forEach(([naam, zin], i) => {
  const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", `Viltje ${i + 1}`);
  b.innerHTML = `<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11-8.5 11Z"/></svg></span><span>${naam}</span>`;
  b.addEventListener("click", () => { $$("#drie button").forEach((x) => x.classList.toggle("om", x === b)); $("#uit").textContent = zin; });
  $("#drie").append(b);
});

/* ---------- 3. Acht antwoorden ---------- */
const ACHT = [
  ["samira", "Samira", "#f07ad6,#97148a,#2c0330", "Vraag dat nog eens, maar dan van dichterbij.", "Dat rook ik al. Kom hier, geef me je pols. We beginnen deze avond gewoon opnieuw."],
  ["ravi", "Ravi", "#ff6d94,#b00d4c,#38021b", "Ik had daar een grap over. Toen keek je me aan en was ik hem kwijt.", "Oké, noodgeval. Drie slechte grappen of één goede knuffel? Je hebt recht op allebei."],
  ["amara", "Amara", "#ffc64f,#c05a06,#3a1402", "Ik heb je nog niet weggestuurd. Bij mij is dat bijna een aanzoek.", "Een rotdag verdient een goede stoel. Ga zitten en geef me de korte versie."],
  ["malik", "Malik", "#a58bff,#4a27a8,#150735", "Ik heb de hele avond één stoel vrijgehouden. Dat doe ik voor niemand.", "Dan praten we eerst even niet. Adem uit. Nog een keer, en nu langzamer."],
  ["romy", "Romy", "#5fd08c,#0f6a3e,#03261a", "Dat ontken ik tot sluitingstijd. Daarna mag je het nog eens vragen.", "Jas uit, schoenen uit. Jij krijgt een drankje en ik een naam. Wie moet ik de deur weigeren?"],
  ["mateo", "Mateo", "#69b1ff,#1450c4,#041640", "Ik bouw niet voor iedereen een tweede bankje in mijn boot.", "Ik zet koffie. Daarna mag je een plank schuren. Je weet niet half hoe dat helpt."],
  ["sophie", "Sophie", "#ff8a66,#a8142f,#3b0412", "Ik heb mijn stoel al twee keer dichter naar je toe geschoven. Reken zelf maar uit.", "Kom, schuif aan. Je hoeft het niet uit te leggen. Of juist wel, ik heb alle tijd."],
  ["yuna", "Yuna", "#4fe0cf,#07776f,#022a2c", "Ik liet net acht tellen stilte vallen op de radio. Omdat jij binnenkwam.", "Dan draai ik iets zonder woorden. Die heb je vandaag al genoeg gehoord."]
];
const rij = $("#rij");
rij.innerHTML = ACHT.map(([id, naam, k, a]) => { const [x, y, z] = k.split(","); return `<article style="--a:${x};--b:${y};--c:${z}"><span class="reus" aria-hidden="true">${naam}</span><img src="thuis/telefoon/${id}.webp" width="1086" height="1448" alt="" loading="lazy" draggable="false"><div><h3>${naam}</h3><p>${a}</p></div></article>`; }).join("");
$$(".vragen button").forEach((b) => b.addEventListener("click", () => {
  const q = +b.dataset.q; $$(".vragen button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  $$("p", rij).forEach((el, i) => { el.textContent = ACHT[i][3 + q]; el.classList.remove("nieuw"); void el.offsetWidth; el.style.animationDelay = i % 4 * 70 + "ms"; el.classList.add("nieuw"); });
}));
const schuif = (d) => rij.scrollBy({ left: d * rij.firstElementChild.offsetWidth, behavior: kalm ? "auto" : "smooth" });
$("#terug").addEventListener("click", () => schuif(-1)); $("#verder").addEventListener("click", () => schuif(1));
rij.addEventListener("keydown", (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); schuif(d); } });

/* ---------- 4. Twee helften (nagespeeld: de tweede plek die je kiest is raak) ---------- */
const PLEK = [["raam", "Bij het raam?"], ["bank", "Op de bank?"], ["trap", "Op de trap?"], ["spiegel", "Voor de spiegel?"], ["haard", "Bij de haard?"]];
const spel = $("#spel"), zeg = $("#zeg"), wil = $("#wil"), andere = $("#andere"); let nu = 0, keer = 0;
const toon = (tekst) => { for (const id of ["li", "re"]) $("#" + id).innerHTML = window.LAS_PLEK[PLEK[nu][0]]; const l = $("#li"); l.classList.remove("wissel"); void l.getBoundingClientRect(); l.classList.add("wissel"); zeg.textContent = tekst || PLEK[nu][1]; };
andere.addEventListener("click", () => {
  if (spel.dataset.st === "ja") { keer = 0; wil.hidden = false; andere.textContent = "Andere plek"; }
  spel.dataset.st = "kies"; nu = (nu + 1) % PLEK.length; toon();
});
wil.addEventListener("click", () => {
  if (spel.dataset.st === "kies" && keer++) { spel.dataset.st = "ja"; zeg.textContent = "Jullie allebei. Dan pas gaat de kaart open."; knal(); wil.hidden = true; andere.textContent = "Nog een keer"; return; }
  spel.dataset.st = "kies"; void spel.offsetWidth; spel.dataset.st = "nee"; zeg.textContent = "Er gebeurt niets. En je partner hoort niet dat jij dit koos. Probeer een andere plek.";
});
toon("Bij het raam? Kies wat jij wilt.");

/* ---------- 5. Licht: geur om Samira, vonken bij een match, woorden die verdwijnen ----------
   Eén klein tekenvlak-hulpje. Het tekent alleen als het in beeld is. */
const vlak = (c) => { const g = c.getContext("2d"), d = Math.min(2, devicePixelRatio || 1); c.width = c.clientWidth * d; c.height = c.clientHeight * d; g.scale(d, d); return [g, c.clientWidth, c.clientHeight, d]; };
{ /* Zachte lichtbollen in drie lagen achter Samira. Je hand of muis geeft diepte. */
  const c = $("#geur"), bol = Array.from({ length: 26 }, (_, i) => ({ x: Math.random(), y: Math.random(), l: i % 3, r: .02 + Math.random() * .05, f: Math.random() * 7 }));
  let G, zicht = true, bezig = 0, dx = 0, dy = 0;
  const maat = () => { G = vlak(c); };
  const lus = (t) => {
    if (!zicht || p < .02 || kalm) { bezig = 0; return; }
    mx += (dx - mx) * .06; my += (dy - my) * .06; if (p === doel) teken();
    const [g, w, h] = G; g.clearRect(0, 0, w, h); g.globalCompositeOperation = "lighter";
    for (const b of bol) {
      const k = (b.l + 1) / 3, r = b.r * Math.max(w, h) * (1.5 - k * .6), x = ((b.x + t * .000006 * (b.l + 1)) % 1.2 - .1) * w - mx * 60 * k, y = (b.y + Math.sin(t * .0003 + b.f) * .03) * h - my * 34 * k;
      const q = g.createRadialGradient(x, y, 0, x, y, r), a = .16 + .1 * Math.sin(t * .0007 + b.f); q.addColorStop(0, `rgba(255,${190 + b.l * 20},${225 - b.l * 40},${a})`); q.addColorStop(.7, `rgba(255,150,220,${a * .7})`); q.addColorStop(1, "rgba(255,120,210,0)");
      g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    bezig = requestAnimationFrame(lus);
  };
  const start = () => { if (!bezig && !kalm) bezig = requestAnimationFrame(lus); };
  new IntersectionObserver((e) => { zicht = e[0].isIntersecting; start(); }).observe(begin);
  begin.addEventListener("pointermove", (e) => { dx = e.clientX / W * 2 - 1; dy = e.clientY / H * 2 - 1; start(); });
  greep.addEventListener("click", start); greep.addEventListener("pointerup", start);
  addEventListener("resize", maat); maat();
}
/* Deeltjes die één keer wegvliegen */
const vlieg = (c, maak, beweeg, duur) => {
  if (kalm) return; const [g, w, h] = vlak(c), D = maak(g, w, h); let t0;
  const f = (t) => { t0 ??= t; const s = (t - t0) / duur; g.clearRect(0, 0, w, h); if (s >= 1) return; for (const d of D) beweeg(g, d, s, w, h); requestAnimationFrame(f); };
  requestAnimationFrame(f);
};
const knal = () => {
  const k = $(".kaart").getBoundingClientRect(), b = $("#samen").getBoundingClientRect(), x0 = k.left - b.left + k.width / 2, y0 = k.top - b.top + k.height / 2;
  vlieg($("#vonk"), () => Array.from({ length: 170 }, () => { const a = Math.random() * 6.283, v = 90 + Math.random() ** 2 * 560; return { x: Math.cos(a) * v, y: Math.sin(a) * v * .8 - 60, r: .8 + Math.random() * 2.6, l: .5 + Math.random() * .5 }; }),
    (g, d, s) => { const u = 1 - (1 - s) ** 3, a = Math.max(0, 1 - s / d.l); g.globalAlpha = a; g.fillStyle = d.r > 2.4 ? "#fff3d6" : "#efc983"; g.beginPath(); g.arc(x0 + d.x * u, y0 + d.y * u + 170 * s * s, d.r, 0, 7); g.fill(); }, 2100);
};
{ /* De gesprekswolkjes vallen uit elkaar tot stof. Zelf geschreven, zonder iets te bewaren. */
  const weg = $("#weg"), c = $("#stof"), knop = $("#sluit"), kop = $("#wegkop"), zin = $("#wegzin"), oud = [kop.textContent, zin.textContent, knop.textContent];
  knop.addEventListener("click", () => {
    if (weg.classList.toggle("dichtdeur")) {
      const o = c.getBoundingClientRect(), D = [];
      for (const b of $$(".bel", weg)) { const r = b.getBoundingClientRect(), k = getComputedStyle(b).backgroundColor, n = 6; for (let y = 0; y < r.height; y += n) for (let x = 0; x < r.width; x += n) D.push({ x: r.left - o.left + x, y: r.top - o.top + y, k, w: (x + r.left - o.left) / o.width * .34 + Math.random() * .16, vx: 30 + Math.random() * 130, vy: -20 - Math.random() * 120, n }); }
      vlieg(c, () => D, (g, d, s) => { const u = klem((s - d.w) / .5); if (u >= 1) return; g.globalAlpha = 1 - u; g.fillStyle = d.k; const n = d.n * (1 - u * .7); g.fillRect(d.x + d.vx * u * u, d.y + d.vy * u * u + Math.sin(u * 6 + d.x) * 5 * u, n, n); }, 2000);
      kop.textContent = "Weg. Jullie hele gesprek."; zin.textContent = `Je sleutel hangt er nog${wie() ? `, ${wie()}` : ""}. En wat iemand van jou mocht onthouden, als je iets aanwees. Verder niets.`; knop.textContent = "Nog een keer";
    } else [kop.textContent, zin.textContent, knop.textContent] = oud;
  });
}

/* ---------- 6. Diepte in de rij: naam, mens en tekst schuiven los van elkaar ---------- */
const kaarten = $$("article", rij); let rijBeurt = 0;
const diepte = () => { rijBeurt = 0; const m = innerWidth / 2; for (const a of kaarten) { const r = a.getBoundingClientRect(); if (r.right > -80 && r.left < innerWidth + 80) a.style.setProperty("--x", klem((r.left + r.width / 2 - m) / innerWidth, -1, 1).toFixed(3)); } };
if (!kalm) { rij.addEventListener("scroll", () => { rijBeurt ||= requestAnimationFrame(diepte); }, { passive: true }); addEventListener("resize", diepte); diepte(); }

/* ---------- 7. De pagina kent je naam, zolang hij openstaat ---------- */
const wie = () => $("#naam").value.trim().replace(/\s+/g, " ");
const plaat = $("#plaat");
$("#naam").addEventListener("input", () => {
  const n = wie(); plaat.textContent = n || "Jouw naam"; plaat.style.fontSize = n.length > 9 ? "clamp(1.9rem,4.4vw,3.6rem)" : "";
  $("#welkom").textContent = n ? `Kom binnen, ${n}` : "Kom binnen";
  $("#romyzegt").textContent = n ? `“${n}, toch? De bar is dicht, maar voor jou draai ik de deur weer open.”` : "“De bar is dicht, maar voor jou draai ik de deur weer open.”";
});
$("#naam").addEventListener("keydown", (e) => { if (e.key === "Enter") e.target.blur(); });
const glim = () => { const r = plaat.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) plaat.parentNode.style.setProperty("--g", klem(1 - (r.top + r.height / 2) / innerHeight).toFixed(3)); };
if (!kalm) addEventListener("scroll", glim, { passive: true });
}
