# Een kaarsvlam als doorzichtig beeld: heldere kern, oranje rand, blauwe voet. Gebruik: python3 vlam.py uit.webp
import sys,numpy as np
from PIL import Image
W,H=200,480;y,x=np.mgrid[0:H,0:W];t=1-y/H;x=(x-W/2)/(W/2)
u=np.clip((t-.06)/.90,0,1);br=.60*np.sin(np.pi*u**.55)**1.0*(1-.35*u)
d=np.abs(x-.05*np.sin(u*3))/np.maximum(br,1e-3);k=np.clip((1-d)/.38,0,1)*(u>0)*(u<1);k=k*k*(3-2*k)
kern=np.clip(1-d*1.15,0,1)**.8
rood=np.ones_like(t)*255;groen=150+100*np.clip(kern*1.5+.1,0,1);blauw=50+165*np.clip(kern*1.35-.05,0,1)
v=np.clip((.20-t)/.13,0,1);rood=rood*(1-v)+(95+80*kern)*v;groen=groen*(1-v)+(125+60*kern)*v;blauw=blauw*(1-v)+255*v
donker=np.exp(-((t-.17)/.07)**2-(x/.16)**2)*.45
a=k*(1-.55*v)*(1-donker)*np.clip((1-u)*6,0,1)**.5
Image.fromarray(np.dstack([rood,groen,blauw,a*255]).clip(0,255).astype('uint8'),'RGBA').save(sys.argv[1],quality=88,method=6)
