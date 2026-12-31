import os
# Bouwt de gang, de deur, de sleutel en het slot en bakt het licht. python gang.py test | bak <samples>
import bpy,math,sys,json,struct,time,numpy as np
from mathutils import Vector,Matrix
A=sys.argv[1:];STAND=A[0] if A else 'test';D=os.environ.get('GANG_MAP','/tmp/gang/')
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
S.render.engine='CYCLES';S.cycles.device='CPU';S.view_settings.view_transform='AgX'
M=3.0;H=3.55;W=.5;DH=2.2;R=.5            # traveebreedte, hoogte, halve deur, deurhoogte, boog
def mat(n,k,ruw=.5,metal=0,coat=0,em=None,sterk=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;i=m.node_tree.nodes['Principled BSDF'].inputs
    i['Base Color'].default_value=(*k,1);i['Roughness'].default_value=ruw;i['Metallic'].default_value=metal;i['Coat Weight'].default_value=coat
    if em:i['Emission Color'].default_value=(*em,1);i['Emission Strength'].default_value=sterk
    return m
def ruis(m,schaal,a,b,det=8,rek=(1,1,1),bump=0,dist=0,p0=.35,p1=.68):
    n=m.node_tree;N=n.nodes.new;P=n.nodes['Principled BSDF'];t=N('ShaderNodeTexNoise');c=N('ShaderNodeTexCoord');mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=rek;r=N('ShaderNodeValToRGB');t.inputs['Scale'].default_value=schaal;t.inputs['Detail'].default_value=det;t.inputs['Distortion'].default_value=dist
    e=r.color_ramp.elements;e[0].color=(*a,1);e[1].color=(*b,1);e[0].position=p0;e[1].position=p1;L=n.links.new;L(c.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],t.inputs[0]);L(t.outputs[0],r.inputs[0]);L(r.outputs[0],P.inputs['Base Color'])
    if bump:bb=N('ShaderNodeBump');bb.inputs['Strength'].default_value=bump;bb.inputs['Distance'].default_value=.004;L(t.outputs[0],bb.inputs['Height']);L(bb.outputs[0],P.inputs['Normal'])
MUUR=mat('muur',(.1,.01,.02),.4,coat=.2);ruis(MUUR,5,(.085,.011,.017),(.125,.018,.026))
KOZ=mat('koz',(.05,.02,.015),.35,coat=.3);ruis(KOZ,3,(.035,.012,.009),(.07,.025,.017),rek=(9,0,1))
HOUT=mat('hout',(.2,.07,.03),.35,coat=.4);ruis(HOUT,2.1,(.085,.022,.009),(.30,.10,.038),12,(11,0,.75),.12,.7,.30,.74)
VLOER=mat('vloer',(.1,.05,.03),.3)
GOUD=mat('goud',(.86,.55,.24),.24,1)
BOL=mat('bol',(1,.8,.55),.4,em=(1,.66,.36),sterk=16)
G={k:[] for k in('deur_v','deur_g','bol','blind_v','blind_g','blad_v','blad_g','sleutel','slot','beugel')};doel='deur_v';MX=Matrix()
def obj(n,me,m,naar=None):
    me.transform(MX);o=bpy.data.objects.new(n,me);C.objects.link(o);me.materials.clear();me.materials.append(m);G[naar or doel].append(o);return o
def glad(me,h=.6):
    for q in me.polygons:q.use_smooth=True
    me.set_sharp_from_angle(angle=h)
def maak(n,v,f,m,h=.6,naar=None):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.update();glad(me,h);return obj(n,me,m,naar)
def uit(cu,n,m,mx=None,naar=None,h=.7):
    o=bpy.data.objects.new('_',cu);C.objects.link(o);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o)
    if mx:me.transform(mx)
    glad(me,h);return obj(n,me,m,naar)
def buis(pts,d,m,dicht=False,res=4,naar=None,soort='POLY',cap=True):
    cu=bpy.data.curves.new('b','CURVE');cu.dimensions='3D';cu.bevel_depth=d;cu.bevel_resolution=res;cu.use_fill_caps=cap;s=cu.splines.new(soort);s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts):p.co=(*q,1)
    if soort=='NURBS':s.order_u=4;s.use_endpoint_u=not dicht;cu.resolution_u=4
    s.use_cyclic_u=dicht;return uit(cu,'b',m,naar=naar)
XZ=Matrix.Rotation(math.pi/2,4,'X')
def plaat(polys,dik,m,y=0,bev=0,naar=None,res=3):
    """vlak in x,z met gaten; dikte 2*dik om y"""
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=max(dik-bev,.0001);cu.bevel_depth=bev;cu.bevel_resolution=res
    for P in polys:
        s=cu.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
        for p,q in zip(s.points,P):p.co=(*q,0,1)
    return uit(cu,'p',m,Matrix.Translation((0,y,0))@XZ,naar)
def rr(x0,x1,z0,z1,r=.0,n=8):
    if r<=0:return[(x0,z0),(x1,z0),(x1,z1),(x0,z1)]
    P=[]
    for cx,cz,a in((x1-r,z1-r,0),(x0+r,z1-r,90),(x0+r,z0+r,180),(x1-r,z0+r,270)):P+=[(cx+r*math.cos(math.radians(a+90*i/n)),cz+r*math.sin(math.radians(a+90*i/n))) for i in range(n+1)]
    return P
def sweep(P,prof,m,dicht=True,naar=None):
    """P: pad in x,z ; prof: (o,y) o = naar buiten (rechts van de looprichting), met verstek"""
    n=len(P);v=[];f=[];k=len(prof)
    for i,(x,z) in enumerate(P):
        a=P[i-1] if dicht or i else None;b=P[(i+1)%n] if dicht or i<n-1 else None
        d1=Vector((x-a[0],z-a[1])).normalized() if a else None;d2=Vector((b[0]-x,b[1]-z)).normalized() if b else None;d1=d1 or d2;d2=d2 or d1
        n1=Vector((d1.y,-d1.x));n2=Vector((d2.y,-d2.x));q=(n1+n2)/(1+n1.dot(n2))
        for o,y in prof:v.append((x+q.x*o,y,z+q.y*o))
    for i in range(n if dicht else n-1):
        j=(i+1)%n
        for t in range(k-1):f.append((i*k+t,j*k+t,j*k+t+1,i*k+t+1))
    return maak('s',v,f,m,.5,naar)
def paneel(x0,x1,z0,z1,m,g=True):
    P=rr(x0,x1,z0,z1)
    sweep(P,[(.0,.0),(.0,-.012),(-.012,-.026),(-.024,-.026),(-.036,-.012),(-.044,-.006),(-.05,0)],m)
    if g:
        e=.075;sweep(rr(x0+e,x1-e,z0+e,z1-e),[(.003,0),(.003,-.005),(-.003,-.005),(-.003,0)],GOUD,naar=doel.replace('_v','_g'))
def draai(P,m,c,as_='Z',seg=40,naar=None,h=.7):
    v=[];f=[]
    for r,z in P:
        for i in range(seg):
            a=2*math.pi*i/seg;q=(r*math.cos(a),r*math.sin(a),z);q=(q[0],-q[2],q[1]) if as_=='Y' else (q[2],q[0],q[1]) if as_=='X' else q;v.append(tuple(Vector(q)+Vector(c)))
    for j in range(len(P)-1):
        for i in range(seg):f.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    return maak('d',v,f,m,h,naar)
def boog(w,z0,zs,n=40):return[(w,z0)]+[(w*math.cos(math.pi*i/n),zs+w*math.sin(math.pi*i/n)) for i in range(n+1)]+[(-w,z0)]
def wandlamp(x):
    g=doel.replace('_v','_g');draai([(0,.05),(.045,.045),(.06,.03),(.065,0)],GOUD,(x,0,2.02),'Y',naar=g)
    buis([(x,-.03,2.02),(x,-.10,1.97),(x,-.15,1.98),(x,-.16,2.05)],.011,GOUD,naar=g,soort='NURBS');draai([(.0,2.045),(.034,2.05),(.05,2.075),(.044,2.085),(0,2.085)],GOUD,(x,-.16,0),naar=g)
    draai([(.0,2.27),(.012,2.262),(.012,2.245),(.02,2.24),(.03,2.236)],GOUD,(x,-.16,0),naar=g)
    draai([(.074*math.sin(math.pi*i/16),2.16-.08*math.cos(math.pi*i/16)) for i in range(17)],BOL,(x,-.16,0),naar='bol')
def lijsten(x0,x1):
    def lijn(prof,m,naar=None):v=[(x,y,z) for x in(x0,x1) for y,z in prof];k=len(prof);maak('l',v,[(i,i+k,i+k+1,i+1) for i in range(k-1)],m,.5,naar)
    lijn([(-.045,0),(-.045,.17),(-.03,.19),(-.022,.205),(0,.21)],MUUR)
    lijn([(0,3.12),(-.02,3.125),(-.02,3.17),(-.05,3.19),(-.06,3.24),(-.12,3.30),(-.17,3.36),(-.17,3.41),(-.21,3.43),(-.21,3.49),(0,3.5)],MUUR)
    lijn([(-.17,3.372),(-.178,3.378),(-.178,3.39),(-.17,3.396)],GOUD,doel.replace('_v','_g'))
    maak('plafond',[(x0,0,H),(x1,0,H),(x1,-2.6,H),(x0,-2.6,H)],[(0,3,2,1)],MUUR)
# --- travee met deur
doel='deur_v';h=M/2
plaat([rr(-h,h,0,H),boog(W+.03,-.0001,DH+.03)[::-1]],.11,MUUR,.11)
lijsten(-h,-.76);lijsten(.76,h);
v=[]
for a,b in((-.76,.76),):   # kroonlijst boven de deur loopt door
    k=[(0,3.12),(-.02,3.125),(-.02,3.17),(-.05,3.19),(-.06,3.24),(-.12,3.30),(-.17,3.36),(-.17,3.41),(-.21,3.43),(-.21,3.49),(0,3.5)];maak('l',[(x,y,z) for x in(a,b) for y,z in k],[(i,i+len(k),i+len(k)+1,i+1) for i in range(len(k)-1)],MUUR,.5)
    k=[(-.17,3.372),(-.178,3.378),(-.178,3.39),(-.17,3.396)];maak('l',[(x,y,z) for x in(a,b) for y,z in k],[(i,i+4,i+5,i+1) for i in range(3)],GOUD,.5,'deur_g')
    maak('pl',[(a,0,H),(b,0,H),(b,-2.6,H),(a,-2.6,H)],[(0,3,2,1)],MUUR)
omlijst=[(-.035,.22),(-.035,-.004),(-.02,-.03),(.0,-.036),(.012,-.03),(.03,-.03),(.045,-.05),(.075,-.062),(.10,-.062),(.112,-.05),(.125,-.05),(.14,-.035),(.14,0)]
sweep(boog(W+.03,0,DH+.03),omlijst,KOZ,False)
sweep(boog(W+.052,0,DH+.03),[(.004,-.028),(.002,-.036),(-.006,-.036),(-.008,-.028)],GOUD,False,'deur_g')
for s in(-1,1):draai([(0,0),(.0,.0)],KOZ,(0,0,0)) if 0 else None
# bovendorpel en waaier
plaat([rr(-W-.0,W+.0,DH,DH+.055)],.045,KOZ,.08,.004)
def straal(a,r0,r1):return[(r0*math.cos(a),.075,DH+.06+r0*math.sin(a)),(r1*math.cos(a),.075,DH+.06+r1*math.sin(a))]
for i in range(1,6):buis(straal(math.pi*i/6,.17,.49),.007,GOUD,naar='deur_g')
for r_ in(.17,):buis([(r_*math.cos(math.pi*i/24),.075,DH+.06+r_*math.sin(math.pi*i/24)) for i in range(25)],.009,GOUD,naar='deur_g')
for s in(-1,1):
    a,b=sorted((s*.80,s*1.33));paneel(a,b,1.02,2.94,MUUR);paneel(a,b,.32,.88,MUUR)
wandlamp(h)
# --- blinde travee
doel='blind_v'
maak('vlak',[(-h,0,0),(h,0,0),(h,0,H),(-h,0,H)],[(0,1,2,3)],MUUR);lijsten(-h,h)
paneel(-1.33,-.62,1.02,2.94,MUUR);paneel(-.46,.46,1.02,2.94,MUUR);paneel(.62,1.33,1.02,2.94,MUUR);paneel(-1.33,-.62,.32,.88,MUUR);paneel(-.46,.46,.32,.88,MUUR);paneel(.62,1.33,.32,.88,MUUR);wandlamp(h)
# --- deurblad: scharnier rechts, oorsprong in het scharnier, voorkant y=-.025
doel='blad_v';MX=Matrix.Translation((-W,0,0))
T=.025
plaat([rr(-W+.004,W-.004,.012,DH-.004)],T,HOUT,0,.004)
def dpan(x0,x1,z0,z1):
    for s in(-1,1):
        sweep(rr(x0,x1,z0,z1),[(.012,s*T),(.012,s*(T+.004)),(.004,s*(T+.013)),(-.008,s*(T+.014)),(-.02,s*(T+.006)),(-.026,s*(T-.0)),(-.03,s*(T+.0005))],HOUT)
        sweep(rr(x0+.055,x1-.055,z0+.055,z1-.055),[(0,s*T),(-.03,s*(T+.012)),(-.04,s*(T+.0125))],HOUT)
        P=rr(x0+.095,x1-.095,z0+.095,z1-.095);maak('v',[(x,s*(T+.0125),z) for x,z in P],[(0,1,2,3)],HOUT)
dpan(-W+.13,W-.13,1.18,DH-.13);dpan(-W+.13,W-.13,.16,.88)
g='blad_g'
def hart(cx,cz,s,n=72):return[(cx+s*16*math.sin(t)**3,cz+s*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))) for t in[2*math.pi*k/n for k in range(n)]]
y=-T-.0125
draai([(0,.028),(.02,.026),(.03,.018),(.033,0)],GOUD,(0,y,1.79),'Y',naar=g)
buis([(x,y-.017-.010*max(0,(1.70-z)/.2),z) for x,z in hart(0,1.69,.0068)],.0115,GOUD,True,6,g,'NURBS')
draai([(0,.02),(.012,.018),(.017,.01),(.018,0)],GOUD,(0,y,1.575),'Y',naar=g)
# naamplaat komt als vlak uit three; hier het messing eronder
plaat([rr(-.16,.16,.975,1.085,.012)],.005,GOUD,-T-.005,.002,g)
# slotplaat, sleutelgat en kruk (links)
X=-W+.062
sg=[(X+.0085*math.cos(math.radians(a)),.925+.0085*math.sin(math.radians(a))) for a in range(-55,236,15)]+[(X-.008,.893),(X+.008,.893)]
plaat([rr(X-.024,X+.024,.865,1.145,.022),sg],.005,GOUD,-T-.005,.002,g)
draai([(0,.055),(.011,.053),(.011,.02),(.019,.012),(.021,0)],GOUD,(X,-T-.01,1.075),'Y',naar=g)
buis([(X,-T-.058,1.075),(X+.03,-T-.066,1.076),(X+.08,-T-.062,1.072),(X+.125,-T-.055,1.068)],.0105,GOUD,naar=g,soort='NURBS',res=6)
for z in(.25,1.1,1.95):draai([(0,z-.05),(.009,z-.05),(.009,z+.05),(0,z+.05)],GOUD,(W-.002,-T-.006,0),naar=g)
MX=Matrix()
# --- sleutel, in het x,z-vlak: baard op de oorsprong, wijst naar +x; lengte ~1
g='sleutel';K=lambda m=GOUD:m
e=(-.80,0)
buis([(e[0]+.19*math.cos(t),0,.175*math.sin(t)) for t in[2*math.pi*k/64 for k in range(64)]],.021,GOUD,True,8,g,'NURBS')
buis([(x,0,z) for x,z in [(e[0]+.0072*(-(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)))-.0+.012,.0072*16*math.sin(t)**3) for t in[2*math.pi*k/72 for k in range(72)]]],.0125,GOUD,True,6,g,'NURBS')
pr=[(0,-.62),(.036,-.62),(.044,-.61),(.04,-.595),(.026,-.585),(.026,-.57),(.038,-.56),(.038,-.54),(.026,-.53),(.022,-.51),(.021,-.12),(.03,-.115),(.03,-.10),(.021,-.095),(.02,.0),(.013,.012),(0,.013)]
draai(pr,GOUD,(0,0,0),'X',48,g)
for x0,x1,l in((-.175,-.14,.135),(-.14,-.125,.075),(-.125,-.085,.15),(-.085,-.07,.08),(-.07,-.03,.12)):plaat([rr(x0,x1,-l,-.01)],.011,GOUD,0,.002,g)
# --- cijferslot: huis met venster (x -.5..5, z -.42...42), beugel apart
g='slot'
huis=rr(-.52,.52,-.44,.40,.13,14)
plaat([huis,rr(-.40,.40,-.17,.17,.03)[::-1]],.15,GOUD,0,.03,g,6)
plaat([rr(-.42,.42,-.19,.19,.03)],.01,KOZ,.12,0,g)
sweep(rr(-.40,.40,-.17,.17,.03),[(.03,-.15),(.024,-.163),(.012,-.166),(.0,-.16),(-.002,-.14)],GOUD,naar=g)
for x in(-.171,.059):plaat([rr(x-.012,x+.012,-.18,.18)],.012,GOUD,-.128,.004,g)
buis([(x,-.150,z) for x,z in rr(-.485,.485,-.405,.365,.105,12)],.0045,GOUD,True,3,g)
buis([(x,-.156,z) for x,z in hart(0,-.30,.0042)],.007,GOUD,True,4,g,'NURBS')
for s in(-1,1):draai([(0,.44),(.088,.44),(.092,.43),(.092,.40),(.085,.39)],GOUD,(s*.29,0,0),naar=g)
g='beugel'
buis([(-.29,0,.0),(-.29,0,.62)]+[(-.29*math.cos(math.pi*i/20),0,.62+.29*math.sin(math.pi*i/20)) for i in range(1,20)]+[(.29,0,.62),(.29,0,.30)],.058,GOUD,naar=g,res=10)
def samen(n):
    L=G[n];bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.object;o.name=n;return o
O={}
# bollen: 1e helft hoort bij deur-, 2e bij blinde travee; vorm is gelijk
bl=G['bol'];bpy.data.objects.remove(bl[1]);G['bol']=bl[:1]
for n in G:O[n]=samen(n)
def uvs(o,marge=.0015):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
    o.data.uv_layers.new(name='uv');bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=marge);bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=marge,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
# vloer: visgraat, kachelbaar 3 x 2.6
def visgraat(px=1024):
    rng=np.random.default_rng(4);a=np.zeros((px,px,3));L=.5;B=.1
    yy,xx=np.mgrid[0:px,0:px]/px;u=xx*M;v=yy*3.0  # 3x3 m
    c=math.sqrt(.5);p=(u+v)*c;q=(v-u)*c
    # klassieke visgraat via gehele cellen
    s=B*math.sqrt(2)*M/(math.sqrt(2)*M) # .1
    k=round(M*c*2/(2*L))
    i=np.floor(p/B).astype(int);j=np.floor(q/B).astype(int);n=5
    w=(i-j)%(2*n);hor=w<n
    fx=np.where(hor,p/B-(i-w),p/B-i);fy=np.where(hor,q/B-j,q/B-(j-(2*n-1-w)))
    ida=np.where(hor,(i-w)*7919+j*104729,i*15485863+(j-(2*n-1-w))*32452843);r=((ida*2654435761)%4294967296)/4294967296
    lang=np.where(hor,fx,fy);kort=np.where(hor,fy,fx);rand=np.minimum(np.minimum(kort,1-kort),np.minimum(lang,n-lang))*B
    voeg=np.clip((rand-.0008)/.0022,0,1)
    nerf=np.sin((kort*23+np.sin(lang*1.7+r*40)*1.6+r*90))*.5+np.sin(kort*61+lang*2.1+r*300)*.3+np.sin(kort*131+lang+r*500)*.2
    t=(.72+.42*r+.10*nerf)*(.25+.75*voeg);return np.stack([t*.115,t*.046,t*.024],-1)
fl=visgraat();im=bpy.data.images.new('fl',1024,1024,float_buffer=True);im.pixels.foreach_set(np.concatenate([fl,np.ones((1024,1024,1))],-1)[::-1].astype('f').ravel());np.save(D+'vloer.npy',fl)
nt=VLOER.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=im;nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
def vloer(n,x):
    me=bpy.data.meshes.new(n);me.from_pydata([(-h,-3,0),(h,-3,0),(h,0,0),(-h,0,0)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=q
    me.materials.append(VLOER);o=bpy.data.objects.new(n,me);C.objects.link(o);o.location.x=x;return o
Vd=vloer('vloer_d',0)
def kopie(o,x,naam=None):
    k=bpy.data.objects.new(naam or o.name+'_k',o.data);k.visible_shadow=o.visible_shadow;k.visible_diffuse=o.visible_diffuse;C.objects.link(k);k.location.x=x;return k
O['blad_v'].location=O['blad_g'].location=(W,.08,0)
def licht(n,p,naar,e,k,sz,kind='AREA',hoek=1,szy=None):
    l=bpy.data.lights.new(n,kind);l.energy=e;l.color=k
    if kind=='AREA':
        l.size=sz
        if szy:l.shape='RECTANGLE';l.size_y=szy
    elif kind=='SPOT':l.shadow_soft_size=sz;l.spot_size=hoek;l.spot_blend=.8
    else:l.shadow_soft_size=sz
    o=bpy.data.objects.new(n,l);C.objects.link(o);o.location=p;o.rotation_euler=(Vector(naar)-Vector(p)).to_track_quat('-Z','Y').to_euler();return o
warm=[]
for x in(-2*M,-M,0,M,2*M):
    warm.append(licht('sp',(x,-1.35,3.45),(x,.05,1.35),120,(1,.80,.58),.10,'SPOT',.95))
    warm.append(licht('vl',(x,-2.1,3.45),(x,-1.6,0),34,(1,.8,.6),.2,'SPOT',1.5))
    warm.append(licht('bl',(x+h,-.16,2.16),(x+h,-1,2),5,(1,.68,.42),.075,'POINT'))
gloed=[licht('gl',(0,.75,1.15),(0,-1,.95),95,(1,1,1),.9,szy=1.9),licht('wa',(0,.16,DH+.27),(0,-1,DH+.05),5,(1,1,1),.7,szy=.35)]
S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[0].default_value=(1,.8,.65,1);S.world.node_tree.nodes['Background'].inputs[1].default_value=.012
S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.cycles.diffuse_bounces=3;S.cycles.sample_clamp_indirect=3
buren=[]
def omgeving(soort):
    for o in buren:bpy.data.objects.remove(o)
    buren.clear()
    for i in(-2,-1,1,2):
        x=i*M;s='blind' if soort=='voor' else 'deur'
        for n in(s+'_v',s+'_g','bol'):buren.append(kopie(O[n],x))
        if s=='deur':
            for n in('blad_v','blad_g'):k=kopie(O[n],x+W);k.location.y=.08;buren.append(k)
        k=vloer('vk',x);buren.append(k)
def cam(p,naar,lens,x,y):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);C.objects.link(o);o.location=p;o.rotation_euler=(Vector(naar)-Vector(p)).to_track_quat('-Z','Y').to_euler();S.camera=o;S.render.resolution_x=x;S.render.resolution_y=y;return o
if STAND=='test':
    for o in gloed:o.hide_render=True
    O['blind_v'].hide_render=O['blind_g'].hide_render=True
    omgeving('gang')
    for n,p in(('sleutel',(-3.2,-2,1.5)),('slot',(3,-2,1.5)),('beugel',(3,-2,1.5))):O[n].location=p
    cam((-1.5,-4.2,1.6),(.1,0,1.7),26,960,640);S.cycles.samples=28;S.render.filepath=D+'t1.png';bpy.ops.render.render(write_still=True)
    O['sleutel'].location=(-.0,-1.5,1.5);O['slot'].location=O['beugel'].location=(1.3,-1.5,1.2);O['sleutel'].scale=O['slot'].scale=O['beugel'].scale=[.8]*3
    cam((.4,-3.6,1.6),(.5,0,1.5),34,960,640);S.render.filepath=D+'t2.png';bpy.ops.render.render(write_still=True);sys.exit()
SP=int(A[1])
O['bol'].visible_shadow=False;O['bol'].visible_diffuse=False;O['bol'].visible_transmission=False
O['blind_v'].location.x=O['blind_g'].location.x=100
for n in('sleutel','slot','beugel'):O[n].location.z=50
for n,m in(('deur_v',.0015),('blind_v',.0015),('blad_v',.004)):uvs(O[n],m)
# --- vormen naar één bestand
kop={};data=b''
def bij(x):
    global data
    data+=b'\0'*(-len(data)%4);o=len(data);data+=x.tobytes();return o
for n in G:
    me=O[n].data;me.calc_loop_triangles();L=len(me.loops);vi=np.empty(L,'i4');me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3)[vi]
    no=np.empty(L*3,'f4');me.corner_normals.foreach_get('vector',no);no=no.reshape(-1,3);uv=np.zeros((L,2),'f4')
    if me.uv_layers:u=np.empty(L*2,'f4');me.uv_layers[0].data.foreach_get('uv',u);uv=u.reshape(-1,2)
    tr=np.empty(len(me.loop_triangles)*3,'i4');me.loop_triangles.foreach_get('loops',tr)
    P=np.c_[co[:,0],co[:,2],-co[:,1]];N=np.c_[no[:,0],no[:,2],-no[:,1]]
    a=np.c_[(P/4*32767).round(),(N*127).round(),(uv.clip(0,1)*65535).round()].astype('i4');q,inv=np.unique(a,axis=0,return_inverse=True);inv=inv.ravel();c=len(q);assert c<65536,(n,c)
    nn=np.zeros((c,4),'i1');nn[:,:3]=q[:,3:6]
    kop[n]={'n':c,'i':len(tr),'p':bij(np.c_[q[:,:3],np.zeros(c)].astype('<i2')),'o':bij(nn),'t':bij(q[:,6:8].astype('<u2')),'x':bij(inv[tr].astype('<u2'))};print(n,c,len(tr)//3,flush=True)
b=json.dumps(kop).encode();b+=b' '*(-len(b)%4);open(D+'app/gang.bin','wb').write(struct.pack('<I',len(b))+b+data);print('bin',len(b)+len(data),flush=True)
if STAND=='vorm':sys.exit()
def bak(o,n,px,sp,py=None):
    t0=time.time();py=py or px;im=bpy.data.images.new(n,px,py,float_buffer=True,alpha=True)
    for m in o.data.materials:q=m.node_tree.nodes.new('ShaderNodeTexImage');q.image=im;m.node_tree.nodes.active=q
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;S.cycles.samples=sp;S.render.bake.margin=6
    v=o.name.startswith('vloer');bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'} if v else {'DIRECT','INDIRECT','COLOR'})
    a=np.empty(px*py*4,'f');im.pixels.foreach_get(a);np.save(D+n+'.npy',a.reshape(py,px,4)[::-1].astype('f4'));print(n,round(time.time()-t0),'s',flush=True)
    for m in o.data.materials:m.node_tree.nodes.remove(m.node_tree.nodes.active)
omgeving('gang')
E={o.name:o.data.energy for o in gloed}
for o in gloed:o.data.energy=0
# omgeving voor de glans
c=cam((0,-1.9,1.5),(0,0,1.5),24,512,256);c.data.type='PANO';c.data.panorama_type='EQUIRECTANGULAR';S.cycles.samples=64;S.view_settings.view_transform='Standard';S.render.image_settings.file_format='OPEN_EXR';S.render.filepath=D+'omg.exr';bpy.ops.render.render(write_still=True)
i=bpy.data.images.load(D+'omg.exr');a=np.empty(512*256*4,'f');i.pixels.foreach_get(a);np.save(D+'omg.npy',a.reshape(256,512,4)[::-1])
bak(O['deur_v'],'deur_warm',2048,SP);bak(O['blad_v'],'blad_warm',2048,SP);bak(Vd,'vloer_warm',256,SP*4)
O['deur_v'].location.x=O['deur_g'].location.x=O['blad_v'].location.x=O['blad_g'].location.x=200
O['blind_v'].location.x=O['blind_g'].location.x=0;bak(O['blind_v'],'blind_warm',1024,SP)
# gloed van binnen, deur weg
O['blind_v'].location.x=O['blind_g'].location.x=100;O['deur_v'].location.x=O['deur_g'].location.x=0
for l in warm:l.data.energy=0
BOL.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=0;S.world.node_tree.nodes['Background'].inputs[1].default_value=0
for o in gloed:o.data.energy=E[o.name]
bak(O['deur_v'],'deur_gloed',1024,SP)
print('klaar')
