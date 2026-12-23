/* Profielpagina: companions.html?profile=<id> */
(() => {
  const { el, portrait, card, favoriteButton, playStory, reduceMotion } = window.LAS;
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

  /* Voorbeeldgesprek met vooraf geschreven antwoorden: eerst opening en replies, daarna LAS_TALKS uit gesprekken.js. */
  const messages = $("messages");
  const replies = $("replies");
  const more = window.LAS_TALKS[c.id];
  let run = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));
  const down = () => { messages.scrollTop = messages.scrollHeight; };
  const say = (text, who) => { messages.append(el("p", `msg msg-${who}`, text)); down(); };
  const typed = async (text, id) => {
    const dots = el("div", "dots");
    dots.append(el("i"), el("i"), el("i"));
    messages.append(dots);
    down();
    await wait(1300);
    if (id !== run) return;
    dots.remove();
    say(text, "them");
  };
  const step = (pairs, id, next) => replies.replaceChildren(...pairs.map(([mine, theirs], i) => {
    const b = el("button", "reply", mine);
    b.type = "button";
    b.addEventListener("click", async () => {
      replies.replaceChildren();
      say(mine, "me");
      await typed(theirs, id);
      if (id !== run) return;
      await next(i);
      replies.querySelector("button, a")?.focus({ preventScroll: true });
    });
    return b;
  }));
  const beat = async (n, id) => {
    if (n === more.beats.length) return finish();
    await wait(1100);
    if (id !== run) return;
    await typed(more.beats[n].say, id);
    if (id !== run) return;
    step(more.beats[n].a, id, () => beat(n + 1, id));
  };
  const finish = () => {
    const evening = el("a", "reply reply-gold", `Beleef een avond met ${c.name}`);
    evening.href = "#avond";
    const again = el("button", "reply", "Begin opnieuw");
    again.type = "button";
    again.addEventListener("click", () => { start(); replies.querySelector("button").focus({ preventScroll: true }); });
    replies.replaceChildren(evening, again);
  };
  const start = () => {
    const id = ++run;
    messages.replaceChildren();
    say(c.opening, "them");
    step(c.replies, id, (i) => step(more.after[i], id, () => beat(0, id)));
  };
  start();

  /* Avondverhaal */
  $("evening-title").textContent = `Vanavond met ${c.name}`;
  $("evening-place").textContent = window.LAS_STORIES[c.id].place;
  playStory($("scene"), c.id, {
    gold: "btn btn-gold", line: "btn btn-line",
    ends: () => {
      const a = el("a", "btn btn-gold", `Praat met ${c.name}`);
      a.href = "#gesprek";
      return [a];
    }
  });
})();
