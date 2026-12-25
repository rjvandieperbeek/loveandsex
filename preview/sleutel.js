/* Gedeeld door account.html en dashboard.html: de acht deuren, de sleutel en het contact met de server. */
window.LAS_KEY = (() => {
  /* photo staat achter de deur, x is de uitsnede, tale is de foto bij het avondverhaal. knock, wrong en named zijn zinnen aan de deur;
     last en empty staan op het dashboard, empty als de credits op zijn. */
  const EXTRA = {
    sophie: { photo: "galerij/sophie-sleutel", tale: "galerij/sophie-gracht", x: "46%", knock: "Ik hoorde je stap al. Kom je?", wrong: "Bijna. Kijk nog eens rustig, ik loop niet weg.", named: "{n}. Leuk, die onthoud ik.", last: "Ik heb die platenzaak teruggevonden. Ga je mee?", empty: "De kaars is op, en dat is prima. We pakken het gewoon een andere keer weer op. Slaap lekker." },
    romy: { photo: "companions/romy", tale: "companions/romy", x: "42%", knock: "We zijn dicht. Behalve voor jou.", wrong: "Mis. Dat kost je straks een drankje.", named: "{n}. Klinkt als problemen. Mooi.", last: "Ik zet je glas vast klaar. Kom je, of moet ik het zelf opdrinken?", empty: "Laatste ronde geweest. Ik zet je glas apart, dan pakken we het op als jij zin hebt." },
    malik: { photo: "galerij/malik-zaal", tale: "galerij/malik-zaal", x: "46%", knock: "Precies op tijd.", wrong: "Nog een keer. Neem de tijd.", named: "{n}. Dat klinkt goed, zo hardop.", last: "De zaal is leeg. Kom gerust naast me zitten.", empty: "Een goede rust hoort bij de muziek. We beginnen weer als jij wilt." },
    amara: { photo: "galerij/amara-lift", tale: "galerij/amara-atelier", x: "42%", knock: "Er is nog precies plek voor één.", wrong: "Mooie poging. Maar deze is het niet.", named: "{n}. Die schrijf ik op de rand van mijn schets.", last: "De schets is klaar. Wil je hem zien?", empty: "Het licht is weg, dus ik leg mijn potlood neer. De schets loopt niet weg." },
    ravi: { photo: "galerij/ravi-backstage", tale: "galerij/ravi-backstage", x: "45%", knock: "Wachtwoord? Grapje. Of nee, toch niet.", wrong: "Au. Die viel dood in de zaal. Nog een poging?", named: "{n}! Eindelijk iemand voor op de gastenlijst.", last: "Ik heb een nieuwe grap. Jij mag hem keuren.", empty: "Doek! Mooie avond was dit. De volgende grap bewaar ik voor je." },
    yuna: { photo: "companions/yuna", tale: "galerij/yuna-studio", x: "55%", knock: "Zachtjes. Ik wil alleen jou horen.", wrong: "Hm. Dat klonk niet als jij.", named: "{n}. Zeg het nog eens, maar dan zachter.", last: "Dit nummer deed me aan jou denken.", empty: "Ik draai de muziek zacht uit. We gaan weer verder wanneer jij wilt." },
    mateo: { photo: "galerij/mateo-boot", tale: "galerij/mateo-boot", x: "42%", knock: "Geef me je hand maar.", wrong: "Die past niet. Probeer het nog eens.", named: "{n}. Zo zou ik een boot noemen.", last: "Morgen is er wind. Vandaag heb ik tijd.", empty: "We leggen even aan. De boot ligt hier goed." },
    samira: { photo: "galerij/samira-tafel", tale: "companions/samira", x: "38%", knock: "Ik wist dat jij het was.", wrong: "Je bent dichtbij. Maar nog niet binnen.", named: "{n}. Dat past bij je.", last: "Ik heb een nieuwe geur gemaakt. Raad eens.", empty: "Een geur blijft hangen, een gesprek ook. Tot je weer zin hebt." }
  };
  const DOORS = window.COMPANIONS.map((c) => ({ id: c.id, name: c.name, color: c.color, hello: c.hello, ...EXTRA[c.id] }));
  const door = (id) => DOORS.find((d) => d.id === id) || DOORS[0];

  /* Waar iemand zin in heeft. */
  const MOODS = [
    { id: "verras", name: "Verras me", say: "Laat dat maar aan mij over." },
    { id: "rust", name: "Rust", say: "Dan doen we vanavond niets te snel." },
    { id: "spanning", name: "Spanning", say: "Ik hoopte al dat je dat zou zeggen." },
    { id: "lachen", name: "Lachen", say: "Goed. Ik begin, jij wint." }
  ];
  const mood = (id) => MOODS.find((m) => m.id === id) || MOODS[0];
  const moodChoices = (name, chosen) => MOODS.map((m) =>
    `<label><input type="radio" name="${name}" value="${m.id}"${m.id === chosen ? " checked" : ""}><span>${m.name}</span></label>`).join("");

  /* De kleur van de steen in de sleutel, per deur. */
  const STONES = { sophie: "#d98a4e", romy: "#6f9a3a", malik: "#7d5fc0", amara: "#d3a02a", ravi: "#c03a58", yuna: "#33987f", mateo: "#3f77bd", samira: "#c04a90" };
  /* De koperen sleutel is een foto (images/kamers/sleutel.webp). De naam op het plaatje en de steen liggen er als tekst en kleur overheen. */
  const drawKey = (box, name, doorId) => {
    if (!box.firstChild) box.innerHTML = '<img src="images/kamers/sleutel.webp" width="1400" height="900" alt=""><i></i><b></b>';
    const text = box.querySelector("b");
    text.textContent = name || "jouw naam";
    text.style.opacity = name ? "" : ".5";
    text.style.setProperty("--k", Math.min(1, 12 / text.textContent.length));
    box.style.setProperty("--steen", STONES[doorId]);
  };

  const KNOCKER = '<svg class="knocker" viewBox="0 0 60 72" aria-hidden="true"><circle cx="30" cy="12" r="7"/><path d="M30 64S9 51 9 34a11 11 0 0 1 21-5 11 11 0 0 1 21 5c0 17-21 30-21 30Z"/></svg>';

  /* Eén ingang naar de server. Geeft altijd een antwoord terug, ook als de server onbereikbaar is. */
  const api = async (what, data = {}) => {
    try {
      const r = await fetch(`api/index.php?do=${what}`, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-LAS": "1" }, body: JSON.stringify(data) });
      const type = r.headers.get("Content-Type") || "";
      if (!type.includes("json")) throw new Error(String(r.status));
      return await r.json();
    } catch { return { ok: false, error: "offline", message: "We kunnen de server nu niet bereiken. Probeer het zo nog eens." }; }
  };

  /* Alleen een geheugensteuntje voor de knoppen in het menu. De server bepaalt of je echt bent ingelogd. */
  const signedIn = (on) => {
    try {
      if (on) { localStorage.setItem("las-in", "1"); sessionStorage.setItem("las-adult-confirmed", "yes"); }
      else { localStorage.removeItem("las-in"); sessionStorage.removeItem("las-brief"); }
    } catch { /* opslag uit */ }
  };

  return { DOORS, door, MOODS, mood, moodChoices, drawKey, KNOCKER, api, signedIn };
})();
