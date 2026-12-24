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
    3: { title: "Maak je eigen sleutel", go: "Maak mijn sleutel", open: 29 },
    sent: { title: "Kijk in je mail", open: 60 },
    confirm: { title: "Je sleutel ligt klaar", go: "Draai de sleutel om", open: 9 },
    in: { title: "Daar ben je weer", go: "Naar binnen", open: 9 },
    forgot: { title: "Sleutel kwijt?", go: "Stuur me een link", open: 9 },
    forgotten: { title: "Kijk in je mail", open: 9 },
    reset: { title: "Kies een nieuw wachtwoord", go: "Bewaar en kom binnen", open: 9 }
  };
  let view = "in";
  let door = DOORS[0];
  let mood = "verras";
  let token = "";
  let busy = false;
  let turn = 0;

  $("door").querySelector(".c").insertAdjacentHTML("afterend", KNOCKER);
  $("who").insertAdjacentHTML("beforeend", DOORS.map((d) =>
    `<label title="${d.name}"><input type="radio" name="deur" value="${d.id}" aria-label="De deur van ${d.name}"${d === door ? " checked" : ""}><img src="images/companions/${d.id}-klein.webp" width="44" height="44" alt=""></label>`).join(""));
  $("moods").insertAdjacentHTML("beforeend", moodChoices("avond", mood));

  const open = (deg) => { stage.style.setProperty("--a", deg); stage.style.setProperty("--o", Math.min(1, deg / 80).toFixed(2)); };
  const say = (text) => { $("say").textContent = text; };
  const name = () => $("naam").value.trim();
  const mailOk = () => /^\S+@\S+\.\S+$/.test($("mail").value.trim());
  const key = () => {
    drawKey($("key"), name(), mood, door.id);
    $("key").setAttribute("aria-label", `Je sleutel${name() ? ` met de naam ${name()}` : ""}, vorm: ${findMood(mood).name}`);
  };

  /* Elk goed ingevuld veld zet de deur verder open. */
  const settle = () => {
    const done = { 1: [name()], 3: [mailOk(), $("pass").value.length >= 10, $("oud").checked], in: [mailOk(), $("pass").value] }[view] || [];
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

  const FIELDS = ["naam", "mail", "pass", "oud"];
  const error = (id, text) => { $(`e-${id}`).textContent = text; $(id)?.setAttribute("aria-invalid", String(!!text)); };
  const clear = () => { FIELDS.forEach((id) => error(id, "")); $("e-form").textContent = ""; };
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
    signedIn(true);
    try { localStorage.removeItem("las-wacht"); } catch { /* opslag uit */ }
    if (calm) { location.href = "dashboard.html"; return; }
    say("");
    $("naam").value = ik.naam; mood = ik.avond;
    if (withKey) door = findDoor(ik.deur);
    paintDoor();
    drawKey($("mykey"), ik.naam, ik.avond, ik.deur);
    stage.classList.add("opening");
    if (withKey) { scrollTo({ top: 0, behavior: "smooth" }); open(0); turnKey(); await wait(1350); }
    open(92);
    await wait(650);
    stage.classList.add("walk");
    await wait(600);
    $("hi").textContent = withKey ? `Deze sleutel is van jou, ${ik.naam}. ${door.name} doet open.` : `Daar ben je weer, ${ik.naam}. ${door.name} doet open.`;
    $("hello").textContent = door.hello;
    $("inside").hidden = false; $("main").inert = true; $("knock").disabled = true;
    $("hello").focus({ preventScroll: true }); scrollTo(0, 0);
    /* Na het inloggen gaat het vanzelf verder; een nieuwe sleutel mag je eerst rustig bekijken. */
    if (!withKey) { await wait(1700); location.href = "dashboard.html"; }
  };

  const send = async (what, data) => {
    busy = true; $("go").disabled = true;
    const r = await api(what, data);
    busy = false; $("go").disabled = false;
    if (r.ok) return r;
    if (r.error === "need_pass") { $("f-pass").hidden = false; $("lead").textContent = "Je opent de link in een andere browser. Vul daarom nog één keer je wachtwoord in."; $("pass").focus(); return r; }
    if (r.field && FIELDS.includes(r.field) && !$(r.field).closest("[data-on]").hidden) refuse(r.field, r.message);
    else $("e-form").textContent = r.message;
    if (r.error === "pass") { open(4); shake("jam"); say(door.wrong); $("pass").value = ""; }
    if (r.error === "token") { show(view === "reset" ? "forgot" : "in"); $("e-form").textContent = `${r.message} ${view === "forgot" ? "Vraag hieronder een nieuwe aan." : "Log in, dan sturen we zo nodig een nieuwe."}`; }
    return r;
  };

  const ACTIONS = {
    1: () => { if (!name()) return refuse("naam", "Vul een naam in, dan krijgt je sleutel vorm."); show("2"); say(door.named.replace("{n}", name())); },
    2: () => { show("3"); say("Nu alleen nog het slot."); },
    3: async () => {
      if ($("pass").value.length < 10) error("pass", "Gebruik minstens 10 tekens. Een korte zin werkt goed.");
      if (!$("oud").checked) error("oud", "Alleen wie 18 jaar of ouder is, komt binnen.");
      if (!mailOk()) error("mail", "Vul een geldig e-mailadres in, zoals naam@voorbeeld.nl.");
      const bad = document.querySelector("#form [aria-invalid=true]");
      if (bad) return bad.focus();
      const data = { naam: name(), avond: mood, deur: door.id };
      const r = await send("register", { ...data, mail: $("mail").value.trim(), pass: $("pass").value, oud: true, onthoud: $("onthoud").checked });
      if (!r.ok) return;
      /* Tot de bevestiging onthoudt alleen deze browser hoe de sleutel eruitziet. */
      try { localStorage.setItem("las-wacht", JSON.stringify(data)); } catch { /* opslag uit */ }
      $("pass").value = "";
      show("sent"); say("Je sleutel is onderweg.");
      $("lead").textContent = `We hebben een mail gestuurd naar ${$("mail").value.trim()}. Open de link daarin en je bent binnen. Niets gekregen? Kijk ook bij ongewenste mail.`;
    },
    in: async () => {
      if (!$("pass").value) error("pass", "Vul je wachtwoord in.");
      if (!mailOk()) error("mail", "Vul een geldig e-mailadres in, zoals naam@voorbeeld.nl.");
      const bad = document.querySelector("#form [aria-invalid=true]");
      if (bad) return bad.focus();
      const r = await send("login", { mail: $("mail").value.trim(), pass: $("pass").value, blijf: $("blijf").checked });
      if (r.ok) enter(r.ik, false);
    },
    confirm: async () => { const r = await send("confirm", { token, pass: $("f-pass").hidden ? "" : $("pass").value }); if (r.ok) enter(r.ik, true); },
    forgot: async () => {
      if (!mailOk()) return refuse("mail", "Vul het e-mailadres van je account in.");
      const r = await send("forgot", { mail: $("mail").value.trim() });
      if (!r.ok) return;
      show("forgotten");
      $("lead").textContent = `Hoort er een account bij ${$("mail").value.trim()}, dan krijg je zo een mail. De link werkt een uur.`;
    },
    reset: async () => { const r = await send("reset", { token, pass: $("pass").value }); if (r.ok) enter(r.ik, true); }
  };
  $("form").addEventListener("submit", (e) => { e.preventDefault(); if (busy) return; clear(); ACTIONS[view]?.(); });

  /* Beginscherm. Een code uit een mail halen we meteen uit de adresbalk. */
  const route = () => {
    const [, what, code] = location.hash.match(/^#(bevestig|herstel)=(\w+)$/) || [];
    if (what) {
      token = code;
      history.replaceState(null, "", location.pathname);
      try {
        const saved = JSON.parse(localStorage.getItem("las-wacht"));
        if (saved && what === "bevestig") { $("naam").value = String(saved.naam); mood = findMood(saved.avond).id; door = findDoor(saved.deur); }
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
  if (known && !token) api("me").then((r) => { if (r.ok) location.replace("dashboard.html"); else if (r.error === "login") signedIn(false); });
})();
