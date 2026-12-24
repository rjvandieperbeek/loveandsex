/* Homepage: gesprek met Sophie, acht portretten, test en kiesverhaal. Alle teksten zijn vooraf geschreven. */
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
  const end=()=>offer(link('Ga vanavond met haar mee','#verhaal'),link('Praat verder met Sophie',window.LAS.talkLink('sophie')));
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
  const talkTo=el('a','btn gold','Praat met '+c.name);talkTo.href=window.LAS.talkLink(c.id);
  const more=el('a','more','Bekijk profiel');more.href=`companions.html?profile=${c.id}`;more.setAttribute('aria-label','Bekijk profiel van '+c.name);
  const acts=el('div','row');acts.append(talkTo,more);
  info.append(t,el('p','role',c.traits.map((t,i)=>i?t.toLowerCase():t).join(', ')),el('p','say',c.hello),acts);
  const f=window.LAS.favoriteButton(c);
  p.append(im,btn('open',c.name,()=>pick(c.id)),info,f);stage.append(p);
});
pick('sophie');

/* 3. De test: elk antwoord geeft punten aan twee personages */
const qs=[
 ['Het is vrijdagavond, half elf. Waar ben je?',[['Verdwaald in een straat die ik niet ken','sophie','mateo'],['Achter een deur zonder bordje','romy','samira'],['In een concertzaal, vlak voor het doek opgaat','malik','amara'],['Op de bank, met één plaat en slechte grappen','yuna','ravi']]],
 ['Wat wint jou het snelst?',[['Iemand die me aan het lachen maakt','ravi','romy'],['Iemand die niets hoeft te bewijzen','mateo','malik'],['Iemand die ziet wat anderen missen','samira','yuna'],['Iemand die durft terug te plagen','amara','ravi']]],
 ['Het gesprek valt stil. Wat hoop je?',[['Dat het precies goed voelt','mateo','yuna'],['Dat die ander als eerste glimlacht','sophie','amara'],['Dat er iets ondeugends wordt gezegd','samira','romy'],['Dat iemand de leiding neemt','malik','sophie']]]
];
const quiz=$('#quiz');
const ask=(i,score)=>{
  if(i===qs.length){
    const top=[...cast].sort((a,b)=>(score[b.id]||0)-(score[a.id]||0))[0];
    const box=el('div','hit'),im=el('img'),d=el('div');im.src=pic(top);im.alt=top.alt;im.style.objectPosition=top.focus+' 0';
    d.append(el('h3','',top.name+' stuurt je een bericht'),el('p','say',top.hello),btn('btn gold','Bekijk '+top.name,()=>{pick(top.id);const p=stage.querySelector(`[data-id=${top.id}]`);$('#companions').scrollIntoView();if(stage.scrollWidth>stage.clientWidth)stage.scrollTo({left:p.offsetLeft-20})}),el('br'),btn('again','Doe de test opnieuw',()=>ask(0,{})));
    box.append(im,d);quiz.replaceChildren(box);return}
  const [q,o]=qs[i];
  quiz.replaceChildren(el('p','n',`Vraag ${i+1} van ${qs.length}`),el('h3','',q),...o.map(([t,a,b])=>btn('opt',t,()=>ask(i+1,{...score,[a]:(score[a]||0)+2,[b]:(score[b]||0)+1}))));
};
ask(0,{});

/* 4. Acht avonden, uit verhalen.js */
const who=$('#avond-wie'),night=$('#avond-foto');
const evening=c=>{
  [...who.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===c.id));
  $('#avond-titel').textContent='Vanavond met '+c.name;$('#avond-plek').textContent=window.LAS_STORIES[c.id].place;
  night.src=pic(c);night.alt=c.alt;
  window.LAS.playStory($('#scene'),c.id,{gold:'btn gold',line:'btn line',ends:()=>{const a=link('Praat met '+c.name,window.LAS.talkLink(c.id));a.className='btn gold';return [a]}});
};
cast.forEach(c=>{const b=btn('',null,()=>evening(c)),im=el('img');b.dataset.id=c.id;im.src=`images/companions/${c.id}-640.webp`;im.alt='';im.loading='lazy';im.style.objectPosition=c.focus+' 12%';b.append(im,el('span','',c.name));who.append(b)});
evening(cast[0]);

const nav=$('#menu'),bg=$('.burger');bg.onclick=()=>{const o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o);bg.textContent=o?'Sluiten':'Menu'};
nav.onclick=e=>{if(e.target.closest('a')&&nav.classList.contains('open'))bg.click()};
}

/* Het vlammetje in het menu staat onder het deel dat je nu ziet */
{
  const links=[...document.querySelectorAll('#menu a[href^="#"]')];
  const kijk=new IntersectionObserver(l=>l.forEach(e=>{const a=links.find(x=>x.hash==='#'+e.target.id);if(e.isIntersecting)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}),{rootMargin:'-45% 0px -55%'});
  links.forEach(a=>kijk.observe(document.querySelector(a.hash)));
}
