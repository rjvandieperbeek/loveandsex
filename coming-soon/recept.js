/* "Het recept": hartjes vallen langs Sophie, en daarna vertelt het scrollen het verhaal.
   De beelden in recept/: hart = de foto van het hart, f = het filmpje met de honing (groen weggehaald), j = pot in 3D.
   Zonder JavaScript staan de teksten en het formulier er gewoon. */
{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const kalm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const klem=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),tussen=(v,a,b)=>klem((v-a)/(b-a)),zacht=t=>t*t*(3-2*t);
const reeks=(n,aantal)=>Array.from({length:aantal},(_,i)=>`coming-soon/recept/${n}${String(i).padStart(2,'0')}.webp`);
const beeld={},foto=n=>{const i=new Image();i.src=`coming-soon/recept/${n}.webp`;return i};
const hart=foto('hart'),klein=foto('hart-klein'),wazig=foto('hart-wazig');
const laad=(n,aantal)=>beeld[n]||=reeks(n,aantal).map(src=>{const i=new Image();i.decoding='async';i.src=src;return i});
const klaar=i=>i&&i.complete&&i.naturalWidth>0;
/* Ontbreekt een beeld nog, dan pakt hij het dichtstbijzijnde dat er wel is */
const pak=(n,k)=>{const r=beeld[n];if(!r)return null;k=klem(Math.round(k),0,r.length-1);for(let d=0;d<r.length;d++){if(klaar(r[k-d]))return r[k-d];if(klaar(r[k+d]))return r[k+d]}return null};
const doek=c=>{const x=c.getContext('2d'),m={c,x,w:0,h:0};new ResizeObserver(()=>{const d=Math.min(2,devicePixelRatio||1);m.w=c.clientWidth;m.h=c.clientHeight;c.width=m.w*d;c.height=m.h*d;x.setTransform(d,0,0,d,0,0);m.teken?.()}).observe(c);return m};
const rest=()=>{laad('f',80);laad('j',34)};
if(document.readyState==='complete')rest();else addEventListener('load',rest);

/* 1. Vallende hartjes: achter Sophie langs, en een paar onscherp vlak voor de lens */
const begin=$('.begin'),achter=doek($('.sophie .val')),voor=doek($('.val.voor')),kamer=$('.kamer'),los=$('.los');
{
  let z=11;const r=()=>(z=z*16807%2147483647)/2147483647;
  const A=Array.from({length:11},(_,i)=>({x:(i+.5)/11+(r()-.5)*.08,y:r(),s:.13+r()*.1,v:.05+r()*.04,d:r()*24,t:6+r()*8,k:(r()-.5)*.8}));
  /* de voorste blijven aan de zijkanten, zodat ze niet over haar gezicht vallen */
  const V=[[.03,.1,.3],[.95,.55,.36],[.9,.02,.2],[.08,.72,.22]].map(([x,y,s])=>({x,y,s,v:.1+r()*.05,d:r()*24,t:4+r()*4,k:(r()-.5)*.9}));
  const S=[[.05,.3,.12],[.9,.75,.15],[.97,.2,.1],[.13,.9,.1],[.82,.05,.09],[.02,.62,.14]].map(([x,y,s])=>({x,y,s,v:.09+r()*.05,d:r()*24,t:5+r()*6,k:(r()-.5)*.9}));
  let lus=0,was=0,mx=0,x=0,vaart=0,sy=scrollY;
  if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1},{passive:true});
  const regen=(m,L,n,dt,t,extra)=>{const{x:c,w,h}=m,B=Math.min(w,h*.9);if(!extra)c.clearRect(0,0,w,h);
    for(const o of L){o.y+=o.v*dt*(1+vaart);if(o.y>1.25)o.y=-.3;const i=n==='h'?klein:wazig;if(!klaar(i))continue;const s=o.s*B*(n==='h'?.9:1.1);c.save();c.translate(o.x*w,o.y*h);c.rotate(o.k*.7+Math.sin(t*.6+o.d)*.3);c.drawImage(i,-s/2,-s/2,s,s);c.restore()}};
  const stap=ms=>{lus=requestAnimationFrame(stap);const dt=Math.min(.05,(ms-was)/1000||0),t=ms/1000;was=ms;
    vaart+=(Math.min(6,Math.abs(scrollY-sy)*.25)-vaart)*.12;sy=scrollY;x+=(mx-x)*.05;
    regen(achter,A,'h',dt,t);regen(voor,S,'h',dt,t);regen(voor,V,'w',dt,t,true);
    const wx=x*10+Math.sin(t/3.1)*5,wy=Math.sin(t/2.3)*3,s=Math.max(0,scrollY);
    kamer.style.transform=`translate(${-wx*.7}px,${s*.16-wy*.5}px) scale(1.06)`;los.style.transform=`translate(${wx}px,${s*.05+wy}px) scale(1.035)`};
  if(kalm){const stil=()=>regen(achter,A,'h',0,3);achter.teken=stil;klein.decode().then(stil,()=>{})}
  else new IntersectionObserver(e=>{cancelAnimationFrame(lus);if(e.at(-1).isIntersecting)lus=requestAnimationFrame(stap)}).observe(begin);
}

/* 2. Het verhaal. p loopt van 0 tot 1 over de hele sectie */
const film=$('.recept'),podium=doek($('.podium canvas')),woord=$$('.woorden h2'),zin=$$('.stappen p'),punt=$$('.stappen li');
/* Onscherpe hartjes om het grote hart heen: plek (deel van het podium), grootte, draaiing en wanneer ze binnenvallen */
const OM=[{x:.09,y:.26,s:.24,k:-.4,t:.1},{x:.91,y:.6,s:.3,k:.45,t:.07},{x:.8,y:.16,s:.15,k:.3,t:.14}];
const STAP=[.27,.5,.76];
let p=0,doel=0,lus=0,stap=-1;
const teken=()=>{
  const{x:c,w:W,h:H}=podium;if(!W)return;c.clearRect(0,0,W,H);const t=performance.now()/1000,breed=W>820;
  const maat=Math.min(breed?H*.62:W*.92,H*.56),lang=breed?H*.53:W*.9,zweef=(o,h)=>kalm?0:Math.sin(t*.9+o)*H*h;
  /* de pot komt als laatste, van onderaf */
  const pot=tussen(p,.76,.98);
  if(pot>0){const i=pak('j',zacht(tussen(p,.78,.965))*33);if(i){const h=Math.min(H*(breed?.78:.72),W*1.42),b=h*580/840,op=zacht(tussen(p,.77,.83));c.globalAlpha=op;c.drawImage(i,(W-b)/2,H*(breed?.93:.885)-h*.86+(1-op)*H*.12,b,h);c.globalAlpha=1}}
  /* het hart van het filmpje valt binnen en krijgt honing; 620 x 848 beeldpunten, het hart zelf is 550 breed */
  const komt=1-(1-tussen(p,.255,.35))**3,gaat=zacht(tussen(p,.735,.8));
  if(komt>0&&gaat<1){
    const f=klem(tussen(p,.33,.735)*79,0,79),i=pak('f',Math.floor(f)),b=Math.min(lang,H*.55)*(1+gaat*.12),s=b/620,h=848*s;
    if(i){const x=(W-b)/2,y=H*(breed?.6:.485)-405*s-(1-komt)*H*1.05+zweef(1,.005)*(1-tussen(p,.33,.38));
      c.save();c.globalAlpha=1-gaat;c.translate(W/2,y+405*s);c.rotate((1-komt)*-.5);c.translate(-W/2,-y-405*s);
      c.drawImage(i,x,y,b,h);
      /* zachte overgang naar het volgende beeld van het filmpje */
      const j=pak('f',Math.floor(f)+1);if(j&&j!==i&&f%1>.02){c.globalAlpha=(1-gaat)*(f%1);c.drawImage(j,x,y,b,h);c.globalAlpha=1-gaat}
      /* de straal honing komt van buiten beeld */
      if(y>0&&komt===1)c.drawImage(i,0,6,i.naturalWidth,1,x,0,b,y+6*s);
      c.restore()}
  }
  /* het grote natte hart, met onscherpe hartjes eromheen; ze vallen naar beneden weg */
  if(p<.44){
    const val=(i,o,s,x,y0)=>{if(!klaar(i))return;const inn=1-(1-tussen(p,-.12+o.t*.6,.06+o.t*.75))**3,uit=tussen(p,.235+o.t*.4,.34+o.t*.4)**2,y=y0-(1-inn)*H*1.1+uit*H*1.2+zweef(o.t*40,.008)-p*H*.1*o.s;
      c.save();c.globalAlpha=1-tussen(y/H,.62,.84)*tussen(uit,0,.12);c.translate(x,y);c.rotate(o.k+(1-inn)*1.1+uit*o.k*4+(kalm?0:Math.sin(t*.5+o.t*30)*.05));c.drawImage(i,-s/2,-s/2,s,s);c.restore()};
    for(const o of OM)val(wazig,o,o.s*maat,(.5+(o.x-.5)*(breed?.8:1.02))*W,o.y*H);
    val(hart,{k:-.06,t:0,s:.6},maat*1.04,W/2,H*(breed?.53:.5));
  }
  const n=p<STAP[0]?0:p<STAP[1]?1:p<STAP[2]?2:3;
  if(n!==stap){stap=n;film.dataset.stap=n;zin.forEach((e,i)=>e.classList.toggle('nu',i===n));punt.forEach((e,i)=>e.classList.toggle('nu',i===n))}
  const R=[-.2,...STAP,1.3];
  woord.forEach((e,i)=>{const op=tussen(p,R[i]-.01,R[i]+.035)*(1-tussen(p,R[i+1]-.04,R[i+1]-.005));e.style.opacity=op;e.style.transform=`translateY(${(1-tussen(p,R[i]-.01,R[i]+.05))*40-tussen(p,R[i+1]-.05,R[i+1])*40}px)`});
};
podium.teken=teken;
const meet=()=>{const r=film.getBoundingClientRect();doel=klem(-r.top/(r.height-innerHeight),-.12,1);if(r.top>0)doel=-klem(r.top/innerHeight)*.12};
const lusje=()=>{lus=requestAnimationFrame(lusje);meet();p+=(doel-p)*(kalm?1:.16);if(Math.abs(doel-p)<.0004)p=doel;teken()};
new IntersectionObserver(e=>{cancelAnimationFrame(lus);if(e.at(-1).isIntersecting){meet();lus=requestAnimationFrame(lusje)}}).observe(film);
}
