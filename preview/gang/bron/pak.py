import numpy as np,json,os,cv2
from PIL import Image
from scipy.ndimage import distance_transform_edt as D_,uniform_filter as uf
D=os.environ.get('GANG_MAP','/tmp/gang/');U=D+'app/';S={}
def vul(a):
    l=a.max(-1);m=l<=1e-7;i=D_(m,return_distances=False,return_indices=True);return a[i[0],i[1]]
def zacht(a):l=np.log1p(a*25).astype('f4');return np.expm1(cv2.bilateralFilter(l,7,.15,2.0))/25
def t(n,p,q,f):
    if not os.path.exists(D+n+'.npy'):print('nog niet',n);return
    a=np.nan_to_num(np.load(D+n+'.npy')[...,:3]).astype('f4');a=f(a);s=float(np.percentile(a.max(-1),p));Image.fromarray(((a/s).clip(0,1)**(1/2.2)*255+.5).astype('u1')).save(U+n+'.webp',quality=q,method=6);S[n]=s;print(n,round(s,4),os.path.getsize(U+n+'.webp'))
z=lambda a:zacht(vul(a))
t('deur_warm',99.7,82,z);t('blind_warm',99.7,82,z);t('blad_warm',99.8,86,lambda a:cv2.bilateralFilter(vul(a),5,.02,1.2));t('deur_gloed',99.5,78,z);t('vloer_warm',100,88,lambda a:cv2.GaussianBlur(a,(0,0),3))
v=np.load(D+'vloer.npy');S['vloer']=float(v.max());Image.fromarray(((v/v.max()).clip(0,1)**(1/2.2)*255).astype('u1')).save(U+'vloer.webp',quality=84,method=6)
json.dump(S,open(U+'schaal.json','w'));print(S)
