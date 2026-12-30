/* Profielpagina: companions.html?profile=<id> */
(() => {
  const { el, portrait, card, favoriteButton, playStory, talkLink, signedIn } = window.LAS;
  const all = window.COMPANIONS;
  const id = new URLSearchParams(location.search).get("profile");
  const c = all.find((x) => x.id === id) || all[0];
  const $ = (x) => document.getElementById(x);

  document.title = `${c.name}, ${c.age}: AI-companion bij LoveAndSex.nl`;
  $("profile-media").append(portrait(c, { sizes: "(max-width: 860px) 92vw, 520px", eager: true, natural: true }));
  $("profile-name").append(c.name, el("span", "age", String(c.age)));
  $("profile-role").textContent = c.role;
  $("profile-intro").textContent = c.intro;
  $("profile-fav").replaceWith(favoriteButton(c));
  $("bio-heading").textContent = c.heading;
  $("bio").append(...c.bio.map((p) => el("p", "", p)));
  $("interests").append(...c.interests.map((t) => el("li", "", t)));
  c.character.forEach(([term, text]) => {
    const row = el("div");
    row.append(el("dt", "", term), el("dd", "", text));
    $("character").append(row);
  });
  $("others").append(...all.filter((x) => x !== c).map(card));

  /* Fotogalerij uit galerijen.js. Zonder foto's blijft het hele blok verborgen. */
  const gallery = window.LAS_GALLERIES[c.id];
  if (gallery) {
    /* Geheime foto's komen er pas bij als de bezoeker op de knop klikt of goed raadt. */
    const opened = new Set(gallery.photos.filter((p) => !p.secret && !p.guess));
    let photos = [...opened];
    /* Een foto met `film` beweegt: het filmpje ligt over de foto en verschijnt pas als het echt speelt.
       Wie weinig beweging of databesparing aan heeft staan, ziet gewoon de foto. */
    const films = new Set();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData;
    let still = false;
    const inView = new IntersectionObserver((entries) => entries.forEach((e) => {
      e.target.seen = e.isIntersecting;
      playFilms();
    }), { threshold: 0.35 });
    const playFilms = () => films.forEach((v) => {
      if (!v.isConnected) { if (v.seen !== undefined) { inView.unobserve(v); v.pause(); films.delete(v); } return; }
      const run = !still && v.seen && (!viewer.open || viewer.contains(v));
      if (run) v.play().catch(() => {}); else v.pause();
    });
    const buttons = new Set();
    const markButtons = () => buttons.forEach((b) => {
      b.setAttribute("aria-label", still ? "Laat het filmpje bewegen" : "Zet het filmpje stil");
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${still ? "M8 5.5v13l10.5-6.5z" : "M9 6v12M15 6v12"}"/></svg>`;
    });
    const stopButton = () => {
      const b = el("button", "film-stop");
      b.type = "button";
      b.addEventListener("click", () => { still = !still; markButtons(); playFilms(); });
      buttons.add(b);
      markButtons();
      return b;
    };
    const picture = (p, sizes, big) => {
      const img = photo(p, sizes, !big);
      if (!p.film || calm) return img;
      const box = el("span", "film");
      const v = el("video");
      v.muted = v.loop = v.playsInline = true;
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      v.setAttribute("aria-hidden", "true");
      v.disablePictureInPicture = true;
      v.preload = "none";
      v.src = `images/galerij/${c.id}-${p.file}-${big ? 1086 : 640}.mp4`;
      v.addEventListener("playing", () => v.classList.add("on"), { once: true });
      box.append(img, v);
      films.add(v);
      inView.observe(v);
      return box;
    };
    const photo = (p, sizes, lazy) => {
      const img = el("img");
      const base = `images/galerij/${c.id}-${p.file}`;
      img.alt = p.alt;
      img.width = 1086;
      img.height = 1448;
      if (lazy) img.loading = "lazy";
      img.sizes = sizes;
      img.srcset = `${base}-640.webp 640w, ${base}-1086.webp 1086w`;
      img.src = `${base}-1086.webp`;
      return img;
    };

    const viewer = el("dialog", "viewer");
    viewer.setAttribute("aria-label", `Foto's van ${c.name}`);
    const frame = el("div", "viewer-photo");
    const place = el("p", "viewer-place");
    const say = el("p", "msg msg-them");
    const count = el("p", "viewer-count");
    const control = (cls, label, d, action) => {
      const b = el("button", `viewer-btn ${cls}`);
      b.type = "button";
      b.setAttribute("aria-label", label);
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
      b.addEventListener("click", action);
      return b;
    };
    const viewerStop = calm ? null : stopButton();
    let now = 0;
    const show = (i) => {
      now = (i + photos.length) % photos.length;
      const p = photos[now];
      frame.replaceChildren(picture(p, "(max-width: 860px) 100vw, 720px", true));
      if (p.film && !calm) frame.append(viewerStop);
      playFilms();
      place.textContent = p.place;
      say.textContent = p.say;
      count.textContent = `${now + 1} van ${photos.length}`;
    };
    const talk = el("a", "btn btn-gold", `Begin de avond met ${c.name}`);
    talk.href = talkLink(c.id);
    talk.addEventListener("click", () => viewer.close());
    const nav = el("div", "viewer-nav");
    nav.append(
      control("prev", "Vorige foto", "M15 5l-7 7 7 7", () => show(now - 1)),
      count,
      control("next", "Volgende foto", "M9 5l7 7-7 7", () => show(now + 1))
    );
    const text = el("div", "viewer-text");
    text.setAttribute("aria-live", "polite");
    text.append(place, say);
    const side = el("div", "viewer-side");
    side.append(text, nav, talk);
    viewer.append(frame, side, control("close", "Sluiten", "M6 6l12 12M18 6L6 18", () => viewer.close()));
    viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
    viewer.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(now - 1);
      if (e.key === "ArrowRight") show(now + 1);
    });
    /* Vegen op een telefoon */
    let from = null;
    frame.addEventListener("touchstart", (e) => {
      from = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
    }, { passive: true });
    frame.addEventListener("touchend", (e) => {
      if (!from) return;
      const dx = e.changedTouches[0].clientX - from[0];
      const dy = e.changedTouches[0].clientY - from[1];
      from = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(now + (dx < 0 ? 1 : -1));
    });
    viewer.addEventListener("close", () => { frame.replaceChildren(); playFilms(); });
    document.body.append(viewer);

    $("gallery-title").textContent = gallery.title;
    $("gallery-sub").textContent = gallery.sub || `${c.name} stuurde er steeds een berichtje bij. Open een foto om hem groot te bekijken.`;
    $("gallery").dataset.count = gallery.photos.length;
    const shot = (p) => {
      const open = el("button", "shot");
      open.type = "button";
      open.append(picture(p, "(max-width: 700px) 78vw, (max-width: 1180px) 44vw, 320px"));
      open.setAttribute("aria-label", `Bekijk groot: ${p.alt}`);
      open.addEventListener("click", () => { show(photos.indexOf(p)); viewer.showModal(); });
      return open;
    };
    const secretShot = (p, line) => {
      const box = el("div", "shot-secret");
      const reveal = () => {
        opened.add(p);
        photos = gallery.photos.filter((x) => opened.has(x));
        const open = shot(p);
        open.classList.add("shot-new");
        box.replaceWith(open);
        line.textContent = p.say;
        open.focus({ preventScroll: true });
      };
      const choice = (label, hint) => {
        const b = el("button", p.guess ? "btn btn-line" : "btn btn-gold", label);
        b.type = "button";
        b.addEventListener("click", () => {
          if (!hint) return reveal();
          line.textContent = hint;
          b.setAttribute("aria-disabled", "true");
        });
        return b;
      };
      const icon = p.guess ? "M10 3h4v4h-4zM9 7h6v2c3 1 4 3 4 5v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5c0-2 1-4 4-5z" : "M12 3a5 5 0 0 0-2.6 9.3L8 21h8l-1.4-8.7A5 5 0 0 0 12 3z";
      box.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg>`;
      if (p.guess) {
        const options = el("div", "shot-options");
        options.append(...p.guess.options.map(([label, hint]) => choice(label, hint)));
        box.append(options);
      } else box.append(choice(p.secret));
      return box;
    };
    $("gallery").append(...gallery.photos.map((p) => {
      const li = el("li");
      const line = el("p", "shot-say", p.guess ? p.guess.ask : p.say);
      if (p.guess) line.setAttribute("aria-live", "polite");
      li.append(p.secret || p.guess ? secretShot(p, line) : shot(p), ...(p.film && !calm ? [stopButton()] : []), el("p", "shot-place", p.place), line);
      return li;
    }));
    $("fotos").hidden = false;
    $("to-gallery").textContent = `Bekijk de foto's van ${c.name}`;
    $("to-gallery").hidden = false;
  }

  $("profile-cta").href = talkLink(c.id); $("profile-cta").textContent = `Begin de avond met ${c.name}`;

  /* Avondverhaal */
  $("evening-title").textContent = `Vanavond met ${c.name}`;
  $("evening-place").textContent = window.LAS_STORIES[c.id].place;
  playStory($("scene"), c.id, {
    gold: "btn btn-gold", line: "btn btn-line",
    ends: () => {
      const a = el("a", "btn btn-gold", `Begin de avond met ${c.name}`);
      a.href = talkLink(c.id);
      return [a];
    }
  });
})();
