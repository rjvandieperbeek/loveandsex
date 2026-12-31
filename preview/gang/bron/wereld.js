/* De 3D-wereld achter inloggen en account: een deur, een gang met acht deuren, je sleutel, het cijferslot en de bol met vonken.
   three.js; vormen en licht vooraf gemaakt in Blender (gang.py). */
import * as T from 'three';
import SCHAAL from './schaal.json';
/* lichtkaarten; bij nieuwe ook de versie ophogen */
const beeld=n=>`gang/licht/${n}.webp?v=3`;
const M=3,W2=.5,DH=2.2,klem=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,vloei=t=>t*t*(3-2*t);
export function maakWereld(doek,W,{stil=false,vormen}){
 const r=new T.WebGLRenderer({canvas:doek,antialias:true,powerPreference:'high-performance'});r.toneMapping=T.AgXToneMapping;r.toneMappingExposure=1.05;
 const s=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.03,60);s.background=new T.Color(0x080203);s.add(cam);
 const lader=new T.LoadingManager(),L=new T.TextureLoader(lader),geladen=new Promise(k=>{lader.onLoad=k;setTimeout(k,9000)});
 const tex=(u,srgb=true)=>{const t=L.load(u,x=>{r.initTexture(x);vuil=1});t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;return t};
 let vuil=1;
 const wt={};for(const n of['deur_warm','deur_gloed','blind_warm','blad_warm'])wt[n]=tex(beeld(n));
 const hout=tex(beeld('vloer')),vlw=tex(beeld('vloer_warm'));for(const t of[hout,vlw])t.wrapS=t.wrapT=T.RepeatWrapping;
 /* spiegeling in goud, glas en lak: een donkere kamer met een paar warme lichtvlakken */
 const omg=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');let q=g.createLinearGradient(0,0,0,512);[[0,'#8d7a5c'],[.36,'#62523a'],[.5,'#2c2115'],[.62,'#1c130c'],[1,'#3a2a19']].forEach(x=>q.addColorStop(...x));g.fillStyle=q;g.fillRect(0,0,1024,512);
  const vlak=(x,y,b,h,k,z)=>{g.save();g.filter=`blur(${z}px)`;g.fillStyle=k;g.fillRect(x,y,b,h);g.restore()};
  vlak(90,60,70,250,'#ffe2b4',7);vlak(300,30,240,60,'#fff1d8',9);vlak(640,90,46,230,'#ffcf96',6);vlak(820,40,150,44,'#ffe9c8',10);vlak(470,190,18,120,'#ffb877',5);vlak(0,300,1024,30,'#a98a5c',12);vlak(180,390,300,60,'#c9a56c',16);vlak(700,400,240,50,'#a88452',16);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;return t})();
 let pm=null;const glans=()=>{const p=new T.PMREMGenerator(r);pm=p.fromEquirectangular(omg).texture;p.dispose();for(const m of gouden){m.envMap=pm;m.needsUpdate=true}};
 /* vormen */
 const buf=vormen,n0=new DataView(buf).getUint32(0,true),K=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n0))),b0=4+n0;
 const vorm=k=>{const q=K[k],g=new T.BufferGeometry(),p=new Int16Array(buf,b0+q.p,q.n*4),P=new Float32Array(q.n*3);for(let i=0;i<q.n;i++)for(let j=0;j<3;j++)P[i*3+j]=p[i*4+j]/32767*4;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(buf,b0+q.o,q.n*4),4),3,0,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(buf,b0+q.t,q.n*2),2,true));g.setIndex(new T.BufferAttribute(new Uint16Array(buf,b0+q.x,q.i),1));return g};
 const V={};for(const k in K)V[k]=vorm(k);
 const licht={value:0},SLOT_=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
 const VK=`varying vec2 vU;varying vec3 vN,vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
 /* zachte spiegeling van de wandlampen in de lak */
 const LAK=`vec3 lak(vec3 n,vec3 v,float x0){vec3 q=reflect(v,n);float f=.03+.45*pow(1.-max(0.,-dot(n,v)),4.);float a=pow(max(0.,q.y*.75+q.z*.5),14.)*1.2+pow(max(0.,1.-abs(q.y-.22)*3.),3.)*.25;return vec3(1.,.72,.46)*a*f;}`;
 const VM=VK.replace('varying vec2 vU;','varying vec2 vU;varying vec3 vL;').replace('vU=uv;','vU=uv;vL=position;');
 const muurMat=(w,sw,g)=>{const u={warm:{value:wt[w]},gloed:{value:wt.deur_gloed},sw:{value:SCHAAL[w]||.1},sg:{value:g?SCHAAL.deur_gloed:0},licht,tint:{value:new T.Color(0,0,0)},ver:{value:1}};return new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:VM,fragmentShader:`uniform sampler2D warm,gloed;uniform float sw,sg,licht,ver;uniform vec3 tint;varying vec2 vU;varying vec3 vN,vP,vL;${LAK}
void main(){vec3 n=normalize(vN),v=normalize(vP-cameraPosition);if(dot(n,v)>0.)n=-n;float lijst=0.;vec3 b=texture2D(warm,vU).rgb*sw;${g?`/* de omlijsting: een egale donkere lijst met strak doorlopend licht, los van het gebakken licht */float rand=vL.y<2.23?abs(vL.x):length(vec2(vL.x,vL.y-2.23));lijst=rand>.485&&rand<.69&&vL.z>.002?1.:0.;`:''}vec3 gl=min(texture2D(gloed,vU).rgb*sg,vec3(.9));${g?`if(lijst>.5){vec2 r=vL.y<2.23?vec2(sign(vL.x),0.):normalize(vec2(vL.x,vL.y-2.23));float in_=max(0.,-dot(n.xy,r));b=vec3(.0135,.0021,.0030)*(.16+max(0.,dot(n,vec3(0.,.55,.83)))*(.55+.55*smoothstep(3.,1.1,vL.y)));gl=vec3(.05,.03,.026)*in_;}`:''}vec3 c=b*licht+gl*tint;c=mix(vec3(dot(c,vec3(.33))),c,.80)*1.75+vec3(.010,.0035,.0035)*licht;c+=lak(n,v,0.)*licht*.10*(1.-lijst);float mist=smoothstep(4.5,13.,abs(vP.x));c*=1.-mist;gl_FragColor=vec4(c*ver,1.);${SLOT_}}`})};
 const gouden=[];const goud=(k=0xf0ad50,ruw=.2,i=1)=>{const m=new T.MeshStandardMaterial({color:k,metalness:1,roughness:ruw,side:T.DoubleSide,envMapIntensity:i});gouden.push(m);return m};
 const goudMuur=goud(0xeaa84e,.24,0),goudHand=goud(0xf8cd80,.17,1.55);
 const bolM=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(255,255,255,.85)');q.addColorStop(.12,'rgba(255,255,255,.34)');q.addColorStop(.4,'rgba(255,255,255,.09)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,256);return new T.CanvasTexture(c)})();
 const haloM=new T.SpriteMaterial({map:halo,color:0xffb066,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 /* messing met gegraveerde naam */
 const plaatje=(b,h)=>{const c=document.createElement('canvas');c.width=b;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{c,t}};
 const graveer=(o,naam,{rand=1,flauw=0,max=.8,gat=0}={})=>{const{width:b,height:h}=o.c,g=o.c.getContext('2d');let q=g.createLinearGradient(0,0,b,h);[[0,'#a87232'],[.2,'#e6b96c'],[.38,'#bd873f'],[.56,'#f2d191'],[.74,'#c08c46'],[.9,'#e4b86e'],[1,'#9a672c']].forEach(x=>q.addColorStop(...x));g.fillStyle=q;g.fillRect(0,0,b,h);g.globalAlpha=.07;for(let i=0;i<h;i+=2){g.fillStyle=i%4?'#fff':'#3b1c05';g.fillRect(0,i,b,1)}g.globalAlpha=1;
  if(rand){const e=h*.10;g.strokeStyle='#6a4014';g.lineWidth=h*.014;g.beginPath();g.roundRect?g.roundRect(e+gat,e,b-2*e-gat,h-2*e,h*.14):g.rect(e+gat,e,b-2*e-gat,h-2*e);g.stroke()}
  let m=h*.56;const f=()=>g.font=`500 ${m}px "Playfair Display",Georgia,serif`;f();while(g.measureText(naam).width>(b-gat)*max&&m>20){m-=3;f()}g.textAlign='center';g.textBaseline='middle';const x=(b+gat)/2,y=h*.53;g.globalAlpha=flauw?.42:1;g.fillStyle='#ffefca';g.fillText(naam,x+1.5,y+2.5);g.fillStyle='#3a1a05';g.fillText(naam,x,y);g.globalAlpha=1;o.t.needsUpdate=true;vuil=1};
 /* ---- de travees: echt en gespiegeld in de vloer ---- */
 const gangG=new T.Group();s.add(gangG);const echt=new T.Group(),spiegel=new T.Group();spiegel.scale.y=-1;gangG.add(echt,spiegel);
 const vlak=new T.PlaneGeometry(1,1),waaierG=new T.CircleGeometry(.5,40,0,Math.PI);
 const wieT=W.map(w=>({ruimte:null,mens:null}));const laadMens=i=>{const q=wieT[i];if(!q.mens){q.ruimte=tex(W[i].ruimte);q.mens=tex(W[i].mens)}return q};
 const persoonM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:null},k:{value:new T.Color(1,1,1)},onder:{value:.0},zacht:{value:.2}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D map;uniform vec3 k;uniform float onder,zacht;varying vec2 u;void main(){vec4 c=texture2D(map,u);float m=smoothstep(onder,onder+zacht,u.y);gl_FragColor=vec4(pow(c.rgb,vec3(1.06))*k*mix(.12,1.,m),c.a*smoothstep(0.,.05+onder,u.y));
#include <colorspace_fragment>
}`});
 const maakDeur=()=>{const muur=muurMat('deur_warm',1,true),blad=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{warm:{value:wt.blad_warm},sw:{value:SCHAAL.blad_warm||.1},licht,tint:{value:new T.Color},ver:{value:1},x0:{value:0}},vertexShader:VK,fragmentShader:`uniform sampler2D warm;uniform float sw,licht,ver,x0;uniform vec3 tint;varying vec2 vU;varying vec3 vN,vP;${LAK}
void main(){vec3 n=normalize(vN),v=normalize(vP-cameraPosition);if(dot(n,v)>0.)n=-n;vec3 a=texture2D(warm,vU).rgb*sw;vec3 c=a*licht*(.25+.75*max(0.,n.z));float g=dot(a,vec3(.33))*2.2+.03;vec3 l=vec3(x0-.05,1.25,-1.15)-vP;float d=length(l);c+=vec3(.42,.17,.08)*g*4.*tint*max(0.,dot(n,l/d))/(d*d+.25);c*=1.25;c+=lak(n,v,0.)*licht*.34;c*=1.-smoothstep(4.5,13.,abs(vP.x));gl_FragColor=vec4(c*ver,1.);${SLOT_}}`});
  const glas=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{k:{value:new T.Color}},vertexShader:`varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 k;varying vec2 u;void main(){float d=length(u-vec2(0.,-.05))/.55;vec3 c=k*(.28+1.5*pow(max(0.,1.-d*.78),2.));gl_FragColor=vec4(c,1.);${SLOT_}}`});
  const km=persoonM(),mm=persoonM(),bord=plaatje(640,220),bm=new T.MeshBasicMaterial({map:bord.t});km.uniforms.onder.value=.13;km.uniforms.zacht.value=.22;km.depthWrite=true;mm.uniforms.onder.value=.02;mm.uniforms.zacht.value=.3;
  const kant=[echt,spiegel].map((ouder,sp)=>{const g=new T.Group();ouder.add(g);g.add(new T.Mesh(V.deur_v,muur),new T.Mesh(V.deur_g,goudMuur));
   const w=new T.Mesh(waaierG,glas);w.position.set(0,DH+.06,-.085);g.add(w);
   const sch=new T.Group();sch.position.set(W2,0,-.08);sch.add(new T.Mesh(V.blad_v,blad),new T.Mesh(V.blad_g,goudMuur));const p=new T.Mesh(vlak,bm);p.scale.set(.316,.106,1);p.position.set(-W2,1.03,.0365);sch.add(p);g.add(sch);
   const ka=new T.Mesh(vlak,km),me=new T.Mesh(vlak,mm);ka.scale.set(4.6,3.07,1);ka.position.set(0,1.45,-2.0);me.renderOrder=2;ka.renderOrder=1;g.add(ka,me);
   const h=new T.Sprite(haloM);h.position.set(M/2,2.16,.17);h.scale.setScalar(.95);h.renderOrder=6;const b=new T.Mesh(V.bol,bolM);g.add(b,h);return{g,sch,me,ka}});
  return{kant,muur,blad,glas,km,mm,bord,bm,wie:-1,hoek:0,doel:0,x:0,zet(i){if(this.wie===i)return;this.wie=i;const q=laadMens(i),w=W[i];km.uniforms.map.value=q.ruimte;mm.uniforms.map.value=q.mens;graveer(bord,w.naam,{max:.74});const B=1.42;for(const k of kant){k.me.scale.set(B,B*w.vh,1);k.me.position.set((.5-w.cx)*B,.34+B*w.vh/2,-1.42)}}}};
 const deuren=[];const deur=i=>deuren[i]||(deuren[i]=maakDeur());
 const blindM=muurMat('blind_warm',1,false),blinden=[-3,-2,-1,1,2,3].map(i=>[echt,spiegel].map(o=>{const g=new T.Group();g.position.x=i*M;g.add(new T.Mesh(V.blind_v,blindM),new T.Mesh(V.blind_g,goudMuur),new T.Mesh(V.bol,bolM));const h=new T.Sprite(haloM);h.position.set(M/2,2.16,.17);h.scale.setScalar(.95);h.renderOrder=6;g.add(h);o.add(g);return g})).flat();
 /* ---- vloer: visgraat, spiegeling, en de echte lichtbaan door de deuropening ---- */
 const ND=5,vu={hout:{value:hout},vlw:{value:vlw},sh:{value:SCHAAL.vloer},sl:{value:SCHAAL.vloer_warm||.1},licht,sx:{value:0},dx:{value:new Float32Array(ND)},dh:{value:new Float32Array(ND)},dk:{value:Array.from({length:ND},()=>new T.Vector3)}};
 const vloer=new T.Mesh(new T.PlaneGeometry(40,12).rotateX(-Math.PI/2).translate(0,.004,3.0),new T.ShaderMaterial({transparent:true,uniforms:vu,vertexShader:`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform sampler2D hout,vlw;uniform float sh,sl,licht,sx;uniform float dx[${ND}],dh[${ND}];uniform vec3 dk[${ND}];varying vec3 vP;
float vrij(vec2 p,vec2 l,float a){float t=(p.y-0.)/(p.y-l.y);float x=p.x+(l.x-p.x)*t;float o=p.y<0.?1.:smoothstep(-.5,-.485,x)*smoothstep(.5,.485,x);vec2 h=vec2(.5,-.08),e=vec2(-cos(a),-sin(a));vec2 d=l-p;float D=d.x*e.y-d.y*e.x;vec2 q=h-p;float s=(q.x*e.y-q.y*e.x)/D,u=(q.x*d.y-q.y*d.x)/D;float dicht=step(0.,s)*step(s,1.)*step(0.,u)*(1.-smoothstep(.99,1.,u));return o*(1.-dicht);}
void main(){vec2 u=vec2((vP.x-sx)/3.+.5,-vP.z/3.+1.);vec3 a=texture2D(hout,u).rgb*sh;vec3 l=texture2D(vlw,vec2(u.x,clamp(1.-vP.z/3.,.01,.99))).rgb*sl*licht;
for(int i=0;i<${ND};i++){vec3 k=dk[i];if(k.x+k.y+k.z<.003)continue;vec2 p=vec2(vP.x-dx[i],vP.z);if(abs(p.x)>4.5)continue;float w=0.;for(int j=0;j<7;j++){float f=float(j)/6.-.5;w+=vrij(p,vec2(-.05+f*.62,-1.05),dh[i]);}w/=7.;float af=length(vec2(p.x*.7,p.y+1.05));l+=k*w*9./(af*af*1.1+.25)*(p.y>2.9?1.-smoothstep(2.9,5.,p.y):1.);}
vec3 v=normalize(cameraPosition-vP);float f=pow(1.-max(v.y,0.),3.2);vec3 c=a*l*.32;c*=1.-smoothstep(4.5,13.,abs(vP.x));gl_FragColor=vec4(c,1.-(.05+.42*f)*(.6+.4*a.r/sh));${SLOT_}}`}));vloer.renderOrder=5;gangG.add(vloer);
 /* stof in het licht */
 const SN=stil?0:70,sg=new T.BufferGeometry(),sp=new Float32Array(SN*3),sz=new Float32Array(SN);for(let i=0;i<SN;i++){sp[i*3]=Math.random();sp[i*3+1]=Math.random();sp[i*3+2]=Math.random();sz[i]=Math.random()}sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setAttribute('z',new T.BufferAttribute(sz,1));
 const stofM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},k:{value:new T.Color},px:{value:1}},vertexShader:`attribute float z;uniform float t,px;varying float a;void main(){vec3 p=position;p=fract(p+vec3(.012*sin(t*.2+z*20.),t*.008*(.5+z),.01*t*(z-.4)));a=sin(p.y*3.14)*sin(p.x*3.14)*(.35+.65*abs(sin(t*(.3+z)+z*40.)));vec4 w=modelViewMatrix*vec4((p.x-.5)*1.7,p.y*2.3,p.z*2.4-.5,1.);gl_PointSize=px*(3.+5.*z)/-w.z;gl_Position=projectionMatrix*w;}`,fragmentShader:`uniform vec3 k;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(k*a*smoothstep(.5,.1,d),1.);}`});
 const stof=new T.Points(sg,stofM);stof.frustumCulled=false;stof.renderOrder=7;echt.add(stof);
 /* ---- sleutel ---- */
 const sleutel=new T.Group();s.add(sleutel);const sleutelV=new T.Mesh(V.sleutel,goudHand);const ring=new T.Mesh(new T.TorusGeometry(.105,.009,12,60),goudHand);ring.position.set(-.76,-.245,0);ring.rotation.set(0,.5,0);
 const PB=.60,PH=.19,rond=new T.Shape(),e=.07;rond.moveTo(e,0);rond.lineTo(PB-e,0);rond.quadraticCurveTo(PB,0,PB,e);rond.lineTo(PB,PH-e);rond.quadraticCurveTo(PB,PH,PB-e,PH);rond.lineTo(e,PH);rond.quadraticCurveTo(0,PH,0,PH-e);rond.lineTo(0,e);rond.quadraticCurveTo(0,0,e,0);const gat=new T.Path();gat.absarc(.052,PH/2,.02,0,Math.PI*2);rond.holes.push(gat);
 const pg=new T.ExtrudeGeometry(rond,{depth:.012,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:3,curveSegments:16});const naamP=plaatje(1024,324);const pv=new T.ShapeGeometry(rond,16);{const p=pv.attributes.position,u=pv.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/PB,p.getY(i)/PH)}
 const hanger=new T.Group();hanger.add(new T.Mesh(pg,goudHand));const naamM=goud(0xffffff,.34,1.15);naamM.map=naamP.t;naamM.metalness=.45;naamM.emissiveMap=naamP.t;naamM.emissive=new T.Color(0xffffff);naamM.emissiveIntensity=.42;const pvm=new T.Mesh(pv,naamM);pvm.position.z=.0166;hanger.add(pvm);const hangP=new T.Group();hangP.position.set(-.73,-.335,0);hanger.position.set(-.052,-PH/2,0);hangP.add(hanger);
 const steenM=new T.MeshStandardMaterial({roughness:.08,metalness:.1,emissiveIntensity:.5});gouden.push(steenM);const steen=new T.Mesh(new T.SphereGeometry(.03,24,16),steenM);steen.scale.z=.6;steen.position.set(-.592,0,.035);const vat=new T.Mesh(new T.TorusGeometry(.031,.007,10,32),goudHand);vat.position.set(-.592,0,.033);
 sleutel.add(sleutelV,ring,hangP,steen,vat);sleutel.visible=false;
 const kl=new T.DirectionalLight(0xffe0b0,1.6);kl.position.set(-2,3,4);s.add(kl);const kl2=new T.PointLight(0xffffff,0,6);s.add(kl2);
 /* ---- cijferslot ---- */
 const slot=new T.Group();s.add(slot);const slotGoud=goud(0xf7cf86,.2,1.5),beugel=new T.Mesh(V.beugel,slotGoud);const huis=new T.Mesh(V.slot,slotGoud);slot.add(huis,beugel);slot.visible=false;
 const JAAR=new Date().getFullYear(),RINGEN=[{x:-.285,b:.215,min:1,max:31,v:1},{x:-.057,b:.215,min:1,max:12,v:1},{x:.230,b:.325,min:1900,max:JAAR,v:JAAR}];
 const ringen=RINGEN.map((q,i)=>{const c=document.createElement('canvas');c.width=i===2?384:256;c.height=512;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const g=new T.CylinderGeometry(.232,.232,q.b,40,1,true,-Math.PI/2,Math.PI);const m=new T.MeshStandardMaterial({map:t,roughness:.34,metalness:.05});gouden.push(m);m.envMapIntensity=.55;const k=new T.Mesh(g,m);k.rotation.z=Math.PI/2;k.rotation.order='XYZ';const o=new T.Group();o.add(k);o.position.set(q.x,0,.0);o.scale.z=.62;slot.add(o);
  /* de uv van de cilinder zo leggen dat boven boven is */const uv=g.attributes.uv,p=g.attributes.position;for(let j=0;j<uv.count;j++){const a=Math.atan2(p.getX(j),p.getZ(j));uv.setXY(j,p.getY(j)<0?0:1,.5)}
  return{...q,c,t,k,g,pos:0,doel:0,getekend:NaN,leeg:true}});
 /* eigen halve trommel: u loopt over de breedte, v over de hoogte */
 ringen.forEach(q=>{const n=30,p=[],u=[],N=[],ix=[];for(let i=0;i<=n;i++){const a=(i/n-.5)*Math.PI*.98;for(const x of[0,1]){p.push((x-.5)*q.b,.232*Math.sin(a),.232*Math.cos(a));N.push(0,Math.sin(a),Math.cos(a));u.push(x,i/n)}if(i<n){const k=i*2;ix.push(k,k+1,k+3,k,k+3,k+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);q.k.geometry=g;q.k.rotation.set(0,0,0)});
 const tekenRing=q=>{const g=q.c.getContext('2d'),b=q.c.width,h=512,N=q.max-q.min+1;const v=g.createLinearGradient(0,0,0,h);[[0,'#3a2412'],[.2,'#b99c70'],[.38,'#f0e2c6'],[.62,'#f3e6cc'],[.8,'#b99c70'],[1,'#2e1b0c']].forEach(x=>v.addColorStop(...x));g.fillStyle=v;g.fillRect(0,0,b,h);g.textAlign='center';g.textBaseline='middle';const st=h/5.6,f=Math.round(q.pos);
  for(let k=-4;k<=4;k++){const w=f+k,y=h/2+(q.pos-w)*-st;if(y<-st||y>h+st)continue;const n=((w%N)+N)%N;g.fillStyle='rgba(90,56,24,.35)';g.fillRect(0,y+st/2-1,b,2);g.font=`600 ${q.max>99?96:104}px "DM Sans",Arial,sans-serif`;g.fillStyle=q.leeg?'rgba(58,26,14,.35)':'#3a0f14';g.fillText(q.leeg&&w===f?(q.max>99?'jjjj':q.max>12?'dd':'mm'):q.max>99?String(q.min+n):String(q.min+n).padStart(2,'0'),b/2,y+4)}q.t.needsUpdate=true;q.getekend=q.pos+(q.leeg?.5e-3:0)};
 /* ---- bol met vonken ---- */
 const flesG=new T.Group();flesG.position.set(0,60,0);s.add(flesG);
 const glasM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{k:{value:new T.Color(1,.75,.45)}},vertexShader:VK,fragmentShader:`uniform vec3 k;varying vec2 vU;varying vec3 vN,vP;void main(){vec3 n=normalize(vN),v=normalize(vP-cameraPosition);float f=pow(1.-abs(dot(n,v)),2.6);vec3 q=reflect(v,n);float s=0.;vec3 L=vP-vec3(0.,60.,0.);float ho=atan(L.y,-L.x);float ra=length(L.xy);float strook=smoothstep(.035,.0,abs(ra-.86))*smoothstep(.10,.32,ho)*smoothstep(1.02,.80,ho)*.42*step(0.,L.z)+smoothstep(.02,.0,abs(ra-.90))*smoothstep(-2.75,-2.6,ho)*smoothstep(-2.1,-2.3,ho)*.16*step(0.,L.z);gl_FragColor=vec4(vec3(1.,.86,.68)*(f*.62+s+strook)+k*f*.25,clamp(f*.75+s+strook,0.,1.));
#include <colorspace_fragment>
}`});
 const R=1,glasBol=new T.Mesh(new T.SphereGeometry(R,72,48,0,Math.PI*2,.24,Math.PI-.5),glasM),glasBin=new T.Mesh(glasBol.geometry,glasM.clone());glasBin.material.side=T.BackSide;glasBin.renderOrder=1;glasBol.renderOrder=4;flesG.add(glasBin,glasBol);
 const fg=goud(0xf4c676,.2,1.35);const lat=(P,m)=>{const k=new T.Mesh(new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),80),m);flesG.add(k);return k};
 lat([[0,-1.36],[.50,-1.36],[.52,-1.345],[.52,-1.31],[.47,-1.285],[.30,-1.25],[.20,-1.19],[.17,-1.12],[.20,-1.06],[.30,-1.0],[.335,-.965],[.335,-.935],[.27,-.93]],fg);
 lat([[.255,.955],[.275,.95],[.285,.985],[.262,1.0],[.25,1.03],[.17,1.075],[.10,1.09],[.055,1.10],[.05,1.13],[.075,1.155],[.09,1.20],[.075,1.245],[.0,1.262]],fg);
 const tafel=new T.Mesh(new T.CircleGeometry(4.5,64).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,uniforms:{k:{value:0}},vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float k;varying vec3 p;void main(){float d=length(p.xz);vec3 c=vec3(.30,.09,.035)*k*(.9/(1.+d*d*1.3))+vec3(.02,.004,.005);c*=.55+.45*smoothstep(.45,.75,d);gl_FragColor=vec4(c,smoothstep(3.4,.7,d));
#include <colorspace_fragment>
}`}));tafel.position.y=-1.362;flesG.add(tafel);
 const VN=2200,vg=new T.BufferGeometry(),va=new Float32Array(VN*4),vb=new Float32Array(VN).fill(-99);for(let i=0;i<VN;i++){const u=Math.random()*2-1,f=Math.random()*6.283,q=Math.cbrt(Math.random())*.86,z=Math.sqrt(1-u*u);va.set([q*z*Math.cos(f),q*u,q*z*Math.sin(f),Math.random()],i*4)}
 vg.setAttribute('position',new T.BufferAttribute(new Float32Array(VN*3),3));vg.setAttribute('a',new T.BufferAttribute(va,4));const vbA=new T.BufferAttribute(vb,1);vg.setAttribute('b',vbA);
 const vonkM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},px:{value:1},n:{value:0},m:{value:0},draai:{value:0}},vertexShader:`attribute vec4 a;attribute float b;uniform float t,px,n,m,draai;varying float h,nieuw;void main(){float id=float(gl_VertexID);float s=t*(.05+.09*a.w)+draai*(.6+.6*length(a.xz));vec3 p=a.xyz;p.xz=mat2(cos(s),-sin(s),sin(s),cos(s))*p.xz;p.y+=.05*sin(t*(.4+a.w)+a.w*30.);float q=clamp((t-b)/1.5,0.,1.);q=1.-pow(1.-q,3.);p=mix(vec3(a.x*.12,1.02+.1*a.w,a.z*.12),p,q);p*=min(1.,.93/max(length(p),.001));nieuw=step(n,id);h=(.5+.5*sin(t*(.7+2.*a.w)+a.w*60.))*.65+.35;h*=smoothstep(0.,.12,q)*step(id,m-.5);vec4 w=modelViewMatrix*vec4(p,1.);gl_PointSize=px*(15.+26.*a.w*a.w)/-w.z*(1.+.35*nieuw);gl_Position=projectionMatrix*w;if(id>m)gl_Position=vec4(2.,2.,2.,1.);}`,fragmentShader:`varying float h,nieuw;void main(){float d=length(gl_PointCoord-.5)*2.;float k=smoothstep(.32,.0,d)*1.3+pow(max(0.,1.-d),2.6)*.55;vec3 c=mix(vec3(1.,.66,.30),vec3(1.,.22,.36),nieuw);gl_FragColor=vec4((c*k+vec3(.6)*smoothstep(.2,.0,d))*h,1.);}`});
 const vonken=new T.Points(vg,vonkM);vonken.frustumCulled=false;vonken.renderOrder=2;flesG.add(vonken);
 const flesH=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xff9a4a,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));flesH.scale.setScalar(4.6);flesH.renderOrder=0;flesG.add(flesH);
 glans();doek.addEventListener('webglcontextrestored',()=>{glans();vuil=1});
 /* ---- stand ---- */
 const N=W.length;let br=1,ho=1,stand='voor',t=0,muis={x:0,y:0},mz={x:0,y:0},vrij={x:0,y:0,b:1,h:1},plek=0,plekD=0,lichtD=1,wieV=0,tocht=null,duw=0,duwD=0,fles={n:0,m:0,d:0,dv:0},naam='',sl={open:0,schud:0,weg:0},ks={x:0,y:0,z:0,s:0,rx:0,ry:0,rz:0,z0:1},kd={zicht:0},draaiK={x:0,y:0},tellen=W.map(()=>0),actief=0;
 const nu={x:0,y:1.45,z:4,tx:0,ty:1.4,fov:40,vx:0,vy:0};
 const doelCam=()=>{const verh=br*vrij.b/(ho*vrij.h);/* verhouding van het vrije stuk scherm */
  if(stand==='fles')return{x:0,y:60.12,z:0,tx:0,ty:59.93,dist:Math.max(1.75/Math.tan(17*Math.PI/180)/vrij.h*.83,1.36/Math.tan(17*Math.PI/180)/(br*vrij.b/ho)),fov:34};
  if(stand==='gang'){const nood=Math.max(3.1/(2*Math.tan(23*Math.PI/180))/vrij.h,1.75/(2*Math.tan(23*Math.PI/180))/(br*vrij.b/ho)),d=klem(nood,3.0,4.6),yaw=verh>1?.34:.26;return{x:-Math.sin(yaw)*d,y:1.5,z:Math.cos(yaw)*d,tx:.02,ty:1.42,fov:46}}
  const nood=Math.max((stand==='slot'?2.5:2.95)/(2*Math.tan(21*Math.PI/180))/vrij.h,1.55/(2*Math.tan(21*Math.PI/180))/(br*vrij.b/ho));const d=klem(nood,2.5,5.6);return{x:br>820?-.72:-.5,y:1.45,z:d,tx:0,ty:1.38,fov:42}};
 const richt=(c,e)=>{for(const k of['x','y','z','tx','ty','fov'])nu[k]+=((k==='z'&&c.dist?c.dist:c[k])-nu[k])*e};
 /* plaats een voorwerp voor de camera: sx,sy in schermdelen (-.5...5), breedte in deel van het vrije vlak */
 const vast=(o,sx,sy,d,sch)=>{const h=2*d*Math.tan(cam.fov*Math.PI/360),b=h*cam.aspect;const p=new T.Vector3((sx-nu.vx)*b,(sy-nu.vy)*h,-d).applyMatrix4(cam.matrixWorld);o.position.copy(p);o.quaternion.copy(cam.quaternion);o.scale.setScalar(sch);return h};
 let fijn=9,traag=16,tel=0;
 const maat=()=>{br=doek.clientWidth||1;ho=doek.clientHeight||1;r.setPixelRatio(Math.min(devicePixelRatio||1,br<700?2:1.75,fijn));r.setSize(br,ho,false);cam.aspect=br/ho;vuil=1};
 const tempo=ms=>{if(ms>400)return;traag=traag*.95+ms*.05;if(++tel>50&&traag>27&&r.getPixelRatio()>1){fijn=Math.max(1,r.getPixelRatio()-.35);tel=0;traag=16;maat()}};
 const O={geladen,maat,tempo,W,nu,
  stand(x,direct){const v=stand;stand=x;if(direct||(v==='fles')!==(x==='fles')||(v==='gang')!==(x==='gang'))springen=1;vuil=1;if(x!=='gang')deur(wieV).zet(wieV)},get welke(){return stand},
  vrij(q){vrij=q;vuil=1},licht(x){lichtD=x},muis(x,y){muis.x=x;muis.y=y},
  wie(i){wieV=i;deur(i).zet(i);vuil=1},voorOpen(g){W.forEach((_,i)=>{if(deuren[i])deuren[i].doelV=i===wieV?g:0});O._v=g},
  duw(x){duwD=x},plek(x){plekD=x},get plekNu(){return plekD},tellen(a){tellen=a},actief(i,g){actief=i;O._a=g},
  naam(x){naam=x;graveer(naamP,x||'jouw naam',{flauw:!x,gat:90,max:.8})},steen(k){steenM.color.set(k);steenM.emissive.set(k)},
  sleutel(q){kd=q},draaiSleutel(x,y){draaiK.x+=x;draaiK.y+=y},
  slotZicht(q){sl.q=q},ring(i,v){const q=ringen[i],N=q.max-q.min+1;if(v==null){q.leeg=true;q.getekend=NaN;return}const d=v-q.min;if(q.leeg){q.leeg=false;q.getekend=NaN}let k=d-(((q.doel%N)+N)%N);if(k>N/2)k-=N;if(k<-N/2)k+=N;q.doel+=k;vuil=1},
  slotOpen(x){sl.openD=x},schud(){sl.schud=1},
  fles(n,m){m=Math.min(VN,m);n=Math.min(VN,n);if(m>fles.m){for(let i=Math.floor(fles.m);i<m;i++)vb[i]=t+(i-fles.m)/(m-fles.m)*Math.min(1.6,(m-fles.m)*.012);vbA.needsUpdate=true}fles.n=n;fles.m=m},flesDuw(x){fles.dv+=x},
  /* de sleutel gaat in het slot, draait om, de deur zwaait open en je loopt naar binnen */
  naarBinnen(metSleutel=true){return new Promise(k=>{if(stil){k();return}tocht={t:0,k,m:metSleutel,p:null}})},
  stapIn(i){return new Promise(k=>{if(stil){k();return}tocht={t:0,k,gang:1}})},klaarTocht(){tocht=null;springen=1},
  raakRing(x,y){if(!slot.visible)return null;const c=new T.Raycaster;c.setFromCamera(new T.Vector2(x/br*2-1,1-y/ho*2),cam);const a=c.intersectObjects(ringen.map(q=>q.k),false)[0];return a?ringen.findIndex(q=>q.k===a.object):null},
  raakDeur(x,y){const c=new T.Raycaster;c.setFromCamera(new T.Vector2(x/br*2-1,1-y/ho*2),cam);const f=-c.ray.origin.z/c.ray.direction.z;if(f<0)return null;const p=c.ray.at(f,new T.Vector3);if(p.y<0||p.y>2.9)return null;return{x:p.x,deur:Math.abs(p.x-Math.round((p.x+plek*M)/M)*M+plek*M)<.62?Math.round((p.x+plek*M)/M):null}},
  /* waar iets op het scherm staat, voor de tekst */
  scherm(x,y,z){const p=new T.Vector3(x,y,z).project(cam);return{x:(p.x+1)/2*br,y:(1-p.y)/2*ho}},
  beeld(d){t+=d;const e=k=>stil||springen?1:1-Math.exp(-d*k);const g=stand==='gang',f=stand==='fles';gangG.visible=!f;flesG.visible=f;
   mz.x+=((stil?0:muis.x)-mz.x)*e(3);mz.y+=((stil?0:muis.y)-mz.y)*e(3);licht.value+=(lichtD-licht.value)*(stil?1:1-Math.exp(-d*1.8));const li=licht.value;goudMuur.envMapIntensity=.75*li;bolM.color.setRGB(1,.80,.56).multiplyScalar(.12+1.0*li);haloM.opacity=.62*li;
   nu.vx+=(vrij.x-nu.vx)*e(3);nu.vy+=(vrij.y-nu.vy)*e(3);const c=doelCam();richt(c,e(2.6));plek+=(plekD-plek)*e(4.4);duw+=(duwD-duw)*e(9);
   cam.fov=nu.fov;let px=nu.x+mz.x*(f?.25:.22),py=nu.y-mz.y*(f?.12:.08),pz=nu.z,tx=nu.tx,ty=nu.ty,wit=0,kv=null;
   if(tocht){tocht.t+=d;const a=tocht.t,m=tocht.m&&!tocht.gang?1.55:0;const q=vloei(klem((a-m-.25)/1.5,0,1));const D=deur(g?((actief%N)+N)%N:wieV);D.doelT=a>m?1.62:0;if(m){/* eerst kijk je mee naar het sleutelgat */const u=vloei(klem(a/.9,0,1))*(1-q);px=mix(px,-.62,u);py=mix(py,1.22,u);pz=mix(pz,br<700?2.0:1.65,u);tx=mix(tx,-.30,u);ty=mix(ty,1.02,u)}px=mix(px,-.10,q);py=mix(py,1.5,q);pz=mix(pz,-.35,q*q);tx=mix(tx,-.04,q);ty=mix(ty,1.46,q);if(tocht.m&&!tocht.gang)kv=a;if(!tocht.af&&a>m+1.62){tocht.af=1;tocht.k()}}
   cam.setViewOffset(br,ho,-nu.vx*br*(tocht?1-vloei(klem(tocht.m&&!tocht.gang?tocht.t/.9:(tocht.t-1.2)/1.2,0,1)):1),nu.vy*ho*(tocht?1-vloei(klem(tocht.m&&!tocht.gang?tocht.t/.9:(tocht.t-1.2)/1.2,0,1)):1),br,ho);
   cam.position.set(px,py,pz);cam.lookAt(tx,ty,f?0:(tocht?mix(0,-2,klem((tocht.t-1.5)/1.2,0,1)):0));cam.updateMatrixWorld();cam.updateProjectionMatrix();
   if(!f){for(const b of blinden)b.visible=!g;let nd=0;for(let i=0;i<N;i++){const D=g||i===wieV||deuren[i]?deur(i):null;if(!D)continue;let x=0,zicht;if(g){let k=((i-plek)%N+N)%N;if(k>N/2+1)k-=N;/* rechts kijken we verder */x=k*M;zicht=x>-4.6&&x<13.6;D.zet(i);for(const q of D.kant)q.ka.position.z=-2-.015*Math.abs(k)/* kamers van buren overlappen: de dichtstbijzijnde wint */}else zicht=i===wieV;
     D.kant.forEach(k=>{k.g.visible=zicht;k.g.position.x=x});if(!zicht){D.hoek=g?.16:0;continue}
     const m=tellen[i],hier=g&&Math.abs(((i-plekD)%N+N)%N)<.01;let doel=g?(.15+.78*Math.min(1,m/22))+(hier?(O._a??.42):0):(D.doelV??0)+duw;if(hier)doel=Math.max(doel,1);if(D.doelT!=null)doel=D.doelT;if(!tocht)D.doelT=null;D.hoek+=(klem(doel,0,1.66)-D.hoek)*(springen||stil?1:1-Math.exp(-d*(tocht?2.6:duwD?12:3.2)));
     const h=D.hoek,o=1-Math.exp(-h*2.3),w=W[i],kr=w.k,adem=1+(stil?0:.025*Math.sin(t*1.3+i));const kk=(hier||!g?1:.62)*adem;
     const gl=g?.02:-.24*(1-klem((h-.95)/.4,0,1));D.kant.forEach(k=>{k.sch.rotation.y=-h;k.me.position.x=(.5-w.cx)*1.42+gl});D.blad.uniforms.x0.value=x;D.blad.uniforms.tint.value.setRGB(kr.r,kr.g,kr.b).multiplyScalar(o*2.2*kk);D.muur.uniforms.tint.value.setRGB(kr.r,kr.g,kr.b).multiplyScalar((.05+.95*o)*1.25*kk);D.glas.uniforms.k.value.setRGB(kr.r*.95+.05,kr.g*.95+.02,kr.b*.95).multiplyScalar((.42+.75*o)*kk*(.5+.5*li));
     const lm=(.20+.80*o)*kk;D.mm.uniforms.k.value.setRGB(lm,lm,lm);D.km.uniforms.k.value.setRGB(.72+.4*kr.r,.66+.4*kr.g,.62+.4*kr.b).multiplyScalar(lm*.95);D.bm.color.setScalar(.22+.62*li);
     if(nd<ND&&Math.abs(x)<8){vu.dx.value[nd]=x;vu.dh.value[nd]=h;vu.dk.value[nd].set(kr.r,kr.g,kr.b).multiplyScalar(3.4*kk);nd++}
     if(hier||!g){stof.position.x=x;stofM.uniforms.k.value.setRGB(kr.r*.6+.4,kr.g*.6+.3,kr.b*.6+.2).multiplyScalar(.13*o)}}
    for(;nd<ND;nd++)vu.dk.value[nd].set(0,0,0);vu.sx.value=g?-plek*M:0;stofM.uniforms.t.value=t;stofM.uniforms.px.value=r.getPixelRatio()*2.4}
   else{fles.dv*=Math.exp(-d*1.6);fles.d+=fles.dv*d;vonkM.uniforms.t.value=t;vonkM.uniforms.draai.value=fles.d;vonkM.uniforms.px.value=r.getPixelRatio()*ho/ (700)*2.0;vonkM.uniforms.n.value=fles.n;vonkM.uniforms.m.value=fles.m;const v=Math.min(1,Math.sqrt(fles.m/700));flesH.material.opacity=.05+.34*v;tafel.material.uniforms.k.value=.12+.9*v;flesG.rotation.y=mz.x*.25;glasM.uniforms.k.value.setRGB(1*v,.55*v,.25*v)}
   /* sleutel in de hand, of op weg naar het slot */
   const zs=kd.zicht?1:0;ks.s+=(zs-ks.s)*e(4);sleutel.visible=ks.s>.01||kv!=null;if(sleutel.visible){const q=kd.zicht?kd:(ks.q||{x:.05,y:-.25,b:.2});ks.q=q;draaiK.x*=Math.exp(-d*1.1);draaiK.y*=Math.exp(-d*1.1);const dz=1.5,vh=2*dz*Math.tan(cam.fov*Math.PI/360),sch=(q.b||.3)*vh*cam.aspect/1.06;const zw=stil?0:Math.sin(t*.9)*.010;vast(sleutel,(q.x||0),(q.y||0)+zw-(1-ks.s)*.3,dz,sch*Math.max(.001,ks.s));sleutel.translateX(.5*sch);sleutel.translateY(.15*sch);sleutel.rotateY(-.24+mz.x*.35+draaiK.x+(stil?0:.10*Math.sin(t*.6)));sleutel.rotateX(.10+mz.y*.2+draaiK.y);hangP.rotation.z=(stil?0:.05*Math.sin(t*1.3))-draaiK.x*.15;hangP.rotation.y=.10*Math.sin(t*.8);
    if(kv!=null){const D=deur(wieV);const h=D.hoek,gat=new T.Vector3(-W2*2+.062,.925,.046),as=new T.Vector3(0,1,0);gat.applyAxisAngle(as,-h).add(new T.Vector3(W2,0,-.08));const Q=new T.Quaternion().setFromAxisAngle(as,Math.PI/2-h);const a=vloei(klem(kv/.85,0,1)),b=vloei(klem((kv-.8)/.25,0,1)),z=vloei(klem((kv-1.05)/.42,0,1));const uitst=new T.Vector3(0,0,1).applyAxisAngle(as,-h);const doelP=gat.clone().addScaledVector(uitst,.24*(1-b)-.012);sleutel.position.lerp(doelP,a);sleutel.quaternion.slerp(Q,a);sleutel.rotateX(z*Math.PI/2);sleutel.scale.setScalar(mix(sleutel.scale.x,.34,a))}}
   /* slot */
   const q=sl.q;sl.s=(sl.s||0)+((q?1:0)-(sl.s||0))*e(4);slot.visible=(q||sl.s>.2)&&!f&&!g;if(slot.visible){const qq=q||sl.qo;sl.qo=qq;sl.open+=((sl.openD||0)-sl.open)*e(sl.openD?5:6);sl.schud*=Math.exp(-d*4);const dz=1.35,vh=2*dz*Math.tan(cam.fov*Math.PI/360),sch=qq.h*vh/1.42;vast(slot,qq.x,qq.y-(1-sl.s)*.35,dz,sch*Math.max(.001,sl.s));slot.translateY(-.24*sch);slot.rotateY(.16+mz.x*.3+Math.sin(sl.schud*26)*sl.schud*.14);slot.rotateX(mz.y*.15-.03);beugel.position.y=.26*sl.open;beugel.rotation.y=-.75*sl.open;
    for(const q of ringen){q.pos+=(q.doel-q.pos)*(stil?1:1-Math.exp(-d*13));if(Math.abs(q.pos-q.doel)<.002)q.pos=q.doel;if(Math.abs(q.pos+(q.leeg?.5e-3:0)-q.getekend)>.0009||q.getekend!==q.getekend)tekenRing(q)}}
   springen=0;r.render(s,cam)}
 };let springen=1;
 W.forEach(w=>{w.k=new T.Color(w.warm)});O.naam('');O.steen('#d98a4e');O.ringen=ringen;O.goudMuur=goudMuur;
 return O}
