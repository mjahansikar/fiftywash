import numpy as np,base64
from skimage.measure import marching_cubes
m=np.load('mesh.npz'); V,F,E,loop=m['V'],m['F'],m['E'],m['loop']; n=len(V)
A=np.zeros((n,1)); from scipy.sparse import coo_matrix
e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; e=np.r_[e,e[:,::-1]]; e=np.unique(e,axis=0); W=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)).tocsr(); dg=np.asarray(W.sum(1))
un=np.unique(np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1),axis=0,return_counts=True); bd=np.unique(un[0][un[1]==1]); fre=np.ones((n,1)); fre[bd]=0
def sm(X,k=4):
  for _ in range(k): X=X+fre*.45*(W@X/dg-X)
  return X
out=[]; H=[]
def put(a,t): a=np.ascontiguousarray(a).astype(t); b=a.tobytes(); b+=b'\0'*(-len(b)%4); out.append(b); H.append((t[1:],a.size))
q=lambda X:np.clip(np.round(X*200),-32767,32767)
fa=fre.copy(); fre=fre*(V[:,2:3]!=0); P2=sm(V[:,:2]); fre=fa; put(q(P2),'<i2'); put(V[:,2],'<i1')
for f in('tight','reg','loose'):
  d=np.fromfile(f+'.bin','f4'); put(q(sm(d[:3*n].reshape(-1,3))),'<i2')
  if f=='reg': put(np.round(sm(d[3*n:,None])[:,0].clip(0,1)*255),'<u1')
put(F,'<u2'); put(loop,'<u2'); put(E,'<u2')
b=np.fromfile('body.bin','u1'); nn=np.frombuffer(b[:12],'i4'); G=np.frombuffer(b[12:],'f4').reshape(nn[2],nn[1],nn[0])
v,f,N,_=marching_cubes(G,-.55); v=v[:,::-1]*1.25+np.array([-46,-112,-20]); G2=G
un,inv=np.unique(f,return_inverse=True); v=v[un]; f=inv.reshape(-1,3)
c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); 
if (c*(v[f].mean(1)-[0,0,0])).sum()<0: f=f[:,::-1]
put(q(v),'<i2'); put(f,'<u2'); print(H,len(v))
s=base64.b64encode(b''.join(out)).decode()
open('../tee.js','w').write('/* The T-shirt: a sewn pattern draped on a body with cloth physics (tight, regular, loose), plus the body itself. Made data, not for hand editing. */\nwindow.TEE={parts:'+str([list(h) for h in H]).replace("'",'"')+',\nd:"'+s+'"};\n'); print(len(s)/1e6,'MB')
