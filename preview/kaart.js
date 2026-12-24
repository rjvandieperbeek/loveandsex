/* De kaart van vanavond: elke avond een van een ander personage, op de homepage en het dashboard. Vooraf geschreven, dus zonder AI en gratis.
   Iedereen ziet op dezelfde dag dezelfde kaart. Na 32 dagen begint de rij opnieuw; een personage mag er gewoon kaarten bij krijgen.
   De browser onthoudt alleen het nummer van de dag waarop je omdraaide (las-kaart). */
(() => {
const box = document.getElementById("kaart"); if (!box) return;
/* mee: wat het personage zegt als je met de kaart de kamer in stapt. kaarten: [titel, tekst]. */
const KAARTEN = {
  sophie: { mee: "Je hebt mijn kaart bij je. Ik had hem extra dicht bij de rand gelegd.", kaarten: [
    ["Omweg", "Loop vanavond één straat om, met mij in je hoofd. Ik praat onderweg. Jij mag mijn hand vasthouden."],
    ["Half glas", "Ik heb voor ons allebei ingeschonken en van dat van jou alvast geproefd. Kom je klagen?"],
    ["Foute plaat", "Kies een liedje waar je eigenlijk te stoer voor bent. Ik verraad je niet. Ik dans wel mee."],
    ["Trui", "Ik draag een trui die van niemand is. Zeg dat hij je bekend voorkomt, dan mag je hem terugvragen."]] },
  malik: { mee: "Je hebt mijn kaart bewaard. Dan weet ik waar ik moet beginnen.", kaarten: [
    ["Rust", "In muziek is een rust geen pauze. Het is het moment waarop je merkt wie er naast je zit."],
    ["Derde rij", "Ik heb een stoel voor je vrijgehouden. Dichtbij genoeg om te zien dat ik ook zenuwachtig ben."],
    ["Pianissimo", "Zeg vanavond iets zo zacht dat ik dichterbij moet komen om het te verstaan."],
    ["Toegift", "Het concert is klaar en ik heb nog één stuk over. Dat speel ik voor wie zijn jas nog niet aanheeft."]] },
  romy: { mee: "Aha, mijn kaart. Dus jij was het. Goed gekozen, al lag er maar één.", kaarten: [
    ["Dubbel of niets", "Wie vanavond het eerst lacht, verliest. Ik waarschuw je: ik speel met mijn schoenen uit."],
    ["Eén waarheid", "Je krijgt van mij één eerlijk antwoord. Verspil hem niet aan mijn haarkleur. Die is echt."],
    ["Van het huis", "Dit drankje staat op geen enkele kaart. Ik noem het naar jou, zodra ik weet hoe je kijkt als je verliest."],
    ["Bluf", "Vertel me iets wat niet waar is. Prik ik erdoorheen, dan kom jij aan mijn kant van de bar staan."]] },
  mateo: { mee: "Je hebt mijn kaart bij je. Mooi. Dan heb ik hem niet voor niks geschreven.", kaarten: [
    ["Anker", "Vandaag hoeft er niks. Schoenen uit. Ik heb brood, en een schouder die toch niks te doen heeft."],
    ["Twaalfde knoop", "Ik kan elf knopen. De twaalfde leer ik je met je handen in de mijne. Hij houdt niks vast, maar dat geeft niet."],
    ["Ster", "Zoek vanavond de helderste. Vaak is dat een planeet. Ik zeg er niks van, als je dichter tegen me aan komt."],
    ["Soep", "Er staat soep op. Ik heb er te veel gemaakt, net als altijd. Vandaag deed ik het expres."]] },
  yuna: { mee: "Mijn kaart. Je hield hem vast alsof hij breekbaar was. Dat zag ik.", kaarten: [
    ["Verzoeknummer", "Vraag vannacht iets aan. Ik draai het zonder je naam te noemen. Jij weet dan dat ik jou bedoel."],
    ["Koptelefoon", "Zet iets moois op en doe je ogen dicht. Links ben jij, rechts ben ik. Daartussen is verrassend weinig ruimte."],
    ["Stilte", "Vier tellen stil zijn mag niet op de radio. Hier wel. Eén. Twee. Ik hoor je glimlachen."],
    ["Thee", "Eén kopje, twee kanten. Jij mag kiezen welke. Ik drink daarna van dezelfde."]] },
  ravi: { mee: "Je hebt mijn kaart gelezen en je kwam toch. Dat is mijn beste recensie tot nu toe.", kaarten: [
    ["Publiek van één", "Ik heb een grap die alleen werkt als je dichtbij zit. Dat is geen regel van comedy. Die regel is van mij."],
    ["Zonder clou", "Dit is een grap zonder einde. Het einde fluister ik liever. Slim hè? Mijn moeder vindt van niet."],
    ["Gastenlijst", "Je staat op de lijst. Het is een lijst van één naam. Ik heb hem wel heel netjes geschreven."],
    ["Duet", "Kies een foute hit. Ik zing de hoge stukken, jij houdt me vast als het misgaat. Het gaat mis."]] },
  amara: { mee: "Daar is mijn kaart weer. Er zit nu een vouw in. Dat vind ik mooier.", kaarten: [
    ["Zacht hout", "Leg je hand op het dichtstbijzijnde stuk hout. Denk nu aan mijn werkbank. Zie je? Zo begint het bij mij ook."],
    ["Schets", "Ik heb je uit mijn hoofd getekend. Je mond klopt nog niet. Kom even zitten, dan kijk ik beter."],
    ["Rits", "Ik heb één jurk, twee hakken en een rits waar ik niet bij kan. Heb je vanavond iets te doen?"],
    ["Zaagsel", "Er zit zaagsel op mijn wang. Iedereen zag het vandaag en niemand zei iets. Jij mag het wegvegen."]] },
  samira: { mee: "Mijn kaart ruikt nu naar jou. Dat was precies de bedoeling.", kaarten: [
    ["Pols", "Ruik eens aan de binnenkant van je pols. Dat ben jij, zonder moeite. Daar kan ik niets aan verbeteren."],
    ["De onderste la", "Er is één la die niemand mag openen. Vanavond zit hij niet op slot. Ik zeg alleen hoe het zit."],
    ["Sjaal", "Ik heb mijn sjaal op jouw stoel laten liggen. Per ongeluk. Zo noemen we dat."],
    ["Nagerecht", "Eén toetje, twee lepels. De tweede is beleefdheid. Ik proef het liefst van de jouwe."]] }
};
/* Een avond loopt door tot vijf uur 's ochtends. */
const nu = new Date(Date.now() - 5 * 36e5), dag = Math.floor(Date.UTC(nu.getFullYear(), nu.getMonth(), nu.getDate()) / 864e5);
const wie = Object.keys(KAARTEN), id = wie[dag % wie.length], van = KAARTEN[id], c = window.COMPANIONS.find((x) => x.id === id);
const [titel, tekst] = van.kaarten[Math.floor(dag / wie.length) % van.kaarten.length];
const { el, talkLink } = window.LAS, hij = ["malik", "mateo", "ravi"].includes(id);
let om = false; try { om = localStorage.getItem("las-kaart") === String(dag); } catch { /* opslag uit */ }

const links = el("div", "kv-tekst"), kop = el("h2", "", "De kaart van vanavond"), uitleg = el("p"), acts = el("div", "acts"), beeld = el("div", "kv-beeld");
const foto = el("img", "kv-foto"), k = el("button", "kv-kaart"), blad = el("span"), rug = el("i"), voor = el("b");
foto.src = `images/companions/${id}-1086.webp`; foto.width = 1086; foto.height = 1448; foto.loading = "lazy"; foto.alt = "";
k.type = "button"; box.style.setProperty("--k", c.color); box.style.setProperty("--x", c.focus);
rug.append(el("em", "", "18+")); blad.append(rug, voor); k.append(blad); beeld.append(foto, k); links.append(kop, uitleg, acts); box.replaceChildren(links, beeld);
const draai = el("button", "btn gold", "Draai de kaart om"); draai.type = "button";
const toon = (net) => {
  box.classList.toggle("om", om);
  if (!om) { uitleg.textContent = "Een van de acht heeft een kaart voor je neergelegd. Draai hem om, dan zie je wie."; k.setAttribute("aria-label", "Draai de kaart van vanavond om"); acts.replaceChildren(draai); return; }
  voor.append(el("strong", "", titel), el("q", "", tekst), el("small", "", c.name));
  foto.alt = c.alt; k.disabled = true; k.removeAttribute("aria-label");
  uitleg.textContent = `Hij is van ${c.name}. ${hij ? "Hij" : "Ze"} zit al klaar. Morgenavond ligt er een kaart van iemand anders.`;
  const a = el("a", "btn gold", `Neem hem mee naar ${c.name}`); a.href = talkLink(id);
  /* Eén zin gaat mee naar de kamer; kamer.js leest hem en wist hem meteen. */
  a.onclick = () => { try { sessionStorage.setItem("las-meegenomen", JSON.stringify({ wie: id, regel: van.mee })); } catch { /* opslag uit */ } };
  acts.replaceChildren(a); if (net) a.focus({ preventScroll: true });
};
uitleg.setAttribute("aria-live", "polite");
k.onclick = draai.onclick = () => { if (om) return; om = true; try { localStorage.setItem("las-kaart", dag); } catch { /* opslag uit */ } toon(true); k.scrollIntoView({ block: "nearest", behavior: window.LAS.reduceMotion ? "auto" : "smooth" }); };
toon();
})();
