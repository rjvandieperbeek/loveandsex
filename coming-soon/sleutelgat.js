/* De voorpagina leeft: diepte bij Sophie, licht door de deur, en "Kijk door het sleutelgat".
   De bezoeker sleept een sleutelgat van licht door een donkere kamer. Wie in het licht komt, zegt één zin.
   Alles is vooraf geschreven. Er wordt niets bewaard of verstuurd. Zonder JavaScript blijft de pagina gewoon leesbaar. */
{
const WIE=[
  /* x en y: plek van het gezicht in de kamer (1 = hoogte van het scherm), b: breedte van het gezicht,
     fx fy fb: waar het gezicht in de foto zit. Eerst de achterste rij. */
  {id:'malik',naam:'Malik',zin:'Rustig maar. Ik had je allang gezien.',x:.13,y:.27,b:.105,fx:.46,fy:.19,fb:.19},
  {id:'amara',naam:'Amara',zin:'Gluren mag. Maar dan wil ik weten waar je naar zoekt.',x:.55,y:.235,b:.1,fx:.43,fy:.135,fb:.16},
  {id:'mateo',naam:'Mateo',zin:'Blijf daar niet staan. Er is plek naast me.',x:.95,y:.27,b:.105,fx:.52,fy:.26,fb:.22},
  {id:'sophie',naam:'Sophie',zin:'Hé, jij! Ik was nog aan het typen.',x:1.36,y:.25,b:.105,fx:.52,fy:.2,fb:.19},
  {id:'romy',naam:'Romy',zin:'Wedden dat je straks nog een keer kijkt?',x:.33,y:.53,b:.13,fx:.4,fy:.29,fb:.22,voor:1},
  {id:'ravi',naam:'Ravi',zin:'Ik had een perfecte openingszin. Door jou ben ik hem kwijt.',x:.75,y:.55,b:.13,fx:.53,fy:.29,fb:.24,voor:1},
  {id:'samira',naam:'Samira',zin:'Dichterbij. Dit fluister ik maar één keer.',x:1.16,y:.52,b:.13,fx:.52,fy:.28,fb:.23,voor:1},
  {id:'yuna',naam:'Yuna',zin:'Sst. Ik kan je horen ademen.',x:1.55,y:.55,b:.13,fx:.55,fy:.32,fb:.24,voor:1}
];
const BREED=1.96; /* breedte van de kamer, in schermhoogtes */
const kalm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(q,r=document)=>r.querySelector(q);
const wacht=ms=>new Promise(r=>setTimeout(r,ms));
const klem=(v,a,b)=>Math.min(b,Math.max(a,v));

/* 1. Diepte bij Sophie: ze beweegt iets meer dan haar kamer, met de muis, het scrollen en een trage ademhaling */
const kamer=$('.kamer'),los=$('.los');
if(!kalm&&kamer){
  let lus=0,mx=0,my=0,x=0,y=0;
  if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
  const stap=t=>{
    lus=requestAnimationFrame(stap);
    x+=(mx-x)*.05;y+=(my-y)*.05;
    const wx=x*10+Math.sin(t/3100)*5,wy=y*6+Math.sin(t/2300)*3,s=Math.max(0,scrollY);
    kamer.style.transform=`translate(${-wx*.7}px,${s*.16-wy*.5}px) scale(1.06)`;
    los.style.transform=`translate(${wx}px,${s*.05+wy}px) scale(${1.035+Math.sin(t/2300)*.004})`;
  };
  new IntersectionObserver(e=>{cancelAnimationFrame(lus);if(e.at(-1).isIntersecting)lus=requestAnimationFrame(stap)}).observe($('.begin'));
}

/* 2. Lichtstralen uit het sleutelgat (eigen shader, zelfde als bij de uitlegpagina) */
const deur=$('#deur'),stralen=$('.stralen');
{
  const g=stralen.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});
  const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS=`precision highp float;uniform vec2 r;uniform float t;uniform vec2 b;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 u=gl_FragCoord.xy/r;float v=r.x/r.y;vec2 d=(u-b)*vec2(v,1.);float l=length(d),g=atan(d.x,-d.y);
float s=.5+.5*sin(g*11.+t*.21)*sin(g*7.-t*.13+1.7);s*=.55+.45*sin(g*23.-t*.17);s=pow(max(s,0.),1.5);
float o=s*smoothstep(.95,.03,l)*smoothstep(.01,.09,l)*.6+.5*exp(-l*13.);float z=0.;
for(int i=0;i<3;i++){float n=float(i);vec2 c=vec2(u.x*v,u.y)*(6.+n*4.)+vec2(sin(t*.09+n)*.5,-t*(.07+.03*n));vec2 q=floor(c),w=fract(c)-.5;float e=h(q+n*17.);
if(e>.7){vec2 m=(vec2(h(q+3.),h(q+7.))-.5)*.6;float R=.03+.06*h(q+11.);z+=smoothstep(R,R*.25,length(w-m))*(.35+.65*sin(t*.7+e*40.)*sin(t*.31+e*9.))*(1.-n*.22);}}
o+=max(z,0.)*.55*smoothstep(.8,.1,l);gl_FragColor=vec4(vec3(1.,.68,.34)*o,o);}`;
  const mk=(s,x)=>{const o=g.createShader(s);g.shaderSource(o,x);g.compileShader(o);return o};
  const p=g?.createProgram();
  if(g){
    g.attachShader(p,mk(g.VERTEX_SHADER,VS));g.attachShader(p,mk(g.FRAGMENT_SHADER,FS));g.linkProgram(p);
    if(g.getProgramParameter(p,g.LINK_STATUS)){
      g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
      const a=g.getAttribLocation(p,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
      const U=n=>g.getUniformLocation(p,n),r=U('r'),t=U('t'),b=U('b');
      const teken=s=>{g.uniform2f(r,stralen.width,stralen.height);g.uniform1f(t,s/1000+20);g.uniform2f(b,.5,innerWidth>820?.64:.67);g.drawArrays(g.TRIANGLES,0,3)};
      let lus=0,was=0;const stap=s=>{lus=requestAnimationFrame(stap);if(s-was>32){was=s;teken(s)}};
      new ResizeObserver(()=>{const w=klem(stralen.clientWidth*.5|0,2,800);stralen.width=w;stralen.height=Math.max(2,Math.round(w*stralen.clientHeight/(stralen.clientWidth||1)));g.viewport(0,0,stralen.width,stralen.height);teken(4000)}).observe(stralen);
      if(!kalm)new IntersectionObserver(e=>{cancelAnimationFrame(lus);if(e.at(-1).isIntersecting)lus=requestAnimationFrame(stap)}).observe(deur);
    }
  }
}

/* 3. De kamer achter het sleutelgat */
const dlg=$('#gluur'),doek=$('canvas',dlg),c=doek.getContext('2d'),zegt=$('.zegt',dlg),lichtjes=$('.lichtjes',dlg),paneel=$('.paneel');
const knoppen=[...document.querySelectorAll('[data-gluur]')];
let W=0,H=0,D=1,R=0,sjabloon,achtergrond;          /* maten en vooraf getekende stukken */
let hx=0,hy=0,dx=0,dy=0,camx=0,groei=0;             /* het gat, waar het heen wil, en hoe ver de kamer schuift */
let gezien=new Set(),bij=null,sinds=0,vol=0,fase='',lus=0,vorige=0,aangeraakt=false,start=0,volStart=0,vanRechts=false;

const laden=()=>WIE.every(w=>w.beeld)||WIE.forEach(w=>{w.beeld=new Image();w.beeld.src=`coming-soon/gluren/${w.id}.webp`});
/* Alvast laden zodra de deur in de buurt komt, zodat het openen niet hapert */
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){laden();o.disconnect()}},{rootMargin:'60%'}).observe(deur);

const gat=(k,x,y,r)=>{
  const a=Math.PI*.345;
  k.beginPath();k.arc(x,y,r,Math.PI-a,a);
  k.lineTo(x+r*.74,y+r*2.12);k.quadraticCurveTo(x+r*.76,y+r*2.26,x+r*.62,y+r*2.26);
  k.lineTo(x-r*.62,y+r*2.26);k.quadraticCurveTo(x-r*.76,y+r*2.26,x-r*.74,y+r*2.12);k.closePath();
};
const DONKER='#0b0505';
const maat=()=>{
  W=dlg.clientWidth;H=dlg.clientHeight;D=Math.min(2,devicePixelRatio||1);doek.width=W*D;doek.height=H*D;
  R=Math.min(W*.29,H*.17);
  /* Sjabloon: een donker vlak met het gat erin en een smalle koperen rand */
  const s=sjabloon=document.createElement('canvas');s.width=s.height=Math.ceil(R*4*D);
  const k=s.getContext('2d');k.scale(D,D);k.fillStyle=DONKER;k.fillRect(0,0,R*4,R*4);
  k.globalCompositeOperation='destination-out';gat(k,R*2,R*1.4,R);k.fill();
  k.globalCompositeOperation='source-over';
  /* zachte schaduw naar binnen */
  k.save();gat(k,R*2,R*1.4,R);k.clip();k.shadowColor=DONKER;k.shadowBlur=R*.42*D;k.lineWidth=R*.12;k.strokeStyle=DONKER;for(let i=0;i<3;i++){gat(k,R*2,R*1.4,R*1.05);k.stroke()}k.restore();
  const g=k.createLinearGradient(R,R*.4,R*3,R*3.6);g.addColorStop(0,'#fff0c4');g.addColorStop(.3,'#c98f45');g.addColorStop(.6,'#5c3414');g.addColorStop(1,'#eebd76');
  k.lineWidth=Math.max(2,R*.028);k.strokeStyle=g;gat(k,R*2,R*1.4,R);k.stroke();
  /* De kamer zelf: wijnrode wand met kaarsen in de verte */
  const a=achtergrond=document.createElement('canvas');a.width=900;a.height=520;const q=a.getContext('2d');
  const l=q.createLinearGradient(0,0,0,520);l.addColorStop(0,'#2a0f12');l.addColorStop(.45,'#5b2a22');l.addColorStop(1,'#1c0a0a');q.fillStyle=l;q.fillRect(0,0,900,520);
  let z=7;const rnd=()=>(z=z*16807%2147483647)/2147483647;
  for(let i=0;i<46;i++){const x=rnd()*900,y=110+rnd()*200,r=6+rnd()*26,o=q.createRadialGradient(x,y,0,x,y,r);const s=.25+rnd()*.5;o.addColorStop(0,`rgba(255,200,120,${s})`);o.addColorStop(.6,`rgba(240,150,70,${s*.55})`);o.addColorStop(1,'rgba(240,140,60,0)');q.fillStyle=o;q.fillRect(x-r,y-r,r*2,r*2)}
};
const kamerBreed=()=>Math.max(W*1.04,H*BREED);
/* Waar iemands gezicht nu op het scherm staat. De achterste rij schuift minder mee: dat geeft de diepte. */
const plek=w=>{const B=kamerBreed(),f=w.voor?1:.9,m=(B-W)/2;return[(w.x+.12)/BREED*B-m-(camx-m)*f,w.y*H-(hy/H-.45)*H*(w.voor?.07:.035)]};
const figuur=w=>{const i=w.beeld;if(!i?.naturalWidth)return;const[x,y]=plek(w),b=w.b*H/w.fb,h=b*4/3;if(x-b>W||x+b<0)return;c.drawImage(i,x-b*w.fx,y-h*w.fy,b,h)};

const teken=t=>{
  c.setTransform(D,0,0,D,0,0);
  const B=kamerBreed(),bw=B*1.1;
  c.globalAlpha=1;c.drawImage(achtergrond,-(B*1.1-W)*(camx/Math.max(1,B-W)||0),-H*.03,bw,H*1.06);
  for(const w of WIE)if(!w.voor)figuur(w);
  c.fillStyle='rgba(20,7,6,.3)';c.fillRect(0,0,W,H);
  for(const w of WIE)if(w.voor)figuur(w);
  /* kaarslicht flakkert over de hele kamer */
  c.fillStyle=`rgba(20,6,4,${kalm?.05:.07+.05*Math.sin(t/170)*Math.sin(t/410)})`;c.fillRect(0,0,W,H);
  /* donker om het gat heen; aan het eind gaat overal het licht aan */
  const r=R*groei,S=r*4,x=hx-r*2,y=hy-r*1.4,uit=1-vol;
  if(uit>0){
    c.globalAlpha=uit;c.fillStyle=DONKER;
    c.fillRect(0,0,W,Math.max(0,y+1));c.fillRect(0,y+S-1,W,Math.max(0,H-y-S+1));c.fillRect(0,y,Math.max(0,x+1),S);c.fillRect(x+S-1,y,Math.max(0,W-x-S+1),S);
    c.drawImage(sjabloon,x,y,S,S);
    /* wie al gezien is, blijft vaag zichtbaar in het donker */
    c.globalAlpha=uit*.15;for(const w of WIE)if(gezien.has(w.id))figuur(w);
    c.globalAlpha=1;
  }
  const g=c.createLinearGradient(0,H*.58,0,H);g.addColorStop(0,'rgba(11,5,5,0)');g.addColorStop(.6,'rgba(11,5,5,.82)');g.addColorStop(1,'rgba(11,5,5,.96)');c.fillStyle=g;c.fillRect(0,H*.58,W,H*.42);
};
const zeg=(naam,zin)=>{$('.naam',zegt).textContent=naam;$('.zin',zegt).textContent=zin;zegt.classList.remove('op');void zegt.offsetWidth;zegt.classList.add('op')};

const stap=t=>{
  lus=requestAnimationFrame(stap);const dt=Math.min(50,t-vorige||16);vorige=t;
  /* Zolang niemand sleept, dwaalt het licht zelf een beetje: zo zie je wat de bedoeling is */
  if(!aangeraakt&&!kalm){const s=(t-start)/1000;dx=W*(.5+.3*Math.sin(s*.75));dy=H*(.33+.1*Math.sin(s*.55+1))}
  const e=1-Math.exp(-dt/110);hx+=(dx-hx)*e;hy+=(dy-hy)*e;
  /* Aan het eind glijdt je blik langs alle acht */
  if(fase==='vol'&&!kalm){const p=klem((t-volStart-500)/4300,0,1),z=p*p*(3-2*p);camx+=((kamerBreed()-W)*(vanRechts?1-z:z)-camx)*(1-Math.exp(-dt/300))}
  else camx+=((kamerBreed()-W)*klem((hx-W*.12)/(W*.76),0,1)-camx)*(1-Math.exp(-dt/170));
  groei+=(1-groei)*(1-Math.exp(-dt/260));
  if(fase==='vol')vol=Math.min(1,vol+dt/1100);
  teken(t);
  if(fase!=='kijk')return;
  /* Wie staat er midden in het licht? */
  let wie=null,best=R*.72;for(const w of WIE){const[x,y]=plek(w),d=Math.hypot(x-hx,y-hy-R*.1);if(d<best){best=d;wie=w}}
  if(wie!==bij){bij=wie;sinds=t}
  if(wie&&aangeraakt&&t-sinds>260&&wie.id!==dlg.dataset.nu){
    dlg.dataset.nu=wie.id;zeg(wie.naam,wie.zin);
    if(!gezien.has(wie.id)){gezien.add(wie.id);const b=lichtjes.children[VOLGORDE.indexOf(wie)];b.classList.add('aan');b.setAttribute('aria-label',`${wie.naam}, gezien`);if(gezien.size===WIE.length)slot()}
  }
};
/* Van links naar rechts, zodat de lichtjes onderin kloppen met de kamer */
const VOLGORDE=[...WIE].sort((a,b)=>a.x-b.x);
VOLGORDE.forEach((w,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`Licht op plek ${i+1}`);b.addEventListener('click',()=>naar(w));lichtjes.append(b)});
/* Schuift het licht naar één persoon. Zoekt de plek waar gat en gezicht samenvallen. */
const naar=w=>{if(fase!=='kijk')return;aangeraakt=true;const B=kamerBreed(),m=(B-W)/2,f=w.voor?1:.9;let x=W/2;
  for(let i=0;i<40;i++){const cam=(B-W)*klem((x-W*.12)/(W*.76),0,1);x+=(((w.x+.12)/BREED*B-m-(cam-m)*f)-x)*.18}
  dx=klem(x,0,W);dy=w.y*H-R*.1};

/* Alle acht gezien: het licht gaat aan, iedereen kijkt terug, en dan valt de deur dicht */
let beurt=0;
const slot=async()=>{
  const ik=beurt;await wacht(2600);if(ik!==beurt)return;
  fase='vol';volStart=performance.now();vanRechts=hx>W/2;zeg('','Acht paar ogen. Allemaal op jou.');
  await wacht(kalm?3300:5400);if(ik!==beurt)return;sluit();
};
const sluit=async()=>{
  if(fase==='dicht'||!dlg.open)return;
  beurt++;fase='dicht';const n=gezien.size;
  dlg.classList.add('klap');await wacht(kalm?500:1000);
  cancelAnimationFrame(lus);
  const rest=WIE.length-n,TEL=['','Eén','Twee','Drie','Vier','Vijf','Zes','Zeven','Acht'];
  $('#deur-kop').textContent=rest?'Nu al genoeg gezien?':'Betrapt.';
  $('#deur-tekst').textContent=rest?(rest===1?'Eén van hen zit nog in het donker.':`${TEL[rest]} van hen zitten nog in het donker.`):'Zij hebben jou ook gezien. Op de openingsdag gaat de deur wel open.';
  for(const b of knoppen)b.textContent='Kijk nog een keer';
  deur.classList.add('uit');
  /* De dichte deur op de pagina ligt precies op dezelfde plek, zodat je geen overgang ziet */
  deur.scrollIntoView({block:'start',behavior:'instant'});
  dlg.close();dlg.classList.remove('klap');document.documentElement.style.overflow='';
  $('#deur-kop').focus({preventScroll:true});
  await wacht(1500);deur.classList.remove('uit');
  if(!rest){await wacht(1300);if(!dlg.open&&Math.abs(deur.getBoundingClientRect().top)<40)$('#mailen').scrollIntoView({block:'end',behavior:kalm?'auto':'smooth'})}
};
const open=async()=>{
  if(dlg.open||fase==='open')return;
  fase='open';beurt++;laden();
  if(!kalm){
    /* Naar de deur, en dan met je oog naar het gat toe */
    if(Math.abs(deur.getBoundingClientRect().top)>innerHeight*.5){deur.scrollIntoView({behavior:'smooth'});await wacht(900)}
    deur.classList.add('duik');
    await Promise.all([paneel.animate([{transform:'none'},{transform:'scale(13)'}],{duration:1000,easing:'cubic-bezier(.7,0,.9,.6)'}).finished,
      $('.zeg').animate([{opacity:1},{opacity:0,offset:.4},{opacity:0}],{duration:1000}).finished]);
    deur.classList.remove('duik');
  }
  await Promise.race([Promise.all(WIE.map(w=>w.beeld.decode().catch(()=>{}))),wacht(4000)]);
  gezien=new Set();bij=null;vol=0;groei=kalm?1:.25;aangeraakt=false;delete dlg.dataset.nu;
  [...lichtjes.children].forEach((b,i)=>{b.classList.remove('aan');b.setAttribute('aria-label',`Licht op plek ${i+1}`)});
  document.documentElement.style.overflow='hidden';dlg.showModal();maat();
  hx=dx=W/2;hy=dy=H*.36;camx=(kamerBreed()-W)/2;start=vorige=performance.now();fase='kijk';
  zeg('','Sleep het licht door de kamer.');
  lus=requestAnimationFrame(stap);
};
const wijs=e=>{if(fase!=='kijk')return;aangeraakt=true;
  /* Op een telefoon hangt het gat boven je vinger, anders zie je niets */
  dx=klem(e.clientX,0,W);dy=klem(e.clientY-(e.pointerType==='mouse'?R*.3:R*1.5),R*.6,H*.72)};
doek.addEventListener('pointerdown',e=>{doek.setPointerCapture(e.pointerId);wijs(e)});
doek.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)wijs(e)});
dlg.addEventListener('contextmenu',e=>e.preventDefault());
dlg.addEventListener('keydown',e=>{const s={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!s||fase!=='kijk')return;e.preventDefault();aangeraakt=true;dx=klem(dx+s[0]*W*.06,0,W);dy=klem(dy+s[1]*H*.05,R*.6,H*.72)});
dlg.addEventListener('cancel',e=>{e.preventDefault();sluit()});
$('.sluit',dlg).addEventListener('click',sluit);
addEventListener('resize',()=>{if(dlg.open)maat()});
for(const b of knoppen){b.hidden=false;b.addEventListener('click',open)}
}
