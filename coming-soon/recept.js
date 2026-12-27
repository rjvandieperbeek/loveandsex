/* "Het recept": hartjes vallen langs Sophie, en daarna vertelt het scrollen het verhaal.
   De beelden in recept/ zijn zelf gemaakt in 3D: h = heel hartje, p = plakje, b = berg met honing, j = pot.
   Zonder JavaScript staan de teksten en het formulier er gewoon. */
{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const kalm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const klem=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),tussen=(v,a,b)=>klem((v-a)/(b-a)),zacht=t=>t*t*(3-2*t);
const reeks=(n,aantal)=>Array.from({length:aantal},(_,i)=>`coming-soon/recept/${n}${String(i).padStart(2,'0')}.webp`);
const beeld={};
const laad=(n,aantal)=>beeld[n]||=reeks(n,aantal).map(src=>{const i=new Image();i.decoding='async';i.src=src;return i});
const klaar=i=>i&&i.complete&&i.naturalWidth>0;
/* Ontbreekt een beeld nog, dan pakt hij het dichtstbijzijnde dat er wel is */
const pak=(n,k)=>{const r=beeld[n];if(!r)return null;k=klem(Math.round(k),0,r.length-1);for(let d=0;d<r.length;d++){if(klaar(r[k-d]))return r[k-d];if(klaar(r[k+d]))return r[k+d]}return null};
const doek=c=>{const x=c.getContext('2d'),m={c,x,w:0,h:0};new ResizeObserver(()=>{const d=Math.min(2,devicePixelRatio||1);m.w=c.clientWidth;m.h=c.clientHeight;c.width=m.w*d;c.height=m.h*d;x.setTransform(d,0,0,d,0,0);m.teken?.()}).observe(c);return m};
laad('h',24);laad('w',8);
const rest=()=>{laad('p',24);laad('b',36);laad('j',34)};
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
    for(const o of L){o.y+=o.v*dt*(1+vaart);if(o.y>1.25)o.y=-.3;const i=pak(n,n==='h'?(o.d+t*o.t)%24:(o.d/3+t*o.t/3)%8);if(!i)continue;const s=o.s*B*(n==='h'?.9:1.1);c.save();c.translate(o.x*w,o.y*h);c.rotate(o.k+Math.sin(t*.6+o.d)*.25);c.drawImage(i,-s/2,-s/2,s,s);c.restore()}};
  const stap=ms=>{lus=requestAnimationFrame(stap);const dt=Math.min(.05,(ms-was)/1000||0),t=ms/1000;was=ms;
    vaart+=(Math.min(6,Math.abs(scrollY-sy)*.25)-vaart)*.12;sy=scrollY;x+=(mx-x)*.05;
    regen(achter,A,'h',dt,t);regen(voor,S,'h',dt,t);regen(voor,V,'w',dt,t,true);
    const wx=x*10+Math.sin(t/3.1)*5,wy=Math.sin(t/2.3)*3,s=Math.max(0,scrollY);
    kamer.style.transform=`translate(${-wx*.7}px,${s*.16-wy*.5}px) scale(1.06)`;los.style.transform=`translate(${wx}px,${s*.05+wy}px) scale(1.035)`};
  if(kalm){const stil=()=>regen(achter,A,'h',0,3);achter.teken=stil;Promise.all(beeld.h.map(i=>i.decode().catch(()=>{}))).then(stil)}
  else new IntersectionObserver(e=>{cancelAnimationFrame(lus);if(e.at(-1).isIntersecting)lus=requestAnimationFrame(stap)}).observe(begin);
}

/* 2. Het verhaal. p loopt van 0 tot 1 over de hele sectie */
const film=$('.recept'),podium=doek($('.podium canvas')),woord=$$('.woorden h2'),zin=$$('.stappen p'),punt=$$('.stappen li');
/* Grote hartjes: plek (x en y als deel van het podium), grootte, draaiing en wanneer ze binnenvallen */
const GROOT=[
  {x:.14,y:.3,s:.42,k:-.35,d:3,t:.10},{x:.86,y:.36,s:.5,k:.4,d:20,t:.07},{x:.5,y:.5,s:1,k:-.12,d:22.5,t:0},
  {x:.2,y:.68,s:.56,k:.3,d:21,t:.04},{x:.82,y:.7,s:.4,k:-.4,d:4,t:.12},{x:.48,y:.22,s:.26,k:.2,d:6,t:.14}
];
const STAP=[.27,.5,.74];
let p=0,doel=0,lus=0,stap=-1;
const teken=()=>{
  const{x:c,w:W,h:H}=podium;if(!W)return;c.clearRect(0,0,W,H);const t=performance.now()/1000,breed=W>820;
  /* pot en berg staan achter de vallende hartjes */
  const pot=tussen(p,.74,.98),berg=tussen(p,.29,.49),honing=tussen(p,.52,.7),weg=zacht(tussen(p,.73,.79));
  if(p>.28&&weg<1){const i=pak('b',p<.51?berg*23:23+honing*12);if(i){const b=breed?Math.min(W*.74,H*1.25):W*1.2,h=b*594/900;c.globalAlpha=1-weg;const y=H*(breed?.8:.745)-h*.84+weg*H*.35;c.drawImage(i,(W-b)/2,y,b,h);
    /* de straal honing komt van buiten beeld */
    if(honing>0&&honing<.84&&y>0)c.drawImage(i,0,1,i.naturalWidth,1,(W-b)/2,0,b,y+1);c.globalAlpha=1}}
  if(pot>0){const i=pak('j',zacht(tussen(p,.76,.965))*33);if(i){const h=Math.min(H*(breed?.78:.72),W*1.42),b=h*580/840,op=zacht(tussen(p,.74,.8));c.globalAlpha=op;c.drawImage(i,(W-b)/2,H*(breed?.93:.885)-h*.86+(1-op)*H*.12,b,h);c.globalAlpha=1}}
  if(p<.42){
    const maat=breed?H*.42:W*.62,snij=tussen(p,.2,.255);
    for(const o of GROOT){
      const inn=1-(1-tussen(p,-.12+o.t*.6,.06+o.t*.75))**3,uit=tussen(p,.265+o.t*.35,.4+o.t*.35)**2;
      const s=o.s*maat,x=(.5+(o.x-.5)*(breed?.78:1.04))*W,y=o.y*H-(1-inn)*H*1.1+uit*H*1.3+(kalm?0:Math.sin(t*.9+o.d)*H*.008)-p*H*.12*o.s;
      const draai=(o.d+p*12-(1-inn)*16+(kalm?0:Math.sin(t*.5+o.d)*1.2)+240)%24,heel=pak('h',draai),plak=pak('p',draai);
      /* op weg naar beneden lossen ze op, zodat de tekst leesbaar blijft */
      c.save();if(uit>0)c.globalAlpha=1-tussen(y/H,.66,.84)*tussen(uit,0,.15);c.translate(x,y);c.rotate(o.k+(1-inn)*1.2+uit*o.k*3);
      /* het snijden: van boven naar beneden wordt het hele hartje een plakje */
      const q=zacht(tussen(snij,o.t*2,o.t*2+.7)),r=-s*.46+q*s*.92;
      if(q<1&&heel){c.save();c.beginPath();c.rect(-s,q?r:-s,s*2,s*2);c.clip();c.drawImage(heel,-s/2,-s/2,s,s);c.restore()}
      if(q>0&&plak){c.save();c.beginPath();c.rect(-s,-s,s*2,q<1?r+s:s*2);c.clip();c.drawImage(plak,-s/2,-s/2,s,s);c.restore()}
      if(q>0&&q<1){const g=c.createLinearGradient(-s*.55,0,s*.55,0);g.addColorStop(0,'rgba(255,225,160,0)');g.addColorStop(.5,'rgba(255,236,190,1)');g.addColorStop(1,'rgba(255,225,160,0)');c.fillStyle=g;c.fillRect(-s*.55,r-1,s*1.1,2)}
      c.restore();
    }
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
