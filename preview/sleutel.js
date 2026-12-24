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

  /* De stemming bepaalt het oog van de sleutel (tekening in een vlak van 100 bij 100). */
  const MOODS = [
    { id: "verras", name: "Verras me", say: "Laat dat maar aan mij over.", path: "M50 88S10 66 10 38A20 20 0 0 1 50 27 20 20 0 0 1 90 38C90 66 50 88 50 88Z" },
    { id: "rust", name: "Rust", say: "Dan doen we vanavond niets te snel.", path: "M62 10A41 41 0 1 0 90 64 34 34 0 0 1 62 10Z" },
    { id: "spanning", name: "Spanning", say: "Ik hoopte al dat je dat zou zeggen.", path: "M52 6C56 30 86 38 86 64A36 32 0 0 1 14 64C14 48 26 40 30 24 40 30 42 38 42 44 50 36 54 22 52 6Z" },
    { id: "lachen", name: "Lachen", say: "Goed. Ik begin, jij wint.", path: "M50 6 62 35 94 38 70 59 78 91 50 74 22 91 30 59 6 38 38 35Z" }
  ];
  const mood = (id) => MOODS.find((m) => m.id === id) || MOODS[0];
  const moodChoices = (name, chosen) => MOODS.map((m) =>
    `<label><input type="radio" name="${name}" value="${m.id}"${m.id === chosen ? " checked" : ""}><svg viewBox="-4 -4 108 108" aria-hidden="true"><path d="${m.path}"/></svg>${m.name}</label>`).join("");

  /* Tekent of verandert de sleutel in box. Elke letter van de naam geeft een tand met een eigen lengte. */
  const TEETH = 9;
  const drawKey = (box, name, moodId, doorId) => {
    if (!box.firstChild) box.innerHTML = `<svg viewBox="0 0 430 124" aria-hidden="true">
      <rect x="104" y="54" width="318" height="16" rx="5" fill="url(#goud)"/>
      ${Array.from({ length: TEETH }, (_, i) => `<rect class="tooth" x="${300 + i * 12.5}" y="66" width="10" height="5" rx="1.5" fill="url(#goud)"/>`).join("")}
      <rect x="122" y="40" width="164" height="44" rx="9" fill="url(#goud)" stroke="#7b5226"/><rect x="127" y="45" width="154" height="34" rx="6" fill="none" stroke="#7b5226" stroke-opacity=".55"/>
      <text x="204" y="71" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-weight="600" font-size="24" fill="#3a200f"></text>
      <g transform="translate(8 8) scale(1.06)"><g class="bow"><path fill="none" stroke="url(#goud)" stroke-width="13" stroke-linejoin="round"/></g><circle class="gem" cx="50" cy="55" r="9" stroke="#f4d797" stroke-width="3"/></g></svg>`;
    const m = mood(moodId);
    const letters = [...name.toLowerCase()];
    const len = (i) => letters.length ? 9 + (letters[i % letters.length].codePointAt(0) * 7 + i * i * 5 + letters.length * 3) % 28 : 5;
    box.querySelectorAll(".tooth").forEach((t, i) => { t.style.height = `${len(i)}px`; });
    const text = box.querySelector("text");
    text.textContent = name || "jouw naam";
    text.setAttribute("fill-opacity", name ? 1 : .5);
    text.setAttribute("font-size", name.length > 9 ? 230 / name.length : 24);
    const bow = box.querySelector(".bow");
    if (bow.firstChild.getAttribute("d") !== m.path) {
      const fresh = bow.cloneNode(true);
      fresh.firstChild.setAttribute("d", m.path);
      bow.replaceWith(fresh);
    }
    const gem = box.querySelector(".gem");
    gem.setAttribute("fill", door(doorId).color);
    gem.setAttribute("cx", m.id === "rust" ? 72 : 50);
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
      else localStorage.removeItem("las-in");
    } catch { /* opslag uit */ }
  };

  return { DOORS, door, MOODS, mood, moodChoices, drawKey, KNOCKER, api, signedIn };
})();
