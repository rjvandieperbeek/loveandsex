/* Foto's op de homepage: Sophie krijgt in de rij een eigen foto en de acht portretten krijgen diepte.
   Leest alleen de bestaande blokken van home.js. */
{
const stage=document.getElementById('stage'),D=document.body.dataset.d3;
/* De kaarten: kamer achter, persoon ervoor. Op de computer pas laden als iemand gekozen is. */
const rij=matchMedia('(max-width:1000px)');
const laag=p=>{if(p.querySelector('.laag'))return;const id=p.dataset.id,f=id==='sophie'?'sophie-vinyl':id,d=document.createElement('div');d.className='laag';
  d.innerHTML=`<img class="l-ruimte" src="images/avond/${f}-ruimte.webp" alt="" loading="lazy"><img class="l-lijf" alt="" loading="lazy" sizes="(max-width:1000px) 340px, 640px" srcset="${D}beeld/${f}-lijf-640.webp 640w, images/avond/${f}-lijf.webp 1086w" src="${D}beeld/${f}-lijf-640.webp">`;
  d.querySelector('.l-lijf').alt=id==='sophie'?'Sophie in een donkerpaarse satijnen blouse zit met een vinylplaat op het kleed, tussen kaarsen en een glas rode wijn':p.querySelector('img').alt;
  p.querySelector(':scope>img').after(d);p.classList.add('diepte')};
const sophie=stage.querySelector('[data-id=sophie]>img');
const vulKaarten=()=>{stage.querySelectorAll(rij.matches?'.p':'.p.on').forEach(laag)};
sophie.srcset='images/galerij/sophie-vinyl-640.webp 640w, images/galerij/sophie-vinyl-1086.webp 1086w';sophie.src='images/galerij/sophie-vinyl-1086.webp';sophie.alt='Sophie in een donkerpaarse satijnen blouse zit met een vinylplaat op het kleed, tussen kaarsen en een glas rode wijn';
vulKaarten();
new MutationObserver(vulKaarten).observe(stage,{subtree:true,attributeFilter:['class']});
rij.addEventListener('change',vulKaarten);
}
