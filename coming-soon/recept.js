/* "Het recept": één hart loopt door het hele verhaal. Het zweeft voor Sophie, wordt groot, krijgt honing en valt in de pot.
   De beelden in recept/: hart = de foto, h = hetzelfde hart terwijl de honing eroverheen loopt, j = de pot die zich vult.
   Zonder JavaScript staan de teksten en het formulier er gewoon. */
{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const kalm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const klem=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),tussen=(v,a,b)=>klem((v-a)/(b-a)),zacht=t=>t*t*(3-2*t),meng=(a,b,t)=>a+(b-a)*t;
const HONING=64,POT=29,reeks=(n,aantal)=>Array.from({length:aantal},(_,i)=>`coming-soon/recept/${n}${String(i).padStart(2,'0')}.webp`);
const beeld={},hart=new Image();hart.src='coming-soon/recept/hart.webp';
const laad=(n,aantal)=>beeld[n]||=reeks(n,aantal).map(src=>{const i=new Image();i.decoding='async';i.src=src;return i});
const klaar=i=>i&&i.complete&&i.naturalWidth>0;
/* Ontbreekt een beeld nog, dan pakt hij het dichtstbijzijnde dat er wel is */
const pak=(n,k)=>{const r=beeld[n];if(!r)return null;k=klem(Math.round(k),0,r.length-1);for(let d=0;d<r.length;d++){if(klaar(r[k-d]))return r[k-d];if(klaar(r[k+d]))return r[k+d]}return null};
const doek=c=>{const x=c.getContext('2d'),m={c,x,w:0,h:0};new ResizeObserver(()=>{const d=Math.min(2,devicePixelRatio||1);m.w=c.clientWidth;m.h=c.clientHeight;c.width=m.w*d;c.height=m.h*d;x.setTransform(d,0,0,d,0,0);vuil=true}).observe(c);return m};
let vuil=true;
/* de honing na het laden van de pagina, de pot pas als iemand echt gaat scrollen: dat scheelt data */
const rest=()=>{laad('h',HONING);if(scrollY>40)laad('j',POT);else addEventListener('scroll',()=>laad('j',POT),{once:true,passive:true})};
if(document.readyState==='complete')rest();else addEventListener('load',rest);

const begin=$('.begin'),sophie=$('.sophie'),kamer=$('.kamer'),los=$('.los'),film=$('.recept'),voor=doek($('.hartdoek')),achter=doek($('.podium canvas'));
const warm=$('.warm'),woord=$$('.woorden h2'),zin=$$('.stappen p'),punt=$$('.stappen li');
const STAP=[.25,.47,.74];

/* De straal honing: een strook met de kleuren van echte honing, die in dunne plakjes wordt getekend zodat hij kan bewegen */
const strook=document.createElement('canvas');strook.width=80;strook.height=1;
{const c=strook.getContext('2d'),g=c.createLinearGradient(0,0,80,0);
[[0,'rgba(92,40,4,.0)'],[.05,'rgba(104,48,6,.95)'],[.13,'#c57a22'],[.2,'#ffd997'],[.27,'#d98d2e'],[.42,'#a9540b'],[.6,'#b9630f'],[.72,'#df9433'],[.8,'#ffe3ad'],[.86,'#cf8327'],[.95,'rgba(104,48,6,.95)'],[1,'rgba(92,40,4,0)']].forEach(([a,k])=>g.addColorStop(a,k));c.fillStyle=g;c.fillRect(0,0,80,1)}
const straal=(c,cx,y0,y1,b,t,land)=>{
  const L=y1-y0;if(L<4)return;
  for(let y=y0;y<y1;y+=2){
    const onder=y1-y,u=tussen(y,0,y1),kop=Math.sqrt(klem(1-(1-klem(onder/(b*.55)))**2)),plas=1+(land?1.15:.25)*tussen(onder,b*1.7,b*.2)**2,br=b*(1.12-.34*u+.035*Math.sin(y*.045-t*3.2))*plas*kop*(y0>0?Math.sqrt(tussen(y,y0,y0+b*5)):1);
    const x=cx+Math.sin(y*.011+t*.9)*b*.16*(1-u*.5)*(1-tussen(onder,b*2,0));
    c.drawImage(strook,0,0,80,1,x-br/2,y,br,2.6);
  }
};

let p=0,doelP=0,b=0,doelB=0,mx=0,muis=0,stap=-1,lus=0;
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{muis=e.clientX/innerWidth*2-1},{passive:true});

const teken=()=>{
  const{x:c,w:W,h:H}=voor,a=achter.x;if(!W)return;
  const t=kalm?0:performance.now()/1000,breed=W>820;c.clearRect(0,0,W,H);a.clearRect(0,0,achter.w,achter.h);
  const groot=breed?H*.53:Math.min(W*.9,H*.49),mid=H*(breed?.6:.52);

  /* pot: vult zich met harten, daarna draait het deksel erop */
  const op=zacht(tussen(p,.72,.785)),ph=Math.min(H*(breed?.8:.74),W*1.62),pb=ph*620/900,py=H*(breed?.93:.875)-ph*.84+(1-op)*H*.16,mond=py+ph*.283;
  if(op>0){const i=pak('j',tussen(p,.795,.96)*(POT-1));if(i){a.globalAlpha=op;a.drawImage(i,(achter.w-pb)/2,py,pb,ph);a.globalAlpha=1}}

  /* waar het hart is: voor Sophie, dan groot in het midden, dan in de pot */
  const z=zacht(b),val=tussen(p,.735,.8);
  let s=meng(breed?Math.min(W*.15,H*.27):Math.min(W*.33,H*.165),groot,z)*(1+.05*tussen(p,0,.7)),x=meng(W*(breed?.57:.8),W/2,z),y=meng(H*(breed?.77:.44),mid,z),k=meng(.16,-.03,z);
  y+=Math.sin(t*.95)*H*.006*(1-.6*z);k+=Math.sin(t*.6)*.035*(1-.5*tussen(p,.2,.27));x+=mx*meng(14,8,z);
  if(val>0){const q=zacht(tussen(val,0,.62));s=meng(s,pb*.19,q);y=meng(y,mond-pb*.2,q)+tussen(val,.6,1)**2*pb*.42;k+=q*.5}
  const honing=tussen(p,.285,.7),hh=s*.985,top=y-hh/2,inkeping=top+hh*.17;

  /* honing van boven, achter het hart langs in de inkeping */
  if(p>.245&&p<.72){const kop=tussen(p,.245,.292)**1.6,staart=tussen(p,.665,.712)**1.6,x0=W/2+(x-W/2);straal(a,x0-s*.012,Math.max(-20,staart*(inkeping+30)),kop*(inkeping+s*.05),s*.082,t,kop===1)}
  warm.style.opacity=zacht(tussen(p,.27,.6))*(1-tussen(p,.72,.8));

  if(val<1){
    c.save();
    if(val>0){c.beginPath();c.rect(0,0,W,mond+pb*.012);c.clip()}
    c.translate(x,y);c.rotate(k);
    /* voor Sophie geeft het hart een zachte schaduw */
    if(b<.8){c.shadowColor=`rgba(20,3,6,${.6*(1-b/.8)})`;c.shadowBlur=s*.45;c.shadowOffsetY=s*.24}
    const f=honing*(HONING-1),i=honing>0?pak('h',Math.floor(f)):null;
    if(i){c.drawImage(i,-s/2,-hh/2,s,hh);const j=pak('h',Math.floor(f)+1);if(j!==i&&f%1>.02){c.globalAlpha=f%1;c.drawImage(j,-s/2,-hh/2,s,hh);c.globalAlpha=1}}
    if(!i||honing<.03){if(klaar(hart)){c.globalAlpha=i?1-honing/.03:1;c.drawImage(hart,-s/2,-hh/2,s,hh);c.globalAlpha=1}}
    c.restore();
    /* druppels honing die van de punt vallen */
    const laatste=pak('h',HONING-1);
    if(!kalm&&honing>.72&&val===0&&laatste)for(const d of[0,.5]){const q=(t/2.6+d)%1,n=laatste.naturalWidth,m=laatste.naturalHeight,g=s*.05*Math.min(1,q*6),yy=y+hh*.485+q*q*H*(breed?.2:.09);
      c.save();c.globalAlpha=tussen(honing,.72,.8)*(1-tussen(q,.55,.95));c.translate(x-hh*.485*Math.sin(k)-s*.004,yy);c.beginPath();c.moveTo(0,-g*1.05);c.bezierCurveTo(g*.12,-g*.45,g*.46,-g*.2,g*.44,g*.16);c.arc(0,g*.16,g*.44,0,Math.PI);c.bezierCurveTo(-g*.46,-g*.2,-g*.12,-g*.45,0,-g*1.05);c.clip();
      c.drawImage(laatste,n*.455,m*.915,n*.075,m*.078,-g*.5,-g*1.05,g,g*1.68);c.restore()}
    c.globalAlpha=1;
  }

  /* Sophie dooft langzaam uit terwijl het hart naar voren komt */
  sophie.style.opacity=1-.9*tussen(b,.25,.95);
  const wx=mx*10+Math.sin(t/3.1)*5,wy=Math.sin(t/2.3)*3;
  kamer.style.transform=`translate(${-wx*.7}px,${-wy*.5}px) scale(${1.06+b*.05})`;los.style.transform=`translate(${wx}px,${wy}px) scale(${1.035+b*.09})`;

  const n=p<STAP[0]?0:p<STAP[1]?1:p<STAP[2]?2:3;
  if(n!==stap){stap=n;film.dataset.stap=n;zin.forEach((e,i)=>e.classList.toggle('nu',i===n));punt.forEach((e,i)=>e.classList.toggle('nu',i===n))}
  const R=[-.2,...STAP,1.3];
  woord.forEach((e,i)=>{const op=(i?tussen(p,R[i]-.01,R[i]+.035):tussen(b,.72,1))*(1-tussen(p,R[i+1]-.04,R[i+1]-.005));e.style.opacity=op;e.style.transform=`translateY(${(i?1-tussen(p,R[i]-.01,R[i]+.05):1-tussen(b,.72,1))*40-tussen(p,R[i+1]-.05,R[i+1])*40}px)`});
};
const meet=()=>{const r=film.getBoundingClientRect(),top=r.top+scrollY;doelB=klem(scrollY/top);doelP=klem(-r.top/(r.height-innerHeight));return r.bottom>0};
/* het hart schuift mee omhoog als het verhaal voorbij is */
const lusje=()=>{lus=requestAnimationFrame(lusje);const zicht=meet();voor.c.style.visibility=zicht?'':'hidden';if(!zicht)return;
  const v=kalm?1:.17;p+=(doelP-p)*v;b+=(doelB-b)*v;mx+=(muis-mx)*.05;if(Math.abs(doelP-p)<.0003)p=doelP;if(Math.abs(doelB-b)<.0006)b=doelB;teken()};
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(lus);if(!document.hidden)lusje()});
lusje();
}
