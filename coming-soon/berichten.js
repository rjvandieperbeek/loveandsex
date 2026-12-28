/* Stuur Sophie een berichtje: bij elk bericht van de bezoeker loopt er siroop over haar hart, en aan het eind vraagt ze zelf om het mailadres.
   Vaste zinnen, geen AI. De beelden in hart/: hart = de foto, h11-h40 = hetzelfde hart terwijl de siroop eroverheen loopt.
   Zonder JavaScript staan de begintekst en het formulier er gewoon. */
{
/* ---------- De teksten. Elke ronde: [antwoord van de bezoeker, reactie van Sophie], daarna haar volgende bericht ---------- */
const RONDES=[
  {keus:[['Ik keek al een tijdje','Dat zag ik. Ik deed net of ik het niet doorhad.'],
         ['Hoi Sophie','Hoi. Zo simpel, en ik lach al.']],
   vraag:'Oei, die voelde ik. Mijn hart wordt er helemaal warm van. Nog eentje?'},
  {keus:[['Wat doe je vanavond?','Op de bank, kaarsen aan. Er is nog plek naast me.'],
         ['Waar word jij warm van?','Van iemand die de tijd neemt. Haast is zo zonde.']],
   vraag:'Nu jij. Stuur me iets wat je eigenlijk niet durft.'},
  {keus:[['Ik wil naast je zitten','Dichterbij mag ook. Ik schuif niet op.'],
         ['Fluister eens iets','Kom dan met je oor. Nee, nog dichter.']],
   vraag:'En precies nu moet ik stoppen, want we zijn nog niet open. Geef me je mailadres, dan gaan we straks verder.'}
];
const KLAAR='Hebbes. Ik hou een plekje voor je vrij.';

const $=id=>document.getElementById(id),stil=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wacht=ms=>new Promise(r=>setTimeout(r,stil?0:ms));
const draad=$('draad'),keuze=$('keuze'),lijst=$('lijst'),stap=s=>document.body.dataset.stap=s;
const klem=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),tussen=(v,a,b)=>klem((v-a)/(b-a)),zacht=t=>t*t*(3-2*t),meng=(a,b,t)=>a+(b-a)*t;

/* ---------- Het hart en de siroop ---------- */
const BEELDEN=41,INZET=11,TOT=[0,16,27,40];  /* vanaf welk beeld we tonen, en tot welk beeld de siroop loopt na bericht 1, 2 en 3 */
const doek=document.querySelector('.hartdoek'),c=doek.getContext('2d'),toneel=document.querySelector('.sophie'),kamer=toneel.querySelector('.kamer'),los=toneel.querySelector('.los'),donker=toneel.querySelector('.donker');
const hart=new Image();
let reeks=[];
const haal=()=>{if(!reeks.length)reeks=Array.from({length:BEELDEN},(_,i)=>{const b=new Image();if(i<INZET)return b;b.decoding='async';b.src=`coming-soon/hart/h${String(i).padStart(2,'0')}.webp`;return b})};
if(document.readyState==='complete')haal();else addEventListener('load',haal);
const heel=b=>b&&b.complete&&b.naturalWidth>0;
/* ontbreekt een beeld nog, dan het dichtstbijzijnde dat er al is */
const pak=k=>{k=klem(k,0,BEELDEN-1);for(let d=0;d<BEELDEN;d++){if(heel(reeks[k-d]))return reeks[k-d];if(heel(reeks[k+d]))return reeks[k+d]}return null};

/* De straal: een strook met de kleuren van echte siroop, in dunne plakjes getekend zodat hij kan bewegen */
const strook=document.createElement('canvas');strook.width=80;strook.height=1;
{const x=strook.getContext('2d'),g=x.createLinearGradient(0,0,80,0);
[[0,'rgba(92,40,4,0)'],[.05,'rgba(104,48,6,.95)'],[.13,'#c57a22'],[.2,'#ffd997'],[.27,'#d98d2e'],[.42,'#a9540b'],[.6,'#b9630f'],[.72,'#df9433'],[.8,'#ffe3ad'],[.86,'#cf8327'],[.95,'rgba(104,48,6,.95)'],[1,'rgba(92,40,4,0)']].forEach(([a,k])=>g.addColorStop(a,k));x.fillStyle=g;x.fillRect(0,0,80,1)}
const straal=(cx,y0,y1,b,t,land)=>{
  if(y1-y0<4)return;
  for(let y=y0;y<y1;y+=2){
    const onder=y1-y,u=tussen(y,0,y1),kop=Math.sqrt(klem(1-(1-klem(onder/(b*.55)))**2)),plas=1+(land?1.15:.25)*tussen(onder,b*1.7,b*.2)**2,br=b*(1.12-.34*u+.035*Math.sin(y*.045-t*3.2))*plas*kop*(y0>0?Math.sqrt(tussen(y,y0,y0+b*5)):1);
    c.drawImage(strook,0,0,80,1,cx+Math.sin(y*.011+t*.9)*b*.16*(1-u*.5)*(1-tussen(onder,b*2,0))-br/2,y,br,2.6)}};

let W=0,H=0,beeld=0,van=0,naar=0,scene=null,warmte=0,mx=0,muis=0,klok=0,vorig=0,zicht=true,slag=0;
const DUUR=4.3;
const plaats=()=>{const breed=W>820;return{
  klein:{s:breed?Math.min(H*.25,W*.16):Math.min(W*.33,H*.19),x:breed?W*.565:W*.8,y:breed?H*.7:H*.4},
  groot:{s:breed?H*.56:Math.min(W*.74,H*.4),x:breed?W*.72:W*.5,y:breed?H*.53:H*.09+Math.min(W*.74,H*.4)*.55}}};
const teken=()=>{
  if(!W)return;const t=stil?0:klok,{klein:k,groot:g}=plaats();c.clearRect(0,0,W,H);
  const q=scene?scene.t:0,z=scene?zacht(tussen(q,.35,1.15))*(1-zacht(tussen(q,DUUR-.85,DUUR))):0;
  beeld=scene?meng(van,naar,tussen(q,1.45,3.35)):naar;
  /* een echte hartslag: twee tikjes, en sneller naarmate het gesprek warmer wordt */
  const f=slag%1,tik=Math.exp(-((f-.12)**2)/.0016)+.6*Math.exp(-((f-.3)**2)/.002);
  const s=meng(k.s*(1+.05*warmte),g.s,z)*(1+(stil?0:tik*(.016+.007*warmte))),x=meng(k.x,g.x,z)+mx*meng(12,7,z),y=meng(k.y,g.y,z)+Math.sin(t*.95)*H*.005,hh=s*.985,r=meng(.14,-.03,z)+Math.sin(t*.6)*.03;
  donker.style.opacity=z*.93;
  const inkeping=y-hh*.33;
  if(q>1){const kop=tussen(q,1,1.5)**1.7,staart=tussen(q,2.95,3.45)**1.6;if(staart<1)straal(x-s*.012,staart?staart*(inkeping+30):-20,-20+kop*(inkeping+s*.05+20),s*.082,t,kop===1)}
  /* zachte schaduw onder het hart zolang het voor Sophie zweeft */
  if(z<1){const a=c.createRadialGradient(x,y+s*.2,0,x,y+s*.2,s*.72);a.addColorStop(0,`rgba(30,4,10,${.72*(1-z)})`);a.addColorStop(1,'rgba(30,4,10,0)');c.fillStyle=a;c.fillRect(x-s,y-s,s*2,s*2)}
  c.save();c.translate(x,y);c.rotate(r);
  if(beeld<INZET&&heel(hart))c.drawImage(hart,-s/2,-hh/2,s,hh);
  if(beeld>0){
    /* het begin: de siroop komt met een golvende rand van bovenaf over het rode hart */
    if(beeld<INZET){const y=meng(-.4,.13,zacht(beeld/INZET))*hh;c.beginPath();c.moveTo(-s,-hh);c.lineTo(s,-hh);for(let u=1;u>=-1.01;u-=.08)c.lineTo(u*s,y+Math.sin(u*17)*s*.018+Math.sin(u*7+1)*s*.03-u*u*s*.5*(1-beeld/INZET));c.clip()}
    const v=Math.max(beeld,INZET),i=pak(Math.floor(v)),j=pak(Math.floor(v)+1),m=v%1;
    if(i)c.drawImage(i,-s/2,-hh/2,s,hh);if(j&&j!==i&&m>.02){c.globalAlpha=m;c.drawImage(j,-s/2,-hh/2,s,hh);c.globalAlpha=1}}
  c.restore();
  /* is het hart helemaal warm, dan druppelt het */
  const l=pak(BEELDEN-1);
  if(!stil&&beeld>37&&l)for(const d of[0,.5]){const p=(t/2.8+d)%1,n=l.naturalWidth,m=l.naturalHeight,b=s*.055*Math.min(1,p*6);
    c.save();c.globalAlpha=1-tussen(p,.5,.95);c.translate(x-hh*.485*Math.sin(r)-s*.004,y+hh*.485+p*p*H*.16);c.beginPath();c.moveTo(0,-b*1.05);c.bezierCurveTo(b*.12,-b*.45,b*.46,-b*.2,b*.44,b*.16);c.arc(0,b*.16,b*.44,0,Math.PI);c.bezierCurveTo(-b*.46,-b*.2,-b*.12,-b*.45,0,-b*1.05);c.clip();
    c.drawImage(l,n*.455,m*.915,n*.075,m*.078,-b*.5,-b*1.05,b,b*1.68);c.restore()}
  /* Sophie komt bij elk bericht een stukje dichterbij */
  const wx=mx*9+Math.sin(t/3.1)*4,wy=Math.sin(t/2.3)*3,dicht=warmte*.032;
  kamer.style.transform=`translate(${-wx*.6}px,${-wy*.5}px) scale(${1.05+dicht*.5})`;los.style.transform=`translate(${wx}px,${wy}px) scale(${1.03+dicht})`};
const lus=nu=>{
  if(!zicht||document.hidden){vorig=0;return}
  const dt=Math.min(.05,Math.max(0,nu-vorig)/1000);vorig=nu;klok+=dt;slag+=dt*(.85+.16*warmte);mx+=(muis-mx)*.05;warmte+=(naar/TOT[3]*3-warmte)*dt*1.2;
  if(scene){scene.t+=dt;if(!scene.half&&scene.t>3.3){scene.half=true;scene.ja()}if(scene.t>=DUUR)scene=null}
  teken();requestAnimationFrame(lus)};
const wek=()=>{if(stil)teken();else if(!vorig&&zicht&&!document.hidden){vorig=performance.now();requestAnimationFrame(lus)}};
const giet=n=>{van=naar;naar=TOT[n];if(stil){warmte=n;teken();return Promise.resolve()}return new Promise(ja=>{scene={t:0,ja}})};
new ResizeObserver(()=>{const d=Math.min(2,devicePixelRatio||1);W=doek.clientWidth;H=doek.clientHeight;doek.width=W*d;doek.height=H*d;c.setTransform(d,0,0,d,0,0);c.imageSmoothingQuality='high';teken();wek()}).observe(doek);
new IntersectionObserver(([e])=>{zicht=e.isIntersecting;wek()}).observe(doek);
document.addEventListener('visibilitychange',wek);hart.onload=teken;hart.src='coming-soon/hart/hart.webp';
if(stil)addEventListener('load',()=>reeks.forEach(b=>b.addEventListener('load',teken)));
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{muis=e.clientX/innerWidth*2-1},{passive:true});

/* ---------- Het gesprek ---------- */
let ronde=0,bezig=true;
const naarOnder=()=>draad.scrollTo({top:draad.scrollHeight,behavior:stil?'instant':'smooth'});
new ResizeObserver(()=>{draad.scrollTop=draad.scrollHeight}).observe(draad);
const bericht=(tekst,wie)=>{const p=document.createElement('p');p.className=wie;p.textContent=tekst;draad.append(p);naarOnder();return p};
const zegt=async tekst=>{
  if(!stil){const p=document.createElement('p');p.className='zij typt';p.setAttribute('aria-hidden','true');p.innerHTML='<i></i><i></i><i></i>';draad.append(p);naarOnder();await wacht(600+tekst.length*15);p.remove()}
  bericht(tekst,'zij')};
const toonKeus=()=>{
  if(document.body.dataset.stap==='mail')return;
  keuze.replaceChildren(...RONDES[ronde].keus.map(([jij,zij])=>{const k=document.createElement('button');k.type='button';k.textContent=jij;k.onclick=()=>kies(jij,zij);return k}));
  stap('keus');requestAnimationFrame(naarOnder);bezig=false};
const toonMail=()=>{keuze.replaceChildren();stap('mail');requestAnimationFrame(naarOnder)};
/* je bericht vliegt het hart in; daar begint de siroop */
const vlieg=p=>{
  if(stil)return;const r=p.getBoundingClientRect(),{x,y}=plaats().klein,d=doek.getBoundingClientRect(),k=p.cloneNode(true);
  k.className='jij vlieg';k.setAttribute('aria-hidden','true');k.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px`;document.body.append(k);
  const X=x+d.left-r.left-r.width/2,Y=y+d.top-r.top-r.height/2;
  k.animate([{transform:'none',opacity:1},{transform:`translate(${X*.5}px,${Y*.7}px) scale(.8) rotate(-4deg)`,opacity:1,offset:.55},{transform:`translate(${X}px,${Y}px) scale(.12) rotate(6deg)`,opacity:.2}],{duration:620,easing:'cubic-bezier(.5,0,.4,1)'}).finished.finally(()=>k.remove())};
const kies=async(jij,zij)=>{
  if(bezig)return;bezig=true;haal();
  const nu=RONDES[ronde++],toets=keuze.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
  keuze.replaceChildren();stap('wacht');
  const p=bericht(jij,'jij');await wacht(260);vlieg(p);
  await giet(ronde);await zegt(zij);await wacht(650);await zegt(nu.vraag);
  if(document.body.dataset.stap!=='wacht')return;
  if(ronde<RONDES.length)toonKeus();else toonMail();
  if(toets)(keuze.querySelector('button')||$('mail'))?.focus({preventScroll:true})};
$('direct').onclick=()=>{bezig=true;toonMail();$('mail')?.focus()};
/* aangemeld (inschrijven.js zet dan .klaar neer): nog één keer siroop */
new MutationObserver((l,o)=>{if(!document.querySelector('.klaar'))return;o.disconnect();giet(3).then(()=>zegt(KLAAR))}).observe(lijst.parentElement,{childList:true});
setTimeout(toonKeus,stil?0:700);
}
