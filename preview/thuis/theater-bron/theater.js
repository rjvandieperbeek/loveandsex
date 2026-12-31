/* Hoe werkt het? Een klein theater met acht loges. three.js 0.188; licht vooraf berekend in Blender. */
import * as T from 'three';
import BIN from './zaal.bin';
import SCHAAL from './schaal.json';
import {url,avonden} from './beelden.js';
import {maakLamp,SPOT,SPOTGLSL} from './lamp.js';
const R=4,TAU=Math.PI*2,ACHTSTE=TAU/8,klem=(x,a,b)=>Math.min(b,Math.max(a,x));
export function maakTheater(doek,W,smalF){
 const r=new T.WebGLRenderer({canvas:doek,antialias:true,powerPreference:'high-performance'});r.toneMapping=T.AgXToneMapping;r.toneMappingExposure=.92;
 const s=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.05,40),zaal=new T.Group();s.add(zaal);s.background=new T.Color(0x0a0204);
 /* elk beeld gaat na het laden meteen naar de videokaart, zodat draaien niet hapert */
 const lader=new T.LoadingManager(),L=new T.TextureLoader(lader),geladen=new Promise(k=>{lader.onLoad=k;setTimeout(k,9000)}),tex=(u,srgb=true)=>{const t=L.load(u,x=>r.initTexture(x));t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;return t};
 const warm=tex(url('warm')),gloed=tex(url('gloed')),marmer=tex(url('marmer')),vw=tex(url('vloer_warm')),vg=tex(url('vloer_gloed')),om=tex(url('omgeving_zacht'));om.generateMipmaps=false;om.minFilter=T.LinearFilter;om.wrapS=T.RepeatWrapping;
 for(const t of[warm,gloed])t.flipY=false;
 /* spiegeling in het goud; opnieuw maken als de telefoon het beeld heeft weggegooid */
 const lamp=maakLamp(s);let omg=null;const glans=()=>{if(!omg)return;goudM.envMap=new T.PMREMGenerator(r).fromEquirectangular(omg).texture;goudM.needsUpdate=true;for(const m of[lamp.messing,lamp.zwart]){m.envMap=goudM.envMap;m.needsUpdate=true}};L.load(url('omgeving'),t=>{t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;omg=t;glans()});doek.addEventListener('webglcontextrestored',glans);
 /* vormen uit zaal.bin */
 const buf=BIN.buffer.slice(BIN.byteOffset,BIN.byteOffset+BIN.byteLength),n=new DataView(buf).getUint32(0,true),K=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),b0=4+n;
 const vorm=k=>{const q=K[k],g=new T.BufferGeometry();g.setAttribute('position',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int16Array(buf,b0+q.p,q.n*4),4),3,0,true));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(buf,b0+q.o,q.n*4),4),3,0,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(buf,b0+q.t,q.n*2),2,true));g.setIndex(new T.BufferAttribute(new Uint16Array(buf,b0+q.x,q.i),1));return g};
 const U={...SPOT,licht:{value:0},warm:{value:warm},gloed:{value:gloed},om:{value:om},sw:{value:SCHAAL.warm},sg:{value:SCHAAL.gloed}};
 /* 16 traveeën: acht rondom, twee rangen */
 const tint=new T.InstancedBufferAttribute(new Float32Array(48),3);tint.setUsage(T.DynamicDrawUsage);
 const VK=`attribute vec3 tint;varying vec3 vT;varying vec2 vU;varying vec3 vN,vP;varying float vH;void main(){vU=uv;vT=tint;vec4 l=vec4(position*8.,1.);vH=instanceMatrix[3].y;vec4 w=modelMatrix*instanceMatrix*l;vP=w.xyz;vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
 const muurM=new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:VK,fragmentShader:SPOTGLSL+`uniform sampler2D warm,gloed,om;uniform float licht,sw,sg;varying vec3 vT;varying vec2 vU;varying vec3 vN,vP;varying float vH;
void main(){vec3 a=texture2D(warm,vU).rgb*sw,g=min(texture2D(gloed,vU).rgb*sg,vec3(.42));vec3 n=normalize(vN),v=normalize(vP-cameraPosition);float f=.035+.5*pow(1.-abs(dot(n,v)),4.);vec3 q=reflect(v,n);vec2 e=vec2(atan(q.z,q.x)/6.28318+.5,asin(clamp(q.y,-1.,1.))/3.14159+.5);
vec3 c=a*licht*1.9*(vH>1.?.5:1.)+g*vT+a*vec3(1.,.86,.62)*spot(vP)*5.2*(.35+.65*abs(dot(n,normalize(LO-vP))))+textureLod(om,e,0.).rgb*f*licht*.8;float gr=dot(c,vec3(.3,.55,.15));c=max(vec3(0.),mix(vec3(gr),c,1.22));c=pow(c*1.5,vec3(1.16));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
 const goudM=new T.MeshStandardMaterial({color:0xf3ae4a,metalness:1,roughness:.19,side:T.DoubleSide,envMapIntensity:0});
 goudM.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position*8.;')};
 const bolM=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,toneMapped:false});bolM.onBeforeCompile=goudM.onBeforeCompile;
 const M=new T.Matrix4,plaats=(i,h)=>M.makeRotationY(-i*ACHTSTE).setPosition(0,h*3.62,0);
 const gv=vorm('travee');gv.setAttribute('tint',tint);
 const delen=[[gv,muurM],[vorm('messing'),goudM],[vorm('bollen'),bolM]].map(([g,m])=>{const k=new T.InstancedMesh(g,m,16);for(let i=0;i<16;i++)k.setMatrixAt(i,plaats(i%8,i>>3));k.frustumCulled=false;zaal.add(k);return k});
 /* gordijnen: plooien in de shader */
 const gg=new T.PlaneGeometry(1,1,150,26);gg.translate(.5,.5,0);const open=new T.InstancedBufferAttribute(new Float32Array(32),1),kleur=new T.InstancedBufferAttribute(new Float32Array(96),3);open.setUsage(T.DynamicDrawUsage);kleur.setUsage(T.DynamicDrawUsage);gg.setAttribute('open',open);gg.setAttribute('kleur',kleur);
 const GU={...SPOT,licht:U.licht,tijd:{value:0}};
 const gordM=new T.ShaderMaterial({side:T.DoubleSide,uniforms:GU,vertexShader:`attribute float open;attribute vec3 kleur;uniform float tijd;varying vec3 vK,vN,vP;varying float vV,vD,vH;varying vec2 vU;
vec3 punt(vec2 u){float o=open,v=u.y;float bind=exp(-pow((v-.3)/.17,2.));float w=mix(1.0,mix(.30,.15,bind)+.1*smoothstep(.45,1.,v),o);float x=-1.+u.x*w;float n=11.;float a=mix(.045,.055,o)*(1.-.45*bind*o);float f=u.x*n+.35*sin(u.x*17.+1.)+.12*sin(v*3.+u.x*9.);float z=a*sin(f*6.28318)+.02*sin(f*2.2+tijd*.5+v*2.);x+=.012*cos(f*6.28318)*(1.-o);x-=o*.05*bind;return vec3(x,.98+v*2.02,z);}
void main(){vec2 u=uv;vec3 p=punt(u),dx=punt(u+vec2(.002,0.))-p,dy=punt(u+vec2(0.,.01))-p;vec3 n=normalize(cross(dx,dy));vD=p.z;vV=u.y;vU=u;vK=kleur;vH=instanceMatrix[3].y;mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(m)*n);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:SPOTGLSL+`uniform float licht;varying vec3 vK,vN,vP;varying float vV,vD,vH;varying vec2 vU;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(0.,3.2,0.)-vP);float d=max(0.,dot(n,l)),r=pow(1.-max(0.,dot(n,v)),2.2),ao=smoothstep(-.06,.05,vD)*.75+.25;float sat=pow(max(0.,dot(reflect(-l,n),v)),9.);
vec3 b=vec3(.30,.008,.026);vec3 c=(b*(.16+.95*d)+vec3(.55,.05,.08)*r*.35+vec3(.6,.12,.1)*sat*.28)*ao*licht*(vH>1.?.45:1.)*(.75+.25*vV);c+=vK*(.03+.16*r)*ao;{float z=spot(vP);vec3 ls=normalize(LO-vP);c+=(b*vec3(1.,.55,.6)*1.5*max(0.,dot(n,ls))+vec3(.5,.07,.05)*pow(max(0.,dot(reflect(-ls,n),v)),10.)*.35)*vec3(1.,.86,.7)*z*ao*1.15;}float gr=dot(c,vec3(.3,.55,.15));c=max(vec3(0.),mix(vec3(gr),c,1.22));c=pow(c*1.5,vec3(1.16));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
 const gord=new T.InstancedMesh(gg,gordM,32);gord.frustumCulled=false;for(let i=0;i<32;i++){const t=i>>1;plaats(t%8,t>>3);M.multiply(new T.Matrix4().makeTranslation(0,0,-R-.42)).multiply(new T.Matrix4().makeScale(i%2?-1:1,1,1));gord.setMatrixAt(i,M)}zaal.add(gord);
 /* vloer: marmer, met spiegeling eronder */
 const vloerU={...SPOT,marmer:{value:marmer},vw:{value:vw},vg:{value:vg},licht:U.licht,sw:{value:SCHAAL.vloer_warm},sg:{value:SCHAAL.vloer_gloed},k:{value:W.map(()=>new T.Vector3)}};
 const vloer=new T.Mesh(new T.PlaneGeometry(10,10).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,uniforms:vloerU,vertexShader:`varying vec2 vU;varying vec3 vP;varying vec3 vL;void main(){vU=uv;vL=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:SPOTGLSL+`uniform sampler2D marmer,vw,vg;uniform float licht,sw,sg;uniform vec3 k[8];varying vec2 vU;varying vec3 vP,vL;void main(){vec3 l=texture2D(vw,vU).rgb*sw*licht*2.1;for(int i=0;i<8;i++){if(k[i].x+k[i].y+k[i].z<.004)continue;float a=float(i)*.785398;vec2 p=vL.xz;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;l+=texture2D(vg,vec2(p.x,-p.y)/10.+.5).rgb*sg*k[i]*1.3;}
vec3 v=normalize(cameraPosition-vP);float f=pow(1.-v.y,3.);vec3 c=texture2D(marmer,vU).rgb*l*.8;float gr=dot(c,vec3(.3,.55,.15));c=max(vec3(0.),mix(vec3(gr),c,1.22));c=pow(c*1.5,vec3(1.16));gl_FragColor=vec4(c,1.-(.12+.6*f));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));vloer.renderOrder=5;zaal.add(vloer);
 const spiegel=new T.Group();spiegel.scale.y=-1;zaal.add(spiegel);
 for(const d of delen){const k=new T.InstancedMesh(d.geometry,d.material,8);k.instanceMatrix=d.instanceMatrix;k.frustumCulled=false;spiegel.add(k)}{const k=new T.InstancedMesh(gg,gordM,16);k.instanceMatrix=gord.instanceMatrix;k.frustumCulled=false;spiegel.add(k)}
 /* de loges */
 const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,214,150,.9)');q.addColorStop(.18,'rgba(255,180,100,.32)');q.addColorStop(1,'rgba(255,150,70,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
 const haloM=new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false,opacity:0,toneMapped:false});
 const bord=()=>{const c=document.createElement('canvas');c.width=1024;c.height=300;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{c,t}};
 const schrijf=(o,a,b)=>{const g=o.c.getContext('2d');g.clearRect(0,0,1024,300);const h=(x,y,w,q,k)=>{g.beginPath();g.moveTo(x+k,y);g.arcTo(x+w,y,x+w,y+q,k);g.arcTo(x+w,y+q,x,y+q,k);g.arcTo(x,y+q,x,y,k);g.arcTo(x,y,x+w,y,k);g.closePath()};
  let q=g.createLinearGradient(0,0,1024,300);[[0,'#7e4f1e'],[.16,'#e9bd74'],[.33,'#b07a35'],[.52,'#f6d696'],[.7,'#b98241'],[.86,'#e7bb72'],[1,'#80501f']].forEach(x=>q.addColorStop(...x));h(8,8,1008,284,44);g.fillStyle=q;g.fill();g.globalAlpha=.10;for(let i=0;i<300;i+=2){g.fillStyle=i%4?'#fff':'#3b1c05';g.fillRect(8,i,1008,1)}g.globalAlpha=1;h(30,30,964,240,30);g.lineWidth=5;g.strokeStyle='#5b3410';g.stroke();h(33,33,964,240,30);g.lineWidth=2;g.strokeStyle='#ffe9b8';g.stroke();
  g.textAlign='center';g.textBaseline='middle';const tekst=(t,y,p)=>{let m=p;const f=()=>g.font=`500 ${m}px "Playfair Display",Georgia,serif`;f();while(g.measureText(t).width>850&&m>30){m-=4;f()}g.fillStyle='#ffecc2';g.fillText(t,514,y+3);g.fillStyle='#3a1804';g.fillText(t,512,y)};
  if(b){tekst(a,84,84);tekst(b,196,126)}else tekst(a,154,150);o.t.needsUpdate=true};
 const vang=(m,k)=>{m.onBeforeCompile=q=>{Object.assign(q.uniforms,SPOT);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;'+SPOTGLSL).replace('#include <map_fragment>','vec4 tk=texture2D(map,vMapUv);diffuseColor.rgb*=tk.rgb;diffuseColor.a*=tk.a;diffuseColor.rgb+=tk.rgb*vec3(1.,.93,.8)*spot(vWp)*'+k+';')};return m};
 const loges=W.map((w,i)=>{const g=new T.Group();g.rotation.y=-i*ACHTSTE;zaal.add(g);const k=new T.Color(w.kleur);
  const v=(t,b,h,x,y,z,tr=true)=>{const m=new T.Mesh(new T.PlaneGeometry(b,h),new T.MeshBasicMaterial({map:t,transparent:tr,color:0,toneMapped:false}));m.position.set(x,y,z);g.add(m);return m};
  const kamer=v(tex(url('ruimte-'+w.id)),4.2,2.8,0,2.0,-R-1.9,false),mens=v(tex(url('mens-'+w.id)),1.36,1.36*4/3,(.5-w.cx)*1.36,.86+1.36*2/3,-R-.72),foto=v(null,1.98,2.64,0,1.72,-R-.62,false);foto.visible=false;vang(kamer.material,'.10');vang(mens.material,'.2');vang(foto.material,'.12');mens.renderOrder=2;
  const o=bord();schrijf(o,w.naam);const pl=v(o.t,.78,.78*300/1024,0,.53,-(R-.17-.115)+.02);pl.material.toneMapped=false;vang(pl.material,'.22');
  for(const h of[0,1]){const z=new T.Sprite(haloM);z.position.set(1.42,2.06+h*3.62,-3.5);z.scale.setScalar(2);g.add(z)}
  return{g,k,kamer,mens,foto,o,pl,open:0,doel:0,licht:0}});
 const alle=Object.keys(avonden).length;
 /* camera: b,h = wat er minstens in beeld moet, y = hoogte, m = mikpunt */
 const ST={0:{b:3.1,h:3.5,y:1.95,m:1.95,z:-R},1:{b:2.45,h:4.1,y:1.95,m:1.62,z:-R},2:{b:1.3,h:1.72,y:1.95,m:1.96,z:-R-.7},3:{b:1.5,h:2.4,y:1.6,m:1.3,z:-R},4:{b:2.15,h:2.35,y:1.95,m:1.93,z:-R}};
 const OP=new T.Vector3(0,1,0),LS={0:{w:.98},1:{w:.98},2:{w:.8},3:{w:.5},4:{w:1.45}};
 const nu={b:4,h:4,y:2,m:2,z:-R,hoek:0,vrij:.6};let doelHoek=0,br=1,ho=1,smal=true,zaalLicht=0;
 const maat=vrij=>{br=doek.clientWidth||1;ho=doek.clientHeight||1;smal=smalF();r.setPixelRatio(Math.min(devicePixelRatio||1,smal?2:1.75,fijn));r.setSize(br,ho,false);cam.aspect=br/ho;cam.fov=smal?46:38;M0.vrij=vrij};
 const M0={vrij:1};let fijn=9,traag=16,tel=0;
 /* haalt het toestel het niet, dan iets minder fijn tekenen */
 const tempo=ms=>{if(ms>400)return;traag=traag*.95+ms*.05;if(++tel>50&&traag>27&&r.getPixelRatio()>1){fijn=Math.max(1,r.getPixelRatio()-.35);tel=0;traag=16;maat(M0.vrij)}};
 const mk=new T.Vector3,hk=new T.Vector3;return{lamp,lampbeeld(d,t,st,wie,aan,stil){const l=loges[wie],h=l.g.rotation.y+(stil?doelHoek:nu.hoek),y=st===3?.62:st===4?1.7:1.72,z=st===3?R-.1:R+.5;mk.set(0,y,-z).applyAxisAngle(OP,h);if(mk.z>-1.2)mk.set(Math.sign(mk.x||1)*3.4,1.6,-2.4);lamp.doel.copy(mk);const dk=Math.max(1.15,(cam.position.z+R)*.52),ty=Math.tan(cam.fov*Math.PI/360),nx=smal?.66:.8,px=smal?70:Math.min(150,ho*.17);hk.set(nx,1-2*px/ho,.5).unproject(cam).sub(cam.position);hk.multiplyScalar(dk/-hk.z*1).add(cam.position);const sch=(smal?96:Math.min(170,ho*.2))/ho*2*ty*dk/.56;const S=LS[st];lamp.pixel(r.getPixelRatio());lamp.beeld(d,t,{breed:S.w,aan,stil,zaal:zaalLicht,plek:hk,sch,st})},loges,geladen,tempo,maat,schrijf,nu,draai:h=>doelHoek=h,hoek:()=>nu.hoek,
  foto(i,u){const f=loges[i].foto;if(f.userData.u===u)return;f.userData.u=u;const t=tex(u);f.material.map=t;f.material.needsUpdate=true},
  /* laatste stand per beeld */
  beeld(d,t,st,wie,{muis=0,aan=1,stil=false}={}){const e=k=>stil?1:1-Math.exp(-d*k),z=ST[st];const LB=[d,t,st,wie,aan,stil];for(const q of['b','h','y','m','z'])nu[q]+=(z[q]+(q==='m'&&st===3&&smal?.13:0)-nu[q])*e(2.6);nu.hoek+=(doelHoek-nu.hoek)*e(4.2);
   zaalLicht+=((aan?(st===4?.36:st===2?.5:.56):.12)-zaalLicht)*e(2);const fl=1+(stil?0:.012*Math.sin(t*7)*Math.sin(t*3.1));U.licht.value=zaalLicht*fl;goudM.envMapIntensity=zaalLicht*2.1;bolM.color.setRGB(1,.86,.62).multiplyScalar(.25+.95*zaalLicht);haloM.opacity=.8*zaalLicht;GU.tijd.value=t;
   zaal.rotation.y=nu.hoek;
   /* het vrije stuk van het scherm: rechts (computer) of boven de tekst (telefoon) */
   const vh=(nu.vrij+=(M0.vrij-nu.vrij)*e(3),smal?nu.vrij:1),vw_=smal?1:.62,ty=Math.tan(cam.fov*Math.PI/360),dist=Math.min(7.1,Math.max(nu.h/(2*ty*vh),nu.b/(2*ty*cam.aspect*vw_)));
   cam.setViewOffset(br,ho,smal?0:-br*.17,smal?ho*(1-vh)/2-16:0,br,ho);
   cam.position.set(muis*.35*(dist/5),nu.y,nu.z+dist);cam.lookAt(0,nu.m,nu.z);cam.updateMatrixWorld();cam.updateProjectionMatrix();this.lampbeeld(...LB);
   loges.forEach((l,i)=>{l.open+=(l.doel-l.open)*e(l.doel>l.open?2.1:3.4);const h=Math.min(1,l.open*1.25),v=st===1||i===wie?1:.4;l.licht+=(h*(i===wie?1:st===1?.62:.3)*(aan?1:0)-l.licht)*e(4);const q=l.licht;
    const n=i*3;tint.array[n]=l.k.r*q*.5;tint.array[n+1]=l.k.g*q*.5;tint.array[n+2]=l.k.b*q*.5;vloerU.k.value[i].set(l.k.r*q,l.k.g*q,l.k.b*q);
    for(const s of[0,1]){open.array[i*2+s]=l.open;kleur.array[(i*2+s)*3]=l.k.r*q;kleur.array[(i*2+s)*3+1]=l.k.g*q;kleur.array[(i*2+s)*3+2]=l.k.b*q}
    const m=.15+.85*q;l.mens.material.color.setScalar(m);l.kamer.material.color.setRGB(m*(.75+.35*l.k.r),m*(.75+.35*l.k.g),m*(.75+.35*l.k.b));l.foto.material.color.setScalar(.2+.8*Math.min(1,l.open*1.3));l.pl.material.color.setScalar(.35+.7*zaalLicht);
    l.g.visible=Math.cos(l.g.rotation.y+nu.hoek)>.1;});
   tint.needsUpdate=open.needsUpdate=kleur.needsUpdate=true;cam.updateMatrixWorld();r.render(s,cam)},
  raakt(x,y){const v=new T.Vector2(x/br*2-1,1-y/ho*2),c=new T.Raycaster;c.setFromCamera(v,cam);let b=null,m=9;loges.forEach((l,i)=>{if(!l.g.visible)return;const p=new T.Vector3(0,1.7,-R).applyAxisAngle(new T.Vector3(0,1,0),l.g.rotation.y+nu.hoek),q=c.ray.distanceToPoint(p);if(q<1.25&&q<m){m=q;b=i}});return b}
 }}
