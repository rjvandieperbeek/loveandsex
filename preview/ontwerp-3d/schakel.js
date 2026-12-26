/* Alleen voor het voorbeeld: wisselt tussen Vóór en Na, en houdt je op deze pagina. */
{
const na=document.getElementById('na'),knop=[...document.querySelectorAll('.wissel button')],meld=document.querySelector('.melding');let t;
const zet=v=>{const f=scrollY/(document.documentElement.scrollHeight-innerHeight||1);na.disabled=!v;knop.forEach(b=>b.setAttribute('aria-pressed',(b.dataset.na==='1')===v));requestAnimationFrame(()=>{if(f>.02)scrollTo({top:f*(document.documentElement.scrollHeight-innerHeight),behavior:'instant'})});dispatchEvent(new Event('resize'));dispatchEvent(new CustomEvent('las:wissel',{detail:v}))};
knop.forEach(b=>b.onclick=()=>zet(b.dataset.na==='1'));zet(true);
const zeg=x=>{meld.textContent=x;meld.classList.add('aan');clearTimeout(t);t=setTimeout(()=>meld.classList.remove('aan'),2600)};
addEventListener('click',e=>{
  const a=e.target.closest('a,.kaart .btn,#deur');if(!a||a.closest('.wissel'))return;
  const h=a.getAttribute('href')||'';
  if(h.startsWith('#')){e.preventDefault();document.querySelector(h)?.scrollIntoView({behavior:'smooth'});return}
  e.preventDefault();e.stopPropagation();zeg('Dit is een voorbeeld van alleen de homepage.');
},true);
}
