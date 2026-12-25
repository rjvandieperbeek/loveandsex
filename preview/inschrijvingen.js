/* Wie zich inschreef voor de opening. Alleen voor wie de login van /preview heeft, zie preview_locked() in api/lib.php. */
(() => {
  const $ = (id) => document.getElementById(id);
  const wanneer = (s) => new Date(s * 1000).toLocaleString("nl-NL", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });
  const vak = (text, kop, stil) => {
    const td = document.createElement("td");
    td.textContent = text;
    if (kop) td.dataset.kop = kop;
    if (stil) td.className = "nee";
    return td;
  };
  (async () => {
    let r;
    try {
      r = await (await fetch("api/index.php?do=inschrijvingen", { method: "POST", headers: { "X-LAS": "1", "Content-Type": "application/json" }, body: "{}" })).json();
    } catch { r = { ok: false, message: "Ophalen lukte niet. Ververs de pagina om het nog eens te proberen." }; }
    if (!r.ok) { $("melding").textContent = r.message; return; }
    const zeker = r.lijst.filter((x) => x.bevestigd).length, wacht = r.lijst.length - zeker;
    $("zeker").textContent = zeker;
    $("zeker-tekst").textContent = zeker === 1 ? "bevestigde inschrijving" : "bevestigde inschrijvingen";
    $("wacht").textContent = `${wacht ? `${wacht} ${wacht === 1 ? "adres is" : "adressen zijn"} nog niet bevestigd. ` : ""}Alleen bevestigde adressen krijgen een mail als je opengaat. Wie niet bevestigt, verdwijnt na zeven dagen uit de lijst.`;
    $("rijen").append(...r.lijst.map((x) => {
      const tr = document.createElement("tr");
      tr.append(vak(x.mail), vak(wanneer(x.op), "Ingeschreven"), x.bevestigd ? vak(wanneer(x.bevestigd), "Bevestigd") : vak("Nog niet", "Bevestigd", true));
      return tr;
    }));
    $("melding").hidden = !!r.lijst.length;
    $("melding").textContent = r.lijst.length ? "" : "Er heeft zich nog niemand ingeschreven.";
    $("lijst").hidden = !r.lijst.length;
  })();
})();
