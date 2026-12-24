/* Prijzen: "Kies je avond". Eén lijst voor de homepage (#lidmaatschappen) en het profiel (dashboard.html#credits).
   De knop gaat naar de kassa (kassa.html). Zijn er geen sleutels van een betaalbedrijf, dan is die een voorbeeld. De server rekent met zijn eigen lijst, PAKKETTEN in api/betalen.php.
   Elk personage heeft vijf foto's en vijf zinnen, in de volgorde van PACKS. De geheime foto van Romy en de jazzclub van Samira
   staan hier bewust niet bij, want die moet je op hun profiel zelf verdienen. */
(() => {
  const PACKS = [
    { name: "De eerste avond", n: 75, price: 4.99, text: "Genoeg om te merken of het klikt." },
    { name: "Het lange weekend", n: 200, price: 9.99, tip: true, text: "Ruimte om van het ene gesprek in het andere te rollen." },
    { name: "De affaire", n: 500, price: 19.99, text: "Voor wie al weet dat één weekend niet genoeg is." },
    { name: "Vaste gast", n: 400, price: 14.99, monthly: true, button: "Word vaste gast", text: "Elke maand staat je plek weer klaar." },
    { name: "De gouden sleutel", n: 800, price: 29.99, monthly: true, button: "Neem de sleutel", key: true, text: "Met elke maand een nieuw verhaal en een geheime foto." }
  ];
  const SCENES = {
    sophie: [["sophie-cafe", "Ik heb jouw koffie vast besteld. Kom je snel?"], ["sophie-gracht", "Eén keer omkijken is toeval. Dit was de derde keer."], ["sophie-vinyl", "Deze plaat slaat over op het woord ‘blijf’. Ik zet hem nog één keer op."], ["sophie", "Daar ben je weer. Ik had op niemand anders gerekend."], ["sophie-sleutel", "Kamer 27. Ik heb de sleutel."]],
    romy: [["romy-munt", "Kop, dan kies ik wat we doen. Munt, dan doe jij alsof jij kiest."], ["romy", "Eén drankje, zei je. Dat was twee avonden geleden."], ["romy-kaart", "Win jij, dan mag je me één ding vragen. En ik speel vals."], ["romy", "Jouw kruk aan de bar. Er mag niemand anders op."], ["romy-kaart", "Deze kaart draai ik alleen om als de deur op slot is."]],
    malik: [["malik-regen", "Ik heb geen paraplu, en jij woont dichterbij dan ik."], ["malik-zaal", "Negenhonderd stoelen. Ik heb er één voor je vrijgehouden."], ["malik", "Ik ken je ritme inmiddels. Dat maakt het gevaarlijk."], ["malik-zaal", "Zelfde stoel, naast mij. Jij zegt wanneer we beginnen."], ["malik", "Na het applaus blijft één deur open. Die is voor jou."]],
    amara: [["amara-atelier", "Ga zitten. Ik wil weten hoelang jij stil kunt blijven."], ["amara", "Je zei dat je maar even bleef. Dat zei je gisteren ook."], ["amara-lift", "Drie seconden. Dan gaat het hek dicht."], ["amara-atelier", "Die stoel is niet meer te koop. Hij is van jou."], ["amara-lift", "Er is een verdieping die niet op de knoppen staat."]],
    ravi: [["ravi-backstage", "Ik schrijf een grap over jou, maar hij wordt steeds liever."], ["ravi", "Je lachte om mijn slechtste grap. Nu kom je niet meer van me af."], ["ravi-karaoke", "Haal je de hoge noot, dan krijg je een kus. Haal je hem niet, dan ook."], ["ravi-backstage", "Eerste rij, zoals altijd. Ik speel toch alleen voor jou."], ["ravi-karaoke", "De zaal is leeg. Nu komt de grap die ik nooit op het podium vertel."]],
    yuna: [["yuna-ramen", "De volgende hap kost je een eerlijk antwoord."], ["yuna-studio", "Deze plaat was voor niemand in het bijzonder. Dat was gelogen."], ["yuna", "Je blijft tot de laatste plaat. Ik heb er nog heel veel."], ["yuna-studio", "Twaalf luisteraars, en ik praat maar tegen één."], ["yuna-ramen", "Na sluitingstijd hebben ze hier een tafel die niet op de kaart staat."]],
    mateo: [["mateo-werkplaats", "Deze plank is te dun geworden. Ik dacht aan jou."], ["mateo-boot", "Pak mijn hand maar. We hoeven pas maandag terug."], ["mateo", "Ik bouwde hem voor twee. Ik wist alleen nog niet met wie."], ["mateo-boot", "Jouw plek aan boord. Ik leg nooit af zonder jou."], ["mateo-werkplaats", "Achterin ligt iets onder een zeil. Dat laat ik niet iedereen zien."]],
    samira: [["samira-stoel", "Er is maar één stoel. Ja, dat had ik gezien."], ["samira", "Morgen ruik je mij nog op je kraag. Geen dank."], ["samira-tafel", "Ik heb twee mensen weggestuurd. Maak me geen leugenaar."], ["samira", "Ik herken je al voor je iets zegt."], ["samira-tafel", "Er staat één flesje achter slot. Kom eens dichterbij."]]
  };
  const photo = (file, size) => `images/${file.includes("-") ? "galerij" : "companions"}/${file}-${size}.webp`;
  const euro = (n) => `€ ${n % 1 ? n.toFixed(2).replace(".", ",") : n}`;
  const cents = (p) => (100 * p.price / p.n).toFixed(1).replace(".0", "").replace(".", ",");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  /* Sleutelgat als clip-path: k = schaal, (x, y) = midden van de ronde opening. */
  const hole = (x, y, k) => {
    const p = (a, b) => `${(x + a * k).toFixed(1)} ${(y + b * k).toFixed(1)}`;
    const r = (115 * k).toFixed(1);
    return `path("M${p(-55, 101)}A${r} ${r} 0 1 1 ${p(55, 101)}L${p(105, 285)}L${p(-105, 285)}Z")`;
  };
  const PLATE = `<svg class="plaat" viewBox="0 0 350 540" aria-hidden="true"><defs><linearGradient id="messing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d5430"/><stop offset=".35" stop-color="#e9c88c"/><stop offset=".6" stop-color="#b98549"/><stop offset="1" stop-color="#5f3c20"/></linearGradient></defs><path fill="url(#messing)" fill-rule="evenodd" d="M150 0H200A150 150 0 0 1 350 150V390A150 150 0 0 1 200 540H150A150 150 0 0 1 0 390V150A150 150 0 0 1 150 0ZM120 286L70 470H280L230 286A115 115 0 1 0 120 286Z"/></svg>`;

  /* Een eigen bedrag volgt dezelfde treden als de pakketten. */
  const sparksFor = (n) => Math.floor(n * (n >= 20 ? 25 : n >= 10 ? 20 : 15));
  /* Onthoudt de keuze in deze browser en gaat naar de kassa. Zonder sleutel maak je die eerst. */
  const toTill = ({ who, pack, own }) => {
    try { sessionStorage.setItem("las-kassa", JSON.stringify(own ? { wie: who, bedrag: own.price } : { wie: who, pakket: pack })); } catch { /* opslag uit */ }
    location.href = window.LAS.signedIn ? "kassa.html" : "account.html#registreren";
  };

  /* Zet de keuze in root. onPick krijgt elke keer het gekozen pakket. */
  window.LAS_PRICES = { PACKS, euro, sparksFor, toTill, scene: (id, i) => photo(SCENES[id][i][0], 1086).replace("-1086.webp", ""), mount(root, { who = "sophie", onPick, onBuy } = {}) {
    const people = window.COMPANIONS;
    let person = people.find((c) => c.id === who);
    let index = 1;
    let own = null;
    const tile = (p, i) => `<button type="button" data-i="${i}"${p.key ? ' class="sleutel"' : ""}><img alt="" loading="lazy">${p.key ? PLATE : ""}${p.tip ? '<span class="tip">Onze tip</span>' : ""}<span class="o"><b>${p.name}</b><span><span>${p.n} vonken</span><i>${euro(p.price)}</i></span></span></button>`;
    root.classList.add("prijs");
    root.innerHTML = `<div class="kop"><h2>Hoe lang wil je blijven?</h2><p>Je betaalt met vonken. <strong>1 vonk = 1 bericht</strong> dat jij stuurt.</p></div>
      <div class="wie"><p>Wie wacht er op je? <strong></strong></p><div>${people.map((c) => `<button type="button" data-id="${c.id}" aria-label="${c.name}"><img src="images/companions/${c.id}-klein.webp" alt=""></button>`).join("")}</div></div>
      <div class="foto"><p class="zin"></p></div>
      <div class="rij"><div><h3>Eén keer</h3><div class="tegels">${PACKS.slice(0, 3).map(tile).join("")}</div></div><div><h3>Elke maand</h3><div class="tegels twee">${PACKS.slice(3).map((p, i) => tile(p, i + 3)).join("")}</div></div></div>
      <div class="keus" aria-live="polite"><h3></h3><p></p><p class="zacht"></p></div>
      <div class="koop"><p class="bedrag"><span></span><strong></strong> <small></small></p><button type="button" class="btn gold"></button><p class="uit" role="status"></p></div>`;
    const $ = (s) => root.querySelector(s);
    const frame = $(".foto");
    let shown = "";
    const show = (file, key) => {
      if (shown === file) return;
      shown = file;
      const img = new Image();
      img.alt = person.name;
      img.decoding = "async";
      img.sizes = "(max-width:820px) 94vw, 660px";
      img.srcset = `${photo(file, 640)} 640w, ${photo(file, 1086)} 1086w`;
      img.src = photo(file, 1086);
      if (!frame.querySelector("img")) { img.loading = "lazy"; frame.prepend(img); return; }
      const swap = () => {
        if (shown !== file) return;
        const old = [...frame.querySelectorAll("img")];
        $(".zin").before(img);
        const w = frame.clientWidth, h = frame.clientHeight, y = h * .36;
        const move = reduce.matches ? null : key
          ? img.animate([{ clipPath: hole(w / 2, y, h / 640) }, { clipPath: hole(w / 2, y, h / 640), offset: .3 }, { clipPath: hole(w / 2, y, Math.hypot(w, h) / 90) }], { duration: 1300, easing: "ease-in-out" })
          : img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
        /* Bij de gouden sleutel wordt het donker en zie je eerst alleen het slot. */
        if (move && key) {
          const k = h / 640;
          old.forEach((o) => { o.style.filter = "brightness(.14)"; });
          frame.insertAdjacentHTML("beforeend", PLATE);
          const plate = frame.lastElementChild;
          plate.style.cssText = `width:${350 * k}px;height:${540 * k}px;left:${w / 2 - 175 * k}px;top:${y - 185 * k}px`;
          old.push(plate);
          plate.animate([{ opacity: 1, scale: 1 }, { opacity: 1, scale: 1, offset: .35 }, { opacity: 0, scale: 2.6 }], { duration: 1300, easing: "ease-in-out", fill: "forwards" });
        }
        const clean = () => old.forEach((o) => o.remove());
        if (move) move.finished.then(clean, clean); else clean();
      };
      img.decode().then(swap, swap);
    };
    const paint = () => {
      const p = own || PACKS[index];
      const scenes = SCENES[person.id];
      const [file, line] = scenes[own ? 1 : index];
      root.querySelectorAll(".wie button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === person.id));
      $(".wie strong").textContent = person.name;
      root.querySelectorAll(".tegels button").forEach((b, i) => {
        b.setAttribute("aria-pressed", !own && i === index);
        const src = photo(scenes[i][0], 640);
        if (b.firstChild.getAttribute("src") !== src) b.firstChild.src = src;
      });
      show(file, !!p.key);
      $(".zin").textContent = line;
      $(".keus h3").textContent = $(".bedrag span").textContent = p.name;
      $(".keus p").textContent = `${p.monthly ? "Elke maand " : ""}${p.n} vonken. ${p.text}`;
      $(".keus .zacht").textContent = `Dat is ${cents(p)} cent per bericht. ${p.monthly ? "Loopt door tot je opzegt." : "Je betaalt één keer."} Je vonken gelden bij alle acht.`;
      $(".bedrag strong").textContent = euro(p.price);
      $(".bedrag small").textContent = p.monthly ? "per maand" : "";
      $(".koop button").textContent = p.button || `Blijf bij ${person.name}`;
      $(".uit").textContent = "";
      onPick?.(p);
    };
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.id) person = people.find((c) => c.id === b.dataset.id);
      else if (b.dataset.i) { index = +b.dataset.i; own = null; }
      else if (onBuy) { onBuy({ who: person.id, pack: own ? null : index, own }); return; }
      paint();
    });
    paint();
    return {
      person(id) { const c = people.find((x) => x.id === id); if (c) { person = c; paint(); } },
      own(n, price) { own = { name: "Zelf kiezen", n, price, text: "Jij bepaalt het bedrag." }; paint(); }
    };
  } };
})();
