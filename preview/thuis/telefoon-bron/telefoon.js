/* De draaiende telefoon in 3D. Bouwen: zie README, "Homebanner". */
import{T,$,klem,meng,glad,stil,WIE,laad,doekTex,fotoTex,studio,ruis,gesprek,V}from'./gedeeld.js';
import{toCreasedNormals}from'three/addons/utils/BufferGeometryUtils.js';
import icoon from './slot.svg';
const TAU=Math.PI*2,PW=2.35,PH=4.94,PR=.34,D=16;
const vorm=(w,h,r)=>{const s=new T.Shape(),a=w/2,q=h/2;s.moveTo(-a+r,-q);s.lineTo(a-r,-q);s.absarc(a-r,-q+r,r,-Math.PI/2,0);s.lineTo(a,q-r);s.absarc(a-r,q-r,r,0,Math.PI/2);s.lineTo(-a+r,q);s.absarc(-a+r,q-r,r,Math.PI/2,Math.PI);s.lineTo(-a,-q+r);s.absarc(-a+r,-q+r,r,Math.PI,Math.PI*1.5);return s};
const SDF='float rh(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}';
export const telefoon=async r=>{
 const s=new T.Scene(),c=new T.PerspectiveCamera(26,1,.1,60);c.position.z=D;
 s.environment=studio(r,[['#ffffff',9,-5,3,4,1.2,9],['#ffe2c8',7,6,1,3,.7,9],['#ffffff',5,0,8,1,9,1.6],['#ffb9a0',2.5,0,-7,3,8,2],['#ffffff',6,-3,1,-7,1,8],['#ffffff',4,5,0,-6,2,8]]);
 const beelden=[],[eerste,ic]=await Promise.all([laad(WIE[0].src),laad(icoon)]);beelden[0]=eerste;const K=WIE.map(w=>w.k.map(k=>new T.Color(k)));
 /* achtergrond: warme kleurwolken; bij een draai loopt de nieuwe kleur als een golf naar buiten */
 const bu={A0:{value:K[0][0].clone()},A1:{value:K[0][1].clone()},A2:{value:K[0][2].clone()},B0:{value:K[1][0].clone()},B1:{value:K[1][1].clone()},B2:{value:K[1][2].clone()},t:{value:0},p:{value:0},v:{value:0},c:{value:new T.Vector2()},as:{value:1},on:{value:0}};
 const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:bu,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:ruis+`
 varying vec2 q;uniform vec3 A0,A1,A2,B0,B1,B2;uniform float t,p,v,as,on;uniform vec2 c;
 vec3 veld(vec3 a,vec3 b,vec3 d,vec2 x,float l){float g=exp(-dot(x*vec2(1.05,.72),x*vec2(1.05,.72))*1.15);float n=fb(x*1.25+vec2(t*.05,-t*.04)+l);vec3 k=mix(d,b,smoothstep(.02,.62,g+n*.42-.1));return mix(k,a,smoothstep(.42,1.12,g*.86+n*.42-.03)*.9);}
 void main(){vec2 x=vec2(q.x*as,q.y)-vec2(c.x*as,c.y);x/=max(1.,as*.72);float l=length(x),an=v*.055*exp(-l*.7);mat2 m=mat2(cos(an),-sin(an),sin(an),cos(an));vec2 y=m*x;
 float st=fb(y/(l+.02)*2.4+vec2(l*.9-t*.3,l));vec3 a=veld(A0,A1,A2,y,0.),b=veld(B0,B1,B2,y,4.);
 float R=p*3.2,e=l+(fb(y*2.4+t*.2)-.5)*.55;float w=1.-smoothstep(R-.34,R+.04,e);w*=step(.001,p);vec3 k=mix(a,b,w);
 k+=mix(B0,vec3(1.),.35)*exp(-pow((e-R+.1)*5.5,2.))*.42*smoothstep(0.,.12,p)*(1.-smoothstep(.7,1.,p));
 k+=k*(st-.42)*min(abs(v)*.09,.9);
 k=mix(k,k*vec3(.45),on*smoothstep(.2,1.6,l));
 k=mix(k,mix(A2,B2,step(.5,p))*.9,smoothstep(-.05,-1.05,q.y)*.72*step(as,1.));
 gl_FragColor=vec4(pow(max(k,0.),vec3(1./2.2)),1.);}`}));
 bg.frustumCulled=false;const sb=new T.Scene();sb.add(bg);const klein=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false});const plak=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{f:{value:klein.texture},t:bu.t},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:ruis+'varying vec2 q;uniform sampler2D f;uniform float t;void main(){gl_FragColor=vec4(texture2D(f,q).rgb+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.008,1.);}'}));plak.frustumCulled=false;plak.renderOrder=-10;s.add(plak);
 const G=new T.Group();s.add(G);
 /* schaduw achter het toestel */
 const su={b:{value:new T.Vector2(PW/2,PH/2)},a:{value:.5}};const sch=new T.Mesh(new T.PlaneGeometry(7,10),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:su,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SDF+'varying vec2 q;uniform vec2 b;uniform float a;void main(){float d=rh(q,b,.4);gl_FragColor=vec4(.05,0.,.03,a*pow(1.-smoothstep(-.7,1.1,d),1.6));}'}));sch.renderOrder=-5;s.add(sch);
 /* het toestel */
 const metaal=new T.MeshPhysicalMaterial({color:0xffd9bd,metalness:1,roughness:.16,envMapIntensity:1.25});
 const lijf=toCreasedNormals(new T.ExtrudeGeometry(vorm(PW+.07,PH+.07,PR+.04),{depth:.15,bevelEnabled:true,bevelThickness:.055,bevelSize:.05,bevelSegments:12,curveSegments:40}),.6);lijf.translate(0,0,-.075);
 const M=(g,m,x=0,y=0,z=0,o=0)=>{const e=new T.Mesh(g,m);e.position.set(x,y,z);e.renderOrder=o;G.add(e);return e};M(lijf,metaal);
 const knopG=(h)=>{const g=new T.ExtrudeGeometry(vorm(.05,h,.024),{depth:.055,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:3});g.translate(0,0,-.027);return toCreasedNormals(g,.6)};
 M(knopG(.62),metaal,PW/2+.105,.75,0);M(knopG(.42),metaal,-PW/2-.105,1.05,0);M(knopG(.42),metaal,-PW/2-.105,.5,0);
 const zwart=new T.MeshPhysicalMaterial({color:0x050203,roughness:.25,metalness:0});M(new T.ShapeGeometry(vorm(PW+.05,PH+.05,PR+.03),24),zwart,0,0,.132);
 /* achterkant van gekleurd glas, met ons slotje erin geëtst */
 const rug=new T.MeshPhysicalMaterial({color:0x7a1024,roughness:.42,metalness:0,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:.55});M(new T.ShapeGeometry(vorm(PW+.05,PH+.05,PR+.03),24),rug,0,0,-.133).rotation.y=Math.PI;
 const eiG=toCreasedNormals(new T.ExtrudeGeometry(vorm(.98,.98,.28),{depth:.05,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:8,curveSegments:24}),.6);const ei=M(eiG,rug,.58,1.88,-.135);ei.rotation.y=Math.PI;
 for(const[x,y]of[[.8,2.1],[.8,1.66],[.36,1.88]]){const a=M(new T.CylinderGeometry(.185,.185,.09,40),metaal,x,y,-.235);a.rotation.x=Math.PI/2;const l=M(new T.CylinderGeometry(.15,.15,.02,40),new T.MeshPhysicalMaterial({color:0x07060c,roughness:.03,clearcoat:1,iridescence:1}),x,y,-.282);l.rotation.x=Math.PI/2}
 {const k=document.createElement('canvas');k.width=k.height=512;const x=k.getContext('2d');x.drawImage(ic,56,56,400,400);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,512,512);const t=doekTex(k);M(new T.PlaneGeometry(.74,.74),new T.MeshPhysicalMaterial({map:t,transparent:true,opacity:.75,metalness:1,roughness:.2,color:0xffe9d8}),0,-.1,-.137,1).rotation.y=Math.PI}
 /* scherm: eigen licht, dieper wordend naar onder */
 const zu={a:bu.A0.value.clone(),b:0};const schU={k0:{value:new T.Color()},k1:{value:new T.Color()},k2:{value:new T.Color()},t:bu.t,on:{value:0}};
 const schG=new T.ShapeGeometry(vorm(PW,PH,PR),28);M(schG,new T.ShaderMaterial({uniforms:schU,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:ruis+`varying vec2 q;uniform vec3 k0,k1,k2;uniform float t,on;void main(){float y=q.y/4.94+.5;float n=fb(q*vec2(.8,.6)+vec2(t*.07,t*.05));vec3 k=mix(k2,k1,smoothstep(.02,.52+.05*on,y+n*.16-.08));k=mix(k,k0,smoothstep(.42,.98,y+n*.34-.16));k+=k0*.35*exp(-dot(q-vec2(0.,1.1),q-vec2(0.,1.1))*.55)*(1.-on*.4);gl_FragColor=vec4(pow(k,vec3(1./2.2))+(h2(q*713.)-.5)*.014,1.);}`}),0,0,.1335);
 const glasM=new T.MeshPhysicalMaterial({color:0,roughness:.04,metalness:0,transparent:true,blending:T.AdditiveBlending,depthWrite:false,envMapIntensity:.75,specularIntensity:1});const glas=M(schG,glasM,0,0,.137,2);
 /* de persoon: licht gebogen vlak dat vóór het glas uit komt */
 const pu={f:{value:null},q:{value:0},br:{value:new T.Vector2(1,1)},rd:{value:.5},on:{value:0},cl:{value:1},vo:{value:.2}};
 const pg=new T.PlaneGeometry(1,1,28,1);{const p=pg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,.36*(Math.cos(x*2.5)-1))}}
 const VS='varying vec2 v,q;uniform vec2 pl;uniform vec2 br;void main(){v=uv;q=position.xy*br+pl;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';pu.pl={value:new T.Vector2()};
 const mens=new T.Mesh(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:pu,vertexShader:VS,fragmentShader:SDF+`varying vec2 v,q;uniform sampler2D f;uniform float rd,cl,vo,on;
 void main(){vec4 c=texture2D(f,v,-.6);vec2 st=max(fwidth(v)*.9,1./vec2(textureSize(f,0)));vec3 zc=(texture2D(f,v+vec2(st.x,0.)).rgb+texture2D(f,v-vec2(st.x,0.)).rgb+texture2D(f,v+vec2(0.,st.y)).rgb+texture2D(f,v-vec2(0.,st.y)).rgb)*.25;c.rgb=max(c.rgb+clamp((c.rgb-zc)*.7,-.06,.06)*smoothstep(.85,1.,c.a),0.);float d=rh(q,vec2(1.175,2.47),.34);float binnen=1.-smoothstep(-.012,.0,d);float vrij=smoothstep(rd-.02,rd+.16,v.y)*cl;float a=c.a*max(binnen,vrij);a*=smoothstep(vo-.16,vo+.2,v.y)*mix(1.,smoothstep(0.,.09,v.x)*smoothstep(1.,.91,v.x),on);gl_FragColor=vec4(pow(c.rgb,vec3(1./2.2)),a);}`}));mens.renderOrder=4;G.add(mens);
 const mzU={f:pu.f,pl:pu.pl,br:pu.br,a:{value:.5}};const mz=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:mzU,vertexShader:VS,fragmentShader:SDF+'varying vec2 v,q;uniform sampler2D f;uniform float a;void main(){float m=0.;for(int i=0;i<8;i++){float h=float(i)*.785;m+=textureLod(f,v+vec2(cos(h),sin(h)*.75)*.022,4.5).a;}m/=8.;float d=rh(q,vec2(1.175,2.47),.34);gl_FragColor=vec4(.08,0.,.04,m*a*(1.-smoothstep(-.02,0.,d))*smoothstep(.12,.4,v.y)*smoothstep(0.,.12,v.x)*smoothstep(1.,.88,v.x));}'}));mz.renderOrder=3;G.add(mz);
 /* berichten als losse kaartjes die uit het scherm springen */
 const scherp=k=>{const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.anisotropy=1;return t};
 const zet=(m,S)=>{S=Math.min(S,1100);if(m.S&&Math.abs(m.S/S-1)<.02)return;m.S=S;const k=m.teken(S/m.basis);m.material.map&&m.material.map.dispose();m.material.map=scherp(k);m.material.needsUpdate=true};
 const wolk=(t,mij)=>{const k=document.createElement('canvas'),x=k.getContext('2d'),f='500 46px "DM Sans",sans-serif';x.font=f;const re=[];let z='';for(const w of t.split(' ')){if(x.measureText(z+w).width>560&&z){re.push(z.trim());z=''}z+=w+' '}re.push(z.trim());const b=Math.max(...re.map(a=>x.measureText(a).width))+88,h=re.length*58+50;const Bw=b+60,Bh=h+70,teken=s=>{const k=document.createElement('canvas');k.width=Math.round(Bw*s);k.height=Math.round(Bh*s);const x=k.getContext('2d');x.scale(s,s);x.font=f;x.shadowColor='rgba(20,0,10,.45)';x.shadowBlur=26*s;x.shadowOffsetY=12*s;x.fillStyle=mij?'#5c0a1e':'#fff6ec';x.beginPath();x.roundRect(30,24,b,h,[44,44,mij?12:44,mij?44:12]);x.fill();x.shadowColor='transparent';x.fillStyle=mij?'#fff':'#2a0610';x.textBaseline='middle';re.forEach((a,i)=>x.fillText(a,74,24+25+29+i*58+2));return k};const m=new T.Mesh(new T.PlaneGeometry(Bw/330,Bh/330),new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false}));m.renderOrder=6;m.visible=false;G.add(m);m.teken=teken;m.basis=330;m.b=Bw/330;m.h=Bh/330;return m};
 const wie=WIE.map((w,i)=>({tex:null,wolk:w.hallo.map(t=>wolk(t))}));const tex=i=>beelden[i]?wie[i].tex||(wie[i].tex=fotoTex(beelden[i])):null;
 /* de anderen zweven in een baan rond het toestel, met hun eerste bericht */
 const baan=new T.Group();s.add(baan);const kaart=WIE.map((w,i)=>{const teken=q=>{const k=document.createElement('canvas');k.width=620*q;k.height=190*q;const x=k.getContext('2d');x.scale(q,q);x.imageSmoothingQuality='high';x.shadowColor='rgba(20,0,10,.4)';x.shadowBlur=24*q;x.shadowOffsetY=10*q;const g=x.createLinearGradient(0,0,620,190);g.addColorStop(0,w.k[1]);g.addColorStop(1,w.k[2]);x.fillStyle=g;x.beginPath();x.roundRect(24,20,572,140,70);x.fill();x.shadowColor='transparent';x.save();x.beginPath();x.arc(94,90,60,0,TAU);x.clip();x.fillStyle=w.k[0];x.fillRect(0,0,190,190);const b=beelden[i];if(b){const z=(w.kin-w.top)*b.height*1.18;x.drawImage(b,w.cx*b.width-z/2,w.top*b.height,z,z,32,28,124,124)}x.restore();x.fillStyle='#fff';x.font='500 46px "Playfair Display",serif';x.fillText(w.naam,178,82);x.fillStyle='#ffffffd0';x.font='400 32px "DM Sans",sans-serif';let t=w.hallo[0];while(x.measureText(t).width>380)t=t.replace(/\s?\S+$/,'')+'…',t=t.replace('……','…');x.fillText(t,178,128);return k};
  const m=new T.Mesh(new T.PlaneGeometry(2.3,2.3*190/620),new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false}));m.renderOrder=-2;m.teken=teken;m.basis=620/2.3;m.userData.i=i;baan.add(m);return m});
 /* onderrand wordt donker, zodat de tekst goed leesbaar blijft */
 const vu={A:bu.A2,B:bu.B2,p:bu.p,y:{value:0},a:{value:0}};const voet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:vu,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 q;uniform vec3 A,B;uniform float p,y,a;void main(){float h=(1.-q.y)*.5;gl_FragColor=vec4(pow(mix(A,B,p),vec3(1./2.2)),smoothstep(y-.045,y+.10,h)*a);}'}));voet.frustumCulled=false;voet.renderOrder=8;s.add(voet);
 let W=1,H=1,U=1,smal=false,tt=0,tr=0,PX=1,rust={},op=0,opD=0,hoek=0,vel=0,doel=0,n0=-1,pop=0,popV=0,sinds=9,t=0,sleep=null,mx=0,my=0,gx=0,gy=0,stop=null,intro=stil?1:0;
 const bezig=[];const haal=i=>bezig[i]||(bezig[i]=laad(WIE[i].src).then(b=>{beelden[i]=b;r.initTexture(tex(i));kaart[i].S=0;zet(kaart[i],PX*(smal?.80:1.12)*D/(D+2.6));if(mod(n0)===i){pu.f.value=tex(i);sinds=pop=popV=0}},()=>{bezig[i]=null}));
 const mod=i=>((i%8)+8)%8,el=$('.banner'),chat=el.querySelector('.chat'),knop=el.querySelector('.goud'),leef=el.querySelector('.leef');
 const naarMens=n=>{const i=mod(n);n0=n;pu.f.value=tex(i);if(!beelden[i])haal(i);schU.k0.value.copy(K[i][0]);schU.k1.value.copy(K[i][1]);schU.k2.value.copy(K[i][2]);metaal.color.set(WIE[i].rand);rug.color.copy(K[i][1]);wie.forEach((w,j)=>{if(j!==i)w.wolk.forEach(m=>m.visible=false)});sinds=0;pop=0;popV=0;knop.textContent='Chat met '+WIE[i].naam;knop.href='kamer.html#'+WIE[i].id;leef.textContent=WIE[i].naam+': '+WIE[i].hallo.join(' ')};
 const maat=(w,h)=>{W=w;H=h;c.aspect=w/h;c.updateProjectionMatrix();U=2*D*Math.tan(c.fov*Math.PI/360)/h;smal=w<821;bu.as.value=w/h;klein.setSize(Math.ceil(w*.6),Math.ceil(h*.6));const te=el.querySelector('.tekst').getBoundingClientRect(),b=el.getBoundingClientRect();tt=smal?te.top-b.top:h;
  if(smal){const vrij=tt-58,pb=klem(vrij/2.12,w*.47,w*.64);rust={s:pb/PW*U,x:w*.5,y:0};const top=58+pb*.36;rust.y=top+pb*PH/PW/2}else{const ph=Math.min(h*.80,w*.36*2.1);rust={s:ph/PH*U,x:w*.69,y:h*.545}}
  const br=chat.style;tr=te.right-b.left;bu.c.value.set(rust.x/w*2-1,smal?1-2*(58+(tt-58)*.42)/h:.05);let cw,ch,cx,cy;if(smal){cw=w;ch=h;cx=w/2;cy=h/2;const sc=Math.max(w/PW*1.03,h/4.3);rust.o={s:sc*U,x:cx,y:cy}}else{ch=h*.93;cw=ch*PW/PH;cx=w/2;cy=h/2;rust.o={s:ch/PH*U,x:cx,y:cy}}
  rust.c={cw,ch,cx,cy};PX=r.getPixelRatio()/U;for(const m of kaart)zet(m,PX*(smal?.80:1.12)*D/(D+2.6));br.left=cx-cw/2+'px';br.top=cy-ch/2+'px';br.width=cw+'px';br.height=ch+'px';br.borderRadius=smal?0:cw*PR/PW+'px'};
 const pak=new T.Raycaster(),mu=new T.Vector2();
 const draai=d=>{if(opD)return;doel=Math.round(doel/TAU)*TAU+d*TAU;if(stil){hoek=doel;vel=0}};
 const F=(dt)=>{t+=dt;bu.t.value=t;intro=Math.min(1,intro+dt/1.5);
  if(sleep){}else{const a=-15*(hoek-doel)-6.4*vel;vel+=a*dt;hoek+=vel*dt}
  op+=(opD-op)*(1-Math.exp(-dt*4.6));if(Math.abs(opD-op)<.002)op=opD;const o=glad(0,1,op);
  const ho=hoek+(1-Math.pow(1-intro,3)-1)*TAU*1;/* binnenkomst: één volle draai */
  const n=Math.floor((ho+Math.PI)/TAU);if(n!==n0)naarMens(n);const i=mod(n),rest=ho-n*TAU;
  const f=ho/TAU-Math.floor(ho/TAU),a=mod(Math.floor(ho/TAU)),b=mod(a+1);for(let j=0;j<3;j++){bu['A'+j].value.copy(K[a][j]);bu['B'+j].value.copy(K[b][j])}bu.p.value=glad(.1,.9,f);const vv=vel+(1-intro)*6*(stil?0:1);bu.v.value+=(vv-bu.v.value)*(1-Math.exp(-dt*8));bu.on.value=smal?0:o;schU.on.value=o;
  gx+=(mx-gx)*(1-Math.exp(-dt*5));gy+=(my-gy)*(1-Math.exp(-dt*5));const leeft=stil?0:1;
  /* stand */
  const O=rust.o,q=(u,w)=>meng(u,w,o),px=q(rust.x,O.x),py=q(rust.y,O.y),sn=klem(Math.abs(vv)/14,0,1);
  G.position.set((px-W/2)*U,(H/2-py)*U+(Math.sin(t*1.1)*.05*leeft)*(1-o),-sn*1.6*(1-o));G.scale.setScalar(q(rust.s,O.s)*(1-.10*sn));
  const kant=smal?-.26:-.36;G.rotation.set((.05+gy*.10+Math.sin(t*.9)*.02*leeft)*(1-o)+Math.sin(rest)*.12,ho+(kant*Math.cos(rest)*Math.cos(rest)*Math.sign(Math.cos(rest)||1)+gx*.22+Math.sin(t*.7)*.045*leeft)*(1-o),(.075-klem(vv*.018,-.3,.3)+Math.sin(t*.6)*.012*leeft)*(1-o),'YXZ');
  su.b.value.set(Math.max(.12,PW/2*Math.abs(Math.cos(G.rotation.y))),PH/2);sch.position.set(G.position.x+.25,G.position.y-.42,-1.9);sch.scale.setScalar(G.scale.x*1.03);bu.c.value.set(q(rust.x,O.x)/W*2-1,meng(smal?1-2*(58+(tt-58)*.42)/H:.05,.1,o));sch.rotation.z=G.rotation.z;su.a.value=.62;
  /* uit het scherm springen */
  sinds=Math.abs(rest)<.75&&Math.abs(vv)<6?sinds+dt:0;const pd=sinds>.02?1:0;popV+=(-120*(pop-pd)-13*popV)*dt;pop+=popV*dt;if(stil)pop=pd;
  const w=WIE[i],ver=1448/1086;
  /* maat van het gezicht is bij iedereen gelijk */
  const kh=w.kin-w.top;let ph=(1.62/kh),topY=PH/2+.70;const pop1=Math.max(0,pop);
  const cs=O.s/U;/* px per eenheid in de open stand */const hoofdPx=smal?klem(H*(H<560?.245:.30),110,W*.62):rust.c.ch*.30,phO=hoofdPx/kh/cs,topO=(O.y-(rust.c.cy-rust.c.ch/2)-(smal?(H<560?34:52):rust.c.ch*.05))/cs;
  ph=meng(ph*(.80+.20*pop1),phO,o);topY=meng(meng(PH/2-.28,topY,Math.min(pop1,1.15)),topO,o);
  const pw=ph/ver,yy=topY+w.top*ph-ph/2,xx=-(w.cx-.5)*pw;const zz=meng(.15+.42*pop1,.2,o);
  mens.scale.set(pw,ph,1-o*.95);mens.position.set(xx,yy,zz);pu.pl.value.set(xx,yy);pu.br.value.set(pw,ph);pu.cl.value=glad(.15,.8,pop1)*(1-o);pu.on.value=o;pu.rd.value=1-w.top-kh*1.02;
  /* onderkant laten wegvloeien boven de tekst */
  const ondY=smal?Math.max(-PH/2+.7,((H/2-tt)*U-G.position.y)/G.scale.x+.05):-PH/2+.9;pu.vo.value=meng(klem((ondY+.55-(yy-ph/2))/ph,w.vo||.12,.44),.2,o);
  mz.scale.set(pw,ph,1);mz.position.set(xx+.10*pop1,yy-.10*pop1,.136);mzU.a.value=.55*Math.min(1,pop1);const vis=Math.cos(G.rotation.y)>0;mens.visible=mz.visible=vis&&!!pu.f.value;
  glasM.envMapIntensity=.42*(1-o)*glad(.45,.9,Math.abs(Math.cos(G.rotation.y)));glas.visible=o<.98;vu.y.value=tt/H;vu.a.value=smal?.93*(1-o):0;
  /* berichten */
  let by=ondY+.12;const ws=wie[i].wolk;for(let j=ws.length-1;j>=0;j--){const m=ws[j],u=sinds-.42-j*.52,k=u<=0?0:1+Math.exp(-u*7)*-Math.cos(u*15);m.visible=vis&&u>0&&o<.6;if(m.visible)zet(m,PX*rust.s*(smal?.98:.9)*D/(D-1)*1.04);const sc=klem(k,0,1.2)*(smal?.98:.9);m.scale.setScalar(sc||.001);const lx=-PW/2-(smal?.18:.42)+m.b*.98/2;m.position.set(lx,by+m.h*.49-(1-Math.min(1,k))*.3,.72+j*.16+.06*Math.sin(t*1.3+j*2)*leeft);m.material.opacity=klem(k*1.4,0,1)*(1-o*1.7);by+=m.h*.80}
  /* baan */
  const bx=(rust.x-W/2)*U,byy=(H/2-rust.y)*U,rx=smal?W*U*.66:4.9,ry=smal?1.5:2.0;kaart.forEach((m,j)=>{let d=j-ho/TAU;d=((d%8)+12)%8-4;const h=d*TAU/8;const z=Math.cos(h),verw=Math.abs(d);m.position.set(bx+Math.sin(h)*rx,byy+ [1.15,-.55,.45,-1.35][j%4]*(smal?.95:1.35)+(smal?.75:.35)+Math.sin(t*.8+j)*.07*leeft,-3.2+z*1.6);m.rotation.set(0,-Math.sin(h)*.5,Math.sin(j*3.1)*.06);const zicht=glad(.35,.95,verw)*(1-glad(2.2,2.9,verw));m.material.opacity=zicht*(.55+.45*glad(-1,.8,z))*(1-o)*glad(.35,1,intro);{const l=(m.position.x-1.2)/U*D/(D-m.position.z)+W/2;if(!smal)m.material.opacity*=glad(tr*.86,tr*.98,l)}m.scale.setScalar((smal?.80:1.12)*(.86+.14*z));m.visible=m.material.opacity>.01});
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1;if(!V.blind){r.setRenderTarget(klein);r.render(sb,c);r.setRenderTarget(null);r.render(s,c)}};
 const open=()=>{if(opD)return;doel=Math.round(hoek/TAU)*TAU;opD=1;el.dataset.stand='chat';chat.inert=false;el.querySelector('.tekst').inert=true;document.body.classList.add('inchat');chat.querySelector('.terug').focus({preventScroll:true});const w=WIE[mod(Math.round(doel/TAU))];chat.querySelector('.wie b').textContent=w.naam;stop=gesprek(chat,w,{terug:dicht,terugTekst:'Draai de telefoon verder'})};
 const dicht=()=>{opD=0;el.dataset.stand='rust';chat.inert=true;el.querySelector('.tekst').inert=false;document.body.classList.remove('inchat');knop.focus({preventScroll:true});stop&&stop();stop=null;setTimeout(()=>draai(1),350)};
 knop.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();open()};chat.querySelector('.terug').onclick=dicht;el.querySelector('.vorige').onclick=()=>draai(-1);el.querySelector('.volgende').onclick=()=>draai(1);
 el.querySelector('.tol').onclick=()=>{draai(3+Math.floor(Math.random()*5));if(!stil)vel=Math.max(vel,16)};
 /* Sophie staat er meteen, de andere foto's komen daarna een voor een en worden alvast klaargezet */
 r.initTexture(tex(0));(async()=>{for(const i of[1,7,2,6,3,5,4])await haal(i)})();
 let vx=0,lx=0,lt=0,totaal=0;
 return{el,maat,F,opnieuw(){hoek=doel=vel=0;intro=stil?1:0;t=0},draai,open,stand:()=>({n:Math.round(hoek/TAU),wie:WIE[mod(n0)].id,op,pop,vel}),
 neer(e){if(opD)return;const te=e.target;if(te.closest&&te.closest('button,a'))return;sleep={x:e.clientX};lx=e.clientX;lt=performance.now();vx=0;totaal=0},
 beweeg(e){const b=el.getBoundingClientRect();if(e.pointerType==='mouse'){mx=(e.clientX-b.left)/W*2-1;my=(e.clientY-b.top)/H*2-1}if(!sleep)return;const nu=performance.now(),dx=e.clientX-lx,d=Math.max(1,nu-lt);totaal+=dx;const k=Math.PI/Math.min(W*.5,330);hoek+=dx*k;vx=meng(vx,dx*k/d*1000,.45);lx=e.clientX;lt=nu;vel=vx},
 los(e){if(!sleep)return;const nu=performance.now();if(nu-lt>90)vx=0;sleep=null;vel=klem(vx,-34,34);const start=Math.round((hoek-totaal*Math.PI/Math.min(W*.5,330))/TAU);let n=Math.round((hoek+vel*.17)/TAU);if(n===start&&Math.abs(totaal)>36)n+=Math.sign(totaal);if(Math.abs(totaal)<6&&e.type==='pointerup'){/* tik op een kaartje */const b=el.getBoundingClientRect();mu.set((e.clientX-b.left)/W*2-1,1-(e.clientY-b.top)/H*2);pak.setFromCamera(mu,c);const g=pak.intersectObject(mens).length||pak.intersectObject(G.children[0]).length;const h=!g&&pak.intersectObjects(kaart.filter(m=>m.visible))[0];if(h){let d=h.object.userData.i-mod(start);if(d>4)d-=8;if(d<-4)d+=8;n=start+d}else if(g){open();return}}doel=n*TAU}}};
