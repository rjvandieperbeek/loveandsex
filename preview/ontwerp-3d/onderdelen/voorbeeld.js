/* Alleen voor het voorbeeld, laadt als eerste. Er is geen server: antwoorden komen hier vandaan en er wordt niets verstuurd of bewaard. */
{
const pagina=document.documentElement.dataset.pagina;
try{
  sessionStorage.setItem('las-adult-confirmed','yes');
  if(pagina==='dashboard')localStorage.setItem('las-in','1');else localStorage.removeItem('las-in');
  localStorage.removeItem('las-samen-tafel');
}catch{/* opslag uit */}
const t=Math.floor(Date.now()/1000);
const ik={naam:'Robert',mail:'naam@voorbeeld.nl',avond:'verras',deur:'sophie',sinds:t-3e5,leeftijd:true,onthoud:true,credits:120,gratis:0,ai:{wie:[],akkoord:false,aanbieders:[]},betalen:{kassa:false,maximum:30,uitgegeven:0,abo:null},max:3000,avonden:[],abo:null,bestellingen:[],gesprekken:[{id:'sophie',berichten:24,laatst:t-4e3},{id:'romy',berichten:9,laatst:t-9e4}],overzicht:[{aantal:120,wat:'Vonken',op:t-9e4}]};
const nee={ok:false,error:'voorbeeld',message:'Dit is een voorbeeld, hier wordt niets verstuurd.'};
const leeftijd=g=>{const m=String(g||'').match(/(\d{4})-(\d\d?)-(\d\d?)/);if(!m)return 99;const n=new Date();return n.getFullYear()-m[1]-((n.getMonth()+1)*100+n.getDate()<m[2]*100+ +m[3]?1:0)};
const antwoord=(wat,d)=>{
  if(wat==='samen')return{ok:false,error:'voorbeeld',message:'In dit voorbeeld kun je de avond nog niet starten.'};
  if(wat==='me')return pagina==='dashboard'?{ok:true,ik}:{ok:false,error:'login'};
  if(wat==='age')return leeftijd(d.geboren)<18?{ok:false,error:'young',message:'Deze site is voor 18 jaar en ouder.'}:{ok:true,ik};
  if(wat==='register'||wat==='forgot')return{ok:true};
  if(wat==='login')return{ok:true,ik};
  return nee;
};
const echt=window.fetch.bind(window);
window.fetch=(u,o)=>{
  const s=String(u);if(!s.startsWith('api/'))return echt(u,o);
  let d={};try{d=JSON.parse(o?.body||'{}')}catch{/* leeg */}
  const r=JSON.stringify(antwoord(s.split('do=')[1]||'',d));
  return new Promise(k=>setTimeout(()=>k(new Response(r,{headers:{'Content-Type':'application/json'}})),250));
};
const roep=x=>parent.postMessage({las:1,pagina,...x},'*');
/* Links naar een van de vier onderdelen wisselen van tab, andere pagina's horen niet bij het voorbeeld. */
addEventListener('click',e=>{
  const deur=e.target.closest?.('#deuren button');if(deur&&pagina==='kamer'&&!deur.matches('[aria-current]')){e.preventDefault();e.stopPropagation();roep({zeg:'In dit voorbeeld kun je alleen bij Sophie naar binnen.'});return}
  const a=e.target.closest?.('a[href]');if(!a)return;const h=a.getAttribute('href');if(h.startsWith('#'))return;
  e.preventDefault();e.stopPropagation();
  const m=h.match(/^(account|dashboard|kamer|samen)\.html(#[a-z]+)?/);roep(m?{naar:m[1],hash:m[2]||''}:{zeg:'Die pagina hoort niet bij dit voorbeeld.'});
},true);
const zet=na=>{const l=document.getElementById('na');if(!l||l.disabled===!na)return;l.disabled=!na;dispatchEvent(new Event('resize'));dispatchEvent(new CustomEvent('las:wissel',{detail:na}))};
addEventListener('message',e=>{if(e.source===parent&&e.data?.las==='zet')zet(e.data.na)});
addEventListener('DOMContentLoaded',()=>roep({klaar:true}));
}
