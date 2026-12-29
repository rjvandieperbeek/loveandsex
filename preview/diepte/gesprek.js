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
const doosje=$('.gesprek2'),log=$('#g-log'),keus=$('#g-keus'),veld=$('#g-veld'),kop=$('#g-kop'),leeg='Kies wat je stuurt';
const omlaag=()=>log.scrollTo({top:log.scrollHeight,behavior:still?'auto':'smooth'});
const klok=()=>new Date().toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});
const tijd=c=>{log.append(el('p','g-tijd '+c,klok()))};
/* Lange zinnen worden twee ballonnen, zoals iemand op een telefoon typt */
const knip=t=>{if(t.includes('\n'))return t.split('\n');const z=t.match(/[^.?!]+[.?!]+['’]?\s*/g)||[t];if(t.length<70||z.length<2)return[t];
  let a='',i=0;while(i<z.length-1&&(a+z[i]).length<=t.length*.62)a+=z[i++];if(!a)a=z[i++];return[a.trim(),z.slice(i).join('').trim()].filter(Boolean)};
const puntjes=async ms=>{kop.classList.add('bezig');const d=el('div','b zij punt');d.setAttribute('aria-hidden','true');d.append(el('i'),el('i'),el('i'));log.append(d);omlaag();await wait(ms);d.remove();kop.classList.remove('bezig')};
/* twijfel: ze begint te typen, stopt even en begint opnieuw */
const say=async(t,twijfel)=>{const st=knip(t);if(twijfel){await puntjes(1100);await wait(1300)}
  for(const [i,s] of st.entries()){await puntjes(Math.min(1900,550+s.length*20));const b=el('p','b zij'+(i===st.length-1?' los':''),s);if(i===st.length-1)hartknop(b);komt(b);await wait(260)}
  tijd('zij');omlaag()};
/* Na het verschijnen staat een ballon stil, ook als het venster groot wordt gemaakt */
const komt=b=>{b.addEventListener('animationend',e=>{if(e.target===b)b.classList.add('staat')});log.append(b);omlaag()};
const stuurFoto=async([f,alt,zin])=>{await puntjes(1200);await wait(900);await puntjes(900);const b=el('button','b zij foto'),im=el('img');b.type='button';b.setAttribute('aria-label','Foto van Sophie groot bekijken');im.alt=alt;im.width=640;im.height=853;im.src=`images/galerij/sophie-${f}-640.webp`;b.append(im);b.onclick=()=>toonFoto(f,alt,zin);komt(b);await wait(900);await say(zin)};
/* De foto groot, in twee lagen zodat je er een beetje in kunt kijken. Zonder lagen (cafe) blijft het één beeld. */
const doos=$('#g-foto'),lijst=doos.querySelector('.f-lijst');
const toonFoto=(f,alt,zin)=>{const lagen=f!=='cafe',mk=(c,src,a='')=>{const i=el('img',c);i.src=src;i.alt=a;return i};
  lijst.replaceChildren(...lagen?[mk('f-ruimte',`images/avond/sophie-${f}-ruimte.webp`),mk('f-lijf',`images/avond/sophie-${f}-lijf.webp`,alt)]:[mk('f-heel','images/galerij/sophie-cafe-1086.webp',alt)]);
  doos.querySelector('p').textContent=zin;doos.style.setProperty('--fx',0);doos.showModal()};
doos.onpointermove=e=>{if(still)return;doos.style.setProperty('--fx',((e.clientX/innerWidth-.5)*2).toFixed(3))};
doos.onclick=e=>{if(!e.target.closest('.f-lijst')||e.target.closest('button'))doos.close()};
/* Hartjes over en weer: jij geeft er een met het knopje of door dubbel te tikken, Sophie geeft er een terug */
let terug=false;
const HART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3.500 15.400 3.500 9.300A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.500c0 6.100-8.500 11.200-8.500 11.200Z"/></svg>';
const hartknop=b=>{log.querySelectorAll('.g-hart[aria-pressed=false]').forEach(x=>x.remove());const k=el('button','g-hart');k.type='button';k.innerHTML=HART;k.setAttribute('aria-pressed','false');k.setAttribute('aria-label','Hartje geven aan dit bericht');
  const zet=()=>{const aan=k.getAttribute('aria-pressed')==='false';k.setAttribute('aria-pressed',aan);if(!aan||k.dataset.was)return;k.dataset.was=1;
    const mijn=[...log.querySelectorAll('.b.ik')].pop();if(mijn&&!mijn.querySelector('.hartje'))setTimeout(()=>hartje(mijn),still?0:1100);else terug=true};
  k.onclick=zet;b.addEventListener('dblclick',e=>{if(!e.target.closest('.g-hart'))zet()});b.append(k)};
/* Jouw antwoord verschijnt letter voor letter in de balk en wordt dan verstuurd */
const stuur=async t=>{const s=el('span');veld.replaceChildren(s);veld.classList.add('schrijft');if(!still)for(const c of t){s.textContent+=c;await wait(20+Math.random()*26)}await wait(260);
  veld.classList.remove('schrijft');veld.textContent=leeg;const b=el('p','b ik',t);komt(b);tijd('ik');omlaag();return b};
const hartje=b=>{const h=el('span','hartje');h.innerHTML=HART.replace('aria-hidden="true"','role="img" aria-label="Sophie vindt dit leuk"');b.append(h);b.classList.add('geraakt')};
const kies=(paren,verder)=>{keus.replaceChildren(...paren.map(([q,a],i)=>{const k=el('button','',q);k.type='button';k.onclick=async()=>{keus.replaceChildren();const b=await stuur(q);warm();await wait(800);if(verder.hart||terug){terug=false;hartje(b);await wait(600)}await say(a);await verder(i);keus.firstChild?.focus({preventScroll:true})};return k}));omlaag()};
/* Het kaarslicht in het venster wordt bij elk antwoord een beetje warmer */
let graad=0;const warm=()=>doosje.style.setProperty('--warm',Math.min(1,graad+=.34).toFixed(2));
const link=(x,h)=>{const a=el('a','',x);a.href=h;return a};
const einde=()=>{keus.replaceChildren(link('Begin de avond met Sophie',window.LAS.talkLink('sophie')),link('Bekijk haar profiel','companions.html?profile=sophie'));omlaag()};
const u=new Date().getHours(),slot=u>=5&&u<12?'ochtend':u>=12&&u<22?'avond':'nacht',more=window.LAS_SOPHIE_HOME[slot];
(async()=>{
  log.append(el('p','g-dag','Vandaag'));veld.textContent=leeg;
  await say(talk[slot].hi);
  const na1=async i=>kies(more.after[i],async()=>{
    if(slot!=='ochtend'){await wait(900);await stuurFoto(foto[slot])}
    await wait(1500);await say(more.say,true);
    kies(more.a,async()=>{if(slot==='ochtend'){await wait(1500);await stuurFoto(foto.ochtend)}einde()})});
  na1.hart=true;kies(talk[slot].a,na1);
})();
/* Groot scherm op de telefoon: hetzelfde venster verhuist naar een dialoog, met Sophie erachter */
const groot=$('#g-groot'),plek=$('.g-plek'),knop=$('.g-open');
knop.onclick=()=>groot.open?groot.close():(groot.append(doosje),groot.showModal(),knop.setAttribute('aria-label','Gesprek kleiner maken'),log.scrollTop=log.scrollHeight);
groot.onclose=()=>{plek.append(doosje);knop.setAttribute('aria-label','Gesprek groot openen');log.scrollTop=log.scrollHeight;knop.focus({preventScroll:true})};
matchMedia('(min-width:821px)').addEventListener('change',()=>groot.open&&groot.close());
document.addEventListener('click',e=>{if(groot.open&&e.target.closest('.g-keus a'))groot.close()},true);
}
