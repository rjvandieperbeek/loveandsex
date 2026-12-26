# Eigen 3D-voorwerpen voor LoveAndSex.nl. Gebruik: python props.py <hart|kaars|sleutel|kaart|tafel|tafel-smal> <uit.png> <breedte> <samples> [hoek]
import bpy,math,sys,json,os
from math import radians as R
from mathutils import Vector
mode,out,wpx,smp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);hoek=float(sys.argv[5]) if len(sys.argv)>5 else -24
P=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hart.json')))
if mode=='hart-model':P['hart']=P['hart'][::2]
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.samples=smp;C.use_denoising=True;C.max_bounces=8;C.sample_clamp_indirect=5
S.render.film_transparent=True;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.filepath=out
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.045,.035,1)
def mat(n,col,rough=.4,metal=0,coat=0,wood=None,bump=0,sss=0):
  m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];i=b.inputs
  i['Base Color'].default_value=(*col,1);i['Roughness'].default_value=rough;i['Metallic'].default_value=metal;i['Coat Weight'].default_value=coat;i['Coat Roughness'].default_value=.08;i['Subsurface Weight'].default_value=sss
  if wood or bump:
    tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');no=t.nodes.new('ShaderNodeTexNoise')
    mp.inputs['Scale'].default_value=wood or (30,30,30);no.inputs['Scale'].default_value=3;no.inputs['Detail'].default_value=9;no.inputs['Distortion'].default_value=1.2
    t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],no.inputs[0])
    if wood:
      r=t.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.32;e[1].position=.7;e[0].color=(*[c*.35 for c in col],1);e[1].color=(*[min(1,c*1.5) for c in col],1)
      t.links.new(no.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],i['Base Color'])
    bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.06;bu.inputs['Distance'].default_value=.01;t.links.new(no.outputs[0],bu.inputs['Height']);t.links.new(bu.outputs[0],i['Normal'])
  return m
def em(col,s):
  m=bpy.data.materials.new('e');m.use_nodes=True;t=m.node_tree;t.nodes.clear();e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=s;u=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(e.outputs[0],u.inputs[0]);return m
def add(o,m,par=None):
  if o.name not in S.collection.objects:S.collection.objects.link(o)
  o.data.materials.append(m)
  if par:o.parent=par
  return o
def lathe(pts,m,loc=(0,0,0),par=None,n=128):
  v=[(r*math.cos(2*math.pi*k/n),r*math.sin(2*math.pi*k/n),z) for r,z in pts for k in range(n)]
  f=[(a*n+k,a*n+(k+1)%n,(a+1)*n+(k+1)%n,(a+1)*n+k) for a in range(len(pts)-1) for k in range(n)]
  me=bpy.data.meshes.new('t');me.from_pydata(v,[],f);me.update()
  for p in me.polygons:p.use_smooth=True
  o=bpy.data.objects.new('t',me);o.location=loc;add(o,m,par);s=o.modifiers.new('s','EDGE_SPLIT');s.split_angle=R(50);return o
def tube(pts,d,m,cyc=False,par=None):
  cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=d;cu.bevel_resolution=8;sp=cu.splines.new('POLY');sp.points.add(len(pts)-1);sp.use_cyclic_u=cyc
  for p,q in zip(sp.points,pts):p.co=(*q,1)
  return add(bpy.data.objects.new('c',cu),m,par)
def plaat(polys,ext,bev,m,s=1,par=None):
  cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=ext;cu.bevel_depth=bev;cu.bevel_resolution=6
  for pts in polys:
    sp=cu.splines.new('POLY');sp.points.add(len(pts)-1);sp.use_cyclic_u=True
    for p,q in zip(sp.points,pts):p.co=(q[0]*s,q[1]*s,0,1)
  return add(bpy.data.objects.new('p',cu),m,par)
def area(loc,doel,sx,sy,e,col):
  l=bpy.data.lights.new('l','AREA');l.shape='RECTANGLE';l.size,l.size_y,l.energy,l.color=sx,sy,e,col
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(doel)-Vector(loc)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o);o.visible_camera=False
def cam(loc,look,lens,asp,dof=None,f=2.8):
  c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();S.camera=o
  S.render.resolution_x,S.render.resolution_y=wpx,int(wpx*asp)
  if dof:c.dof.use_dof=True;c.dof.focus_distance=dof;c.dof.aperture_fstop=f
def leeg(rot=(0,0,0),loc=(0,0,0)):
  o=bpy.data.objects.new('g',None);S.collection.objects.link(o);o.rotation_euler=[R(a) for a in rot];o.location=loc;return o
goud=mat('goud',(.86,.55,.22),.16,1);oud=mat('oud',(.72,.43,.16),.28,1,bump=1);was=mat('was',(.93,.80,.62),.42,sss=.5)
def kaars(x=0,y=0,h=.15,s=1,licht=2.2):
  g=leeg(loc=(x,y,0));g.scale=(s,)*3
  lathe([(0,0),(.05,0),(.056,.004),(.057,.008),(.052,.010),(.047,.006),(.016,.007),(.010,.014),(.008,.03),(.013,.036),(.013,.042),(.008,.048),(.009,.056),(.019,.062),(.019,.078),(.0165,.078),(.0165,.066),(0,.066)],goud,par=g)
  lathe([(0,.066),(.0135,.066),(.0132,.07+h),(.0118,.074+h),(.007,.071+h),(0,.070+h)],was,par=g)
  tube([(0,0,.069+h),(.0006,0,.076+h),(.0016,0,.081+h)],.0009,mat('lont',(.02,.01,.01),.9),par=g)
  lathe([(.0058*math.sin(math.pi*min(1,(k/30)**.62))**1.15*(1-.25*k/30),.040*k/30) for k in range(31)],em((1,.40,.09),5.5),(.001,0,.074+h),g)
  l=bpy.data.lights.new('p','POINT');l.energy=licht;l.color=(1,.55,.24);l.shadow_soft_size=.012;o=bpy.data.objects.new('p',l);o.location=(x,y-.01*s,(.105+h)*s);S.collection.objects.link(o)
def kop(x,y):
  g=leeg((0,0,-28),(x,y,0));gl=mat('gl',(.13,.025,.06),.12,coat=1);
  lathe([(0,.004),(.035,.004),(.04,.0),(.045,.003),(.07,.011),(.077,.015),(.0765,.0175),(.068,.0145),(.04,.008),(0,.008)],gl,par=g);lathe([(.0745,.0165),(.077,.0165),(.0772,.0178),(.0745,.0178)],goud,par=g)
  lathe([(0,.012),(.022,.012),(.025,.009),(.027,.012),(.036,.026),(.043,.047),(.0455,.068),(.0445,.0695),(.043,.068),(.0405,.047),(.034,.028),(.024,.016),(0,.015)],gl,par=g);lathe([(.0445,.0685),(.0458,.067),(.0462,.069),(.045,.0707),(.0435,.0695),(.0445,.0685)],goud,par=g)
  lathe([(0,.0605),(.030,.0605),(.0415,.0600),(.0425,.0612)],mat('koffie',(.20,.085,.03),.18,coat=.6),par=g)
  h=plaat([P['hart']],.0002,.0002,mat('melk',(.80,.60,.40),.35),.00085,g);h.location=(0,0,.0612);h.rotation_euler=(0,0,R(20))
  tube([(.0395+.026*math.sin(t)**.8 if 0<t<math.pi else .0395,0,.040+.017*math.cos(t)) for t in [math.pi*k/24 for k in range(25)]],.0036,gl,par=g)
def lichten(k=1):
  area((-.7,-.8,.9),(0,0,.05),.7,.7,9*k,(1,.78,.55));area((.8,.5,.5),(0,0,.08),.25,.9,9*k,(1,.55,.28));area((-.7,.7,.35),(0,0,.08),.2,.8,6*k,(.85,.38,.5));area((.2,-1,.25),(0,0,.05),.5,.12,1.6*k,(1,.8,.6))
def bol(H=.036,sch=.0046,n=(13 if mode=='hart-model' else 44)):
  o=P['hart'];cx,cy=0,3.5;N=len(o);v=[];f=[]
  for kant in(1,-1):
    b=len(v)
    for k in range(1,n+1):
      t=math.sin(math.pi/2*k/n)
      z=H*(1-t**2.6)**.62 if k<n else 0
      v+=[((cx+(x-cx)*t)*sch,(cy+(y-cy)*t)*sch,kant*(z+.004)) for x,y in o]
    v.append((cx*sch,cy*sch,kant*(H+.004)));m=len(v)-1
    for i in range(N):
      j=(i+1)%N;f.append((m,b+i,b+j)[::kant])
      for k in range(n-1):f.append((b+k*N+i,b+(k+1)*N+i,b+(k+1)*N+j,b+k*N+j)[::kant])
  a,b=(n-1)*N,(n-1)*N+n*N+1
  for i in range(N):j=(i+1)%N;f.append((a+i,b+i,b+j,a+j))
  me=bpy.data.meshes.new('bol');me.from_pydata(v,[],f);me.update();me.validate()
  import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
  return me
def hartje(par):
  h=add(bpy.data.objects.new('h',bol()),goud,par)
  sm=h.modifiers.new('sm','SMOOTH');sm.factor=.5;sm.iterations=5
  k=plaat([P['gat']],.1,0,oud,.0046);bpy.context.view_layer.objects.active=k;k.select_set(True);bpy.ops.object.convert(target='MESH');k=bpy.context.object;k.parent=par;k.hide_render=True;k.hide_viewport=False;k.display_type='WIRE'
  b=h.modifiers.new('b','BOOLEAN');b.object=k;b.operation='DIFFERENCE';b.solver='EXACT'
  bv=h.modifiers.new('bv','BEVEL');bv.width=.0028;bv.segments=2 if mode=='hart-model' else 4;bv.limit_method='ANGLE';bv.angle_limit=R(50)
  for p in h.data.polygons:p.use_smooth=True
  h.modifiers.new('n','WEIGHTED_NORMAL')
  return h
def omgeving():
  # zacht verloop rondom, zodat goud iets heeft om te weerspiegelen
  t=S.world.node_tree;tc=t.nodes.new('ShaderNodeTexCoord');sp=t.nodes.new('ShaderNodeSeparateXYZ');c=t.nodes.new('ShaderNodeValToRGB');bg=t.nodes['Background']
  t.links.new(tc.outputs['Generated'],sp.inputs[0]);t.links.new(sp.outputs[2],c.inputs[0]);e=c.color_ramp.elements;e[0].position=.0;e[0].color=(.30,.12,.07,1);e[1].position=.85;e[1].color=(1.0,.66,.38,1)
  m=c.color_ramp.elements.new(.35);m.color=(.20,.075,.05,1);t.links.new(c.outputs[0],bg.inputs[0])
if mode in('hart','hart-model'):
  omgeving();goud=mat('goud2',(.95,.68,.34),.17,1)
  g=leeg((R(0),0,0));g.rotation_euler=(R(84),R(5),R(hoek)) if mode=='hart' else (0,0,0)
  h=hartje(g)
  bodem=plaat([[[x*1.25,(y-1.5)*1.25+1.5] for x,y in P['gat']]],0,0,mat('bodem',(.02,.006,.006),.7),.0046,g);bodem.data.extrude=.006
  r_=tube([(.013*math.cos(t),.013*math.sin(t)+.079,0) for t in [2*math.pi*k/40 for k in range(28 if mode=='hart-model' else 40)]],.0030,goud,True,g)
  if mode=='hart-model':r_.data.bevel_resolution=3
  if mode=='hart-model':
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();V=[];Nn=[];I=[]
    for o in(h,r_):
      me=o.evaluated_get(dg).to_mesh();me.calc_loop_triangles();idx={};
      for t in me.loop_triangles:
        for li in t.loops:
          p=me.vertices[me.loops[li].vertex_index].co;q=me.corner_normals[li].vector;key=(round(p.x*2e4),round(p.y*2e4),round(p.z*2e4),round(q.x*30),round(q.y*30),round(q.z*30))
          if key not in idx:idx[key]=len(V)//3;V+=key[:3];Nn+=[round(c*100) for c in q]
          I.append(idx[key])
      base=len(V)//3
      if o is h:
        first=base;I0=len(I)
      else:
        pass
    json.dump({'p':V,'n':Nn,'i':I,'gat':[[round(x*1.25*.0046,4),round(((y-1.5)*1.25+1.5)*.0046,4)] for x,y in P['gat']]},open(out,'w'),separators=(',',':'));print('verts',len(V)//3,'tris',len(I)//3);sys.exit()
  lichten(1.0);cam((0,-1.0,.03),(0,0,.004),142,1.0)
elif mode=='oud-hart':
  g=leeg((90,0,0));g.rotation_euler=(R(84),R(5),R(hoek))
  plaat([P['hart'],P['gat']],2.6,1.5,goud,.0046,g).data.extrude=.012
  g.children[0].data.bevel_depth=.0075
  pg=[[x*.965,y*.965] for x,y in P['hart']]
  tube([(x*.0046*.80,y*.0046*.80+.002,.0195) for x,y in P['hart']],.0012,oud,True,g)
  r=tube([(.013*math.cos(t),.013*math.sin(t)+.085,0) for t in [2*math.pi*k/64 for k in range(64)]],.0028,goud,True,g)
  lichten(1.1);cam((0,-1.0,.03),(0,0,.004),142,1.0)
elif mode=='kaars':
  kaars(licht=.5);lichten(.8);cam((0,-1.0,.36),(0,0,.125),112,1.15)
elif mode=='kaars-laag':
  kaars(h=.028,licht=.6);lichten(.6);cam((0,-1.0,.30),(0,0,.072),125,.82)
elif mode=='sleutel':
  g=leeg((62,-38,8))
  o=[[x*.62,y*.62] for x,y in P['hart']];i=[[x*.36,y*.36+.4] for x,y in P['hart']]
  omgeving()
  a=tube([(x*.0046*.92,y*.0046*.92,0) for x,y in o],.0068,goud,True,g);a.location=(0,.087,0)
  s=lathe([(0,0),(.0075,0),(.0085,.004),(.0062,.008),(.0062,.014),(.0095,.018),(.0062,.022),(.0056,.03),(.0056,.135),(.0072,.138),(.0072,.146),(.004,.15),(0,.15)],goud,(0,.034,0),g);s.rotation_euler=(R(90),0,0)
  b=[[0,0],[.030,0],[.030,-.012],[.021,-.012],[.021,-.018],[.030,-.018],[.030,-.034],[.012,-.034],[.012,-.026],[0,-.026]]
  c=plaat([b],0,0,goud,1,g);c.data.extrude=.0025;c.data.bevel_depth=.0012;c.location=(.003,-.068,0)
  lichten(.8);cam((0,-1.0,.10),(.0,0,.012),118,1.0)
elif mode=='kaart':
  omgeving();g=leeg((66,14,-20))
  def rr(w,h,r):return [[sx*(w-r)+r*math.cos(t+q),sy*(h-r)+r*math.sin(t+q)] for sx,sy,q in((1,1,0),(-1,1,math.pi/2),(-1,-1,math.pi),(1,-1,1.5*math.pi)) for t in [math.pi/2*k/10 for k in range(11)]]
  def krt(z,rot,x,m1):
    k=leeg((0,0,rot),(x,0,z));k.parent=g
    a=plaat([rr(.062,.092,.009)],0,0,m1,1,k);a.data.extrude=.0008;a.data.bevel_depth=.0004
    for w,h in((.055,.085),(.0525,.0825)):tube([(x,y,.0013) for x,y in rr(w,h,.006)],.0005,goud,True,k)
    b=plaat([P['hart'],P['gat']],0,0,mat('g2',(.80,.48,.17),.42,1),.0015,k);b.data.extrude=.0006;b.data.bevel_depth=.0008;b.location=(0,.002,.0016)
  krt(-.006,17,.022,mat('k2',(.05,.012,.03),.62));krt(0,-4,-.012,mat('k1',(.19,.02,.06),.58))
  lichten(.55);cam((0,-1.0,.12),(0,0,.0),122,1.0)
elif mode in('slot','beugel','stam','schotel'):
  # Maten in beeldpunten van de pagina, gedeeld door 1000. Recht van voren, zodat vensters en cijfers precies op elkaar vallen.
  omgeving()
  def rk(x0,z0,x1,z1,r,n=14):return [[cx+r*math.cos(t+q),cz+r*math.sin(t+q)] for cx,cz,q in((x1-r,z1-r,0),(x0+r,z1-r,math.pi/2),(x0+r,z0+r,math.pi),(x1-r,z0+r,1.5*math.pi)) for t in [math.pi/2*k/n for k in range(n+1)]]
  def orto(b,h,z,hoekje=0):
    d=1.2;cam((0,-d*math.cos(R(hoekje)),z+d*math.sin(R(hoekje))),(0,0,z),50,h/b);S.camera.data.type='ORTHO';S.camera.data.ortho_scale=max(b,h)
  if mode=='slot':
    messing=mat('messing',(.93,.72,.40),.27,1);B=.005
    win=[(-.138,-.063143),(-.056143,.018714),(.025714,.138)]
    g=leeg((90,0,0))
    h=[[x*.00105,y*.00105-.053] for x,y in P['gat']]
    hh=[[x*.00085,y*.00085-.0565] for x,y in P['hart']]
    b=plaat([rk(-.154+B,-.082+B,.154-B,.081-B,.020)]+[rk(x0-B,-.035-B,x1+B,.065+B,.012) for x0,x1 in win],0,B,messing,1,g);b.data.extrude=.014
    rug=plaat([rk(-.145,-.075,.145,.075,.018)],0,0,mat('rug',(.03,.010,.006),.6),1,g);rug.location=(0,0,-.115)
    tube([(x,y,.0190) for x,y in rk(-.1475,-.0755,.1475,.0752,.015)],.0010,oud,True,g)
    k=plaat([[[x*.00092,y*.00092-.0582] for x,y in P['hart']]],.0004,.0030,goud,1,g);k.location=(0,0,.0200)
    kg=plaat([[[x*.00086,y*.00086-.0585] for x,y in P['gat']]],.0006,0,mat('zwart',(.012,.004,.003),.7),1,g);kg.location=(0,0,.0238)
    for x in(-.128,.128):lathe([(0,.0034),(.003,.0030),(.0048,.0012),(.0052,0)],oud,(x,-.0195,-.0565)).rotation_euler=(R(90),0,0)
    trom=mat('trom',(.16,.075,.035),.36,1)
    for x0,x1 in win:
      R0=.056;pr=[]
      for j in range(720):
        t=2*math.pi*j/720;u=math.degrees(math.atan2(math.sin(t),-math.cos(t)))
        pr.append(R0-(.0022*max(0,math.cos(j*2*math.pi/10))**.5 if abs(u)>26 else 0))
      v=[];fs=[]
      for i,xx in enumerate((x0-.004,x1+.004)):v+=[(xx,q*math.cos(2*math.pi*j/720),q*math.sin(2*math.pi*j/720)) for j,q in enumerate(pr)]
      for j in range(720):fs.append((j,(j+1)%720,720+(j+1)%720,720+j))
      me=bpy.data.meshes.new('d');me.from_pydata(v,[],fs);me.update();[setattr(p,'use_smooth',True) for p in me.polygons]
      o=bpy.data.objects.new('d',me);o.location=(0,.056-.004,.015);add(o,trom)
    lichten(1.5);area((0,-.9,.75),(0,0,0),1.2,.16,7,(1,.86,.66));area((-.5,-1.1,-.05),(0,0,0),.10,.9,3,(1,.8,.6));orto(.312,.170,0)
  elif mode=='beugel':
    p=[(-.038,0,-.06)]+[(-.038*math.cos(math.pi*k/40),0,.012+.038*math.sin(math.pi*k/40)*1.0) for k in range(41)]+[(.038,0,-.06)]
    tube(p,.0075,mat('staal',(.95,.76,.46),.16,1));lichten(1.4);area((0,-.9,.75),(0,0,0),1.2,.16,6,(1,.86,.66));orto(.120,.120,0)
  elif mode=='stam':
    w=mat('stam',(.96,.84,.66),.38,sss=.65);w.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(.03,.014,.007);H=.46
    lathe([(.044,-H),(.0445,-.02),(.0452,-.006),(.0440,0),(.0405,.0006),(.0365,-.0035),(.024,-.0085),(.010,-.0095),(0,-.0095)],w)
    for a_,l_,r_ in((-120,.050,.0046),(-55,.026,.0040)):
      c,s_=math.cos(R(a_)),math.sin(R(a_));tube([(.0445*c,.0445*s_,.0-.0015),(.0452*c,.0452*s_,-.006),(.0450*c,.0450*s_,-l_)],r_,w);lathe([(0,-.0060),(.0030,-.0052),(.0050,-.0022),(.0052,.001),(.0046,.006),(0,.007)],w,(.0446*c,.0446*s_,-l_))
    tube([(0,0,-.0095),(.0008,0,.004),(.002,0,.013)],.0013,mat('lont',(.02,.01,.01),.9))
    l=bpy.data.lights.new('p','POINT');l.energy=1.5;l.color=(1,.60,.28);l.shadow_soft_size=.012;o=bpy.data.objects.new('p',l);o.location=(0,-.004,.034);S.collection.objects.link(o)
    lichten(.34);b=.092;h=.40;d=1.2;t=R(13);z=-h/2+.0135;cam((0,-d*math.cos(t),z+d*math.sin(t)),(0,0,z),50,h/b);S.camera.data.type='ORTHO';S.camera.data.ortho_scale=h
  else:
    goud=mat('goud3',(.93,.70,.36),.2,1)
    lathe([(0,0),(.052,0),(.060,.002),(.072,.0075),(.0795,.0125),(.0815,.0145),(.0805,.0165),(.0775,.0155),(.070,.0105),(.058,.0055),(.0505,.0045),(.0505,.0125),(.0490,.0135),(.0475,.0125),(.0475,.004),(0,.004)],goud)
    tube([(.0905+.0115*math.cos(2*math.pi*k/40),0,.017+.0115*math.sin(2*math.pi*k/40)) for k in range(40)],.0028,goud,True)
    ho=lathe([(0,.004),(.0462,.004),(.0462,.020),(0,.020)],goud);ho.is_holdout=True
    l=bpy.data.lights.new('p','POINT');l.energy=.5;l.color=(1,.58,.26);l.shadow_soft_size=.02;o=bpy.data.objects.new('p',l);o.location=(0,-.03,.24);S.collection.objects.link(o)
    lichten(.75);b=.222;h=.075;d=1.2;t=R(13);z=.018;cam((0,-d*math.cos(t),z+d*math.sin(t)),(0,0,z),50,h/b);S.camera.data.type='ORTHO';S.camera.data.ortho_scale=b
elif mode.startswith('tafel') or mode=='blad':
  smal=mode=='tafel-smal'
  hout=mat('hout',(.12,.042,.02),.2,coat=.7,wood=(1.1,11,11))
  bpy.ops.mesh.primitive_cube_add(size=1,location=(0,.03,-.02));o=bpy.context.object;o.scale=(6,.46,.04);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);b=o.modifiers.new('b','BEVEL');b.width=.012;b.segments=5;o.data.materials.append(hout)
  if mode=='blad':
    area((0,-.1,.5),(0,-.05,0),.3,.3,5,(1,.62,.3))
  elif smal:
    kop(.085,-.03);kaars(-.10,.03,.10,.9,1.3)
  else:
    kop(.02,-.05);kaars(-.17,.04,.15,1,1.8);kaars(-.255,.10,.09,.85,1.0)
  area((-.9,-.9,1.0),(0,0,.05),.8,.8,10,(1,.76,.55));area((.75,-.3,.9),(0,0,.05),.3,.6,4,(1,.55,.28));area((0,.9,.7),(0,0,0),2.4,.3,5,(1,.6,.35))
  if smal:cam((0,-1.0,.27),(0,0,.078),84,.56)
  else:cam((0,-1.1,.26),(0,0,.102),36,.33)
bpy.ops.render.render(write_still=True)
