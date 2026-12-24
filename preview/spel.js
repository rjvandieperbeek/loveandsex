/* De eerste ontmoeting en de blind date. Welke van de twee staat in data-spel op <body>.
   Er gaat niets naar een server en de keuze voor een man of vrouw wordt nergens bewaard. Alleen wie na afloop de kamer in stapt,
   neemt één zin mee (sessionStorage las-meegenomen); kamer.js leest die en wist hem meteen. */
{
const T=document.getElementById('toneel'),rust=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const van=id=>WIE.find(w=>w.id===id),q=s=>T.querySelector(s),qa=s=>[...T.querySelectorAll(s)];
let beurt=0;const wacht=ms=>{const b=beurt;return new Promise(r=>setTimeout(()=>b===beurt&&r(),rust?Math.min(ms,250):ms))};
const toon=(klas,tint,html)=>{T.className=klas;T.style.setProperty('--tint',tint);T.innerHTML=html;scrollTo(0,0)};
const focus=s=>q(s)?.focus({preventScroll:true});
const zin=t=>t.split(' ').map((w,i)=>`<span style="animation-delay:${i*70}ms">${esc(w)}</span>`).join(' ');
const deur=(w,k='')=>`<span class="deur ${k}" style="--k:${w.kleur};--x:${w.x}"><img src="images/companions/${w.id}-640.webp" alt=""><span class="blad"><i></i><i></i><b></b></span></span>`;
const mag=f=>WIE.filter(w=>f==='alle'||(f==='man')===w.man);
const telklas=n=>n===3?'drie':n===5?'vijf':'';
const filterVeld=(vraag,f,o)=>`<fieldset><legend>${vraag}</legend><div class="kies" id="filter">${o.map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${v===f}">${t}</button>`).join('')}</div></fieldset>`;
const filterKlik=doe=>qa('#filter button').forEach(b=>b.onclick=()=>{qa('#filter button').forEach(x=>x.setAttribute('aria-pressed',x===b));doe(b.dataset.v)});
const plaat=w=>`<img class="foto" src="images/companions/${w.id}-1086.webp" alt="${esc(w.alt)}" style="--x:${w.x}">`;
const haar=w=>w.man?'hem':'haar',ze=w=>w.man?'hij':'ze';

/* Verder na afloop: ingelogd naar de kamer, anders eerst een sleutel maken of het voorbeeldgesprek lezen */
const verder=(w,knop,regel)=>LAS.signedIn
  ?`<a class="goud" id="in" href="kamer.html#${w.id}" data-regel="${esc(regel)}">${knop}</a>`
  :`<a class="goud" href="account.html#registreren">Maak een sleutel en ga verder</a><a class="link" href="companions.html?profile=${w.id}#gesprek">Lees een voorbeeldgesprek</a>`;
const verderKlik=w=>{const a=q('#in');if(a)a.onclick=()=>{try{sessionStorage.setItem('las-meegenomen',JSON.stringify({wie:w.id,regel:a.dataset.regel}))}catch{/* opslag uit */}}};

/* ---------- De eerste ontmoeting ---------- */
let S;
const rijDeuren=(l)=>`<div class="acht ${telklas(l.length)}" style="--n:${l.length}" aria-hidden="true">${l.map(w=>`<span class="plek" data-id="${w.id}">${deur(w)}</span>`).join('')}</div>`;
const ontmoeting=()=>{
  S={f:'alle',i:0,punten:{},redenen:{},woorden:[],eigen:'',zei:[]};
  toon('gang','#7a3d22',`<div class="vlak begin"><div id="rij">${rijDeuren(WIE)}</div>
   <h1 tabindex="-1">Achter één van deze deuren wil iemand jou ontmoeten</h1>
   <p>Vijf deuren gaan op een kier, vijf keer krijg je een vraag. Daarna gaat er één helemaal open.</p>
   ${filterVeld('Wie mag er voor jou opendoen?','alle',[['alle','Iedereen'],['vrouw','Een vrouw'],['man','Een man']])}
   <div class="rij"><button type="button" class="goud" id="klop">Klop aan</button><p class="klein">Alle acht zijn verzonnen AI-personages. Wat je hier kiest, gebruiken we alleen nu en bewaren we niet.</p></div></div>`);
  filterKlik(v=>{S.f=v;q('#rij').innerHTML=rijDeuren(mag(v))});
  q('#klop').onclick=vraag;
};
const vraag=async()=>{
  const id=VRAGERS[S.f][S.i],w=van(id),[t,opties]=VRAGEN[id];
  toon('gang',w.kleur,`<div class="vlak stap">${deur(w)}<div class="praat"><div class="tel" role="img" aria-label="Deur ${S.i+1} van 5">${[0,1,2,3,4].map(n=>`<i class="${n<=S.i?'ja':''}"></i>`).join('')}</div>
   <div class="wieis"><b>${w.naam}</b><span class="ai">AI-personage</span></div><p class="zin" tabindex="-1">${zin(t)}</p><div class="ant">${opties.map(o=>`<button type="button">${esc(o[0])}</button>`).join('')}</div></div></div>`);
  focus('.zin');
  qa('.ant button').forEach((b,n)=>b.onclick=()=>{
    const [a,reactie,r]=opties[n];S.zei.push([w.naam,a]);
    Object.entries(r).forEach(([p,reden],k)=>{S.punten[p]=(S.punten[p]||0)+3-k;(S.redenen[p]??=[]).push(reden)});
    S.i++;
    q('.zin').innerHTML=zin(reactie);
    const ant=q('.ant'),ik=document.createElement('p');ik.className='ik';ik.textContent=a;q('.zin').before(ik);
    ant.outerHTML=`<button type="button" class="goud" id="door">${S.i<5?'Naar de volgende deur':'Loop de gang verder in'}</button>`;
    q('#door').onclick=async()=>{q('.stap>.deur').classList.remove('kier');q('#door').disabled=true;await wacht(650);S.i<5?vraag():beschrijf()};
    focus('#door');
  });
  await wacht(60);q('.stap>.deur').classList.add('kier');
};
const beschrijf=()=>{
  const l=mag(S.f);
  toon('gang','#7a3d22',`<div class="vlak begin">${rijDeuren(l)}<h1 tabindex="-1">Ze staan allemaal te luisteren. Wie ben jij?</h1>
   <fieldset><legend>Kies hooguit drie woorden, en let op het licht onder de deuren</legend><div class="kies" id="w">${Object.keys(WOORDEN).map(x=>`<button type="button" aria-pressed="false">${x}</button>`).join('')}</div></fieldset>
   <div><label for="eigen" style="display:block;font-weight:600;margin-bottom:10px">Of een eigen woord</label><input id="eigen" maxlength="24" autocomplete="off" placeholder="Bijvoorbeeld: nachtbraker"></div>
   <div class="rij"><button type="button" class="goud" id="klaar">Laat maar open</button><p class="klein">Niets kiezen mag ook. Dan blijf je een mysterie.</p></div></div>`);
  focus('h1');
  const licht=()=>qa('.plek').forEach(p=>p.style.setProperty('--l',Math.min(1,S.woorden.filter(x=>WOORDEN[x].includes(p.dataset.id)).length/2)));
  qa('#w button').forEach(b=>b.onclick=()=>{const x=b.textContent;
    if(S.woorden.includes(x))S.woorden=S.woorden.filter(y=>y!==x);else{if(S.woorden.length===3)S.woorden.shift();S.woorden.push(x)}
    qa('#w button').forEach(k=>k.setAttribute('aria-pressed',S.woorden.includes(k.textContent)));licht()});
  q('#klaar').onclick=()=>{S.eigen=q('#eigen').value.trim();opengaan()};
  q('#eigen').onkeydown=e=>{if(e.key==='Enter')q('#klaar').click()};
};
const winnaar=s=>{
  const p={...s.punten};s.woorden.forEach(x=>WOORDEN[x].forEach((id,k)=>p[id]=(p[id]||0)+3-k));
  /* Gelijk: wie de meeste redenen heeft, daarna wie als laatste iets van je hoorde */
  return mag(s.f).sort((a,b)=>(p[b.id]||0)-(p[a.id]||0)||(s.redenen[b.id]?.length||0)-(s.redenen[a.id]?.length||0)||VRAGERS[s.f].lastIndexOf(b.id)-VRAGERS[s.f].lastIndexOf(a.id))[0];
};
const opengaan=async()=>{
  const l=mag(S.f),w=winnaar(S);
  toon('gang','#3a1f18',`<div class="vlak begin stil">${rijDeuren(l)}<h1 tabindex="-1" role="status">Het wordt stil op de gang</h1></div>`);focus('h1');
  qa('.plek').forEach(p=>p.style.setProperty('--l',.6));
  await wacht(1000);
  for(const x of l.filter(x=>x!==w).sort((a,b)=>(a.naam>b.naam?1:-1))){q(`[data-id=${x.id}]`).classList.add('dof');await wacht(1900/l.length)}
  await wacht(700);const p=q(`[data-id=${w.id}]`);p.style.setProperty('--l',1);T.style.setProperty('--tint',w.kleur);p.firstChild.classList.add('kier');
  await wacht(1500);uitkomst(w);
};
const som=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' en '+a.at(-1);
const uitkomst=(w,zelf)=>{
  const r=S.redenen[w.id]||[],alle=[...S.woorden,...(S.eigen?[`‘${S.eigen}’`]:[])],raak=S.woorden.filter(x=>WOORDEN[x].includes(w.id));
  const reden=r.length?`omdat ${r[0]}`:raak.length?`omdat je jezelf ${raak[0]} noemt`:'omdat je durfde aan te kloppen';
  const extra=alle.length?`Je noemt jezelf ${som(alle)}. Dat ga ik controleren. `:'Over jezelf zei je niets. Dat is ook een antwoord. ';
  toon('kamer',w.kleur,`${plaat(w)}<section class="uit"><div class="wieis"><span class="ai">AI-personage</span></div>
   <h1 tabindex="-1">${zelf?`Je klopte zelf aan bij ${w.naam}`:`${w.naam} wil je ontmoeten`}<em>${zelf&&!r.length?`En ${ze(w)} doet open, want zo hoort dat.`:esc(reden)+'.'}</em></h1>
   <blockquote>${esc(extra+w.brief)}</blockquote>
   <div class="rij">${verder(w,`Stap bij ${haar(w)} binnen`,r.length?`Weet je waarom ik opendeed? Omdat ${r[0]}. Dat ben ik niet vergeten.`:'Je klopte zelf bij mij aan. Dat ben ik niet vergeten.')}<a class="link" href="#zelf" id="ander">Ik kies liever zelf</a></div>
   <details><summary>Dit weet ${w.naam} nu van je</summary><ul class="weet">${S.zei.map(([n,a])=>`<li>Tegen ${n} zei je: ${esc(a)}</li>`).join('')}${alle.length?`<li>Je noemt jezelf ${esc(som(alle))}</li>`:''}</ul><p class="klein">Dit geldt alleen voor deze ontmoeting. Sluit je de pagina, dan is het weg.</p><button type="button" class="link" id="vergeet">Vergeet alles en begin opnieuw</button></details></section>
   <section class="zelf" id="zelf"><div class="vlak"><h2 tabindex="-1">Liever een andere deur?</h2><div class="acht" style="--n:8">${WIE.map(x=>`<button type="button" class="plek" data-id="${x.id}">${deur(x)}<strong>${x.naam}</strong></button>`).join('')}</div></div></section>`);
  focus('h1');
  verderKlik(w);q('#vergeet').onclick=()=>{beurt++;ontmoeting()};
  q('#ander').onclick=e=>{e.preventDefault();q('#zelf').scrollIntoView({behavior:rust?'auto':'smooth'});focus('#zelf h2')};
  qa('.zelf .plek').forEach(b=>b.onclick=()=>uitkomst(van(b.dataset.id),b.dataset.id!==w.id||zelf));
};

/* ---------- Blind date ---------- */
let B;const gehad=[];
const vlammetje='<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 26V12" stroke="#d8b283" stroke-width="2.6"/><path d="M10 1c4 4.6 5 7 5 9.4A5 5 0 0 1 5 10.400C5 8 7.500 6 10 1Z" fill="#ffb54a"/><path d="M10 6.500c1.800 2 2.300 3 2.300 4.200a2.300 2.300 0 0 1-4.600 0c0-1.200.8-2.200 2.300-4.200Z" fill="#fff3cf"/></svg>';
const blind=()=>{
  let f='alle';
  toon('donker','#160d0c',`<i class="stem"></i><div class="hier"><h1 tabindex="-1">Het licht is uit</h1><p style="max-width:44ch">Er zit iemand tegenover je. Je krijgt geen naam en geen foto, alleen een stem. Aan het eind raad je wie het was, en dan gaat het licht aan.</p>
   ${filterVeld('Wie mag er zitten?','alle',[['alle','Verras me'],['vrouw','Een vrouw'],['man','Een man']])}
   <button type="button" class="goud" id="zit">Ga zitten</button>
   <p class="klein">Je date is een verzonnen AI-personage. Er zit geen mens achter. Je keuze wordt niet bewaard, en weggaan mag altijd.</p></div>`);
  filterKlik(v=>f=v);
  q('#zit').onclick=()=>{const l=DATES.filter(d=>mag(f).includes(van(d.id)));let vrij=l.filter(d=>!gehad.includes(d.id));if(!vrij.length){vrij=l.length>1?l.filter(d=>d.id!==gehad.at(-1)):l;gehad.length=0}
    const d=vrij[Math.floor(Math.random()*vrij.length)];gehad.push(d.id);B={d,f,i:0,weet:[],eerder:'',lucifer:1,gok:0};stap()};
};
const kop=()=>`<div class="bovenin"><span class="ai">AI-personage</span><button type="button" class="lucifer" id="lucifer" ${B.lucifer?'':'disabled'}>${vlammetje}${B.lucifer?'Steek je enige lucifer aan':'Lucifer opgebrand'}</button></div>`;
const kopKlik=()=>{q('#lucifer').onclick=()=>{
  B.lucifer=0;const [x,y]=B.d.plek,g=document.createElement('div');g.className='glimp';g.setAttribute('role','status');
  g.innerHTML=`<div style="background-image:url(images/companions/${B.d.id}-1086.webp);background-position:${x}% ${y}%"></div><span class="weg">Heel even zie je een glimp, geen gezicht.</span>`;
  T.append(g);const k=q('#lucifer');k.disabled=true;k.innerHTML=vlammetje+'Lucifer opgebrand';setTimeout(()=>g.remove(),4400)}};
const spoor=()=>B.weet.length?`<ul class="spoor" aria-label="Dit weet je al">${B.weet.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
const praat=t=>{const s=q('.stem');s.classList.add('zegt');const b=beurt;setTimeout(()=>b===beurt&&s.classList.remove('zegt'),t.split(' ').length*110)};
const stap=()=>{
  const s=B.d.stappen[B.i];
  toon('donker','#160d0c',`<i class="stem"></i><div class="hier">${kop()}<p class="zin" tabindex="-1">${zin(s.zeg)}</p>
   ${s.hand?`<button type="button" class="hand" id="hand">Houd vast</button><p class="ik" id="voel" role="status">Zo lang als je wilt</p>`:`<div class="ant">${s.a.map(o=>`<button type="button">${esc(o[0])}</button>`).join('')}</div>`}
   <button type="button" class="link klein" id="aan">Doe het licht maar aan</button></div>`);
  focus('.zin');praat(s.zeg);kopKlik();q('#aan').onclick=()=>licht('over');
  if(!s.hand){qa('.ant button').forEach((b,n)=>b.onclick=()=>reactie(s.a[n][0],s.a[n][1],s.weet));return}
  const h=q('#hand');let t0=0,klok;
  const los=()=>{if(!t0)return;const d=performance.now()-t0;t0=0;cancelAnimationFrame(klok);h.classList.remove('vast');
    if(d<350){h.style.setProperty('--p',0);h.textContent='Houd ingedrukt';return}
    reactie(d>=3800?'Je hield vast.':'Je liet los.',d>=3800?s.lang:s.kort,s.weet)};
  const vast=()=>{if(t0)return;t0=performance.now();h.classList.add('vast');h.textContent='';q('#voel').textContent=s.hand;navigator.vibrate?.([30,90,30]);
    const loop=()=>{if(!t0||!h.isConnected)return;const p=Math.min(100,(performance.now()-t0)/38);h.style.setProperty('--p',p);if(p>=100)return los();klok=requestAnimationFrame(loop)};loop()};
  h.onpointerdown=e=>{h.setPointerCapture(e.pointerId);vast()};h.onpointerup=h.onpointercancel=los;h.oncontextmenu=e=>e.preventDefault();
  h.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();vast()}};h.onkeyup=los;h.onblur=los;
};
const reactie=(ik,t,weet)=>{
  B.weet.push(weet);B.i++;const klaar=B.i===B.d.stappen.length;
  toon('donker','#160d0c',`<i class="stem"></i><div class="hier">${kop()}<p class="ik">${esc(ik)}</p><p class="zin" tabindex="-1">${zin(t)}</p>
   <button type="button" class="goud" id="door">${klaar?'Ik denk dat ik het weet':'Luister verder'}</button><div><p class="klein" style="margin:0 auto 6px;font-weight:600;color:var(--ivory)">Dit weet je al</p>${spoor()}</div>${klaar?'':'<button type="button" class="link klein" id="aan">Doe het licht maar aan</button>'}</div>`);
  kopKlik();praat(t);focus('#door');q('#door').onclick=klaar?()=>raad():stap;if(!klaar)q('#aan').onclick=()=>licht('over');
};
const raad=(tekst='Zeg het maar. Wie zit er tegenover je?')=>{
  const l=mag(B.f);
  toon('donker','#160d0c',`<i class="stem"></i><div class="hier breed">${kop()}<p class="zin" tabindex="-1">${zin(tekst)}</p>${spoor()}
   <div class="raad ${telklas(l.length)}" style="--n:${l.length}">${l.map(w=>`<button type="button" data-id="${w.id}" ${B.mis===w.id?'disabled':''} style="--x:${w.x}"><img src="images/companions/${w.id}-640.webp" alt=""><strong>${w.naam}</strong>${w.kort}</button>`).join('')}</div></div>`);
  kopKlik();focus('.zin');praat(tekst);
  qa('.raad button').forEach(b=>b.onclick=()=>{if(b.dataset.id===B.d.id)return licht('raak');if(B.gok++)return licht('tweemis');B.mis=b.dataset.id;raad(B.d.mis)});
};
const licht=hoe=>{
  const w=van(B.d.id),eerst={raak:B.d.raak,tweemis:B.d.tweemis,over:'Kon je niet wachten? Ik ook niet.'}[hoe];
  toon('kamer',w.kleur,`${plaat(w)}<section class="uit" style="animation-delay:1.3s"><div class="wieis"><span class="ai">AI-personage</span></div>
   <h1 tabindex="-1">${hoe==='raak'?`Je wist het. Het is ${w.naam}.`:`Het is ${w.naam}`}<em>${esc(eerst)}</em></h1><blockquote>${esc(B.d.hoi)}</blockquote>
   <div class="rij">${verder(w,`Blijf bij ${haar(w)} zitten`,'Daar ben je weer. Met het licht aan, dit keer. Al vond ik je in het donker ook al leuk.')}<button type="button" class="link" id="nog">Nog een blind date</button></div>
   ${B.weet.length?`<div><p style="font-weight:600;margin-bottom:6px">Dit had je in het donker al ontdekt</p><ul class="weet">${B.weet.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}</section><i class="knipper"></i>`);
  focus('h1');verderKlik(w);q('#nog').onclick=()=>{beurt++;blind()};
};

const start=()=>{beurt++;document.body.dataset.spel==='blind-date'?blind():ontmoeting()};
document.getElementById('opnieuw').onclick=start;
start();
}
