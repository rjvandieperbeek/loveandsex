/* Het grote menu met foto's, hetzelfde op elke pagina met een .burger in de kop. De stijl staat in menu.css, de beelden in menu/.
   Op de computer hoort bij elke regel een doek dat het scherm vult, op de telefoon zijn het vijf fotostroken. */
(() => {
  const HOE = "spellen.html#hoe-werkt-het"; /* Staat het blok op de homepage? Dan: index.html#hoe-werkt-het */
  const REGELS = [
    ["acht", "index.html#companions", "De acht", "Vier vrouwen, vier mannen. Wie laat jij het eerst binnen?"],
    ["spel", "spellen.html", "Spellen", "Trek een kaart, raad een geur, verlies een weddenschap."],
    ["blind", "index.html#blind-date", "Blind date", "Je praat met iemand die je niet ziet."],
    ["stel", "index.html#samen", "Voor stellen", "Romy ontvangt jullie samen. Wat jij kiest, vertelt ze nooit door."],
    ["prijs", "index.html#lidmaatschappen", "Prijzen", "Kies zelf hoe lang je blijft."],
  ];
  const knop = document.querySelector(".burger");
  if (!knop || !window.HTMLDialogElement) return;
  const LAS = window.LAS, zacht = LAS.reduceMotion, thuis = document.documentElement.dataset.pagina === "index";
  const strook = matchMedia("(max-width:820px),(max-width:950px) and (max-height:480px) and (orientation:landscape)");
  const link = (h) => (thuis ? h.replace(/^index\.html(?=#)/, "") : h);
  const foto = (src, w, h) => `<img data-src="${src}" width="${w}" height="${h}" alt="">`;
  const TREK = `<svg viewBox="0 0 80 190" aria-hidden="true"><defs><linearGradient id="gmg" x1="0" x2="1"><stop offset="0" stop-color="#7a4d20"/><stop offset=".22" stop-color="#f7dca2"/><stop offset=".42" stop-color="#c28a45"/><stop offset=".62" stop-color="#fff1cc"/><stop offset=".82" stop-color="#b57a37"/><stop offset="1" stop-color="#5f3a17"/></linearGradient></defs><path fill="url(#gmg)" stroke="#5a3716" d="M14 6h52l-7 34c-1 8-8 12-19 12s-18-4-19-12Z"/><path fill="#8d5c28" d="M32 14h16v26c0 4-3 6-8 6s-8-2-8-6Z"/><path fill="none" stroke="url(#gmg)" stroke-width="7" d="M40 34v26"/><path fill="url(#gmg)" stroke="#5a3716" fill-rule="evenodd" d="M27 58h26c6 0 9 4 9 10l6 88c1 18-10 28-28 28s-29-10-28-28l6-88c0-6 3-10 9-10Zm13 62c-10-9-19-14-19-24 0-6 4-10 9-10 4 0 8 2 10 7 2-5 6-7 10-7 5 0 9 4 9 10 0 10-9 15-19 24Z"/></svg>`;

  const gm = document.createElement("dialog");
  gm.id = "gm";
  gm.tabIndex = -1;
  gm.setAttribute("aria-label", "Menu");
  gm.innerHTML = `<div class="gm-kop"><a href="index.html"><img src="images/logo.svg" width="261" height="48" alt="LoveAndSex.nl, naar de homepage"></a>
    <a class="gm-hart" href="favorieten.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11-8.5 11Z"/></svg><span></span></a>
    <button class="burger dicht" type="button" aria-label="Menu sluiten"><i></i><i></i></button></div>
    <div class="gm-decor" aria-hidden="true">
      <div class="gm-doek acht-d">${foto("menu/acht.webp", 2000, 1220)}</div>
      <div class="gm-doek spel-d">${["malik", "yuna", "sophie", "mateo", "amara"].map((n, i) => `<figure style="--n:${i - 2}">${foto(`menu/kaart-${n}.webp`, 600, 780)}</figure>`).join("")}</div>
      <div class="gm-doek blind-d">${foto("menu/schim.webp", 840, 1120)}</div>
      <div class="gm-doek stel-d">${foto("images/avond/romy-sleutel-lijf.webp", 1086, 1448)}<canvas></canvas><span class="trekker">${TREK}</span><span class="tekst"></span></div>
      <div class="gm-doek prijs-d">${foto("menu/samira.webp", 840, 1120)}</div>
    </div>
    <nav class="gm-lijst" aria-label="Hoofdmenu">${REGELS.map(([k, h, t, z]) => `<a class="gm-regel r-${k}" data-doek="${k}" href="${link(h)}"><i aria-hidden="true"></i><b>${t}</b><small>${z}</small></a>`).join("")}</nav>
    <div class="gm-onder">${LAS.signedIn ? '<a class="gm-goud" href="dashboard.html">Naar je avond</a><a class="gm-lijn" href="dashboard.html#profiel">Profiel</a>' : '<a class="gm-goud" href="account.html#registreren">Begin gratis</a><a class="gm-lijn" href="account.html">Inloggen</a>'}<a class="gm-lijn" href="${link(HOE)}">Hoe werkt het?</a></div>`;
  document.body.append(gm);
  const $ = (q) => gm.querySelector(q), $$ = (q) => [...gm.querySelectorAll(q)], regels = $$(".gm-regel");

  /* Beelden pas ophalen als iemand naar het menu gaat. Op de telefoon doet menu.css dat. */
  const laad = () => {
    if (strook.matches) return;
    $$(".gm-decor img[data-src]").forEach((i) => { i.src = i.dataset.src; i.removeAttribute("data-src"); });
    if (!window.Rits && !laad.bezig) {
      laad.bezig = true;
      const s = document.createElement("script");
      s.src = "thuis/rits.js?v=20261231a";
      s.onload = () => { if (nu === "stel") ritsOpen(); };
      document.head.append(s);
    }
  };
  let nu = "", rits, laag = 1;
  const ritsOpen = () => {
    if (!window.Rits) return;
    const d = $(".stel-d");
    if (rits === undefined) {
      rits = window.Rits({ vak: d, stof: d.querySelector("canvas"), trek: d.querySelector(".trekker"), zacht });
      if (!rits) d.classList.add("plat");
    }
    rits?.vers();
  };
  const toon = (k) => {
    if (k === nu || strook.matches) return;
    const plek = (x) => REGELS.findIndex((r) => r[0] === x), terug = plek(k) < plek(nu), d = $(`.${k}-d`);
    nu = k;
    gm.dataset.nu = k;
    $$(".gm-doek").forEach((x) => x.classList.remove("komt", "terug"));
    d.style.zIndex = ++laag;
    d.classList.add("aan");
    void d.offsetWidth;
    if (k === "stel") ritsOpen();
    if (zacht) { klaar(d); return; }
    d.classList.toggle("terug", terug);
    d.classList.add("komt");
  };
  /* Is het nieuwe doek helemaal binnen, dan gaan de doeken erachter weg */
  const klaar = (d) => { if (d === $(`.${nu}-d`)) $$(".gm-doek").forEach((x) => { if (x !== d) x.classList.remove("aan"); }); };
  $$(".gm-doek").forEach((d) => d.addEventListener("animationend", (e) => { if (e.target === d) klaar(d); }));

  const begin = () => {
    laad();
    nu = "";
    const hier = { "companions": "acht", "favorieten": "acht" }[document.documentElement.dataset.pagina] || { "spellen.html": "spel", "voor-stellen.html": "stel" }[location.pathname.split("/").pop()] || "acht";
    toon(hier);
  };
  const hartje = () => {
    const n = LAS.readFavorites().length, a = $(".gm-hart");
    a.classList.toggle("vol", n > 0);
    a.lastChild.textContent = n || "";
    a.setAttribute("aria-label", n ? `Favorieten, ${n} bewaard` : "Favorieten");
  };
  const opruimen = () => { document.documentElement.style.overflow = ""; regels.forEach((r) => r.classList.remove("kies")); };
  knop.addEventListener("click", (e) => { hartje(); gm.showModal(); (e.detail ? gm : $(".dicht")).focus(); document.documentElement.style.overflow = "hidden"; begin(); });
  $(".dicht").addEventListener("click", () => gm.close());
  gm.addEventListener("close", opruimen);
  strook.addEventListener("change", () => { if (gm.open) begin(); });
  ["pointerenter", "focus"].forEach((e) => knop.addEventListener(e, laad));
  regels.forEach((r) => {
    r.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") toon(r.dataset.doek); });
    r.addEventListener("focus", () => toon(r.dataset.doek));
  });

  /* Op de telefoon groeit de strook open voordat je gaat. Een plek op deze pagina: menu dicht en erheen. */
  gm.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    const groei = a.matches(".gm-regel") && strook.matches && !zacht;
    const hier = a.origin === location.origin && a.pathname === location.pathname && a.hash;
    if (!groei && !hier) return;
    e.preventDefault();
    const ga = () => {
      if (hier) { gm.close(); opruimen(); }
      location.href = a.href;
    };
    if (groei) { a.classList.add("kies"); setTimeout(ga, 480); } else ga();
  });
  addEventListener("pageshow", (e) => { if (e.persisted && gm.open) gm.close(); });
})();
