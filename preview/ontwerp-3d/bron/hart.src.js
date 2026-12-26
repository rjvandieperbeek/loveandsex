// Het gouden hart, live in 3D. Bundelen: npx esbuild hart.src.js --bundle --minify --outfile=../hart.min.js (three 0.188.0, MIT)
import {WebGLRenderer,Scene,PerspectiveCamera,Mesh,BufferGeometry,Float32BufferAttribute,MeshStandardMaterial,MeshBasicMaterial,SphereGeometry,PlaneGeometry,ShapeGeometry,Shape,Vector2,DoubleSide,PMREMGenerator,DirectionalLight,Group,NeutralToneMapping,BackSide,CanvasTexture,SRGBColorSpace,Color} from 'three';
const vak=document.querySelector('.d-hart'),zweef=vak.querySelector('.zweef'),beweeg=window.LAS_DIEPTE;
fetch(document.body.dataset.d3+'hart-model.json').then(r=>r.json()).then(m=>{
  const r=new WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=NeutralToneMapping;r.toneMappingExposure=1.55;
  // omgeving: zelfde warme verloop en lampen als in de render
  const om=new Scene(),d=document.createElement('canvas');d.width=4;d.height=256;const g=d.getContext('2d'),v=g.createLinearGradient(0,0,0,256);
  v.addColorStop(0,'#ffcf98');v.addColorStop(.3,'#7a4425');v.addColorStop(.62,'#2c130c');v.addColorStop(1,'#8a4a26');g.fillStyle=v;g.fillRect(0,0,4,256);const t=new CanvasTexture(d);t.colorSpace=SRGBColorSpace;
  om.add(new Mesh(new SphereGeometry(10,32,24),new MeshBasicMaterial({map:t,side:BackSide})));
  for(const [x,y,z,b,h,k,s] of [[-5,5,5,3.2,3.2,'#ffe2bd',9],[6,2.500,-1,1.500,6,'#ff9a55',7],[-6,1,-1,1.500,6,'#ff8f5a',5],[1.500,1,8,4,2.200,'#ffd9a8',2.200]]){const p=new Mesh(new PlaneGeometry(b,h),new MeshBasicMaterial({color:new Color(k).multiplyScalar(s)}));p.position.set(x,y,z);p.lookAt(0,0,0);om.add(p)}
  const s=new Scene();s.environment=new PMREMGenerator(r).fromScene(om,.02).texture;
  const l=new DirectionalLight('#ffe0b8',1.600);l.position.set(-2,2.500,3);s.add(l);
  const q=new BufferGeometry();q.setAttribute('position',new Float32BufferAttribute(m.p.map(x=>x/2e4),3));q.setAttribute('normal',new Float32BufferAttribute(m.n.map(x=>x/100),3));q.setIndex(m.i);
  const hart=new Mesh(q,new MeshStandardMaterial({color:'#f3bd72',metalness:1,roughness:.24})),as=new Group(),gat=new Mesh(new ShapeGeometry(new Shape(m.gat.map(x=>new Vector2(...x)))),new MeshBasicMaterial({color:'#1c0806',side:DoubleSide}));gat.position.z=.006;as.add(hart,gat);s.add(as);
  const c=new PerspectiveCamera(14.400,1,.1,5);c.position.set(0,.03,1);c.lookAt(0,.004,0);
  zweef.append(r.domElement);
  const maat=()=>{const b=zweef.clientWidth;r.setSize(b,b,false)};new ResizeObserver(maat).observe(zweef);maat();
  let zicht=true,bezig=0;const teken=n=>{bezig=0;as.rotation.set(.1+beweeg.y*.22,-.42+Math.sin(n/2600)*.16+beweeg.x*.6,-.08);r.render(s,c);vak.classList.add('live');if(zicht&&!document.hidden)bezig=requestAnimationFrame(teken)};
  const start=()=>{if(zicht&&!bezig&&vak.offsetWidth)bezig=requestAnimationFrame(teken)};
  new IntersectionObserver(e=>{zicht=e[0].isIntersecting;start()}).observe(vak);document.addEventListener('visibilitychange',start);
}).catch(()=>{/* geen WebGL: het plaatje blijft staan */});
