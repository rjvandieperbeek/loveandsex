/* Dashboard en profiel. Alles komt van de server (api/), alleen de favorieten staan in de browser. */
(() => {
  const { DOORS, door, moodChoices, drawKey, KNOCKER, api, signedIn } = window.LAS_KEY;
  const { el, playStory, readFavorites, reduceMotion } = window.LAS;
  const $ = (id) => document.getElementById(id);
  let ik;
  let room;

  const day = (t) => new Date(t * 1000).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
  const messages = (id) => ik.gesprekken.find((g) => g.id === id)?.berichten || 0;
  const plural = (n) => `${n} ${n === 1 ? "bericht" : "berichten"}`;
  const talkLink = (id) => `kamer.html#${id}`;
  const photoLink = (id) => `companions.html?profile=${id}#fotos`;

  const drawHero = () => {
    room = door(ik.gesprekken[0]?.id || ik.deur);
    const h = new Date().getHours();
    const n = ik.credits;
    $("home").style.setProperty("--tint", room.color);
    $("home").style.setProperty("--x", room.x);
    $("home").style.setProperty("--c", Math.max(0, Math.min(1, Math.sqrt(n / 140))));
    $("face").src = `images/${room.photo}-1086.webp`;
    $("greet").textContent = `${h < 6 ? "Goedenacht" : h < 12 ? "Goedemorgen" : h < 18 ? "Goedemiddag" : "Goedenavond"}, ${ik.naam}`;
    for (const id of ["roomkey", "profkey"]) drawKey($(id), ik.naam, ik.avond, ik.deur);
    $("left").textContent = $("n-left").textContent = n;
    $("leftnote").textContent = n > 0 ? `${n === 1 ? "vonk" : "vonken"} over${ik.gratis === n ? ", gekregen om te proberen" : ik.gratis > 0 ? `, waarvan ${ik.gratis} gratis` : ""}` : `vonken over. ${room.name} houdt je plek warm. Kom terug wanneer je wilt.`;
    $("candle").classList.toggle("out", n < 1);
    $("last").textContent = n > 0 ? room.last : room.empty;
    $("talk").textContent = `Praat met ${room.name}`;
    $("talk").href = talkLink(room.id);
  };

  const drawDoors = () => {
    $("doors-note").textContent = ik.onthoud
      ? "Ze staan allemaal op een kier. Hoe meer je met iemand praat, hoe verder de deur opengaat."
      : "Ze staan allemaal op een kier. Wil je dat ze verder opengaan als je met iemand praat? Zet dat aan bij Mijn profiel.";
    $("doors").innerHTML = DOORS.map((d) => {
      const m = messages(d.id);
      const mine = d.id === ik.deur;
      const a = Math.min(70, (mine ? 58 : 15) + m * 2);
      const note = m ? plural(m) : mine ? "Verwacht je" : "Klop eens aan";
      return `<a class="mini" href="${talkLink(d.id)}" style="--tint:${d.color};--a:${a};--o:1;--x:${d.x}"><span class="frame"><span class="room"><img src="images/${d.photo}-640.webp" width="640" height="853" alt="" loading="lazy"></span><span class="door"><i class="pan a"></i><i class="pan b"></i><i class="pan c"></i>${KNOCKER}<span class="lock"></span></span></span><strong>${d.name}</strong><small>${note}</small></a>`;
    }).join("");
  };

  /* Elke dag een ander verhaal en andere foto's. */
  const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const drawTale = () => {
    const d = DOORS[today % DOORS.length];
    $("story").style.setProperty("--tint", d.color);
    $("s-img").src = `images/${d.tale}-1086.webp`;
    $("s-who").textContent = `Het avondverhaal van ${d.name}`;
    $("s-title").textContent = window.LAS_STORIES[d.id].place;
    playStory($("s-scene"), d.id, { gold: "btn line", line: "btn line", ends: () => {
      const a = el("a", "btn gold", `Praat met ${d.name}`);
      a.href = talkLink(d.id);
      return [a];
    } });
  };

  /* Geheime foto's en raadspelletjes uit galerijen.js blijven op het profiel van het personage. */
  const photoOf = (d) => {
    /* Niet dezelfde foto als groot bovenaan of bij het verhaal. */
    const shown = [room.photo, DOORS[today % DOORS.length].tale];
    const free = window.LAS_GALLERIES[d.id].photos.filter((p) => !p.secret && !p.guess);
    const fresh = free.filter((p) => !shown.includes(`galerij/${d.id}-${p.file}`));
    const list = fresh.length ? fresh : free;
    const p = list[today % list.length];
    return { ...p, src: `images/galerij/${d.id}-${p.file}-640.webp`, d };
  };
  const image = (p) => { const i = el("img"); i.src = p.src; i.width = 640; i.height = 853; i.loading = "lazy"; return i; };
  const drawPhotos = () => {
    const star = DOORS[(today + 3) % DOORS.length];
    const own = [...ik.gesprekken.map((g) => g.id), ...readFavorites().reverse(), ik.deur, ...DOORS.map((d) => d.id)];
    const three = [...new Set(own)].filter((id) => id !== star.id).slice(0, 3).map((id) => photoOf(door(id)));
    const p = photoOf(star);
    const box = el("button", "new shut");
    box.type = "button";
    box.style.background = star.color;
    box.setAttribute("aria-label", `Open de foto van ${star.name}`);
    const img = image(p); img.alt = "";
    const veil = el("span", "veil");
    veil.append(el("i"), el("strong", "", `Vandaag van ${star.name}`), el("small", "", "Draai het slot open"));
    box.append(img, veil);
    box.addEventListener("click", () => {
      if (!box.classList.contains("shut")) { location.href = photoLink(star.id); return; }
      box.classList.remove("shut");
      box.setAttribute("aria-label", `${p.alt}. Bekijk alle foto's van ${star.name}`);
    });
    $("photos").replaceChildren(box, ...three.map((q) => {
      const a = el("a");
      a.href = photoLink(q.d.id);
      const i = image(q); i.alt = q.alt;
      a.append(i, el("span", "cap", `${q.d.name}: ${q.place.toLowerCase()}`));
      return a;
    }));
  };

  const drawProfile = () => {
    const total = ik.gesprekken.reduce((a, g) => a + g.berichten, 0);
    $("p-name").textContent = ik.naam;
    $("n-msg").textContent = total;
    $("n-door").textContent = ik.gesprekken.length;
    $("n-fav").textContent = readFavorites().length;
    $("i-mail").textContent = $("u-hidden").value = ik.mail;
    $("i-since").textContent = day(ik.sinds);
    fillKey();
    $("onthoud").checked = ik.onthoud;
    const top = Math.max(1, ...ik.gesprekken.map((g) => g.berichten));
    $("bars-box").hidden = !total;
    $("bars").replaceChildren(...[...ik.gesprekken].sort((a, b) => b.berichten - a.berichten).map((g) => {
      const li = el("li"); const bar = el("i");
      bar.style.width = `${Math.max(4, g.berichten / top * 100)}%`;
      li.append(el("span", "", door(g.id).name), bar, el("b", "", String(g.berichten)));
      return li;
    }));
    const row = (what, when, n) => { const li = el("li"); const s = el("span", "", what); if (when) s.append(el("small", "", when)); li.append(s, el("b", "", n)); return li; };
    $("log").replaceChildren(...ik.overzicht.map((c) => row(c.wat.replace(/credits/g, "vonken"), day(c.op), `${c.aantal > 0 ? "+" : "−"}${Math.abs(c.aantal)}`)), row("Over", "", String(ik.credits)));
  };
  const draw = () => { drawHero(); drawDoors(); drawPhotos(); drawProfile(); paintBuy(); };

  const page = (prof, focus = true) => {
    $("dash").hidden = prof; $("prof").hidden = !prof;
    $("n-dash").setAttribute("aria-current", prof ? "false" : "page"); $("n-prof").setAttribute("aria-current", prof ? "page" : "false");
    if (focus) { scrollTo(0, 0); $(prof ? "p-name" : "greet").focus({ preventScroll: true }); }
  };
  $("n-dash").addEventListener("click", () => page(false));
  $("n-prof").addEventListener("click", () => page(true));
  $("to-credits").addEventListener("click", () => { page(true); $("credits").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); });

  const leave = () => { signedIn(false); location.replace("account.html"); };
  /* Stuurt iets naar de server en zet het resultaat in de regel eronder. */
  const send = async (what, data, status, done) => {
    status.textContent = "Even geduld...";
    const r = await api(what, data);
    if (r.error === "login" || r.error === "age") { leave(); return r; }
    status.textContent = r.ok ? done : r.message;
    if (r.ik) { ik = r.ik; draw(); }
    return r;
  };

  /* De sleutel aanpassen: elke keuze is meteen te zien, bewaren kan zodra er iets veranderd is. */
  $("moods").insertAdjacentHTML("beforeend", moodChoices("avond"));
  $("stones").insertAdjacentHTML("beforeend", `<div>${DOORS.map((d) =>
    `<label style="--tint:${d.color}"><input type="radio" name="deur" value="${d.id}"><img src="images/companions/${d.id}-klein.webp" width="112" height="112" alt=""><span>${d.name}</span></label>`).join("")}</div>`);
  const picked = () => ({ naam: $("naam").value.trim(), avond: document.querySelector("#moods :checked").value, deur: document.querySelector("#stones :checked").value });
  const paintKey = () => {
    const p = picked();
    drawKey($("profkey"), p.naam, p.avond, p.deur);
    $("prof").style.setProperty("--tint", door(p.deur).color);
    const changed = p.naam !== ik.naam || p.avond !== ik.avond || p.deur !== ik.deur;
    $("keep").disabled = !changed || !p.naam;
    $("undo").hidden = !changed;
  };
  function fillKey() {
    $("naam").value = ik.naam;
    document.querySelector(`#moods [value="${ik.avond}"]`).checked = true;
    document.querySelector(`#stones [value="${ik.deur}"]`).checked = true;
    paintKey();
  }
  $("f-me").addEventListener("input", () => { paintKey(); $("r-me").textContent = ""; });
  $("undo").addEventListener("click", () => { fillKey(); $("naam").focus({ preventScroll: true }); });
  $("f-me").addEventListener("submit", (e) => { e.preventDefault(); send("change", picked(), $("r-me"), "Bewaard. Dit is nu jouw sleutel."); });

  /* Vonken kopen (in de code heten ze credits). De prijslijst is goedgekeurd, maar kopen staat uit: er wordt niets verstuurd, bewaard of betaald.
     Een eigen bedrag volgt dezelfde treden als de pakketten. Dezelfde lijst staat op de homepage (#lidmaatschappen). */
  const PACKS = [
    { name: "De eerste avond", n: 75, price: 4.99 },
    { name: "Het lange weekend", n: 200, price: 9.99, tip: true },
    { name: "De affaire", n: 500, price: 19.99 },
    { name: "Vaste gast", n: 400, price: 14.99, monthly: true },
    { name: "De gouden sleutel", n: 800, price: 29.99, monthly: true, extra: "een nieuw verhaal en een geheime foto" }
  ];
  const CAPS = [15, 30, 60, 0];
  const euro = (n) => `€ ${n % 1 ? n.toFixed(2).replace(".", ",") : n}`;
  const sparksFor = (n) => Math.floor(n * (n >= 20 ? 25 : n >= 10 ? 20 : 15));
  const height = (n) => `${Math.round(10 + Math.min(1, n / 900) * 34)}px`;
  const packRow = (p, i) => `<label><input type="radio" name="pakket" value="${i}"${i ? "" : " checked"}><i class="mini-candle" style="--h:${height(p.n)}"></i><span>${p.tip ? '<em>Onze tip</em>' : ""}<strong>${p.name}</strong><small>${p.monthly ? `Elke maand ${p.n} vonken` : `${p.n} vonken`}${p.extra ? `, ${p.extra}` : ""}</small></span><b>${euro(p.price)}${p.monthly ? "<small>per maand</small>" : ""}</b></label>`;
  const rows = PACKS.map(packRow);
  $("packs").insertAdjacentHTML("beforeend", `<p class="kind">Eén keer</p>${rows.slice(0, 3).join("")}
    <label id="own-row"><input type="radio" name="pakket" value="own"><i class="mini-candle"></i><span><strong>Zelf kiezen</strong><small>Tussen € 5 en € 75</small></span></label>
    <p class="kind">Elke maand</p>${rows.slice(3).join("")}`);
  $("own-row").after($("own"));
  $("cap").insertAdjacentHTML("beforeend", CAPS.map((n) => `<label><input type="radio" name="max" value="${n}"${n === 30 ? " checked" : ""}><span>${n ? euro(n) : "Geen"}</span></label>`).join(""));
  function paintBuy() {
    const choice = document.querySelector("#packs :checked").value;
    const own = choice === "own";
    const amount = Number($("amount").value);
    const { n, price, monthly } = own ? { n: sparksFor(amount), price: amount } : PACKS[choice];
    const cap = Number(document.querySelector("#cap :checked").value);
    $("own").hidden = !own;
    $("own-price").textContent = euro(amount);
    $("amount").setAttribute("aria-valuetext", `${euro(amount)}, ${sparksFor(amount)} vonken`);
    $("amount").style.setProperty("--p", `${(amount - 5) / .7}%`);
    $("own-row").querySelector("i").style.setProperty("--h", height(sparksFor(amount)));
    /* De kaars links groeit mee met de keuze. */
    const then = (ik?.credits || 0) + n;
    $("grow").style.setProperty("--c", Math.min(1, Math.sqrt(then / 1800)));
    $("grow-text").textContent = `Zo hoog brandt je kaars met deze keuze: ${then} vonken.`;
    const over = cap && price > cap;
    const rest = cap - price;
    $("total").classList.toggle("over", !!over);
    $("total").textContent = over
      ? `${euro(price)} is meer dan je maximum van ${euro(cap)} per maand. Dan stopt de aankoop.`
      : `${n} vonken voor ${euro(price)}${monthly ? " per maand" : ""}.${!cap ? "" : rest < PACKS[0].price ? " Daarmee zit je deze maand aan je maximum." : ` Daarna kun je deze maand nog ${euro(rest)} uitgeven.`}`;
  }
  $("buy").addEventListener("input", paintBuy);
  for (const [id, d] of [["less", -1], ["more", 1]]) $(id).addEventListener("click", () => { $("amount").value = +$("amount").value + d; paintBuy(); });

  $("onthoud").addEventListener("change", async (e) => {
    const on = e.target.checked;
    const r = await send("remember", { onthoud: on }, $("r-own"), on ? "Vanaf nu gaan je deuren verder open." : "Uitgezet. De telling is gewist.");
    if (!r.ok) e.target.checked = !on;
  });
  $("download").addEventListener("click", async () => {
    const r = await send("export", {}, $("r-own"), "Je gegevens staan in het gedownloade bestand.");
    if (!r.ok) return;
    const a = el("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(r.gegevens, null, 2)], { type: "application/json" }));
    a.download = "mijn-gegevens.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $("f-pass").addEventListener("submit", async (e) => {
    e.preventDefault();
    const r = await send("password", { pass: $("oud-pass").value, nieuw: $("nieuw-pass").value }, $("r-pass"), "Je wachtwoord is gewijzigd.");
    if (r.ok) e.target.reset();
    $("u-hidden").value = ik.mail;
  });
  $("f-del").addEventListener("submit", async (e) => {
    e.preventDefault();
    const r = await send("delete", { pass: $("del-pass").value }, $("r-del"), "Je account is gewist.");
    if (r.ok) { signedIn(false); setTimeout(() => location.replace("index.html"), 1800); }
  });
  $("out").addEventListener("click", async () => {
    const r = await api("logout");
    /* Zonder antwoord van de server is de sessie misschien nog open; dan niet doen alsof. */
    if (r.ok) leave(); else { $("out").textContent = "Uitloggen lukte niet, probeer opnieuw"; }
  });

  const load = async () => {
    $("wait-acts").hidden = true;
    $("wait-text").textContent = "Even je deur openen...";
    const r = await api("me");
    if (r.error === "login") { leave(); return; }
    if (r.ok && !r.ik.leeftijd) { location.replace("account.html#leeftijd"); return; }
    if (!r.ok) { $("wait-text").textContent = r.message; $("wait-acts").hidden = false; return; }
    ik = r.ik;
    signedIn(true);
    draw(); drawTale(); page(location.hash === "#profiel", false);
    $("wait").hidden = true; $("home").hidden = false;
  };
  $("retry").addEventListener("click", load);
  /* Na uitloggen mag de terugknop geen oud dashboard tonen. */
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
  load();
})();
