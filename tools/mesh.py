import numpy as np
from scipy.spatial import Delaunay
from scipy.interpolate import PchipInterpolator
from matplotlib.path import Path
# body cross sections: height, half width, half depth, centre z
T=np.array([[0,9,6,-2.5],[-4,13,7.5,-2],[-9,16.2,9.6,-1.2],[-15,17.3,11.2,-.2],[-21,17,11.6,.2],[-30,15.8,10.8,.3],[-41,14.6,10,.4],[-50,15.6,10.4,0],[-60,17.2,11.6,-.8],[-70,17.6,11.8,-1],[-80,17.2,11,-.6],[-90,17,11,-.5]])[::-1]
y0,dy,n=0,.5,170; y=y0-dy*np.arange(n); t=lambda k:PchipInterpolator(T[:,0],T[:,k])(y)
with open('tab.h','w') as f:
  f.write(f'#define TY0 {y0}.f\n#define TDY {dy}f\n#define TN {n}\n')
  for nm,k in(('TA',1),('TB',2),('TC',3)): f.write(f'static const float {nm}[]={{'+','.join(f'{v:.4f}f' for v in t(k))+'};\n')
h=.95
def samp(p,q=None):
  p=np.array(p,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; m=max(2,round(d[-1]/h)); u=np.linspace(0,d[-1],m+1); return np.c_[np.interp(u,d,p[:,0]),np.interp(u,d,p[:,1])]
a=np.radians(33); sh=np.array([22.2,-4.6]); ct=sh+21*np.array([np.cos(a),-np.sin(a)]); cb=ct+18*np.array([-np.sin(a),-np.cos(a)])
th=np.linspace(0,np.pi/2,40)
arm=np.array([26.5,-23.5])
b=lambda p,q,r,m=24:np.array([(1-t)**2*np.array(p)+2*t*(1-t)*np.array(q)+t*t*np.array(r) for t in np.linspace(0,1,m)])
top=np.r_[[[8.6,0]],b(sh-[2.5,-.8],sh,sh+1.8*np.array([np.cos(a),-np.sin(a)])),[ct]]
und=np.r_[[cb],b(arm+[2.2,-1.5],arm+[0,-.3],arm+[-.1,-4]),[[26.5,-72]]]
top,und=samp(top),samp(und); cuff=samp([ct,cb]); hem=samp([[26.5,-72],[0,-72]])
neck=lambda d:samp(np.c_[8.6*np.sin(th)**.85,-d*np.cos(th)**1.0][::1]) # centre to shoulder
R=lambda p:p*[-1,1]
def panel(d):
  nk=neck(d); half=[nk[:-1],top[:-1],cuff[:-1],und[:-1],hem[:-1]]  # centre neck .. centre hem
  tag=[0]*(len(nk)-1)+[1]*(len(top)-1)+[2]*(len(cuff)-1)+[1]*(len(und)-1)+[3]*(len(hem)-1)
  # junction points belong to the seam
  H=np.concatenate(half); tag=np.array(tag); tag[len(nk)-1]=1; i=len(nk)-1+len(top)-1; tag[i]=1; i+=len(cuff)-1; tag[i]=1; i+=len(und)-1; tag[i]=1
  L=R(H)[1:][::-1]; P=np.r_[H,[[0,-72]],L]; return P,np.r_[tag,[3],tag[1:][::-1]]
def fill(P,seed):
  rg=np.random.default_rng(seed); g=[]; s=h*np.sqrt(3)/2
  for j in range(int(75/s)):
    xs=np.arange(-45,45,h)+(j%2)*h/2; g.append(np.c_[xs,np.full(len(xs),1-j*s)])
  g=np.concatenate(g); g=g[Path(P).contains_points(g)]; d=np.min(np.hypot(g[:,None,0]-P[None,:,0],g[:,None,1]-P[None,:,1]),1); g=g[d>h*.62]; g+=rg.uniform(-.08,.08,g.shape); return g
Pf,tf=panel(9.2); Pb,tb=panel(2.2)
If,Ib=fill(Pf,1),fill(Pb,2)
def tri(P,I):
  Q=np.r_[P,I]; t=Delaunay(Q).simplices; c=Q[t].mean(1); t=t[Path(P,closed=False).contains_points(c)]; u,v=Q[t[:,1]]-Q[t[:,0]],Q[t[:,2]]-Q[t[:,0]]; ar=u[:,0]*v[:,1]-u[:,1]*v[:,0]; t=t[abs(ar)>.02]; ar=ar[abs(ar)>.02]; t[ar<0]=t[ar<0][:,::-1]; return t
Tf,Tb=tri(Pf,If),tri(Pb,Ib)
V=[np.c_[Pf,np.where(tf==1,0,1)],np.c_[If,np.ones(len(If))]]; nf=len(Pf)+len(If)
seam={tuple(np.round(p,4)):i for i,(p,t) in enumerate(zip(Pf,tf)) if t==1}; mp=[]; ex=[]
for p,t in zip(Pb,tb):
  if t==1: mp.append(seam[tuple(np.round(p,4))])
  else: mp.append(nf+len(ex)); ex.append([*p,-1])
k=nf+len(ex); mp+=list(range(k,k+len(Ib))); mp=np.array(mp)
V=np.concatenate(V+[np.array(ex),np.c_[Ib,-np.ones(len(Ib))]]); F=np.r_[Tf,mp[Tb][:,::-1]]
# neck loop: front centre -> +x -> back centre -> -x
fr=[i for i,t in enumerate(tf) if t==0]; nN=int((tf==0).sum()+1)//2
A=list(range(nN))+[nN]; ang=lambda i:np.arctan2(1 if V[i,2]>0 else -1 if V[i,2]<0 else 0,V[i,0])
bk=[mp[i] for i,t in enumerate(tb) if t==0]
fr_=sorted([i for i in fr],key=lambda i:V[i,0]); bk_=sorted(bk,key=lambda i:-V[i,0]); sR=[i for i,p in enumerate(Pf) if abs(p[0]-8.6)<1e-6 and abs(p[1])<1e-6][0]; sL=[i for i,p in enumerate(Pf) if abs(p[0]+8.6)<1e-6 and abs(p[1])<1e-6][0]
loop=[sL]+fr_+[sR]+bk_
with open('mesh.bin','wb') as f: np.array([len(V),len(F)],'i4').tofile(f); V.astype('f4').tofile(f); F.astype('i4').tofile(f); np.array([len(loop)]+loop,'i4').tofile(f)
np.savez('mesh.npz',V=V,F=F,loop=loop); print(len(V),len(F),len(loop))

nV=V.copy(); h=2.9
def snap(P,sd):
  from scipy.spatial import cKDTree
  m=(V[:,2]==sd)|(V[:,2]==0); ix=np.where(m)[0]; return ix[cKDTree(V[ix,:2]).query(P)[1]]
E=set()
for P0,I0,T0,sd in((Pf,If,Tf,1),(Pb,Ib,Tb,-1)):
  half=P0
  cum=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[P0,P0[:1]],axis=0).T))]; k=3; bd=P0[::k]; g=[]; q=h*np.sqrt(3)/2
  for j in range(int(75/q)):
    xs=np.arange(-45,45,h)+(j%2)*h/2; g.append(np.c_[xs,np.full(len(xs),-j*q)])
  g=np.concatenate(g); g=g[Path(P0).contains_points(g)]; d=np.min(np.hypot(g[:,None,0]-bd[None,:,0],g[:,None,1]-bd[None,:,1]),1); g=g[d>h*.6]
  t=tri(bd,g); ids=snap(np.r_[bd,g],sd)
  for a,b,c in ids[t]:
    for u,v in((a,b),(b,c),(c,a)):
      if u!=v: E.add((min(u,v),max(u,v)))
E=np.array(sorted(E)); np.savez('mesh.npz',V=V,F=F,loop=loop,E=E); print('coarse',len(np.unique(E)),len(E))
