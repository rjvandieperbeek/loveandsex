/* De standjeskaarten in 3D: schudden, delen, omdraaien en terugrapen. Eén eenheid is één beeldpunt, zodat een kaart precies op zijn plek in de pagina landt. */
import * as T from 'three';
const {PI,sin,cos,min,max,abs}=Math,klem=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const uit=t=>1-(1-klem(t))**3,inuit=t=>{t=klem(t);return t<.5?4*t*t*t:1-(-2*t+2)**3/2},veer=t=>{t=klem(t);return 1+2.2*(t-1)**3+1.2*(t-1)**2};
const HART='M50 84C18 60 14 40 25 28c9-9 21-5 25 5 4-10 16-14 25-5 11 12 7 32-25 56Z';
/* rood = goud, groen = ivoor (tekst) */
const vel=(b,h,s,f)=>{const c=document.createElement('canvas');c.width=b*s;c.height=h*s;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.scale(s,s);g.lineJoin=g.lineCap='round';f(g);const t=new T.CanvasTexture(c);t.anisotropy=8;t.colorSpace=T.NoColorSpace;return t};
const rond=(g,x,y,b,h,r)=>{g.beginPath();g.roundRect(x,y,b,h,r)};
export const rug=(b,h,s)=>vel(b,h,s,g=>{const m=min(b,h);g.strokeStyle='#f00';g.lineWidth=m*.016;rond(g,m*.075,m*.075,b-m*.15,h-m*.15,m*.09);g.stroke();
 /* fijn guillochewerk, zoals op een oude speelkaart */
 g.save();rond(g,m*.115,m*.115,b-m*.23,h-m*.23,m*.06);g.clip();g.globalAlpha=.34;g.lineWidth=m*.0055;const n=26,cx=b/2,cy=h/2;for(let i=0;i<n;i++){g.beginPath();g.ellipse(cx,cy,m*.62,m*.2,i/n*PI,0,PI*2);g.stroke()}g.globalAlpha=1;g.fillStyle='#000';g.beginPath();g.arc(cx,cy,m*.245,0,PI*2);g.fill();g.restore();
 g.lineWidth=m*.012;g.beginPath();g.arc(cx,cy,m*.245,0,PI*2);g.stroke();
 const k=m*.0036;g.save();g.translate(cx-50*k,cy-52*k);g.scale(k,k);g.lineWidth=4;g.stroke(new Path2D(HART));g.fillStyle='#f00';g.beginPath();g.arc(50,44,6.5,0,PI*2);g.fill();g.beginPath();g.moveTo(47.5,47);g.lineTo(44,62);g.lineTo(56,62);g.lineTo(52.500,47);g.fill();g.restore()});
const voor=(b,h,s,svg,naam)=>vel(b,h,s,g=>{const r=svg.vak,k=min(r.w/200,r.h/112);g.save();g.translate(r.x+r.w/2-100*k,r.y+r.h/2-56*k);g.scale(k,k);g.strokeStyle='#f00';for(const p of svg.vormen){g.lineWidth=p.dik;if(p.d)g.stroke(new Path2D(p.d));else{g.beginPath();g.ellipse(p.cx,p.cy,p.rx,p.ry,0,0,PI*2);g.stroke()}}g.restore();g.fillStyle='#0f0';g.font=naam.font;g.textAlign='center';g.textBaseline='alphabetic';naam.regels.forEach(([t,y])=>g.fillText(t,naam.x,y))});
const VS=`uniform vec2 maat;uniform float bx,by;varying vec2 u;varying vec3 n,w;void main(){u=uv;vec3 p=position*vec3(maat,1.);vec3 q=vec3(0.,0.,1.);
 /* buigen: de kaart rolt om een cilinder */
 if(abs(bx)>1e-5){float a=p.x*bx;q=vec3(-sin(a),0.,cos(a));p.z+=(1.-cos(a))/bx;p.x=sin(a)/bx;}
 if(abs(by)>1e-5){float a=p.y*by;q=normalize(q+vec3(0.,-sin(a),cos(a)-1.));p.z+=(1.-cos(a))/by;p.y=sin(a)/by;}
 n=normalize(mat3(modelMatrix)*q);vec4 m=modelMatrix*vec4(p,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`;
const FS=`uniform sampler2D voor,rug;uniform vec2 maat;uniform float straal,glans,dim,dek,papier,wijn;uniform vec3 oog;varying vec2 u;varying vec3 n,w;
float rb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 lucht(vec3 r){float a=pow(max(0.,dot(r,normalize(vec3(-.35,.75,.55)))),26.)*1.7+pow(max(0.,dot(r,normalize(vec3(.8,.25,.55)))),14.)*.5;float s=smoothstep(.06,.0,abs(r.x*.8+r.y*.6-.22))*.55;return vec3(1.,.86,.62)*(a+s)+vec3(.16,.2,.15)*(r.y*.5+.5);}
void main(){vec2 p=(u-.5)*maat;float d=rb(p,maat*.5,straal),aa=max(fwidth(d),.001);float al=1.-smoothstep(-aa,aa*.2,d);if(al<.02)discard;bool v=gl_FrontFacing;vec3 N=normalize(v?n:-n);vec2 t=v?u:vec2(1.-u.x,u.y);vec2 m=texture2D(rug,t).rg;if(v)m=texture2D(voor,t).rg;
vec3 V=normalize(oog-w),R=reflect(-V,N);vec3 l=lucht(R);float f=.04+.55*pow(1.-max(0.,dot(N,V)),4.);
/* zelfde groen als de knop in de pagina */
vec2 e=vec2((u.x-.5)*maat.x/maat.x,(1.-u.y)/.9);float g=length(e);vec3 lak=mix(vec3(.149,.361,.275),vec3(.059,.165,.118),clamp(g/.78,0.,1.));if(!v)lak=mix(vec3(.17,.42,.31),vec3(.04,.13,.09),clamp(length((u-vec2(.35,.9)))*.95,0.,1.));
lak=mix(lak,v?mix(vec3(.47,.13,.18),vec3(.2,.045,.075),clamp(g/.78,0.,1.)):mix(vec3(.5,.13,.19),vec3(.16,.03,.055),clamp(length((u-vec2(.35,.9)))*.95,0.,1.)),wijn);float pap=v?papier:0.;lak=mix(lak,mix(vec3(.984,.953,.902),vec3(.953,.898,.812),u.x*.8+.2*(1.-u.y)),pap);
float licht=mix(1.,.52+.62*max(0.,dot(N,normalize(vec3(-.3,.55,.8)))),glans);vec3 c=lak*licht+l*f*glans;
vec3 goud=mix(vec3(.937,.788,.514),vec3(.86,.62,.30)*(.55+.5*licht)+l*vec3(1.,.8,.48)*.95,glans);c=mix(c,goud,m.r*(v?.86+.14*glans:1.));c=mix(c,mix(vec3(.973,.933,.886),vec3(.239,.067,.094),pap),m.g);
float rand=smoothstep(-1.1-aa,-1.1,d);c=mix(c,goud*(v?mix(.62,1.,glans):1.),rand*(1.-pap)*(v?mix(.45,1.,glans):1.));
gl_FragColor=vec4(c*dim,al*dek);}`;
const SF=`uniform vec2 maat;uniform float zacht,dek;varying vec2 u;void main(){vec2 p=(u-.5)*maat,b=maat*.5-zacht*2.;vec2 q=abs(p)-b+8.;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-8.;gl_FragColor=vec4(0.,.02,.01,dek*(1.-smoothstep(-zacht,zacht*1.6,d)));}`;
export function maakKaarten(doek){
 const r=new T.WebGLRenderer({canvas:doek,alpha:true,antialias:true,powerPreference:'high-performance'});r.setPixelRatio(min(devicePixelRatio||1,2));r.outputColorSpace=T.LinearSRGBColorSpace;r.sortObjects=true;
 const s=new T.Scene(),cam=new T.PerspectiveCamera(32,1,50,6000),oog=new T.Vector3,geo=new T.PlaneGeometry(1,1,18,18);let B=0,H=0,D=0,kaarten=[],los=[],raf=0,bezig=null;
 const schoon=()=>{for(const k of kaarten){s.remove(k.o,k.sch);k.m.dispose();k.sm.dispose();if(k.vt)k.vt.dispose()}kaarten=[];los.forEach(t=>t.dispose());los=[]};
 const maat=()=>{B=doek.clientWidth;H=doek.clientHeight;r.setSize(B,H,false);cam.aspect=B/H;D=H/2/Math.tan(cam.fov*PI/360);cam.position.set(0,0,D);cam.updateProjectionMatrix();oog.copy(cam.position)};
 const nieuw=(b,h,voorT,rugT,straal)=>{const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,uniforms:{maat:{value:new T.Vector2(b,h)},bx:{value:0},by:{value:0},voor:{value:voorT||rugT},rug:{value:rugT},straal:{value:straal},glans:{value:1},dim:{value:1},dek:{value:1},papier:{value:0},wijn:{value:0},oog:{value:oog}}});const o=new T.Mesh(geo,m);o.frustumCulled=false;
  const sm=new T.ShaderMaterial({vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:SF,transparent:true,depthTest:false,depthWrite:false,uniforms:{maat:{value:new T.Vector2(1,1)},zacht:{value:10},dek:{value:0}}}),sch=new T.Mesh(geo,sm);sch.frustumCulled=false;s.add(o,sch);const k={o,m,sch,sm,u:m.uniforms,b,h,vt:voorT};kaarten.push(k);return k};
 /* het stapeltje ligt schuin op tafel */
 const TAFEL=-.92,KN=22,plekOp=(x,y,z,uitV)=>{/* tafelvlak naar beeld */const c=cos(TAFEL),q=sin(TAFEL);return uitV.set(TX+x,TY+y*c-z*q,y*q+z*c)};let TX=0,TY=0;const v3=new T.Vector3;
 const teken=()=>r.render(s,cam);
 const zetOp=(k,x,y,z,rz,flip,schaal,rx)=>{plekOp(x,y,z,k.o.position);k.o.rotation.set(rx??TAFEL,0,0);k.o.rotateZ(rz);k.o.rotateY(flip);k.o.scale.setScalar(schaal)};
 const schaduw=(k,kr,hoog)=>{const u=k.sm.uniforms,z=8+hoog*.16;u.zacht.value=z;const b=k.b*k.o.scale.x+z*4,h=k.h*k.o.scale.x+z*4;u.maat.value.set(b,h);k.sch.scale.set(b,h,1);u.dek.value=kr};
 const speel=(duur,f)=>new Promise(klaar=>{cancelAnimationFrame(raf);let t0=0;const st=stap;duur+=st?extra:0;const F=st?t=>st(t,f):f;const eind=()=>{cancelAnimationFrame(raf);bezig=null;F(duur);teken();klaar()};bezig=eind;const lus=q=>{t0||=q;const t=(q-t0)/1000;if(t>=duur)return eind();F(t);teken();raf=requestAnimationFrame(lus)};raf=requestAnimationFrame(lus)});
 /* de baan van één kaart tussen stapel (0) en zijn plek in de pagina (1), met bocht en draai */
 const reis=(k,i,p,open,doel,van)=>{const e=inuit(p),a=plekOp(van.x,van.y,van.z,v3).clone(),b=k.doel;const boog=sin(e*PI);k.o.position.set(mix(a.x,b.x,e)+boog*(i%2?1:-1)*B*.05,mix(a.y,b.y,e)+boog*H*.03,mix(a.z,0,e)+boog*190+sin(open*PI)*70);
  k.o.rotation.set(mix(TAFEL,0,uit(p*1.15)),0,0);k.o.rotateZ(mix(van.rz||0,0,e)+(1-e)*e*4*(.5+.12*(i%3))*(i%2?1:-1));k.o.rotateY(PI*(1-inuit(open))+boog*.25);k.o.rotateX(-sin(open*PI)*.22);
  k.o.scale.setScalar(mix(STK/k.b,1,e));k.u.bx.value=(boog*.0042+sin(open*PI)*.0035)*(100/k.b);k.u.by.value=boog*.0016;
  k.sch.position.set(k.o.position.x+4+k.o.position.z*.05,k.o.position.y-8-k.o.position.z*.12,-60);k.sch.rotation.set(0,0,k.o.rotation.z);schaduw(k,.5*e*(1-.55*klem(k.o.position.z/220)),k.o.position.z);k.o.renderOrder=10+i;k.sch.renderOrder=0;k.u.glans.value=1-klem((open-.55)/.45)*klem((p-.9)*10)};
 let STK=100,dikte=1.5,vast=null,stap=null,extra=0;
 const wegVlucht=(k,p,a,s0,rx,kant,open)=>{const e=p*p*(3-2*p),q=inuit(p/.5);k.o.position.set(mix(a.x,kant*B*.42,e),mix(a.y,H/2+k.h,e*e),a.z+sin(p*PI)*170);k.o.rotation.set(rx*(1-e),0,-kant*1.5*e);k.o.rotateY(open?PI*q:PI*(1+2*e));k.o.scale.setScalar(mix(s0,.7,e));k.u.bx.value=sin(p*PI)*.004*(100/k.b);k.u.glans.value=open?q:1;k.o.renderOrder=110;k.u.dek.value=1;k.sm.uniforms.dek.value=0};
 return{maat,teken,sla(){bezig?.()},weg(){cancelAnimationFrame(raf);bezig=null;vast=0;schoon();r.clear()},
  /* doelen: [{x,y,b,h,svg,naam}] in beeldpunten van de pagina */
  leg(doelen,{ty=.5,tx=.5,wijn=false}={}){maat();schoon();const s2=min(3,r.getPixelRatio()*1.5),d0=doelen[0],rt=rug(d0.b,d0.h,s2);los.push(rt);TX=B*(tx-.5);TY=H/2-H*ty;STK=min(d0.b*1.34,B*.42);vast=doelen.length;
   doelen.forEach(d=>{const k=nieuw(d.b,d.h,d.svg?voor(d.b,d.h,s2,d.svg,d.naam):null,rt,d.straal||16);k.doel={x:d.x+d.b/2-B/2,y:H/2-d.y-d.h/2};k.u.papier.value=d.papier?1:0;k.u.wijn.value=d.wijn?1:0});for(let i=vast;i<KN;i++){const k=nieuw(d0.b,d0.h,null,rt,d0.straal||16);k.vul=true}if(wijn)kaarten.forEach((k,i)=>{if(!(i<vast))k.u.wijn.value=i%7===3?1:0});this.rust();teken()},
  /* volgorde in de stapel: te delen kaarten bovenop */
  rust(af=0){kaarten.forEach((k,i)=>{const h=KN-1-i,q=STK/k.b;zetOp(k,sin(h*7.3)*.9,cos(h*4.1)*.9,h*dikte,sin(h*3.7)*.012,PI,q);k.o.renderOrder=1+h;k.u.bx.value=k.u.by.value=0;k.u.glans.value=1;k.u.dek.value=1;k.sch.position.copy(k.o.position);k.sch.position.y-=7;k.sch.rotation.set(TAFEL,0,0);k.sch.position.z-=h*dikte;schaduw(k,h===0?.62:0,30);k.sch.renderOrder=0})},
  binnen(){return speel(.75,t=>{this.rust();const e=uit(t/.7);kaarten.forEach((k,i)=>{const h=KN-1-i,p=uit((t-h*.012)/.5);k.o.position.y+=(1-p)*90;k.o.position.z+=(1-p)*220;k.u.dek.value=klem(p*1.8)});kaarten[KN-1].sm.uniforms.dek.value*=e})},
  /* twee helften, om en om in elkaar laten vallen, brug en recht tikken */
  schud(){const N=KN/2,W=STK*.62,T1=.34,T2=.92,T3=.5,T4=.26,duur=T1+T2+T3+T4;const plan=kaarten.map((k,i)=>{const h=KN-1-i;/* eindhoogte h; komt om en om uit links en rechts */const kant=h%2?1:-1,rang=h>>1;return{k,h,kant,rang}});
   return speel(duur,t=>{for(const{k,h,kant,rang}of plan){const q=STK/k.b,uitE=inuit(t/T1),val=klem((t-T1-(h/KN)*(T2-.24))/.24),v=inuit(val),brug=klem((t-T1-T2)/T3),b1=sin(klem(brug/.55)*PI/2)*(1-inuit((brug-.5)/.5)),in2=inuit((t-T1-T2)/T3*1.05);
     const h0=kant>0?N+rang:rang,zStart=mix(h0*dikte,rang*dikte,uitE);const x=kant*W*uitE*(1-.62*v)*(1-in2),til=(1-v)*uitE*(t<T1?uitE:1);
     const z=mix(zStart+til*(STK*.17+rang*1.2),h*dikte*(1+.5*(1-in2)),v)+b1*STK*.2;
     zetOp(k,x+sin(h*7.3)*.9,cos(h*4.1)*.9,z,kant*-.16*uitE*(1-in2)+sin(h*3.7)*.012,PI,q);
     /* de binnenrand krult omhoog zolang de duim hem vasthoudt; daarna de brug */
     k.o.rotateY(kant*.42*til);k.u.bx.value=(til*.0075+b1*.0105)*(100/k.b);k.o.renderOrder=1+(uitE<.6?h0:h);
     k.sch.position.set(k.o.position.x,TY-9,-8);k.sch.rotation.set(TAFEL,0,0);schaduw(k,rang===0?mix(.34,.5,uitE):0,30+til*60)}})},
  deel(){const n=vast,tus=.115,vlucht=.62,keer=.5,t2=n*tus+vlucht-.1,duur=t2+(n-1)*.085+keer+.05;
   return speel(duur,t=>{this.rust();for(let i=0;i<n;i++){const k=kaarten[i],p=klem((t-i*tus)/vlucht),open=klem((t-t2-i*.085)/keer);if(p>0)reis(k,i,p,open,k.doel,{x:0,y:0,z:(KN-1-i)*dikte})}
    const w=inuit((t-n*tus-.15)/.45);for(let i=n;i<KN;i++){const k=kaarten[i];k.o.position.y-=w*H*.5;k.u.dek.value=1-w;k.sm.uniforms.dek.value*=1-w}})},
  /* alles weer op de stapel, dan één kaart groot voor jou */
  raap(){const n=vast;return speel(.36+n*.07+.6,t=>{this.rust();for(let i=0;i<n;i++){const k=kaarten[i],open=1-klem((t-i*.05)/.36),p=1-klem((t-.26-i*.07)/.6);if(p>0||open>0)reis(k,i,p,open,k.doel,{x:0,y:0,z:(KN-1-i)*dikte})}const w=1-inuit(t/.5);for(let i=n;i<KN;i++){const k=kaarten[i];k.o.position.y-=w*H*.5;k.u.dek.value=1-w;k.sm.uniforms.dek.value*=1-w}})},
  /* één kaart van de stapel naar een groot vak, dicht */
  geef(d){const k=kaarten[0],oudB=k.b,oudH=k.h;const X=d.x+d.b/2-B/2,Y=H/2-d.y-d.h/2;const rt=rug(d.b,d.h,min(3,r.getPixelRatio()*1.2));los.push(rt);return speel(.95,t=>{this.rust();const p=klem(t/.85),e=inuit(p),a=plekOp(0,0,(KN-1)*dikte,v3).clone(),boog=sin(e*PI);
    const b=mix(STK,d.b,e),h=mix(STK*oudH/oudB,d.h,e);k.u.maat.value.set(b,h);k.o.scale.setScalar(1);k.u.rug.value=e>.35?rt:los[0];k.u.straal.value=mix(16,d.straal||16,e);
    k.o.position.set(mix(a.x,X,e),mix(a.y,Y,e)+boog*H*.05,mix(a.z,0,e)+boog*160);k.o.rotation.set(mix(TAFEL,0,uit(p)),0,0);k.o.rotateZ(boog*-.32);k.o.rotateY(PI*(1+2*e));k.u.bx.value=boog*.0022;k.o.renderOrder=99;
    k.sch.position.set(k.o.position.x+4,k.o.position.y-14,-60);k.sch.rotation.set(0,0,0);k.o.scale.setScalar(1);const z=22;k.sm.uniforms.zacht.value=z;k.sm.uniforms.maat.value.set(b+z*4,h+z*4);k.sch.scale.set(b+z*4,h+z*4,1);k.sm.uniforms.dek.value=.5*e;
    const w=inuit((t-.3)/.5);for(let i=1;i<KN;i++){const q=kaarten[i];q.o.position.y-=w*H*.5;q.u.dek.value=1-w;q.sm.uniforms.dek.value*=1-w}}).then(()=>{})},
  /* de eerste kaart gaat over de rand naar de telefoon van de ander, de tweede is voor jou */
  geefTwee(d,kant=1,wijn=false){const wegK=kaarten[0];kaarten[0]=kaarten[1];kaarten[1]=wegK;kaarten[0].u.wijn.value=wijn?1:0;extra=.45;
   stap=(t,f)=>{f(max(0,t-.45));wegVlucht(wegK,klem(t/.8),plekOp(0,0,KN*dikte,v3).clone(),STK/wegK.b,TAFEL,kant)};const p=this.geef(d);stap=null;return p},
  /* kaarten zonder stapel: ze komen van een rand en draaien op hun plek open */
  komen(doelen){maat();schoon();const s2=min(3,r.getPixelRatio()*1.5);vast=doelen.length;doelen.forEach(d=>{const rt=rug(d.b,d.h,s2);los.push(rt);const k=nieuw(d.b,d.h,voor(d.b,d.h,s2,d.svg,d.naam),rt,d.straal||16);k.doel={x:d.x+d.b/2-B/2,y:H/2-d.y-d.h/2};k.van=d.van;k.u.papier.value=d.papier?1:0;k.u.wijn.value=d.wijn?1:0});
   return speel(1.05+(vast-1)*.16,t=>kaarten.forEach((k,i)=>{const p=klem((t-i*.16)/.78),open=inuit((t-i*.16-.46)/.55),e=uit(p),boog=sin(p*PI),kant=k.van==='onder'?-1:1;
    k.o.position.set(mix(kant*B*.34,k.doel.x,e),mix(kant*(H/2+k.h*.8),k.doel.y,e),(1-e)*160+sin(open*PI)*80);k.o.rotation.set((1-e)*-.7*kant,0,(1-e)*kant*1.9);k.o.rotateY(PI*(1-open));k.o.scale.setScalar(mix(.62,1,e));k.u.bx.value=(boog*.0035+sin(open*PI)*.0035)*(100/k.b)*1.6;k.u.glans.value=1-klem((open-.55)/.45);k.o.renderOrder=20+i;
    k.sch.position.set(k.o.position.x+4,k.o.position.y-12-k.o.position.z*.1,-60);k.sch.rotation.set(0,0,k.o.rotation.z);schaduw(k,.5*e,k.o.position.z);k.sch.renderOrder=0}))},
  /* de gekozen kaart gaat dicht en vliegt weg, de andere zakt terug */
  keur(i,kant=1){return speel(.86,t=>kaarten.forEach((k,j)=>{if(k.vul){k.u.dek.value=0;k.sm.uniforms.dek.value=0;return}
    if(j===i)return wegVlucht(k,klem(t/.86),new T.Vector3(k.doel.x,k.doel.y,0),1,0,kant,true);
    const e=inuit(t/.45);k.o.position.set(k.doel.x,k.doel.y-e*70,-e*120);k.o.rotation.set(e*.5,PI*e*.5,0);k.u.dek.value=1-e;k.sm.uniforms.dek.value=0;k.u.glans.value=1}))}}
 }

