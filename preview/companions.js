/* Profielpagina: companions.html?profile=<id> */
(() => {
  const { el, portrait, card, favoriteButton, reduceMotion } = window.LAS;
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
  $("talk-title").textContent = `Praat even met ${c.name}`;
  $("others").append(...all.filter((x) => x !== c).map(card));

  /* Voorbeeldgesprek met vooraf geschreven antwoorden. */
  const messages = $("messages");
  const replies = $("replies");
  const say = (text, who) => messages.append(el("p", `msg msg-${who}`, text));
  const start = () => {
    messages.replaceChildren();
    say(c.opening, "them");
    replies.replaceChildren(...c.replies.map(([mine, theirs]) => {
      const b = el("button", "reply", mine);
      b.type = "button";
      b.addEventListener("click", () => answer(mine, theirs));
      return b;
    }));
  };
  const answer = (mine, theirs) => {
    say(mine, "me");
    replies.replaceChildren();
    const dots = el("div", "dots");
    dots.append(el("i"), el("i"), el("i"));
    messages.append(dots);
    setTimeout(() => {
      dots.remove();
      say(theirs, "them");
      const again = el("button", "reply", "Kies een ander antwoord");
      again.type = "button";
      again.addEventListener("click", () => { start(); replies.querySelector("button").focus(); });
      replies.append(again);
      again.focus({ preventScroll: true });
    }, reduceMotion ? 0 : 1400);
  };
  start();
})();
