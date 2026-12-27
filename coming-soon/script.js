/* Sophie begint aan een bericht, wist het, en houdt het spannend. Speelt één keer af. */
{
const full=document.getElementById('full'),typed=document.getElementById('typed');
const bubble=full.parentElement;
const erased=['Niet stiekem kijken, hoor.','Oké. Een klein beetje dan.'];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const write=async text=>{
  const ch=Array.from(text);
  for(let i=1;i<=ch.length;i++){typed.textContent=ch.slice(0,i).join('');await wait('.?'.includes(ch[i-1])?240:34+Math.random()*34)}
};
const erase=async()=>{
  const ch=Array.from(typed.textContent);
  while(ch.length){ch.pop();typed.textContent=ch.join('');await wait(17)}
};
const play=async()=>{
  typed.textContent='';bubble.classList.add('typing');
  await wait(900);
  for(const line of erased){await write(line);await wait(1300);await erase();await wait(450)}
  await write(full.textContent);await wait(500);
  typed.textContent='';bubble.classList.remove('typing');
};
/* Wie minder beweging wil, ziet meteen de laatste zin. */
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play();
}
