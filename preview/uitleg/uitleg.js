/* Gedeelde stukken van de uitlegpagina. Het spel zelf staat in samen.js. */
{
/* De tekeningen van de plekken komen uit plek.js, dezelfde als in het spel */
const PLEK = window.LAS_PLEK;
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const stil=matchMedia('(prefers-reduced-motion:reduce)').matches;
const teken=(id,trek)=>`<svg viewBox="0 0 200 112" aria-hidden="true"${trek?' class="trek"':''}>${trek?PLEK[id].replace(/<(path|ellipse|circle) /g,'<$1 pathLength="1" '):PLEK[id]}</svg>`;

/* Wie vanaf een uitnodiging komt kijken, gaat met diezelfde uitnodiging terug naar het spel */
const uitnodiging=/^#kom=[0-9a-f]{32}$/.exec(location.hash)?.[0];
if(uitnodiging)$$('a[href="samen.html"]').forEach(a=>{a.href='samen.html'+uitnodiging;a.textContent='Terug naar Romy'});

/* 1. De deur gaat één keer open bij het laden */
const op=$('#opening');
if(op){const d=$$('.hout',op),zet=n=>d.forEach((x,i)=>x.classList.toggle('nu',i===n));
  if(stil)op.classList.remove('dicht');
  else Promise.all($$('img',op).map(i=>i.decode().catch(()=>{}))).then(()=>{zet(0);d.forEach((_,i)=>setTimeout(()=>zet(i),500+i*130));setTimeout(()=>op.classList.remove('dicht'),700)})}

/* 2. Licht: onze eigen shaders van versie 3 (stralen en zijde), op halve scherpte en alleen als het in beeld is */
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const KOP='precision highp float;uniform vec2 r;uniform float t;uniform vec2 b;uniform vec3 k;uniform float a;';
const FS={
stralen:KOP+`
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 u=gl_FragCoord.xy/r;float v=r.x/r.y;vec2 d=(u-b)*vec2(v,1.);float l=length(d),g=atan(d.x,-d.y);
float s=.5+.5*sin(g*17.+t*.21)*sin(g*9.-t*.13+1.7);s*=.55+.45*sin(g*31.-t*.17);s=pow(max(s,0.),1.6);
float f=smoothstep(1.55,.05,l)*smoothstep(0.,.22,l);
float o=s*f*.62+.34*exp(-l*5.);
float z=0.;for(int i=0;i<3;i++){float n=float(i);vec2 c=vec2(u.x*v,u.y)*(5.+n*3.5)+vec2(sin(t*.09+n)*.5,-t*(.07+.03*n));vec2 q=floor(c);vec2 w=fract(c)-.5;float e=h(q+n*17.);
if(e>.72){vec2 m=(vec2(h(q+3.),h(q+7.))-.5)*.6;float R=.035+.07*h(q+11.);z+=smoothstep(R,R*.25,length(w-m))*(.35+.65*sin(t*.7+e*40.)*sin(t*.31+e*9.))*(1.-n*.22);}}
o+=max(z,0.)*.5*smoothstep(1.7,.2,l);o*=a;gl_FragColor=vec4(k*o,o);}`,
zijde:KOP+`
float H(vec2 p){float w=sin(p.y*1.7+t*.16)*.9+sin(p.x*.9-t*.11)*.7;return sin(p.x*1.9+p.y*2.3+w*1.5)*.5+sin(p.x*3.1-p.y*1.2+w*2.1+t*.09)*.27+sin(p.y*5.2+p.x*1.1+w*2.7)*.12;}
void main(){vec2 u=gl_FragCoord.xy/r;vec2 p=(u-.5)*vec2(r.x/r.y,1.)*2.1;float e=.02,c=H(p);vec3 n=normalize(vec3(c-H(p+vec2(e,0.)),c-H(p+vec2(0.,e)),e*1.15));
vec3 L=normalize(vec3((b.x-.5)*1.4-.3,(b.y-.5)*1.2+.6,.75));float q=max(dot(n,L),0.),s=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),9.);
vec3 o=k*(.16+.62*q)+mix(k,vec3(1.,.76,.55),.6)*s*.34;float m=smoothstep(0.,.3,u.y)*smoothstep(1.,.7,u.y);o*=mix(.35,1.,m);gl_FragColor=vec4(o*a,a);}`};
const licht=(c,soort,kleur,bron,sterk)=>{const g=c?.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'});if(!g)return null;
  const mk=(t,x)=>{const o=g.createShader(t);g.shaderSource(o,x);g.compileShader(o);return o},pr=g.createProgram();g.attachShader(pr,mk(g.VERTEX_SHADER,VS));g.attachShader(pr,mk(g.FRAGMENT_SHADER,FS[soort]));g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))return null;
  g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const pl=g.getAttribLocation(pr,'p');g.enableVertexAttribArray(pl);g.vertexAttribPointer(pl,2,g.FLOAT,false,0,0);
  const U=n=>g.getUniformLocation(pr,n),u={r:U('r'),t:U('t'),b:U('b'),k:U('k'),a:U('a')},nu={kleur:[...kleur],doel:[...kleur]};
  const teken=s=>{for(let i=0;i<3;i++)nu.kleur[i]+=(nu.doel[i]-nu.kleur[i])*(stil?1:.05);g.uniform2f(u.r,c.width,c.height);g.uniform1f(u.t,s/1000+20);g.uniform2f(u.b,...bron);g.uniform3f(u.k,...nu.kleur);g.uniform1f(u.a,sterk);g.drawArrays(g.TRIANGLES,0,3)};
  let lus=0,was=0;const stap=s=>{lus=requestAnimationFrame(stap);if(s-was>32){was=s;teken(s)}};
  new ResizeObserver(()=>{const w=Math.min(800,Math.max(2,c.clientWidth*.5|0));c.width=w;c.height=Math.max(2,Math.round(w*c.clientHeight/(c.clientWidth||1)));g.viewport(0,0,c.width,c.height);teken(4000)}).observe(c);
  if(!stil)new IntersectionObserver(e=>{cancelAnimationFrame(lus);if(e[0].isIntersecting)lus=requestAnimationFrame(stap)}).observe(c);
  nu.verf=k=>{nu.doel=k;if(stil)teken(4000)};return nu};
licht($('.stralen'),'stralen',[1,.7,.38],[.52,.95],.75);

/* 3. De film: scrollen kiest de stap, elke stap speelt daarna zijn eigen momenten af */
const film=$('.film');
if(film){
  const T=[[900,1900],[1200,1900],[],[250,1300],[],[],[350,1500],[700,1500,2500,3400],[]];
  const KLEUR=[[.07,.3,.2],[.12,.34,.2],[.43,.1,.16],[.34,.09,.14],[.36,.16,.09],[.2,.09,.3],[.52,.1,.13],[.05,.27,.2],[.02,.05,.04]];
  const SETS=[
    ['Leg je hand op de knie van je partner. Praat gewoon door.','Wat er zo ook gebeurt: blijf over het weer praten.','Jij de hand, je partner het weerbericht. Wie houdt het langst vol?'],
    ['Fluister iets liefs. Het mag over de vaatwasser gaan.','Je krijgt zo iets in je oor. Word rood, of doe alsof.','Over een uitgeruimde vaatwasser is nog nooit zo gebloosd.'],
    ['Vraag je partner iets te pakken. Kijk net iets te lang.','Je wordt zo bekeken. Merk het pas na tien tellen.','Tien tellen. Dat halen jullie nooit.']];
  const arts=$$('.arts article',film),nav=$$('.bediening nav button',film),podium=$('#podium'),zijde=licht($('.gl',film),'zijde',KLEUR[0],[.6,.8],1);
  $$('.tegels i',film).forEach(i=>i.innerHTML=teken(i.dataset.t));$('#lf').innerHTML=teken('trap',true)+'<span>Allebei. De trap dus.</span>';
  /* Gouden vonken van de ene telefoon naar de andere */
  const lucht=$('.lucht',film),x=lucht.getContext('2d');let vonk=[],vl=0;
  const vlieg=(van,naar,n=34)=>{if(stil)return;const P=podium.getBoundingClientRect(),D=Math.min(2,devicePixelRatio||1);lucht.width=P.width*D;lucht.height=P.height*D;
    const m=e=>{const r=e.getBoundingClientRect();return[r.left-P.left+r.width/2,r.top-P.top+r.height/2]},a=m(van),b=m(naar),t0=performance.now();
    for(let i=0;i<n;i++)vonk.push({a,b,t:t0+i*16,d:820+Math.random()*260,s:(Math.random()-.5)*44,h:P.height*(.3+Math.random()*.08),r:i<2?5:1+Math.random()*2.2});
    const stap=s=>{x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,P.width,P.height);x.fillStyle='#ffe2a8';x.shadowColor='#ffb054';x.shadowBlur=16;
      vonk=vonk.filter(v=>{const q=(s-v.t)/v.d;if(q<0)return true;if(q>=1)return false;const e=q*q*(3-2*q);x.globalAlpha=Math.min(1,q*8,(1-q)*4);x.beginPath();x.arc(v.a[0]+(v.b[0]-v.a[0])*e+v.s*e*(1-e)*2,v.a[1]+(v.b[1]-v.a[1])*e-4*v.h*e*(1-e)*.6+v.s*e*(1-e),v.r,0,7);x.fill();return true});
      vl=vonk.length?requestAnimationFrame(stap):(x.clearRect(0,0,P.width,P.height),0)};vl||=requestAnimationFrame(stap)};
  const ta=$('.ta',film),tb=$('.tb',film),zegt=$('#zegt'),kaarten=$$('.kaart',film);
  let set=0,gezien=new Set(),t0=0,klok;
  const leg=()=>{gezien.clear();kaarten.forEach((k,i)=>{k.classList.remove('gelezen');$('.papier',k).textContent=SETS[set][i]});$('.la',film).textContent=SETS[set][0];$('.lb',film).textContent=SETS[set][1]};leg();
  const dicht=()=>{clearTimeout(klok);const o=kaarten.filter(k=>k.classList.contains('open'));if(!o.length)return;o.forEach(k=>{k.classList.remove('open');k.classList.add('gelezen')});[ta,tb].forEach(t=>t.classList.remove('leest','niets'));zegt.textContent=gezien.size===2?SETS[set][2]:'Eén gelezen. Nu de andere telefoon.'};
  const open=k=>{dicht();const i=+k.dataset.i;k.classList.add('open');k.setAttribute('aria-label',SETS[set][i]);gezien.add(i);[ta,tb].forEach((t,n)=>t.classList.add(n===i?'leest':'niets'));zegt.textContent=i?'Dit had je normaal nooit geweten.':'Je partner ziet hier niets van.'};
  podium.addEventListener('pointerdown',e=>{const k=s===2&&e.target.closest('.t')?.querySelector('.kaart');if(k){t0=Date.now();open(k)}});
  const los=()=>{clearTimeout(klok);klok=setTimeout(dicht,Date.now()-t0<350?3200:0)};
  addEventListener('pointerup',los);addEventListener('pointercancel',dicht);
  podium.addEventListener('contextmenu',e=>e.preventDefault());
  podium.addEventListener('keydown',e=>{const k=e.target.closest('.kaart');if(k&&!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();t0=Date.now();open(k)}});podium.addEventListener('keyup',los);
  $('#volgende').onclick=()=>{dicht();set=(set+1)%SETS.length;leg();zegt.textContent='Nieuwe kaarten. Houd er een vast.'};

  let s=-1,klokken=[];
  const moment=b=>{film.dataset.b=b;if(s===0&&b===1)vlieg(ta,tb);if(s===7&&b===4){vlieg(ta,$('.los',film),18);vlieg(tb,$('.los',film),18)}};
  const naar=n=>{if(n===s)return;s=n;klokken.forEach(clearTimeout);dicht();film.dataset.b=0;film.dataset.s=n;arts.forEach((a,i)=>a.classList.toggle('nu',i===n));nav.forEach((k,i)=>{k.classList.toggle('was',i<=n);i===n?k.setAttribute('aria-current','step'):k.removeAttribute('aria-current')});zijde?.verf(KLEUR[n]);
    $('#verder').hidden=n===T.length-1;klokken=stil?(T[n].length&&moment(T[n].length),[]):T[n].map((ms,i)=>setTimeout(moment,ms,i+1))};
  const ruimte=()=>$('.weglengte',film).offsetHeight/(T.length-1),begin=()=>film.getBoundingClientRect().top+scrollY-66;
  let bezig=0;const meet=()=>{bezig=0;naar(Math.min(T.length-1,Math.max(0,Math.round((scrollY-begin())/ruimte()))))};
  addEventListener('scroll',()=>{bezig||=requestAnimationFrame(meet)},{passive:true});addEventListener('resize',meet);
  /* De eerste stap begint pas als de telefoons in beeld zijn */
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();s=-1;meet()}},{threshold:.55}).observe($('.vast',film));
  const ga=n=>scrollTo({top:begin()+n*ruimte(),behavior:stil?'auto':'smooth'});
  nav.forEach((k,i)=>k.onclick=()=>ga(i));$('#verder').onclick=()=>ga(Math.min(T.length-1,s+1));
  if(matchMedia('(hover:hover)').matches&&!stil)film.addEventListener('pointermove',e=>{const r=podium.getBoundingClientRect();podium.style.setProperty('--mx',((e.clientX-r.left)/r.width*2-1).toFixed(3));podium.style.setProperty('--my',((e.clientY-r.top)/r.height*2-1).toFixed(3))},{passive:true});
}

/* 4. Zelf kiezen. De partner is hier een voorbeeld met een vaste keuze */
const speel=$('#speel');
if(speel){
  const NAAM={stoel:'De stoel',bed:'Het bed',spiegel:'De spiegel',trap:'De trap',haard:'Het kleed',kussen:'Het lage lampje'},PARTNER=['trap','stoel','kussen'];
  let mijn=new Set();
  const kies=()=>{mijn.clear();speel.innerHTML=`<p class="zegt">Waar mag het vanavond? Tik aan wat jij wilt.</p><div class="plekken">${Object.keys(NAAM).map(i=>`<button type="button" data-plek="${i}" aria-pressed="false">${teken(i)}<span>${NAAM[i]}</span></button>`).join('')}</div><button type="button" class="goud" data-klaar disabled>Klaar</button><p class="stil">Je partner is hier een voorbeeld en heeft al gekozen.</p>`};
  const toon=()=>{const m=PARTNER.find(i=>mijn.has(i));
    speel.innerHTML=(m?`<p class="zegt">Kijk eens aan. Allebei.</p><div class="foelie uitkomst">${teken(m,true)}${NAAM[m]}</div><p>Over je andere keuzes hoort je partner van Romy niets.</p>`:`<p class="zegt">“De rest van mijn kaarten hou ik vanavond zelf.”</p><p>Er lag niets wat jullie allebei kozen. Meer zegt Romy er niet over, ook niet tegen je partner.</p>`)+'<button type="button" class="lijn" data-opnieuw>Kies opnieuw</button>'};
  speel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.plek){const i=b.dataset.plek;mijn.delete(i)||mijn.add(i);b.setAttribute('aria-pressed',mijn.has(i));$('[data-klaar]',speel).disabled=!mijn.size}
    else if('klaar' in b.dataset){toon();$('[data-opnieuw]',speel).focus({preventScroll:true})}else{kies();$('[data-plek]',speel).focus({preventScroll:true})}});
  kies();
}
if(matchMedia('(hover:hover)').matches&&!stil)addEventListener('pointermove',e=>{const k=e.target.closest?.('.goud');if(!k)return;const r=k.getBoundingClientRect();k.style.setProperty('--gx',(e.clientX-r.left)/r.width*100+'%');k.style.setProperty('--gy',(e.clientY-r.top)/r.height*100+'%')},{passive:true});
}
