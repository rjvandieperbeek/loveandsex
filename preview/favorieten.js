/* Favorietenpagina: de bewaarde personages, laatst bewaard eerst. Alles komt uit deze browser. */
(() => {
  const { el, card, readFavorites, toggleFavorite } = window.LAS;
  const $ = (x) => document.getElementById(x);
  const list = $("fav-list");
  const status = $("fav-status");
  let shown = null;

  const link = (cls, text, href) => {
    const a = el("a", cls, text);
    a.href = href;
    return a;
  };

  const empty = () => {
    const box = el("div", "fav-empty");
    const img = el("img");
    img.src = "images/companions/sophie-avatar.webp";
    img.width = img.height = 72;
    img.alt = "Sophie";
    const text = el("div");
    const acts = el("div", "actions");
    acts.append(link("btn btn-gold", "Bekijk alle companions", "index.html#companions"), link("btn btn-line", "Met wie klikt het?", "index.html#test"));
    text.append(
      el("p", "msg msg-them", "Nog niemand? Dan doe ik alsof ik dat niet gezien heb. Kijk rustig rond, ik wacht wel even."),
      el("p", "fav-hint", "Tik op het hartje bij iemand die je leuk vindt. Dan staat diegene hier de volgende keer op je te wachten."),
      acts
    );
    box.append(img, text);
    return box;
  };

  const undo = (c) => {
    const back = el("button", "", "Zet terug");
    back.type = "button";
    back.addEventListener("click", () => {
      toggleFavorite(c.id);
      list.querySelector(".fav")?.focus({ preventScroll: true });
    });
    status.replaceChildren(el("span", "", `${c.name} is uit je favorieten gehaald.`), back);
    back.focus({ preventScroll: true });
  };

  const render = () => {
    const ids = readFavorites().reverse();
    if (shown && ids.join() === shown.join()) return;
    const byId = (id) => window.COMPANIONS.find((c) => c.id === id);
    const gone = shown?.filter((id) => !ids.includes(id)) || [];
    shown = ids;
    $("fav-intro").textContent = ids.length
      ? "Ze staan alleen in deze browser. Tik op een hartje om iemand weg te halen."
      : "Hier vind je iedereen terug die je een hartje geeft.";
    if (ids.length) {
      const grid = el("div", "card-grid");
      grid.append(...ids.map((id) => card(byId(id))));
      const more = el("p", "fav-more");
      more.append(link("btn btn-line", "Bekijk alle companions", "index.html#companions"));
      list.replaceChildren(grid, more);
    } else list.replaceChildren(empty());
    if (gone.length === 1) undo(byId(gone[0]));
    else status.replaceChildren();
  };
  render();
  document.addEventListener("las:favorites", render);
})();
