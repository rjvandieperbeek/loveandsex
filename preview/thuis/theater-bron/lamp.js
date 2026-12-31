/* De theaterlamp: hangt aan een rail boven de zaal en zwaait naar wat je kiest */
import * as T from 'three';
export const SPOT={LO:{value:new T.Vector3(0,3,-1)},LD:{value:new T.Vector3(0,-1,0)},LC:{value:.98},LI:{value:0}};
export const SPOTGLSL=`uniform vec3 LO,LD;uniform float LC,LI;float spot(vec3 P){vec3 q=P-LO;float d=length(q),c=dot(q/d,LD),w=(1.-LC);float e=smoothstep(LC-w*.16,LC+w*.12,c);return step(0.,P.y)*e*(.72+.28*smoothstep(LC,1.,c))*LI;}`;
export function maakLamp(s){
 const g=new T.Group();s.add(g);const messing=new T.MeshStandardMaterial({color:0xf0b050,metalness:1,roughness:.24}),zwart=new T.MeshStandardMaterial({color:0x3a2a22,metalness:1,roughness:.42}),mat=[messing,zwart];
 const L=(p,m,n=40)=>new T.Mesh(new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),n),m),buis=(r,l,m)=>new T.Mesh(new T.CylinderGeometry(r,r,l,20),m);
 /* rail met twee ophangbuizen */
 const rail=new T.Group();g.add(rail);const rl=buis(.028,9,messing);rl.rotation.z=Math.PI/2;rail.add(rl);for(const x of[-1.7,1.7]){const b=buis(.018,2.4,messing);b.position.set(x,1.2,0);rail.add(b);const k=L([[.0,-.05],[.045,-.05],[.045,.05],[0,.05]],messing);k.rotation.z=Math.PI/2;k.position.x=x;rail.add(k)}
 /* wagen, beugel en kop */
 const wagen=new T.Group();g.add(wagen);{const k=new T.Mesh(new T.BoxGeometry(.13,.085,.095),zwart);wagen.add(k);for(const x of[-.05,.05]){const w=buis(.034,.03,messing);w.rotation.x=Math.PI/2;w.position.set(x,.035,.055);wagen.add(w)}const st=buis(.016,.17,messing);st.position.y=-.11;wagen.add(st)}
 const draai=new T.Group();draai.position.y=-.2;wagen.add(draai);
 const beugel=new T.Mesh(new T.TorusGeometry(.2,.014,12,40,Math.PI),messing);beugel.position.y=-.2;draai.add(beugel);
 const kop=new T.Group();kop.position.y=-.21;wagen.add(kop);kop.position.y=-.41;
 /* kop kijkt langs -Y; de huls heeft koelribben */
 const rib=[];for(let i=0;i<7;i++){const y=.05+i*.028;rib.push([.118,y],[.118,y+.013],[.1,y+.014],[.1,y+.027])}
 kop.add(L([[.02,.33],[.07,.325],[.1,.29],[.105,.25],...rib.reverse(),[.122,.03],[.13,.02],[.13,-.1]],zwart),L([[.129,-.085],[.146,-.09],[.15,-.105],[.15,-.13],[.14,-.142],[.122,-.142],[.118,-.12]],messing));
 for(const x of[-1,1]){const b=buis(.03,.05,messing);b.rotation.z=Math.PI/2;b.position.set(x*.165,0,0);kop.add(b)}
 const glasM=new T.MeshBasicMaterial({color:0xfff0c8,toneMapped:false}),glas=new T.Mesh(new T.CircleGeometry(.12,40),glasM);glas.rotation.x=Math.PI/2;glas.position.y=-.125;kop.add(glas);
 g.traverse(o=>{if(o.isMesh)o.renderOrder=20});
 /* de bundel */
 const bU={sterk:{value:0},tijd:{value:0}};const bg=new T.CylinderGeometry(1,1,1,72,1,true);bg.translate(0,-.5,0);const bundel=new T.Mesh(bg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{...bU,ro:{value:.12},re:{value:.6},len:{value:3}},vertexShader:`uniform float ro,re,len;varying float v;varying vec3 n,w;varying float a;void main(){v=-position.y;float r=mix(ro,re,v);vec3 p=vec3(position.x*r,position.y*len,position.z*r);a=atan(position.z,position.x);vec4 m=modelMatrix*vec4(p,1.);w=m.xyz;n=normalize(mat3(modelMatrix)*vec3(position.x,(re-ro)/len,position.z));gl_Position=projectionMatrix*viewMatrix*m;}`,
  fragmentShader:`uniform float sterk,tijd;varying float v,a;varying vec3 n,w;void main(){vec3 q=normalize(cameraPosition-w);float f=abs(dot(normalize(n),q));f=smoothstep(.0,.95,f);float s=.88+.12*sin(a*3.+tijd*.4)*sin(a*5.-tijd*.27);float d=mix(1.,.16,pow(v,.65))*(1.-smoothstep(.8,1.,v));gl_FragColor=vec4(vec3(1.,.84,.56)*f*f*s*d*sterk,1.);}`}));bundel.frustumCulled=false;bundel.renderOrder=15;s.add(bundel);
 /* stof in het licht */
 const N=90,pp=new Float32Array(N*3);for(let i=0;i<N;i++){const h=Math.sqrt((i*.618)%1),q=i*2.4;pp.set([Math.cos(q)*h*.9,((i*.377)%1),Math.sin(q)*h*.9],i*3)}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));const bm=bundel.material.uniforms;
 const stof=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...bU,ro:bm.ro,re:bm.re,len:bm.len,maat:{value:2}},vertexShader:`uniform float ro,re,len,tijd,maat;varying float k;void main(){float v=fract(position.y+tijd*.012);float r=mix(ro,re,v);vec3 p=vec3((position.x+.06*sin(tijd*.3+position.y*40.))*r,-v*len,position.z*r);k=smoothstep(0.,.1,v)*(1.-smoothstep(.75,.95,v))*(.35+.65*sin(tijd*1.1+position.y*90.)*sin(tijd*.7+position.x*50.));vec4 m=viewMatrix*modelMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=maat*(1.+position.z*.5)*4./-m.z;}`,fragmentShader:`uniform float sterk;varying float k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.88,.62)*smoothstep(.5,.0,d)*max(k,0.)*sterk*1.6,1.);}`}));stof.frustumCulled=false;stof.renderOrder=16;s.add(stof);
 /* zwaai: het mikpunt en de wagen volgen met een veer */
 const doel=new T.Vector3(0,1.8,-4),mik=new T.Vector3(0,.2,-3),vm=new T.Vector3,t=new T.Vector3,neer=new T.Vector3(0,-1,0),as=new T.Vector3;let x=0,vx=0,wijd=.62,licht=0,hel=0,kr=1.5;
 const veer=(d,stil)=>{if(stil){mik.copy(doel);x=t.x;return}for(let i=0,n=Math.ceil(d/.008),h=d/n;i<n;i++){vm.addScaledVector(as.copy(doel).sub(mik),46*h).multiplyScalar(Math.exp(-5.6*h));mik.addScaledVector(vm,h);vx+=(t.x-x)*38*h;vx*=Math.exp(-6.4*h);x+=vx*h}};
 return{messing,zwart,doel,zet(p,z){this.y=p;this.z=z},y:3.3,z:-1.9,
  beeld(d,tijd,{breed,aan,stil,zaal,plek,sch,st}){t.x=Math.max(-.5,Math.min(.5,doel.x*.16));veer(Math.min(d,.05),stil);wijd+=(breed-wijd)*(stil?1:1-Math.exp(-d*3.4));licht+=((aan?1:0)-licht)*(stil?1:1-Math.exp(-d*3));
   g.scale.setScalar(sch);g.position.copy(plek);rail.position.set(-plek.x/sch,.41,0);wagen.position.set(x/sch,.37,0);g.updateMatrixWorld(true);kop.getWorldPosition(SPOT.LO.value);const r=as.copy(mik).sub(SPOT.LO.value),len=r.length();r.divideScalar(len);kop.quaternion.setFromUnitVectors(neer,r);draai.rotation.set(0,Math.atan2(-r.z,r.x)*0,-vx*.05);
   SPOT.LD.value.copy(r);SPOT.LC.value=Math.cos(Math.atan(wijd/len));SPOT.LI.value=licht;const u=bm;u.ro.value=.115*sch;u.re.value=wijd*1.02;u.len.value=len*1.04;kr+=((st<2?1.7:st===3?.8:.95)-kr)*(stil?1:1-Math.exp(-d*3));u.sterk.value=kr*licht;u.tijd.value=tijd;for(const o of[bundel,stof]){o.position.copy(SPOT.LO.value);o.quaternion.copy(kop.quaternion)}glasM.color.setRGB(1,.92,.74).multiplyScalar(.25+1.1*licht);for(const m of mat)m.envMapIntensity=.35+zaal*1.9;hel=licht},
  pixel(p){stof.material.uniforms.maat.value=1.5*p}}}
