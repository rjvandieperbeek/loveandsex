/* Kaarten beheren voor Avond voor drie. Alleen voor wie de login van /preview heeft; de server controleert dat (api/kaartenbeheer.php).
   Het voorbeeld is het echte spelscherm (samen.html#voorbeeld) in een kader, dus wat hier past, past ook in het spel. */
(() => {
  const $ = (id) => document.getElementById(id);
  const RONDES = {
    plagen: ["Plagen", "Ronde 1, gratis te spelen. Een kleine geheime opdracht. Ze worden vanzelf verdeeld over de twee telefoons."],
    waarheid: ["Waarheid", "Ronde 2. De partner leest de vraag hardop voor."],
    doen: ["Doen", "Ronde 2. Allebei zien ze een eigen tekst: wie de opdracht doet, en de ander."],
    rand: ["Op het randje", "Ronde 3. Ieder krijgt een helft van de kaart. Daarna brandt de kaars twee minuten."],
    plekken: ["Standjes", "Ronde 4. Eén plek, ieder een helft, en een rustige uitleg achter de knop ‘Hoe dan?’."]
  };
  const NAMEN = { n: "Noor", d: "Daan" };
  let kaarten = [], velden = {}, tekeningen = [], ronde = "plagen", bezig = null, kant = 0, gevonden = [], gekozen = 0, klaar = false;

  const el = (tag, klas, tekst) => { const e = document.createElement(tag); if (klas) e.className = klas; if (tekst !== undefined) e.textContent = tekst; return e; };
  const knop = (tekst, doe, klas = "link") => { const b = el("button", klas, tekst); b.type = "button"; b.addEventListener("click", doe); return b; };
  const teken = (id) => { const s = el("span"); s.innerHTML = `<svg viewBox="0 0 200 112" aria-hidden="true">${window.LAS_PLEK[id] || window.LAS_PLEK.kaars}</svg>`; return s.firstChild; };
  const leesbaar = (t) => t.replaceAll("{ander}", "[naam]");
  /* Overal waar de schrijver [naam] zet, komt in het spel de naam van de partner. */
  const schoon = (t) => t.replace(/[[({]\s*(?:naam|partner|ander)\s*[\])}]/gi, "{ander}").replace(/\s+/g, " ").trim();
  const samen = (r, i) => (r === "rand" && i === 2) || (r === "plekken" && [0, 3, 4].includes(i));
  const fout = (r, v) => {
    for (const [i, [label, max]] of velden[r].entries()) {
      const t = v[i] || "", n = [...t].length;
      if (!t) return `${label} is nog leeg.`;
      if (n > max) return `${label} is te lang: ${n} tekens, er passen er ${max}.`;
      if (samen(r, i) && t.includes("{ander}")) return `${label} staat op allebei de telefoons. Daar kan geen naam in.`;
      if (/[<>{}]/.test(t.replaceAll("{ander}", ""))) return `${label} mag geen < > { of } bevatten.`;
    }
    return "";
  };
  const zelfde = (r, v) => kaarten.some((k) => k.ronde === r && k.code !== bezig?.code && k.velden[r === "plekken" ? 1 : 0].toLowerCase() === v[r === "plekken" ? 1 : 0].toLowerCase());

  const api = async (data) => {
    try { return await (await fetch("api/index.php?do=kaarten", { method: "POST", headers: { "X-LAS": "1", "Content-Type": "application/json" }, body: JSON.stringify(data) })).json(); }
    catch { return { ok: false, message: "Er is even geen verbinding. Probeer het zo nog eens." }; }
  };
  const neem = (r) => { kaarten = r.kaarten; velden = r.velden; tekeningen = r.tekeningen; };

  /* ---------- Voorbeeld ---------- */
  const toon = () => {
    const laat = $("scherm").contentWindow?.LAS_VOORBEELD;
    const v = $("veel").hidden ? leesVelden() : gevonden[gekozen]?.velden || [];
    const tk = $("veel").hidden ? gekozenTeken() : gevonden[gekozen]?.teken;
    const kanten = { plagen: [], waarheid: [], doen: ["Wie het doet", "De ander"], rand: ["Eerste helft", "Andere helft"], plekken: ["Eerste helft", "Andere helft", "Uitleg"] }[ronde];
    if (kant >= kanten.length) kant = 0;
    $("kiezer").replaceChildren(...kanten.map((t, i) => { const b = knop(t, () => { kant = i; toon(); $("kiezer").children[i].focus(); }, ""); b.setAttribute("aria-pressed", i === kant); return b; }));
    if (!klaar || !laat) return;
    const t = (i) => (v[i] || "…").replaceAll("{ander}", kant === 1 ? NAMEN.n : NAMEN.d);
    const ik = kant === 1 ? "d" : "n", basis = { ik, namen: NAMEN, pauze: false, klaar: false };
    laat({
      plagen: { ...basis, st: "plagen", tekst: t(0), geruild: 0 },
      waarheid: { ...basis, st: "tod", soort: "waarheid", beurt: "d", tekst: t(0) },
      doen: { ...basis, st: "tod", soort: "doen", beurt: "n", tekst: t(kant) },
      rand: { ...basis, st: "rand", tekst: t(kant), regel: t(2) },
      plekken: { ...basis, st: "half", teken: tk, naam: t(0), tekst: t(kant === 1 ? 2 : 1), regel: t(3), hoe: t(4) }
    }[ronde], ronde === "plekken" && kant === 2);
  };
  addEventListener("message", (e) => { if (e.origin === location.origin && e.data === "las-voorbeeld") { klaar = true; if (kaarten.length) toon(); } });

  /* ---------- Eén kaart ---------- */
  const leesVelden = () => [...$("een").querySelectorAll("textarea")].map((t) => schoon(t.value));
  const gekozenTeken = () => $("een").querySelector("[name=teken]:checked")?.value || "";
  const tel = (i) => {
    const max = velden[ronde][i][1], n = [...leesVelden()[i]].length, o = $(`t${i}`);
    o.textContent = `${n} van ${max}`; o.classList.toggle("teveel", n > max);
  };
  const vul = (k) => {
    bezig = k || null;
    $("maak-kop").textContent = k ? "Kaart aanpassen" : "Nieuwe kaart";
    const f = $("een"); f.replaceChildren();
    velden[ronde].forEach(([label, max], i) => {
      const p = el("div", "f"), l = el("label", "", label), o = el("output"), t = el("textarea");
      t.id = `v${i}`; t.rows = max > 200 ? 5 : max > 75 ? 3 : 1; l.htmlFor = t.id; o.id = `t${i}`; l.append(o);
      t.value = k ? leesbaar(k.velden[i]) : "";
      t.addEventListener("input", () => { tel(i); $("een-fout").textContent = ""; toon(); });
      t.addEventListener("focus", () => { const naar = ronde === "plekken" ? [kant, 0, 1, kant === 2 ? 0 : kant, 2][i] : i < 2 ? i : kant; if (naar !== kant) { kant = naar; toon(); } });
      p.append(l, t);
      if (!samen(ronde, i)) p.append(knop("Zet hier de naam van de partner", () => { t.setRangeText("[naam]", t.selectionStart, t.selectionEnd, "end"); t.focus(); t.dispatchEvent(new Event("input")); }));
      f.append(p);
    });
    if (ronde === "plekken") {
      const s = el("fieldset", "tekens"), d = el("div"); s.append(el("legend", "", "Tekening"), d);
      tekeningen.forEach((id) => { const l = el("label"), r = el("input"); r.type = "radio"; r.name = "teken"; r.value = id; r.setAttribute("aria-label", id === "haard" ? "Haard met kleed" : id === "kussen" ? "Kussens met lampje" : id); r.checked = id === (k?.teken || "kaars"); l.append(r, teken(id)); d.append(l); });
      d.addEventListener("change", toon); f.append(s);
    }
    const m = el("p", "melding"); m.id = "een-fout"; m.setAttribute("role", "alert");
    const n = el("div", "naast"), b = el("button", "btn gold", k ? "Bewaar de wijziging" : "Bewaar deze kaart"); n.append(b);
    if (k) n.append(knop("Toch niet", () => { vul(); toon(); }));
    f.append(m, n);
    velden[ronde].forEach((_, i) => tel(i));
  };
  const opnieuw = (tekst) => { $("gelukt").textContent = tekst; teken_lijst(); };
  $("een").addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = leesVelden(), f = fout(ronde, v) || (zelfde(ronde, v) ? "Deze kaart is er al." : ""), b = e.submitter || $("een").querySelector(".btn");
    $("gelukt").textContent = "";
    if (f) { $("een-fout").textContent = f; return; }
    b.disabled = true;
    const was = bezig, r = await api(was ? { wat: "wijzig", code: was.code, velden: v, teken: gekozenTeken() } : { wat: "nieuw", ronde, kaarten: [{ velden: v, teken: gekozenTeken() }] });
    b.disabled = false;
    if (!r.ok) { $("een-fout").textContent = r.message; return; }
    neem(r); vul(); toon(); opnieuw(was ? "De wijziging staat in het spel." : "Bewaard. De kaart doet mee vanaf de volgende avond.");
  });

  /* ---------- Veel kaarten plakken ---------- */
  const raadTeken = (n) => { const t = n.toLowerCase(); return Object.entries({ stoel: /stoel|kruk/, bank: /bank|sofa/, spiegel: /spiegel/, trap: /trap|tree/, tafel: /tafel|aanrecht|keuken|bureau/, douche: /douche|bad/, raam: /raam|balkon/, haard: /haard|kleed|vloer/, kussen: /kussen|lamp/, bed: /bed/ }).find(([, w]) => w.test(t))?.[0] || "kaars"; };
  const ontleed = (tekst) => {
    const n = velden[ronde].length;
    const regel = (t) => schoon(t.replace(/^\s*(?:[-*•–]|\d{1,3}\s*[.):])\s*/, "").replace(/^\s*(?:kaart|naam|plek|helft\s*\d|(?:eerste|andere|tweede|ene)\s+helft|romy|uitleg|vraag|opdracht|de ander|wie het doet)\s*:\s*/i, ""));
    const blokken = tekst.replace(/\r/g, "").split(/\n\s*\n+/).map((b) => b.split("\n").map(regel).filter(Boolean)).filter((b) => b.length);
    const alles = blokken.flat();
    /* Eén regel per kaart, of alles achter elkaar zonder witregels: dan tellen we de regels af. */
    const los = n === 1 || blokken.length === 1 || blokken.every((b) => b.length === 1);
    const groepen = los ? Array.from({ length: Math.ceil(alles.length / n) }, (_, i) => alles.slice(i * n, i * n + n)) : blokken;
    const eerder = new Set();
    return groepen.map((v) => {
      const sleutel = (v[ronde === "plekken" ? 1 : 0] || "").toLowerCase();
      const f = v.length !== n ? `Hier staan ${v.length} ${v.length === 1 ? "regel" : "regels"}. Een kaart heeft er ${n}.` : fout(ronde, v) || (zelfde(ronde, v) || eerder.has(sleutel) ? "Deze kaart is er al." : "");
      eerder.add(sleutel);
      return { velden: v, fout: f, teken: ronde === "plekken" ? raadTeken(v[0]) : "" };
    });
  };
  const teken_gevonden = () => {
    gevonden = ontleed($("plak").value); if (gekozen >= gevonden.length) gekozen = 0;
    $("gevonden").replaceChildren(...gevonden.map((g, i) => {
      const li = el("li"), b = knop(leesbaar(g.velden.join(" / ")), () => { gekozen = i; [...$("gevonden").querySelectorAll("button")].forEach((x, j) => x.setAttribute("aria-pressed", j === i)); toon(); }, "");
      b.setAttribute("aria-pressed", i === gekozen); if (g.fout) b.append(el("b", "", g.fout)); li.append(b); return li;
    }));
    const goed = gevonden.filter((g) => !g.fout).length, slecht = gevonden.length - goed;
    $("veel-bewaar").disabled = !goed;
    $("veel-bewaar").textContent = goed ? `Bewaar ${goed} ${goed === 1 ? "kaart" : "kaarten"}` : "Bewaar de kaarten";
    $("veel-fout").textContent = slecht ? `${slecht} ${slecht === 1 ? "kaart klopt" : "kaarten kloppen"} nog niet. Pas de tekst hierboven aan. Wat niet klopt, blijft in het vak staan als je bewaart.` : "";
    toon();
  };
  $("plak").addEventListener("input", () => { $("gelukt").textContent = ""; teken_gevonden(); });
  $("veel").addEventListener("submit", async (e) => {
    e.preventDefault();
    let goed = gevonden.filter((g) => !g.fout), bewaard = 0, r = { ok: true };
    $("veel-bewaar").disabled = true;
    while (goed.length && r.ok) {
      const deel = goed.slice(0, 40);
      r = await api({ wat: "nieuw", ronde, kaarten: deel.map(({ velden: v, teken: t }) => ({ velden: v, teken: t })) });
      if (r.ok) { neem(r); bewaard += deel.length; goed = goed.slice(40); }
    }
    /* Wat niet klopte of niet lukte, blijft staan. */
    $("plak").value = [...goed, ...gevonden.filter((g) => g.fout && g.fout !== "Deze kaart is er al.")].map((g) => leesbaar(g.velden.join("\n"))).join("\n\n");
    teken_gevonden(); if (!r.ok) $("veel-fout").textContent = r.message;
    if (bewaard) opnieuw(`${bewaard} ${bewaard === 1 ? "kaart" : "kaarten"} bewaard. Ze doen mee vanaf de volgende avond.`);
  });
  const vorm = (r) => velden[r].length === 1 ? "Eén kaart per regel." : `Per kaart ${velden[r].length} regels, en een witregel tussen twee kaarten:`;
  const wissel = (veel) => {
    $("veel").hidden = !veel; $("een").hidden = veel;
    $("wissel").textContent = veel ? "Eén kaart intypen" : "Meer kaarten tegelijk plakken";
    if (veel) { bezig = null; $("maak-kop").textContent = "Kaarten plakken"; $("veel-uitleg").textContent = `${vorm(ronde)}${velden[ronde].length > 1 ? ` ${velden[ronde].map(([l]) => l.toLowerCase()).join(", ")}.` : ""} Schrijf [naam] waar de naam van de partner moet komen.`; teken_gevonden(); } else { vul(); toon(); }
  };
  $("wissel").addEventListener("click", () => { $("gelukt").textContent = ""; wissel($("veel").hidden); });

  /* De opdracht voor een schrijver: alleen de vorm en de spelregels. De voorbeelden zijn de eerste vaste kaarten. */
  $("kopie").addEventListener("click", async () => {
    const tekst = ["Kaarten voor een spel voor volwassen stellen (18+), in het Nederlands.", "", "Algemeen",
      "- Schrijf [naam] waar de naam van de partner moet komen.", "- Schrijf zo dat het voor elk stel past: geen hij, zij, man of vrouw.", "- Overslaan mag altijd. Schrijf niets met dwang, minderjarigen, dronken worden of andere mensen dan het stel.", "- Het aantal tekens is het maximum, met spaties.",
      ...Object.keys(RONDES).flatMap((r) => ["", RONDES[r][0].toUpperCase(), vorm(r), ...velden[r].map(([l, m], i) => `${velden[r].length > 1 ? `${i + 1}. ` : ""}${l}, tot ${m} tekens${samen(r, i) ? " (zonder [naam])" : ""}`), "Voorbeeld:", ...kaarten.find((k) => k.ronde === r && k.vast && !k.anders).velden.map(leesbaar)])].join("\n");
    try { await navigator.clipboard.writeText(tekst); $("gelukt").textContent = "Gekopieerd. Plak de uitleg in een mail aan je schrijver."; }
    catch { $("gelukt").textContent = "Kopiëren lukte niet in deze browser."; }
  });

  /* ---------- De lijst ---------- */
  const doe = async (wat, k, tekst) => { const r = await api({ wat, code: k.code }); if (!r.ok) { $("gelukt").textContent = r.message; $("gelukt").scrollIntoView({ block: "center" }); return; } neem(r); if (bezig?.code === k.code) { vul(); toon(); } opnieuw(tekst); };
  const kaartje = (k) => {
    const li = el("li"), n = el("div", "naar");
    if (k.teken) li.append(teken(k.teken));
    li.append(...k.velden.map((t) => el("p", "", leesbaar(t))));
    if (k.weg) n.append(knop("Zet terug", () => doe("terug", k, "De kaart doet weer mee.")));
    else n.append(knop("Pas aan", () => { $("gelukt").textContent = ""; wissel(false); vul(k); toon(); $("maak-kop").scrollIntoView({ block: "start" }); $("maak-kop").focus({ preventScroll: true }); }), knop("Haal weg", () => doe("weg", k, "Weggehaald. Onderaan kun je de kaart terugzetten.")));
    if (k.anders) n.append(knop("Oude tekst terug", () => doe("eerst", k, "De oorspronkelijke tekst staat er weer.")));
    if (!k.vast || k.anders) n.append(el("small", "", k.vast ? "Aangepast" : "Van jou"));
    li.append(n); return li;
  };
  const teken_lijst = () => {
    const hier = kaarten.filter((k) => k.ronde === ronde), aan = hier.filter((k) => !k.weg), uit = hier.filter((k) => k.weg);
    $("rondes").replaceChildren(...Object.entries(RONDES).map(([id, [naam]]) => {
      const b = knop(`${naam} (${kaarten.filter((k) => k.ronde === id && !k.weg).length})`, () => { ronde = id; kant = 0; $("gelukt").textContent = ""; $("plak").value = ""; wissel(!$("veel").hidden); teken_lijst(); $("rondes").querySelector("[aria-pressed=true]").focus(); }, "");
      b.setAttribute("aria-pressed", id === ronde); return b;
    }));
    $("uitleg").textContent = RONDES[ronde][1];
    $("lijst-kop").textContent = `${aan.length} kaarten in ${RONDES[ronde][0]}`;
    $("kaarten").replaceChildren(...[...aan].reverse().map(kaartje));
    $("weg-vak").hidden = !uit.length; $("weg-kop").textContent = `Weggehaald (${uit.length})`;
    $("weg").replaceChildren(...uit.map(kaartje));
  };

  (async () => {
    const r = await api({ wat: "lijst" });
    if (!r.ok) { $("melding").textContent = r.message; return; }
    neem(r); $("melding").hidden = true; $("beheer").hidden = false;
    wissel(false); teken_lijst();
  })();
})();
