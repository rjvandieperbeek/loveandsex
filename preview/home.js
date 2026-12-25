/* Homepage: gesprek met Sophie, acht portretten, de deur, de blind date en het kiesverhaal. Alle teksten zijn vooraf geschreven. */
{
const $=(s,r=document)=>r.querySelector(s);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms));
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};

/* 1. Sophie: ander openingsbericht per moment van de dag, drie antwoorden, echte reactie */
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
const log=$('#log'),rep=$('#replies');let run=0;
const down=()=>{log.scrollTop=log.scrollHeight};
const say=async(text,id)=>{
  const d=el('div','dots');d.append(el('i'),el('i'),el('i'));log.append(d);down();await wait(1100);if(id!==run)return;d.remove();
  const m=el('p','m'),on=el('span'),rest=el('span','rest');m.append(on,rest);log.append(m);
  const ch=Array.from(text);rest.textContent=text;down();
  if(!still)for(let i=1;i<=ch.length;i++){on.textContent=ch.slice(0,i).join('');rest.textContent=ch.slice(i).join('');await wait(ch[i-1]==='\n'?260:24+Math.random()*24);if(id!==run)return}
  on.textContent=text;rest.textContent='';
};
const link=(x,href)=>{const a=el('a','',x);a.href=href;return a};
const offer=(...n)=>{rep.replaceChildren(...n);down()};
/* Na het eerste antwoord loopt het gesprek door met LAS_SOPHIE_HOME uit gesprekken.js */
const start=async slot=>{
  const id=++run,more=window.LAS_SOPHIE_HOME[slot];log.replaceChildren();rep.replaceChildren();
  const step=(pairs,next)=>offer(...pairs.map(([q,a],i)=>btn('',q,async()=>{
    rep.replaceChildren();log.append(el('p','m me',q));down();await say(a,id);if(id!==run)return;await next(i);if(id===run)rep.firstChild?.focus({preventScroll:true})})));
  const end=()=>offer(link('Ga vanavond met haar mee','#verhaal'),link('Naar Sophie',window.LAS.talkLink('sophie')));
  await say(talk[slot].hi,id);if(id!==run)return;
  step(talk[slot].a,i=>step(more.after[i],async()=>{await wait(2600);if(id!==run)return;await say(more.say,id);if(id===run)step(more.a,end)}));
};
const h=new Date().getHours();const slot=h>=5&&h<12?'ochtend':h>=12&&h<22?'avond':'nacht';
if($('.age-gate'))document.addEventListener('las:entered',()=>start(slot),{once:true});else start(slot);

/* 2. Acht portretten, uit companions-data.js */
const cast=window.COMPANIONS;
const pic=c=>`images/companions/${c.photo.srcset.split(', ').pop().split(' ')[0]}`;
const stage=$('#stage');
const pick=id=>[...stage.children].forEach(p=>p.classList.toggle('on',p.dataset.id===id));
cast.forEach(c=>{
  const p=el('article','p');p.dataset.id=c.id;p.style.setProperty('--x',c.focus);p.style.setProperty('--c',c.color);
  const im=el('img');im.alt=c.alt;im.loading='lazy';im.sizes='640px';im.srcset=c.photo.srcset.split(', ').map(x=>'images/companions/'+x).join(', ');im.src=pic(c);
  const info=el('div','info'),t=el('h3','',c.name);t.append(el('span','',c.age));
  const talkTo=el('a','btn gold','Naar '+c.name);talkTo.href=window.LAS.talkLink(c.id);
  const more=el('a','more','Bekijk profiel');more.href=`companions.html?profile=${c.id}`;more.setAttribute('aria-label','Bekijk profiel van '+c.name);
  const acts=el('div','row');acts.append(talkTo,more);
  info.append(t,el('p','role',c.traits.map((t,i)=>i?t.toLowerCase():t).join(', ')),el('p','say',c.hello),acts);
  const f=window.LAS.favoriteButton(c);
  p.append(im,btn('open',c.name,()=>pick(c.id)),info,f);stage.append(p);
});
pick('sophie');

/* 3. De deur op een kier en de tafel voor de blind date. De spellen staan op ontmoeting.html en blind-date.html.
   De deur is een rij van vijf standen (images/kamers/deur-1..5.webp) met een doorzichtige opening; het portret staat erachter. */
{
const box=$('#deur'),wie=$('.wie',box),cv=$('canvas',box),ctx=cv.getContext('2d'),klop=$('#klop'),W=cv.width,H=cv.height;
const gast=cast[Math.floor(Math.random()*cast.length)];
wie.style.objectPosition=gast.focus+' 0';
let stand=0,doel=0,loopt=false,beelden=null;
const teken=()=>{const im=beelden[Math.round(stand)];if(im.complete&&im.naturalWidth){ctx.clearRect(0,0,W,H);ctx.drawImage(im,0,0,W,H)}};
const loop=()=>{const d=doel-stand;if(still||Math.abs(d)<.02){stand=doel;teken();loopt=false;return}stand+=d*.1;teken();requestAnimationFrame(loop)};
const naar=n=>{doel=n;if(beelden&&!loopt){loopt=true;requestAnimationFrame(loop)}};
/* De opening beslaat x 35,5% tot 70% en y 5% tot 85% van de tekening, en die vult het vak net als object-fit: cover */
const past=()=>{const w=box.clientWidth,h=box.clientHeight,s=Math.max(w/W,h/H);
  Object.assign(wie.style,{left:(w-W*s)/2+.355*W*s+'px',top:(h-H*s)/2+.05*H*s+'px',width:.345*W*s+'px',height:.8*H*s+'px'})};
new ResizeObserver(past).observe(box);
/* Pas laden als het blok in de buurt komt */
new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();
  beelden=[1,2,3,4,5].map(n=>{const im=new Image();im.onload=()=>{if(n===1){wie.src=pic(gast);teken()}};im.src=`images/kamers/deur-${n}.webp`;return im})},{rootMargin:'800px'}).observe(box);
box.onpointerenter=e=>{if(e.pointerType==='mouse')naar(1)};box.onpointerleave=()=>{if(doel<4)naar(0)};
klop.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||still||!beelden)return;e.preventDefault();naar(4);setTimeout(()=>{location.href=klop.href},950)};
box.onclick=()=>klop.click();
addEventListener('pageshow',e=>{if(e.persisted){stand=1;naar(0)}});
/* Het kaarslicht volgt je muis of vinger. Boven de hals blijft het altijd donker. */
const tafel=$('#tafel'),date=$('.date',tafel);
tafel.onpointermove=e=>{const r=date.getBoundingClientRect();tafel.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%');tafel.style.setProperty('--my',Math.max(46,(e.clientY-r.top)/r.height*100)+'%')};
}

/* 4. Acht avonden, uit verhalen.js */
const who=$('#avond-wie'),night=$('#avond-foto');
const evening=c=>{
  [...who.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===c.id));
  $('#avond-titel').textContent='Vanavond met '+c.name;$('#avond-plek').textContent=window.LAS_STORIES[c.id].place;
  night.src=pic(c);night.alt=c.alt;
  window.LAS.playStory($('#scene'),c.id,{gold:'btn gold',line:'btn line',ends:()=>{const a=link('Naar '+c.name,window.LAS.talkLink(c.id));a.className='btn gold';return [a]}});
};
cast.forEach(c=>{const b=btn('',null,()=>evening(c)),im=el('img');b.dataset.id=c.id;im.src=`images/companions/${c.id}-640.webp`;im.alt='';im.loading='lazy';im.style.objectPosition=c.focus+' 12%';b.append(im,el('span','',c.name));who.append(b)});
evening(cast[0]);

/* 5. Prijzen, uit prijzen.js */
window.LAS_PRICES.mount($('#prijzen'), { onBuy: window.LAS_PRICES.toTill });

const nav=$('#menu'),bg=$('.burger');bg.onclick=()=>{const o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Menu sluiten':'Menu openen')};
nav.onclick=e=>{if(e.target.closest('a')&&nav.classList.contains('open'))bg.click()};
}

/* Het vlammetje in het menu staat onder het deel dat je nu ziet */
{
  const links=[...document.querySelectorAll('#menu a[href^="#"]')];
  const kijk=new IntersectionObserver(l=>l.forEach(e=>{const a=links.find(x=>x.hash==='#'+e.target.id);if(e.isIntersecting)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}),{rootMargin:'-45% 0px -55%'});
  links.forEach(a=>kijk.observe(document.querySelector(a.hash)));
}

/* Loopt er op dit apparaat nog een Avond voor drie, dan brengt de deur je daar terug */
try{if(localStorage.getItem('las-samen-tafel'))document.getElementById('samen-knop').textContent='Terug naar jullie avond'}catch{}
