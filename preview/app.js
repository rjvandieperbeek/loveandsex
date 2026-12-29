/* Gedeeld door alle previewpagina's: leeftijdsmelding, menu, favorieten en kaarten. */
(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  /* Favorieten: alleen lokaal in deze browser, er gaat niets naar een server. */
  const FAV_KEY = "las-favorites";
  const readFavorites = () => {
    /* Een personage dat niet meer bestaat telt niet mee. */
    try { const v = JSON.parse(localStorage.getItem(FAV_KEY)); return Array.isArray(v) ? v.filter((id) => window.COMPANIONS.some((c) => c.id === id)) : []; }
    catch { return []; }
  };
  /* Alle hartjes en de teller in de kop luisteren hiernaar. */
  const favoritesChanged = () => document.dispatchEvent(new Event("las:favorites"));
  const toggleFavorite = (id) => {
    const list = readFavorites();
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    try { localStorage.setItem(FAV_KEY, JSON.stringify(next)); } catch { return; }
    favoritesChanged();
  };
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11-8.5 11Z"/></svg>';
  const favoriteButton = (c) => {
    const b = el("button", "fav");
    b.type = "button";
    b.innerHTML = HEART;
    b.setAttribute("aria-label", `${c.name} als favoriet bewaren`);
    const paint = () => b.setAttribute("aria-pressed", String(readFavorites().includes(c.id)));
    paint();
    document.addEventListener("las:favorites", paint);
    b.addEventListener("click", () => toggleFavorite(c.id));
    return b;
  };

  /* Portret, of zolang dat er niet is een citaat van het personage. */
  const portrait = (c, { sizes, eager = false, natural = false } = {}) => {
    const box = el("div", c.photo ? "portrait" : "portrait portrait-pending");
    if (c.photo) {
      if (natural) box.style.aspectRatio = `${c.photo.width} / ${c.photo.height}`;
      const base = `images/companions/${c.id}`;
      const img = el("img");
      img.alt = c.alt;
      img.width = c.photo.width;
      img.height = c.photo.height;
      img.style.objectPosition = c.photo.position;
      img.loading = eager ? "eager" : "lazy";
      img.sizes = sizes;
      img.srcset = c.photo.srcset.split(", ").map((x) => `images/companions/${x}`).join(", ");
      img.src = `${base}.jpg`;
      box.append(img);
    } else {
      box.append(el("p", "pending-quote", c.short), el("p", "pending-note", "Portret volgt"));
    }
    return box;
  };

  const card = (c) => {
    const article = el("article", "card");
    const media = el("div", "card-media");
    media.append(portrait(c, { sizes: "(max-width: 700px) 46vw, (max-width: 1180px) 30vw, 310px" }), favoriteButton(c));
    const body = el("div", "card-body");
    const h = el("h3", "", c.name);
    h.append(el("span", "age", String(c.age)));
    const link = el("a", "btn btn-line", "Bekijk profiel");
    link.href = `companions.html?profile=${c.id}`;
    link.setAttribute("aria-label", `Bekijk profiel van ${c.name}`);
    const traits = el("ul", "card-traits");
    c.traits.forEach((t) => traits.append(el("li", "", t)));
    body.append(h, el("p", "card-text", c.role + "."), traits, link);
    article.append(media, body);
    return article;
  };

  /* Kiesverhaal uit verhalen.js. ends geeft de knoppen onder een einde, naast "Begin opnieuw". */
  const playStory = (box, id, { gold, line, ends }) => {
    const { scenes } = window.LAS_STORIES[id];
    const show = (key, focus) => {
      const [text, ...choices] = scenes[key];
      const acts = el("div", "acts");
      choices.forEach(([label, next], i) => {
        const b = el("button", i ? line : gold, label);
        b.type = "button";
        b.addEventListener("click", () => show(next, true));
        acts.append(b);
      });
      if (!choices.length) {
        const again = el("button", line, "Begin opnieuw");
        again.type = "button";
        again.addEventListener("click", () => show("a", true));
        acts.append(...ends(), again);
      }
      box.replaceChildren(el("p", "", text), acts);
      if (focus) acts.firstChild.focus({ preventScroll: true });
    };
    show("a");
  };

  /* Ingelogd? Dan toont het menu je eigen vier plekken. De server controleert daar of dat echt zo is. */
  let signedIn = false;
  try { signedIn = localStorage.getItem("las-in") === "1"; } catch { /* opslag uit */ }
  const ICONS = {
    maan: "M19.5 14.2A8 8 0 0 1 9.800 4.500a8 8 0 1 0 9.700 9.700Z", mensen: "M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 19.500c.5-3.600 3-5.500 6.500-5.500s6 1.900 6.500 5.500M16 5a3.300 3.300 0 0 1 0 6.200M18 14.300c2 .7 3.200 2.500 3.500 5.200",
    samen: "M8 5h8l-.6 5a3.400 3.400 0 0 1-6.800 0ZM12 13.500V19M8.500 19h7M4 3l1.500 2M20 3l-1.500 2", profiel: "M12 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.500 20c.6-4 3.400-6 7.500-6s6.900 2 7.500 6",
    huis: "M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4Z", kaarten: "M8 4.500h9.500v13H8ZM5.500 7.500l-2 .600 3.300 12 7.200-2",
  };
  /* Ingelogd overal dezelfde vier. Zonder account een onderbalk op de uitlegpagina's (.top .vak), die hebben geen uitklapmenu. */
  const four = [["Vanavond", "dashboard.html", "maan"], ["Personages", "index.html#companions", "mensen"], ["Samen", "voor-stellen.html", "samen"], ["Profiel", "dashboard.html#profiel", "profiel"]];
  const guest = [["Home", "index.html", "huis"], ["Personages", "index.html#companions", "mensen"], ["Spellen", "spellen.html", "kaarten"], ["Inloggen", "account.html", "profiel"]];
  const file = location.pathname.split("/").pop() || "index.html";
  const home = document.getElementById("home"), bare = document.querySelector(".top .vak nav");
  const current = { "dashboard.html": location.hash === "#profiel" ? "Profiel" : "Vanavond", "companions.html": "Personages", "favorieten.html": "Personages", "voor-stellen.html": signedIn ? "Samen" : "", "spellen.html": "Spellen" }[file];
  const items = (list, icons) => list.map(([t, href, icon]) => {
    const a = document.createElement("a");
    a.href = href;
    if (icons) a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[icon]}"/></svg>`;
    a.append(t);
    if (t === current) a.setAttribute("aria-current", "page");
    return a;
  });
  const top = document.querySelector("#menu nav, nav#menu") || bare;
  if (signedIn || home) {
    document.documentElement.classList.add("las-vier");
    if (!home && top) {
      top.replaceChildren(...items(four), ...top.querySelectorAll('.goud[href^="samen.html"]'));
      document.querySelector(".menu-account")?.remove();
    }
  }
  if (home || bare || (signedIn && top)) {
    const bar = document.createElement("nav");
    bar.className = "onderbalk";
    bar.setAttribute("aria-label", "Menu");
    bar.append(...items(signedIn || home ? four : guest, true));
    document.body.append(bar);
    document.documentElement.classList.add("las-balk");
  }
  /* Telt een gekozen antwoord mee voor de deuren op het dashboard. De server doet dit alleen met toestemming. */
  const countMessage = (id) => {
    if (signedIn) fetch("api/index.php?do=seen", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", "X-LAS": "1" }, body: JSON.stringify({ wie: id }) }).catch(() => {});
  };

  /* Praten doe je in de kamer van het personage. Zonder account speel je daar het eerste hoofdstuk. */
  const talkLink = (id) => `kamer.html#${id}`;

  window.LAS = { signedIn, talkLink, el, portrait, card, favoriteButton, readFavorites, toggleFavorite, playStory, countMessage, reduceMotion, askAge: () => askAge() };

  document.querySelectorAll("[data-year]").forEach((n) => { n.textContent = new Date().getFullYear(); });

  /* Hartje met teller in de kop, op elke pagina */
  const favLink = el("a", "fav-link");
  favLink.href = "favorieten.html";
  favLink.innerHTML = HEART;
  const favCount = el("span");
  favLink.append(favCount);
  if (document.body.classList.contains("favorites-page")) favLink.setAttribute("aria-current", "page");
  const paintCount = () => {
    const n = readFavorites().length;
    favCount.textContent = n || "";
    favLink.classList.toggle("has-favorites", n > 0);
    favLink.setAttribute("aria-label", n ? `Favorieten, ${n} bewaard` : "Favorieten");
  };
  paintCount();
  document.addEventListener("las:favorites", paintCount);
  document.querySelector(".menu-toggle, .burger")?.before(favLink);
  /* Ook bijwerken na een wijziging in een ander tabblad of na de terugknop. */
  addEventListener("storage", (e) => { if (e.key === FAV_KEY || e.key === null) favoritesChanged(); });
  addEventListener("pageshow", (e) => { if (e.persisted) favoritesChanged(); });

  /* Mobiel menu */
  const toggle = document.querySelector(".menu-toggle");
  const header = document.querySelector(".site-header");
  const setMenu = (open) => {
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menu sluiten" : "Menu openen");
  };
  toggle?.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
  header?.querySelectorAll(".menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header?.classList.contains("menu-open")) { setMenu(false); toggle.focus(); }
  });

  /* Leeftijdsmelding: een melding, geen leeftijdsverificatie. Alleen per sessie onthouden.
     Pagina's met data-no-age-gate (privacy, voorwaarden, 18+) zijn ook zonder bevestiging te lezen. */
  let confirmed = false;
  try { confirmed = sessionStorage.getItem("las-adult-confirmed") === "yes"; } catch { /* opslag uit */ }
  /* Klaar als er is bevestigd. kamer.html vraagt dit zelf, omdat alleen een bezoeker zonder account de melding hoeft te zien. */
  const askAge = () => new Promise((klaar) => {
    if (confirmed) { klaar(); return; }
    const gate = el("dialog", "age-gate");
    gate.setAttribute("aria-labelledby", "age-title");
    gate.setAttribute("aria-describedby", "age-text");
    gate.innerHTML = `
      <h2 id="age-title">Ben je 18 jaar of ouder?</h2>
      <p id="age-text">LoveAndSex.nl is alleen voor volwassenen. Je vindt hier flirterige gesprekken en spannende verhalen met verzonnen AI-personages.</p>
      <button type="button" class="btn btn-gold" data-age="yes">Ja, ik ben 18 of ouder</button>
      <button type="button" class="btn-plain" data-age="no">Nee, ik ben jonger dan 18</button>
      <p class="age-links"><a href="voorwaarden.html">Voorwaarden</a><a href="privacy.html">Privacy</a></p>`;
    document.body.append(gate);
    gate.addEventListener("cancel", (e) => e.preventDefault());
    /* Browsers sluiten een dialoog bij herhaald Escape toch; zonder antwoord komt de melding terug. */
    gate.addEventListener("close", () => { if (!confirmed) gate.showModal(); });
    gate.querySelector('[data-age="yes"]').addEventListener("click", () => {
      confirmed = true;
      try { sessionStorage.setItem("las-adult-confirmed", "yes"); } catch { /* opslag uit */ }
      gate.close();
      gate.remove();
      document.dispatchEvent(new Event("las:entered"));
      klaar();
    });
    gate.querySelector('[data-age="no"]').addEventListener("click", () => location.replace("18plus.html"));
    gate.showModal();
  });
  if (!document.body.hasAttribute("data-no-age-gate")) askAge();
})();
