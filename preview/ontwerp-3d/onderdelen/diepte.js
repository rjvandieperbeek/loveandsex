/* Diepte op account en dashboard: de foto in twee lagen (persoon en kamer) die een paar pixels langs elkaar schuiven, en een sleutel die licht kantelt.
   Voegt alleen beeld toe. De formulieren, het slot en de knoppen blijven van account.js en dashboard.js. */
{
const $=s=>document.querySelector(s),foto=$('#photo')||$('#face'),stil=matchMedia('(prefers-reduced-motion:reduce)');
const vak=document.createElement('div');vak.className='dl';vak.setAttribute('aria-hidden','true');
const ruimte=new Image,lijf=new Image;ruimte.className='dl-ruimte';lijf.className='dl-lijf';ruimte.alt=lijf.alt='';vak.append(ruimte,lijf);foto.after(vak);
const lagen=()=>{
  const n=(foto.getAttribute('src')||'').match(/([a-z]+(?:-[a-z]+)?)-(?:640|1086)\.webp$/)?.[1];if(!n||vak.dataset.van===n)return;
  vak.dataset.van=n;vak.classList.remove('er');ruimte.src=`images/avond/${n}-ruimte.webp`;lijf.src=`images/avond/${n}-lijf.webp`;
  Promise.all([ruimte.decode(),lijf.decode()]).then(()=>{if(vak.dataset.van===n){vak.classList.add('er');document.documentElement.classList.add('lagen')}}).catch(()=>document.documentElement.classList.remove('lagen'));
};
new MutationObserver(lagen).observe(foto,{attributes:true,attributeFilter:['src']});lagen();

const muis=matchMedia('(hover:hover) and (pointer:fine)'),wortel=document.documentElement;
let dx=0,dy=0,x=0,y=0,loopt=0;
const stap=()=>{x+=(dx-x)*.07;y+=(dy-y)*.07;wortel.style.setProperty('--mx',x.toFixed(3));wortel.style.setProperty('--my',y.toFixed(3));loopt=Math.abs(dx-x)+Math.abs(dy-y)>.004?requestAnimationFrame(stap):0};
addEventListener('pointermove',e=>{if(!muis.matches||stil.matches||e.pointerType!=='mouse')return;dx=e.clientX/innerWidth*2-1;dy=e.clientY/innerHeight*2-1;loopt||=requestAnimationFrame(stap)});

/* De cijfers rollen mee als er aan een ring wordt gedraaid */
const vakjes=[...document.querySelectorAll('.ring input')],oud=new Map(vakjes.map(i=>[i,i.value]));
const kijk=()=>requestAnimationFrame(()=>{for(const i of vakjes)if(i.value!==oud.get(i)){
  const op=+i.value>+oud.get(i),typt=document.activeElement===i;oud.set(i,i.value);
  if(!stil.matches&&!document.getElementById('na').disabled&&!typt&&i.value)i.animate([{transform:`translateY(${op?20:-20}px) rotateX(${op?-50:50}deg)`,opacity:.2},{transform:'none',opacity:1}],{duration:190,easing:'cubic-bezier(.2,.8,.3,1)'});
}});
if(vakjes.length)for(const t of ['click','input','pointermove','pointerup','wheel','keyup'])$('#dial').addEventListener(t,kijk,{passive:true});
}
