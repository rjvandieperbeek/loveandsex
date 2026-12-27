/* Versie 3: alleen uiterlijk. Dit bestand voegt licht, glas en diepte toe rond de bestaande onderdelen en leest mee wat er gebeurt.
   Het start, stopt of verandert geen enkel spel, formulier, prijs of link. Bij "minder beweging", databesparing en zwakke apparaten staat alles stil. */
{
const wortel=document.documentElement,pagina=wortel.dataset.pagina,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const minder=matchMedia('(prefers-reduced-motion:reduce)').matches,stil=minder||navigator.connection?.saveData||(navigator.deviceMemory&&navigator.deviceMemory<4);
const muis=matchMedia('(hover:hover) and (pointer:fine)').matches;
wortel.classList.toggle('v-stil',!!stil);
const el=(t,c,h)=>{const n=document.createElement(t);if(c)n.className=c;if(h!=null)n.innerHTML=h;return n};
const sier=(t,c,h)=>{const n=el(t,c,h);n.setAttribute('aria-hidden','true');return n};
const kijk=(n,f,o)=>{f();new MutationObserver(f).observe(n,o)};

/* ---------- 1. Licht: één kleine shader met twee standen (lichtstralen en zijde). Halve scherpte, 30 beelden per seconde, uit zodra het uit beeld is ---------- */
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
let doeken=0;
const licht=(vak,soort,{kleur=[1,.72,.4],bron=[.5,1],sterk=1,plek='prepend'}={})=>{
  if(!vak||doeken>=3)return null;const c=sier('canvas','v-gl v-'+soort);vak[plek](c);
  const g=c.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'});if(!g){c.remove();return null}doeken++;
  const mk=(s,x)=>{const o=g.createShader(s);g.shaderSource(o,x);g.compileShader(o);return o},pr=g.createProgram();g.attachShader(pr,mk(g.VERTEX_SHADER,VS));g.attachShader(pr,mk(g.FRAGMENT_SHADER,FS[soort]));g.linkProgram(pr);
  if(!g.getProgramParameter(pr,g.LINK_STATUS)){c.remove();return null}
  g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'p');const pl=g.getAttribLocation(pr,'p');g.enableVertexAttribArray(pl);g.vertexAttribPointer(pl,2,g.FLOAT,false,0,0);
  const U=n=>g.getUniformLocation(pr,n),ur=U('r'),ut=U('t'),ub=U('b'),uk=U('k'),ua=U('a'),nu={kleur:[...kleur],doel:[...kleur],bron:[...bron],sterk};
  const maat=()=>{const w=Math.min(900,Math.max(2,c.clientWidth*.5|0)),h=Math.max(2,Math.round(w*(c.clientHeight||1)/(c.clientWidth||1)));if(c.width!==w||c.height!==h){c.width=w;c.height=h;g.viewport(0,0,w,h)}};
  let vorig=0,loop=0;const teken=s=>{for(let i=0;i<3;i++)nu.kleur[i]+=(nu.doel[i]-nu.kleur[i])*.06;g.uniform2f(ur,c.width,c.height);g.uniform1f(ut,s/1000+20);g.uniform2f(ub,nu.bron[0],nu.bron[1]);g.uniform3f(uk,...nu.kleur);g.uniform1f(ua,nu.sterk);g.drawArrays(g.TRIANGLES,0,3)};
  const stap=s=>{loop=requestAnimationFrame(stap);if(s-vorig<32)return;vorig=s;teken(s)};
  new ResizeObserver(()=>{maat();if(stil){nu.kleur=[...nu.doel];teken(4000)}}).observe(c);
  if(!stil)new IntersectionObserver(e=>{const z=e[0].isIntersecting;cancelAnimationFrame(loop);if(z)loop=requestAnimationFrame(stap)},{rootMargin:'60px'}).observe(c);
  nu.verf=k=>{nu.doel=k;if(stil){nu.kleur=[...k];teken(4000)}};c.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(loop);c.remove()});return nu};
const hex=h=>{const m=/^#(..)(..)(..)/.exec(String(h).trim());return m?m.slice(1).map(x=>parseInt(x,16)/255):[.42,.13,.18]};
const WIJN=[.43,.12,.17];

/* ---------- 2. Vonken en hartjes die ergens naartoe vliegen ---------- */
const HART=new Path2D('M0 7.4S-8.5 2.300-8.500-3.800A4.600 4.600 0 0 1 0-6.300 4.600 4.600 0 0 1 8.500-3.800C8.500 2.300 0 7.400 0 7.400Z');
let lucht=null;
const vlieg=(van,naar,{hart=false,n=9,klaar}={})=>{if(stil){klaar?.();return}
  const host=$('dialog[open]')||document.body;
  if(!lucht){const c=sier('canvas','v-lucht');lucht={c,x:c.getContext('2d'),d:[],loop:0}}
  const L=lucht;if(L.c.parentNode!==host)host.append(L.c);const D=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;if(L.c.width!==W*D||L.c.height!==H*D){L.c.width=W*D;L.c.height=H*D}
  const t0=performance.now();for(let i=0;i<n;i++){const u=(Math.random()-.5);L.d.push({van,naar,hart:hart&&i<Math.max(1,n*.45),t0:t0+i*48,duur:950+Math.random()*450,bx:(van[0]+naar[0])/2+u*170,by:Math.min(van[1],naar[1])-40-Math.random()*130,r:hart?.85+Math.random()*.7:1+Math.random()*1.7,eind:i===0?klaar:null,ox:(Math.random()-.5)*(i?26:0),oy:(Math.random()-.5)*(i?26:0)})}
  const stap=s=>{const x=L.x;x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,innerWidth,innerHeight);
    L.d=L.d.filter(p=>{const q=(s-p.t0)/p.duur;if(q<0)return true;if(q>=1){p.eind?.();return false}
      const e=q*q*(3-2*q),i=1-e,X=i*i*p.van[0]+2*i*e*p.bx+e*e*(p.naar[0]+p.ox),Y=i*i*p.van[1]+2*i*e*p.by+e*e*(p.naar[1]+p.oy),o=Math.min(1,q*6)*Math.min(1,(1-q)*5);
      x.save();x.translate(X,Y);x.globalAlpha=o;x.shadowColor='rgba(255,176,84,.9)';x.shadowBlur=14;x.fillStyle=p.hart?'#f3c67f':'#ffe2a8';
      if(p.hart){x.rotate(Math.sin(q*7+p.bx)*.3);x.scale(p.r*(1.25-.4*q),p.r*(1.25-.4*q));x.fill(HART)}else{x.beginPath();x.arc(0,0,p.r*(1.2-.6*q),0,7);x.fill()}x.restore();return true});
    if(L.d.length)L.loop=requestAnimationFrame(stap);else{L.loop=0;L.c.remove()}};
  L.loop||=requestAnimationFrame(stap)};
const midden=n=>{const r=n.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};

/* ---------- 3. Een echte telefoon: metalen rand in lagen, glas met weerschijn, de tijd bovenin ---------- */
const uur=()=>new Date().toLocaleTimeString('nl-NL',{hour:'2-digit',minute:'2-digit'});
const telefoon=(vak,{lagen=11}={})=>{vak.classList.add('v-tel');
  const d=sier('div','v-dikte');for(let i=0;i<lagen;i++){const l=el('i');l.style.setProperty('--i',i);d.append(l)}
  vak.prepend(d,sier('div','v-voet'));
  const s=sier('div','v-status','<b></b><i></i><u></u>'),b=$('b',s);const z=()=>b.textContent=uur();z();setInterval(z,15000);vak.append(s,sier('div','v-glas'),sier('div','v-streep'));return vak};

/* ---------- 4. Algemeen: glans volgt de muis, cijfers tellen op ---------- */
if(muis&&!stil)addEventListener('pointermove',e=>{const k=e.target.closest?.('.btn,.goud,.lijn,.kaart,.p,.mini,.key,.v-glans');if(!k)return;const r=k.getBoundingClientRect();k.style.setProperty('--gx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');k.style.setProperty('--gy',((e.clientY-r.top)/r.height*100).toFixed(1)+'%')},{passive:true});
const tel=n=>{if(!n||stil)return;let klaar=0;const doe=()=>{const t=n.textContent.trim();if(klaar||!/^\d{1,3}(\.\d{3})*$/.test(t))return;const d=+t.replace(/\./g,'');if(d<5)return;klaar=1;
  const kopie=sier('span','v-teller');n.classList.add('v-telt');n.after(kopie);const t0=performance.now(),stap=s=>{const q=Math.min(1,(s-t0)/1300);kopie.textContent=Math.round(d*(1-(1-q)**4)).toLocaleString('nl-NL');if(q<1&&n.textContent.trim()===t)requestAnimationFrame(stap);else{kopie.remove();n.classList.remove('v-telt')}};requestAnimationFrame(stap)};
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){doe();if(klaar)o.disconnect()}}).observe(n);new MutationObserver(doe).observe(n,{childList:true,characterData:true,subtree:true})};
const prijzen=vak=>{if(!vak)return;licht(vak,'zijde',{kleur:WIJN,bron:[.4,.8]})};

/* Foto schermvullend in twee lagen: de kamer achter, de persoon ervoor. Wisselt rustig als iemand anders gekozen wordt */
const naam=i=>{const s=i.getAttribute('src')||'';return(/(?:galerij|companions)\/([a-z-]+?)-(?:1086|640)/.exec(s)||[])[1]};
const decor=(vak,kant='')=>{const d=sier('div','v-scene '+kant);vak.prepend(d);let was='';return n=>{if(!n||n===was)return;was=n;
  const c=window.COMPANIONS?.find(x=>x.id===n.split('-')[0]);if(c)vak.style.setProperty('--tint',c.color);
  const l=el('div','v-beeld');for(const [k,x] of [['vr','ruimte'],['vl','lijf']]){const i=new Image;i.className=k;i.alt='';i.src=`images/avond/${n}-${x}.webp`;l.append(i)}d.append(l);
  Promise.all([...l.children].map(i=>i.decode().catch(()=>{}))).then(()=>{if(was!==n)return l.remove();requestAnimationFrame(()=>l.classList.add('nu'));for(const o of [...d.children])if(o!==l){o.classList.remove('nu');setTimeout(()=>o.remove(),1100)}})}};
/* Een telefoon met een bericht op het beginscherm. Tikken doet hetzelfde als de knop die er al staat */
const beginscherm=(vak,id,doel)=>{telefoon(vak,{lagen:9});vak.classList.add('v-klein');const c=window.COMPANIONS.find(x=>x.id===id);
  const sch=sier('div','v-slot',`<b></b><small></small>`),z=()=>{$('b',sch).textContent=uur();$('small',sch).textContent=new Date().toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long'})};z();setInterval(z,15000);
  const wie=sier('span','v-wie',`<img src="images/companions/${id}-klein.webp" alt=""><b>${c?.name||''}</b>`);vak.append(sch,wie);
  vak.addEventListener('click',()=>doel()?.click());return i=>{const n=window.COMPANIONS.find(x=>x.id===i);if(!n)return;$('img',wie).src=`images/companions/${i}-klein.webp`;$('b',wie).textContent=n.name}};

/* De spelpagina's bouwen hun scherm steeds opnieuw op; het licht hangt daarom aan de pagina zelf en niet aan het spel */
const spelpagina=(bron,kleur,sterk)=>{const v=sier('div','v-zaal');document.body.append(v);licht(v,'stralen',{bron,kleur,sterk});
  const m=$('main');kijk(m,()=>$$('.begin .plek',m).forEach((p,i,a)=>p.style.setProperty('--p',i-(a.length-1)/2)),{childList:true,subtree:true})};

/* ---------- 5. Per pagina ---------- */
const P={
index(){
  const hero=$('.hero'),diep=$('.diep'),plek=$('.g-plek'),log=$('#g-log'),sophie=$('.d-lijf'),groot=$('#g-groot');
  const kamer=$('.d-kamer'),breed=innerWidth>820,gl=licht(diep,'stralen',{kleur:[1,.66,.34],bron:breed?[.82,.9]:[.86,1],sterk:1});if(gl)kamer.after($('.v-gl',diep));
  telefoon(plek);
  /* De telefoon draait recht naar je toe zodra je hem gebruikt */
  const recht=()=>plek.classList.add('recht');plek.addEventListener('pointerdown',recht);plek.addEventListener('focusin',recht);
  hero.addEventListener('pointerleave',()=>{if(!plek.contains(document.activeElement))plek.classList.remove('recht')});
  /* Een hartje landt op het hartje van haar ketting */
  const glim=sier('i','v-glim');diep.append(glim);const gloed=sier('i','v-scherm');diep.append(gloed);
  const ketting=()=>{const i=groot.open?$('.g-decor img:last-child'):sophie,r=i.getBoundingClientRect(),y=innerWidth>820?.711:.5;return[r.left+r.width*.473,r.top+r.height*y]};
  const plaats=()=>{const a=diep.getBoundingClientRect(),k=ketting();glim.style.left=k[0]-a.left+'px';glim.style.top=k[1]-a.top+'px'};
  const flits=(n,c)=>{n.classList.remove(c);n.offsetWidth;n.classList.add(c)};
  const land=()=>{if(!groot.open){plaats();flits(glim,'aan')}};
  new MutationObserver(ms=>{for(const m of ms){
    if(m.type==='attributes'){if(m.target.classList.contains('g-hart')&&m.target.getAttribute('aria-pressed')==='true')vlieg(midden(m.target),ketting(),{hart:true,n:12,klaar:land});continue}
    for(const n of m.addedNodes){if(n.nodeType!==1)continue;
      if(n.classList.contains('hartje')){land();vlieg(ketting(),midden(n),{hart:true,n:8})}
      else if(n.classList.contains('b')){if(!n.classList.contains('punt'))flits(gloed,'aan');
        if(n.classList.contains('ik')){const s=$('.g-stuur');vlieg(midden(s),ketting(),{n:10})}
        if(n.classList.contains('foto'))afdruk(n)}}
  }}).observe(log,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  /* De foto die ze stuurt, komt ook als afdruk op tafel te liggen. Tikken opent dezelfde foto */
  const afdruk=b=>{if(innerWidth<1101||$('.v-afdruk'))return;const i=$('img',b),k=el('button','v-afdruk');k.type='button';k.setAttribute('aria-label',b.getAttribute('aria-label'));const f=el('img');f.alt='';f.src=i.src;k.append(f);k.onclick=()=>b.click();hero.append(k)};
  /* Zinnen onder de banner: drie dingen die mensen vooraf willen weten */
  const g=$('.gratis');if(g){const u=el('ul','v-feiten','<li><b>Gratis rondkijken</b>Foto’s, verhalen en de avonden</li><li><b>Begin zonder account</b>Het eerste hoofdstuk is vrij</li><li><b>Eén bedrag vooraf</b>Eenmalig of per maand, jij kiest</li>');g.before(u)}
  /* De acht staan in een halve kring om je heen */
  const stage=$('#stage'),ps=()=>[...stage.children];
  kijk(stage,()=>{const a=ps(),o=a.findIndex(p=>p.classList.contains('on'));a.forEach((p,i)=>{const d=i-o;p.style.setProperty('--d',d);p.style.setProperty('--ad',Math.abs(d));p.style.setProperty('--s',Math.sign(d))})},{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  /* Het verhaal: de foto vult het hele deel, in twee lagen */
  const verhaal=$('.story'),foto=$('#avond-foto'),zet=decor(verhaal);
  const beeld=()=>zet(naam(foto));
  /* pas laden als je in de buurt bent */
  new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();kijk(foto,beeld,{attributes:true,attributeFilter:['src']})},{rootMargin:'900px'}).observe(verhaal);
  prijzen($('.plans'));
},
dashboard(){
  const top=$('.top'),praat=$('#talk'),wie=()=>/#([a-z]+)/.exec(praat.getAttribute('href')||'')?.[1];
  licht(top,'stralen',{kleur:[1,.64,.32],bron:[.97,.9],sterk:.8});
  tel($('#left'));tel($('#n-left'));
  /* Het bericht staat op een telefoon die op tafel staat */
  let zet=null;kijk(praat,()=>{const i=wie();if(!i||!window.COMPANIONS)return;zet?zet(i):zet=beginscherm($('.last'),i,()=>praat)},{attributes:true,attributeFilter:['href']});
  /* Het avondverhaal schermvullend */
  const verhaal=$('#story'),foto=$('#s-img'),toon=decor(verhaal,'links');kijk(foto,()=>{const n=naam(foto);if(n)toon(n)},{attributes:true,attributeFilter:['src']});
  /* De deuren staan in een halve kring */
  const d=$('#doors');kijk(d,()=>$$('.mini',d).forEach((m,i)=>m.style.setProperty('--p',i-3.5)),{childList:true});
  /* Zijde achter de foto's en de prijzen */
  prijzen($('#photos').closest('.band'));prijzen($('#credits'));
  /* Mijn profiel: snel naar het juiste deel */
  const prof=$('#prof'),balk=el('nav','v-tabs');balk.setAttribute('aria-label','Onderdelen van je profiel');
  const delen=[['Sleutel','.id'],['Vonken','#credits'],['Avond voor drie','#avonden'],['Gegevens','#gegevens']].map(([t,s])=>{const k=el('button','',t);k.type='button';const n=$(s,prof);k.onclick=()=>scrollTo({top:s==='.id'?0:n.getBoundingClientRect().top+scrollY-118,behavior:minder?'auto':'smooth'});balk.append(k);return[k,n]});prof.prepend(balk);
  const actief=()=>{if(prof.hidden)return;let n=0;delen.forEach(([,s],i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)n=i});delen.forEach(([k],i)=>i===n?k.setAttribute('aria-current','true'):k.removeAttribute('aria-current'))};
  addEventListener('scroll',actief,{passive:true});new MutationObserver(actief).observe(prof,{attributes:true});actief();
},
companions(){
  const h=$('.profile-hero'),toon=decor(h),cta=$('#profile-cta'),id=()=>/#([a-z]+)/.exec(cta.getAttribute('href')||'')?.[1];
  const vak=sier('div','v-bel');h.append(vak);const b=el('p','bubble');vak.append(b);let zet=null;
  kijk(cta,()=>{const i=id(),c=window.COMPANIONS?.find(x=>x.id===i);if(!c)return;toon(i);b.textContent=c.hello;zet?zet(i):zet=beginscherm(vak,i,()=>cta)},{attributes:true,attributeFilter:['href']});
  licht(h,'stralen',{kleur:[1,.66,.36],bron:[.98,1],sterk:.7});
  const av=$('#avond');if(av)prijzen(av);
},
favorieten(){prijzen($('main'))},
ontmoeting(){spelpagina([.3,1],[1,.62,.34],.42)},
'blind-date'(){spelpagina([.5,-.06],[1,.42,.2],.2)},
samen(){licht(document.body,'zijde',{kleur:[.07,.3,.2],bron:[.4,.8]})},
kamer(){
  /* De tint van het personage kleurt het licht achter het gesprek */
  const g=$('.gesprek');g.append(sier('i','v-paneel'));
  const h=$('#lijst');
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='attributes'&&m.target.classList.contains('lh')&&m.target.getAttribute('aria-pressed')==='true'){const r=$('#lijf').getBoundingClientRect();vlieg(midden(m.target),[r.left+r.width*.5,r.top+r.width*.62],{hart:true,n:12})}}}).observe(h,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  const d=$('#deuren');kijk(d,()=>$$('button',d).forEach((m,i)=>m.style.setProperty('--p',i-3.5)),{childList:true});
},
kassa(){},
account(){licht($('.home,.gang,body>div')||document.body,'stralen',{kleur:[1,.66,.34],bron:[.73,1],sterk:.55})}
};
const algemeen=()=>{for(const b of $$('header.top,header.bar'))b.classList.add('v-kop')};
algemeen();try{P[pagina]?.()}catch(e){console.error('v3',e)}
}
