/* Alleen voor-stellen.html, na uitleg.js: de rits, het grote woord per stap en de ring met standjeskaarten.
   Uitleg.js bepaalt de stappen en de keuze, dit bestand alleen het beeld. */
{
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],stil=matchMedia('(prefers-reduced-motion:reduce)').matches,klem=(x,a,b)=>Math.max(a,Math.min(b,x));

/* 1. De rits: fluweel dat opengaat, met de hand of door te scrollen */
const deur=$('.deur'),stof=$('.stof'),trek=$('.trekker'),zeg=$('.zeg'),wie=$('.wie'),kom=$('.kom');
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',FS=`precision highp float;uniform vec2 r,m;uniform float t,s,c,K;
float N(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float w(float y){float d=max(s-y,0.);return K*d*(.42+1.05*d);}
float H(vec2 q,float e,float y){float a=q.x*8.+sin(q.y*2.1+q.x*2.+t*.12)*1.1;float h=sin(a)*.5+sin(a*1.9+q.y*2.6)*.24+sin(q.x*21.+q.y*3.+sin(q.y*4.)*1.4)*.09;
 float d=abs(y-s);h=h*smoothstep(.0,.3,e)+sin(e*34.-y*3.)*.42*exp(-e*7.)*smoothstep(-.1,.5,s-y);h+=sin(atan(e,(y-s)+.001)*9.)*.3*exp(-length(vec2(e,y-s))*5.);return h;}
void main(){vec2 u=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/r.y;float A=r.x/r.y,x=u.x-c*A,y=u.y,g=w(y),z=sign(x),e=abs(x)-g;
 if(e<-.012){gl_FragColor=vec4(0.,0.,0.,.8*exp(e*13.));return;}
 vec2 q=vec2(z*(abs(x)-g*.72)+c,y+g*.12);float E=.004,h=H(q,e,y),hx=H(q+vec2(E*z,0.)*z,e+E,y)-h,hy=H(q+vec2(0.,E),e,y+E)-h;
 vec3 n=normalize(vec3(-hx*z*z*z,hy,E*7.));vec2 l=(m-u);vec3 L=normalize(vec3(l.x,-l.y,.55));float D=max(dot(n,L),0.),f=1./(1.+dot(l,l)*2.6),rand=pow(1.-n.z,1.35);
 float korrel=N(gl_FragCoord.xy)*.05;vec3 k=vec3(.012,.062,.042)+vec3(.05,.27,.17)*D*f*1.5+vec3(.22,.55,.38)*rand*(.18+.95*f)+korrel*vec3(.3,.8,.55)*f;
 k*=.72+.28*smoothstep(1.2,.2,length(u-vec2(c*A,.45)));
 float b=.034;if(e<b){float v=e/b;k=mix(vec3(.02,.05,.036),vec3(.05,.12,.085),smoothstep(0.,1.,v))*(1.+.8*f);k*=.9+.1*sin(y*900.);}
 k*=1.-.55*smoothstep(b+.03,b,e)*step(b,e);
 float stk=step(.35,fract(y*62.))*smoothstep(.0022,.0008,abs(e-b-.012));k=mix(k,vec3(.94,.75,.45)*(.5+f),stk*.9);
 float open=step(.004,g),pe=.0175,yy=y+(z>0.?pe*.5:0.),v=fract(yy/pe)-.5,te=mix(abs(x)-.0,e,open);
 float lo=mix(-.008,-.011,open),hi=.0165,tand=step(abs(v),.27)*step(lo,te)*step(te,hi)*step(y,1.2);
 if(open<.5){tand=max(step(abs(v),.27)*step(abs(x),.0165),step(abs(x),.005)*step(abs(fract((y+pe*.5)/pe)-.5),.27));}
 float gl=.5+.5*cos(v*5.6);vec3 goud=mix(vec3(.42,.24,.09),vec3(1.,.83,.52),gl)*(.42+1.15*f)+vec3(1.,.93,.75)*pow(gl,9.)*.55*f;
 k=mix(k,goud,tand);if(e<0.&&tand<.5){gl_FragColor=vec4(0.,0.,0.,.8*exp(e*13.));return;}
 gl_FragColor=vec4(k,1.);}`;
let g=null;const maak=()=>{g=stof.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});if(!g)return 0;const mk=(a,b)=>{const o=g.createShader(a);g.shaderSource(o,b);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.warn('rits',g.getShaderInfoLog(o));return o},p=g.createProgram();g.attachShader(p,mk(g.VERTEX_SHADER,VS));g.attachShader(p,mk(g.FRAGMENT_SHADER,FS));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)){g=null;return 0}g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'p');g.vertexAttribPointer(g.getAttribLocation(p,'p'),2,g.FLOAT,false,0,0);g.U=n=>g.getUniformLocation(p,n);return 1};
if(stil||!maak()){trek.hidden=true}else{
  deur.classList.add('rits');let sl=.02,hand=0,sleep=null,mx=.5,my=.3,dx=.5,dy=.3,raf=0,was=0,begin=0,U={},smal,C,K,breed,hoog;for(const n of['r','m','t','s','c','K'])U[n]=g.U(n);
  const maat=()=>{breed=stof.clientWidth;hoog=stof.clientHeight;const plat=innerHeight<501&&breed>hoog;smal=!plat&&breed<821;C=smal?.5:plat?.76:.7;K=smal?2:plat?1.1:.62;const d=Math.min(devicePixelRatio||1,smal?1.6:1.25);stof.width=breed*d;stof.height=hoog*d;g.viewport(0,0,stof.width,stof.height);deur.style.setProperty('--c',C);if(!begin)dx=C};
  const rust=()=>smal?klem((hoog-zeg.offsetHeight-134)/hoog,.24,.6):.62,vorder=()=>klem((scrollY-deur.offsetTop)/(deur.offsetHeight-innerHeight+66),0,1);
  const teken=n=>{raf=requestAnimationFrame(teken);if(n-was<24)return;was=n;begin||=n;const v=vorder(),in_=klem((n-begin-500)/1700,0,1),e=1-Math.pow(1-in_,3);
    const doel=sleep?hand:Math.max(hand,.05+(rust()-.05)*e,rust()+(1.42-rust())*klem(v*1.35,0,1));sl+=(doel-sl)*(sleep?.6:.13);
    if(!sleep&&n-begin>2600&&!hand&&v<.02)sl+=Math.sin((n-begin)/420)*.0012;
    mx+=(dx-mx)*.07;my+=(dy-my)*.07;g.uniform2f(U.r,stof.width,stof.height);g.uniform2f(U.m,mx*breed/hoog,my);g.uniform1f(U.t,n/1000);g.uniform1f(U.s,sl);g.uniform1f(U.c,C);g.uniform1f(U.K,K);g.drawArrays(g.TRIANGLES,0,3);
    trek.style.transform=`translate(-50%,0) translate(${C*breed}px,${sl*hoog-(smal?12:26)}px) rotate(${(Math.sin(n/900)*2.2+(mx-C)*9).toFixed(2)}deg)`;
    const o=klem((sl-rust())/(1.42-rust()),0,1);wie.style.transform=`translate(${((mx-.5)*-16).toFixed(1)}px,${((my-.4)*-8).toFixed(1)}px) scale(${((smal?.86:1)+o*(smal?.44:.07)).toFixed(4)})`;
    zeg.style.opacity=klem(1-(o-.18)/.3,0,1);zeg.inert=o>.45;kom.style.opacity=klem((o-.55)/.25,0,1);trek.classList.toggle('los',o>.05)};
  addEventListener('resize',maat);maat();
  new IntersectionObserver(e=>{cancelAnimationFrame(raf);if(e[0].isIntersecting)raf=requestAnimationFrame(teken)}).observe(deur);
  deur.addEventListener('pointermove',e=>{const r=stof.getBoundingClientRect();dx=(e.clientX-r.left)/r.width;dy=(e.clientY-r.top)/r.height;if(sleep){hand=klem((e.clientY-r.top-sleep.dy)/r.height,.05,1.42);sleep.ver+=Math.abs(e.movementY||0)}},{passive:true});
  trek.addEventListener('pointerdown',e=>{const r=stof.getBoundingClientRect();hand=sl;sleep={dy:e.clientY-r.top-sl*r.height,ver:0};trek.setPointerCapture(e.pointerId);deur.classList.add('trekt')});
  const los=()=>{if(!sleep)return;const ver=sleep.ver;sleep=null;deur.classList.remove('trekt');hand=ver<6||hand>rust()+.1?1.42:0};
  trek.addEventListener('pointerup',los);trek.addEventListener('pointercancel',los);trek.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hand=hand?0:1.42}});
}

/* 2. De film: één woord per stap, zo groot als het scherm, achter de telefoons */
const film=$('.film'),W=['Psst…','Binnen','Plagen','Wie wint','Blijf nog','Waarheid','Randje','Standjes','Samen'];
$('.podium').insertAdjacentHTML('beforebegin','<div class="reus" aria-hidden="true"></div>');const reus=$('.reus');let laatst=-1;
const pas=()=>{reus.style.fontSize='100px';const b=reus.firstElementChild?.offsetWidth||400,v=reus.clientWidth,smal=v<821;reus.style.fontSize=Math.min(100*v*(smal?.93:.95)/b,v*(smal?.31:.235))+'px'};
const woord=()=>{const n=+film.dataset.s;if(n===laatst)return;laatst=n;reus.innerHTML=`<span>${[...W[n]].map((c,i)=>`<i style="--i:${i}">${c===' '?'&nbsp;':c}</i>`).join('')}</span>`;pas()};woord();document.fonts?.ready.then(pas);addEventListener('resize',pas);
new MutationObserver(woord).observe(film,{attributes:true,attributeFilter:['data-s']});
new IntersectionObserver(e=>document.body.classList.toggle('infilm',e[0].isIntersecting),{rootMargin:'-45% 0px -45%'}).observe(film);
/* Heb je de ene kaart gelezen, dan komt de andere telefoon naar voren */
new MutationObserver(()=>{const k=$$('.kaart',film),a=k[0].classList,b=k[1].classList;film.dataset.voor=a.contains('open')?'a':b.contains('open')?'b':a.contains('gelezen')&&!b.contains('gelezen')?'b':'a'}).observe($('.podium'),{subtree:true,attributes:true,attributeFilter:['class']});

/* 3. De standjeskaarten als ring: slepen draait, tikken kiest */
const speel=$('#speel');let hoek=0,naar=0,vaart=0,ring=null,loop=0,vast=null,zag=0;
const N=6,stapje=360/N;
const draai=()=>{loop=0;if(!ring?.isConnected)return;if(!vast){if(Math.abs(vaart)>.15){naar+=vaart;vaart*=.93}else naar=Math.round(naar/stapje)*stapje}
  hoek+=(naar-hoek)*(stil?1:.16);ring.style.setProperty('--h',hoek.toFixed(2)+'deg');const f=((Math.round(-hoek/stapje)%N)+N)%N;[...ring.children].forEach((k,i)=>{const d=((i*stapje+hoek)%360+540)%360-180;k.style.setProperty('--licht',(.5+.5*Math.pow(Math.max(0,Math.cos(d*Math.PI/180)),1.4)).toFixed(3));k.style.zIndex=Math.round(100+99*Math.cos(d*Math.PI/180));k.classList.toggle('voor',i===f)});
  if(vast||Math.abs(naar-hoek)>.05||Math.abs(vaart)>.15)loop=requestAnimationFrame(draai)};
const ga=()=>{loop||=requestAnimationFrame(draai)};
const zetRing=()=>{const p=$('.plekken',speel);if(p&&p!==ring){ring=p;[...p.children].forEach((k,i)=>k.style.setProperty('--i',i));p.insertAdjacentHTML('beforebegin','<div class="gloed" aria-hidden="true"></div>');$('.zegt',speel).insertAdjacentHTML('afterend','<p class="hulp">Draai de ring en tik op een kaart.</p>');if(!stil&&!zag){hoek=naar-150}ga()}
  const u=$('.uitkomst:not(.af)',speel);if(u){u.classList.add('af');if(!stil){const w=document.createElement('div');w.className='samenkomst';u.before(w);w.append(u);for(const z of['hl','hr']){const c=u.cloneNode(true);c.classList.add('helft',z);c.setAttribute('aria-hidden','true');w.append(c)}w.insertAdjacentHTML('beforeend','<i class="flits"></i><b class="jij">Jij</b><b class="zij">Je partner</b>')}}};
new MutationObserver(zetRing).observe(speel,{childList:true});zetRing();
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){zag=1;ga();o.disconnect()}},{threshold:.3}).observe(speel);
let wasX=0,weg=0;speel.addEventListener('pointerdown',e=>{if(!e.target.closest('.plekken'))return;vast=e.pointerId;wasX=e.clientX;weg=0;vaart=0});
addEventListener('pointermove',e=>{if(vast!==e.pointerId)return;const d=e.clientX-wasX;wasX=e.clientX;weg+=Math.abs(d);naar+=d*.42;vaart=d*.42;ga()},{passive:true});
for(const s of['pointerup','pointercancel'])addEventListener(s,e=>{if(vast===e.pointerId){vast=null;ga()}});
speel.addEventListener('click',e=>{const k=e.target.closest('[data-plek]');if(!k)return;if(weg>8){e.stopPropagation();e.preventDefault();weg=0;return}const d=(([...ring.children].indexOf(k)*stapje+naar)%360+540)%360-180;naar-=d;vaart=0;ga()},true);
speel.addEventListener('focusin',e=>{const k=e.target.closest('[data-plek]');if(!k||vast!==null||!k.matches(':focus-visible'))return;naar-=(([...ring.children].indexOf(k)*stapje+naar)%360+540)%360-180;ga()});
}
