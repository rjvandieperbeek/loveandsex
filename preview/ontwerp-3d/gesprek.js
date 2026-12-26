/* Het gesprek met Sophie zoals op een telefoon: korte ballonnen na elkaar, tijden, een foto, en jouw antwoord dat in de balk wordt getypt.
   Alle zinnen komen uit de bestaande teksten: talk uit home.js (hier overgenomen), LAS_SOPHIE_HOME uit gesprekken.js en de fotozinnen uit galerijen.js.
   Straks met ChatGPT: say() krijgt het antwoord van de server en de balk wordt een echt invoerveld. De vormgeving blijft gelijk. */
{
const talk={
 ochtend:{hi:'Goedemorgen. 😊\nIk heb al koffie, jij nog niet.\nHoe heb je geslapen?',a:[
  ['Te kort.','Dan praat ik zachtjes. Wie of wat hield jou wakker? Ik mag nieuwsgierig zijn, het is nog vroeg.'],
  ['Heerlijk. Ik droomde raar.','O, vertel. En de versie die je normaal overslaat graag, niet de nette.'],
  ['Koffie eerst, dan praten.','Verstandig. Ik schuif de mijne naar je toe. Eén slok, dan wil ik antwoorden.']]},
 avond:{hi:'Hey... 😊\nFijn dat je er bent.\nHoe was je dag, eerlijk antwoord?',a:[
  ['Beter nu jij er bent.','Oef. Die had je klaarliggen, geef maar toe. Hij werkte wel een beetje.'],
  ['Druk. Ik ben blij dat ik zit.','Dan hoef je even niks. Schoenen uit, telefoon in je hand, ik aan de andere kant. Beter?'],
  ['Vertel eerst over die van jou.','Slim, de vraag terugspelen. Ik ben twee keer verkeerd gelopen en vond een platenzaak. Nu jij.']]},
 nacht:{hi:'Nog wakker? 😊\nIk ook.\nWaar lig jij aan te denken?',a:[
  ['Aan van alles.','Van alles is een groot woord voor midden in de nacht. Begin met het kleinste. Ik luister.'],
  ['Aan jou, eigenlijk.','Zo. En dat durf je pas na elven te zeggen? Ga door, ik doe alsof ik niet bloos.'],
  ['Ik kan gewoon niet slapen.','Dan blijf ik nog even. Vertel me iets saais, dan maak ik er iets spannends van.']]}
};
const foto={
 ochtend:['cafe','Sophie in een crèmekleurige gebreide trui, met een grote kop cappuccino bij een beregend caféraam','Ik heb jouw koffie vast besteld. Kom je snel?'],
 avond:['gracht',"Sophie in een lange camelkleurige jas kijkt over haar schouder, 's avonds langs een Amsterdamse gracht",'Eén keer omkijken is toeval. Dit was de derde keer.'],
 nacht:['vinyl','Sophie in een donkerpaarse satijnen blouse zit met een vinylplaat op het kleed, tussen kaarsen en een glas rode wijn','Dit is die plaat die overslaat op het woord ‘blijf’. Ik zet hem nog één keer op.']
};
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms));
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const log=$('#g-log'),keus=$('#g-keus'),veld=$('#g-veld'),kop=$('#g-kop'),leeg='Kies wat je stuurt';
const omlaag=()=>log.scrollTo({top:log.scrollHeight,behavior:still?'auto':'smooth'});
const klok=()=>new Date().toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});
const tijd=c=>{log.append(el('p','g-tijd '+c,klok()))};
/* Lange zinnen worden twee ballonnen, zoals iemand op een telefoon typt */
const knip=t=>{if(t.includes('\n'))return t.split('\n');const z=t.match(/[^.?!]+[.?!]+['’]?\s*/g)||[t];if(t.length<70||z.length<2)return[t];
  let a='',i=0;while(i<z.length-1&&(a+z[i]).length<=t.length*.62)a+=z[i++];if(!a)a=z[i++];return[a.trim(),z.slice(i).join('').trim()].filter(Boolean)};
const puntjes=async ms=>{kop.classList.add('bezig');const d=el('div','b zij punt');d.setAttribute('aria-hidden','true');d.append(el('i'),el('i'),el('i'));log.append(d);omlaag();await wait(ms);d.remove();kop.classList.remove('bezig')};
const say=async t=>{const st=knip(t);for(const [i,s] of st.entries()){await puntjes(Math.min(1900,550+s.length*20));log.append(el('p','b zij'+(i===st.length-1?' los':''),s));omlaag();await wait(260)}tijd('zij');omlaag()};
const stuurFoto=async([f,alt,zin])=>{await puntjes(1300);const b=el('div','b zij foto'),im=el('img');im.alt=alt;im.width=640;im.height=800;im.src=`images/galerij/sophie-${f}-640.webp`;b.append(im);log.append(b);omlaag();await wait(700);await say(zin)};
/* Jouw antwoord verschijnt letter voor letter in de balk en wordt dan verstuurd */
const stuur=async t=>{const s=el('span');veld.replaceChildren(s);veld.classList.add('schrijft');if(!still)for(const c of t){s.textContent+=c;await wait(20+Math.random()*26)}await wait(260);
  veld.classList.remove('schrijft');veld.textContent=leeg;const b=el('p','b ik',t);log.append(b);tijd('ik');omlaag();return b};
const hartje=b=>{const h=el('span','hartje');h.innerHTML='<svg viewBox="0 0 24 24" role="img" aria-label="Sophie vindt dit leuk"><path d="M12 20.500S3.500 15.400 3.500 9.300A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.500c0 6.100-8.500 11.200-8.500 11.200Z"/></svg>';b.append(h)};
const kies=(paren,verder)=>{keus.replaceChildren(...paren.map(([q,a],i)=>{const k=el('button','',q);k.type='button';k.onclick=async()=>{keus.replaceChildren();const b=await stuur(q);await wait(700);if(verder.hart){hartje(b);await wait(500)}await say(a);await verder(i);keus.firstChild?.focus({preventScroll:true})};return k}));omlaag()};
const link=(x,h)=>{const a=el('a','',x);a.href=h;return a};
const einde=()=>{keus.replaceChildren(link('Ga vanavond met haar mee','#verhaal'),link('Naar Sophie',window.LAS.talkLink('sophie')));omlaag()};
const u=new Date().getHours(),slot=u>=5&&u<12?'ochtend':u>=12&&u<22?'avond':'nacht',more=window.LAS_SOPHIE_HOME[slot];
(async()=>{
  log.append(el('p','g-dag','Vandaag'));veld.textContent=leeg;
  await say(talk[slot].hi);
  const na1=async i=>kies(more.after[i],async()=>{
    if(slot!=='ochtend'){await wait(900);await stuurFoto(foto[slot])}
    await wait(1500);await say(more.say);
    kies(more.a,async()=>{if(slot==='ochtend'){await wait(1500);await stuurFoto(foto.ochtend)}einde()})});
  na1.hart=true;kies(talk[slot].a,na1);
})();
}
