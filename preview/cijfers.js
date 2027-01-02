/* Hoeveel keer elke stap naar de kassa is gezet (api/tellen.php). Alleen voor wie de login van /preview heeft, zie preview_locked() in api/lib.php. */
(() => {
  const $ = (q, e = document) => e.querySelector(q);
  /* van: met welke eerdere stap we vergelijken. Wie al is ingelogd, slaat de drie stappen voor een nieuw account over; daarom kijkt de kassa naar "gekozen". */
  const STAPPEN = [
    ["prijs", "Zag de prijzen"],
    ["gekozen", "Koos iets", "prijs"],
    ["formulier", "Opende het formulier voor een nieuw account"],
    ["aangevraagd", "Vulde het in en kreeg de mail", "formulier"],
    ["bevestigd", "Opende de link in de mail", "aangevraagd"],
    ["ingelogd", "Logde in met een wachtwoord"],
    ["kassa", "Kwam bij de kassa", "gekozen"],
    ["grens", "Werd tegengehouden door de grens per maand"],
    ["betaalknop", "Tikte op betalen", "kassa"],
    ["betaald", "Betaalde", "betaalknop"]
  ];
  const GENOEG = 20;
  let data, dagen = 30;
  const teken = () => {
    const echt = data.rijen.some((r) => !+r.test), vanaf = new Date(new Date(data.vandaag) - (dagen - 1) * 864e5).toISOString().slice(0, 10);
    $("#soort").textContent = echt ? "Alleen echte verkoop. Wat we telden toen de kassa nog een test was, staat er niet bij." : "Er gaat nog geen echt geld om, dus dit zijn testcijfers. Zodra de echte kassa opengaat, beginnen we opnieuw op nul.";
    document.querySelectorAll("[data-wat]").forEach((vak) => {
      const n = (stap) => data.rijen.filter((r) => r.stap === stap && r.wat === vak.dataset.wat && !+r.test === echt && r.dag >= vanaf).reduce((a, r) => a + Number(r.n), 0);
      const top = Math.max(1, ...STAPPEN.map(([s]) => n(s)));
      let lek = null;
      $(".trap", vak).replaceChildren(...STAPPEN.map(([stap, naam, van]) => {
        const li = document.createElement("li"), k = n(stap), v = van ? n(van) : 0, maak = (t, x) => Object.assign(document.createElement(t), { textContent: x });
        li.append(maak("span", naam), maak("b", k.toLocaleString("nl-NL")));
        if (v) {
          const uit = Math.max(0, v - k), deel = uit / v;
          li.append(maak("small", `Van de ${v} keer "${STAPPEN.find((s) => s[0] === van)[1].toLowerCase()}"`), maak("small", v >= GENOEG ? `${Math.round(deel * 100)}% haakte af` : `${uit} haakten af`));
          if (v >= GENOEG && uit && (!lek || deel > lek.deel)) lek = { deel, naam, van: STAPPEN.find((s) => s[0] === van)[1].toLowerCase() };
        }
        const balk = document.createElement("i"); balk.setAttribute("aria-hidden", "true"); balk.style.setProperty("--b", `${k / top * 100}%`); li.append(balk);
        return li;
      }));
      $(".lek", vak).textContent = lek ? `De meeste mensen haken af tussen "${lek.van}" en "${lek.naam.toLowerCase()}": ${Math.round(lek.deel * 100)}%.` : `Nog te weinig om iets te zeggen. Vanaf ${GENOEG} keer per stap noemen we hier het grootste lek.`;
    });
  };
  document.querySelector(".kies").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    dagen = +b.dataset.dagen; document.querySelectorAll(".kies button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); teken();
  });
  (async () => {
    try { data = await (await fetch("api/index.php?do=cijfers", { method: "POST", headers: { "X-LAS": "1", "Content-Type": "application/json" }, body: "{}" })).json(); } catch { data = { ok: false, message: "Ophalen lukte niet. Ververs de pagina om het nog eens te proberen." }; }
    if (!data.ok) { $("#melding").textContent = data.message; return; }
    $("#melding").hidden = true; $("#cijfers").hidden = false; teken();
  })();
})();
