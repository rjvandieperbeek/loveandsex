/* Het satijnen doek van de banner: een echt stuk stof (Verlet) dat aan een lijn hangt.
   Trek eraan en het komt los. Doek({canvas,klaar}) geeft {weg(), terug(), aan} terug. */
window.Doek=({canvas,klaar,zacht})=>{
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});if(!gl)return null;
const VS=`attribute vec3 p;attribute vec3 n;attribute vec2 u;uniform vec2 r;varying vec3 N;varying vec2 U;varying vec3 P;
void main(){float k=1./(1.-p.z*.32);vec2 c=vec2((p.x-.5)*k,(p.y-.5)*k);gl_Position=vec4(c.x*2.,-c.y*2.,-p.z*.2,1.);N=n;U=u;P=p;}`;
const FS=`precision highp float;varying vec3 N;varying vec2 U;varying vec3 P;uniform vec2 m;uniform float a;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 n=normalize(N);float kant=n.z<0.?1.:0.;if(kant>.5)n=-n;
 n=normalize(n+vec3(sin(U.x*46.+sin(U.y*7.)*2.)*.05,sin(U.y*31.+U.x*20.)*.022,0.));
 vec3 V=vec3(0.,0.,1.),L=normalize(vec3(m.x-P.x,-(m.y-P.y)+.15,.75)),L2=normalize(vec3(-.55,.6,.45));
 vec3 H=normalize(L+V),T=normalize(vec3(1.,0.,-n.x/max(n.z,.12)));float th=dot(T,H),sp=pow(max(1.-th*th,0.),26.)*smoothstep(.0,.6,n.z);
 float d=max(dot(n,L),0.),d2=max(dot(n,L2),0.),fr=pow(1.-max(n.z,0.),2.2),s1=pow(max(dot(n,H),0.),42.),s2=pow(max(dot(n,normalize(L2+V)),0.),18.);
 vec3 diep=vec3(.105,.004,.022),wijn=vec3(.50,.022,.095),licht=vec3(.98,.36,.42);
 vec3 k=diep+wijn*(d*.72+d2*.42)+licht*(sp*.10+s1*.36+s2*.20)+vec3(.55,.06,.14)*fr*.42;
 k*=mix(1.,.62,kant);k*=.45+.55*smoothstep(-.10,.09,P.z);k+=(h(gl_FragCoord.xy)-.5)*.018;
 float z=smoothstep(0.,.006,U.y);gl_FragColor=vec4(k*a,a);}`;
/* Schaduw van het doek op de foto */
const VS2=`attribute vec3 p;uniform vec2 o;void main(){float k=1./(1.-p.z*.32);gl_Position=vec4((p.x-.5+o.x)*k*2.,-(p.y-.5+o.y)*k*2.,.6,1.);}`,FS2=`precision mediump float;uniform float a;void main(){gl_FragColor=vec4(.05,0.,.012,1.)*a;}`;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.warn('doek',gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);return p};
const A=prog(VS,FS),B=prog(VS2,FS2);
let W,H,asp,C,R,n,P,O,vast,uv,norm,idx,rx,ry,dg;const bufs={p:gl.createBuffer(),n:gl.createBuffer(),u:gl.createBuffer(),i:gl.createBuffer()};
/* Werkmaat: x en y in schermhoogtes, y omlaag, z naar je toe */
const lijn=x=>{const smal=asp<.95;/* de rand waar het doek aan hangt: hoog links, een flauwe bocht, hoger rechts */
  return smal?.05+.285*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,x*.94+.03))),.8):.02+.47*Math.pow(Math.max(0,x-.18)/.82,.62)*(1-.35*Math.pow(x,7))};
const bouw=()=>{const smal=asp<.95;C=smal?46:78;R=smal?64:52;n=C*R;P=new Float32Array(n*3);O=new Float32Array(n*3);vast=new Uint8Array(n);uv=new Float32Array(n*2);norm=new Float32Array(n*3);
  const b=asp*1.16,ruim=smal?1.34:1.3;rx=b*ruim/(C-1);ry=1.12/(R-1);dg=Math.hypot(rx,ry);
  for(let j=0;j<R;j++)for(let i=0;i<C;i++){const k=j*C+i,u=i/(C-1),x=(u-.5)*b+asp*.5,y0=lijn(u),v=j/(R-1);
    P[k*3]=x;P[k*3+1]=y0+v*(1.14-y0*.72);P[k*3+2]=.05*Math.sin(u*(smal?38:62)+Math.sin(u*9)*1.4+v*1.2)*(1-.25*v)+.012*Math.sin(u*17+v*9);uv[k*2]=u;uv[k*2+1]=v;if(j===0)vast[k]=1}
  O.set(P);const ix=[];for(let j=0;j<R-1;j++)for(let i=0;i<C-1;i++){const a=j*C+i;ix.push(a,a+1,a+C,a+1,a+C+1,a+C)}idx=new Uint16Array(ix);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bufs.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,bufs.u);gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW)};
let los=false,pak=null,mx=.5,my=.3,dx=.5,dy=.3,tijd=0,raf=0,vorig=0,weg=false,alfa=1,sinds=0;
const veer=(a,b,l,s)=>{const i=a*3,j=b*3,x=P[j]-P[i],y=P[j+1]-P[i+1],z=P[j+2]-P[i+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6;if(d<l)return;const wa=vast[a]?0:1,wb=vast[b]?0:1,w=wa+wb;if(!w)return;const f=(d-l)/d*s/w;P[i]+=x*f*wa;P[i+1]+=y*f*wa;P[i+2]+=z*f*wa;P[j]-=x*f*wb;P[j+1]-=y*f*wb;P[j+2]-=z*f*wb};
const buig=(a,b,l)=>{const i=a*3,j=b*3,x=P[j]-P[i],y=P[j+1]-P[i+1],z=P[j+2]-P[i+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6;if(d>=l)return;const wa=vast[a]?0:1,wb=vast[b]?0:1,w=wa+wb;if(!w)return;const f=(d-l)/d*.10/w;P[i]+=x*f*wa;P[i+1]+=y*f*wa;P[i+2]+=z*f*wa;P[j]-=x*f*wb;P[j+1]-=y*f*wb;P[j+2]-=z*f*wb};
const stap=()=>{tijd+=1/60;const demp=los?.992:.965,zw=los?.00052:.00016;
  for(let k=0;k<n;k++){if(vast[k])continue;const i=k*3;for(let q=0;q<3;q++){const v=(P[i+q]-O[i+q])*demp;O[i+q]=P[i+q];P[i+q]+=v}
    P[i+1]+=zw;P[i+2]+=.000028*Math.sin(tijd*1.3+P[i]*7+P[i+1]*4)+(los?.00006:0)-P[i+2]*(los?.0008:.0022)}
  if(pak)for(const[k,ox,oy,g]of pak.k){const i=k*3;if(vast[k])continue;P[i]+=(pak.x+ox-P[i])*g;P[i+1]+=(pak.y+oy-P[i+1])*g;P[i+2]+=(.13-P[i+2])*g*.5}
  for(let r=0;r<(los?6:7);r++){for(let j=0;j<R;j++)for(let i=0;i<C;i++){const a=j*C+i;if(i<C-1)veer(a,a+1,rx,.9);if(j<R-1)veer(a,a+C,ry,.95);if(i<C-1&&j<R-1){veer(a,a+C+1,dg,.35);veer(a+1,a+C,dg,.35)}if(r===0){if(i<C-3)buig(a,a+3,rx*2.1);if(j<R-3)buig(a,a+3*C,ry*2.5)}}}
  if(!los)for(let j=1;j<R;j++)for(const i of[0,C-1]){const k=(j*C+i)*3;P[k]=O[k]=(i?.5:-.5)*asp*1.16+asp*.5}
  if(los)for(let i=0;i<C;i++)if(vast[i]&&tijd-sinds>Math.abs(i/(C-1)-los.u)*.5)vast[i]=0};
const teken=t=>{const f=new Float32Array(n*3);for(let j=0;j<R;j++)for(let i=0;i<C;i++){const a=j*C+i,l=(i?a-1:a)*3,r=(i<C-1?a+1:a)*3,o=(j?a-C:a)*3,b=(j<R-1?a+C:a)*3,ax=P[r]-P[l],ay=-(P[r+1]-P[l+1]),az=P[r+2]-P[l+2],bx=P[o]-P[b],by=-(P[o+1]-P[b+1]),bz=P[o+2]-P[b+2];
    norm[a*3]=ay*bz-az*by;norm[a*3+1]=az*bx-ax*bz;norm[a*3+2]=ax*by-ay*bx;f[a*3]=P[a*3]/asp;f[a*3+1]=P[a*3+1];f[a*3+2]=P[a*3+2]}
  for(let a=0;a<n*3;a+=3){const q=Math.hypot(norm[a],norm[a+1],norm[a+2])||1;norm[a]/=q;norm[a+1]/=q;norm[a+2]/=q}
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bufs.i);const koppel=(pr,nm,b,s)=>{const l=gl.getAttribLocation(pr,nm);if(l<0)return;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,0,0)};
  gl.bindBuffer(gl.ARRAY_BUFFER,bufs.p);gl.bufferData(gl.ARRAY_BUFFER,f,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,bufs.n);gl.bufferData(gl.ARRAY_BUFFER,norm,gl.DYNAMIC_DRAW);
  gl.useProgram(B);koppel(B,'p',bufs.p,3);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
  for(let s=0;s<11;s++){gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform2f(gl.getUniformLocation(B,'o'),.0009*s/asp,-.0021*s);gl.uniform1f(gl.getUniformLocation(B,'a'),.055*alfa);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)}
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.depthFunc(gl.LEQUAL);gl.useProgram(A);koppel(A,'p',bufs.p,3);koppel(A,'n',bufs.n,3);koppel(A,'u',bufs.u,2);
  gl.uniform2f(gl.getUniformLocation(A,'m'),mx*asp,my);gl.uniform1f(gl.getUniformLocation(A,'a'),alfa);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)};
const lus=t=>{raf=requestAnimationFrame(lus);const d=Math.min(50,t-vorig||16);vorig=t;mx+=(dx-mx)*.06;my+=(dy-my)*.06;let s=Math.max(1,Math.min(3,Math.round(d/16.7)));while(s--)stap();
  if(los){let hoog=9;for(let k=0;k<n;k+=5)hoog=Math.min(hoog,P[k*3+1]);if(tijd-sinds>2.1)alfa=Math.max(0,alfa-.05);if(hoog>1.12||alfa<=0){cancelAnimationFrame(raf);weg=true;canvas.style.visibility='hidden';return}}teken(t)};
const maat=()=>{W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;const na=W/H,d=Math.min(devicePixelRatio||1,W<821?1.75:1.4);canvas.width=W*d;canvas.height=H*d;gl.viewport(0,0,canvas.width,canvas.height);
  if(!P||Math.abs(na-asp)>.12){asp=na;bouw();for(let i=0;i<90;i++)stap();O.set(P)}else asp=na;if(!raf)teken(0)};
const plek=e=>{const r=canvas.getBoundingClientRect();return[(e.clientX-r.left)/r.height,(e.clientY-r.top)/r.height]};
const laat=u=>{if(los)return;los={u};sinds=tijd;canvas.style.pointerEvents='none';klaar&&klaar()};
const beweeg=e=>{const[x,y]=plek(e);dx=x/asp;dy=y;if(!pak||pak.zelf)return;pak.x=x;pak.y=y;if(Math.hypot(x-pak.x0,y-pak.y0)>(asp<.95?.15:.19)&&!los)laat(pak.x0/asp)};
const grijp=e=>{if(los)return 0;const[x,y]=plek(e);let bij=9;const k=[];for(let q=0;q<n;q++){const a=P[q*3]-x,b=P[q*3+1]-y,d=Math.hypot(a,b);bij=Math.min(bij,d);if(d<.075)k.push([q,a*.55,b*.55,.55*(1-d/.09)])}if(bij>.05)return 0;pak={x,y,x0:x,y0:y,k};canvas.classList.add('vast');return 1};
const op=()=>{pak=null;canvas.classList.remove('vast')};
/* Muis: gewoon slepen. Vinger: omhoog vegen blijft scrollen, omlaag of opzij trekt aan het doek. */
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;if(grijp(e))canvas.setPointerCapture(e.pointerId)});
addEventListener('pointermove',e=>{if(e.pointerType!=='touch')beweeg(e)},{passive:true});
for(const t of['pointerup','pointercancel'])canvas.addEventListener(t,e=>{if(e.pointerType!=='touch')op()});
let duim=null;canvas.addEventListener('touchstart',e=>{const t=e.touches[0];duim=e.touches.length>1?null:{x:t.clientX,y:t.clientY,s:0}},{passive:true});
canvas.addEventListener('touchmove',e=>{if(!duim)return;const t=e.touches[0];if(!duim.s){const a=t.clientX-duim.x,b=t.clientY-duim.y;if(Math.hypot(a,b)<4)return;duim.s=(b>0||Math.abs(a)>-b*1.2)&&grijp({clientX:duim.x,clientY:duim.y})?1:2}if(duim.s===1){e.preventDefault();beweeg(t)}},{passive:false});
for(const t of['touchend','touchcancel'])canvas.addEventListener(t,()=>{duim=null;op()});
addEventListener('resize',maat);maat();
const zicht=new IntersectionObserver(e=>{cancelAnimationFrame(raf);raf=0;if(e[0].isIntersecting&&!weg&&!zacht){vorig=0;raf=requestAnimationFrame(lus)}});zicht.observe(canvas);
return{weg(){if(los)return;const k=[];const x=asp*.62,y=.6;for(let q=0;q<n;q++){const a=P[q*3]-x,b=P[q*3+1]-y,d=Math.hypot(a,b);if(d<.09)k.push([q,a*.5,b*.5,.4])}pak={x,y,x0:x,y0:y,k,zelf:1};const t0=performance.now();const tr=()=>{const f=(performance.now()-t0)/520;if(!pak)return;pak.y=y+.55*f*f;pak.x=x-.12*f;if(f<1)requestAnimationFrame(tr);else pak=null};tr();setTimeout(()=>laat(.62),220)},
 tik(){if(los||pak)return;const k=[];const x=asp*(asp<.95?.6:.55),y=asp<.95?.62:.5;for(let q=0;q<n;q++){const a=P[q*3]-x,b=P[q*3+1]-y,d=Math.hypot(a,b);if(d<.07)k.push([q,a*.8,b*.8,.12])}pak={x,y,x0:x,y0:y,k,zelf:1};const m=pak;setTimeout(()=>{if(pak===m)m.y+=.05},60);setTimeout(()=>{if(pak===m)pak=null},700)}}};
