/* Gedeeld door account.html (poort.js) en dashboard.html (binnen.js): de acht met hun licht, de 3D-wereld en kleine hulpjes.
   De 3D-wereld zelf staat in wereld.js, gebouwd uit bron/ (zie README). Zonder WebGL blijft er een stilstaand beeld en werkt alles gewoon. */
window.LAS_GANG = (() => {
  const { DOORS } = window.LAS_KEY;
  const $ = (q, w = document) => w.querySelector(q), $$ = (q, w = document) => [...w.querySelectorAll(q)];
  const stil = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smal = () => innerWidth <= 900;
  const liggend = () => innerHeight <= 520 && innerWidth >= 560 && innerWidth <= 950;
  const klem = (x, a, b) => Math.min(b, Math.max(a, x));
  const wacht = (ms) => new Promise((k) => setTimeout(k, stil ? 0 : ms));

  /* cx: waar het gezicht zit in de losse foto (0 tot 1), warm: de kleur van het licht achter de deur, steen: de steen in de sleutel */
  const LICHT = {
    sophie: [.49, "#ff9a5c", "#d98a4e"], romy: [.42, "#ffb14a", "#6f9a3a"], malik: [.505, "#b48cff", "#7d5fc0"], amara: [.51, "#ffb640", "#d3a02a"],
    ravi: [.48, "#ff6a6a", "#c03a58"], yuna: [.51, "#58d6b0", "#33987f"], mateo: [.5, "#7fb4ff", "#3f77bd"], samira: [.51, "#f08ad0", "#c04a90"]
  };
  const W = DOORS.map((d) => ({
    ...d, naam: d.name, leeftijd: window.COMPANIONS.find((c) => c.id === d.id).age,
    cx: LICHT[d.id][0], warm: LICHT[d.id][1], steen: LICHT[d.id][2], vh: 1448 / 1086,
    groot: `images/${d.photo}-1086.webp`, midden: `images/${d.photo}-640.webp`, klein: `images/companions/${d.id}-640.webp`,
    ruimte: `images/avond/${d.id}-ruimte.webp`, mens: `thuis/telefoon/${d.id}.webp`
  }));
  const nr = (id) => Math.max(0, W.findIndex((w) => w.id === id));

  /* Een warme lichtflits verbindt de twee pagina's: je loopt het licht in en komt er aan de andere kant uit. */
  const flits = async (aan, ms = 420) => {
    const f = $("#flits");
    if (stil) { f.style.opacity = 0; return; }
    await f.animate([{ opacity: aan ? 0 : 1 }, { opacity: aan ? 1 : 0 }], { duration: ms, easing: "ease-in-out", fill: "forwards" }).finished;
  };

  const script = (src) => new Promise((ok, nee) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = nee; document.head.append(s); });
  /* Start de wereld. klaar(Z) mag alles klaarzetten voor het eerste beeld. Geeft null als het niet kan. */
  const start = async (klaar) => {
    let Z;
    try {
      const [vormen] = await Promise.all([
        fetch("gang/licht/gang.bin?v=2").then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }),
        script("gang/wereld.js?v=2"),
        Promise.race([Promise.all([document.fonts.load('500 40px "Playfair Display"'), document.fonts.load('600 40px "DM Sans"')]), new Promise((r) => setTimeout(r, 1500))])
      ]);
      Z = window.LAS_WERELD.maakWereld($("#doek"), W, { stil, vormen });
    } catch { document.body.classList.add("zonder"); return null; }
    window.Z = Z;
    klaar(Z);
    await Z.geladen;
    Z.beeld(.016);
    document.body.classList.add("klaar");
    const toneel = $(".toneel");
    let zicht = true, vorig = performance.now(), loopt = false;
    const lus = (q) => {
      loopt = zicht && !document.hidden && toneel.style.visibility !== "hidden";
      if (!loopt) return;
      requestAnimationFrame(lus);
      const d = Math.min(.05, (q - vorig) / 1000 || 0);
      Z.tempo(q - vorig); vorig = q; Z.beeld(d);
    };
    const wek = () => { if (loopt) return; loopt = true; vorig = performance.now(); requestAnimationFrame(lus); };
    new IntersectionObserver((e) => { zicht = e[0].isIntersecting; wek(); }).observe(toneel);
    document.addEventListener("visibilitychange", wek);
    Z.wek = wek;
    wek();
    return Z;
  };

  return { W, nr, $, $$, stil, smal, liggend, klem, wacht, flits, start };
})();
