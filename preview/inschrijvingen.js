/* Wie zich inschreef voor de opening. De server geeft de lijst alleen aan de eigenaar, zie owner_mail() in api/lib.php. */
(() => {
  const { api, signedIn } = window.LAS_KEY;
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
    const r = await api("inschrijvingen");
    if (r.error === "login") { signedIn(false); location.replace("account.html#inloggen"); return; }
    if (r.error === "age") { location.replace("account.html#leeftijd"); return; }
    if (!r.ok) {
      $("melding").textContent = r.error === "no_owner"
        ? "Er is nog geen eigenaar ingesteld. Maak in Plesk in de map private het bestand loveandsex-eigenaar.txt, met daarin alleen het e-mailadres van je eigen account."
        : r.message;
      return;
    }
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
