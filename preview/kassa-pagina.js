/* Verbindt de kassa met de server. Wat er gekocht wordt staat in sessionStorage (las-kassa: { wie, pakket }, { wie, bedrag } of { wie, avond: true }).
   Met avond koopt iemand een Avond voor drie, en gaat na het betalen terug naar samen.html.
   Met brief: true komt iemand van "Jouw eerste zin" (brief.js) en gaat die na het betalen terug naar de kamer.
   Met wie iemand praat gaat niet naar de server en niet naar Stripe. */
(() => {
  const { api, signedIn } = window.LAS_KEY;
  const { PACKS, euro, scene, sparksFor } = window.LAS_PRICES;
  const root = document.getElementById("kassa");
  const people = window.COMPANIONS;
  const profile = "dashboard.html#vonken";

  const stop = (text) => { document.getElementById("wait-text").textContent = text; document.getElementById("wait-acts").hidden = false; };
  const forget = () => { try { sessionStorage.removeItem("las-kassa"); } catch { /* opslag uit */ } };
  const go = (href) => { forget(); location.href = href; };
  /* De brief mag open: hij is betaald. */
  const unseal = () => { try { const b = JSON.parse(sessionStorage.getItem("las-brief")); if (b) sessionStorage.setItem("las-brief", JSON.stringify({ ...b, betaald: true })); } catch { /* opslag uit */ } };
  let pick = null;
  try { pick = JSON.parse(sessionStorage.getItem("las-kassa")); } catch { /* opslag uit */ }

  /* Het betaalvenster van Stripe, in onze kleuren. Het script komt pas binnen als je echt gaat betalen. */
  const stripePay = (v, cents) => {
    let actions;
    return {
      async mount(el) {
        await new Promise((ok, no) => {
          const s = document.createElement("script");
          s.src = "https://js.stripe.com/endive/stripe.js"; s.onload = ok; s.onerror = no;
          document.head.append(s);
        });
        const checkout = window.Stripe(v.sleutel, { locale: "nl" }).initCheckoutElementsSdk({ clientSecret: v.geheim, elementsOptions: { appearance: {
          theme: "night", labels: "above",
          variables: { colorPrimary: "#efc983", colorBackground: "#2a1712", colorText: "#f8eee2", colorTextSecondary: "#d9c8b8", colorDanger: "#ffb3a4", fontFamily: "system-ui, sans-serif", fontSizeBase: "16px", borderRadius: "14px", accordionItemSpacing: "10px" },
          rules: {
            ".AccordionItem": { backgroundColor: "#2a1712", border: "1px solid rgba(248,226,190,.2)", boxShadow: "none" },
            ".AccordionItem--selected": { backgroundColor: "#38201a", border: "2px solid #efc983", color: "#f8eee2" },
            ".Input": { backgroundColor: "#1d0f0d", border: "1px solid rgba(248,226,190,.35)" }
          }
        } } });
        const loaded = await checkout.loadActions();
        if (loaded.type === "error") throw new Error(loaded.error.message);
        actions = loaded.actions;
        /* Het bedrag op de knop moet gelijk zijn aan wat Stripe gaat rekenen. */
        if (Number(actions.getSession().total.total.minorUnitsAmount) !== cents) throw new Error("bedrag");
        checkout.createPaymentElement({ layout: { type: "accordion", defaultCollapsed: false, radios: "always", spacedAccordionItems: true } }).mount(el);
      },
      async confirm() {
        const r = await actions.confirm({ redirect: "if_required" });
        return r.type === "error" ? { fout: r.error.message } : { ok: true };
      }
    };
  };

  /* Het maximum per maand. Iedereen begint op een grens van ons; pas als iemand zelf kiest, noemen we het "je eigen maximum". */
  const GRENZEN = [15, 30, 60, 100, 0];
  const maxChips = (b, cents, onPick) => {
    const box = document.createElement("div"), ruimte = (m) => !m || m * 100 >= b.uitgegeven + cents;
    box.className = "grens";
    box.innerHTML = `<fieldset><legend>Hoogstens per maand</legend>${GRENZEN.filter(ruimte).map((m) => `<label><input type="radio" name="grens" value="${m}"${m === b.maximum ? " checked" : ""}><span>${m ? euro(m) : "Geen grens"}</span></label>`).join("")}</fieldset><p role="status"></p>`;
    box.addEventListener("change", async (e) => {
      const out = box.querySelector("p"), set = box.querySelector("fieldset");
      set.disabled = true;
      const r = await api("maximum", { maximum: +e.target.value });
      set.disabled = false;
      if (r.ok) onPick(r.ik.betalen, out); else { out.textContent = r.message; box.querySelectorAll("input").forEach((x) => { x.checked = +x.value === b.maximum; }); }
    });
    return box;
  };
  const restLine = (b, cents) => {
    if (!b.maximum) return b.gekozen ? "Je koos zelf voor geen maximum per maand." : "";
    if (!b.gekozen) return `Wij zetten de grens standaard op ${euro(b.maximum)} per maand. Kies hieronder zelf wat bij je past, of laat het zo.`;
    const rest = b.maximum * 100 - b.uitgegeven - cents;
    return rest >= PACKS[0].price * 100 ? `Van je eigen maximum van ${euro(b.maximum)} per maand blijft ${euro(rest / 100)} over.` : `Daarmee zit je deze maand aan je eigen maximum van ${euro(b.maximum)}.`;
  };

  /* Eerlijk vóór het betalen: met wie je nu live kunt praten. Het lijstje komt van de server. */
  const liveLine = (ids) => {
    const names = people.filter((x) => ids.includes(x.id)).map((x) => x.name);
    if (!names.length) return "Live praten met AI staat nog uit. Sophie wordt de eerste.";
    return names.length === people.length ? "" : `Live praten met AI kan nu met ${names.length > 1 ? `${names.slice(0, -1).join(", ")} en ` : ""}${names.at(-1)}. Bij de anderen is de avond vooraf geschreven.`;
  };

  const start = async () => {
    const nr = new URLSearchParams(location.search).get("bestelling");
    let note = "", back = null;
    if (nr) {
      history.replaceState(null, "", location.pathname);
      back = await api("bestelling", { nr });
      if (back.ok && back.stand === "wacht") { stop("Je bank is nog bezig. Zodra de betaling binnen is, staat je aankoop op je account. Je hoeft niets te doen."); return; }
      if (back.ok && back.stand === "onbekend") { stop("We kunnen je betaling nog niet nakijken. Is er betaald, dan komt je aankoop er vanzelf bij."); return; }
      if (back.ok && back.stand !== "betaald") note = "Er is niets afgeschreven. Probeer het gerust opnieuw.";
    }
    const paid = back?.ok && back.stand === "betaald";
    if (paid && back.bestelling.wat === "avond") pick = { wie: "romy", avond: true };
    else if (paid) pick = { ...pick, pakket: back.bestelling.pakket, bedrag: back.bestelling.pakket === null ? back.bestelling.bedrag / 100 : undefined };
    if (!pick && !back?.error) { location.replace(profile); return; }
    const evening = pick?.avond === true;
    const own = !evening && Number.isInteger(pick?.bedrag);
    const r = paid || back?.error ? back : await api("koop", evening ? { avond: true } : own ? { bedrag: pick.bedrag } : { pakket: pick.pakket });
    if (r.error === "login") {
      signedIn(false);
      location.replace(`account.html${window.LAS.signedIn ? "" : "#registreren"}`);
      return;
    }
    if (r.error === "age") { location.replace("account.html#leeftijd"); return; }
    if (r.error === "bezit") { go("samen.html"); return; }
    if (r.error === "maximum") {
      /* Hield onze eigen standaardgrens dit tegen, dan kiest de klant hier zelf. Koos iemand de grens zelf, dan blijft die staan: aanpassen kan in het account. */
      const me = await api("me"), b = me.ik?.betalen;
      if (b && !b.gekozen) {
        const euros = evening ? 7.99 : own ? pick.bedrag : PACKS[pick.pakket].price;
        stop(`${euro(euros)} past niet meer binnen de ${euro(b.maximum)} per maand die wij standaard instellen. Kies zelf hoeveel je hoogstens per maand wilt uitgeven, dan ga je verder.`);
        document.getElementById("wait-acts").before(maxChips({ ...b, maximum: null }, Math.round(euros * 100), () => location.reload()));
        return;
      }
    }
    if (!r.ok) { forget(); stop(r.message); return; }

    const p = evening ? { avond: true, name: "Eén avond met Romy", n: 200, price: 7.99 } : own ? { name: "Jouw eigen bedrag", n: sparksFor(pick.bedrag), price: pick.bedrag } : PACKS[pick.pakket];
    const c = people.find((x) => x.id === pick.wie) || people.find((x) => x.id === r.ik.deur);
    const cents = Math.round(p.price * 100);
    let order = r.nr;
    document.getElementById("wait").hidden = true; root.hidden = false;
    const letter = pick.brief === true, room = evening ? "samen.html" : window.LAS.talkLink(c.id), done = () => { forget(); if (letter) unseal(); };
    if (paid) done();
    window.LAS_KASSA.open(root, {
      ...p, who: { id: c.id, name: c.name }, photo: scene(c.id, own || evening ? 1 : pick.pakket), have: r.ik.credits, paid, note, proef: !!r.voorbeeld, test: !!r.test, live: liveLine(r.ik.ai.wie), rest: restLine(r.ik.betalen, cents),
      pay: paid ? null : r.voorbeeld ? window.LAS_PROEF({ euro, price: p.price, monthly: p.monthly }) : stripePay(r.venster, cents),
      before: async () => {
        if (r.voorbeeld) return { ok: true };
        const a = await api("akkoord", { nr: order, akkoord: true });
        return a.ok ? a : { fout: a.message };
      },
      check: async () => {
        if (r.voorbeeld) { done(); return { ok: true, have: r.ik.credits + (evening ? 0 : p.n) }; }
        for (let i = 0; i < 4; i++) {
          const s = await api("bestelling", { nr: order });
          if (s.ok && s.stand === "betaald") { done(); return { ok: true, have: s.ik.credits }; }
          await new Promise((k) => { setTimeout(k, 1500); });
        }
        return { fout: "Je betaling is nog onderweg. Betaal niet opnieuw: zodra hij binnen is, staat je aankoop op je account." };
      },
      back: () => go(letter || evening ? room : profile), sparks: () => go(profile), talk: () => go(room)
    });
    const b = r.ik.betalen;
    if (!paid && !b.gekozen) {
      root.querySelector(".klein").after(maxChips(b, cents, (nu, out) => { root.querySelector(".klein .rest").textContent = ""; out.textContent = restLine(nu, cents); }));
    }
    if (letter) {
      root.querySelector(".terug").textContent = "Terug naar je brief";
      root.querySelector(".praat").textContent = `Geef ${c.name} je brief`;
    }
  };
  /* Na de terugknop nooit een oude kassa tonen. */
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
  start();
})();
