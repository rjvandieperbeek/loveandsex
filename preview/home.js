/* Homepage: Sophie achter het doek, de acht, de blind date, Avond voor drie en de prijzen. Alle gesprekken zijn vooraf geschreven. */
{
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],zacht=matchMedia('(prefers-reduced-motion:reduce)').matches,klem=(x,a,b)=>Math.max(a,Math.min(b,x)),wacht=ms=>new Promise(r=>setTimeout(r,zacht?0:ms));
const LAS=window.LAS;
/* Menu */
const burger=$('.burger'),menu=$('#menu'),zetMenu=o=>{document.body.classList.toggle('menuopen',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Menu sluiten':'Menu openen');document.documentElement.style.overflow=o?'hidden':''};
burger.onclick=()=>zetMenu(!document.body.classList.contains('menuopen'));menu.addEventListener('click',e=>{if(e.target.closest('a'))zetMenu(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menuopen')){zetMenu(false);burger.focus()}});

/* 1. Banner */
const banner=$('.banner'),log=$('.log'),keus=$('.keus'),gesprek=$('.gesprek');
const zeg=async(t,w=900)=>{const p=document.createElement('p');p.className='typt';p.innerHTML='<i></i><i></i><i></i>';log.append(p);await wacht(w);p.className='';p.textContent=t;p.style.animation='none'};
/* Een ander begin per moment van de dag, drie antwoorden, echte reactie */
const TALK={
 ochtend:['Goedemorgen. 😊','Ik heb al koffie, jij nog niet. Hoe heb je geslapen?',[
  ['Te kort.','Dan praat ik zachtjes. Wie of wat hield jou wakker? Ik mag nieuwsgierig zijn, het is nog vroeg.'],
  ['Heerlijk. Ik droomde raar.','O, vertel. En de versie die je normaal overslaat graag, niet de nette.'],
  ['Koffie eerst, dan praten.','Verstandig. Ik schuif de mijne naar je toe. Eén slok, dan wil ik antwoorden.']]],
 avond:['Hey... 😊','Fijn dat je er bent. Hoe was je dag, eerlijk antwoord?',[
  ['Beter nu jij er bent.','Oef. Die had je klaarliggen, geef maar toe. Hij werkte wel een beetje.'],
  ['Druk. Ik ben blij dat ik zit.','Dan hoef je even niks. Schoenen uit, telefoon in je hand, ik aan de andere kant. Beter?'],
  ['Vertel eerst over die van jou.','Slim, de vraag terugspelen. Ik ben twee keer verkeerd gelopen en vond een platenzaak. Nu jij.']]],
 nacht:['Nog wakker? 😊','Ik ook. Waar lig jij aan te denken?',[
  ['Aan van alles.','Van alles is een groot woord voor midden in de nacht. Begin met het kleinste. Ik luister.'],
  ['Aan jou, eigenlijk.','Zo. En dat durf je pas na elven te zeggen? Ga door, ik doe alsof ik niet bloos.'],
  ['Ik kan gewoon niet slapen.','Dan blijf ik nog even. Vertel me iets saais, dan maak ik er iets spannends van.']]]
};
const uur=new Date().getHours(),[hoi,vraag,antw]=TALK[uur>=5&&uur<12?'ochtend':uur>=12&&uur<22?'avond':'nacht'];
const klaar=async()=>{if(banner.dataset.stand!=='dicht')return;banner.dataset.stand='open';gesprek.inert=false;await wacht(1500);await zeg(hoi,1000);await wacht(350);await zeg(vraag,1300);await wacht(300);
  antw.forEach(([v,a],i)=>{const b=document.createElement('button');b.type='button';b.textContent=v;b.style.animationDelay=i*90+'ms';b.onclick=async()=>{keus.innerHTML='';if(log.children.length>1)log.firstChild.remove();const p=document.createElement('p');p.className='jij';p.textContent=v;log.append(p);await wacht(500);await zeg(a,1500);await wacht(400);keus.innerHTML=`<a class="goud" href="${LAS.talkLink('sophie')}">Begin de avond met Sophie</a>`;keus.firstChild.focus({preventScroll:true})};keus.append(b)})};
const D=Doek({canvas:$('#doek'),klaar,zacht});if(!D)banner.classList.add('plat');
$('#weg').onclick=()=>{if(D&&!zacht)D.weg();else{klaar();const c=$('#doek');c.style.transition='opacity .5s';c.style.opacity=0;c.style.pointerEvents='none'}};
if(D&&!zacht){setTimeout(()=>D.tik(),2600);setInterval(()=>{if(banner.dataset.stand==='dicht'&&scrollY<80)D.tik()},7000)}

/* 2. De acht */
const C=window.COMPANIONS,acht=$('.acht'),toneel=$('.toneel'),rij=$('.rij'),reus=$('.reus'),over=$('.over'),koppen=$('.koppen'),N=C.length;
rij.innerHTML=C.map((c,i)=>`<figure><img ${i<2||i===N-1?'':'loading="lazy"'} src="thuis/beeld/${c.id}.webp" width="840" height="1120" alt="${i?'':c.name}" draggable="false"></figure>`).join('');
koppen.innerHTML=C.map(c=>`<button type="button" aria-label="${c.name}, ${c.age}" aria-pressed="false"><img src="images/companions/${c.id}-klein.webp" width="46" height="46" alt=""></button>`).join('');
const HART=C.map(c=>LAS.favoriteButton(c));
const F=$$('figure',rij),Kn=$$('button',koppen),rgb=C.map(c=>[1,3,5].map(i=>parseInt(c.color.slice(i,i+2),16)));
let plek=0,doel=0,nu=-1,ra=0,naam=-1;const mod=(a,b)=>((a%b)+b)%b,passen=()=>{const s=innerWidth<821;const n=C[mod(Math.round(plek),N)].name;reus.textContent=n;reus.style.fontSize='100px';const r=document.createRange();r.selectNodeContents(reus);const b=r.getBoundingClientRect().width;reus.style.fontSize=Math.min(100*(innerWidth*(s?.93:.8))/b,acht.clientHeight*(s?.27:.52))+'px'};
const schik=()=>{const s=innerWidth<821,W=innerWidth;F.forEach((f,i)=>{let d=mod(i-plek+N/2,N)-N/2,a=Math.abs(d);if(a>2.2){f.style.visibility='hidden';return}f.style.visibility='';const x=Math.sign(d)*(1-Math.pow(1-Math.min(a,2)/2,1.35))*W*(s?.86:.56),k=1-.36*Math.min(a,1)-.1*Math.max(0,a-1);f.style.transform=`translate3d(${x.toFixed(1)}px,${(-Math.min(a,1)*(s?9:4)).toFixed(1)}%,0) scale(${k.toFixed(3)}) rotate(${(d*(s?2:0)).toFixed(2)}deg)`;f.style.zIndex=10-Math.round(a*3);f.style.filter=a<.02?'':`brightness(${(1-.52*Math.min(a,1)).toFixed(2)})`;f.style.opacity=a>1.4?klem((2-a)/.6,0,1):1});
  const i=Math.floor(plek),t=plek-i,A=rgb[mod(i,N)],B=rgb[mod(i+1,N)],e=t*t*(3-2*t);acht.style.setProperty('--k',`rgb(${A.map((v,q)=>Math.round(v+(B[q]-v)*e)).join()})`);
  const r=Math.round(plek),af=plek-r;if(mod(r,N)!==naam){naam=mod(r,N);passen()}reus.style.transform=`translateX(${(-af*W*.5).toFixed(1)}px)`;reus.style.opacity=klem(1-Math.abs(af)*2.1,0,1)};
let tt;const tekst=()=>{const i=mod(Math.round(doel),N);if(i===nu)return;nu=i;const c=C[i];Kn.forEach((b,q)=>b.setAttribute('aria-pressed',q===i));over.classList.add('wissel');clearTimeout(tt);tt=setTimeout(()=>{$('.zin').textContent=c.hello;$('.rol').textContent=`${c.name}, ${c.age}. ${c.role}`;const p=$('.praat',over),b=$('.profiel',over);p.textContent=`Begin de avond met ${c.name}`;p.href=LAS.talkLink(c.id);b.href=`companions.html?profile=${c.id}`;b.setAttribute('aria-label','Bekijk profiel van '+c.name);$('.hart',over).replaceChildren(HART[i]);over.classList.remove('wissel')},zacht||!$('.zin').textContent?0:230)};
let lt=0;const lus=n=>{const dt=Math.min(.12,Math.max(.004,(n-lt)/1000||.016));lt=n;plek+=(doel-plek)*(1-Math.exp(-dt*(sl?46:8.5)));if(Math.abs(doel-plek)<.0008&&!sl){plek=doel;ra=0;schik();return}schik();ra=requestAnimationFrame(lus)},ga=d=>{doel=d;tekst();if(zacht){plek=doel;schik()}else if(!ra)ra=requestAnimationFrame(lus)};
let sl=null;toneel.addEventListener('pointerdown',e=>{if(e.button)return;sl={x:e.clientX,p:doel,v:0,l:e.clientX,t:performance.now(),m:0};toneel.setPointerCapture(e.pointerId)});
toneel.addEventListener('pointermove',e=>{if(!sl)return;const n=performance.now(),b=Math.min(innerWidth*.62,520);sl.v=sl.v*.6+(e.clientX-sl.l)/Math.max(1,n-sl.t)*.4;sl.l=e.clientX;sl.t=n;sl.m=Math.max(sl.m,Math.abs(e.clientX-sl.x));ga(sl.p-(e.clientX-sl.x)/b)});
const eind=e=>{if(!sl)return;const s=sl;sl=null;if(e.type==='pointerup'&&s.m<6){const d=(e.clientX-innerWidth/2)/innerWidth;ga(Math.round(doel)+(d>.22?1:d<-.22?-1:0));return}const v=s.v;let r=Math.round(doel);if(Math.abs(v)>.25&&r===Math.round(s.p))r=Math.round(s.p)-Math.sign(v);ga(r)};toneel.addEventListener('pointerup',eind);toneel.addEventListener('pointercancel',eind);
toneel.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();ga(Math.round(doel)+d)}});
Kn.forEach((b,i)=>b.onclick=()=>{const h=mod(Math.round(doel),N);let d=mod(i-h+N/2,N)-N/2;ga(Math.round(doel)+d)});
addEventListener('resize',()=>{passen();schik()});tekst();schik();document.fonts&&document.fonts.ready.then(passen);

/* 3. Blind date: elke keer iemand anders in het donker. gz = gezicht (blijft donker), pad = waar het licht uit zichzelf langs gaat */
const GAST=[{id:'malik',gz:[48,25],pad:[[34,58],[71,50],[36,68]]},{id:'yuna',gz:[54,29],pad:[[40,62],[70,62],[24,58]]},{id:'samira',gz:[55,26],pad:[[79,62],[30,56],[80,66]]}];
const donker=$('.donker'),gast=$('.gast'),straal=$('.straal'),wieDan=GAST[Math.floor(Math.random()*GAST.length)];
$('img',straal).src=`thuis/beeld/${wieDan.id}.webp`;gast.style.setProperty('--foto',`url(${new URL(`thuis/beeld/${wieDan.id}.webp`,location.href)})`);gast.style.setProperty('--fx',wieDan.gz[0]+'%');gast.style.setProperty('--fy',wieDan.gz[1]+'%');
let lx=wieDan.pad[0][0],ly=wieDan.pad[0][1],hier=null,hierTot=0,dr=0,dv=0;const zetLicht=()=>{straal.style.setProperty('--x',lx.toFixed(2)+'%');straal.style.setProperty('--y',ly.toFixed(2)+'%')};
const drijf=n=>{dr=requestAnimationFrame(drijf);const dt=Math.min(.1,(n-dv)/1000||.016);dv=n;let d;if(hier&&n<hierTot)d=hier;else{const p=n/2600,k=Math.floor(p),t=p-k,e=t*t*(3-2*t),a=wieDan.pad[k%3],b=wieDan.pad[(k+1)%3];d=[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e+Math.sin(n/700)*1.2]}const q=1-Math.exp(-dt*(hier&&n<hierTot?14:3));lx+=(d[0]-lx)*q;ly+=(d[1]-ly)*q;zetLicht()};
const voel=e=>{const r=gast.getBoundingClientRect();hier=[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100];hierTot=performance.now()+1600;if(zacht){[lx,ly]=hier;zetLicht()}};donker.addEventListener('pointerdown',voel,{passive:true});donker.addEventListener('pointermove',voel,{passive:true});zetLicht();
if(!zacht)new IntersectionObserver(e=>{cancelAnimationFrame(dr);if(e[0].isIntersecting)dr=requestAnimationFrame(drijf)}).observe(donker);

/* 4. Samen: de rits gaat open en je staat in de uitleg */
const R=Rits({vak:$('.samen'),stof:$('.stof'),trek:$('.trekker'),zacht});if(!R)$('.samen').classList.add('plat');
const naarUitleg=()=>{location.href=$('#rits').href},open=()=>{$('.samen .tekst').style.cssText='opacity:0;transition:opacity .4s';R.open(naarUitleg)};
$('#rits').onclick=e=>{if(!R||zacht||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();open()};if(R)R.opTrek=open;
addEventListener('pageshow',e=>{if(e.persisted&&R){$('.samen .tekst').style.cssText='';R.dicht()}});
/* Loopt er op dit apparaat nog een Avond voor drie, dan brengt de knop je daar terug */
try{if(localStorage.getItem('las-samen-tafel'))$('#samen-knop').textContent='Terug naar jullie avond'}catch{}

/* 5. Prijzen, uit prijzen.js */
const PR=window.LAS_PRICES,platen=$('.platen'),meet=()=>{const w=platen.clientWidth-parseFloat(getComputedStyle(platen).paddingLeft)*2,n=platen.children.length,s=innerWidth<821,g=s?4.4:2.3,gap=s?8:12;platen.style.setProperty('--bw',(w-gap*(n-1))*g/(g+n-1)+'px')};
const zet=m=>{const l=PR.PACKS.map((p,i)=>({...p,i})).filter(p=>!!p.monthly===m);platen.innerHTML=l.map(p=>`<article class="plaat" style="--x:${p.x||'50%'};--y:${p.y||0}"><img src="images/galerij/${p.photo}-1086.webp" srcset="images/galerij/${p.photo}-640.webp 640w, images/galerij/${p.photo}-1086.webp 1086w" sizes="(max-width:820px) 100vw, 700px" width="1086" height="1448" alt="" loading="lazy"><button class="raam" type="button" aria-expanded="false" aria-label="${p.name}, ${p.n} vonken voor ${PR.euro(p.price)}"><b>${p.name}</b></button>${p.tip?'<span class="tip">Onze tip</span>':''}<div class="binnen"><h3>${p.name}</h3><p>${p.text}</p><p class="prijs"><strong>${PR.euro(p.price)}</strong><span>${p.n} vonken${m?' per maand':''}</span></p><button type="button" class="goud" data-i="${p.i}" aria-label="Koop ${p.n} vonken${m?' per maand':''}, ${p.name}">Koop ${p.n} vonken</button></div></article>`).join('');
  const k=$$('.plaat',platen),op=i=>k.forEach((e,q)=>{e.classList.toggle('op',q===i);$('.raam',e).setAttribute('aria-expanded',q===i)});k.forEach((e,i)=>{$('.raam',e).onclick=()=>op(i);$('.goud',e).onclick=b=>PR.toTill({pack:+b.currentTarget.dataset.i})});meet();op(m?0:1);
  $('.voetje').textContent=m?'Loopt elke maand door tot je opzegt. Dat kan altijd op je profiel.':'Je betaalt één keer. Er loopt niets door.';$$('.schakel button').forEach((b,i)=>b.setAttribute('aria-pressed',!!i===m))};
$$('.schakel button').forEach((b,i)=>b.onclick=()=>zet(!!i));addEventListener('resize',meet);zet(false);
}
