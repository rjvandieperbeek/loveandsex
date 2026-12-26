/* Andere foto's in "Na": Sophie krijgt in de rij een eigen foto, elke avond een foto op de plek van het verhaal, en de acht portretten krijgen diepte.
   Leest alleen de bestaande blokken; bij "Vóór" komt elke oorspronkelijke foto terug. */
{
const na=document.getElementById('na'),stage=document.getElementById('stage'),nacht=document.getElementById('avond-foto'),D=document.body.dataset.d3;
const plek={
 sophie:['sophie-gracht',"Sophie in een lange camelkleurige jas kijkt over haar schouder, 's avonds langs een Amsterdamse gracht",'50% 0'],
 malik:['malik-zaal','Malik in smoking met losse witte strik zit ontspannen in een rode theaterstoel, zijn dirigeerstok in de hand','50% 0'],
 amara:['amara-atelier','Amara in een roestkleurig pak zit op haar werkbank en wijst met een timmermanspotlood naar een lege stoel','50% 0'],
 ravi:['ravi-backstage','Ravi in een okergeel corduroy overhemd zit backstage met een notitieboek, een potlood achter zijn oor en een spiegel met lampjes achter hem','50% 0'],
 yuna:['yuna-studio','Yuna in een donkerblauwe wollen trui houdt een hand aan haar koptelefoon, achter de microfoon bij een beregend raam','50% 0'],
 mateo:['mateo-boot','Mateo in een crèmekleurige kabeltrui steekt vanaf een houten zeilboot zijn hand naar je uit, bij een lantaarn en een avondrode lucht','50% 0']
};
/* De kaarten: kamer achter, persoon ervoor. Op de computer pas laden als iemand gekozen is. */
const rij=matchMedia('(max-width:1000px)');
const laag=p=>{if(p.querySelector('.laag'))return;const id=p.dataset.id,f=id==='sophie'?'sophie-vinyl':id,d=document.createElement('div');d.className='laag';
  d.innerHTML=`<img class="l-ruimte" src="images/avond/${f}-ruimte.webp" alt="" loading="lazy"><img class="l-lijf" alt="" loading="lazy" sizes="(max-width:1000px) 340px, 640px" srcset="${D}beeld/${f}-lijf-640.webp 640w, images/avond/${f}-lijf.webp 1086w" src="${D}beeld/${f}-lijf-640.webp">`;
  d.querySelector('.l-lijf').alt=id==='sophie'?'Sophie in een donkerpaarse satijnen blouse zit met een vinylplaat op het kleed, tussen kaarsen en een glas rode wijn':p.querySelector('img').alt;
  p.querySelector(':scope>img').after(d);p.classList.add('diepte')};
const sophie=stage.querySelector('[data-id=sophie]>img'),oud={srcset:sophie.srcset,src:sophie.src,alt:sophie.alt};
const vulKaarten=()=>{if(na.disabled)return;stage.querySelectorAll(rij.matches?'.p':'.p.on').forEach(laag)};
/* De foto bij het verhaal volgt de gekozen avond */
let bron=[nacht.getAttribute('src'),nacht.alt];
const verhaal=()=>{const id=document.querySelector('#avond-wie [aria-pressed=true]')?.dataset.id,n=!na.disabled&&plek[id];
  const [src,alt]=n?[`images/galerij/${n[0]}-1086.webp`,n[1]]:bron;if(nacht.getAttribute('src')!==src)nacht.src=src;nacht.alt=alt};
new MutationObserver(()=>{const s=nacht.getAttribute('src');if(s.startsWith('images/companions/'))bron=[s,nacht.alt];verhaal()}).observe(nacht,{attributeFilter:['src']});
const zet=()=>{if(na.disabled)Object.assign(sophie,oud);else{sophie.srcset='images/galerij/sophie-vinyl-640.webp 640w, images/galerij/sophie-vinyl-1086.webp 1086w';sophie.src='images/galerij/sophie-vinyl-1086.webp';sophie.alt='Sophie in een donkerpaarse satijnen blouse zit met een vinylplaat op het kleed, tussen kaarsen en een glas rode wijn'}vulKaarten();verhaal()};
new MutationObserver(vulKaarten).observe(stage,{subtree:true,attributeFilter:['class']});
rij.addEventListener('change',vulKaarten);addEventListener('las:wissel',zet);zet();
}
