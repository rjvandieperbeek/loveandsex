/* Proefkassa: doet alsof er wordt betaald, zolang er geen betaalbedrijf is gekoppeld. Er gaat niets naar de server en er komt niets bij.
   Zelfde afspraken als het echte betaalvenster in kassa.js: mount(plek) en confirm(), dat { ok } of { fout } teruggeeft. */
window.LAS_PROEF = ({ euro, price, monthly }) => {
  let box;
  const ways = [
    ["ideal", "iDEAL | Wero", "je eigen bank", `Je gaat naar je bank en komt daarna vanzelf terug.${monthly ? " De volgende maanden gaan via automatische incasso." : ""}`],
    ["kaart", "Creditcard of betaalpas", "Visa, Mastercard", '<div class="pf-velden"><span>Kaartnummer</span><span>MM / JJ</span><span>CVC</span></div>'],
    ["wallet", "Apple Pay of Google Pay", "op je telefoon", "Je bevestigt met je gezicht, vinger of code."]
  ];
  const bank = () => new Promise((done) => {
    const d = document.createElement("div");
    d.className = "pf-bank";
    d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Voorbeeld van je bank");
    d.innerHTML = `<div><h2>Hier zie je straks je eigen bank</h2><p>Dit is een voorbeeld. Er wordt geen ${euro(price)} afgeschreven.</p><button type="button">Doe alsof ik betaal</button><button type="button">Doe alsof ik annuleer</button></div>`;
    const [pay, stop] = d.querySelectorAll("button");
    const end = (r) => { removeEventListener("keydown", key, true); d.remove(); done(r); };
    const key = (e) => {
      if (e.key === "Escape") end(false);
      if (e.key === "Tab") { e.preventDefault(); (document.activeElement === pay ? stop : pay).focus(); }
    };
    pay.onclick = () => end(true); stop.onclick = () => end(false);
    addEventListener("keydown", key, true);
    document.body.append(d); pay.focus();
  });
  return {
    async mount(el) {
      box = el;
      el.innerHTML = `<div class="pf" role="radiogroup" aria-label="Hoe wil je betalen?">${ways.map(([id, name, side, inner], i) =>
        `<div class="pf-weg"><label><input type="radio" name="pf" value="${id}"${i ? "" : " checked"}>${name}<span>${side}</span></label><div class="pf-in">${inner}</div></div>`).join("")}</div>`;
    },
    async confirm() {
      const ok = box.querySelector(":checked").value === "ideal" ? await bank() : await new Promise((r) => { setTimeout(() => r(true), 1500); });
      return ok ? { ok: true } : { fout: "" };
    }
  };
};
