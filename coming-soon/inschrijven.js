/* Inschrijven voor de opening: het formulier op de voorpagina, en bevestigen of uitschrijven op /inschrijven.
   Bevestigen gaat pas na een klik, want mailprogramma's openen links soms zelf al. */
{
const $=id=>document.getElementById(id);
const vraag=async(actie,data)=>{
  try{
    const r=await fetch(`/inschrijven/api.php?do=${actie}`,{method:'POST',headers:{'Content-Type':'application/json','X-LAS':'1'},body:JSON.stringify(data)});
    return await r.json();
  }catch{return{ok:false,message:'Er is geen verbinding. Probeer het zo nog eens.'}}
};

const lijst=$('lijst');
if(lijst){
  const mail=$('mail'),fout=$('mail-fout'),knop=lijst.querySelector('button');
  const mis=(tekst,veld)=>{fout.textContent=tekst;mail.toggleAttribute('aria-invalid',false);if(veld){mail.setAttribute('aria-invalid','true');mail.focus()}};
  mail.addEventListener('input',()=>mis(''));
  lijst.addEventListener('submit',async e=>{
    e.preventDefault();
    if(knop.disabled)return;
    if(!mail.value.trim()||!mail.checkValidity())return mis('Vul een volledig e-mailadres in, bijvoorbeeld jij@voorbeeld.nl.',true);
    mis('');knop.disabled=true;
    const r=await vraag('inschrijven',{mail:mail.value});
    knop.disabled=false;
    if(!r.ok)return mis(r.message,r.field==='mail');
    const klaar=document.createElement('div');
    klaar.className='klaar';klaar.tabIndex=-1;
    klaar.innerHTML='<h2>Kijk even in je mail</h2><p>We sturen je een link om je adres te bevestigen. Daarna sta je op de lijst. Niets gekregen? Kijk dan bij ongewenste mail.</p>';
    lijst.replaceWith(klaar);klaar.focus();
  });
}

const doe=$('doe');
if(doe){
  const TEKST={
    bevestigen:{kop:'Nog één klik',uitleg:'Bevestig dat we je één keer mogen mailen, op de dag dat we opengaan.',knop:'Zet mij op de lijst',
      klaar:'Je staat op de lijst',daarna:'Je hoort van ons als de deur opengaat. Uitschrijven kan altijd met de link in je mail.'},
    uitschrijven:{kop:'Wil je van de lijst af?',uitleg:'We wissen je adres dan meteen. Je krijgt geen mail als we opengaan.',knop:'Haal mij van de lijst',
      klaar:'Je staat niet meer op de lijst',daarna:'Je adres is gewist. Bedenk je je, dan kun je je opnieuw inschrijven.'}
  };
  const toon=()=>{
    const [,actie,code]=location.hash.match(/^#(bevestigen|uitschrijven)=(\w+)$/)||[],t=TEKST[actie];
    if(!t)return;
    $('kop').textContent=t.kop;$('uitleg').textContent=t.uitleg;$('knop').textContent=t.knop;doe.hidden=false;$('terug').hidden=true;
    doe.onsubmit=async e=>{
      e.preventDefault();
      if($('knop').disabled)return;
      $('knop').disabled=true;
      const r=await vraag(actie,{code});
      $('knop').disabled=false;
      if(!r.ok){$('uitleg').textContent=r.message;if(r.error==='code'){$('kop').textContent='Deze link werkt niet meer';doe.hidden=true;$('terug').hidden=false}return}
      $('kop').textContent=t.klaar;$('uitleg').textContent=t.daarna;doe.hidden=true;$('terug').hidden=false;$('kop').focus();
    };
  };
  addEventListener('hashchange',toon);toon();
}
}
