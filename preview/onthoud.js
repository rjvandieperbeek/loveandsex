/* Na de avond: wat mag het personage onthouden? Een zin die je vasthoudt tot hij goud is, bewaart de server (api/weet.php); de rest valt uit elkaar tot stof.
   Daarna kun je meteen door naar de volgende avond, bij de deur uit de gang (gang/wereld.js, wordt pas hier geladen). kamer.js opent dit en gaat daarna verder.
   Verandert de tekst waarmee iemand toestemming geeft (k-uitleg), pas dan ook WEET_TOESTEMMING in api/weet.php aan. */
window.ONTHOUD = (() => {
  const { el } = window.LAS, kalm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const TEL = ["", "één ding", "twee dingen", "drie dingen", "vier dingen"];
  const D = el("dialog", "onthoud"), $ = (s) => D.querySelector(s);
  D.setAttribute("aria-labelledby", "k-kop");
  D.innerHTML = `<img class="k-foto" alt=""><section class="k-kies"><h2 id="k-kop" tabindex="-1">“Mag ik iets onthouden?”</h2><p class="k-hint"></p><ul></ul><p class="k-fout" role="alert"></p>
    <div class="k-knop"><button type="button" class="goud k-klaar"></button><button type="button" class="k-later">Nu niet</button></div><p class="k-uitleg"></p></section>
    <section class="k-deur" aria-labelledby="k-kop2" hidden><canvas class="k-doek" aria-hidden="true"></canvas><div class="k-aan"><p class="k-klok" aria-hidden="true">23:52</p><h2 id="k-kop2" tabindex="-1"></h2><p class="k-zin"></p>
    <div class="k-knop"><button type="button" class="goud k-klop">Klop aan</button><button type="button" class="k-later">Ik kom een andere avond terug</button></div></div></section>
    <canvas class="k-stof" aria-hidden="true"></canvas><i class="k-flits" aria-hidden="true"></i>`;
  document.body.append(D);
  let o, mag, beurt = 0;                 /* o: wat kamer.js meegeeft. mag: de gouden zinnen */

  /* ---------- een zin vasthouden ---------- */
  const knopTekst = () => { const n = mag.size, u = o.zinnen.length - n; $(".k-klaar").textContent = !n ? "Laat alles vervagen" : !u ? "Bewaar ze allemaal" : `Bewaar ${n === 1 ? "deze zin" : `deze ${["", "", "twee", "drie"][n]}`}, vergeet de rest`; };
  const maakZin = (z) => {
    const li = el("li"), b = el("button", "k-regel"); b.type = "button"; b.append(el("span", "", z.tekst)); b.setAttribute("aria-pressed", "false"); li.append(b);
    let x = 0, vast = false, t0 = 0, raf = 0, aan = false, net = false;
    const zet = (ja) => { aan = ja; x = +ja; ja ? mag.add(z.id) : mag.delete(z.id); b.style.setProperty("--v", x); b.setAttribute("aria-pressed", String(ja)); knopTekst(); if (ja) { navigator.vibrate?.(18); $(".k-hint").classList.remove("roep"); } };
    const lus = (t) => { x = Math.max(0, Math.min(1, x + Math.min(60, Math.max(0, t - t0)) / (vast ? 620 : -260))); t0 = t; b.style.setProperty("--v", x); if (x >= 1) { net = true; vast = false; zet(true); return; } if (vast || x > 0) raf = requestAnimationFrame(lus); };
    b.onpointerdown = (e) => { net = false; if (e.button || kalm || aan) return; vast = true; cancelAnimationFrame(raf); t0 = performance.now(); raf = requestAnimationFrame(lus); };
    b.onpointerup = b.onpointercancel = b.onpointerleave = () => { if (vast) { vast = false; $(".k-hint").classList.add("roep"); } };
    b.oncontextmenu = (e) => e.preventDefault();
    /* Tikken op een gouden zin maakt hem weer los. Met toetsenbord, schermlezer of 'minder beweging' is één keer drukken genoeg. */
    b.onclick = (e) => { if (net) { net = false; return; } if (aan) zet(false); else if (kalm || !e.detail) zet(true); };
    return li;
  };

  /* ---------- letters worden stof, of goud dat naar de deur zweeft ---------- */
  const letters = (n, kleur) => {
    const c = el("canvas"), g = c.getContext("2d", { willReadFrequently: true }), r = n.getBoundingClientRect(), st = getComputedStyle(n), uit = []; if (!r.width) return uit;
    c.width = Math.ceil(r.width) + 4; c.height = Math.ceil(r.height) + 4; g.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
    const t = n.firstChild, a = document.createRange();
    for (const m of t.data.matchAll(/\S+/g)) { a.setStart(t, m.index); a.setEnd(t, m.index + m[0].length); const q = a.getBoundingClientRect(); g.fillText(m[0], q.left - r.left, q.top - r.top + q.height * .77); }
    const p = g.getImageData(0, 0, c.width, c.height).data;
    for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (p[(y * c.width + x) * 4 + 3] > 70) uit.push({ x: r.left + x, y: r.top + y, k: kleur, u: x / c.width, a: Math.random(), b: Math.random() });
    return uit;
  };
  const vlieg = (stof, duur, stap) => new Promise((klaar) => {
    const c = $(".k-stof"), s = Math.min(2, devicePixelRatio), g = c.getContext("2d"); if (kalm || !stof.length) { klaar(); return; }
    c.width = innerWidth * s; c.height = innerHeight * s; g.scale(s, s); let t0;
    const f = (t) => { t0 ??= t; const q = (t - t0) / duur; g.clearRect(0, 0, innerWidth, innerHeight); if (q >= 1 || !D.open) { klaar(); return; } for (const d of stof) stap(g, d, q); requestAnimationFrame(f); }; requestAnimationFrame(f);
  });
  const waai = (g, d, q) => { const u = Math.max(0, Math.min(1, (q - d.u * .35 - d.a * .1) / .55)); if (u >= 1) return; g.globalAlpha = (1 - u) * .8; g.fillStyle = d.k; g.fillRect(d.x + (40 + d.b * 120) * u * u, d.y - (20 + d.a * 90) * u * u + Math.sin(u * 5 + d.x * .05) * 6 * u, 2 - u, 2 - u); };

  /* ---------- de deur ---------- */
  let Z = null, belofte = null, loopt = false, vorig = 0;
  const script = (src) => new Promise((ok, nee) => { const s = el("script"); s.src = src; s.onload = ok; s.onerror = nee; document.head.append(s); });
  const maat = () => { if (!Z) return; Z.vrij(innerWidth >= 760 ? { x: .03, y: .02, b: .76, h: .8 } : { x: 0, y: .1, b: 1, h: .6 }); Z.stand("gang"); Z.maat(); };
  const laad = () => belofte ||= (async () => {
    try {
      const [vormen] = await Promise.all([fetch("gang/licht/gang.bin?v=2").then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }), script("gang/basis.js?v=1").then(() => script("gang/wereld.js?v=2")), document.fonts.load('500 40px "Playfair Display"')]);
      const z = window.LAS_WERELD.maakWereld($(".k-doek"), window.LAS_GANG.W, { stil: kalm, vormen });
      z.wie(0); z.tellen(Array(8).fill(0)); await z.geladen; Z = z; z.sleutel({ zicht: 0 });
    } catch { $(".k-deur").classList.add("zonder"); }
  })();
  const zicht = () => Z && D.open && !$(".k-deur").hidden && !document.hidden;
  const lus = (t) => { if (!zicht()) { loopt = false; return; } requestAnimationFrame(lus); const d = Math.min(.05, (t - vorig) / 1000 || 0); Z.tempo(t - vorig); vorig = t; Z.beeld(d); };
  const wek = () => { if (zicht() && !loopt) { loopt = true; vorig = performance.now(); requestAnimationFrame(lus); } };
  addEventListener("resize", () => { if (zicht()) maat(); }); document.addEventListener("visibilitychange", wek);
  D.addEventListener("pointermove", (e) => { if (zicht() && e.pointerType === "mouse") Z.muis(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); });

  /* De klok loopt door de nacht en de dag heen; aan het eind gaat haar deur op een kier. */
  const nacht = async (goud = []) => {
    const mijn = ++beurt, vak = $(".k-deur"), nr = window.COMPANIONS.findIndex((c) => c.id === o.id);
    await Promise.race([laad(), new Promise((r) => setTimeout(r, 6000))]); if (mijn !== beurt || !D.open) return;
    vak.classList.add("nacht"); $(".k-klok").textContent = "23:52"; $("#k-kop2").textContent = `Dit neemt ${o.hij} mee de nacht in`; $(".k-zin").textContent = "";
    $(".k-kies").hidden = true; $(".k-foto").hidden = true; vak.hidden = false; $("#k-kop2").focus({ preventScroll: true });
    if (Z) { maat(); Z.plek(nr); Z.actief(nr, 0); Z.licht(.3); wek(); }
    const X = innerWidth / 2, Y = innerHeight * (innerWidth >= 760 ? .5 : .46);
    vlieg(goud, 2300, (g, d, q) => { const u = Math.max(0, Math.min(1, (q - d.a * .3) / .7)), e = u * u * (3 - 2 * u), ver = Math.sin(u * 3.14) * (60 + d.b * 90), h = d.b * 6.28 + u * 4, z = 2.2 - e; g.globalAlpha = u > .85 ? (1 - u) / .15 : 1; g.fillStyle = d.k; g.fillRect(d.x + (X - d.x) * e + Math.cos(h) * ver, d.y + (Y - d.y) * e + Math.sin(h) * ver * .6, z, z); });
    const van = 1432, tot = 1440 + 1290, duur = kalm ? 1 : 3600; let t0;
    await new Promise((ok) => { const f = (t) => { if (mijn !== beurt || !D.open) { ok(); return; } t0 ??= t; const q = Math.min(1, (t - t0) / duur), e = q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2, m = Math.floor(van + (tot - van) * e) % 1440; $(".k-klok").textContent = `${String(m / 60 | 0).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; if (Z) { Z.licht(.3 + .7 * e); Z.actief(nr, .3 * Math.max(0, e - .75) * 4); } q < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
    if (mijn !== beurt || !D.open) return;
    vak.classList.remove("nacht"); $("#k-kop2").textContent = "De volgende avond"; $(".k-zin").textContent = `${o.naam} weet nog ${TEL[o.weet()] || "wat jij koos"} van gisteren.`; $(".k-klop").disabled = false; $(".k-klop").focus({ preventScroll: true });
  };
  const dicht = () => { beurt++; if (D.open) D.close(); };
  $(".k-klop").onclick = async () => {
    const mijn = beurt, nr = window.COMPANIONS.findIndex((c) => c.id === o.id), F = $(".k-flits"); $(".k-klop").disabled = true;
    if (Z) { Z.actief(nr, .98); await new Promise((r) => setTimeout(r, kalm ? 0 : 650)); await Promise.race([Z.stapIn(nr), new Promise((r) => setTimeout(r, 3500))]); }
    if (mijn !== beurt || !D.open) return;
    if (!kalm) await F.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: "forwards" }).finished;
    F.getAnimations().forEach((a) => a.cancel()); dicht(); o.klop();
  };
  $(".k-klaar").onclick = async () => {
    const knop = $(".k-klaar"), mijn = ++beurt; knop.disabled = true; $(".k-fout").textContent = "";
    /* Eerst echt opslaan, dan pas het stof: wat je ziet, klopt met wat er is bewaard. */
    const r = await o.bewaar([...mag], o.zinnen.filter((z) => !mag.has(z.id)).map((z) => z.id)); if (mijn !== beurt) return;
    if (!r.ok) { knop.disabled = false; $(".k-fout").textContent = r.message || "Dit lukte niet. Probeer het zo nog eens."; return; }
    const blijft = [], gaat = []; D.querySelectorAll(".k-regel").forEach((b) => { const aan = b.getAttribute("aria-pressed") === "true"; (aan ? blijft : gaat).push(...letters(b.firstChild, aan ? "#f7d593" : "#d9c8b8")); });
    D.classList.add("k-weg"); if (gaat.length) await vlieg(gaat, 1500, waai); if (mijn !== beurt || !D.open) return;
    if (mag.size) nacht(blijft); else dicht();
  };
  D.querySelectorAll(".k-later").forEach((b) => { b.onclick = dicht; });
  D.addEventListener("close", () => { beurt++; o?.dicht(); });

  const begin = (opties) => { o = opties; mag = new Set(); D.classList.remove("k-weg"); $(".k-deur").hidden = true; $(".k-kies").hidden = $(".k-foto").hidden = false; $(".k-fout").textContent = ""; $(".k-klop").disabled = true; D.showModal(); laad(); };
  return {
    /* { id, naam, hij, foto, gy, zinnen: [{ id, tekst }], bewaar(ids, weg), weet(): aantal, klop(), dicht() } */
    vraag: (opties) => {
      begin(opties); $(".k-foto").src = o.foto;
      { /* op een telefoon staat de foto laag en breed: schuif hem zo dat het gezicht erin valt (gy = hoogte van het gezicht in de foto) */
        const F = $(".k-foto"), h = F.clientHeight, hoog = F.clientWidth * 4 / 3; F.style.setProperty("--y", `${Math.max(0, Math.min(1, ((o.gy ?? .2) * hoog - h * .42) / (hoog - h || 1))) * 100}%`); } $(".k-klaar").disabled = false; $(".k-hint").classList.remove("roep");
      $(".k-hint").textContent = `${kalm ? "Tik op een zin." : "Houd een zin vast."} Wat goud wordt, weet ${o.naam} de volgende keer nog. De rest vervaagt.`;
      $(".k-uitleg").innerHTML = `We bewaren alleen de gouden zinnen in je account, nooit jullie gesprek. Ze kunnen iets zeggen over je seksuele voorkeur, daarom kies jij. Wissen kan altijd. <a href="privacy.html#onthouden">Lees meer</a>`;
      $(".k-kies ul").replaceChildren(...o.zinnen.map(maakZin)); knopTekst(); $("#k-kop").focus({ preventScroll: true });
    },
    nacht: (opties) => { begin(opties); $(".k-kies").hidden = $(".k-foto").hidden = true; nacht(); }
  };
})();
