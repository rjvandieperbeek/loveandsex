/* Hartjes in de kamer. Voegt alleen een teken toe aan bestaande berichten; het gesprek, de keuzes en de spelletjes blijven van kamer.js.
   Het personage geeft er af en toe een, nooit elke keer: op je tweede bericht en daarna om de drie. */
{
const lijst=document.getElementById('lijst'),HART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3.500 15.300 3.500 9.200A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.500 2.700c0 6.100-8.500 11.300-8.500 11.300Z"/></svg>';
let teller=0;
const vanMij=n=>{if(++teller%3!==2)return;setTimeout(()=>{if(!n.isConnected||n.querySelector('.lh'))return;const h=document.createElement('span');h.className='lh';h.setAttribute('role','img');h.setAttribute('aria-label','Hartje');h.innerHTML=HART;n.append(h)},1300)};
const vanHaar=n=>{
  lijst.querySelectorAll('.laatste').forEach(x=>x.classList.remove('laatste'));n.classList.add('laatste');if(n.querySelector('.lh'))return;
  const b=document.createElement('button');b.type='button';b.className='lh';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Geef dit bericht een hartje');b.innerHTML=HART;
  b.onclick=()=>b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));n.append(b);
};
new MutationObserver(r=>{for(const m of r)for(const n of m.addedNodes)if(n.nodeType===1){if(n.matches('.jij'))vanMij(n);else if(n.matches('.zij:not(.concept)'))vanHaar(n)}}).observe(lijst,{childList:true});
}
