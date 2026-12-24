/* De spelletjes in de kamers. Elk spel krijgt zijn gegevens uit avond/<id>.json en geldig(): false zodra de bezoeker weg is.
   Antwoord: true (gewonnen), false (verloren), null (weggelopen), of bij kaarten het nummer van de getrokken kaart.
   Verliezen is overal net zo leuk als winnen, en elk spel is met toetsenbord te doen of over te slaan. */
window.SPELLEN = (() => {
  const $ = (id) => document.getElementById(id);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };
  const wacht = (ms) => new Promise((r) => setTimeout(r, ms));
  const knop = (tekst, c, doe) => { const b = el("button", c, tekst); b.type = "button"; b.onclick = doe; return b; };

  /* Opent het speelvlak en ruimt het altijd weer op. maak(klaar, sp) geeft een opruimfunctie terug. */
  const vlak = (stand, geldig, maak) => new Promise((klaar) => {
    const k = $("kamer"), sp = $("spel"); let af = false, op;
    const stop = (x) => { if (af) return; af = true; clearInterval(kijk); op?.(); k.classList.remove(stand); sp.hidden = true; sp.replaceChildren(); klaar(x); };
    const kijk = setInterval(() => { if (!geldig()) stop(null); }, 150);
    k.classList.add(stand); sp.hidden = false; op = maak(stop, sp);
  });
  const luister = (soort, doe) => { addEventListener(soort, doe, true); return () => removeEventListener(soort, doe, true); };
  const buiten = (e) => e.target.closest?.("header,.spel button,dialog");

  /* Elkaar aankijken: tikken of typen is wegkijken. */
  const kijk = (s, geldig, hem) => vlak("kijken", geldig, (stop, sp) => {
    let t = s.duur, los = [];
    const n = el("strong", "", String(t)); sp.append(n, el("p", "", `Kijk ${hem} aan en beweeg niet.`), el("small", "", "Tik ergens om weg te kijken"));
    const tel = setInterval(() => { if (--t < 1) stop(true); else n.textContent = t; }, 1000);
    const weg = (e) => { if (e.key === "Tab" || buiten(e)) return; e.preventDefault(); stop(false); };
    const start = setTimeout(() => { los = [luister("pointerdown", weg), luister("keydown", weg)]; }, 700);
    return () => { clearInterval(tel); clearTimeout(start); los.forEach((f) => f()); };
  });

  /* Ogen dicht: alles zwart, je leest alleen wat er gebeurt. */
  const donker = (s, geldig) => vlak("dicht", geldig, (stop, sp) => {
    const r = el("p", "stem"); let weg = false; sp.append(r, knop("Toch even gluren", "lijn", () => stop(false)));
    (async () => { for (const x of s.regels) { r.classList.remove("aan"); await wacht(500); if (weg) return; r.textContent = x; r.classList.add("aan"); await wacht(2700); if (weg) return; } stop(true); })();
    return () => { weg = true; };
  });

  /* Een kaart trekken. De vorm van de kaart hoort bij het personage en staat in kamer.css. */
  const kaarten = (s, geldig, _, toon) => new Promise((klaar) => {
    const d = el("div", "kaarten"), h = s.kaarten.map((q, i) => [q, i]).sort(() => Math.random() - .5); let op = false;
    h.forEach(([q, nr], i) => {
      const b = knop("", "krt", async () => { if (op || !geldig()) return; op = true; d.classList.add("gekozen"); b.classList.add("om"); b.setAttribute("aria-label", q[0]); await wacht(1500); klaar(geldig() ? nr : null); });
      const v = el("span"), voor = el("b", q[0].length > 9 ? "lang" : ""); voor.dataset.k = q[0]; voor.append(el("em", "", q[0]));
      b.setAttribute("aria-label", `Draai kaart ${i + 1} om`); v.append(el("i"), voor); b.append(v); d.append(b);
    });
    toon(d);
    const k = setInterval(() => { if (!geldig()) { clearInterval(k); klaar(null); } else if (op) clearInterval(k); }, 200);
  });

  /* Malik: de maat vasthouden. Vier tellen mee, daarna zes op eigen gevoel. */
  const maat = (_, geldig) => vlak("speelt", geldig, (stop, sp) => {
    const T = 780, ring = el("i", "ring"), p = el("p", "", "Tik mee op elke tel"), rij = el("div", "tellen"), t0 = performance.now() + 900, tik = [];
    for (let i = 0; i < 10; i++) rij.append(el("i"));
    sp.append(ring, p, rij, knop("Laat maar", "lijn", () => stop(false)));
    const slag = () => { ring.classList.remove("slag"); void ring.offsetWidth; ring.classList.add("slag"); };
    const timers = Array.from({ length: 10 }, (_, i) => setTimeout(() => {
      if (i < 4) { slag(); rij.children[i].className = "aan"; }
      if (i === 4) { p.textContent = "Nu zonder mij. Ga door."; ring.classList.add("los"); }
    }, 900 + i * T));
    const einde = setTimeout(() => {
      const zelf = tik.filter((x) => x > t0 + 3.4 * T), stap = zelf.slice(1).map((x, i) => Math.abs(x - zelf[i] - T));
      stop(zelf.length > 4 && stap.reduce((a, b) => a + b, 0) / stap.length < 125);
    }, 900 + 9.6 * T);
    const doe = (e) => { if (buiten(e) || e.repeat || (e.type === "keydown" && e.key !== " " && e.key !== "Enter")) return; e.preventDefault(); const nu = performance.now(); tik.push(nu); ring.classList.remove("raak"); void ring.offsetWidth; ring.classList.add("raak"); const i = Math.round((nu - t0) / T); if (i > 3 && i < 10) rij.children[i].className = "aan"; };
    const los = [luister("pointerdown", doe), luister("keydown", doe)];
    return () => { timers.forEach(clearTimeout); clearTimeout(einde); los.forEach((f) => f()); };
  });

  /* Amara: stilzitten terwijl ze tekent. schets() maakt ook de tekening die daarna in het gesprek komt. */
  const LIJNEN = ["M118 34C104 26 84 30 74 44C68 53 66 60 66 68C65 74 60 81 56 87C54 90 57 92 62 93", "M62 93C61 96 59 98 60 101C62 102 64 103 64 104C62 106 61 108 63 111C65 115 63 120 68 125C74 130 84 129 92 126", "M92 126C94 136 93 146 86 154C72 160 58 168 50 184C44 198 42 216 42 244", "M124 104C125 122 130 138 142 148C158 156 168 168 172 190C176 208 176 226 176 244", "M118 34C136 34 148 50 146 70C145 88 136 100 124 104M118 34C108 40 98 44 88 45C82 46 78 50 74 56M126 38C134 48 138 62 134 78C131 88 126 94 120 98M110 42C118 50 122 60 120 72", "M112 74C117 69 124 73 122 81C121 88 114 92 112 88M116 78C119 78 119 83 115 84", "M72 72C76 69 81 69 85 72M75 75C78 77 81 77 84 75M70 63C75 59 82 59 87 62", "M68 106C71 106 74 105 76 103M88 118C93 114 97 108 99 101", "M60 214C80 224 112 226 134 214M86 154C96 164 112 166 126 158M152 176C150 196 150 220 152 244", "M30 176C28 200 28 224 30 246M30 176C36 171 42 172 46 178M32 206H40", "M58 196l10 18M64 190l12 24M72 186l12 28M146 60l6 14M142 52l8 16"];
  const schets = (neus) => {
    const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "16 14 172 240"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "schets");
    LIJNEN.forEach((d) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("pathLength", 1); s.append(p); });
    if (neus) { const c = document.createElementNS(NS, "path"); c.setAttribute("d", "M69 86a13 13 0 1 0-26 0a13 13 0 1 0 26 0M49 80q3-5 9-4"); c.setAttribute("class", "neus"); s.append(c); }
    return s;
  };
  const teken = (s, geldig) => vlak("speelt", geldig, (stop, sp) => {
    const vel = el("div", "vel"), t = schets(), lijnen = [...t.children]; vel.append(t); let weg = 0, vorig = null, raf, los = [];
    lijnen.forEach((l) => { l.style.strokeDasharray = 1; l.style.strokeDashoffset = 1; });
    sp.append(vel, el("p", "", "Zit stil. Niet tikken, niet bewegen."), knop("Ik moet bewegen", "lijn", () => stop(false)));
    const t0 = performance.now() + 900, f = (nu) => { const v = Math.max(0, (nu - t0) / (s.duur * 1000)) * lijnen.length; lijnen.forEach((l, i) => { l.style.strokeDashoffset = 1 - Math.min(1, Math.max(0, v - i)); }); if (v >= lijnen.length) stop(true); else raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    const start = setTimeout(() => { los = [luister("pointermove", (e) => { if (vorig) weg += Math.hypot(e.clientX - vorig[0], e.clientY - vorig[1]); vorig = [e.clientX, e.clientY]; if (weg > 90) stop(false); }), luister("pointerdown", (e) => { if (!buiten(e)) stop(false); }), luister("keydown", (e) => { if (e.key !== "Tab" && !buiten(e)) stop(false); })]; }, 1500);
    return () => { cancelAnimationFrame(raf); clearTimeout(start); los.forEach((x) => x()); };
  });

  /* Ravi: niet lachen. Vasthouden is serieus blijven, loslaten is lachen. */
  const plooi = (s, geldig) => vlak("speelt", geldig, (stop, sp) => {
    const r = el("p", "stem aan", "Zet je gezicht op serieus en hou de knop vast."), b = knop("", "goud houvast"), t = el("small", "", ""); b.append("Ik lach niet"); let vast = false, weg = false;
    sp.append(r, b, t, knop("Oké, ik lach", "lijn", () => stop(false)));
    const begin = async () => {
      if (vast || weg) return; vast = true; b.classList.add("vast"); t.textContent = "Niet loslaten";
      for (const x of s.regels) { r.classList.remove("aan"); await wacht(450); if (weg) return; r.textContent = x; r.classList.add("aan"); await wacht(3300); if (weg) return; }
      stop(true);
    };
    const los = () => { if (vast) stop(false); };
    b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); begin(); }; b.onpointerup = b.onpointercancel = los; b.oncontextmenu = (e) => e.preventDefault();
    b.onkeydown = (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) begin(); } }; b.onkeyup = (e) => { if (e.key === " " || e.key === "Enter") los(); }; b.onblur = los;
    setTimeout(() => b.focus({ preventScroll: true }), 50);
    return () => { weg = true; };
  });

  /* Yuna: raad het geluid. Je hoort het en je ziet het, dus het lukt ook zonder geluid. */
  const oor = (s, geldig) => vlak("speelt", geldig, (stop, sp) => {
    const g = el("div", "golf"), p = el("p", "stem aan", "Wat hoor je?"), o = el("div", "keus3");
    for (let i = 0; i < 28; i++) { const b = el("i"); b.style.setProperty("--i", i); b.style.setProperty("--h", .25 + .75 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .6))); g.append(b); }
    const speel = () => { LEVEN.hart(); g.classList.remove("klopt"); void g.offsetWidth; g.classList.add("klopt"); };
    s.opties.forEach(([tekst, hint]) => { const b = knop(tekst, "lijn", () => { if (!hint) return stop(true); p.textContent = hint; b.disabled = true; speel(); }); o.append(b); });
    sp.append(g, p, o, el("small", "", "Zet je geluid aan, of kijk naar het ritme."), knop("Nog eens luisteren", "tekstknop", speel), knop("Zeg het maar", "tekstknop", () => stop(false)));
    const t = setTimeout(speel, 500);
    return () => clearTimeout(t);
  });

  /* Mateo: de lantaarn onder de ster houden terwijl de wind trekt. */
  const koers = (s, geldig) => vlak("speelt", geldig, (stop, sp) => {
    const z = el("div", "zee"), ster = el("i", "ster"), l = el("i", "lantaarn"), t = el("strong", "", String(s.duur)), rij = el("div", "roer"); z.append(ster, l);
    let x = 0, v = 0, duw = 0, goed = 0, op = 0, vorig = performance.now(), raf; const a = Math.random() * 6;
    const knoppen = [["Naar links", -1, "M15 5l-7 7 7 7"], ["Naar rechts", 1, "m9 5 7 7-7 7"]].map(([naam, kant, pad]) => { const b = knop("", "stuurknop"); b.setAttribute("aria-label", naam); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pad}"/></svg>`; b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); duw = kant; }; b.onpointerup = b.onpointercancel = () => { duw = 0; }; b.oncontextmenu = (e) => e.preventDefault(); return b; });
    rij.append(knoppen[0], t, knoppen[1]); sp.append(z, el("p", "", "Hou de lantaarn onder de ster"), rij, knop("Neem het roer maar over", "tekstknop", () => stop(false)));
    const f = (nu) => {
      const dt = Math.min(.1, (nu - vorig) / 1000); vorig = nu; op += dt;
      const wind = Math.sin(op / 1.5 + a) * .75 + Math.sin(op / .7 + a * 2) * .3;
      v += (wind * .9 + duw * 1.75 - v * 1.3) * dt; x = Math.max(-1, Math.min(1, x + v * dt)); if (Math.abs(x) === 1) v *= -.2;
      const raak = Math.abs(x) < .3; if (raak) goed += dt;
      l.style.left = `${50 + x * 46}%`; l.style.rotate = `${v * -16}deg`; z.classList.toggle("raak", raak); t.textContent = Math.max(0, Math.ceil(s.duur - op));
      if (op >= s.duur) stop(goed / s.duur > .55); else raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    const toets = (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; e.preventDefault(); duw = e.type === "keydown" ? k : 0; };
    const los = [luister("keydown", toets), luister("keyup", toets)];
    return () => { cancelAnimationFrame(raf); los.forEach((x) => x()); };
  });

  return { speel: { kijk, donker, kaarten, maat, schets: teken, plooi, luister: oor, koers }, schets };
})();
