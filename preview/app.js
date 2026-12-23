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
    try { const v = JSON.parse(localStorage.getItem(FAV_KEY)); return Array.isArray(v) ? v : []; }
    catch { return []; }
  };
  const toggleFavorite = (id) => {
    const list = readFavorites();
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    try { localStorage.setItem(FAV_KEY, JSON.stringify(next)); } catch { return false; }
    return next.includes(id);
  };
  const favoriteButton = (c) => {
    const b = el("button", "fav");
    b.type = "button";
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11-8.5 11Z"/></svg>';
    b.setAttribute("aria-label", `${c.name} als favoriet bewaren`);
    b.setAttribute("aria-pressed", String(readFavorites().includes(c.id)));
    b.addEventListener("click", () => b.setAttribute("aria-pressed", String(toggleFavorite(c.id))));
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

  window.LAS = { el, portrait, card, favoriteButton, playStory, reduceMotion };

  document.querySelectorAll("[data-year]").forEach((n) => { n.textContent = new Date().getFullYear(); });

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

  /* Leeftijdsmelding: een melding, geen leeftijdsverificatie. Alleen per sessie onthouden. */
  let confirmed = false;
  try { confirmed = sessionStorage.getItem("las-adult-confirmed") === "yes"; } catch { /* opslag uit */ }
  if (!confirmed) {
    const gate = el("dialog", "age-gate");
    gate.setAttribute("aria-labelledby", "age-title");
    gate.innerHTML = `
      <h2 id="age-title">Alleen voor volwassenen</h2>
      <p>LoveAndSex.nl is bedoeld voor bezoekers van 18 jaar en ouder. Alle companions zijn fictieve AI-personages.</p>
      <button type="button" class="btn btn-gold" data-age="yes">Ik ben 18 jaar of ouder</button>
      <button type="button" class="btn-plain" data-age="no">Ik ben jonger dan 18</button>`;
    document.body.append(gate);
    gate.addEventListener("cancel", (e) => e.preventDefault());
    gate.querySelector('[data-age="yes"]').addEventListener("click", () => {
      try { sessionStorage.setItem("las-adult-confirmed", "yes"); } catch { /* opslag uit */ }
      gate.close();
      gate.remove();
      document.dispatchEvent(new Event("las:entered"));
    });
    gate.querySelector('[data-age="no"]').addEventListener("click", () => location.replace("https://www.google.com/"));
    gate.showModal();
  }
})();
