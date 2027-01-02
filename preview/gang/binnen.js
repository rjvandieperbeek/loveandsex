/* Je eigen wereld na het inloggen: de gang met acht deuren, je companions, vonken, ontmoetingen en gegevens.
   Alles komt van de server (api/, do=me), alleen de favorieten staan in deze browser. Wat er niet is, tonen we niet. */
(() => {
  const { W, nr, $, $$, stil, smal, liggend, klem, wacht, flits, start } = window.LAS_GANG;
  const { api, signedIn, MOODS } = window.LAS_KEY;
  const { playStory, readFavorites, toggleFavorite, el } = window.LAS;
  const { PACKS, euro, sparksFor, toTill } = window.LAS_PRICES;
  const B = document.body, doek = $("#doek");
  let ik, Z = null, plek = 0, bezig = false, begroet = "";
  try { begroet = sessionStorage.getItem("las-binnen") || ""; sessionStorage.removeItem("las-binnen"); } catch { /* opslag uit */ }
  /* Je komt net door de deur: begin in het licht waar de vorige pagina ophield. */
  if (begroet && !stil) $("#flits").style.opacity = 1;

  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const mod = (x) => ((x % 8) + 8) % 8;
  const berichten = (n) => `${n} ${n === 1 ? "bericht" : "berichten"}`;
  const datum = (t, jaar) => new Date(t * 1000).toLocaleDateString("nl-NL", { day: "numeric", month: "long", ...(jaar ? { year: "numeric" } : {}) });
  const dagNr = (d) => Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5);
  const vandaag = dagNr(new Date());
  const geleden = (t) => { const n = vandaag - dagNr(new Date(t * 1000)); return n <= 0 ? "vandaag" : n === 1 ? "gisteren" : n < 7 ? `${n} dagen geleden` : `op ${datum(t)}`; };
  const gesprek = (i) => ik.gesprekken.find((g) => g.id === W[i].id);
  const aantal = (i) => gesprek(i)?.berichten || 0;
  const totaal = () => ik.gesprekken.reduce((a, g) => a + g.berichten, 0);
  const kamer = (i) => `kamer.html#${W[i].id}`;
  let meldK;
  const meld = (t) => { const m = $("#melding"); m.textContent = t; m.classList.add("aan"); clearTimeout(meldK); meldK = setTimeout(() => m.classList.remove("aan"), 3800); };

  const weg = () => { signedIn(false); location.replace("account.html"); };
  /* Stuurt iets naar de server. ik wordt meteen bijgewerkt; een fout komt in regel (of in de melding). */
  const vraag = async (wat, data, regel) => {
    const r = await api(wat, data);
    if (r.error === "login" || r.error === "age") { weg(); return r; }
    if (r.ik) { ik = r.ik; bij(); }
    if (!r.ok) { if (regel) regel.textContent = r.message; else meld(r.message); }
    return r;
  };
  const bij = () => { $("#saldo b").textContent = ik.credits; $("#saldo span").textContent = ik.credits === 1 ? "vonk" : "vonken"; if (Z) { Z.tellen(W.map((_, i) => aantal(i))); Z.naam(ik.naam); Z.steen(W[nr(ik.deur)].steen); } };

  /* ---------- het menu: bovenaan, en op een telefoon vast onderin ---------- */
  const NAV = [["wereld", "Mijn wereld", '<path d="M6 21V4.500A1.500 1.500 0 0 1 7.500 3h9A1.500 1.500 0 0 1 18 4.500V21M3.500 21h17M14.500 12v1.500"/>'], ["companions", "Companions", '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>'], ["vonken", "Vonken", '<path d="M12 3l1.700 6.300L20 11l-6.300 1.700L12 19l-1.700-6.300L4 11l6.300-1.700Z"/>'], ["ontmoetingen", "Ontmoetingen", '<path d="M5 20V10M10 20V4M15 20v-8M20 20v-5"/>'], ["gegevens", "Gegevens", '<circle cx="8" cy="12" r="4.200"/><path d="M12.200 12H21v3.500M17.500 12v3"/>']];
  $("#nav").innerHTML = NAV.map(([id, n, p]) => `<a href="#${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>${n}</a>`).join("");
  {
    /* Los van de kop: een dichte vaste balk binnen de kop liet in Chromium een deel van het 3D-beeld weg. */
    const n = $("#nav"), k = $(".kop"), na = $("#saldo"), mq = matchMedia("(max-width:900px)"), zet = () => mq.matches ? k.after(n) : k.insertBefore(n, na);
    zet(); mq.addEventListener("change", zet);
  }

  const HART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S3.700 15 3.700 9.200A4.500 4.500 0 0 1 12 6.700a4.500 4.500 0 0 1 8.300 2.500C20.300 15 12 20 12 20Z"/></svg>';
  const hart = (i) => `<button type="button" class="hartje" data-hart="${i}" aria-pressed="${readFavorites().includes(W[i].id)}" aria-label="${W[i].naam} als favoriet">${HART}</button>`;
  document.addEventListener("las:favorites", () => { const f = readFavorites(); $$("[data-hart]").forEach((b) => b.setAttribute("aria-pressed", String(f.includes(W[b.dataset.hart].id)))); });

  const groet = () => { const u = new Date().getHours(); return u < 6 ? "Goedenacht" : u < 12 ? "Goedemorgen" : u < 18 ? "Goedemiddag" : "Goedenavond"; };
  const zet = (id, kop, tekst) => `<label class="zet"><span>${kop}<small>${tekst}</small></span><input type="checkbox" role="switch" id="${id}"${ik.onthoud ? " checked" : ""}></label>`;

  /* Een aankoop heeft een bedrag van de server. Zonder bedrag zeggen we wat het wel was, nooit een verzonnen prijs. */
  const regelVan = (c) => {
    const b = c.betaald, pak = b && PACKS.find((p) => p.n === c.aantal && Math.round(p.price * 100) === b.centen && !!p.monthly === b.maand);
    if (c.aantal < 0) return { n: `− ${-c.aantal}`, wat: "Berichten verstuurd", soort: "", bedrag: "", af: true };
    const wat = c.wat === "Avond voor drie" ? c.wat : pak ? pak.name : b ? "Eigen bedrag" : c.wat === "Testbetaling" || c.wat === "Gekocht" ? "Vonken" : c.wat.replace(/credits/g, "vonken");
    const soort = b ? (b.test ? "Testbetaling" : "Betaald") : c.wat === "Testbetaling" ? "Testbetaling" : c.soort === "gratis" ? "Gratis" : "Betaald";
    return { n: c.aantal ? `+ ${c.aantal}` : "Avond", wat, soort, bedrag: b ? euro(b.centen / 100) + (b.maand ? " per maand" : "") : soort === "Gratis" ? "€ 0" : "" };
  };

  const P = {
    wereld: () => `<section class="gang" id="gang" tabindex="0" aria-label="Je gang met acht deuren. Met de pijltjestoetsen loop je verder."><div class="groet"><h1 id="kop" tabindex="-1">${begroet === "nieuw" ? `Deze gang is van jou${ik.naam ? `, ${esc(ik.naam)}` : ""}` : `${groet()}${ik.naam ? `, ${esc(ik.naam)}` : ""}`}</h1><p>${totaal() ? "Hoe meer jullie praten, hoe verder een deur openstaat." : "Acht deuren, allemaal op een kier. Veeg, en klop ergens aan."}${ik.naam ? "" : ' <a href="#gegevens">Zet je naam op je sleutel</a>'}</p></div>
      <div class="wieis"><div aria-live="polite" id="wieis"></div><div class="pijlen"><button type="button" class="rond" data-loop="-1" aria-label="Vorige deur"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5 8 12l6.500 7"/></svg></button><button type="button" class="rond" data-loop="1" aria-label="Volgende deur"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.500 5 6.500 7-6.500 7"/></svg></button></div></div></section>
      ${totaal() ? `<section class="vlak"><div class="midden"><h2>Waar je was gebleven</h2><ul class="regels">${ik.gesprekken.map((g) => { const i = nr(g.id); return `<li><img src="images/companions/${g.id}-klein.webp" width="52" height="52" alt=""><span>${W[i].naam}<small>${berichten(g.berichten)}, laatst ${geleden(g.laatst)}</small></span><a class="tekstknop" href="${kamer(i)}">Ga verder</a></li>`; }).join("")}</ul></div></section>` : ""}`,

    companions: () => `<div class="kopblad"><h1 id="kop" tabindex="-1">Jouw acht</h1><p class="uitleg">Tik op het hart, dan staat iemand bij je favorieten. Die bewaren we alleen in deze browser.</p></div><section class="acht">${W.map((w, i) => `<article>${hart(i)}<a class="foto" href="${kamer(i)}" aria-label="Begin de avond met ${w.naam}"><img src="${w.groot}" width="1086" height="1448" alt=""${i > 2 ? ' loading="lazy"' : ""}></a><div class="bij"><h2>${w.naam}, ${w.leeftijd}</h2><p>${aantal(i) ? `${berichten(aantal(i))}, laatst ${geleden(gesprek(i).laatst)}` : ik.onthoud ? "Nog niet gesproken" : window.COMPANIONS[i].role}</p><a class="tekstknop" href="companions.html?profile=${w.id}">Profiel en foto’s</a></div></article>`).join("")}</section>`,

    vonken: () => {
      const { kassa, abo } = ik.betalen, n = ik.credits;
      return `<section class="potje"><div class="getal"><h1 id="kop" tabindex="-1"><span class="weg">Je hebt ${n} vonken</span><span id="tel" aria-hidden="true">0</span></h1><p>${n === 1 ? "vonk" : "vonken"} over. Elk lichtje is één bericht.</p><small>${ik.gratis ? `${ik.gratis === n ? "Dit zijn testvonken" : `Waarvan ${ik.gratis} om te testen`}. Daarmee praat je niet live.` : n ? "Je gebruikt ze om live te praten." : "Rondkijken, de avonden en de spellen zijn gratis. Vonken heb je alleen nodig om live te praten."}</small></div>
      <form class="koop" id="koop"><h2>Vonken bijkopen</h2><div class="schakel" role="group" aria-label="Hoe wil je betalen?"><button type="button" data-m="0" aria-pressed="true">Eén keer</button><button type="button" data-m="1" aria-pressed="false">Elke maand</button></div><div id="pakken"></div><p class="som" id="som" role="status"></p><button class="goud" id="kassa">Naar de kassa</button><p class="klein">Live praten staat nog uit. Sophie wordt de eerste. ${kassa === "echt" ? "Je betaalt vooraf, er gaat nooit meer af dan je hier ziet." : kassa === "test" ? "Dit is een testkassa, er gaat geen echt geld om." : "Echt betalen kan nog niet, de kassa is een voorbeeld."}</p></form></section>
      <section class="vlak"><div class="midden tweeluik"><div><div class="kopregel"><h2>Wat erbij kwam en af ging</h2><div class="filter" role="group" aria-label="Periode"><button type="button" data-p="9999" aria-pressed="true">Alles</button><button type="button" data-p="30" aria-pressed="false">30 dagen</button><button type="button" data-p="7" aria-pressed="false">7 dagen</button></div></div><ol class="tijd" id="tijd"></ol>${ik.overzicht.length >= 50 ? '<p class="uitleg">Je ziet de laatste vijftig regels.</p>' : ""}<p class="uitleg">Hoeveel berichten je per personage stuurde, staat bij <a href="#ontmoetingen">Ontmoetingen</a>.</p></div>
      <div>${abo ? `<h2>Je maandpakket</h2><div class="abo"><p>${PACKS[abo.pakket].name}: ${PACKS[abo.pakket].n} vonken voor ${euro(PACKS[abo.pakket].price)} per maand.${abo.stopt ? ` Opgezegd, loopt tot ${datum(abo.stopt, 1)}.` : ""}</p>${abo.stopt ? "" : '<button type="button" class="tekstknop" id="stop">Zeg op</button><button type="button" class="lijnknop" id="stop-ja" hidden>Ja, zeg mijn maandpakket op</button>'}<p class="fout" id="f-abo" role="alert"></p></div>` : ""}
      <h2>Je maximum</h2><p class="uitleg"><span id="max-wie"></span> Daarboven stopt de kassa. Een maandpakket dat al loopt, gaat door tot je het opzegt.</p><div class="balk" aria-hidden="true"><i id="balk"></i></div><p id="maxt" role="status"></p><fieldset class="chips" id="max"><legend class="weg">Maximum per maand</legend>${[15, 30, 60, 100, 0].map((m) => `<label><input type="radio" name="max" value="${m}"${m === ik.betalen.maximum ? " checked" : ""}><span>${m ? euro(m) : "Geen"}</span></label>`).join("")}</fieldset></div></div>
      <div class="midden watis"><div><h3>Altijd gratis</h3><ul><li>Alle acht avonden, met keuzes en geheimen</li><li>Foto’s, verhalen en de kaart van vanavond</li><li>De blind date en de eerste ronde van Avond voor drie</li></ul></div><div><h3>Met vonken</h3><ul><li>Live praten: jij typt zelf, AI antwoordt</li><li>1 vonk is 1 bericht dat jij stuurt</li><li>Je betaalt vooraf, nooit achteraf</li></ul></div></div></section>`;
    },

    ontmoetingen: () => {
      const t = totaal(), top = W.map((_, i) => i).sort((a, b) => aantal(b) - aantal(a)), w = weken(), mx = Math.max(1, ...w.map((x) => x.n));
      return `<div class="kopblad"><h1 id="kop" tabindex="-1">${t ? `${W[top[0]].naam} staat het verst open` : "Nog geen deur verder open"}</h1><p class="uitleg">${t ? "Hoe wijder de opening, hoe meer berichten jij stuurde." : ik.onthoud ? "Praat met iemand, dan zie je hier hoe ver die deur opengaat." : "Zet hieronder aan dat we meetellen. Dan gaan je deuren verder open naarmate jullie praten."}</p></div>
      <section class="kieren${t ? "" : " leeg"}" style="--t:${Math.max(1, aantal(top[0]))}">${(smal() && t ? top : W.map((_, i) => i)).map((i) => `<a class="kier${aantal(i) ? "" : " dicht"}" style="--n:${t ? aantal(i) : 1}" href="${kamer(i)}" aria-label="${W[i].naam}, ${berichten(aantal(i))}"><img src="${W[i].groot}" width="1086" height="1448" alt=""><span><b>${aantal(i)}</b><i>${W[i].naam}</i></span></a>`).join("")}</section>
      <section class="vlak"><div class="midden smaller">${t ? `<h2>In cijfers</h2><div class="cijfer"><div><b>${t}</b><span>${t === 1 ? "bericht" : "berichten"} van jou</span></div><div><b>${ik.gesprekken.length}</b><span>van de acht gesproken</span></div>${ik.weken_aan ? `<div><b>${w.at(-1)?.n || 0}</b><span>deze week</span></div>` : ""}</div>` : ""}
      ${ik.onthoud ? `<h2>Week voor week</h2>${!ik.weken_aan ? '<p class="uitleg">Dit is nieuw. Zet je het aan, dan tellen we vanaf nu ook per week hoeveel berichten je stuurt, hooguit twaalf weken terug. Van eerder is er geen overzicht per week.</p><button type="button" class="lijnknop" id="weken-aan">Tel ook per week mee</button>' : w.length ? `<div class="weken" role="group" aria-label="Berichten per week">${w.map((x, i) => `<button type="button" data-week="${i}" aria-pressed="false" aria-label="Week van ${x.dag}: ${berichten(x.n)}"><span>${x.n}</span><i style="height:${x.n / mx * 78}%"></i></button>`).join("")}</div><div class="asje" aria-hidden="true">${w.map((x, i) => `<span>${i === w.length - 1 ? "nu" : x.kort}</span>`).join("")}</div><p class="weekuit" id="weekuit" role="status">Tik op een week om te zien met wie.</p>` : '<p class="uitleg">We tellen vanaf nu mee. Na je eerste bericht staat hier je eerste week.</p>'}` : ""}
      ${zet("onthoud", "Onthoud met wie ik praat", "We tellen alleen hoeveel berichten je stuurt, per personage en per week, nooit wat erin staat. Dit kan iets zeggen over je voorkeur, daarom kies jij. Zet je het uit, dan wissen we de telling.")}</div></section>`;
    },

    gegevens: () => `<section class="eigen"><form id="f-ik"><h1 id="kop" tabindex="-1">Jouw sleutel</h1><p class="veld"><label for="n2">Naam op het plaatje</label><input id="n2" maxlength="16" autocomplete="nickname" value="${esc(ik.naam)}"></p><fieldset><legend>Wie doet er voor je open?</legend><div class="rij">${W.map((w, i) => `<label><input type="radio" name="d2" value="${w.id}"${w.id === ik.deur ? " checked" : ""}><img src="${w.klein}" alt="" width="640" height="853"><span>${w.naam}</span></label>`).join("")}</div></fieldset><fieldset class="chips"><legend>Waar heb je zin in?</legend>${MOODS.map((m) => `<label><input type="radio" name="stem" value="${m.id}"${m.id === ik.avond ? " checked" : ""}><span>${m.name}</span></label>`).join("")}</fieldset><button class="goud" id="bewaar" disabled>Bewaar mijn sleutel</button><p class="fout" id="f-sleutel" role="alert"></p></form></section>${weetBlok()}
      <section class="vlak"><div class="midden tweeluik gelijk"><div><h2>Je gegevens</h2><dl class="lijst"><div><dt>E-mailadres</dt><dd>${esc(ik.mail)}</dd></div><div><dt>Leeftijd</dt><dd>18 jaar of ouder</dd></div><div><dt>Lid sinds</dt><dd>${datum(ik.sinds, 1)}</dd></div></dl>${ik.wachtwoord ? `<details><summary>Wachtwoord wijzigen</summary><form id="f-pass"><input type="text" autocomplete="username" value="${esc(ik.mail)}" hidden><p class="veld"><label for="w1">Huidig wachtwoord</label><input id="w1" type="password" autocomplete="current-password" maxlength="200" required></p><p class="veld"><label for="w2">Nieuw wachtwoord</label><input id="w2" type="password" autocomplete="new-password" maxlength="200" required aria-describedby="h2"><span class="hulp" id="h2">Minstens 10 tekens. Op andere apparaten word je uitgelogd.</span></p><button class="goud">Wijzig wachtwoord</button><p class="fout" role="alert"></p></form></details>` : `<p class="uitleg">Je logt in met een link per mail. Liever een wachtwoord? Dan mailen we je een link om er een te kiezen.</p><button type="button" class="lijnknop" id="kies-pass">Stuur me die link</button>`}</div>
      <div><h2>In eigen hand</h2><div class="hand">${zet("onthoud", "Onthoud met wie ik praat", "Alleen hoeveel berichten, per personage en per week. Nooit de tekst. Uitzetten wist de telling.")}<div class="zet"><span>Alles wat we van je bewaren</span><button type="button" class="tekstknop" id="download">Downloaden</button></div><details><summary>Account wissen</summary><form id="f-wis"><p class="uitleg">We wissen je account, je vonken, je telling en wat ze van je weten meteen. Dit kan niet ongedaan worden gemaakt.</p>${ik.wachtwoord ? `<p class="veld"><label for="w3">Wachtwoord</label><input id="w3" type="password" autocomplete="current-password" maxlength="200" required></p>` : `<p class="veld"><label for="w3">Typ je e-mailadres ter bevestiging</label><input id="w3" type="email" inputmode="email" autocomplete="off" maxlength="190" required></p>`}<button class="lijnknop">Wis mijn account voorgoed</button><p class="fout" role="alert"></p></form></details></div><button type="button" class="lijnknop" id="uit">Uitloggen</button></div></div></section>`
  };

  /* Wat iemand van je mag weten: vaste zinnen die je na een avond zelf koos (api/weet.php). */
  const weetVan = (id) => ik.weet.filter((x) => x.wie === id);
  const weetBlok = () => `<section class="vlak" id="weet"><div class="midden smaller"><h2>Wat ze van je weten</h2><p class="uitleg">${!ik.weet_mag ? "Niemand onthoudt iets. Elke avond begint opnieuw." : ik.weet.length ? "Dit is alles. Tik op Vergeet en het is meteen weg." : "Nog niets. Na een avond kies je zelf wat iemand mag onthouden."}</p>${W.filter((w) => weetVan(w.id).length).map((w) => `<h3 class="weetwie">${w.naam}</h3><ul class="weetlijst">${weetVan(w.id).map((x) => `<li><span>${esc(x.tekst)}</span><button type="button" class="lijnknop" data-vergeet="${esc(x.zin)}" data-wie="${esc(x.wie)}" aria-label="Vergeet: ${esc(x.tekst)}">Vergeet</button></li>`).join("")}</ul>`).join("")}
    <label class="zet"><span>Ze mogen dingen onthouden<small>Alleen zinnen die jij na een avond zelf kiest. Een vraag over je volgende dag stellen ze één keer, daarna is die weg. Wat de een weet, weet de ander niet. Zet je dit uit, dan wissen we alles meteen.</small></span><input type="checkbox" role="switch" id="weet-mag"${ik.weet_mag ? " checked" : ""}></label></div></section>`;
  const weetOpnieuw = (focus) => { $("#weet").outerHTML = weetBlok(); (focus && $(focus) || $("#weet-mag")).focus({ preventScroll: true }); };

  /* De weken waarin geteld is, van de eerste met berichten tot nu. Weken ertussen zonder berichten zijn echt nul. */
  const maandag = () => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
  const weken = () => {
    if (!ik.weken.length) return [];
    const uit = [], d = maandag(), eerste = ik.weken[0].week;
    for (let k = 0; k < 12; k++) {
      const s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, wie = ik.weken.filter((x) => x.week === s);
      uit.unshift({ n: wie.reduce((a, x) => a + x.berichten, 0), wie, dag: d.toLocaleDateString("nl-NL", { day: "numeric", month: "long" }), kort: d.toLocaleDateString("nl-NL", { day: "numeric", month: "short" }) });
      if (s <= eerste) break;
      d.setDate(d.getDate() - 7);
    }
    return uit;
  };

  /* ---------- de gang ---------- */
  let wijd = false;
  const naarDeur = () => {
    const i = mod(plek), w = W[i], n = aantal(i), k = weetVan(w.id).length, d = $("#wieis");
    wijd = false; Z?.plek(plek); Z?.actief(i, .36); B.style.setProperty("--licht", w.warm);
    if (d) d.innerHTML = `<h2>${w.naam}</h2><p class="zin">${n ? w.last : w.knock}</p><p class="hoeveel">${n ? `${berichten(n)}, laatst ${geleden(gesprek(i).laatst)}` : ik.onthoud ? "Jullie hebben elkaar nog niet gesproken" : `${w.leeftijd} jaar. ${window.COMPANIONS[i].role}`}${k ? `. ${k === 1 ? "Weet nog één ding" : `Weet nog ${["", "", "twee", "drie", "vier"][k] || k} dingen`} van je` : ""}</p><div class="doen"><a class="goud" href="${kamer(i)}" data-in="${i}">${n ? `Ga verder met ${w.naam}` : `Klop aan bij ${w.naam}`}</a>${hart(i)}</div>`;
  };
  const loop = (d) => { plek = Math.round(plek + d); naarDeur(); };
  const stapIn = async (i) => {
    if (bezig) return; bezig = true;
    if (Z && !stil && scrollY < innerHeight * .4) {
      B.classList.add("naar-binnen");
      setTimeout(() => flits(true, 500), 1150);
      await Promise.race([Z.stapIn(i), wacht(4000)]);
      $("#flits").style.opacity = 1;
    }
    location.href = kamer(i);
  };

  /* ---------- wat er vanavond is ---------- */
  
  const vanavond = () => {
    const d = W[vandaag % 8];
    $("#v-foto").src = `images/${d.tale}-1086.webp`; $("#v-wie").textContent = `Het avondverhaal van ${d.naam}`; $("#v-titel").textContent = window.LAS_STORIES[d.id].place;
    $("#verhaal").style.setProperty("--licht", d.warm);
    playStory($("#v-scene"), d.id, { gold: "lijnknop", line: "lijnknop", ends: () => { const a = el("a", "goud", `Begin de avond met ${d.naam}`); a.href = kamer(vandaag % 8); return [a]; } });
    /* Geheime foto's en raadspelletjes uit galerijen.js blijven op het profiel van het personage. */
    const foto = (id) => { const vrij = window.LAS_GALLERIES[id].photos.filter((p) => !p.secret && !p.guess), fris = vrij.filter((p) => d.tale !== `galerij/${id}-${p.file}`), l = fris.length ? fris : vrij, p = l[vandaag % l.length]; return { ...p, id, naam: W[nr(id)].naam, src: `images/galerij/${id}-${p.file}-640.webp` }; };
    const ster = foto(W[(vandaag + 3) % 8].id);
    const drie = [...new Set([...ik.gesprekken.map((g) => g.id), ...readFavorites().reverse(), ik.deur, ...W.map((w) => w.id)])].filter((id) => id !== ster.id).slice(0, 3).map(foto);
    $("#fotos").innerHTML = `<button type="button" class="toe" style="--licht:${W[nr(ster.id)].warm}" aria-label="Open de foto van ${ster.naam}"><img src="${ster.src}" width="640" height="853" alt="" loading="lazy"><span class="vouw"><strong>Vandaag van ${ster.naam}</strong><small>Tik om te openen</small></span><span class="bij">${ster.naam}: ${esc(ster.place[0].toLowerCase() + ster.place.slice(1))}</span></button>${drie.map((p) => `<a href="companions.html?profile=${p.id}#fotos"><img src="${p.src}" width="640" height="853" alt="${esc(p.alt)}" loading="lazy"><span class="bij">${p.naam}: ${esc(p.place[0].toLowerCase() + p.place.slice(1))}</span></a>`).join("")}`;
    $("#fotos .toe").addEventListener("click", (e) => { const b = e.currentTarget; if (!b.classList.contains("toe")) { location.href = `companions.html?profile=${ster.id}#fotos`; return; } b.classList.remove("toe"); b.setAttribute("aria-label", `${ster.alt}. Bekijk alle foto's van ${ster.naam}`); });
    /* Avond voor drie: gekocht of gekregen, en of er op dit apparaat nog een avond loopt. */
    const a = ik.avonden[0]; let loopt = false; try { loopt = !!localStorage.getItem("las-samen-tafel"); } catch { /* opslag uit */ }
    $("#d-tekst").textContent = !a ? "Een spel voor jullie samen, ieder op je eigen telefoon. Romy deelt de kaarten uit. De eerste ronde is gratis." : `De avond met Romy is van jullie${a.hoe === "test" ? " (testbetaling)" : a.hoe === "cadeau" ? ", als cadeau bij De gouden sleutel" : ""}, sinds ${datum(a.sinds, 1)}. Speel hem zo vaak je wilt. Kaarten die al langskwamen, komen achteraan.`;
    $("#d-knop").textContent = loopt ? "Terug naar jullie avond" : a ? "Begin een avond" : "Speel samen";
  };

  /* ---------- vonken ---------- */
  const telOp = (e, n) => {
    if (stil || document.hidden) { e.textContent = n; return; }
    const t0 = performance.now(), f = (t) => { const p = klem((t - t0) / 900, 0, 1); e.textContent = Math.round(n * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };
  const vonkBlad = () => {
    let m = 0, keus = 1, eigen = 20; const { abo } = ik.betalen; telOp($("#tel"), ik.credits);
    const teken = () => {
      const nu = keus === "e" ? { n: sparksFor(eigen), price: eigen } : PACKS[keus], max = ik.betalen.maximum, over = max && nu.price > max - ik.betalen.uitgegeven / 100, dubbel = nu.monthly && abo, s = $("#som");
      Z?.fles(ik.credits, ik.credits + nu.n);
      s.classList.toggle("over", !!(over || dubbel)); $("#kassa").disabled = !!(over || dubbel);
      s.textContent = dubbel ? "Je hebt al een maandpakket. Zeg dat eerst op, dan kun je een ander kiezen." : over ? `${euro(nu.price)} past deze maand niet binnen ${ik.betalen.gekozen ? "je maximum van" : "de standaardgrens van"} ${euro(max)}. Bij Je maximum kun je dat aanpassen.` : `${nu.n} vonken voor ${euro(nu.price)}${nu.monthly ? " per maand, tot je opzegt" : ", je betaalt één keer"}. Daarna heb je er ${ik.credits + nu.n}. De roze lichtjes zijn nieuw.`;
      const e = $("#eigen"); if (e) { e.style.setProperty("--p", `${(eigen - 5) / .7}%`); $("#eb").textContent = euro(eigen); $("#en").textContent = `${sparksFor(eigen)} vonken`; e.setAttribute("aria-valuetext", `${euro(eigen)}, ${sparksFor(eigen)} vonken`); }
    };
    const lijst = () => {
      $("#pakken").innerHTML = PACKS.map((p, i) => !!p.monthly === !!m ? `<label class="pak"><input type="radio" name="pak" value="${i}"${i === keus ? " checked" : ""}><span><strong>${p.name}</strong><small>${p.n} vonken${p.monthly ? " per maand" : ""}${p.tip ? ", onze tip" : ""}</small></span><b>${euro(p.price)}</b></label>` : "").join("") + (m ? "" : `<label class="pak"><input type="radio" name="pak" value="e"><span><strong>Liever zelf kiezen</strong><small id="en"></small></span><b id="eb"></b></label><input type="range" id="eigen" min="5" max="75" value="${eigen}" aria-label="Jouw bedrag, tussen 5 en 75 euro">`);
      teken();
    };
    lijst();
    $("#koop").addEventListener("input", (e) => { if (e.target.name === "pak") keus = e.target.value === "e" ? "e" : +e.target.value; if (e.target.id === "eigen") { eigen = +e.target.value; keus = "e"; $('[name=pak][value="e"]').checked = true; } teken(); });
    $(".schakel").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; m = +b.dataset.m; keus = m ? 3 : 1; $$(".schakel button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); lijst(); });
    $("#koop").addEventListener("submit", (e) => { e.preventDefault(); const who = ik.gesprekken[0]?.id || ik.deur; toTill(keus === "e" ? { who, own: { price: eigen } } : { who, pack: keus }); });
    const tijd = (p) => {
      const l = ik.overzicht.filter((c) => c.op * 1000 > Date.now() - p * 864e5).map((c) => ({ ...regelVan(c), op: c.op }));
      $("#tijd").innerHTML = l.length ? l.map((c) => `<li${c.af ? ' class="af"' : ""}><b>${c.n}</b><em>${c.bedrag}</em><small>${esc(c.wat)}${c.soort ? ` <span class="soort ${c.soort === "Gratis" ? "gratis" : c.soort === "Betaald" ? "echt" : ""}">${c.soort}</span>` : ""}</small><em>${datum(c.op)}</em></li>`).join("") : `<li class="af"><small>${ik.overzicht.length ? "In deze periode gebeurde er niets." : "Nog niets. Koop je vonken, dan staat elke aankoop hier met bedrag en datum."}</small></li>`;
    };
    tijd(9999);
    $(".filter").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $$(".filter button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); tijd(+b.dataset.p); });
    const max = () => { const { maximum: x, uitgegeven: u } = ik.betalen; $("#balk").style.width = `${x ? Math.min(100, u / x) : 0}%`; $("#maxt").textContent = `${euro(u / 100)} ${x ? `van ${euro(x)} uitgegeven deze maand` : "uitgegeven deze maand, zonder maximum"}`; $(`#max [value="${x}"]`).checked = true; $("#max-wie").textContent = ik.betalen.gekozen ? "Dit bedrag koos je zelf." : `Wij zetten dit standaard op ${euro(x)} per maand. Kies zelf wat bij je past.`; teken(); };
    max();
    $("#max").addEventListener("change", async (e) => { const r = await vraag("maximum", { maximum: +e.target.value }); max(); if (r.ok) meld("Je maximum is bewaard."); });
    $("#stop")?.addEventListener("click", () => { $("#stop").hidden = true; $("#stop-ja").hidden = false; $("#stop-ja").focus(); });
    $("#stop-ja")?.addEventListener("click", async (e) => { e.target.disabled = true; const r = await vraag("opzeggen", {}, $("#f-abo")); if (r.ok) { opnieuw(); meld("Je maandpakket is opgezegd. Je vonken houd je."); } else e.target.disabled = false; });
  };

  /* ---------- gegevens ---------- */
  const gegevensBlad = () => {
    const f = $("#f-ik"), lees = () => ({ naam: $("#n2").value.trim(), deur: $("[name=d2]:checked").value, avond: $("[name=stem]:checked").value });
    const anders = () => { const q = lees(); return q.naam && (q.naam !== ik.naam || q.deur !== ik.deur || q.avond !== ik.avond); };
    f.addEventListener("input", (e) => { const q = lees(); Z?.naam(q.naam); if (e.target.name === "d2") { const i = nr(q.deur); Z?.steen(W[i].steen); Z?.wie(i); Z?.voorOpen(.12); B.style.setProperty("--licht", W[i].warm); } $("#bewaar").disabled = !anders(); $("#f-sleutel").textContent = ""; });
    f.addEventListener("submit", async (e) => { e.preventDefault(); if (!anders()) return; $("#bewaar").disabled = true; const r = await vraag("change", lees(), $("#f-sleutel")); if (r.ok) meld("Bewaard. Dit is nu jouw sleutel."); else $("#bewaar").disabled = false; });
    $("#kies-pass")?.addEventListener("click", async (e) => { e.target.disabled = true; const r = await vraag("forgot", { mail: ik.mail }); if (r.ok) meld("De link staat in je mail. Hij werkt een uur."); else e.target.disabled = false; });
    $("#f-pass")?.addEventListener("submit", async (e) => { e.preventDefault(); const r = await vraag("password", { pass: $("#w1").value, nieuw: $("#w2").value }, $(".fout", e.target)); if (r.ok) { $("#w1").value = $("#w2").value = $(".fout", e.target).textContent = ""; e.target.closest("details").open = false; meld("Je wachtwoord is gewijzigd."); } });
    $("#download").addEventListener("click", async () => {
      const r = await vraag("export", {}); if (!r.ok) return;
      const a = el("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(r.gegevens, null, 2)], { type: "application/json" })); a.download = "mijn-gegevens.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      meld("Je gegevens staan in het gedownloade bestand.");
    });
    $("#f-wis").addEventListener("submit", async (e) => { e.preventDefault(); const r = await vraag("delete", ik.wachtwoord ? { pass: $("#w3").value } : { mail: $("#w3").value }, $(".fout", e.target)); if (r.ok) { signedIn(false); meld("Je account is gewist."); setTimeout(() => location.replace("index.html"), 1800); } });
    $("#uit").addEventListener("click", async () => {
      const r = await api("logout");
      /* Zonder antwoord van de server is de sessie misschien nog open; dan niet doen alsof. */
      if (r.ok) weg(); else meld("Uitloggen lukte niet, probeer het opnieuw.");
    });
  };

  /* ---------- bladen ---------- */
  const plaatsen = () => {
    if (!Z) return;
    const v = B.dataset.v, s = smal(), laag = innerHeight < 620, l = liggend();
    Z.slotZicht(null);
    if (v === "wereld") { Z.vrij(l ? { x: .08, y: .13, b: .9, h: .7 } : s ? { x: 0, y: .1, b: 1, h: .66 } : { x: .05, y: .055, b: .8, h: .86 }); Z.stand("gang"); Z.sleutel({ zicht: 0 }); Z.licht(1); }
    else if (v === "vonken") { Z.vrij(l ? { x: .2, y: .16, b: .5, h: .56 } : s ? laag ? { x: 0, y: .3, b: 1, h: .255 } : { x: 0, y: .285, b: 1, h: .3 } : innerWidth < 1250 ? { x: -.2, y: .08, b: .36, h: .7 } : { x: -.055, y: 0, b: .46, h: .8 }); Z.stand("fles"); Z.sleutel({ zicht: 0 }); }
    else if (v === "gegevens") { Z.vrij(s ? { x: 0, y: .25, b: 1, h: .5 } : { x: .24, y: 0, b: .5, h: .9 }); Z.stand("voor"); Z.sleutel(l ? { zicht: 1, x: .15, y: .2, b: .36 } : s ? { zicht: 1, x: 0, y: .27, b: .74 } : { zicht: 1, x: .21, y: 0, b: .42 }); Z.licht(.42); Z.voorOpen(.12); }
    Z.maat();
  };
  const blad = (n, focus = true) => {
    B.dataset.v = n; $("#blad").innerHTML = P[n](); $("#vanavond").hidden = n !== "wereld";
    $$("#nav a").forEach((a) => a.hash === `#${n}` ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    $(".toneel").style.visibility = n === "companions" || n === "ontmoetingen" ? "hidden" : ""; Z?.wek();
    document.title = `${NAV.find((x) => x[0] === n)[1]}: LoveAndSex.nl`;
    bij();
    if (n === "wereld") naarDeur();
    if (n === "vonken") window.LAS_TEL?.("prijs");
    if (n === "gegevens") { Z?.wie(nr(ik.deur)); B.style.setProperty("--licht", W[nr(ik.deur)].warm); gegevensBlad(); }
    plaatsen();
    if (n === "vonken") { Z?.fles(0, 0); vonkBlad(); }
    if (focus) { scrollTo(0, 0); $("#kop").focus({ preventScroll: true }); }
  };
  const opnieuw = () => { const y = scrollY; blad(B.dataset.v, false); scrollTo(0, y); };
  /* Oude adressen blijven werken: #profiel en #credits staan in mails, het menu en de kamers. */
  const OUD = { profiel: "gegevens", credits: "vonken", avonden: "wereld", weet: "gegevens" };
  const route = (focus = true) => { const h = location.hash.slice(1), n = OUD[h] || h; blad(P[n] ? n : "wereld", focus); if (h === "avonden" || h === "weet") $(`#${h}`).scrollIntoView(); };

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-in],[data-loop],[data-hart],[data-week]"); if (!t) return;
    const d = t.dataset;
    if (d.loop) loop(+d.loop);
    else if (d.hart) toggleFavorite(W[d.hart].id);
    else if (d.week) { $$("[data-week]").forEach((x) => x.setAttribute("aria-pressed", String(x === t))); const w = weken()[+d.week]; $("#weekuit").textContent = w.n ? `Week van ${w.dag}: ${[...w.wie].sort((a, b) => b.berichten - a.berichten).map((x) => `${W[nr(x.id)].naam} ${x.berichten}`).join(", ")}` : `Week van ${w.dag}: geen berichten`; }
    else if (d.in && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.button) { e.preventDefault(); stapIn(+d.in); }
  });
  document.addEventListener("click", async (e) => { if (e.target.id !== "weken-aan") return; e.target.disabled = true; if ((await vraag("remember", { onthoud: true })).ok) { opnieuw(); meld("Aan. We tellen vanaf nu per week."); } else e.target.disabled = false; });
  document.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-vergeet]"); if (!t) return;
    t.disabled = true; const r = await vraag("weet", { wie: t.dataset.wie, vergeet: t.dataset.vergeet });
    if (r.ok) { weetOpnieuw("[data-vergeet]"); meld("Vergeten."); } else t.disabled = false;
  });
  document.addEventListener("change", async (e) => {
    if (e.target.id !== "weet-mag") return;
    const aan = e.target.checked, r = await vraag("weet", { mag: aan });
    if (!r.ok) { e.target.checked = !aan; return; }
    weetOpnieuw(); meld(aan ? "Aan. Na een avond kies je wat iemand mag onthouden." : "Uitgezet. Iedereen is alles vergeten.");
  });
  document.addEventListener("change", async (e) => {
    if (e.target.id !== "onthoud") return;
    const aan = e.target.checked, r = await vraag("remember", { onthoud: aan });
    if (!r.ok) { e.target.checked = !aan; return; }
    if (B.dataset.v === "ontmoetingen") { opnieuw(); $("#onthoud").focus({ preventScroll: true }); }
    meld(aan ? "Vanaf nu gaan je deuren verder open." : "Uitgezet. De telling is gewist.");
  });

  /* Lopen door de gang: vegen, op een deur tikken of de pijltjes. In de bol met vonken: draaien. */
  {
    let s = null, f = null;
    document.addEventListener("pointerdown", (e) => {
      if (B.dataset.v === "vonken" && e.target.closest(".potje") && !e.target.closest(".koop")) f = e.clientX;
      if (!e.target.closest("#gang") || e.target.closest("button,a") || bezig) return;
      s = { x: e.clientX, p: plek, id: e.pointerId, ver: 0 };
    });
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") Z?.muis(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
      if (f != null) { Z?.flesDuw((e.clientX - f) * .012); f = e.clientX; }
      if (!s || e.pointerId !== s.id) return;
      const d = e.clientX - s.x; s.ver = Math.max(s.ver, Math.abs(d));
      if (s.ver > 8) { s.n = s.p - d / (innerWidth * (smal() ? .72 : .42)); Z?.plek(s.n); }
    });
    const los = (e) => {
      f = null; if (!s || e.pointerId !== s.id) return;
      const q = s, d = e.clientX - q.x; s = null;
      if (q.ver > 8) { let n = Math.round(q.n); if (n === q.p && Math.abs(d) > 34) n -= Math.sign(d); plek = n; naarDeur(); }
      else if (e.type === "pointerup" && Z) {
        const r = doek.getBoundingClientRect(), h = Z.raakDeur(e.clientX - r.left, e.clientY - r.top);
        if (h?.deur == null) return;
        if (h.deur === plek) { wijd = !wijd; Z.actief(mod(plek), wijd ? .98 : .36); } else loop(h.deur - plek);
      }
    };
    addEventListener("pointerup", los); addEventListener("pointercancel", los);
    document.addEventListener("keydown", (e) => { const d = e.target.id === "gang" ? { ArrowRight: 1, ArrowLeft: -1 }[e.key] : 0; if (d) { e.preventDefault(); loop(d); } });
  }

  const laden = async () => {
    $("#opnieuw").hidden = true; $("#wacht-tekst").textContent = "Even je deur openen";
    const r = await api("me");
    if (r.error === "login") { weg(); return; }
    if (r.ok && !r.ik.leeftijd) { location.replace("account.html#leeftijd"); return; }
    if (!r.ok) { $("#flits").style.opacity = 0; $("#wacht-tekst").textContent = r.message; $("#opnieuw").hidden = false; return; }
    ik = r.ik; signedIn(true); plek = nr(ik.gesprekken[0]?.id || ik.deur);
    B.dataset.w = "binnen"; $("#wacht").hidden = true; $("#binnen").hidden = $("#nav").hidden = $("#saldo").hidden = false;
    vanavond(); route(false);
    /* De wereld kan later komen dan de pagina: dan niets opnieuw tekenen, want misschien typt er al iemand. */
    const klaar = start((z) => {
      Z = z; bij(); Z.plek(plek); Z.wie(nr(ik.deur)); plaatsen();
      if (B.dataset.v === "wereld") naarDeur();
      if (B.dataset.v === "vonken") { Z.fles(0, 0); $("#koop").dispatchEvent(new Event("input", { bubbles: true })); }
    });
    if (begroet) { await Promise.race([klaar, wacht(4000)]); flits(false, 900); }
  };
  $("#opnieuw").addEventListener("click", laden);
  addEventListener("hashchange", () => { if (ik) route(); });
  let rk, br = innerWidth; addEventListener("resize", () => { clearTimeout(rk); rk = setTimeout(() => { if (!ik) return; if (B.dataset.v === "ontmoetingen" && (br <= 900) !== smal()) opnieuw(); br = innerWidth; plaatsen(); }, 60); });
  /* Na uitloggen of terugkomen uit een kamer mag de terugknop geen oud beeld tonen. */
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
  laden();
})();
