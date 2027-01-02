/* Inloggen, je eigen sleutel maken, het slot, bevestigen en een vergeten wachtwoord. De server (api/) beslist, dit is de deur ervoor. */
(() => {
  const { W, nr, $, $$, stil, smal, liggend, klem, wacht, flits, start } = window.LAS_GANG;
  const { api, signedIn, MOODS } = window.LAS_KEY;
  const B = document.body, doek = $("#doek");

  /* De schermen. t: titel, l: regel eronder, ga: de knop, stap: hoeveelste van de twee. */
  const VIEWS = {
    in: { t: "Daar ben je weer", l: "Jouw wereld wacht op je.", ga: "Naar binnen", bezig: "Even kijken of je sleutel past" },
    s1: { t: "Maak je eigen sleutel", ga: "Graveer mijn sleutel", stap: 1 },
    s2: { t: "Je geboortedatum is de code", l: "Draai aan de ringen of typ je datum. We onthouden alleen dat je 18 of ouder bent, niet je datum.", ga: "Open het slot", bezig: "Het slot luistert", stap: 2 },
    s3: { t: "Het slot is open", l: "Nog een e-mailadres en een wachtwoord, dan is de sleutel van jou.", ga: "Maak mijn sleutel", bezig: "Je sleutel wordt gemaakt", stap: 2 },
    koop: { t: "Bijna bij de kassa", l: "Je geboortedatum opent het slot. We bewaren alleen dat je 18 of ouder bent.", ga: "Stuur mijn link naar de kassa", bezig: "Het slot luistert" },
    mail: { t: "Je sleutel ligt in je mail" },
    confirm: { t: "Je sleutel ligt klaar", l: "Nog één draai en je bent binnen.", ga: "Draai de sleutel om", bezig: "De sleutel draait" },
    linkin: { t: "Je sleutel ligt klaar", l: "Nog één draai en je bent binnen.", ga: "Draai de sleutel om", bezig: "De sleutel draait" },
    kwijt: { t: "Sleutel kwijt?", l: "Vul je e-mailadres in, dan sturen we een link voor een nieuw wachtwoord. Die werkt een uur.", ga: "Stuur me een link", bezig: "We sturen je mail" },
    link: { t: "Binnen zonder wachtwoord", l: "We mailen je een link waarmee je meteen binnen bent. Die werkt een half uur en maar één keer.", ga: "Stuur me een inloglink", bezig: "We sturen je mail" },
    verstuurd: { t: "Kijk in je mail" },
    herstel: { t: "Kies een nieuw wachtwoord", l: "Op andere apparaten word je uitgelogd.", ga: "Bewaar en kom binnen", bezig: "We bewaren het" },
    leeftijd: { t: "Zet eenmalig je slot", l: "Nieuw: we vragen iedereen een keer naar de geboortedatum. We onthouden alleen dat je 18 of ouder bent. Liever niet? Mail dan info@loveandsex.nl, dan wissen we je account.", ga: "Open het slot", bezig: "Het slot luistert" },
    jong: { t: "Je kunt nog niet naar binnen", l: "LoveAndSex.nl is alleen voor mensen van 18 jaar en ouder. We bewaren je geboortedatum niet. Heb je je vergist? Probeer het morgen opnieuw of mail info@loveandsex.nl." }
  };
  let v = "in", q = VIEWS.in, bezig = false, wie = 0, Z = null, token = "", slotOpen = false;
  const opslag = (waar, wat, w) => { try { const s = waar === "l" ? localStorage : sessionStorage; if (w === undefined) return s.getItem(wat); if (w === null) s.removeItem(wat); else s.setItem(wat, w); } catch { /* opslag uit */ } return null; };
  const lees = (waar, wat) => { try { return JSON.parse(opslag(waar, wat)); } catch { return null; } };

  /* Kwam je uit een kamer, waar je zonder account het eerste hoofdstuk speelde? Dan staat die deur al klaar en ga je daar verder. */
  const hoofdstuk = () => { const h = lees("s", "las-hoofdstuk"); return W.some((w) => w.id === h?.wie) ? h : null; };
  /* Wie bij de prijzen iets koos, gaat na het inloggen door naar de kassa. */
  const kassa = () => !!opslag("s", "las-kassa");
  /* Wie iets koopt, geeft op één scherm alleen geboortedatum, e-mailadres en akkoord. De naam op de sleutel en een wachtwoord kunnen later, in het account. */
  const KOOPT = { confirm: 1, linkin: 1 };
  const watKoopt = () => {
    const k = lees("s", "las-kassa"), { PACKS, euro, sparksFor } = window.LAS_PRICES, p = PACKS[k?.pakket];
    return k?.avond ? ["Avond voor drie", euro(7.99)] : Number.isInteger(k?.bedrag) ? [`${sparksFor(k.bedrag).toLocaleString("nl-NL")} vonken`, euro(k.bedrag)] : p ? [`${p.name}, ${p.n} vonken`, `${euro(p.price)}${p.monthly ? " per maand" : ""}`] : ["Je aankoop", ""];
  };
  const straks = () => kassa() ? "kassa.html" : hoofdstuk() ? `kamer.html#${hoofdstuk().wie}` : "dashboard.html";
  /* De aankoop als korte code voor in de link van de mail: p1 is een pakket, b20 een eigen bedrag, a een Avond voor drie. */
  const koop = () => { const k = lees("s", "las-kassa"); return !k ? "" : k.avond ? "a" : Number.isInteger(k.bedrag) ? `b${k.bedrag}` : `p${k.pakket}`; };
  /* En terug. In het tabblad waar de keuze al staat, blijft die gewoon staan. */
  const pakKoop = (code) => {
    if (!code || kassa()) return;
    const n = Number(code.slice(1));
    opslag("s", "las-kassa", JSON.stringify(code === "a" ? { wie: "romy", avond: true } : code[0] === "b" ? { bedrag: n } : { pakket: n }));
  };
  const nieuw = { naam: "", deur: nr(hoofdstuk()?.wie), avond: "verras" };

  /* Zolang de leeftijd niet klopt of nog gevraagd wordt, wordt er niet geflirt. */
  const rustig = () => v === "s2" || v === "s3" || v === "koop" || v === "leeftijd" || v === "jong";
  const zeg = (t) => {
    if (rustig()) t = "";
    const k = $("#klop"); if (k.dataset.t === t) return;
    k.dataset.t = t; k.classList.add("weg-");
    setTimeout(() => { if (k.dataset.t !== t) return; k.textContent = t.replace(/ (\S+)$/, "\u00a0$1"); /* geen los woord op de laatste regel */ if (t) k.classList.remove("weg-"); }, stil ? 0 : 260);
  };
  const fout = (id, t) => { $(`#f-${id}`).textContent = t; $(`#${id}`)?.setAttribute("aria-invalid", String(!!t)); };
  const VELDEN = ["naam", "mail", "pass", "akkoord", "geboren", "form"];
  const schoon = () => VELDEN.forEach((k) => fout(k, ""));
  const eerste = () => { const f = $("#form [aria-invalid=true]"); f?.focus(); return !!f; };

  $("#wie").innerHTML = W.map((w, i) => `<label><input type="radio" name="wie" value="${i}"><img src="${w.klein}" width="640" height="853" alt=""${i > 4 ? ' loading="lazy"' : ""}><span>${w.naam}</span></label>`).join("");

  /* Waar de deur, de sleutel en het slot staan: naast het formulier, of op een telefoon erboven. */
  const plaatsen = () => {
    if (!Z) return;
    const s = smal() && !liggend(), laag = innerHeight < 620, koper = v === "koop", slot = v === "s2" || v === "leeftijd" || koper;
    Z.vrij(liggend() ? { x: .27, y: 0, b: .42, h: .96 } : s ? { x: 0, y: laag ? .29 : .255, b: 1, h: laag ? .42 : .46 } : { x: .21, y: -.01, b: .5, h: .96 });
    Z.stand(slot ? "slot" : "voor");
    const sleutel = /^(s1|s3|mail|confirm|linkin|herstel)$/.test(v);
    Z.sleutel(!sleutel ? { zicht: 0 } : s ? { zicht: 1, x: .02, y: laag ? .225 : .165, b: laag ? .54 : .62 } : { zicht: 1, x: .2, y: -.25, b: liggend() ? .36 : .32 });
    Z.slotZicht(slot ? (s ? koper ? { x: 0, y: laag ? .3 : .315, h: laag ? .2 : .235 } : { x: 0, y: laag ? .225 : .245, h: laag ? .31 : .37 } : { x: liggend() ? .28 : .21, y: -.02, h: liggend() ? .8 : .62 }) : null);
    Z.licht(slot ? .55 : v === "jong" ? .35 : 1);
    Z.maat();
  };
  /* Elk goed ingevuld veld zet de deur verder open. */
  const open = () => {
    if (!Z) return;
    Z.voorOpen({ in: 1.02 + .1 * (!!$("#mail").value + !!$("#pass").value), s1: nieuw.naam ? 1.1 : .95, s2: .07, koop: .07, leeftijd: .07, s3: .92, mail: 1.02, verstuurd: .5, confirm: .16, linkin: .16, herstel: .16, kwijt: .12, link: .2, jong: 0 }[v]);
  };
  let keer = 0;
  const kies = async (i, meteen) => {
    const n = ++keer;
    if (i === wie && !meteen) return;
    B.style.setProperty("--licht", W[i].warm);
    if (Z && !meteen) { Z.voorOpen(0); zeg(""); await wacht(520); if (n !== keer) return; }
    wie = i;
    if (Z) { Z.wie(i); Z.steen(W[i].steen); if (!meteen) { Z.voorOpen(0); await wacht(120); if (n !== keer) return; } }
    open(); zeg(W[i].knock);
  };

  const toonScherm = (n, focus = true) => {
    v = n; B.dataset.v = n; schoon();
    $$("#form [data-on]").forEach((e) => { e.hidden = !e.dataset.on.split(" ").includes(n); });
    const maken = /^(s\d|koop)$/.test(n), koper = kassa() && KOOPT[n];
    q = koper ? { ...VIEWS[n], t: "Nog één klik", l: "Daarna sta je bij de kassa.", ga: "Naar de kassa" } : VIEWS[n];
    $("#titel").textContent = q.t; $("#lood").textContent = n === "in" && kassa() ? "Log in, dan ga je meteen door naar de kassa." : q.l || "";
    if (n === "koop") { $("#koopt").replaceChildren(...watKoopt().map((t, i) => Object.assign(document.createElement(i ? "b" : "span"), { textContent: t }))); window.LAS_TEL("formulier", koop() === "a" ? "avond" : "vonken"); }
    $("#ga").textContent = q.ga || ""; $("#knoppen").hidden = !q.ga;
    $("#terug").hash = n === "s3" ? "#slot" : "#registreren";
    $("#stap").innerHTML = q.stap ? `<i class="aan"></i><i class="${q.stap > 1 ? "aan" : ""}"></i><span>Stap ${q.stap} van 2</span>` : "";
    for (const [id, aan] of [["#t-in", n === "in"], ["#t-nieuw", maken]]) aan ? $(id).setAttribute("aria-current", "page") : $(id).removeAttribute("aria-current");
    const p = $("#pass");
    p.autocomplete = n === "in" || n === "confirm" ? "current-password" : "new-password";
    p.type = "password"; $("#toon").textContent = "Toon"; $("#toon").setAttribute("aria-pressed", "false");
    $("#l-pass").textContent = n === "herstel" ? "Nieuw wachtwoord" : "Wachtwoord";
    if (Z) { Z.naam(nieuw.naam); Z.slotOpen(0); }
    $(`#wie [value="${nieuw.deur}"]`).checked = true;
    kies(nieuw.deur, true); if (rustig()) zeg("");
    $("#greep").disabled = n === "jong";
    plaatsen(); open();
    if (focus) { scrollTo(0, 0); $("#titel").focus({ preventScroll: true }); }
  };

  $("#wie").addEventListener("change", (e) => { nieuw.deur = +e.target.value; kies(nieuw.deur); e.target.parentElement.scrollIntoView({ block: "nearest", inline: "center", behavior: stil ? "auto" : "smooth" }); });
  let typt;
  $("#naam").addEventListener("input", (e) => {
    nieuw.naam = e.target.value.trim(); Z?.naam(nieuw.naam); open(); clearTimeout(typt);
    if (nieuw.naam.length > 1) typt = setTimeout(() => { if (v === "s1") zeg(W[wie].named.replace("{n}", nieuw.naam)); }, 700);
  });
  $("#form").addEventListener("input", (e) => { if (VELDEN.includes(e.target.id)) fout(e.target.id, ""); $("#f-form").textContent = ""; if (e.target.id === "mail" || e.target.id === "pass") open(); });
  $("#toon").addEventListener("click", () => {
    const p = $("#pass"), a = p.type === "password";
    p.type = a ? "text" : "password"; $("#toon").textContent = a ? "Verberg" : "Toon";
    $("#toon").setAttribute("aria-pressed", String(a)); $("#toon").setAttribute("aria-label", a ? "Wachtwoord verbergen" : "Wachtwoord tonen");
  });
  /* Op een telefoon na het typen terug omhoog, zodat je je naam op de sleutel ziet staan. */
  $("#naam").addEventListener("blur", () => setTimeout(() => { if (smal() && v === "s1" && nieuw.naam && !bezig && !document.activeElement?.closest(".paneel")) scrollTo({ top: 0, behavior: stil ? "auto" : "smooth" }); }, 280));
  document.addEventListener("focusin", (e) => {
    if (!smal() || !e.target.matches(".paneel input:not([type=radio],[type=checkbox])")) return;
    setTimeout(() => {
      const r = e.target.getBoundingClientRect(), h = visualViewport?.height || innerHeight;
      /* bij het slot blijft het slot boven het toetsenbord in beeld */
      scrollTo({ top: scrollY + (e.target.closest(".cijfers") ? r.bottom - h + 22 : r.top - h * .42), behavior: stil ? "auto" : "smooth" });
    }, 300);
  });

  /* Het cijferslot: typen, pijltjes, slepen en scrollen sturen hetzelfde veld. */
  const RINGEN = ["dag", "maand", "jaar"].map((id) => $(`#${id}`)), GRENS = [[1, 31], [1, 12], [1900, new Date().getFullYear()]];
  const geboren = () => {
    const [dag, maand, jaar] = RINGEN.map((x) => Number(x.value)), d = new Date(jaar, maand - 1, dag);
    return jaar >= 1900 && d.getDate() === dag && d.getMonth() === maand - 1 && d <= new Date() ? { dag, maand, jaar } : null;
  };
  const toonRing = (i) => { const n = Number(RINGEN[i].value), [a, b] = GRENS[i]; Z?.ring(i, n >= a && n <= b ? n : null); };
  const draai = (i, by) => {
    const [a, b] = GRENS[i], x = RINGEN[i], n = Number(x.value);
    let q = n >= a && n <= b ? n + by : i === 2 ? 1990 : 1;
    if (q > b) q = a; if (q < a) q = b;
    x.value = i === 2 ? q : String(q).padStart(2, "0"); toonRing(i); fout("geboren", "");
  };
  const wisDatum = () => RINGEN.forEach((x, i) => { x.value = ""; toonRing(i); });
  RINGEN.forEach((x, i) => {
    x.addEventListener("input", (e) => {
      x.value = x.value.replace(/\D/g, ""); toonRing(i); fout("geboren", "");
      /* Vol, of een cijfer dat niet anders kan (dag 4 t/m 9, maand 2 t/m 9)? Dan door naar de volgende ring. */
      if (e.isTrusted && i < 2 && (x.value.length === 2 || Number(x.value) > (i ? 1 : 3)) && !e.inputType?.startsWith("delete")) RINGEN[i + 1].focus();
      if (e.isTrusted && v === "koop" && i === 2 && geboren() && !$("#mail").value) $("#mail").focus();
    });
    x.addEventListener("focus", () => x.select());
    x.addEventListener("blur", () => { if (i < 2 && Number(x.value)) x.value = x.value.padStart(2, "0"); });
    x.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); draai(i, e.key === "ArrowUp" ? 1 : -1); }
      if (e.key === "Backspace" && !x.value && i) RINGEN[i - 1].focus();
    });
  });

  /* De deur, de sleutel of een ring vastpakken */
  {
    const g = $("#greep"); let s = null;
    const pt = (e) => { const r = doek.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const slot = () => v === "s2" || v === "leeftijd" || v === "koop";
    g.addEventListener("touchstart", (e) => { if (slot() && Z?.raakRing(...pt(e.touches[0])) != null) e.preventDefault(); }, { passive: false });
    g.addEventListener("pointerdown", (e) => {
      if (!Z || bezig) return;
      g.setPointerCapture?.(e.pointerId);
      const p = pt(e);
      s = { x: e.clientX, y: e.clientY, lx: e.clientX, ver: 0, ring: slot() ? Z.raakRing(...p) : null, sleutel: /^(s1|s3|mail|confirm|linkin|herstel)$/.test(v) && p[1] > innerHeight * (smal() ? .24 : .6) };
    });
    g.addEventListener("pointermove", (e) => {
      if (!s) return;
      const dx = e.clientX - s.x; s.ver = Math.max(s.ver, Math.abs(dx));
      if (s.ring != null) while (Math.abs(e.clientY - s.y) > 17) { const d = Math.sign(e.clientY - s.y); draai(s.ring, -d); s.y += 17 * d; }
      else if (s.sleutel) { Z.draaiSleutel((e.clientX - s.lx) * .012, 0); s.lx = e.clientX; }
      else if (!slot()) Z.duw(klem(dx / 210, -.3, 1));
    });
    const los = () => {
      if (!s) return;
      if (s.ring == null && !s.sleutel && s.ver < 6 && !slot()) { Z.duw(.22); setTimeout(() => Z.duw(0), 520); } else Z.duw(0);
      s = null;
    };
    g.addEventListener("pointerup", los); g.addEventListener("pointercancel", los);
    g.addEventListener("wheel", (e) => { const i = slot() && Z ? Z.raakRing(...pt(e)) : null; if (i == null) return; e.preventDefault(); draai(i, Math.sign(e.deltaY)); }, { passive: false });
    g.addEventListener("click", (e) => { if (e.detail === 0 && !slot()) { Z?.duw(.5); setTimeout(() => Z?.duw(0), 900); } });
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") Z?.muis(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); });
  }

  /* Vraagt iets aan de server. Tijdens het wachten zegt de knop wat er gebeurt; fouten komen bij het juiste veld. */
  const vraag = async (wat, data) => {
    const ga = $("#ga"), nu = q;
    bezig = true; ga.disabled = true; ga.setAttribute("aria-busy", "true");
    const t = setTimeout(() => { ga.textContent = nu.bezig; }, 350);
    const r = await api(wat, data);
    clearTimeout(t); bezig = false; ga.disabled = false; ga.removeAttribute("aria-busy"); ga.textContent = nu.ga;
    if (r.ok) return r;
    if (r.error === "young") {
      signedIn(false); opslag("s", "las-adult-confirmed", null); opslag("l", "las-wacht", null);
      Z?.schud(); await wacht(700); wisDatum(); $("#pass").value = ""; toonScherm("jong"); return r;
    }
    if (r.error === "need_pass") { $("#v-pass").hidden = false; $("#lood").textContent = "Je opent de link in een andere browser. Vul daarom nog één keer je wachtwoord in."; $("#pass").focus(); return r; }
    if (r.error === "token") { const n = v === "herstel" ? "kwijt" : v === "linkin" ? "link" : "in"; toonScherm(n); $("#f-form").textContent = `${r.message} ${n === "in" ? "Log in, dan sturen we zo nodig een nieuwe." : "Vraag hieronder een nieuwe aan."}`; return r; }
    if (r.error === "pass") { Z?.voorOpen(.04); zeg(W[wie].wrong); $("#pass").value = ""; }
    if (r.field === "geboren" && !$(".cijfers").hidden) { fout("geboren", r.message); Z?.schud(); RINGEN[0].focus(); return r; }
    if (VELDEN.includes(r.field) && $(`#${r.field}`) && !$(`#${r.field}`).closest("[hidden]")) { fout(r.field, r.message); $(`#${r.field}`).focus(); } else $("#f-form").textContent = r.message;
    return r;
  };

  /* De sleutel gaat in het slot, draait om, de deur zwaait open en je loopt het licht in. */
  const binnen = async (ik, isNieuw) => {
    if (!ik.leeftijd) { $("#pass").value = ""; nieuw.naam = ik.naam; toonScherm("leeftijd"); return; }
    signedIn(true); opslag("l", "las-wacht", null);
    if (!hoofdstuk() && !kassa()) opslag("s", "las-binnen", isNieuw ? "nieuw" : "terug");
    if (stil || !Z || kassa()) { location.href = straks(); return; } /* een koper wacht niet op de deur */
    bezig = true; zeg("");
    nieuw.naam = ik.naam; Z.naam(ik.naam); Z.steen(W[nr(ik.deur)].steen);
    const deur = nr(hoofdstuk()?.wie || ik.deur);
    if (deur !== wie) { Z.voorOpen(0); await wacht(420); wie = deur; Z.wie(deur); B.style.setProperty("--licht", W[deur].warm); }
    $("#form").inert = true; B.classList.add("naar-binnen");
    if (smal()) scrollTo({ top: 0, behavior: "smooth" });
    Z.slotZicht(null); Z.stand("voor"); Z.licht(1);
    setTimeout(() => flits(true, 620), 2500);
    await Promise.race([Z.naarBinnen(true), wacht(9000)]);
    $("#flits").style.opacity = 1;
    location.href = straks();
  };

  const mail = () => $("#mail").value.trim(), mailGoed = () => /^\S+@\S+\.\S+$/.test(mail());
  const GEEN_MAIL = "Vul een geldig e-mailadres in, zoals naam@voorbeeld.nl.";
  const slot = async () => {
    if (!geboren()) { fout("geboren", "Vul een geldige datum in: dag, maand en jaar."); Z?.schud(); (RINGEN.find((x) => !x.value) || RINGEN[0]).focus(); return null; }
    const r = await vraag("age", { geboren: geboren() });
    if (!r.ok) return null;
    bezig = true; Z?.slotOpen(1); await wacht(1150); bezig = false;
    return r;
  };
  const perMail = async (wat, zin) => {
    if (!mailGoed()) { fout("mail", "Vul het e-mailadres van je account in."); eerste(); return; }
    if (!(await vraag(wat, { mail: mail(), koop: koop() })).ok) return;
    toonScherm("verstuurd"); $("#lood").textContent = `Hoort er een account bij ${mail()}, dan krijg je zo een mail. ${zin} Niets gekregen? Kijk ook bij ongewenste mail.`;
  };
  const DOE = {
    in: async () => {
      if (!$("#pass").value) fout("pass", "Vul je wachtwoord in.");
      if (!mailGoed()) fout("mail", GEEN_MAIL);
      if (eerste()) return;
      const r = await vraag("login", { mail: mail(), pass: $("#pass").value, blijf: $("#blijf").checked, koop: koop() });
      if (r.ok) binnen(r.ik, false);
    },
    s1: () => { if (!nieuw.naam) { fout("naam", "Vul een naam in, dan graveren we hem op je sleutel."); eerste(); return; } location.hash = "slot"; },
    s2: async () => { if (await slot()) { slotOpen = true; location.hash = "laatste"; } },
    leeftijd: async () => { const r = await slot(); wisDatum(); if (r) binnen(r.ik, false); },
    s3: async () => {
      if ($("#pass").value.length < 10) fout("pass", "Gebruik minstens 10 tekens. Een korte zin werkt goed.");
      if (!mailGoed()) fout("mail", GEEN_MAIL);
      if (!$("#akkoord").checked) fout("akkoord", "Ga akkoord met de voorwaarden om verder te gaan.");
      if (eerste()) return;
      const data = { naam: nieuw.naam, avond: nieuw.avond, deur: W[nieuw.deur].id };
      const r = await vraag("register", { ...data, mail: mail(), pass: $("#pass").value, geboren: geboren(), akkoord: true, koop: koop() });
      if (!r.ok) return;
      /* Tot de bevestiging onthoudt alleen deze browser hoe de sleutel eruitziet. */
      opslag("l", "las-wacht", JSON.stringify({ ...data, hoofdstuk: hoofdstuk() }));
      $("#pass").value = ""; wisDatum(); slotOpen = false;
      history.replaceState(null, "", location.pathname);
      toonScherm("mail"); zeg("Je sleutel is onderweg.");
      $("#lood").textContent = `We hebben een mail gestuurd naar ${mail()}. Open de link daarin en je bent binnen. Niets gekregen? Kijk ook bij ongewenste mail.`;
    },
    koop: async () => {
      if (!$("#akkoord").checked) fout("akkoord", "Ga akkoord met de voorwaarden om verder te gaan.");
      if (!mailGoed()) fout("mail", GEEN_MAIL);
      if (!geboren()) { fout("geboren", "Vul een geldige datum in: dag, maand en jaar."); Z?.schud(); (RINGEN.find((x) => !x.value) || RINGEN[0]).focus(); return; }
      if (eerste()) return;
      const k = lees("s", "las-kassa"), deur = W.some((w) => w.id === k?.wie) ? k.wie : "sophie";
      const r = await vraag("register", { koper: true, deur: k?.avond ? "romy" : "sophie", mail: mail(), geboren: geboren(), akkoord: true, koop: koop() });
      if (!r.ok) return;
      /* Met wie iemand praat blijft in deze browser. */
      opslag("l", "las-wacht", JSON.stringify({ deur, wie: k?.wie, hoofdstuk: hoofdstuk() }));
      bezig = true; Z?.slotOpen(1); if (Z) await wacht(900); bezig = false; wisDatum();
      history.replaceState(null, "", location.pathname);
      toonScherm("mail"); $("#titel").textContent = "Kijk in je mail";
      $("#lood").textContent = `We hebben een link gestuurd naar ${mail()}. Open hem en je staat bij de kassa. Niets gekregen? Kijk ook bij ongewenste mail.`;
    },
    confirm: async () => { const r = await vraag("confirm", { token, koop: koop(), pass: $("#v-pass").hidden ? "" : $("#pass").value }); if (r.ok) binnen(r.ik, true); },
    linkin: async () => { const r = await vraag("linklogin", { token, koop: koop(), blijf: $("#blijf").checked }); if (r.ok) binnen(r.ik, false); },
    kwijt: () => perMail("forgot", "De link werkt een uur."),
    link: () => perMail("inloglink", "De link werkt een half uur en maar één keer."),
    herstel: async () => { const r = await vraag("reset", { token, koop: koop(), pass: $("#pass").value }); if (r.ok) binnen(r.ik, false); }
  };
  $("#form").addEventListener("submit", (e) => { e.preventDefault(); if (bezig) return; schoon(); DOE[v]?.(); });

  /* Beginscherm. Een code uit een mail halen we meteen uit de adresbalk. */
  const route = (focus = true) => {
    const h = location.hash.slice(1);
    const [, wat, code, wil] = h.match(/^(?:(bevestig|herstel|inloglink)=(\w+)|inloggen)(?:\.(p[0-4]|b\d\d?|a))?$/) || [];
    pakKoop(wil);
    if (wat) {
      token = code; history.replaceState(null, "", location.pathname);
      const klaar = lees("l", "las-wacht");
      if (klaar && wat === "bevestig") {
        nieuw.naam = String(klaar.naam || ""); nieuw.deur = nr(klaar.deur); nieuw.avond = MOODS.some((m) => m.id === klaar.avond) ? klaar.avond : "verras";
        const k = lees("s", "las-kassa"); if (k && !k.wie && klaar.wie) opslag("s", "las-kassa", JSON.stringify({ ...k, wie: klaar.wie }));
        if (klaar.hoofdstuk) opslag("s", "las-hoofdstuk", JSON.stringify(klaar.hoofdstuk));
      }
      toonScherm({ bevestig: "confirm", herstel: "herstel", inloglink: "linkin" }[wat], focus); return;
    }
    let n = { registreren: "s1", slot: "s2", laatste: "s3", kwijt: "kwijt", link: "link" }[h] || "in";
    if (n === "s2" && !nieuw.naam || n === "s3" && !(slotOpen && geboren())) n = "s1";
    if (n === "s1" && kassa()) n = "koop";
    if (n === "s1") $("#naam").value = nieuw.naam;
    toonScherm(n, focus);
  };
  addEventListener("hashchange", () => { if (!bezig && location.hash) route(); });
  $("#eerst-kijken").addEventListener("click", (e) => { e.preventDefault(); opslag("s", "las-kassa", null); if (location.hash === "#registreren") route(); else location.hash = "registreren"; });
  let rk; addEventListener("resize", () => { clearTimeout(rk); rk = setTimeout(plaatsen, 60); });
  /* Met de terugknop komt een oud, half open scherm terug: dan opnieuw beginnen. */
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });

  const slotVragen = location.hash === "#leeftijd";
  route(false);
  start((z) => { Z = z; Z.naam(nieuw.naam); Z.steen(W[nieuw.deur].steen); Z.wie(nieuw.deur); RINGEN.forEach((_, i) => toonRing(i)); plaatsen(); open(); });

  if (!token && (slotVragen || opslag("l", "las-in") === "1")) api("me").then((r) => {
    if (bezig) return;
    if (r.ok && r.ik.leeftijd) location.replace(straks()); else if (r.ok) binnen(r.ik, false); else if (r.error === "login") signedIn(false);
  });
})();
