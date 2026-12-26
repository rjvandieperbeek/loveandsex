/* Diepte: schuift de lagen van de banner een paar pixels mee met de muis en laat kaarten licht kantelen.
   Raakt geen enkel spel aan: alleen .hero, .p.on (personages) en .kaart (prijzen). Staat uit bij minder beweging, databesparing en zwakke apparaten. */
{
const muis=matchMedia('(hover:hover) and (pointer:fine) and (min-width:1001px)');
const stil=matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData||(navigator.deviceMemory&&navigator.deviceMemory<4);
const hero=document.querySelector('.hero');
const beweeg={x:0,y:0};window.LAS_DIEPTE=beweeg;
if(!stil){
  let dx=0,dy=0,loopt=0;
  const stap=()=>{beweeg.x+=(dx-beweeg.x)*.07;beweeg.y+=(dy-beweeg.y)*.07;hero.style.setProperty('--mx',beweeg.x.toFixed(3));hero.style.setProperty('--my',beweeg.y.toFixed(3));
    loopt=Math.abs(dx-beweeg.x)+Math.abs(dy-beweeg.y)>.004?requestAnimationFrame(stap):0};
  hero.addEventListener('pointermove',e=>{if(!muis.matches)return;const r=hero.getBoundingClientRect();dx=((e.clientX-r.left)/r.width-.5)*2;dy=((e.clientY-r.top)/r.height-.5)*2;loopt||=requestAnimationFrame(stap)});
  hero.addEventListener('pointerleave',()=>{dx=dy=0;loopt||=requestAnimationFrame(stap)});
  /* Kantelen, hooguit 5 graden */
  let nu=null;const los=()=>{nu?.style.removeProperty('--kx');nu?.style.removeProperty('--ky');nu=null};
  for(const vak of document.querySelectorAll('#stage,#prijzen')){
    vak.addEventListener('pointermove',e=>{if(!muis.matches)return;const k=e.target.closest('.p.on,.kaart');if(k!==nu)los();if(!k)return;nu=k;const r=k.getBoundingClientRect();
      k.style.setProperty('--ky',(((e.clientX-r.left)/r.width-.5)*10).toFixed(2)+'deg');k.style.setProperty('--kx',(((e.clientY-r.top)/r.height-.5)*-7).toFixed(2)+'deg')});
    vak.addEventListener('pointerleave',los);
  }
  /* Het echte 3D-hart: alleen op een computer met muis, en pas als de pagina rustig is */
  if(muis.matches)addEventListener('load',()=>(window.requestIdleCallback||setTimeout)(()=>{const s=document.createElement('script');s.src=document.body.dataset.d3+'hart.min.js';document.body.append(s)},{timeout:2500}));
}
}
