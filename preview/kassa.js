/* De kassa. LAS_KASSA.open(root, bestelling) tekent alles en regelt het verloop:
   kies -> bezig (betalen) -> aan (de vonken vliegen naar de kaars) -> klaar. Het betalen zelf doet een los onderdeel (pay) met mount() en confirm(),
   zodat we later van betaalbedrijf kunnen wisselen zonder het ontwerp aan te raken. */
window.LAS_KASSA = (() => {
  /* Wat je hoort als het licht aangaat. */
  const HALLO = {
    sophie: "Daar ben je. Nu kan ik je eindelijk goed zien.",
    romy: "Zo. Licht aan, deur op slot. Jij mag beginnen.",
    avond: "Zo. Licht aan, deur op slot. Haal je partner er maar bij.",
    malik: "Mooi. Nu hoor je alleen ons nog.",
    amara: "Blijf zo staan. Precies in dit licht.",
    ravi: "Volle zaal! Oké, één persoon. Maar wel de goede.",
    yuna: "Feller hoeft het licht niet. Kom maar dichterbij.",
    mateo: "Dit licht staat je goed. Blijf nog even.",
    samira: "Kaarslicht. Dan ruik je alles beter. Kom hier."
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const nf = new Intl.NumberFormat("nl-NL");
  const height = (n) => Math.max(.06, Math.min(1, Math.sqrt(n / 800)));

  /* Precies n vonken, van de knop naar de pit. onLand krijgt steeds hoeveel er binnen zijn. */
  const fly = (canvas, from, to, n, onLand) => new Promise((done) => {
    if (calm.matches) { onLand(n); done(); return; }
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    const g = canvas.getContext("2d");
    g.scale(dpr, dpr);
    const spread = 1100 + Math.min(1700, n * 3);
    const sparks = Array.from({ length: n }, (_, i) => ({
      at: Math.pow(i / n, .82) * spread, t: 900 + Math.random() * 700, x: from.left + Math.random() * from.width, y: from.top + Math.random() * from.height,
      up: 90 + Math.random() * 260, side: (Math.random() - .5) * 260, r: .9 + Math.random() * 1.7, w: Math.random() * 6, px: null, py: null, in: false
    }));
    let start = 0, landed = 0, over = false;
    const end = () => { if (over) return; over = true; clearTimeout(guard); g.clearRect(0, 0, innerWidth, innerHeight); onLand(n); done(); };
    /* Op een verborgen tabblad staat het beeld stil: dan ronden we gewoon af. */
    const guard = setTimeout(end, spread + 4000);
    const frame = (now) => {
      if (over) return;
      start ||= now;
      const e = now - start, goal = to();
      g.clearRect(0, 0, innerWidth, innerHeight);
      g.globalCompositeOperation = "lighter";
      g.lineCap = "round";
      for (const s of sparks) {
        const p = (e - s.at) / s.t;
        if (p <= 0 || s.in) continue;
        if (p >= 1) { s.in = true; landed++; continue; }
        const q = p * p * (3 - 2 * p), a = 1 - q;
        const cx = (s.x + goal.x) / 2 + s.side, cy = Math.min(s.y, goal.y) - s.up;
        const x = a * a * s.x + 2 * a * q * cx + q * q * goal.x + Math.sin(e / 90 + s.w) * 3 * a;
        const y = a * a * s.y + 2 * a * q * cy + q * q * goal.y;
        if (s.px !== null) {
          g.strokeStyle = `rgba(255,${150 + 70 * p | 0},${60 + 80 * p | 0},${.35 + .6 * p})`; g.lineWidth = s.r; g.beginPath(); g.moveTo(s.px, s.py); g.lineTo(x, y); g.stroke();
          g.fillStyle = "rgba(255,232,180,.95)"; g.beginPath(); g.arc(x, y, s.r, 0, 7); g.fill();
        }
        s.px = x; s.py = y;
      }
      onLand(landed);
      if (landed < n) requestAnimationFrame(frame); else end();
    };
    requestAnimationFrame(frame);
  });

  /* order: { avond (Avond voor drie: één avond in plaats van vonken), name, n, price, monthly, who: { id, name }, photo, have (vonken nu), rest (regel over het maximum), proef, test, paid (al betaald: meteen het licht)
     live (wie er nu live praat, leeg als dat alle acht zijn)
     pay: { mount, confirm }, before() vlak voor het betalen, check() geeft na afloop { ok, have, fout }, back(), talk() } */
  const open = async (root, o) => {
    const { euro } = window.LAS_PRICES;
    const per = o.monthly ? " per maand" : "";
    const img = (c, alt) => `<img class="${c}" src="${o.photo}-1086.webp" srcset="${o.photo}-640.webp 640w, ${o.photo}-1086.webp 1086w" sizes="(max-width:820px) 100vw, 54vw" alt="${alt}">`;
    root.className = "kassa";
    root.dataset.stap = "kies";
    root.style.setProperty("--c", height(o.have));
    root.innerHTML = `<div class="beeld">${img("donker", "")}${img("licht", o.who.name)}<div class="kaars" aria-hidden="true"><i class="bord"></i><i class="was"></i><i class="pit"></i><i class="kool"></i><i class="vlam"></i></div><p class="zin"></p></div>
      <div class="bon">
        <form class="koop" novalidate>
          <button type="button" class="terug">${o.avond ? "Terug naar jullie avond" : "Terug naar de prijzen"}</button>
          ${o.proef ? `<p class="proef">Voorbeeld: er wordt niets betaald en je krijgt ${o.avond ? "nog geen echte avond" : "geen echte vonken"}.</p>` : o.test ? '<p class="proef">Testkassa: er gaat geen echt geld om. Betaal met kaart 4242 4242 4242 4242, een datum in de toekomst en drie cijfers naar keuze.</p>' : ""}
          <h1 tabindex="-1">Steek het licht aan</h1>
          <p class="wat"><b>${o.name}</b>${o.avond ? ". Ze schenkt nog iets in." : `, en ${o.who.name} zit al klaar.`}</p>
          <p class="som"><span>${o.avond ? "Alle rondes<small>Voor jullie samen, zo vaak je wilt</small>" : `${nf.format(o.n)} vonken${o.monthly ? ", elke maand" : ""}<small>1 vonk = 1 bericht dat je zelf typt</small>`}</span><span><strong>${euro(o.price)}</strong> <small>${o.monthly ? "per maand" : "één keer"}</small></span></p>
          ${o.avond || !o.live ? "" : `<p class="live">${o.live}</p>`}
          <div class="venster"></div>
          <label class="akkoord"><input type="checkbox" id="kassa-akkoord"><span>${o.avond ? "Zet onze avond meteen klaar. Ik weet dat ik hem daarna niet meer kan teruggeven." : "Zet mijn vonken meteen klaar. Ik weet dat ik ze daarna niet meer kan teruggeven."}${o.monthly ? ` Er gaat elke maand ${euro(o.price)} af tot ik opzeg, en dat kan altijd in mijn account.` : ""}</span></label>
          <div class="voet"><p class="melding" role="alert"></p><button class="btn gold betaal koud">Betaal ${euro(o.price)}${per}</button></div>
          <p class="klein">Je betaling loopt via Stripe. Wij zien je kaart- en bankgegevens niet. <span class="rest">${o.rest || ""}</span></p>
        </form>
        <div class="dank" hidden>
          ${o.avond ? "" : '<p class="teller" aria-hidden="true">0</p>'}
          <h1 tabindex="-1">${o.avond ? "De avond is van jullie" : "vonken voor jou"}</h1>
          <p class="wat" role="status"></p>
          <div class="na"><button type="button" class="btn gold praat">${o.avond ? "Speel verder" : `Praat met ${o.who.name}`}</button><button type="button" class="btn line verder">${o.avond ? "Naar mijn account" : "Bekijk mijn vonken"}</button></div>
        </div>
      </div><canvas class="vonken" aria-hidden="true"></canvas>`;
    const $ = (s) => root.querySelector(s);
    const pay = $(".betaal"), agree = $(".akkoord input"), note = $(".melding");
    const step = (s) => { root.dataset.stap = s; };
    const wick = () => { const r = $(".pit").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };

    const celebrate = async (have) => {
      const from = pay.offsetParent ? pay.getBoundingClientRect() : { left: innerWidth * .6, top: innerHeight * .8, width: innerWidth * .3, height: 40 };
      $(".koop").hidden = true; $(".dank").hidden = false;
      root.scrollIntoView({ block: "start" });
      $(".dank h1").focus({ preventScroll: true });
      const start = o.avond ? 0 : have - o.n;
      if (o.avond) root.style.setProperty("--c", .9);
      await fly($(".vonken"), from, wick, o.n, (k) => {
        if (o.avond) { if (k > o.n * .12 && root.dataset.stap !== "aan") step("aan"); return; }
        $(".teller").textContent = nf.format(k);
        root.style.setProperty("--c", height(start + o.n * k / o.n));
        if (k > o.n * .12 && root.dataset.stap !== "aan") step("aan");
      });
      $(".zin").textContent = HALLO[o.avond ? "avond" : o.who.id];
      $(".dank .wat").textContent = `${o.proef ? "Zo ziet het er straks uit na een echte betaling. " : o.test ? "Testbetaling gelukt, er is geen echt geld afgeschreven. " : `${euro(o.price)}${per} betaald. `}${o.avond ? "Hij blijft in je account staan." : start > 0 ? `Samen met wat je al had, zijn het er nu ${nf.format(have)}.` : `Ze staan op je account.`}`;
      step("klaar");
    };

    agree.addEventListener("change", () => { pay.classList.toggle("koud", !agree.checked); note.textContent = ""; });
    $(".terug").addEventListener("click", o.back);
    $(".praat").addEventListener("click", o.talk);
    $(".verder").addEventListener("click", () => (o.sparks || o.back)());
    $(".koop").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (root.dataset.stap !== "kies") return;
      if (!agree.checked) { note.textContent = "Zet eerst het vinkje aan, dan kan het licht aan."; agree.focus({ preventScroll: true }); agree.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" }); return; }
      note.textContent = "";
      step("bezig");
      const label = pay.textContent;
      pay.textContent = "Even geduld...";
      let r = await o.before();
      if (r.ok) r = await o.pay.confirm();
      if (r.ok) r = await o.check();
      pay.textContent = label;
      if (r.ok) { celebrate(r.have); return; }
      step("kies");
      note.textContent = r.fout || `Er is niets afgeschreven. ${o.who.name} wacht nog, dus probeer het gerust opnieuw.`;
    });

    if (o.paid) { celebrate(o.have); return; }
    if (o.note) note.textContent = o.note;
    $(".koop h1").focus({ preventScroll: true });
    try { await o.pay.mount($(".venster")); } catch { note.textContent = "Het betaalvenster laadt niet. Vernieuw de pagina of probeer het zo nog eens."; pay.disabled = true; }
  };
  return { open };
})();
