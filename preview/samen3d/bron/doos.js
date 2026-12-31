/* De kaartendoos: groen lakwerk met gouden biezen, wijnrood van binnen. Jullie namen worden in het deksel gegraveerd zodra jullie ja zeggen. */
import * as T from 'three';
import {rug} from './kaarten.js';
const {PI,sin,min,max}=Math,klem=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,inuit=t=>{t=klem(t);return t<.5?4*t*t*t:1-(-2*t+2)**3/2},uit=t=>1-(1-klem(t))**3;
const HART='M50 84C18 60 14 40 25 28c9-9 21-5 25 5 4-10 16-14 25-5 11 12 7 32-25 56Z';
const W=3.3,D=2.24,R=.15,WAND=.11,HB=.62,HD=.2,BR=1320,HO=BR*D/W;
const vorm=(w,d,r)=>{const s=new T.Shape(),x=w/2,y=d/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,PI/2,PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,PI,PI*1.5);return s};
const blok=(w,d,r,h,gat,rond=.02)=>{const s=vorm(w-rond*2,d-rond*2,r-rond);if(gat)s.holes.push(new T.Path(vorm(w-gat*2,d-gat*2,max(.03,r-gat*.6)).getPoints(10)));const g=new T.ExtrudeGeometry(s,{depth:h-rond*2,bevelEnabled:true,bevelSize:rond,bevelThickness:rond,bevelSegments:4,curveSegments:14});g.rotateX(-PI/2);g.translate(0,rond,0);return g};
export function maakDoos(doek,{namen=['Noor','Tom'],stil=false}={}){
 let r;try{r=new T.WebGLRenderer({canvas:doek,alpha:true,antialias:true})}catch{return null}
 r.setPixelRatio(min(devicePixelRatio||1,2));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
 const s=new T.Scene,cam=new T.PerspectiveCamera(27,1,.1,60),g=new T.Group;s.add(g);
 /* de kamer die in de lak spiegelt: warme lampen in het donker */
 const kamer=new T.Scene;kamer.background=new T.Color(.012,.022,.017);const lamp=(x,y,z,b,h,k,f)=>{const m=new T.Mesh(new T.PlaneGeometry(b,h),new T.MeshBasicMaterial({color:new T.Color(...k).multiplyScalar(f),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);kamer.add(m)};
 lamp(-3,6,-5.5,4,.7,[1,.78,.46],4.2);lamp(5,4,-1,1.2,5,[1,.72,.42],5);lamp(-6,2.5,3,1,4,[.6,1,.8],1.2);lamp(0,2.2,7,8,2.2,[1,.84,.6],1.25);lamp(2,8,1,1.8,1.8,[1,.9,.7],3);
 const pm=new T.PMREMGenerator(r),env=pm.fromScene(kamer,.03);s.environment=env.texture;pm.dispose();
 const zon=new T.DirectionalLight(0xffe2b4,1.7);zon.position.set(-2.5,6,3.5);s.add(zon);const voor=new T.DirectionalLight(0xffd9a0,1.3);voor.position.set(1.5,1.6,6);s.add(voor);const punt=new T.PointLight(0xffd48a,0,3,1.6);
 const lak=new T.MeshPhysicalMaterial({color:0x0c2f21,roughness:.36,clearcoat:1,clearcoatRoughness:.07}),goud=new T.MeshStandardMaterial({color:0xe2ab5c,metalness:1,roughness:.24}),fluweel=new T.MeshPhysicalMaterial({color:0x4a0d18,roughness:1,sheen:.6,sheenRoughness:.45,sheenColor:new T.Color(.5,.1,.16),envMapIntensity:.4});
 const M=(geo,mat,y=0,ou=g)=>{const m=new T.Mesh(geo,mat);m.position.y=y;ou.add(m);return m};
 M(blok(W,D,R,HB,WAND),lak);M(blok(W-WAND*1.6,D-WAND*1.6,R,.08),fluweel,.05);M(blok(W-WAND*1.9,D-WAND*1.9,R*.8,HB-.12,.035,.008),fluweel,.08);M(blok(W+.025,D+.025,R,.035,WAND*.8,.008),goud,HB-.03);M(blok(W+.02,D+.02,R,.03,WAND*.8,.008),goud,.05);
 const sluit=new T.Group;g.add(sluit);sluit.position.set(0,HB-.02,D/2+.02);const pl=new T.Mesh(new T.CylinderGeometry(.13,.13,.035,40),goud);pl.rotation.x=PI/2;pl.position.y=-.1;sluit.add(pl);const gat=new T.Mesh(new T.CircleGeometry(.032,20),new T.MeshBasicMaterial({color:0x07130d}));gat.position.set(0,-.085,.02);sluit.add(gat);const gat2=new T.Mesh(new T.PlaneGeometry(.026,.085),gat.material);gat2.position.set(0,-.125,.02);sluit.add(gat2);
 const deksel=new T.Group;deksel.position.set(0,HB+.006,-D/2);g.add(deksel);const dk=new T.Group;dk.position.z=D/2;deksel.add(dk);
 M(blok(W,D,R,HD),lak,0,dk);M(blok(W+.02,D+.02,R,.028,.3,.008),goud,.004,dk);const voer=M(blok(W-.34,D-.34,.08,.02,0,.006),fluweel,-.012,dk);
 /* het deksel: kleur, glans en metaal komen uit één tekening */
 const doekje=()=>{const c=document.createElement('canvas');c.width=BR;c.height=HO;return c},ck=doekje(),cm=doekje(),tk=new T.CanvasTexture(ck),tm=new T.CanvasTexture(cm);tk.colorSpace=T.SRGBColorSpace;tk.anisotropy=tm.anisotropy=8;
 const blad=new T.Mesh(new T.PlaneGeometry(W-.06,D-.06),new T.MeshPhysicalMaterial({map:tk,roughnessMap:tm,metalnessMap:tm,roughness:1,metalness:1,clearcoat:1,clearcoatRoughness:.06}));blad.rotation.x=-PI/2;blad.position.y=HD+.0015;dk.add(blad);
 const staat={namen:[0,0],open:0,dicht:1};let pen=[null,null];
 const teken=()=>{const a=ck.getContext('2d'),b=cm.getContext('2d');a.fillStyle='#103d2a';a.fillRect(0,0,BR,HO);const v=a.createRadialGradient(BR/2,HO*.4,60,BR/2,HO/2,BR*.62);v.addColorStop(0,'rgba(30,84,60,.7)');v.addColorStop(1,'rgba(5,24,15,.75)');a.fillStyle=v;a.fillRect(0,0,BR,HO);b.fillStyle='rgb(0,96,0)';b.fillRect(0,0,BR,HO);
  const beide=(f)=>{a.save();a.strokeStyle=a.fillStyle='#ffd596';f(a);a.restore();b.save();b.strokeStyle=b.fillStyle='rgb(0,62,255)';f(b);b.restore()};
  beide(c=>{c.lineJoin=c.lineCap='round';c.lineWidth=7;c.beginPath();c.roundRect(46,46,BR-92,HO-92,40);c.stroke();c.lineWidth=2.5;c.beginPath();c.roundRect(64,64,BR-128,HO-128,28);c.stroke();
   const x=BR/2,y=HO*.385;c.save();c.lineWidth=1.8;c.globalAlpha=.8;for(let i=0;i<30;i++){c.beginPath();c.ellipse(x,y,238,74,i/30*PI,0,PI*2);c.stroke()}c.restore()});
  const x=BR/2,y=HO*.385;for(const[c,k]of[[a,'#0f3a28'],[b,'rgb(0,96,0)']]){c.fillStyle=k;c.beginPath();c.arc(x,y,100,0,PI*2);c.fill()}
  beide(c=>{c.lineWidth=5;c.beginPath();c.arc(x,y,100,0,PI*2);c.stroke();c.translate(x-72,y-74);c.scale(1.44,1.44);c.lineWidth=4.2;c.stroke(new Path2D(HART));c.beginPath();c.arc(50,44,6.5,0,PI*2);c.fill();c.beginPath();c.moveTo(47.5,47);c.lineTo(44,62);c.lineTo(56,62);c.lineTo(52.5,47);c.fill()});
  /* de namen; een open plek is een dunne lijn die nog op een naam wacht */
  const ny=HO*.845,mid=[BR*.285,BR*.715];pen=[null,null];
  namen.forEach((n,i)=>{const p=staat.namen[i];let gr=150;const F=q=>`italic 500 ${q}px "Playfair Display",Georgia,serif`;a.font=F(gr);const br0=a.measureText(n).width;if(br0>450)gr*=450/br0;a.font=F(gr);const br=a.measureText(n).width,l=mid[i]-br/2;
   if(p<1){a.save();a.globalAlpha=.55*(1-p);a.strokeStyle='#e9b869';a.lineWidth=3;a.beginPath();a.moveTo(mid[i]-150,ny+14);a.lineTo(mid[i]+150,ny+14);a.stroke();a.restore()}
   if(p>0){beide(c=>{c.beginPath();c.rect(l-30,ny-170,(br+60)*p,260);c.clip();c.font=F(gr);c.fillText(n,l,ny)});if(p<1)pen[i]=[(l-30+(br+60)*p)/BR-.5,ny/HO-.5-.04]}});
  const s2=min(...staat.namen);if(s2>0)beide(c=>{c.globalAlpha=s2;c.font='italic 500 84px "Playfair Display",Georgia,serif';c.textAlign='center';c.fillText('&',BR/2,ny-4)});
  tk.needsUpdate=tm.needsUpdate=true};
 const vonk=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.2,'#ffe6ae');q.addColorStop(1,'rgba(255,170,60,0)');x.fillStyle=q;x.fillRect(0,0,64,64);const m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthTest:false,transparent:true}));m.scale.setScalar(.6);m.visible=false;dk.add(m);dk.add(punt);return m})();
 const stof=(b,h,hart)=>{const c=document.createElement('canvas');c.width=660;c.height=Math.round(660*h/b);const x=c.getContext('2d'),q=c.height;x.fillStyle='#6b1523';x.fillRect(0,0,660,q);x.lineWidth=2;for(const f of[1,-1])for(let i=-12;i<26;i++){for(const[d,k]of[[0,'rgba(20,0,5,.55)'],[2.5,'rgba(255,150,150,.13)']]){x.strokeStyle=k;x.beginPath();x.moveTo(i*52+d,0);x.lineTo(i*52+d+f*q,q);x.stroke()}}
  for(const[a,k]of[[0,1],[1,0]]){const g1=x.createLinearGradient(0,0,k*660,a*q);g1.addColorStop(0,'rgba(10,0,3,.75)');g1.addColorStop(.2,'rgba(10,0,3,0)');g1.addColorStop(.8,'rgba(10,0,3,0)');g1.addColorStop(1,'rgba(10,0,3,.75)');x.fillStyle=g1;x.fillRect(0,0,660,q)}
  if(hart){x.fillStyle='#55101c';x.beginPath();x.arc(330,q/2,84,0,PI*2);x.fill();x.strokeStyle=x.fillStyle='#e9b869';x.lineWidth=4;x.stroke();x.translate(330-58,q/2-60);x.scale(1.16,1.16);x.lineWidth=4;x.lineJoin='round';x.stroke(new Path2D(HART));x.beginPath();x.arc(50,44,6.5,0,PI*2);x.fill();x.fillRect(46.5,46,7,16)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.Mesh(new T.PlaneGeometry(b,h),new T.MeshStandardMaterial({map:t,roughness:.95,envMapIntensity:.45}))};
 {const a=stof(W-.36,D-.36,true);a.rotation.x=PI/2;a.position.y=-.0145;dk.add(a);const b=stof(W-WAND*2.4,D-WAND*2.4);b.rotation.x=-PI/2;b.position.y=.135;g.add(b)}
 /* schaduw op tafel */
 const sch=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,.045)';for(let i=0;i<34;i++){const q=20+i*1.15;x.beginPath();x.roundRect(q,q,256-2*q,256-2*q,40);x.fill()}const m=new T.Mesh(new T.PlaneGeometry(W*1.75,D*1.75),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.62,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(.05,-.01,.08);g.add(m);return m})();
 /* de kaarten: wijnrood, met hetzelfde goud als in het spel */
 const kr=rug(520,330,1.6).image,kc=document.createElement('canvas');kc.width=kr.width;kc.height=kr.height;{const x=kc.getContext('2d');x.drawImage(kr,0,0);const d=x.getImageData(0,0,kc.width,kc.height),q=d.data;for(let i=0;i<q.length;i+=4){const m=q[i]/255;q[i]=mix(104,238,m);q[i+1]=mix(20,192,m);q[i+2]=mix(33,122,m)}x.putImageData(d,0,0)}
 const kt=new T.CanvasTexture(kc);kt.colorSpace=T.SRGBColorSpace;kt.anisotropy=8;const KW=W-.62,KD=KW*330/520,kg=blok(KW,KD,.12,.036,0,.01),rand=new T.MeshStandardMaterial({color:0xd9a55c,metalness:.9,roughness:.35}),kv=new T.PlaneGeometry(KW-.03,KD-.03);
 const kaart=()=>{const o=new T.Group;o.add(new T.Mesh(kg,rand));const m=new T.Mesh(kv,new T.MeshPhysicalMaterial({map:kt,roughness:.42,clearcoat:.6,clearcoatRoughness:.2}));m.rotation.x=-PI/2;m.position.y=.0375;o.add(m);g.add(o);return o};let krt=[];
 const rust=i=>[sin(i*5.1)*.035,.14+i*.042,sin(i*3.3)*.03,sin(i*7.7)*.045];
 const leg=(k,i,p)=>{/* p: 0 = hoog boven de doos, 1 = erin */const[x,y,z,a]=rust(i),e=uit(p),h=(1-e);k.position.set(x+h*(i%2?1.1:-1.1),y+h*4.6+sin(e*PI)*.25,z+h*1.6);k.rotation.set(h*1.5,a+h*(i%2?-1.7:1.7),h*(i%2?.9:-.9));k.visible=p>0};
 const maat=()=>{const b=doek.clientWidth,h=doek.clientHeight;if(!b||!h)return;r.setSize(b,h,false);cam.aspect=b/h;cam.setViewOffset(b,h,0,-h*.15,b,h);cam.updateProjectionMatrix()};
 let raf=0,t=0,v=0,weg=false,anim=[],flits=0;
 const beeld=()=>{const o=inuit(staat.open),smal=cam.aspect<1.38?1.38/cam.aspect:1;deksel.rotation.x=-o*1.92;const af=mix(8.1,10.2,o)*smal;cam.position.set(0,af*mix(.74,.62,o),af*mix(.67,.78,o));cam.lookAt(0,mix(.2,.62,o),mix(.05,-.18,o));g.rotation.y=-.13+(stil?0:sin(t*.55)*.055);g.position.y=stil?0:sin(t*.9)*.012;
  const i=pen[0]?0:pen[1]?1:-1;vonk.visible=i>=0;punt.intensity=i>=0?1.1:flits*2.4;if(i>=0){vonk.position.set(pen[i][0]*(W-.06),HD+.05,pen[i][1]*(D-.06)+.02);vonk.scale.setScalar(.34+Math.random()*.16);punt.position.copy(vonk.position).setY(HD+.4)}else punt.position.set(0,HD+.5,.2);r.render(s,cam)};
 const lus=q=>{if(weg)return;const d=min(.05,(q-v)/1000||0);v=q;t+=d;flits*=.94;for(const a of[...anim]){a.t+=d;a.f(klem(a.t/a.d));if(a.t>=a.d){anim.splice(anim.indexOf(a),1);a.k()}}beeld();if(!stil||anim.length)raf=requestAnimationFrame(lus);else raf=0};
 const speel=(d,f)=>new Promise(k=>{if(stil){f(1);beeld();return k()}anim.push({d,f,t:0,k});if(!raf)raf=requestAnimationFrame(lus)});
 maat();teken();raf=requestAnimationFrame(lus);
 return{maat(){maat();beeld()},
  /* meteen neerzetten, zonder beweging */
  zet({n=0,d=0,kaarten=0,open=0}){anim.length=0;staat.namen=[n,d];staat.open=open;krt.forEach(k=>g.remove(k));krt=Array.from({length:min(9,kaarten)},(_,i)=>{const k=kaart();leg(k,i,1);return k});teken();beeld()},
  graveer(i,terug){const van=staat.namen[i],naar=terug?0:1;return speel(terug?.6:1.5,p=>{staat.namen[i]=mix(van,naar,terug?p:p*p*(3-2*p));teken();if(p===1&&!terug)flits=1})},
  open(){const van=staat.open;return speel(1.15,p=>{staat.open=mix(van,1,p)})},
  dicht(){const van=staat.open;return speel(.95,p=>{staat.open=mix(van,0,p);if(p===1)flits=1})},
  erin(n){const nu=krt.length;for(let i=0;i<n;i++)krt.push(kaart());return speel(.85+(n-1)*.3,p=>{const q=p*(.85+(n-1)*.3);for(let i=0;i<n;i++)leg(krt[nu+i],nu+i,klem((q-i*.3)/.85))})},
  eruit(){const n=krt.length;return speel(.7+n*.13,p=>{const q=p*(.7+n*.13);krt.forEach((k,i)=>leg(k,i,1-klem((q-(n-1-i)*.13)/.7)**2))}).then(()=>{krt.forEach(k=>g.remove(k));krt=[]})},
  weg(){weg=true;cancelAnimationFrame(raf);env.dispose();r.dispose();r.forceContextLoss()}}}
