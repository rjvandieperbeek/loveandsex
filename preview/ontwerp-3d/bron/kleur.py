# Zet de renders om naar kleine webp's in hetzelfde messing als de sleutelfoto. Gebruik: python3 kleur.py <map met png's> <map beeld>
import sys,numpy as np
from PIL import Image
A,B=sys.argv[1:3]
def lees(n):return np.asarray(Image.open(f'{A}/{n}.png').convert('RGBA')).astype('float32')/255
def schrijf(n,a,q=86):Image.fromarray((a.clip(0,1)*255).astype('uint8'),'RGBA').save(f'{B}/{n}.webp',quality=q,method=6)
def messing(a,c=1.35):
  k=a[...,:3];l=k.mean(-1,keepdims=True);k=np.clip(l+(k-l)*1.12,0,1)*np.array([.99,1.07,.86]);k=np.clip(k,0,1)
  k=k**c*1.08;return np.dstack([k,a[...,3:]])
for n in('slot','beugel','schotel'):schrijf(n,messing(lees(n)))
a=lees('stam');h=a.shape[0];y=np.linspace(0,1,h)[:,None,None]
g=np.exp(-y*5.5);k=a[...,:3]*np.array([1.12,1.16,1.18])
k=k*(1-g*.55)+np.array([1,.80,.50])*g*.55*(.55+.6*k);k=k*(1-.38*y)
top=(y<.075);k=np.where(top,np.maximum(k,a[...,:3]*np.array([1,.93,.76])),k)
schrijf('stam',np.dstack([k,a[...,3:]]))
i=Image.open(f'{A}/blad.png').convert('RGBA');b=i.getbbox();i=i.crop((0,b[1],i.width,min(i.height,b[1]+330)));i.save(f'{B}/blad.webp',quality=80,method=6);print('blad',i.size)
