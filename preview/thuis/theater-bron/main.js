/* theater.js (met three.js) wordt pas opgehaald als het blok in de buurt komt */
import {W} from './mensen.js';
import {url,avonden} from './beelden.js';
const S=document.querySelector('.stappen');
if(S){const $=q=>S.querySelector(q),$$=q=>[...S.querySelectorAll(q)],stil=matchMedia('(prefers-reduced-motion:reduce)').matches,klem=(x,a,b)=>Math.min(b,Math.max(a,x)),N=W.length,mod=x=>((x%N)+N)%N,naast=matchMedia('(min-width:900px),(min-width:560px) and (max-height:500px)'),smal=()=>!naast.matches;
const doek=$('canvas'),raak=$('.raak'),onder=$('.onder'),knoppen=$$('.tellen button'),naam=$('.wie b'),vraag=$('.vraag'),antw=$('.antwoorden'),veld=$('#jouwnaam'),zin=$('.zin'),nog=$('.nogeen');
let Z=null,warm=false,stap=0,plek=0,wie=0,zicht=false,aan=false,t0=0,muis=0,sleep=null,avond=0,klok=[],eigen='';
const straks=(f,ms)=>klok.push(setTimeout(f,stil?Math.min(ms,30):ms)),leeg=()=>{klok.forEach(clearTimeout);klok=[]};
const kies=n=>{plek=n;const m=mod(n);wie=m;Z?.draai(n*Math.PI/4);const w=W[m];naam.textContent=w.naam;S.style.setProperty('--licht',w.kleur);S.style.setProperty('--diep',w.diep);const g=$('.woorden .goud');g.textContent='Begin met '+w.naam;g.href='kamer.html#'+w.id;borden()};
const borden=()=>{if(!Z)return;Z.loges.forEach((l,i)=>{const eig=i===wie&&stap===3,k=eig?'e'+eigen:'n';if(l.bord===k)return;l.bord=k;eig?Z.schrijf(l.o,'Gereserveerd voor',eigen||'jouw naam'):Z.schrijf(l.o,W[i].naam)})};
/* wie zijn gordijn open heeft */
const doeken=()=>{if(!Z)return;Z.loges.forEach((l,i)=>{l.doel=!aan||!warm?0:stap===1?1:i===wie?1:0})};
/* stap 2 */
const zeg=t=>{vraag.classList.remove('nieuw');void vraag.offsetWidth;vraag.textContent=t;vraag.classList.add('nieuw')};
const HART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3.500 15.300 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700c0 6.100-8.500 11.300-8.500 11.300Z"/></svg>';
const gesprek=()=>{const w=W[wie];zeg(w.vraag);antw.replaceChildren(...w.antw.map(([a,b])=>{const k=document.createElement('button');k.type='button';k.textContent=a;k.onclick=()=>{if(antw.querySelector('.gekozen'))return;antw.querySelectorAll('button').forEach(x=>x.classList.add(x===k?'gekozen':'weg'));k.insertAdjacentHTML('beforeend',HART);straks(()=>zeg(b),800)};return k}))};
/* stap 3 */
veld.oninput=()=>{eigen=veld.value.replace(/[^\p{L}\p{M}' .-]/gu,'').trim().slice(0,18);borden()};veld.onkeydown=e=>{if(e.key==='Enter')veld.blur()};
/* stap 4: doek dicht, nieuwe avond, doek open */
const toon=()=>{const l=Z?.loges[wie],id=W[wie].id,L=avonden[id];zin.textContent=W[wie].zin;$('.avond').textContent=['Vanavond','Morgenavond','Overmorgen'][avond%3];if(!l)return;l.doel=0;straks(()=>{Z.foto(wie,url(`avond-${id}-${L[avond%L.length]}`));l.foto.visible=true;l.mens.visible=l.kamer.visible=false;straks(()=>{l.doel=1},260)},900)};
nog.onclick=()=>{leeg();avond++;toon()};
const terug=()=>Z?.loges.forEach(l=>{l.foto.visible=false;l.mens.visible=l.kamer.visible=true});
const ga=n=>{if(n===stap)return;const oud=stap;stap=n;S.dataset.stap=n;leeg();knoppen.forEach((b,i)=>i===n-1?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));if(oud===4)terug();doeken();borden();if(n===2)gesprek();if(n===4){avond=0;toon()}maat();if(n!==1)raak.style.cursor=''};
const lees=()=>{const r=S.getBoundingClientRect(),h=innerHeight,p=klem(-r.top/(r.height-h),0,.9999)*4;/* het toetsenbord van de telefoon schuift de pagina; blijf dan bij de naam */
 if(document.activeElement===veld&&stap===3){if(p>1.3&&p<3.7)return;veld.blur()}if(r.top<h&&r.bottom>0)ga(1+Math.floor(p));const a=r.top<h*.45&&r.bottom>h*.3;if(a!==aan){aan=a;doeken()}knoppen.forEach((b,i)=>b.style.setProperty('--v',klem(p-i,0,1)*100+'%'))};
/* hoeveel scherm de tekst van deze stap nodig heeft, bepaalt hoe groot de zaal in beeld komt */
const maat=()=>{const h=$(`[data-n="${stap||1}"]`).offsetHeight+$('.tellen').offsetHeight+8+(parseFloat(getComputedStyle($('.onder')).paddingBottom)||0);S.style.setProperty('--hoog',h+'px');Z?.maat(klem((innerHeight-h-34)/innerHeight,.34,1))};
addEventListener('scroll',lees,{passive:true});addEventListener('resize',()=>{maat();lees()});
knoppen.forEach((b,i)=>b.onclick=()=>{const r=S.getBoundingClientRect(),h=innerHeight;scrollTo({top:scrollY+r.top+(r.height-h)*(i+.4)/4,behavior:stil?'instant':'smooth'})});
$('.links').onclick=()=>kies(plek-1);$('.rechts').onclick=()=>kies(plek+1);
let loopt=0;$('.kiesmij').onclick=()=>{if(loopt)return;loopt=1;kies(plek+N+1+Math.floor(Math.random()*(N-1)));setTimeout(()=>loopt=0,900)};
/* draaien door te slepen, of een loge aantikken */
raak.addEventListener('pointerdown',e=>{if(e.button||stap!==1)return;sleep={id:e.pointerId,x:e.clientX,p:plek,ver:false}});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')muis=e.clientX/innerWidth-.5;if(!sleep||e.pointerId!==sleep.id)return;const d=e.clientX-sleep.x;if(Math.abs(d)>7)sleep.ver=true;if(sleep.ver){const n=sleep.p-d/(smal()?innerWidth*.62:innerWidth*.3);Z?.draai(n*Math.PI/4);sleep.n=n}});
const laat=e=>{if(!sleep||e.pointerId!==sleep.id)return;const s=sleep;sleep=null;if(s.ver){let n=Math.round(s.n);const d=e.clientX-s.x;if(n===s.p&&Math.abs(d)>30)n-=Math.sign(d);kies(n)}else if(e.type==='pointerup'){const r=doek.getBoundingClientRect(),i=Z?.raakt(e.clientX-r.left,e.clientY-r.top);if(i!=null){let d=mod(i-plek);if(d>N/2)d-=N;kies(plek+d)}}};
addEventListener('pointerup',laat);addEventListener('pointercancel',laat);
raak.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d&&stap===1){e.preventDefault();kies(plek+d)}});
let vorig=0;const lus=q=>{if(!zicht)return;requestAnimationFrame(lus);const d=Math.min(.05,(q-vorig)/1000||0);Z.tempo(q-vorig);vorig=q;Z.beeld(d,q/1000,stap||1,wie,{muis:stil?0:muis,aan:aan&&warm,stil})};
const begin=async()=>{try{await Promise.race([document.fonts?.load('500 40px "Playfair Display"'),new Promise(r=>setTimeout(r,1500))]);const{maakTheater}=await import('./theater.js');Z=maakTheater(doek,W,smal)}catch(e){S.classList.add('zonder');return}maat();kies(plek);await Z.geladen;Z.beeld(.016,0,stap||1,wie,{aan:false,stil});S.classList.add('klaar');warm=true;doeken();if(stap===4)toon();if(zicht)requestAnimationFrame(lus)};
/* eerst mag de banner laden; daarna halen we het theater vast op, en pas bij het scrollen bouwen we het */
let gestart=false;const start=()=>{if(!gestart){gestart=true;removeEventListener('scroll',nader);begin()}},nader=()=>{if(S.getBoundingClientRect().top<innerHeight*2-8&&scrollY>8)start()};
addEventListener('scroll',nader,{passive:true});nader();new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();start()}}).observe(S);
const vast=()=>setTimeout(()=>{if(!navigator.connection?.saveData)import('./theater.js').catch(()=>{})},1500);document.readyState==='complete'?vast():addEventListener('load',vast,{once:true});
new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!zicht&&Z){zicht=true;vorig=performance.now();requestAnimationFrame(lus)}zicht=v}).observe(S);
kies(0);lees();if(!stap)ga(1);{const o=new ResizeObserver(maat);$$('.woorden>div').forEach(e=>o.observe(e))}}
