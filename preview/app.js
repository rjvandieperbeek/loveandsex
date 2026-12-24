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

  /* Ingelogd? Dan wijst het menu naar het dashboard. De server controleert daar of dat echt zo is. */
  let signedIn = false;
  try { signedIn = localStorage.getItem("las-in") === "1"; } catch { /* opslag uit */ }
  if (signedIn) {
    const links = document.querySelectorAll('.menu-account a, .acc a');
    links.forEach((a, i) => { a.textContent = i ? "Dashboard" : "Mijn profiel"; a.href = i ? "dashboard.html" : "dashboard.html#profiel"; });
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
