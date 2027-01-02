/* "Jouw eerste zin": aan het einde van een avond schuift het personage een kaartje toe. De bezoeker schrijft er één zin op, doet hem in een envelop en
   drukt er een zegel in. Na het kopen van vonken breekt het zegel en antwoordt het personage op die zin. kamer.js regelt wanneer dat kan en wie er antwoordt.
   De zin staat alleen in deze browser (las-brief in sessionStorage) tot hij wordt verstuurd; api/chat.php kijkt hem na vóór het betalen, zonder hem te bewaren.
   Teksten per personage: kaart = wat er op het kaartje staat, niet = na "Niet vanavond", later = na "Leg hem weg", begin = [een begin, het voorbeeldantwoord daarop],
   eigen = het voorbeeldantwoord op een eigen zin. De voorbeeldantwoorden staan er alleen zolang het personage niet live praat en de kassa niet echt is. */
window.BRIEF = (() => {
  const TEKST = {
    sophie: {
      kaart: "Vanavond koos je uit mijn woorden. Nu wil ik die van jou.",
      niet: "Ook goed. Het was een fijne avond. Het kaartje blijft hier gewoon liggen.",
      later: "Ik zet hem bij de platen. Dicht blijft dicht, ik kijk niet. Je weet waar hij ligt.",
      eigen: "Dat heb ik twee keer gelezen. Eerst snel, toen heel langzaam. Hoelang liep je hier al mee rond?",
      begin: [
        ["Wat ik net niet durfde te zeggen: ", "Ik zag het. Je deed je mond al open en toen keek je gauw weg. Kom eens hier en zeg het nog een keer, maar dan zonder papier ertussen."],
        ["Als je morgen weer verkeerd loopt, dan ", "Dan weet ik nu precies waar ik uitkom. Zeg maar hoe laat. Ik doe natuurlijk alsof het toeval is."],
        ["Jij denkt dat ik verlegen ben, maar ", "Ik las het met mijn hand voor mijn mond. Verlegen, dacht ik dat? Dat neem ik terug. Bewijs het maar."]]
    },
    romy: {
      kaart: "Ik heb de hele avond jouw zetten geraden. Eén zin van jou, dan mag ik me eindelijk vergissen.",
      niet: "Slim. Nooit alles op één avond inzetten. Het kaartje ligt onder mijn glas.",
      later: "Achter de bar, naast de goede whisky. Daar komt niemand aan. Ik ook niet. Bijna niet.",
      eigen: "Dat zag ik niet aankomen, en ik zie altijd alles aankomen. Zeg eens, blufte je of meende je het?",
      begin: [
        ["Ik wed dat jij ", "Die weddenschap neem ik aan. Verlies ik, dan mag je me één ding vragen. Win ik, dan ook. Zie je hoe eerlijk ik speel?"],
        ["Mijn inzet is ", "Dat is een hoge inzet voor iemand die net nog bloosde. Leg hem maar op tafel. Ik blijf zitten."],
        ["Jij denkt dat je al gewonnen hebt, maar ", "Ha. Eindelijk iemand die terugbluft. Schuif eens dichterbij, dan kijk ik of je hand trilt."]]
    },
    malik: {
      kaart: "Vanavond speelden we van mijn blad. Schrijf jij de volgende maat.",
      niet: "Goed. Een rust hoort er ook bij. Ik laat het blad openliggen.",
      later: "Ik leg hem tussen de partituren. Daar bewaar ik alleen wat ik nog wil spelen.",
      eigen: "Ik heb het hardop gelezen, in een lege kamer. Het klonk beter dan alles wat ik vanavond speelde. Hoe gaat het verder?",
      begin: [
        ["Wat ik hoorde toen het stil werd: ", "Dan luisterde je beter dan de hele zaal. Zeg het nog eens, maar langzamer. Ik wil elk woord horen."],
        ["Het mag wel een beetje ", "Goed. Dan pas ik het tempo aan. Jij zegt wanneer ik te ver ga, of niet ver genoeg."],
        ["Als je mijn naam speelt, klinkt hij als ", "Ik heb het net geprobeerd, met één hand. Je hebt bijna gelijk. De laatste noot moet je me zelf voordoen."]]
    },
    amara: {
      kaart: "Ik heb je de hele avond bekeken en getekend. Zet jij er nu één regel onder.",
      niet: "Prima. Een goede tekening mag ook leeg blijven onderaan. Het potlood ligt klaar.",
      later: "In de la bij mijn beste schetsen. Die gaat op slot, en ik ben de enige met een sleutel.",
      eigen: "Die zet ik niet onder de tekening. Die hou ik zelf. Waar dacht je aan toen je hem opschreef?",
      begin: [
        ["Wat niet op je tekening staat: ", "Dat had ik gezien, maar ik durfde het niet te tekenen. Blijf nog even zo zitten. Dan probeer ik het toch."],
        ["Ik zat alleen zo stil omdat ", "Dat dacht ik al. Niemand zit zo stil voor een stoel. Vertel eens wat je liever had gedaan."],
        ["Maak iets voor mij dat ", "Dat kan ik maken. Maar dan moet ik eerst je maten weten, en ik meet het liefst met mijn handen."]]
    },
    ravi: {
      kaart: "Ik heb de hele avond gepraat, en jij bent er nog. Nu jij. Eén zin, en ik onderbreek je niet.",
      niet: "Geen druk! Ik doe er geen grap over. Eén kleintje dan. Nee, ook niet. Tot snel, jij.",
      later: "In mijn grappenboek, op de enige bladzijde waar niks grappigs staat.",
      eigen: "Ik heb hem aan niemand voorgelezen, en dat is voor mij heel bijzonder. Zeg eens, wat hoopte je dat ik terug zou zeggen?",
      begin: [
        ["Je grappigste moment vanavond was ", "Au. Dat was niet eens als grap bedoeld. Oké, en wanneer moest je voor het eerst echt lachen? Eerlijk, ik kan er tegen. Denk ik."],
        ["Ik lachte niet, omdat ", "Dat is de mooiste reden die ik ooit kreeg, en ik heb er veel gekregen. Mag ik iets terugzeggen, zonder clou?"],
        ["Even zonder grap: ", "Oké. Ik had iets leuks klaar en dat laat ik nu vallen. Zeg het nog eens. Ik kijk je gewoon aan en hou mijn mond."]]
    },
    yuna: {
      kaart: "Vannacht praatte ik en luisterde jij. Schrijf me iets terug. Dit lees ik niet voor op de radio.",
      niet: "Dat is goed. Stilte is ook een antwoord. Ik laat het lampje aan.",
      later: "In de hoes van mijn liefste plaat. Die leen ik nooit uit.",
      eigen: "Ik heb de muziek ervoor uitgezet. Dat doe ik nooit. Waarom juist deze zin?",
      begin: [
        ["Wat ik alleen 's nachts durf te zeggen: ", "Zachter hoeft niet, de microfoon staat uit. Ik heb het gehoord. Vertel me de rest ook maar."],
        ["Draai een plaat voor mij die ", "Ik weet er een. Hij duurt elf minuten en er wordt bijna niet op gezongen. Waar denk jij aan als hij draait?"],
        ["Ik bleef wakker omdat ", "Dan is het mijn schuld. Dat vind ik helemaal niet erg. Hoelang hou je het nog vol, met mij?"]]
    },
    mateo: {
      kaart: "Ik ben niet zo van de brieven. Maar van jou wil ik er wel een. Eén zin, gewoon recht vooruit.",
      niet: "Dat is goed. Hout heeft ook geen haast. Het kaartje ligt op de werkbank.",
      later: "In het kistje aan boord. Dat is waterdicht, dat heb ik zelf gemaakt.",
      eigen: "Ik heb hem gelezen en toen een tijdje niks gezaagd. Meen je dat echt?",
      begin: [
        ["Als we morgen uitvaren, wil ik ", "Dat kan. Er is wind genoeg. Neem een dikke trui mee. Of vergeet hem, dan krijg je die van mij."],
        ["Waar ik echt aan toe ben, is ", "Dat is eerlijk. Kom zitten. We hebben geen haast, en ik wil weten hoelang dat al zo is."],
        ["Ik zag je kijken toen ", "Klopt. Ik dacht dat je het niet merkte. De volgende keer kijk ik gewoon langer."]]
    },
    samira: {
      kaart: "Een geur vervliegt. Een zin niet. Laat er één van jou bij mij achter.",
      niet: "Nog niet, dus. Mooi. Dat is mijn favoriete antwoord.",
      later: "Bij het flesje achter slot. Goede dingen worden beter als ze even wachten.",
      eigen: "Die laat ik nog even op mijn huid liggen. Zeg eens, welk woord heb je eerst opgeschreven en toen weer weggehaald?",
      begin: [
        ["Als jij een geur van mij maakt, dan ", "Dan heb ik je nog één keer dichtbij nodig. Voor de basisnoot, natuurlijk. Zeg eens, waar mag ik beginnen?"],
        ["Ik zei ‘nog niet’, maar ik bedoelde ", "‘Nog niet’ is mijn zin. Maar van jou klinkt hij beter. Zeg hem nog eens, en kijk me dan aan."],
        ["Wat ik rook toen je dichtbij kwam: ", "Mmm. Dat was niet alleen mijn geur. Een deel daarvan kwam van jou. Kom terug, dan controleren we het."]]
    }
  };
  const $ = (id) => document.getElementById(id), KORT = matchMedia("(prefers-reduced-motion:reduce)"), KEY = "las-brief", MAX = 160;
  const { el } = window.LAS;
  const wacht = (ms) => new Promise((r) => setTimeout(r, KORT.matches ? Math.min(ms, 150) : ms));
  let beurt = 0, pakket = 0, o;        /* o: { id, naam, live, betaald, zin, keur, akkoord, kassa, geef, weg }, zie kamer.js */

  const lees = () => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } };
  const vergeet = () => { try { sessionStorage.removeItem(KEY); } catch { /* opslag uit */ } };
  const bewaar = (b) => { try { sessionStorage.setItem(KEY, JSON.stringify(b)); return true; } catch { return false; } };

  const stap = (s, ...inhoud) => { const t = $("tafel"); t.hidden = false; t.dataset.stap = s; document.body.classList.add("schrijft"); t.replaceChildren(...inhoud); t.scrollTop = 0; return ++beurt; };
  const sluit = () => { beurt++; $("tafel").hidden = true; $("tafel").replaceChildren(); document.body.classList.remove("schrijft", "leest"); };
  const kop = (t) => { const h = el("h2", "", t); h.tabIndex = -1; h.setAttribute("role", "status"); return h; };
  const knop = (c, t, doe) => { const b = el("button", c, t); b.type = "button"; b.onclick = doe; return b; };

  /* Het zegel bestaat uit twee helften, zodat het kan breken. */
  const HART = "M50 72S31 60 31 46A10.200 10.200 0 0 1 50 40.500 10.200 10.200 0 0 1 69 46C69 60 50 72 50 72ZM50 44a4.700 4.700 0 0 0-2.500 8.700L45.800 61.500h8.400L52.500 52.700A4.700 4.700 0 0 0 50 44Z";
  const VLEK = "M50 3C62 1 69 9 79 13S96 27 95 40 99 58 94 69 82 88 70 92 52 99 41 95 20 92 12 81 5 64 4 52 3 32 13 22 36 5 50 3Z";
  const lak = () => {
    const helft = (c, punten) => `<g class="${c}"><g clip-path="url(#k${c})"><path d="${VLEK}" fill="url(#lakkleur)"/><g class="merk"><circle cx="50" cy="50" r="33" fill="#7a141f" stroke="#c4414d" stroke-width="1.500"/><path d="${HART}" transform="translate(0 -4)" fill="#d9626a" fill-rule="evenodd"/></g></g></g><clipPath id="k${c}"><polygon points="${punten}"/></clipPath>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="lakkleur" cx="36%" cy="28%"><stop offset="0" stop-color="#d8515c"/><stop offset=".45" stop-color="#a11f2c"/><stop offset="1" stop-color="#6d101a"/></radialGradient></defs>${helft("li", "0,0 54,0 46,22 57,41 44,60 55,80 49,100 0,100")}${helft("re", "100,0 54,0 46,22 57,41 44,60 55,80 49,100 100,100")}</svg>`;
  };
  const envelop = (open) => {
    const e = el("div", "env"); e.innerHTML = '<div class="achter"></div><div class="klep"><i></i></div><div class="blad-in"></div><div class="voor"></div><div class="adres"></div>';
    e.querySelector(".blad-in").textContent = o.zin; e.querySelector(".adres").textContent = `Voor ${o.naam}`;
    if (open) e.querySelector(".klep").classList.add("open"); else e.querySelector(".adres").before(e.querySelector(".klep"));
    return e;
  };
  const dicht = () => { const e = envelop(false), z = el("div", "lak af stil-lak"); z.innerHTML = lak(); e.append(z); return e; };

  const schrijf = () => {
    const t = TEKST[o.id], p = el("div", "papier"), v = el("textarea"), l = el("label", "", "Schrijf één zin. Alles mag beginnen, niets hoeft af."), n = el("small"), b = el("div", "begin"), fout = el("p", "brief-fout");
    const door = knop("goud", "Vouw hem dicht", async () => {
      if (door.disabled) return;
      o.zin = o.zin.trim(); door.disabled = true; const r = await o.keur(o.zin); if (mijn !== beurt) return;
      if (r.ok) { vouw(); return; }
      door.disabled = false; fout.textContent = r.message; fout.scrollIntoView({ block: "center" });
    });
    fout.setAttribute("role", "alert"); v.id = "zin"; v.maxLength = MAX; l.htmlFor = "zin"; v.value = o.zin; v.enterKeyHint = "done"; v.autocomplete = "off";
    const tel = () => {
      o.zin = v.value.replace(/\s+/g, " ").trimStart(); fout.textContent = "";
      door.disabled = o.zin.trim().length < 3 || t.begin.some(([x]) => x.trim() === o.zin.trim());
      n.textContent = v.value.length > MAX - 40 ? `Nog ${MAX - v.value.length} tekens` : ""; b.hidden = !!v.value;
    };
    v.oninput = tel; v.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); door.click(); } };
    t.begin.forEach(([x]) => b.append(knop("", `${x.trim().replace(/:$/, "")}...`, () => { v.value = x; tel(); v.focus(); v.setSelectionRange(x.length, x.length); })));
    p.append(el("q", "", t.kaart), l, v, n);
    const mijn = stap("schrijf", p, b, fout, door, knop("link", "Niet vanavond", () => { vergeet(); sluit(); o.weg("Niet vanavond.", t.niet, ""); }),
      el("p", "stil", o.live ? `De avond was vooraf geschreven. Op jouw zin antwoordt ${o.naam} live, met AI. Dat kan met vonken.` : `De avond was vooraf geschreven. Straks antwoordt ${o.naam} live op jouw zin, met AI. Nu is dit nog een voorbeeld.`));
    tel(); v.focus({ preventScroll: true });
  };

  const vouw = async () => {
    const e = envelop(true), h = kop("Hij past precies"), s = el("p", "stil", "Je brief gaat in de envelop."); e.classList.add("in");
    const mijn = stap("vouw", e, h, s); await wacht(1150); if (mijn !== beurt) return;
    /* Een dichte klep ligt over de brief heen, een open klep staat erachter. */
    const k = e.querySelector(".klep"); k.classList.remove("open"); await wacht(330); e.querySelector(".adres").before(k); await wacht(650); if (mijn !== beurt) return;
    const z = knop("lak zacht", "", async () => { z.onclick = null; z.classList.replace("zacht", "af"); navigator.vibrate?.(35); await wacht(1000); if (mijn !== beurt) return; if (o.betaald) open(); else kies(); });
    z.innerHTML = lak(); z.setAttribute("aria-label", "Druk je zegel in de lak"); e.append(z);
    h.textContent = "De lak is nog warm"; s.textContent = "Tik erop en druk je zegel erin."; z.focus({ preventScroll: true });
  };

  const kies = () => {
    const { PACKS, euro } = window.LAS_PRICES, k = el("div", "keus"), h = kop(`Steek je vonken aan en ${o.hij} antwoordt`);
    window.LAS_TEL?.("prijs");
    const naar = knop("goud", "", async () => { if (await o.akkoord()) o.kassa(pakket, o.zin); }), zet = () => { naar.textContent = `Steek ${PACKS[pakket].n} vonken aan`; };
    k.setAttribute("role", "radiogroup"); k.setAttribute("aria-label", "Hoeveel vonken wil je?");
    PACKS.forEach((p, i) => {
      if (p.monthly) return;
      const l = el("label"), r = el("input"), t = el("span"); r.type = "radio"; r.name = "pakket"; r.checked = i === pakket; r.onchange = () => { pakket = i; zet(); };
      t.append(el("b", "", p.name), el("small", "", `${p.n} vonken`)); l.append(r, t, el("strong", "", euro(p.price))); k.append(l);
    });
    zet();
    stap("kies", dicht(), h, k, naar, knop("link", "Leg hem weg voor later", () => { sluit(); o.weg("", TEKST[o.id].later, o.zin); }), el("p", "stil", "1 vonk is 1 bericht dat jij stuurt. Deze brief is je eerste."));
    h.focus({ preventScroll: true });
  };

  /* Het licht is aan, het zegel breekt en de brief gaat open. */
  const open = async () => {
    const e = dicht(), z = e.querySelector(".lak"), h = kop(`${o.naam} pakt je brief op`), mijn = stap("open", e, h); document.body.classList.add("leest"); h.focus({ preventScroll: true });
    await wacht(1300); if (mijn !== beurt) return; e.classList.add("trilt"); await wacht(1050); if (mijn !== beurt) return;
    z.classList.add("breek"); navigator.vibrate?.([20, 40, 30]); h.textContent = "En breekt het zegel"; await wacht(700);
    const k = e.querySelector(".klep"); k.classList.add("open"); await wacht(330); e.querySelector(".blad-in").before(k); await wacht(450);
    e.classList.add("uit"); await wacht(2300); if (mijn !== beurt) return;
    const t = TEKST[o.id], b = t.begin.find(([x]) => o.zin.startsWith(x.trim())); vergeet(); sluit();
    o.geef(o.zin, b ? b[1] : `“${o.zin.replace(/[.\s]+$/, "")}” ${t.eigen}`);
  };

  /* begin(opties): zonder zin schrijf je hem, met een zin ligt hij al dicht op tafel. */
  const begin = (opties) => { o = { zin: "", ...opties }; pakket = 0; if (!o.zin) schrijf(); else if (o.betaald) open(); else kies(); };
  return { begin, sluit, lees, bewaar, vergeet };
})();
