import{T,$,V}from'./gedeeld.js';import{telefoon}from'./telefoon.js';
const doos=$('.banner'),gl=$('#gl'),eigen=devicePixelRatio||1;
/* scherpte: op een gewoon beeldscherm rekenen we dubbel zo fijn, op een iPhone de volle drie */
const laagst=Math.min(2,Math.max(1.5,eigen));let dpr=eigen<2?2:Math.min(eigen,3),r,nu=null,vorig=0,traag=16,n=0;
const maat=()=>{const b=doos.getBoundingClientRect();r.setPixelRatio(dpr);r.setSize(b.width,b.height,false);nu.maat(b.width,b.height)};
let zichtbaar=true;new IntersectionObserver(e=>{zichtbaar=e[0].isIntersecting}).observe(doos);
const lus=q=>{requestAnimationFrame(lus);if(document.hidden||!zichtbaar){vorig=q;return}const d=q-vorig;vorig=q;if(d<=0)return;const k=Math.min(4,Math.ceil(d/34)),e=Math.min(d/1000/k,1/24);for(let i=0;i<k;i++){V.blind=i<k-1;nu.F(e)}
 n++;if(n>60&&d<400){traag=traag*.96+d*.04;const vloer=traag>70?1:laagst;if(traag>30&&dpr>vloer){dpr=Math.max(vloer,dpr-.5);traag=16;n=0;maat()}}};
const plat=()=>{doos.classList.add('geen','klaar');const i=$('.stilfoto');$('.sub',doos).textContent='Acht verzonnen AI‑personages. Begin gewoon bij Sophie.';i.src=i.dataset.src;i.hidden=false};
(async()=>{try{r=new T.WebGLRenderer({canvas:gl,antialias:true,powerPreference:'high-performance'})}catch(e){plat();return}
 await Promise.all(['500 40px "DM Sans"','500 40px "Playfair Display"'].map(f=>document.fonts.load(f).catch(()=>0)));
 try{nu=await telefoon(r)}catch(e){plat();return}maat();nu.opnieuw();
 doos.addEventListener('pointerdown',e=>{if(!e.button)nu.neer(e)});addEventListener('pointermove',e=>nu.beweeg(e));for(const s of['pointerup','pointercancel'])addEventListener(s,e=>nu.los(e));
 doos.addEventListener('keydown',e=>{if(/Arrow(Left|Right)/.test(e.key))nu.draai(e.key==='ArrowRight'?1:-1)});
 const ro=new ResizeObserver(maat);ro.observe(doos);ro.observe($(".tekst",doos),{box:"border-box"});doos.classList.add('klaar');requestAnimationFrame(lus)})();
