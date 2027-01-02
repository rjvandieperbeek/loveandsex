/* Prijzen: "Hoe lang wil je blijven?". Eén lijst voor de homepage (#lidmaatschappen) en Vonken in het account (dashboard.html#vonken).
   Elk pakket heeft een vast gezicht (photo, y en x zijn de uitsnede), want vonken zijn niet aan één personage gebonden. De knop gaat naar de kassa (kassa.html). Zijn er geen sleutels
   van een betaalbedrijf, dan is die een voorbeeld. De server rekent met zijn eigen lijst, PAKKETTEN in api/betalen.php.
   SCENES is voor de kassa: per personage vijf foto's en zinnen, in de volgorde van PACKS. De geheime foto van Romy en de jazzclub
   van Samira staan hier bewust niet bij, want die moet je op hun profiel zelf verdienen. */
(() => {
  const PACKS = [
    { name: "De eerste avond", n: 75, price: 4.99, photo: "sophie-cafe", y: "8%", x: "40%", text: "Genoeg om te merken of het klikt." },
    { name: "Het lange weekend", n: 200, price: 9.99, photo: "mateo-boot", y: "0", x: "42%", tip: true, text: "Ruimte om van het ene gesprek in het andere te rollen." },
    { name: "De affaire", n: 500, price: 19.99, photo: "romy-kaart", y: "6%", x: "55%", text: "Voor wie al weet dat één weekend niet genoeg is." },
    { name: "Vaste gast", n: 400, price: 14.99, monthly: true, photo: "malik-zaal", y: "4%", x: "45%", text: "Elke maand staat je plek weer klaar." },
    { name: "De gouden sleutel", n: 800, price: 29.99, monthly: true, photo: "amara-lift", key: true, text: "Met elke maand een nieuw verhaal en een geheime foto." }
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

  const PLATE = `<svg viewBox="0 0 350 540" aria-hidden="true"><defs><linearGradient id="messing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d5430"/><stop offset=".35" stop-color="#e9c88c"/><stop offset=".6" stop-color="#b98549"/><stop offset="1" stop-color="#5f3c20"/></linearGradient></defs><path fill="url(#messing)" fill-rule="evenodd" d="M150 0H200A150 150 0 0 1 350 150V390A150 150 0 0 1 200 540H150A150 150 0 0 1 0 390V150A150 150 0 0 1 150 0ZM120 286L70 470H280L230 286A115 115 0 1 0 120 286Z"/></svg>`;

  /* Een eigen bedrag volgt dezelfde treden als de pakketten. */
  const sparksFor = (n) => Math.floor(n * (n >= 20 ? 25 : n >= 10 ? 20 : 15));
  /* Onthoudt de keuze in deze browser en gaat naar de kassa. Zonder sleutel maak je die eerst. */
  const toTill = ({ who, pack, own }) => {
    window.LAS_TEL?.("gekozen");
    try { sessionStorage.setItem("las-kassa", JSON.stringify(own ? { wie: who, bedrag: own.price } : { wie: who, pakket: pack })); } catch { /* opslag uit */ }
    location.href = window.LAS.signedIn ? "kassa.html" : "account.html#registreren";
  };

  const card = (p, i) => `<article class="kaart"><div class="vak${p.key ? " slot" : ""}" style="--y:${p.y || 0};--x:${p.x || "50%"}">${p.key ? "<div>" : ""}<img src="${photo(p.photo, 640)}" srcset="${photo(p.photo, 640)} 640w, ${photo(p.photo, 1086)} 1086w" sizes="(max-width:820px) 34vw, ${p.monthly ? 610 : 400}px" alt="" loading="lazy">${p.key ? `${PLATE}</div>` : ""}${p.tip ? '<span class="tip">Onze tip</span>' : ""}</div>
      <div class="tekst"><h3>${p.name}</h3><p class="krijg"><b>${p.n} berichten${p.monthly ? " per maand" : ""}</b> die je zelf typt</p><p>${p.text}</p><div class="bedrag"><div><strong>${euro(p.price)}</strong><span>${p.monthly ? "per maand" : "één keer"}</span></div></div>
      <button type="button" class="btn ${p.tip || p.key ? "gold" : "line"}" data-i="${i}" aria-label="Koop ${p.n} vonken${p.monthly ? " per maand" : ""}, ${p.name}">Koop ${p.n} vonken</button></div></article>`;

  /* Zet de kaarten in root. onBuy krijgt { who, pack }. who is met wie iemand praat; onbekend mag, dan neemt de kassa de deur uit het account. */
  window.LAS_PRICES = { PACKS, euro, sparksFor, toTill, scene: (id, i) => photo(SCENES[id][i][0], 1086).replace("-1086.webp", ""), mount(root, { onBuy }) {
    let who;
    root.classList.add("prijs");
    root.innerHTML = `<h2>Hoe lang wil je blijven?</h2><p class="uitleg-vonk">Met vonken praat je live: jij typt, AI antwoordt. 1 vonk is 1 bericht dat jij stuurt. Live praten staat nog uit. Sophie wordt de eerste, de andere zeven volgen.</p>
      <div class="schakel" role="group" aria-label="Hoe wil je betalen?"><button type="button" data-m="0">Eén keer</button><button type="button" data-m="1">Elke maand</button></div>
      <div class="kaarten"></div><p class="looptijd" aria-live="polite"></p>`;
    const show = (monthly) => {
      const grid = root.querySelector(".kaarten");
      grid.classList.toggle("maand", monthly);
      grid.innerHTML = PACKS.map((p, i) => (!!p.monthly === monthly ? card(p, i) : "")).join("");
      root.querySelector(".looptijd").textContent = monthly ? "Loopt elke maand door tot je opzegt. Dat kan altijd in je account." : "Je betaalt één keer. Er loopt niets door.";
      root.querySelectorAll(".schakel button").forEach((b) => b.setAttribute("aria-pressed", !!+b.dataset.m === monthly));
    };
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b?.dataset.m) show(b.dataset.m === "1");
      else if (b?.dataset.i) onBuy({ who, pack: +b.dataset.i });
    });
    show(false);
    return { person(id) { who = id; } };
  } };
})();
