/* Mijn profiel: de foto achter je sleutel volgt wie je kiest bij "Wie doet er voor je open?". Leest alleen de keuze; bewaren doet dashboard.js. */
{
const vak=document.createElement('div');vak.className='pf';vak.setAttribute('aria-hidden','true');document.querySelector('#prof .id').prepend(vak);
let nu='';
const toon=()=>requestAnimationFrame(()=>{
  const id=document.querySelector('#stones :checked')?.value;if(!id||id===nu)return;nu=id;
  document.querySelector('#prof .id').style.setProperty('--pt',window.COMPANIONS.find(c=>c.id===id).color);
  let laag=vak.querySelector(`[data-van=${id}]`);
  if(!laag){
    laag=document.createElement('div');laag.dataset.van=id;
    for(const [k,s] of [['pr','ruimte'],['pl','lijf']]){const i=new Image;i.className=k;i.alt='';i.src=`images/avond/${id}-${s}.webp`;laag.append(i)}
    vak.append(laag);
  }
  Promise.all([...laag.children].map(i=>i.decode())).then(()=>{if(nu===id)for(const l of vak.children)l.classList.toggle('nu',l===laag)}).catch(()=>{});
});
for(const t of ['change','click'])document.addEventListener(t,toon);
/* Pas laden als het profiel echt open is */
new MutationObserver(toon).observe(document.getElementById('prof'),{attributes:true,attributeFilter:['hidden']});toon();
}
