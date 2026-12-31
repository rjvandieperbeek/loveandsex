/* Hetzelfde groene fluweel en dezelfde rits als op voor-stellen.html, hier op een kier. */
window.Rits=({vak,stof,trek,zacht})=>{
const klem=(x,a,b)=>Math.max(a,Math.min(b,x));const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',FS=`precision highp float;uniform vec2 r,m;uniform float t,s,c,K;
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

const g=stof.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});if(!g)return null;
const mk=(a,b)=>{const o=g.createShader(a);g.shaderSource(o,b);g.compileShader(o);return o},p=g.createProgram();g.attachShader(p,mk(g.VERTEX_SHADER,VS));g.attachShader(p,mk(g.FRAGMENT_SHADER,FS));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return null;g.useProgram(p);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
const U={};for(const n of['r','m','t','s','c','K'])U[n]=g.getUniformLocation(p,n);
let W,H,smal,C,K,s=.02,open=0,hand=null,mx=.5,my=.3,dx=.5,dy=.3,raf=0,was=0,klaar=null,laatst=0;
const kier=()=>smal?klem((H-tekst.offsetHeight-trek.offsetHeight+34)/H,.24,.52):.60,tekst=vak.querySelector('.tekst');
const maat=()=>{W=stof.clientWidth;H=stof.clientHeight;smal=W<821;C=smal?.5:.7;K=smal?(H<700?2.3:1.55):.62;const d=Math.min(devicePixelRatio||1,smal?1.6:1.25);stof.width=W*d;stof.height=H*d;g.viewport(0,0,stof.width,stof.height);dx=C;vak.style.setProperty('--c',C);if(zacht){s=kier();beeld(0)}};
const beeld=n=>{g.uniform2f(U.r,stof.width,stof.height);g.uniform2f(U.m,mx*W/H,my);g.uniform1f(U.t,n/1000);g.uniform1f(U.s,s);g.uniform1f(U.c,C);g.uniform1f(U.K,K);g.drawArrays(g.TRIANGLES,0,3);trek.style.transform=`translate(-50%,0) translate(${C*W}px,${s*H-(smal?10:26)}px) rotate(${(Math.sin(n/900)*2.4+(mx-C)*9).toFixed(2)}deg)`};
const lus=n=>{raf=requestAnimationFrame(lus);if(n-was<24)return;const dt=Math.min(.12,(n-was)/1000);was=n;const tril=Math.max(0,Math.sin(n/2600))**14*Math.sin(n/46)*.004;
 const doel=open?1.42:hand??kier()+Math.sin(n/1500)*.010+tril;s+=(doel-s)*(1-Math.exp(-dt*(hand!=null?28:open?3.2:2.2)));mx+=(dx-mx)*.07;my+=(dy-my)*.07;beeld(n);if(open&&s>1.2&&klaar){const k=klaar;klaar=null;k()}};
addEventListener('resize',maat);maat();new IntersectionObserver(e=>{cancelAnimationFrame(raf);if(e[0].isIntersecting&&!zacht)raf=requestAnimationFrame(lus)},{threshold:.15}).observe(vak);
vak.addEventListener('pointermove',e=>{const r=stof.getBoundingClientRect();dx=(e.clientX-r.left)/r.width;dy=(e.clientY-r.top)/r.height},{passive:true});
let af=null;const ga=()=>{open=1;hand=null;if(zacht){const k=klaar;klaar=null;k&&k()}};
const api={open(k){klaar=k;ga()},dicht(){open=0;hand=null;s=zacht?kier():Math.min(s,1.2)},opTrek:null,
/* Voor het menu: telkens opnieuw opengaan, met een wijdere hals */
vers(){open=0;hand=null;s=zacht?kier():.02;maat();K=1.1;if(zacht)beeld(0)}};
trek.addEventListener('pointerdown',e=>{const r=stof.getBoundingClientRect();hand=s;af={d:e.clientY-r.top-s*r.height,v:0,y:e.clientY};trek.setPointerCapture(e.pointerId)});
trek.addEventListener('pointermove',e=>{if(!af)return;const r=stof.getBoundingClientRect();hand=klem((e.clientY-r.top-af.d)/r.height,.05,1.42);af.v=Math.max(af.v,Math.abs(e.clientY-af.y))});
const los=()=>{if(!af)return;const v=af.v,h=hand;af=null;hand=null;if(v<6||h>kier()+.1){laatst=performance.now();api.opTrek&&api.opTrek()}};trek.addEventListener('pointerup',los);trek.addEventListener('pointercancel',()=>{af=null;hand=null});
trek.addEventListener('click',()=>{if(performance.now()-laatst>400)api.opTrek&&api.opTrek()});
return api};
