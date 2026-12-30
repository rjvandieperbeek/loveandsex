/* De rits: chatten met Sophie over de opening. Elk bericht van de bezoeker trekt de gouden rits een stukje verder los, en aan het eind vraagt ze om het mailadres.
   Vaste zinnen, geen AI. De stof is dezelfde als op preview/voor-stellen.html (uitleg/rits.js), hier in wijnrood.
   Zonder JavaScript staan de begintekst, de foto en het formulier er gewoon. Zonder WebGL werkt het gesprek ook, dan blijft de stof weg. */
{
/* ---------- De teksten. Elke ronde: [antwoord van de bezoeker, reactie van Sophie], daarna haar volgende bericht ---------- */
const RONDES=[
  {keus:[['Mag hij een stukje open?','Een klein stukje. Omdat je het zo netjes vraagt.'],
         ['Wat doe je daar?','Wachten tot we opengaan. En jou een beetje plagen.']],
   vraag:'Zo, nu zie ik jou ook. Wat ga je doen op de avond dat we opengaan?'},
  {keus:[['De hele nacht met jou praten','De hele nacht? Dan zeg ik de rest af.'],
         ['Kijken hoe ver ik kan gaan','Ver. Maar ik bepaal het tempo.']],
   vraag:'Ik word er warm van. Wat moet ik dan als eerste van je weten?'},
  {keus:[['Dat ik slecht kan wachten','Mooi. Dan laat ik je nog heel even wachten.'],
         ['Dat fluister ik je straks in','Dan doe ik die avond mijn haar opzij.']],
   vraag:'Verder gaat de rits nu niet. Geef me je mailadres, dan weet je het zodra ik hem helemaal open mag trekken.'}
];
const GETROKKEN='Jij vraagt dus niets, jij trekt gewoon. Dat onthoud ik.';    /* wie meteen zelf aan de rits trekt */
const HANDEN=['Handen thuis. Eerst praten.','Alweer? Ongeduldig type.'];       /* wie daarna nog eens trekt */
const KLAAR='Voor jou alvast. Tot heel snel.';

const $=id=>document.getElementById(id),stil=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wacht=ms=>new Promise(r=>setTimeout(r,stil?0:ms)),klem=(v,a,b)=>Math.min(b,Math.max(a,v));
const draad=$('draad'),keuze=$('keuze'),lijst=$('lijst'),trek=$('trekker'),vak=document.querySelector('.achter'),stof=vak.querySelector('canvas'),wie=vak.querySelector('.wie'),stap=s=>document.body.dataset.stap=s;

/* ---------- De stof en de rits ---------- */
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',FS=`precision highp float;uniform vec2 r,m;uniform float t,s,c,K;
float N(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float w(float y){float d=max(s-y,0.);return K*d*(.42+1.05*d);}
float H(vec2 q,float e,float y){float a=q.x*8.+sin(q.y*2.1+q.x*2.+t*.12)*1.1;float h=sin(a)*.5+sin(a*1.9+q.y*2.6)*.24+sin(q.x*21.+q.y*3.+sin(q.y*4.)*1.4)*.09;
 float d=abs(y-s);h=h*smoothstep(.0,.3,e)+sin(e*34.-y*3.)*.42*exp(-e*7.)*smoothstep(-.1,.5,s-y);h+=sin(atan(e,(y-s)+.001)*9.)*.3*exp(-length(vec2(e,y-s))*5.);return h;}
void main(){vec2 u=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/r.y;float A=r.x/r.y,x=u.x-c*A,y=u.y,g=w(y),z=sign(x),e=abs(x)-g;
 if(e<-.012){gl_FragColor=vec4(0.,0.,0.,.8*exp(e*13.));return;}
 vec2 q=vec2(z*(abs(x)-g*.72)+c,y+g*.12);float E=.004,h=H(q,e,y),hx=H(q+vec2(E*z,0.)*z,e+E,y)-h,hy=H(q+vec2(0.,E),e,y+E)-h;
 vec3 n=normalize(vec3(-hx*z*z*z,hy,E*7.));vec2 l=(m-u);vec3 L=normalize(vec3(l.x,-l.y,.55));float D=max(dot(n,L),0.),f=1./(1.+dot(l,l)*2.6),rand=pow(1.-n.z,1.35);
 float korrel=N(gl_FragCoord.xy)*.05;vec3 k=vec3(.07,.006,.016)+vec3(.4,.018,.062)*D*f*1.5+vec3(.72,.2,.25)*rand*(.18+.95*f)+korrel*vec3(.9,.3,.35)*f;
 k*=.72+.28*smoothstep(1.2,.2,length(u-vec2(c*A,.45)));
 float b=.034;if(e<b){float v=e/b;k=mix(vec3(.055,.006,.014),vec3(.15,.018,.036),smoothstep(0.,1.,v))*(1.+.8*f);k*=.9+.1*sin(y*900.);}
 k*=1.-.55*smoothstep(b+.03,b,e)*step(b,e);
 float stk=step(.35,fract(y*62.))*smoothstep(.0022,.0008,abs(e-b-.012));k=mix(k,vec3(.94,.75,.45)*(.5+f),stk*.9);
 float open=step(.004,g),pe=.0175,yy=y+(z>0.?pe*.5:0.),v=fract(yy/pe)-.5,te=mix(abs(x)-.0,e,open);
 float lo=mix(-.008,-.011,open),hi=.0165,tand=step(abs(v),.27)*step(lo,te)*step(te,hi)*step(y,1.2);
 if(open<.5){tand=max(step(abs(v),.27)*step(abs(x),.0165),step(abs(x),.005)*step(abs(fract((y+pe*.5)/pe)-.5),.27));}
 float gl=.5+.5*cos(v*5.6);vec3 goud=mix(vec3(.42,.24,.09),vec3(1.,.83,.52),gl)*(.42+1.15*f)+vec3(1.,.93,.75)*pow(gl,9.)*.55*f;
 k=mix(k,goud,tand);if(e<0.&&tand<.5){gl_FragColor=vec4(0.,0.,0.,.8*exp(e*13.));return;}
 gl_FragColor=vec4(k,1.);}`;
/* waar de schuiver staat (deel van de hoogte) en hoe wijd de stof valt, na 0, 1, 2 en 3 berichten en na het aanmelden */
const PLEK={smal:[[.27,.95],[.335,1.2],[.39,1.65],[.44,2.3],[1.42,2]],breed:[[.4,.34],[.52,.42],[.62,.52],[.72,.6],[2,1.1]]};
let stand=0,rits=null;
const maakRits=()=>{
  const g=stof.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});if(!g)return null;
  const p=g.createProgram();for(const[s,t]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const o=g.createShader(s);g.shaderSource(o,t);g.compileShader(o);g.attachShader(p,o)}
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return null;g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  const U={};for(const n of['r','m','t','s','c','K'])U[n]=g.getUniformLocation(p,n);
  let B,H,smal,C,s=.05,K=.95,snel=0,hand=null,mx=.5,my=.3,dx=.5,dy=.3,was=0,raf=0,zicht=true,dicht=0;
  const plek=()=>PLEK[smal?'smal':'breed'][stand];
  const beeld=t=>{
    g.uniform2f(U.r,stof.width,stof.height);g.uniform2f(U.m,mx*B/H,my);g.uniform1f(U.t,t/1000);g.uniform1f(U.s,s);g.uniform1f(U.c,C);g.uniform1f(U.K,K);g.drawArrays(g.TRIANGLES,0,3);
    trek.style.transform=`translate(-50%,0) translate(${C*B}px,${s*H-(smal?12:24)}px) rotate(${(stil?0:Math.sin(t/900)*2.2+(mx-C)*9).toFixed(2)}deg)`;
    trek.style.visibility=s>1.02?'hidden':'';
    dicht+=(stand-dicht)*(stil?1:.05);wie.style.transform=`translate(${((mx-.5)*-14).toFixed(1)}px,${((my-.4)*-7).toFixed(1)}px) scale(${(1+dicht*.03+(stil?0:Math.sin(t/1500)*.0022)).toFixed(4)})`};
  const teken=t=>{
    raf=requestAnimationFrame(teken);if(t-was<15)return;const dt=Math.min(.05,(t-was)/1000);was=t;
    const[doel,wijd]=plek();
    if(hand)s+=(hand.s-s)*.55;
    /* een veer: hij schiet los, hapert even en hangt dan stil */
    else{snel+=((doel-s)*46-snel*(stand>3?13:9.500))*dt;s+=snel*dt}
    K+=(wijd-K)*.07;mx+=(dx-mx)*.07;my+=(dy-my)*.07;beeld(t)};
  const loop=()=>{cancelAnimationFrame(raf);if(stil){[s,K]=plek();beeld(0)}else if(zicht&&!document.hidden){was=performance.now();raf=requestAnimationFrame(teken)}};
  const maat=()=>{B=stof.clientWidth;H=stof.clientHeight;if(!B||!H)return;smal=B<821;C=smal?.5:.7;const d=Math.min(devicePixelRatio||1,smal?1.6:1.25);stof.width=B*d;stof.height=H*d;g.viewport(0,0,stof.width,stof.height);dx=smal?.62:.6;if(stil)loop()};
  new ResizeObserver(maat).observe(stof);maat();mx=dx;
  new IntersectionObserver(([e])=>{zicht=e.isIntersecting;loop()}).observe(vak);document.addEventListener('visibilitychange',loop);
  stof.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(raf);vak.classList.remove('aan');trek.hidden=true});
  addEventListener('pointermove',e=>{const r=stof.getBoundingClientRect();if(e.pointerType==='mouse'||hand){dx=(e.clientX-r.left)/r.width;dy=(e.clientY-r.top)/r.height}
    if(hand){const wil=(e.clientY-r.top)/r.height-hand.dy,[rust]=plek(),over=wil-rust,rek=stand>3?over:over>0?.17*(1-Math.exp(-over/.17)):over;hand.s=klem(rust+rek,.05,1.42);hand.ver=Math.max(hand.ver,over*r.height)}},{passive:true});
  trek.addEventListener('pointerdown',e=>{if(e.button)return;const r=stof.getBoundingClientRect();hand={s,dy:(e.clientY-r.top)/r.height-s,ver:0};trek.setPointerCapture(e.pointerId);trek.classList.add('vast')});
  const los=e=>{if(!hand)return;const ver=hand.ver;hand=null;snel=0;trek.classList.remove('vast');if(e.type==='pointerup'&&ver>26)getrokken()};
  trek.addEventListener('pointerup',los);trek.addEventListener('pointercancel',los);
  /* een tik, of Enter op het toetsenbord, telt ook als trekken */
  let laatst=0;trek.addEventListener('pointerup',()=>laatst=performance.now());trek.addEventListener('click',()=>{if(!stil&&performance.now()-laatst<400&&Math.abs(s-plek()[0])>.03)return;getrokken()});
  trek.hidden=false;vak.classList.add('aan');loop();
  return{loop}};
const open=n=>{stand=Math.max(stand,n);if(stil)rits?.loop()};

/* ---------- Het gesprek ---------- */
let ronde=0,bezig=true,geplaagd=0;
const naarOnder=()=>draad.scrollTo({top:draad.scrollHeight,behavior:stil?'instant':'smooth'});
new ResizeObserver(()=>{draad.scrollTop=draad.scrollHeight}).observe(draad);
const bericht=(tekst,wie)=>{const p=document.createElement('p');p.className=wie;p.textContent=tekst;draad.append(p);naarOnder();return p};
const zegt=async tekst=>{
  if(!stil){const p=document.createElement('p');p.className='zij typt';p.setAttribute('aria-hidden','true');p.innerHTML='<i></i><i></i><i></i>';draad.append(p);naarOnder();await wacht(600+tekst.length*15);p.remove()}
  bericht(tekst,'zij')};
const toonKeus=()=>{
  if(document.body.dataset.stap==='mail')return;
  keuze.replaceChildren(...RONDES[ronde].keus.map(([jij,zij])=>{const k=document.createElement('button');k.type='button';k.textContent=jij;k.onclick=()=>kies(jij,zij);return k}));
  stap('keus');requestAnimationFrame(naarOnder);bezig=false};
const toonMail=()=>{keuze.replaceChildren();stap('mail');requestAnimationFrame(naarOnder)};
const verder=async(nu,zij)=>{
  const toets=keuze.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
  keuze.replaceChildren();stap('wacht');open(ronde);
  await wacht(700);await zegt(zij);await wacht(650);await zegt(nu.vraag);
  if(document.body.dataset.stap!=='wacht')return;
  if(ronde<RONDES.length)toonKeus();else toonMail();
  if(toets)(keuze.querySelector('button')||$('mail'))?.focus({preventScroll:true})};
const kies=(jij,zij)=>{if(bezig)return;bezig=true;const nu=RONDES[ronde++];bericht(jij,'jij');verder(nu,zij)};
/* zelf aan de rits trekken: de eerste keer telt het als antwoord, daarna plaagt ze je ermee */
const getrokken=()=>{
  if(bezig||stand>3)return;
  if(!ronde){bezig=true;verder(RONDES[ronde++],GETROKKEN);return}
  if(ronde<RONDES.length&&geplaagd<HANDEN.length)zegt(HANDEN[geplaagd++])};
$('direct').onclick=()=>{bezig=true;toonMail();$('mail')?.focus()};
/* aangemeld (inschrijven.js zet dan .klaar neer): de rits gaat helemaal open */
new MutationObserver((l,o)=>{if(!document.querySelector('.klaar'))return;o.disconnect();open(4);zegt(KLAAR)}).observe(lijst.parentElement,{childList:true});
rits=maakRits();
setTimeout(toonKeus,stil?0:900);
}
