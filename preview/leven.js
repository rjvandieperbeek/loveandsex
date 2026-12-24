/* Wat de ruimte laat leven: diepte, weer en geluid. De foto van het personage wordt nooit vervormd; hij schuift alleen
   een paar pixels ten opzichte van de ruimte erachter. Staat stil bij 'minder beweging' en als het tabblad niet zichtbaar is. */
window.LEVEN = (() => {
  const $ = (id) => document.getElementById(id);
  const stil = matchMedia("(prefers-reduced-motion:reduce)");
  const doek = $("weer"), pen = doek.getContext("2d");
  let weer = "stof", deeltjes = [], b = 0, h = 0, mx = 0, my = 0, dx = 0, dy = 0, vorig = 0, loopt = 0;

  const los = (d, nieuw) => {
    const r = Math.random;
    if (weer === "regen") Object.assign(d, { x: r() * b * 1.1, y: nieuw ? r() * h : -30, v: .7 + r() * .6, l: 12 + r() * 22, a: .1 + r() * .2 });
    else if (weer === "rook") Object.assign(d, { x: r() * b, y: h * (.15 + r() * .7), v: .006 + r() * .012, s: 90 + r() * 150, a: .025 + r() * .03, f: r() * 6 });
    else Object.assign(d, { x: r() * b, y: nieuw ? r() * h : h + 10, v: .008 + r() * .025, s: r() < .16 ? 7 + r() * 13 : 1 + r() * 1.8, a: .15 + r() * .4, f: r() * 6 });
    return d;
  };
  const maat = () => { b = doek.clientWidth; h = doek.clientHeight; doek.width = b; doek.height = h; zet(weer); };
  const zet = (w) => { weer = w; const n = w === "rook" ? 9 : Math.min(w === "regen" ? 110 : 46, b / (w === "regen" ? 9 : 22)); deeltjes = Array.from({ length: n }, () => los({}, true)); pen.clearRect(0, 0, b, h); };

  const teken = (t) => {
    loopt = requestAnimationFrame(teken);
    const dt = Math.min(50, t - vorig); vorig = t;
    /* Altijd een heel kleine, trage beweging; met de muis erbij kijk je echt om haar heen. */
    dx += (mx + Math.sin(t / 3100) * .35 - dx) * dt / 420; dy += (my + Math.sin(t / 4300) * .3 - dy) * dt / 420;
    $("ruimte").style.transform = `translate3d(${dx * -8}px,${dy * -4}px,0)`;
    $("lijf").style.transform = `translate3d(${dx * 6}px,${dy * 3}px,0)`;
    pen.clearRect(0, 0, b, h);
    if (weer === "regen") {
      pen.lineWidth = 1.1;
      for (const d of deeltjes) { d.y += d.v * dt; d.x -= d.v * dt * .12; if (d.y > h) los(d); pen.strokeStyle = `rgba(205,225,240,${d.a})`; pen.beginPath(); pen.moveTo(d.x + dx * 18, d.y); pen.lineTo(d.x + dx * 18 - d.l * .12, d.y + d.l); pen.stroke(); }
    } else for (const d of deeltjes) {
      d.f += dt / 1400; const rook = weer === "rook";
      if (rook) { d.x += d.v * dt; if (d.x - d.s > b) d.x = -d.s; } else { d.y -= d.v * dt; if (d.y < -20) los(d); }
      const x = d.x + dx * (rook ? 10 : 8 + d.s * 2) + Math.sin(d.f) * 8, a = d.a * (rook ? 1 : (.6 + .4 * Math.sin(d.f * 2.3)) * (d.s > 5 ? .28 : 1));
      if (rook) { const g = pen.createRadialGradient(x, d.y, 0, x, d.y, d.s); g.addColorStop(0, `rgba(235,225,205,${a})`); g.addColorStop(1, "rgba(235,225,205,0)"); pen.fillStyle = g; }
      else pen.fillStyle = `rgba(255,200,125,${a})`;
      pen.beginPath(); pen.arc(x, d.y, d.s, 0, 7); pen.fill();
    }
  };
  const aan = () => { cancelAnimationFrame(loopt); if (stil.matches || document.hidden) { pen.clearRect(0, 0, b, h); return; } vorig = performance.now(); loopt = requestAnimationFrame(teken); };
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } });
  addEventListener("resize", maat); document.addEventListener("visibilitychange", () => { aan(); if (ac) document.hidden ? ac.suspend() : ac.resume(); }); stil.addEventListener("change", aan);

  /* Omgevingsgeluid, ter plekke gemaakt: geen bestanden, en pas na een klik. */
  let ac, uit, soort = "bar", bron = [];
  const ruis = (maak, s = 4) => { const buf = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate), d = buf.getChannelData(0); maak(d); const n = ac.createBufferSource(); n.buffer = buf; n.loop = true; return n; };
  const speel = () => {
    const nu = ac.currentTime;
    for (const o of bron) { o.gain.gain.linearRampToValueAtTime(0, nu + 1.5); o.stop.forEach((s) => s.stop(nu + 1.6)); }
    const g = ac.createGain(), stop = []; g.gain.setValueAtTime(0, nu); g.gain.linearRampToValueAtTime(1, nu + 2); g.connect(uit);
    const laag = (n, f, v) => { const q = ac.createBiquadFilter(), k = ac.createGain(); q.type = "lowpass"; q.frequency.value = f; k.gain.value = v; n.connect(q).connect(k).connect(g); n.start(); stop.push(n); };
    if (soort === "regen") { laag(ruis((d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }), 1700, .07); laag(ruis((d) => { let l = 0; for (let i = 0; i < d.length; i++) d[i] = (l = l * .985 + (Math.random() * 2 - 1) * .1); }), 300, .25); }
    else if (soort === "plaat") {
      laag(ruis((d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() < .0004 ? Math.random() * 2 - 1 : (Math.random() - .5) * .02; }), 5000, .22);
      for (const [f, v] of [[110, .035], [164.8, .024], [207.7, .018], [246.9, .013]]) { const o = ac.createOscillator(), l = ac.createOscillator(), d = ac.createGain(); o.type = "triangle"; o.frequency.value = f; l.frequency.value = .45; d.gain.value = f * .004; l.connect(d).connect(o.frequency); l.start(); stop.push(l); laag(o, 700, v); }
    } else if (soort === "zee") laag(ruis((d) => { let l = 0; for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .1; d[i] = l * (.25 + .75 * Math.sin(i / d.length * 6.2832) ** 2); } }, 9), 620, .42);
    else laag(ruis((d) => { let l = 0; for (let i = 0; i < d.length; i++) { l = l * .98 + (Math.random() * 2 - 1) * .1; d[i] = l * (.6 + .4 * Math.sin(i / d.length * 6.2832 * 5)); } }), 480, soort === "stil" ? .16 : .4);
    bron = [{ gain: g, stop }];
  };
  const geluid = (wel) => {
    if (wel) { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); uit = ac.createGain(); uit.connect(ac.destination); } ac.resume(); uit.gain.value = .8; speel(); }
    else if (ac) { for (const o of bron) o.stop.forEach((s) => s.stop()); bron = []; ac.suspend(); }
  };
  /* Vier hartslagen, voor het luisterspel van Yuna. Werkt ook als het omgevingsgeluid uit staat. */
  let hartAc;
  const hart = () => {
    try {
      hartAc ??= new (window.AudioContext || window.webkitAudioContext)(); hartAc.resume();
      for (let i = 0; i < 4; i++) for (const [t, f, v] of [[0, 62, .9], [.24, 50, .6]]) {
        const o = hartAc.createOscillator(), g = hartAc.createGain(), nu = hartAc.currentTime + .15 + i * .9 + t;
        o.frequency.setValueAtTime(f * 1.7, nu); o.frequency.exponentialRampToValueAtTime(f, nu + .09);
        g.gain.setValueAtTime(0, nu); g.gain.linearRampToValueAtTime(v, nu + .012); g.gain.exponentialRampToValueAtTime(.001, nu + .2);
        o.connect(g).connect(hartAc.destination); o.start(nu); o.stop(nu + .22);
      }
    } catch { /* zonder geluid blijft het beeld over */ }
  };
  maat(); aan();
  return { stil, hart, meet: maat, weer: zet, geluid, plekGeluid: (s, wel) => { if (s === soort) return; soort = s; if (wel) speel(); } };
})();
