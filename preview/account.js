/* Account maken, bevestigen, inloggen en een vergeten wachtwoord. De server (api/) beslist, dit is de deur ervoor. */
(() => {
  const { DOORS, door: findDoor, MOODS, mood: findMood, moodChoices, drawKey, KNOCKER, api, signedIn } = window.LAS_KEY;
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));

  /* De schermen. open is hoe ver de deur minstens openstaat, in graden. */
  const VIEWS = {
    1: { title: "Maak je eigen sleutel", go: "Verder", open: 9 },
    2: { title: "Maak je eigen sleutel", go: "Verder", open: 19 },
    age: { title: "Zet eenmalig je slot", go: "Open het slot", open: 9 },
    young: { title: "Je kunt nog niet naar binnen", open: 0 },
    3: { title: "Maak je eigen sleutel", go: "Maak mijn sleutel", open: 29 },
    sent: { title: "Kijk in je mail", open: 60 },
    confirm: { title: "Je sleutel ligt klaar", go: "Draai de sleutel om", open: 9 },
    in: { title: "Daar ben je weer", go: "Naar binnen", open: 9 },
    forgot: { title: "Sleutel kwijt?", go: "Stuur me een link", open: 9 },
    forgotten: { title: "Kijk in je mail", open: 9 },
    reset: { title: "Kies een nieuw wachtwoord", go: "Bewaar en kom binnen", open: 9 }
  };
  let view = "in";
  /* Kwam je uit een kamer, waar je zonder account het eerste hoofdstuk speelde? Dan staat die deur al klaar en ga je na het inloggen daar verder. */
  const hoofdstuk = () => { try { const h = JSON.parse(sessionStorage.getItem("las-hoofdstuk")); return DOORS.some((d) => d.id === h?.wie) ? h : null; } catch { return null; } };
  const straks = () => { const h = hoofdstuk(); return kassa() ? "kassa.html" : h ? `kamer.html#${h.wie}` : "dashboard.html"; };
  /* Wie bij de prijzen iets koos, gaat na het inloggen door naar de kassa. */
  const kassa = () => { try { return !!sessionStorage.getItem("las-kassa"); } catch { return false; } };
  /* De aankoop als korte code voor in de link van de mail: p1 is een pakket, b20 een eigen bedrag, a een Avond voor drie. */
  const koop = () => { try { const k = JSON.parse(sessionStorage.getItem("las-kassa")); return !k ? "" : k.avond ? "a" : Number.isInteger(k.bedrag) ? `b${k.bedrag}` : `p${k.pakket}`; } catch { return ""; } };
  /* En terug. In het tabblad waar de keuze al staat, blijft die gewoon staan. */
  const pakKoop = (code) => {
    if (!code || kassa()) return;
    const n = Number(code.slice(1));
    try { sessionStorage.setItem("las-kassa", JSON.stringify(code === "a" ? { wie: "romy", avond: true } : code[0] === "b" ? { bedrag: n } : { pakket: n })); } catch { /* opslag uit */ }
  };
  let door = DOORS.find((d) => d.id === hoofdstuk()?.wie) || DOORS[0];
  let mood = "verras";
  let token = "";
  let busy = false;
  let turn = 0;

  $("door").insertAdjacentHTML("afterbegin", KNOCKER);
  $("who").insertAdjacentHTML("beforeend", DOORS.map((d) =>
    `<label title="${d.name}"><input type="radio" name="deur" value="${d.id}" aria-label="De deur van ${d.name}"${d === door ? " checked" : ""}><img src="images/companions/${d.id}-klein.webp" width="44" height="44" alt=""></label>`).join(""));
  $("moods").insertAdjacentHTML("beforeend", moodChoices("avond", mood));

  const open = (deg) => { stage.style.setProperty("--a", deg); stage.style.setProperty("--o", Math.min(1, deg / 80).toFixed(2)); };
  /* Zolang de leeftijd niet klopt of nog gevraagd wordt, wordt er niet geflirt. */
  const quiet = () => view === "young" || view === "age";
  const say = (text) => { $("say").textContent = quiet() ? "" : text; };
  const name = () => $("naam").value.trim();
  const mailOk = () => /^\S+@\S+\.\S+$/.test($("mail").value.trim());
  const key = () => {
    drawKey($("key"), name(), door.id);
    $("key").setAttribute("aria-label", `Je sleutel${name() ? ` met de naam ${name()}` : ""}`);
  };

  /* Elk goed ingevuld veld zet de deur verder open. */
  /* Het cijferslot. Typen of draaien (knoppen, slepen, pijltjes). Het begint leeg. */
  const RINGS = [["dag", 1, 31], ["maand", 1, 12], ["jaar", 1900, new Date().getFullYear()]];
  const born = () => {
    const [dag, maand, jaar] = RINGS.map(([id]) => Number($(id).value));
    const d = new Date(jaar, maand - 1, dag);
    return jaar >= 1900 && d.getDate() === dag && d.getMonth() === maand - 1 && d <= new Date() ? { dag, maand, jaar } : null;
  };
  const showBorn = () => {
    const b = born();
    $("born").textContent = b ? new Date(b.jaar, b.maand - 1, b.dag).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" }) : "";
  };
  const turnRing = ([id, min, max], by) => {
    const now = Number($(id).value);
    let next = now ? now + by : id === "jaar" ? max : min;
    if (next > max) next = id === "jaar" ? max : min;
    if (next < min) next = id === "jaar" ? min : max;
    $(id).value = id === "jaar" ? next : String(next).padStart(2, "0");
    $(id).dispatchEvent(new Event("input", { bubbles: true }));
  };
  RINGS.forEach((ring, i) => {
    const input = $(ring[0]);
    const box = input.parentElement;
    input.addEventListener("beforeinput", (e) => { if (e.data && /\D/.test(e.data)) e.preventDefault(); });
    input.addEventListener("focus", () => input.select());
    input.addEventListener("input", (e) => {
      error("geboren", ""); showBorn();
      /* Vol, of een cijfer dat niet anders kan (dag 4 t/m 9, maand 2 t/m 9)? Dan door naar de volgende ring. */
      if (e.isTrusted && i < 2 && (input.value.length === 2 || Number(input.value) > (i ? 1 : 3)) && !e.inputType?.startsWith("delete")) $(RINGS[i + 1][0]).focus();
    });
    input.addEventListener("blur", () => { if (i < 2 && Number(input.value)) input.value = input.value.padStart(2, "0"); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); turnRing(ring, e.key === "ArrowUp" ? 1 : -1); }
      if (e.key === "Backspace" && !input.value && i) $(RINGS[i - 1][0]).focus();
    });
    let y = null, moved = false, hold;
    const stop = () => { y = null; clearInterval(hold); };
    box.addEventListener("pointerdown", (e) => {
      y = e.clientY; moved = false;
      const by = Number(e.target.dataset.turn);
      if (by) { e.preventDefault(); turnRing(ring, by); const t0 = Date.now(); hold = setInterval(() => { if (Date.now() - t0 > 400) turnRing(ring, by); }, 70); }
    });
    addEventListener("pointermove", (e) => {
      if (y === null || Math.abs(e.clientY - y) < 14) return;
      clearInterval(hold);
      if (!moved) { moved = true; input.blur(); }
      turnRing(ring, e.clientY < y ? 1 : -1); y = e.clientY;
    });
    for (const end of ["pointerup", "pointercancel"]) addEventListener(end, stop);
  });
  /* Vraagt de server of de leeftijd klopt. true = het slot is open. */
  const openLock = async () => {
    if (!born()) { error("geboren", "Vul een geldige datum in: dag, maand en jaar."); (RINGS.map(([id]) => $(id)).find((n) => !n.value) || $("dag")).focus(); return null; }
    const r = await send("age", { geboren: born() });
    if (!r.ok) return null;
    $("dial").classList.add("open");
    await wait(750);
    return r;
  };

  const settle = () => {
    const done = { 1: [name()], 2: [born()], age: [born()], 3: [mailOk(), $("pass").value.length >= 10, $("akkoord").checked], in: [mailOk(), $("pass").value] }[view] || [];
    open(VIEWS[view].open + (view === "in" ? 25 : 10) * done.filter(Boolean).length);
  };

  const paintDoor = () => {
    for (const id of ["photo", "big", "blur"]) $(id).src = `images/${door.photo}-1086.webp`;
    stage.style.setProperty("--tint", door.color);
    stage.style.setProperty("--x", door.x);
    $("plate").textContent = door.name;
    $("knock").setAttribute("aria-label", `Klop aan bij ${door.name}`);
    key();
  };
  const pick = async (id) => {
    const now = ++turn;
    open(0); say("");
    await wait(420);
    if (now !== turn) return;
    door = findDoor(id); paintDoor();
    await wait(340);
    if (now !== turn || busy) return;
    settle(); say(door.knock);
  };
  const shake = (cls) => { stage.classList.remove(cls); void stage.offsetWidth; stage.classList.add(cls); };

  const FIELDS = ["naam", "mail", "pass", "akkoord"];
  function error(id, text) { $(`e-${id}`).textContent = text; $(id)?.setAttribute("aria-invalid", String(!!text)); }
  const clear = () => { [...FIELDS, "geboren"].forEach((id) => error(id, "")); $("e-form").textContent = ""; };
  const refuse = (id, text) => { error(id, text); $(id).focus(); };

  const show = (next, focus = true) => {
    view = next;
    clear();
    document.querySelectorAll("[data-on]").forEach((n) => { n.hidden = !n.dataset.on.split(" ").includes(view); });
    const v = VIEWS[view];
    const making = "123".includes(view);
    $("tab-new").setAttribute("aria-pressed", String(making));
    $("tab-in").setAttribute("aria-pressed", String(view === "in"));
    $("title").textContent = v.title;
    $("lead").textContent = "";
    $("go").textContent = v.go || "";
    if (making) $("step").textContent = `Stap ${view} van 3`;
    $("l-pass").textContent = view === "reset" ? "Nieuw wachtwoord" : "Wachtwoord";
    $("pass").autocomplete = view === "in" || view === "confirm" ? "current-password" : "new-password";
    settle();
    $("dial").classList.remove("open");
    if (view === "age") $("lead").textContent = "Nieuw: we vragen iedereen een keer naar de geboortedatum. Liever niet? Mail dan info@loveandsex.nl, dan wissen we je account.";
    $("knock").disabled = quiet();
    if (quiet()) say("");
    if (view === "young") {
      for (const [id] of RINGS) $(id).value = "";
      $("lead").textContent = "LoveAndSex.nl is alleen voor mensen van 18 jaar en ouder. We bewaren je geboortedatum niet. Heb je je vergist? Probeer het morgen opnieuw of mail info@loveandsex.nl.";
    }
    if (focus) $("title").focus({ preventScroll: true });
  };
  const start = (next) => { $("pass").value = ""; show(next); say(door.knock); };

  $("who").addEventListener("change", (e) => pick(e.target.value));
  $("moods").addEventListener("change", (e) => { mood = e.target.value; key(); say(findMood(mood).say); });
  $("knock").addEventListener("click", async () => { shake("tap"); await wait(480); if (!busy) say(door.knock); });
  $("form").addEventListener("input", (e) => {
    if (e.target.id === "naam") key();
    if (FIELDS.includes(e.target.id)) error(e.target.id, "");
    if (e.target.type !== "radio") settle();
  });
  $("tab-new").addEventListener("click", () => start("1"));
  $("tab-in").addEventListener("click", () => start("in"));
  $("to-in").addEventListener("click", () => start("in"));
  $("forgot").addEventListener("click", () => show("forgot"));
  $("prev").addEventListener("click", () => show({ 2: "1", 3: "2", forgot: "in" }[view]));
  $("eye").addEventListener("click", () => {
    const on = $("pass").type === "password";
    $("pass").type = on ? "text" : "password";
    $("eye").textContent = on ? "Verberg" : "Toon";
    $("eye").setAttribute("aria-pressed", String(on));
  });

  /* De sleutel vliegt naar het slot en draait om. */
  const turnKey = () => {
    const k = $("key").getBoundingClientRect();
    const l = document.querySelector(".room").getBoundingClientRect(); /* plek van het slot als de deur dicht is */
    const x = l.left + l.width * .067 - k.left - k.width / 2;
    const y = l.top + l.height * .588 - k.top - k.height / 2;
    const at = (s, flip = 1) => `translate(${x}px,${y}px) scale(${s}) scaleY(${flip})`;
    $("key").animate([
      { transform: "none", easing: "cubic-bezier(.5,0,.2,1)" },
      { transform: at(.36), offset: .55 }, { transform: at(.3), offset: .66 },
      { transform: at(.3, -.4), offset: .88, opacity: 1 }, { transform: at(.28, -1), opacity: 0 }
    ], { duration: 1500, fill: "forwards" });
  };
  const enter = async (ik, withKey) => {
    if (!ik.leeftijd) { $("pass").value = ""; $("naam").value = ik.naam; show("age"); return; }
    signedIn(true);
    try { localStorage.removeItem("las-wacht"); } catch { /* opslag uit */ }
    if (calm) { location.href = straks(); return; }
    say("");
    $("naam").value = ik.naam; mood = ik.avond;
    if (withKey || hoofdstuk()) door = findDoor(hoofdstuk()?.wie || ik.deur);
    paintDoor();
    drawKey($("mykey"), ik.naam, ik.deur);
    stage.classList.add("opening");
    if (withKey) { scrollTo({ top: 0, behavior: "smooth" }); open(0); turnKey(); await wait(1350); }
    open(92);
    await wait(650);
    stage.classList.add("walk");
    await wait(600);
    $("hi").textContent = withKey ? `Deze sleutel is van jou, ${ik.naam}. ${door.name} doet open.` : `Daar ben je weer, ${ik.naam}. ${door.name} doet open.`;
    $("hello").textContent = door.hello;
    $("verder").href = straks(); if (kassa()) $("verder").textContent = "Ga naar de kassa"; else if (hoofdstuk()) $("verder").textContent = `Ga verder met ${door.name}`;
    $("inside").hidden = false; $("main").inert = true; $("knock").disabled = true;
    $("hello").focus({ preventScroll: true }); scrollTo(0, 0);
    /* Na het inloggen gaat het vanzelf verder; een nieuwe sleutel mag je eerst rustig bekijken. */
    if (!withKey) { await wait(1700); location.href = straks(); }
  };

  const send = async (what, data) => {
    busy = true; $("go").disabled = true;
    const r = await api(what, data);
    busy = false; $("go").disabled = false;
    if (r.ok) return r;
    if (r.error === "young") { signedIn(false); try { sessionStorage.removeItem("las-adult-confirmed"); localStorage.removeItem("las-wacht"); } catch { /* opslag uit */ } $("pass").value = ""; show("young"); return r; }
    if (r.error === "need_pass") { $("f-pass").hidden = false; $("lead").textContent = "Je opent de link in een andere browser. Vul daarom nog één keer je wachtwoord in."; $("pass").focus(); return r; }
    if (r.field === "geboren" && !$("dial").hidden) { error("geboren", r.message); return r; }
    if (r.field && FIELDS.includes(r.field) && !$(r.field).closest("[data-on]").hidden) refuse(r.field, r.message);
    else $("e-form").textContent = r.message;
    if (r.error === "pass") { open(4); shake("jam"); say(door.wrong); $("pass").value = ""; }
    if (r.error === "token") { show(view === "reset" ? "forgot" : "in"); $("e-form").textContent = `${r.message} ${view === "forgot" ? "Vraag hieronder een nieuwe aan." : "Log in, dan sturen we zo nodig een nieuwe."}`; }
    return r;
  };

  const ACTIONS = {
    1: () => { if (!name()) return refuse("naam", "Vul een naam in, dan zetten we hem op je sleutel."); show("2"); say(door.named.replace("{n}", name())); },
    2: async () => { if (await openLock()) { show("3"); say("Het slot is open. Nu alleen nog je gegevens."); } },
    age: async () => { const r = await openLock(); if (r) enter(r.ik, false); },
    3: async () => {
      if ($("pass").value.length < 10) error("pass", "Gebruik minstens 10 tekens. Een korte zin werkt goed.");
      if (!$("akkoord").checked) error("akkoord", "Ga akkoord met de voorwaarden om verder te gaan.");
      if (!mailOk()) error("mail", "Vul een geldig e-mailadres in, zoals naam@voorbeeld.nl.");
      const bad = document.querySelector("#form [aria-invalid=true]");
      if (bad) return bad.focus();
      const data = { naam: name(), avond: mood, deur: door.id };
      const r = await send("register", { ...data, mail: $("mail").value.trim(), pass: $("pass").value, geboren: born(), akkoord: true, onthoud: $("onthoud").checked, koop: koop() });
      if (!r.ok) return;
      /* Tot de bevestiging onthoudt alleen deze browser hoe de sleutel eruitziet. */
      try { localStorage.setItem("las-wacht", JSON.stringify({ ...data, hoofdstuk: hoofdstuk() })); } catch { /* opslag uit */ }
      $("pass").value = "";
      for (const [id] of RINGS) $(id).value = "";
      showBorn();
      show("sent"); say("Je sleutel is onderweg.");
      $("lead").textContent = `We hebben een mail gestuurd naar ${$("mail").value.trim()}. Open de link daarin en je bent binnen. Niets gekregen? Kijk ook bij ongewenste mail.`;
    },
    in: async () => {
      if (!$("pass").value) error("pass", "Vul je wachtwoord in.");
      if (!mailOk()) error("mail", "Vul een geldig e-mailadres in, zoals naam@voorbeeld.nl.");
      const bad = document.querySelector("#form [aria-invalid=true]");
      if (bad) return bad.focus();
      const r = await send("login", { mail: $("mail").value.trim(), pass: $("pass").value, blijf: $("blijf").checked, koop: koop() });
      if (r.ok) enter(r.ik, false);
    },
    confirm: async () => { const r = await send("confirm", { token, pass: $("f-pass").hidden ? "" : $("pass").value }); if (r.ok) enter(r.ik, true); },
    forgot: async () => {
      if (!mailOk()) return refuse("mail", "Vul het e-mailadres van je account in.");
      const r = await send("forgot", { mail: $("mail").value.trim(), koop: koop() });
      if (!r.ok) return;
      show("forgotten");
      $("lead").textContent = `Hoort er een account bij ${$("mail").value.trim()}, dan krijg je zo een mail. De link werkt een uur.`;
    },
    reset: async () => { const r = await send("reset", { token, pass: $("pass").value }); if (r.ok) enter(r.ik, true); }
  };
  $("form").addEventListener("submit", (e) => { e.preventDefault(); if (busy) return; clear(); ACTIONS[view]?.(); });

  /* Beginscherm. Een code uit een mail halen we meteen uit de adresbalk. */
  const route = () => {
    const [, what, code, wil] = location.hash.match(/^#(?:(bevestig|herstel)=(\w+)|inloggen)(?:\.(p[0-4]|b\d\d?|a))?$/) || [];
    pakKoop(wil);
    if (what) {
      token = code;
      history.replaceState(null, "", location.pathname);
      try {
        const saved = JSON.parse(localStorage.getItem("las-wacht"));
        if (saved && what === "bevestig") { $("naam").value = String(saved.naam); mood = findMood(saved.avond).id; door = findDoor(saved.deur); if (saved.hoofdstuk) sessionStorage.setItem("las-hoofdstuk", JSON.stringify(saved.hoofdstuk)); }
      } catch { /* opslag uit */ }
      paintDoor();
      show(what === "bevestig" ? "confirm" : "reset", false);
    } else show(location.hash === "#registreren" ? "1" : "in", false);
    say(door.knock);
  };
  addEventListener("hashchange", () => { if (location.hash) route(); });
  paintDoor();
  route();

  let known = false;
  try { known = localStorage.getItem("las-in") === "1"; } catch { /* opslag uit */ }
  if (known && !token) api("me").then((r) => { if (r.ok && r.ik.leeftijd) location.replace(straks()); else if (r.ok) enter(r.ik, false); else if (r.error === "login") signedIn(false); });
})();
