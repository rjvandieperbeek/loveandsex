/* Eén kaart, twee helften. Elke helft loopt vol met licht zolang iemand zijn vinger erop houdt. Zijn beide vol, dan draait het slot open. */
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`#extension GL_OES_standard_derivatives:enable
precision highp float;uniform vec2 r;uniform float px,t,klaar,open,straal;uniform vec2 vol,golf,druk;uniform sampler2D lijn;uniform float ruimte;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rb(vec2 p,vec2 b,float q){vec2 d=abs(p)-b+q;return length(max(d,0.))+min(max(d.x,d.y),0.)-q;}
float naad(float y){return 0.;}
float bel(vec2 p,float s,float v,float sd){vec2 q=p/s;q.y-=t*v;vec2 i=floor(q);float a=h(i+sd);if(a<.45)return 0.;vec2 c=vec2(.3+.4*h(i+sd+7.)+.1*sin(t*2.+a*40.),.3+.4*a);float R=.045+.075*h(i+sd+3.);float d=length(fract(q)-c);return smoothstep(R,R*.72,d)*.35+smoothstep(R*.35,0.,abs(d-R*.86))*.75;}
void main(){vec2 f=gl_FragCoord.xy/px,m=r*.5,p=f-m;vec2 b=m-ruimte;float d=rb(p,b,straal);float buiten=max(d,0.);
 float s=p.x-naad(p.y)*(1.-klaar),kant=step(0.,s);float v=mix(vol.x,vol.y,kant),g=mix(golf.x,golf.y,kant),dr=mix(druk.x,druk.y,kant);
 vec2 u=(p+b)/(2.*b);
 /* lak */
 vec3 c=mix(vec3(.175,.43,.32),vec3(.035,.12,.085),clamp(length((u-vec2(.32,1.))*vec2(1.,.95)),0.,1.));c*=mix(.8,1.12,dr);
 float veeg=fract(t*.11)*2.6-.8;float gl=smoothstep(.16,0.,abs(u.x*.8+u.y*.45-veeg));c+=vec3(.5,.42,.28)*gl*.10;
 /* licht dat stijgt */
 float top=-b.y+2.*b.y*v*1.06;float x=p.x;float y=top+sin(x*.045+t*2.3)*(1.6+g*7.)+sin(x*.083-t*3.1+kant*2.)*(1.+g*4.);float w=smoothstep(1.2,-1.2,p.y-y)*step(.002,v);float diep=clamp((y-p.y)/(2.*b.y),0.,1.);
 vec3 gg=mix(vec3(1.,.90,.66),vec3(.84,.55,.24),pow(diep,.7));gg=mix(gg,vec3(.62,.34,.12),smoothstep(.6,1.05,diep)*.4);gg+=vec3(1.,.8,.5)*.16*sin(p.x*.02+p.y*.035+t*.9)*sin(p.y*.05-t*.7);
 float bb=bel(p,15.,1.9,1.)*.8+bel(p+9.,9.,2.9,5.)*.7+bel(p+3.,24.,1.2,9.)*.45;gg+=vec3(1.,.95,.8)*bb*.55*smoothstep(0.,9.,y-p.y);
 float schuim=exp(-abs(p.y-y)*.42)*step(.002,v);gg+=vec3(1.,.93,.75)*schuim*.75;
 vec3 q=mix(c,gg,w*.94);q+=vec3(1.,.75,.4)*exp(-max(p.y-y,0.)*.045)*(1.-w)*.22*step(.002,v)*min(1.,v*6.);
 /* gouden lijnen; op het licht worden ze donker, zodat het slot leesbaar blijft */
 vec2 lu=u;float k=length((p-vec2(0.,b.y*.03))/b.y);vec3 lm=texture2D(lijn,lu).rgb;float sl=0.;{float a=open*1.5708;vec2 z=p-vec2(0.,b.y*.045);z=mat2(cos(a),-sin(a),sin(a),cos(a))*z;float e=b.y*.085;float o=length(z-vec2(0.,e*.55))-e;float taps=max(abs(z.x)-e*.5+z.y*.18*1.,abs(z.y+e*1.)-e*1.15);sl=smoothstep(.7,-.7,min(o,taps));}
 float L=max(lm.r,sl);vec3 goud=vec3(.94,.78,.5)+vec3(.5,.42,.3)*gl;q=mix(q,mix(goud,vec3(.24,.11,.03),w),L*(lm.g>.5?.4:.95));
 /* de naad tussen de twee helften */
 float nd=abs(s);float na=(1.-klaar);q=mix(q,vec3(.02,.06,.045),smoothstep(2.,.9,nd)*na);q+=vec3(.95,.76,.45)*smoothstep(1.,.2,abs(nd-2.3))*.8*na*(1.-w*.6);
 /* rand, die meeloopt met hoe vol de helft is */
 float rand=smoothstep(2.4,1.2,abs(d+1.4));q=mix(q,vec3(.94,.76,.46),rand);
 /* slot open: licht uit het sleutelgat */
 float st=open*(1.-smoothstep(0.,1.6,k));float an=atan(p.y,p.x);float bun=.62+.38*sin(an*14.+t*1.3)*sin(an*9.-t*.8);q+=vec3(1.,.86,.56)*(exp(-k*4.2)*.75+st*bun*.34)*open;q=mix(q,vec3(1.,.95,.82),smoothstep(.55,1.,open)*.22*exp(-k*1.6));
q=mix(q,vec3(.30,.14,.03),max(lm.r*(1.-lm.g),sl)*open*.8);
 float al=smoothstep(.6,-.6,d);float gm=(vol.x+vol.y)*.5;float halo=exp(-buiten*.085)*(.06+.30*gm+.34*open)*smoothstep(ruimte,ruimte*.35,buiten);float scha=exp(-max(rb(p+vec2(0.,12.),b,straal),0.)*.09)*.55*smoothstep(ruimte,ruimte*.4,buiten);
 vec3 hc=vec3(1.,.74,.38)*halo;float A=al+(1.-al)*scha;gl_FragColor=vec4(q*al+hc*(1.-al),max(A,(1.-al)*halo*.4));}`;
const HART='M50 84C18 60 14 40 25 28c9-9 21-5 25 5 4-10 16-14 25-5 11 12 7 32-25 56Z';
const lijnen=(b,h,s)=>{const c=document.createElement('canvas');c.width=b*s;c.height=h*s;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.scale(s,s);const m=Math.min(b,h);g.strokeStyle='#f00';g.lineWidth=1.3;g.beginPath();g.roundRect(9,9,b-18,h-18,11);g.stroke();
 g.save();g.beginPath();g.roundRect(14,14,b-28,h-28,8);g.clip();g.strokeStyle='#ff0';g.globalAlpha=.42;g.lineWidth=.7;for(let i=0;i<30;i++){g.beginPath();g.ellipse(b/2,h/2,b*.56,h*.2,i/30*Math.PI,0,7);g.stroke()}g.globalAlpha=1;g.fillStyle='#000';g.beginPath();g.arc(b/2,h/2,m*.3,0,7);g.fill();g.restore();
 g.strokeStyle='#f00';g.lineWidth=1.3;g.beginPath();g.arc(b/2,h/2,m*.3,0,7);g.stroke();const k=m*.0045;g.save();g.translate(b/2-50*k,h/2-52*k);g.scale(k,k);g.lineWidth=3.2;g.lineJoin='round';g.stroke(new Path2D(HART));g.restore();return c};
export function maakHoud(doek,ruimte){
 const g=doek.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return null;g.getExtension('OES_standard_derivatives');
 const pr=g.createProgram();for(const[t,c]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const q=g.createShader(t);g.shaderSource(q,c);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(q));g.attachShader(pr,q)}g.linkProgram(pr);g.useProgram(pr);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'p');g.vertexAttribPointer(g.getAttribLocation(pr,'p'),2,g.FLOAT,false,0,0);
 const U={},u=n=>U[n]??=g.getUniformLocation(pr,n);let B,H,px;
 const maat=()=>{B=doek.clientWidth;H=doek.clientHeight;px=Math.min(devicePixelRatio||1,2);doek.width=B*px;doek.height=H*px;g.viewport(0,0,doek.width,doek.height);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,lijnen(B-2*ruimte,H-2*ruimte,px*1.25));for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b)};
 return{maat,teken(q){g.uniform2f(u('r'),B,H);g.uniform1f(u('px'),px);g.uniform1f(u('t'),q.t);g.uniform1f(u('klaar'),q.klaar);g.uniform1f(u('open'),q.open);g.uniform1f(u('straal'),16);g.uniform1f(u('ruimte'),ruimte);for(const n of['vol','golf','druk'])g.uniform2f(u(n),q[n][0],q[n][1]);g.drawArrays(g.TRIANGLES,0,3)},weg(){g.getExtension('WEBGL_lose_context')?.loseContext()}}}
