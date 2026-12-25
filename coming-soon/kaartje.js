/* Eén kaartje van Sophie: draai het om, kies een antwoord, en net als het spannend wordt gaat de kaars uit.
   Alles is vooraf geschreven. De keuze wordt nergens bewaard of verstuurd. Zonder JavaScript is er geen kaartje. */
{
const VRAAG='Deze kaars brandt nog één minuut. Wat doe jij?';
const SLOT='De rest vertel ik je als we opengaan.';
/* Knop, antwoord van Sophie, en of de bezoeker de kaars zelf uitblaast. */
const KEUZES=[
  ['Ik schuif dichterbij.','Zo dichtbij? Goed. Dan hoor je nu dat ik iets sneller adem. En dan weet je vast ook wat ik het liefst…'],
  ['Ik kijk je alleen maar aan.','Drie tellen houdt iedereen vol. Jij zit al op tien. Nu kijk ik naar je mond, en dan kan ik alleen nog maar denken aan…'],
  ['Ik blaas hem nu al uit.','Hé! Nu zie ik niks meer. Ik voel alleen je hand, vlak naast de mijne. Niet weghalen. Want ik wilde net…',true]
];
const tekst=document.querySelector('.text'),kalm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wacht=ms=>new Promise(r=>setTimeout(r,ms));
const maak=(html)=>{const t=document.createElement('template');t.innerHTML=html;return t.content.firstElementChild};

const dicht=maak('<button type="button" class="kaartje" aria-label="Draai het kaartje van Sophie om"><span><b>Voor jou</b><small>Draai om</small></span></button>');
const spel=maak(`<section class="spel" aria-label="Kaartje van Sophie" hidden>
  <div class="kaars" aria-hidden="true"><i class="was"></i><i class="pit"></i><i class="vlam"></i><i class="rook"></i></div>
  <div class="blad"><h2 tabindex="-1"></h2><div class="keuzes"></div><p class="gekozen"></p><p class="antwoord" aria-live="polite"></p></div>
  <button type="button" class="terug">Leg het kaartje terug</button>
</section>`);
const slot=maak('<h2 class="slot" tabindex="-1" hidden></h2>');
const opnieuw=maak('<button type="button" class="opnieuw" hidden>Steek de kaars weer aan</button>');
const $=k=>spel.querySelector(k);
$('h2').textContent=VRAAG;slot.textContent=SLOT;
tekst.prepend(dicht,spel,slot);tekst.append(opnieuw);

let beurt=0; /* loopt op bij elke nieuwe stap, zodat een oud gesprek vanzelf stopt */
const stap=s=>{if(s)tekst.dataset.kaart=s;else delete tekst.dataset.kaart;document.body.classList.toggle('donker',s==='uit'||s==='slot')};

const vraag=()=>{
  beurt++;$('.blad').style.minHeight='';spel.hidden=false;slot.hidden=opnieuw.hidden=true;stap('vraag');
  $('.gekozen').textContent='';$('.antwoord').replaceChildren();
  $('h2').focus({preventScroll:true});
};
const terug=()=>{beurt++;stap('');spel.hidden=slot.hidden=opnieuw.hidden=true;dicht.focus({preventScroll:true})};

const omdraaien=async()=>{
  if(!kalm){
    const a=dicht.getBoundingClientRect(),b=tekst.getBoundingClientRect();
    const x=b.left+Math.min(b.width,520)/2-a.left-a.width/2;
    await dicht.animate([{transform:'perspective(900px)'},{transform:`perspective(900px) translate(${x*.8}px,40px) scale(1.7) rotateY(90deg)`}],{duration:380,easing:'ease-in'}).finished;
  }
  vraag();
  if(!kalm)$('.blad').animate([{transform:'perspective(1100px) rotateY(-90deg) scale(.8)'},{transform:'none'}],{duration:560,easing:'cubic-bezier(.2,.8,.3,1)'});
  /* Op een lage telefoon moeten alle drie de antwoorden in beeld komen. */
  spel.scrollIntoView({block:'nearest',behavior:kalm?'auto':'smooth'});
};

const kies=async([knop,zin,zelf])=>{
  const ik=++beurt,weg=()=>ik!==beurt;
  /* Het blad houdt zijn hoogte, zodat kaars en kaartje op hun plek blijven. */
  $('.blad').style.minHeight=$('.blad').offsetHeight+'px';
  $('.gekozen').textContent=knop;
  stap(zelf?'uit':'antwoord');
  /* De hele zin staat er meteen, onzichtbaar, zodat niets verspringt en een schermlezer hem in één keer leest. */
  const vol=document.createElement('span'),typt=document.createElement('span');
  vol.className='vol';vol.textContent=zin;typt.setAttribute('aria-hidden','true');
  $('.antwoord').replaceChildren(vol,typt);
  $('.blad').tabIndex=-1;$('.blad').focus({preventScroll:true});
  if(kalm){typt.textContent=zin;await wacht(4500)}
  else{
    await wacht(zelf?1500:900);
    for(const t of zin){if(weg())return;typt.textContent+=t;await wacht('.!?'.includes(t)?420:t===','?200:42)}
    await wacht(zelf?1500:450);
  }
  if(weg())return;
  if(!zelf){stap('uit');await wacht(kalm?0:1700);if(weg())return}
  $('.blad').style.minHeight='';slot.hidden=opnieuw.hidden=false;stap('slot');
  slot.focus({preventScroll:true});
  (document.getElementById('lijst')||slot).scrollIntoView({block:'nearest',behavior:kalm?'auto':'smooth'});
};

for(const k of KEUZES){const b=document.createElement('button');b.type='button';b.textContent=k[0];b.addEventListener('click',()=>kies(k));$('.keuzes').append(b)}
dicht.addEventListener('click',omdraaien);
$('.terug').addEventListener('click',terug);
opnieuw.addEventListener('click',()=>{vraag();spel.scrollIntoView({block:'nearest',behavior:kalm?'auto':'smooth'})});
addEventListener('keydown',e=>{if(e.key==='Escape'&&tekst.dataset.kaart)terug()});
}
