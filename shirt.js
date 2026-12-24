/* ---------- The 3D shirt ----------
   tee.js holds a real cutting pattern, sewn and draped on a body. Here it is drawn, lit with shadows,
   and kept alive: a lighter cloth mesh swings, stretches and springs back, and carries the fine one with it.
   Scene units: 36 cm. Shoulder at y = 1, hem near y = -1. */
let G3=null;
function build3D(cv){
 const T=THREE,hyp=Math.hypot,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},raw=Uint8Array.from(atob(TEE.d),c=>c.charCodeAt(0)).buffer;let off=0;
 const KIND={i2:Int16Array,i1:Int8Array,u1:Uint8Array,u2:Uint16Array},[pat,side,tight,reg,ao8,loose,idx,loop,cE,bPos,bIdx]=TEE.parts.map(([k,n])=>{const a=new KIND[k](raw,off,n);off+=Math.ceil(a.byteLength/4)*4;return a});
 const n=side.length,Q=1/200,cm=a=>Float32Array.from(a,v=>v*Q);
 const PX=new Float32Array(n),PY=new Float32Array(n);for(let i=0;i<n;i++){PX[i]=pat[2*i]*Q;PY[i]=pat[2*i+1]*Q}
 const FIT=[cm(tight),cm(reg),cm(loose)],rest=new Float32Array(n*3),X=new Float32Array(n*3),N=new Float32Array(n*3),N0=new Float32Array(n*3);
 function normals(P,N){N.fill(0);for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;N[a]+=x;N[a+1]+=y;N[a+2]+=z;N[b]+=x;N[b+1]+=y;N[b+2]+=z;N[c]+=x;N[c+1]+=y;N[c+2]+=z}
  for(let i=0;i<N.length;i+=3){const l=hyp(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}}
 /* light cloth: which fine points it uses, and how each fine point follows its nearest light points */
 const ids=[...new Set(cE)],m=ids.length,cOf=new Map(ids.map((v,i)=>[v,i])),A=new Uint16Array(cE.length/2),B=new Uint16Array(A.length),L=new Float32Array(A.length);for(let e=0;e<A.length;e++){A[e]=cOf.get(cE[2*e]);B[e]=cOf.get(cE[2*e+1])}
 const adj=Array.from({length:n},()=>[]);{const seen=new Set();for(let t=0;t<idx.length;t+=3)for(let k=0;k<3;k++){const a=idx[t+k],b=idx[t+(k+1)%3],key=a<b?a*65536+b:b*65536+a;if(seen.has(key))continue;seen.add(key);const l=hyp(PX[a]-PX[b],PY[a]-PY[b]);adj[a].push(b,l);adj[b].push(a,l)}}
 const near=Array.from({length:n},()=>[]);const D=new Float32Array(n).fill(1e9);
 function ball(src,R,f){const done=[src],heap=[src];D[src]=0;while(heap.length){let bi=0;for(let i=1;i<heap.length;i++)if(D[heap[i]]<D[heap[bi]])bi=i;const v=heap.splice(bi,1)[0],a=adj[v];for(let k=0;k<a.length;k+=2){const d=D[v]+a[k+1],w=a[k];if(d<R&&d<D[w]-1e-4){if(D[w]>1e8)done.push(w);D[w]=d;heap.push(w)}}}for(const v of done){f(v,D[v]);D[v]=1e9}}
 const R0=4.9;ids.forEach((v,i)=>ball(v,R0,(w,d)=>near[w].push(i,(1-d/R0)**2)));
 const WN=6,WI=new Uint16Array(n*WN),WW=new Float32Array(n*WN);for(let i=0;i<n;i++){const a=near[i],p=[];for(let k=0;k<a.length;k+=2)p.push([a[k],a[k+1]]);p.sort((x,y)=>y[1]-x[1]);let s=0;for(let k=0;k<WN&&k<p.length;k++)s+=p[k][1];for(let k=0;k<WN&&k<p.length;k++){WI[i*WN+k]=p[k][0];WW[i*WN+k]=p[k][1]/(s||1)}}
 const c0=new Float32Array(m*3),cp=new Float32Array(m*3),cv_=new Float32Array(m*3),cq=new Float32Array(m*3),hold=new Float32Array(m),pull=new Float32Array(m);
 ids.forEach((v,i)=>{const y=PY[v],x=Math.abs(PX[v]),arm=x>27?1:0;hold[i]=y>-9&&!arm?1500:arm?170:cl(1500*Math.exp((y+9)/7.5),13,1500)});
 /* materials */
 const U={col:{value:new T.Color()},mel:{value:0},tex:{value:null},rect:{value:new T.Vector4()},side:{value:1},wash:{value:0},meth:{value:0},split:{value:-1},night:{value:0},glow:{value:0},warm:{value:0},ground:{value:new T.Color("#ffc21a")},skin:{value:new T.Color("#c99a78")},tint:{value:new T.Vector3(1,1,1)},worn:{value:0},qon:{value:0},qtex:{value:null},qr:{value:new T.Vector4()},qsd:{value:1},non:{value:0},ntex:{value:null},nr:{value:new T.Vector4()},nsd:{value:1},ton:{value:0},ttex:{value:null},tr:{value:new T.Vector4()},tsd:{value:-1},sel:{value:new T.Vector4()},ssd:{value:0},sm:{value:null},sM:{value:new T.Matrix4()}};
 const LD=new T.Vector3(-.62,.72,.95).normalize();
 const vary=`varying vec3 vP,vN,vW;varying float vA,vK,vD;varying vec2 vU;varying vec4 vS;`;
 const vert=`attribute float ao,part,sd;attribute vec2 pt;uniform mat4 sM;${vary}void main(){vP=vec3(pt,0.);vA=ao;vK=part;vD=sd;vU=uv;vec4 q=modelMatrix*vec4(position,1.);vW=q.xyz;vN=mat3(modelMatrix)*normal;vS=sM*vec4(vW+normalize(vN)*.012,1.);gl_Position=projectionMatrix*viewMatrix*q;}`;
 const lit=`#include <packing>
 uniform float night,warm;uniform vec3 ground,tint,skin;uniform sampler2D sm;${vary}
 float shade(){vec3 p=vS.xyz/vS.w*.5+.5;float a=0.;for(int i=0;i<12;i++){float f=float(i)+.5,r=sqrt(f/12.)*.0085,t=f*2.4;a+=step(p.z-.0045,unpackRGBAToDepth(texture2D(sm,p.xy+vec2(cos(t),sin(t))*r)));}return a/12.;}
 vec3 lit(vec3 n,vec3 v,float ao,float sh){
  vec3 key=mix(mix(vec3(.86,.845,.82),vec3(.95,.72,.45),warm),vec3(.10,.13,.28),night),sky=mix(mix(vec3(.37,.385,.42),vec3(.38,.31,.22),warm),vec3(.05,.06,.12),night);
  float d=dot(n,normalize(vec3(-.62,.72,.95)));vec3 bounce=ground*ground*mix(.20,.03,night);
  vec3 a=mix(bounce,sky,smoothstep(-1.,.8,n.y+.35*n.z))*ao*ao;
  float k=max(0.,(d+.12)/1.12);vec3 o=a+key*k*mix(.10,1.,sh);
  o+=vec3(.20,.21,.24)*max(0.,dot(n,normalize(vec3(.95,.15,.35))))*ao*mix(1.,.35,night)+mix(vec3(0.),vec3(.35,.17,.05),night)*max(0.,dot(n,normalize(vec3(1.,.3,-.1))))*ao;
  return o;}
 vec3 film(vec3 c){c=max(c*tint,0.);vec3 h=1.-exp(-(c-.72)*2.6);c=mix(c,.72+.28*h,step(.72,c));return pow(c,vec3(1./2.2));}`;
 const mat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,extensions:{derivatives:true},vertexShader:vert,fragmentShader:lit+`
 uniform vec3 col;uniform sampler2D tex;uniform vec4 rect;uniform sampler2D qtex,ntex,ttex;uniform vec4 qr,nr,sel,tr;uniform float qon,qsd,non,nsd,ssd,ton,tsd;uniform float worn,side,wash,meth,split,glow,mel;
 float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
 float cr(vec2 p){return ns(p*5.)*.55+ns(p*13.+7.)*.28+ns(p*31.)*.10;}
 float stitch(float d,float t){float w=max(fwidth(d),.0020);return (1.-smoothstep(w*.6,w*1.4,abs(d)))*smoothstep(.12,.28,fract(t*62.))*smoothstep(.97,.82,fract(t*62.));}
 float groove(float d,float w){return 1.-smoothstep(w*.4,w+fwidth(d),abs(d));}
 vec2 loc(vec4 r,float sd){vec2 d=vP.xy-r.xy;if(sd<0.)d.x=-d.x;float ca=cos(r.w),sa=sin(r.w);return vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca)/(2.*r.z)+.5;}
 float in1(vec2 w){return step(0.,w.x)*step(w.x,1.)*step(0.,w.y)*step(w.y,1.);}
 void main(){bool shirt=vK<.5;if(worn>.5&&(shirt?!gl_FrontFacing:(vU.x>.515||vU.x<.005)))discard;float X=abs(vP.x);vec2 k=shirt?vP.xy:vec2(vU.x*1.55,vU.y*.055);
  vec3 n=normalize(vN),v=normalize(cameraPosition-vW);bool in_=!gl_FrontFacing;if(in_)n=-n;
  float W=gl_FragCoord.x>split?wash:0.;vec3 c=pow(col,vec3(2.2));float lum=dot(c,vec3(.3,.59,.11));
  // cloth surface: soft crumple, then the knit itself when close
  vec2 kk=k+vec2(vD>0.?0.:9.,0.);float e=.012,h0=cr(kk);vec3 tx=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-4,0.,0.)),ty=cross(n,tx);
  if(shirt)n=normalize(n-(tx*(cr(kk+vec2(e,0.))-h0)+ty*(cr(kk+vec2(0.,e))-h0))/e*(.009+.020*W));
  vec2 m=k*vec2(300.,235.);float fx=fract(m.x)-.5,fy=fract(m.y+abs(fx)*1.15),fw=max(fwidth(m.x),fwidth(m.y)),near=1.-smoothstep(.12,.42,fw);
  float yarn=(1.-smoothstep(.22,.5,abs(abs(fx)-.25)*2.))*(.55+.45*sin(fy*6.2832)),fib=ns(k*vec2(2600.,1500.))*.6+ns(k*5200.)*.4;float hgt=clamp(yarn*(.82+.36*fib),0.,1.);
  c=mix(c,mix(vec3(lum),vec3(.66,.64,.62),.30),W*.34);
  if(mel>.5){float f=ns(k*vec2(170.,900.))*.5+ns(k*vec2(420.,1900.)+4.)*.5;float am=mix(.10,.34,1.-smoothstep(.25,1.6,fwidth(k.x*170.)));c*=1.+am*(smoothstep(.15,.85,f)*2.-1.);c*=.94+.12*ns(k*vec2(40.,150.));}
  c*=.97+.06*ns(k*120.);c=mix(c,vec3(.75),smoothstep(.94-.10*W,.98,ns(k*70.+3.))*W*.22);
  // print, laid on the flat pattern so it bends and stretches with the cloth
  vec2 u=loc(rect,side);float al=0.;vec3 ink=vec3(0.);vec4 t=texture2D(tex,u);
  if(shirt&&!in_&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&vD*side>.02){al=t.a;ink=pow(t.rgb/max(t.a,.001),vec3(2.2));
   float crk=abs(ns(vP.xy*26.+ns(vP.xy*11.)*3.)-.5)*2.,cw=meth<.5?.05:meth<1.5?.11:0.;al*=mix(1.,smoothstep(0.,.05,crk-cw*W),step(.02,W*cw*9.));
   float wear=meth<.5?.16:meth<1.5?.20:.42;al*=1.-W*wear*(.6+.8*ns(k*70.));ink=mix(ink,vec3(dot(ink,vec3(.33))),W*wear*.5);}
  if(shirt&&!in_){vec2 w=loc(tr,tsd);vec4 q=texture2D(ttex,w)*ton*in1(w)*step(.02,vD*tsd);vec3 nk=pow(q.rgb/max(q.a,.001),vec3(2.2));q.a*=1.-W*.2*(.6+.8*ns(k*70.));c=mix(c,nk,q.a);ink=mix(ink,nk,q.a);al=max(al,q.a);
   w=loc(nr,nsd);q=texture2D(ntex,w)*non*in1(w)*step(.02,vD*nsd);nk=pow(q.rgb/max(q.a,.001),vec3(2.2));q.a*=1.-W*.2*(.6+.8*ns(k*70.));c=mix(c,nk,q.a);ink=mix(ink,nk,q.a);al=max(al,q.a);
   w=loc(qr,qsd);q=texture2D(qtex,w)*qon*in1(w)*step(.02,vD*qsd);nk=pow(q.rgb/max(q.a,.001),vec3(2.2));c=mix(c,nk,q.a);ink=mix(ink,nk,q.a);al=max(al,q.a);}
  float flatInk=meth>1.5?.35:.72;c=mix(c,ink,al*(1.-near*(1.-hgt)*(meth>1.5?.45:.12)));
  c*=mix(1.,.38+.74*hgt,near*(1.-al*flatInk));
  if(ssd!=0.&&shirt&&!in_&&vD*ssd>.02){vec2 w=(loc(sel,ssd)-.5)*2.*sel.z,q=abs(w);float e=max(q.x,q.y)-sel.z,t=q.x>q.y?w.y:w.x;c=mix(c,vec3(.65,.006,.11),(1.-smoothstep(.004,.004+fwidth(e)*1.2,abs(e)))*step(.4,fract(t*22.)));}
  // seams, hems, ribs
  float occ=1.;
  if(shirt){float hem=vP.y+1.,s=((X-.6167)*.8387-(vP.y-.8722)*.5446),cuff=.5833-s;bool arm=X>.735&&vP.y>.08;
   float st=max(stitch(hem-.056,k.x),stitch(hem-.044,k.x+.008));if(arm)st=max(st,max(stitch(cuff-.056,X*.545+vP.y*.839),stitch(cuff-.044,X*.545+vP.y*.839)));
   float gr=max(groove(hem-.062,.004),arm?groove(cuff-.062,.004):0.),eg=max(groove(hem,.010),arm?groove(cuff,.010):0.);occ*=(1.-.22*gr)*(1.-.35*eg);
   float a=(.878-vP.y)/.539,sx=.625+.1055*a*a-.153*a*(1.-a);if(a>-.03&&a<1.){occ*=1.-.42*groove(X-sx,.0045);occ*=1.+.10*groove(X-sx-.012,.008);}
   float nd=vD>0.?.256:.062;float nk=(length(vec2(vP.x/.239,(1.-vP.y)/nd))-1.)*min(.239,nd)*(vD>0.?1.:1.6);if(vP.y>.6){st=max(st,stitch(nk-.012,atan(vP.x,1.-vP.y)*.35));occ*=1.-.30*(1.-smoothstep(0.,.022,nk));}
   c=mix(c,c*(lum>.35?.72:1.7)+.012,st*.75);}
  else{float rb=vU.x*132.,f=1.-smoothstep(.25,.75,fwidth(rb));occ*=1.-.34*f*(.5+.5*cos(rb*6.2832));}
  float ndv=max(dot(n,v),0.),sh=in_?0.:shade();vec3 L=lit(n,v,in_?vA*.55:vA,sh);if(in_)L*=.62;
  c*=L*occ;c+=(c*.6+.016)*pow(1.-ndv,2.6)*(1.-night*.6)*.8*vA;c+=vec3(.012,.012,.013)*max(0.,dot(n,normalize(vec3(-.62,.72,.95))))*sh*(1.-al)*(1.-night*.6); // cotton fuzz at the edges
  c+=al*(meth>.5&&meth<1.5?.05:.012)*pow(max(dot(reflect(-v,n),normalize(vec3(-.5,.75,.8))),0.),12.)*(1.-W)*(1.-night)*sh;
  if(glow>.5)c+=al*night*ink*vec3(.5,1.1,.7)*.9;
  gl_FragColor=vec4(film(c),1.);}`});
 const bmat=new T.ShaderMaterial({uniforms:U,transparent:true,vertexShader:vert,fragmentShader:lit+`void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);vec3 sk=pow(skin,vec3(2.2)),c=sk*lit(n,v,.92,shade())*mix(vec3(1.25,1.08,1.),vec3(1.12,1.1,1.1),step(.3,sk.r));c+=(c*.5+.02)*pow(1.-max(dot(n,v),0.),3.);c+=.05*pow(max(dot(reflect(-v,n),normalize(vec3(-.5,.75,.8))),0.),18.);gl_FragColor=vec4(film(c),smoothstep(-1.95,-1.45,vP.y));}`});
 /* geometry */
 const at=(g,k,a,s,dyn)=>{const b=new T.BufferAttribute(a,s);if(dyn)b.setUsage(T.DynamicDrawUsage);g.setAttribute(k,b);return b},U3=v=>v/36;
 const g=new T.BufferGeometry(),gp=new Float32Array(n*3),pt=new Float32Array(n*2);for(let i=0;i<n;i++){pt[2*i]=PX[i]/36;pt[2*i+1]=1+PY[i]/36}
 const aP=at(g,"position",gp,3,1),aN=at(g,"normal",N,3,1);at(g,"pt",pt,2);at(g,"sd",Float32Array.from(side),1);at(g,"part",new Float32Array(n),1);at(g,"uv",pt,2);at(g,"ao",Float32Array.from(ao8,v=>.12+.88*Math.pow(v/255,.9)),1);g.setIndex(new T.BufferAttribute(idx.slice(),1));g.boundingSphere=new T.Sphere(new T.Vector3(),3);
 /* ribbed collar, swept round the neck opening */
 const NL=loop.length,RN=150,PR=[[.05,-.75],[.30,-.55],[.36,.2],[.33,1.2],[.18,1.75],[-.10,1.85],[-.26,1.4],[-.28,.2],[-.2,-.6]],K=PR.length,rg=new T.BufferGeometry(),rp=new Float32Array((RN+1)*K*3),rn=new Float32Array(rp.length),ru=new Float32Array((RN+1)*K*2),ri=[],ra=new Float32Array((RN+1)*K);
 for(let i=0;i<=RN;i++)for(let j=0;j<K;j++){const q=i*K+j;ru[2*q]=i/RN;ru[2*q+1]=PR[j][1]/2;ra[q]=PR[j][0]<0?.62:j==0?.5:1;if(i<RN){const j2=(j+1)%K,a=q,b=i*K+j2,c=a+K,d=b+K;ri.push(a,c,b,b,c,d)}}
 const rP=at(rg,"position",rp,3,1),rN_=at(rg,"normal",rn,3,1);at(rg,"uv",ru,2);at(rg,"ao",ra,1);at(rg,"part",new Float32Array(ra.length).fill(1),1);at(rg,"sd",new Float32Array(ra.length),1);at(rg,"pt",new Float32Array(ra.length*2),2);rg.setIndex(ri);
 let ln=new Float32Array(NL*3),lm=new Float32Array(NL*3);
 function collar(){const p0=[],nn=[];for(let i=0;i<NL;i++){const v=loop[i]*3;p0.push([X[v],X[v+1],X[v+2]]);nn.push([N[v],N[v+1],N[v+2]])}
  let P=p0,M=nn;for(let r=0;r<4;r++){const s=(A)=>A.map((a,i)=>a.map((v,k)=>(A[(i+NL-1)%NL][k]+2*v+A[(i+1)%NL][k])/4));P=s(P);M=s(M)}
  let cx=0,cz=0;for(const p of P){cx+=p[0]/NL;cz+=p[2]/NL}
  const cat=(A,t)=>{const i=Math.floor(t),f=t-i,q=k=>A[(i+k+NL)%NL],[a,b,c,d]=[q(-1),q(0),q(1),q(2)];return b.map((_,k)=>b[k]+.5*f*(c[k]-a[k]+f*(2*a[k]-5*b[k]+4*c[k]-d[k]+f*(3*(b[k]-c[k])+d[k]-a[k]))))};
  for(let i=0;i<=RN;i++){const t=(i%RN)/RN*NL,p=cat(P,t),q=cat(P,(t+.3)%NL),o=cat(P,(t+NL-.3)%NL);let N1=cat(M,t),l=hyp(...N1);N1=N1.map(v=>v/l);let tx=q[0]-o[0],ty=q[1]-o[1],tz=q[2]-o[2];l=hyp(tx,ty,tz);tx/=l;ty/=l;tz/=l;
   let ex=N1[1]*tz-N1[2]*ty,ey=N1[2]*tx-N1[0]*tz,ez=N1[0]*ty-N1[1]*tx;if(ex*(cx-p[0])+ez*(cz-p[2])<0){ex=-ex;ey=-ey;ez=-ez}ex*=.8;ez*=.8;ey=ey*.8+.42;l=hyp(ex,ey,ez);ex/=l;ey/=l;ez/=l;
   let ox=ey*tz-ez*ty,oy=ez*tx-ex*tz,oz=ex*ty-ey*tx;if(ox*N1[0]+oy*N1[1]+oz*N1[2]<0){ox=-ox;oy=-oy;oz=-oz}
   for(let j=0;j<K;j++){const[r,u]=PR[j],a=PR[(j+1)%K],b=PR[(j+K-1)%K],k=(i*K+j)*3;let nr=a[1]-b[1],nu=-(a[0]-b[0]);const z=hyp(nr,nu);nr/=z;nu/=z;rp[k]=(p[0]+ox*r+ex*u)/36;rp[k+1]=1+(p[1]+oy*r+ey*u)/36;rp[k+2]=(p[2]+oz*r+ez*u)/36;rn[k]=ox*nr+ex*nu;rn[k+1]=oy*nr+ey*nu;rn[k+2]=oz*nr+ez*nu}}
  rP.needsUpdate=rN_.needsUpdate=true}
 /* the body */
 const bg=new T.BufferGeometry(),bn=bPos.length/3,bp=new Float32Array(bPos.length),bt=new Float32Array(bn*2);for(let i=0;i<bn;i++){bp[3*i]=bPos[3*i]*Q/36;bp[3*i+1]=bt[2*i+1]=1+bPos[3*i+1]*Q/36;bp[3*i+2]=bPos[3*i+2]*Q/36}
 at(bg,"position",bp,3);at(bg,"pt",bt,2);for(const[k,s]of[["ao",1],["part",1],["sd",1],["uv",2]])at(bg,k,new Float32Array(bn*s),s);bg.setIndex(new T.BufferAttribute(bIdx.slice(),1));bg.computeVertexNormals();
 /* scene */
 const re=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});re.setClearColor(0,0);
 const sc=new T.Scene(),grp=new T.Group(),me=new T.Mesh(g,mat),ring=new T.Mesh(rg,mat),bo=new T.Mesh(bg,bmat);me.frustumCulled=ring.frustumCulled=bo.frustumCulled=false;grp.add(bo,me,ring);bo.visible=false;sc.add(grp);const cam=new T.PerspectiveCamera(24,1,.05,30),HF=Math.tan(.2094);
 const sT=new T.WebGLRenderTarget(1024,1024,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}),sC=new T.OrthographicCamera(-1.6,1.6,1.6,-1.6,.5,8),dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});U.sm.value=sT.texture;sC.position.copy(LD).multiplyScalar(4);sC.lookAt(0,0,0);sC.updateMatrixWorld();U.sM.value.multiplyMatrices(sC.projectionMatrix,sC.matrixWorldInverse);
 const mkTex=id=>{const t=new T.CanvasTexture(sheet(id));t.premultiplyAlpha=true;t.anisotropy=8;return t};
 /* every layer sits on the flat pattern in cm: x from the middle, y down from the shoulder, h half its width, a degrees, s 1 front or -1 back */
 const LAY={print:["rect","side"],name:["nr","nsd"],code:["qr","qsd"],two:["tr","tsd"],sel:["sel","ssd"]},layer=(k,l)=>{const[a,b]=LAY[k];if(!l)return U[b].value=0;U[a].value.set(l.x/36,1+l.y/36,l.h/36,l.a/57.2958);U[b].value=l.s};
 const PL={front:{x:0,y:-27.9,h:13.5,a:0,s:1},chest:{x:9.7,y:-19.1,h:4.1,a:0,s:1},back:{x:0,y:-23,h:14.4,a:0,s:-1}},place=p=>layer("print",PL[p]);
 const sheet2=(on,tx)=>canvas=>{U[tx].value?.dispose();U[tx].value=null;U[on].value=canvas?1:0;if(!canvas)return;const t=new T.CanvasTexture(canvas);t.premultiplyAlpha=true;t.anisotropy=8;U[tx].value=t},code=sheet2("qon","qtex"),name=sheet2("non","ntex"),two=sheet2("ton","ttex");
 const S={yaw:-.35,ty:-.35,pitch:.02,tp:.02,tgt:new T.Vector3(),tt:new T.Vector3(),dist:5,td:5,fit:5,grab:false,to:new T.Vector3(),move:0};
 /* shape for a size: how roomy it is against the body, and how long */
 const bp0=bp.slice(),JX=17.6,JY=-8.2;
 function bend(P,i,w,d,k,o){if(w<=0||!d)return;const sg=P[i]<0?-1:1,x=sg*P[i]*k-JX,y=(P[i+1]-o)*k-JY,c=Math.cos(d*w),s=Math.sin(d*w);P[i]=sg*(JX+x*c-y*s)/k;P[i+1]=o+(JY+x*s+y*c)/k}
 const rest0=new Float32Array(n*3),V0=(x,y,sd)=>{let b=0,q=1e9;for(let i=0;i<n;i++)if(side[i]==sd){const d=hyp(PX[i]-x,PY[i]-y);if(d<q){q=d;b=i}}return b};
 const KN={neck:V0(0,-9.2,1),hem:V0(0,-72,1),shR:V0(-19,-3.2,0),shL:V0(19,-3.2,0),coR:V0(-39.8,-15.6,0),coL:V0(39.8,-15.6,0),smR:V0(-30.5,-9.8,0),smL:V0(30.5,-9.8,0),ciR:V0(-30.3,-30.4,0),ciL:V0(30.3,-30.4,0)};
 /* where the key points of the shirt sit, in cm, before it is fitted to a photo */
 function points(){const o={};for(const k in KN){const j=KN[k]*3;o[k]=[rest0[j],rest0[j+1]]}for(const[k,y]of[["pit",-29],["waist",-47],["hip",-70.5]]){let a=0,b=0;const Y=k=="hip"?Math.min(o.hem[1]+2,-40):y;for(let i=0;i<n;i++)if(Math.abs(PX[i])<26.6&&Math.abs(rest0[3*i+1]-Y)<1.6){a=Math.min(a,rest0[3*i]);b=Math.max(b,rest0[3*i])}o[k+"R"]=[a,Y];o[k+"L"]=[b,Y]}return o}
 /* bends the whole shirt so that each key point lands on its target (thin-plate spline) */
 function warp(to){const src=points(),K=Object.keys(src),N=K.length,M=[],U2=(x,y)=>{const q=x*x+y*y;return q<1e-9?0:q*Math.log(q)*.5};
  for(let i=0;i<N;i++){const[a,b]=src[K[i]];M.push([...K.map((k,j)=>U2(a-src[k][0],b-src[k][1])+(i==j?6:0)),1,a,b,...to[K[i]]])}for(let q=0;q<3;q++)M.push([...K.map(k=>q?src[k][q-1]:1),0,0,0,0,0]);
  const Z=N+3;for(let i=0;i<Z;i++){let p=i;for(let j=i+1;j<Z;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];for(let j=0;j<Z;j++)if(j!=i){const f=M[j][i]/M[i][i];if(f)for(let k=i;k<Z+2;k++)M[j][k]-=f*M[i][k]}}
  const w=M.map((q,i)=>[q[Z]/q[i],q[Z+1]/q[i]]),zs=cl((to.pitL[0]-to.pitR[0])/(src.pitL[0]-src.pitR[0]),.7,1.4);
  for(let i=0;i<n;i++){const j=3*i,x=rest0[j],y=rest0[j+1];for(let c=0;c<2;c++){let v=w[N][c]+w[N+1][c]*x+w[N+2][c]*y;for(let k=0;k<N;k++)v+=w[k][c]*U2(x-src[K[k]][0],y-src[K[k]][1]);rest[j+c]=v}rest[j+2]=rest0[j+2]*zs}
  settle()}
 let shape="";function fit(ratio,len,arms=[0,0]){const key=ratio.toFixed(3)+len+arms;if(key==shape)return;shape=key;const a=ratio<1.128?0:1,t=a?cl((ratio-1.128)/.172,0,1.15):cl((ratio-1.04)/.088,-.1,1),P=FIT[a],R=FIT[a+1];
  for(let i=0;i<n*3;i++)rest[i]=P[i]+(R[i]-P[i])*t;const ex=len-(a?72+2.2*t:70.6+1.4*t);for(let i=0;i<n;i++)if(Math.abs(PX[i])<26.6)rest[3*i+1]-=ex*cl((-PY[i]-28)/44,0,1);
  for(let i=0;i<n;i++){const x=Math.abs(PX[i]),y=PY[i],a=(-4.4-y)/19.4,sx=y>-24?22.5+3.8*a*a-5.5*a*(1-a):30;let w=ss(-3.5,6,x-sx);if(x<26.7)w*=ss(-24.5,-17,y);bend(rest,3*i,w,arms[rest[3*i]>0?1:0],1,0)}
  bp.set(bp0);for(let i=0;i<bn;i++){const x=Math.abs(bp[3*i]*36),y=(bp[3*i+1]-1)*36;bend(bp,3*i,y<-35&&x<20?0:ss(16.5,21.5,x),arms[bp[3*i]>0?1:0],36,1)}bg.attributes.position.needsUpdate=true;
  rest0.set(rest);if(!S.photo)settle()}
 function settle(){normals(rest,N0);for(let i=0;i<m;i++)for(let k=0;k<3;k++){const v=rest[ids[i]*3+k];cp[3*i+k]+=v-c0[3*i+k];c0[3*i+k]=v}for(let e=0;e<A.length;e++){const a=A[e]*3,b=B[e]*3;L[e]=hyp(c0[a]-c0[b],c0[a+1]-c0[b+1],c0[a+2]-c0[b+2])}write()}
 function write(){for(let i=0;i<n;i++){let x=0,y=0,z=0;for(let k=i*WN,q=k+WN;k<q;k++){const w=WW[k];if(!w)break;const j=WI[k]*3;x+=w*(cp[j]-c0[j]);y+=w*(cp[j+1]-c0[j+1]);z+=w*(cp[j+2]-c0[j+2])}const j=3*i;X[j]=rest[j]+x;X[j+1]=rest[j+1]+y;X[j+2]=rest[j+2]+z;gp[j]=X[j]/36;gp[j+1]=1+X[j+1]/36;gp[j+2]=X[j+2]/36}
  normals(X,N);aP.needsUpdate=aN.needsUpdate=true;collar()}
 /* one frame of cloth: dYaw is how far the shirt was turned, breeze 0..1 */
 let clock=0;function cloth(dt,dYaw,breeze){const SUB=3,h=dt/SUB,G=S.goal,cy=Math.cos(-dYaw/SUB),sy=Math.sin(-dYaw/SUB);let mv=0;
  for(let s=0;s<SUB;s++){clock+=h;for(let i=0;i<m;i++){const j=3*i;let x=cp[j],y=cp[j+1],z=cp[j+2],vx=cv_[j],vy=cv_[j+1],vz=cv_[j+2];
    if(dYaw){const f=hold[i]>1200?0:1,X1=x*cy+z*sy,Z1=-x*sy+z*cy;if(f){x=X1;z=Z1;const q=vx*cy+vz*sy;vz=-vx*sy+vz*cy;vx=q}}
    cq[j]=x;cq[j+1]=y;cq[j+2]=z;const k=hold[i],d=Math.exp(-(2.2+.16*Math.sqrt(k))*h),v=ids[i]*3,b=breeze*(k<150?1:0)*26*Math.sin(clock*2.1+c0[j]*.09+c0[j+1]*.05)*Math.sin(clock*.7+c0[j+1]*.03);
    vx=(vx+(k*(c0[j]-x)+N0[v]*b)*h)*d;vy=(vy+k*1.4*(c0[j+1]-y)*h)*d;vz=(vz+(k*(c0[j+2]-z)+N0[v+2]*b)*h)*d;cp[j]=x+vx*h;cp[j+1]=y+vy*h;cp[j+2]=z+vz*h}
   for(let r=0;r<5;r++){for(let e=0;e<A.length;e++){const a=A[e]*3,b=B[e]*3,dx=cp[a]-cp[b],dy=cp[a+1]-cp[b+1],dz=cp[a+2]-cp[b+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-6,f=(l-L[e])/l*(l>L[e]?.36:.10);cp[a]-=dx*f;cp[a+1]-=dy*f;cp[a+2]-=dz*f;cp[b]+=dx*f;cp[b+1]+=dy*f;cp[b+2]+=dz*f}
    if(S.grab)for(const[i,w,gx,gy,gz,sx=1]of S.pins){const j=3*i;cp[j]+=(gx+S.to.x*sx-cp[j])*w;cp[j+1]+=(gy+S.to.y-cp[j+1])*w;cp[j+2]+=(gz+S.to.z-cp[j+2])*w}}
   for(let i=0;i<m;i++){const j=3*i,v=ids[i]*3,dn=(cp[j]-c0[j])*N0[v]+(cp[j+1]-c0[j+1])*N0[v+1]+(cp[j+2]-c0[j+2])*N0[v+2],gap=bo.visible||S.photo?.2:hold[i]>300?.25:hold[i]>100?1.2:2.6;if(dn<-gap){const f=dn+gap;cp[j]-=N0[v]*f;cp[j+1]-=N0[v+1]*f;cp[j+2]-=N0[v+2]*f}
    for(let k=0;k<3;k++){let q=(cp[j+k]-cq[j+k])/h;q=cl(q,-420,420);cv_[j+k]=q;mv+=Math.abs(q)}}}
  write();return S.move=mv/(m*3*SUB)}
 function still(){cp.set(c0);cv_.fill(0);write()}
 function pin(hit){const v=hit.face.a,P=[];ball(v,7.5,(w,d)=>{const i=cOf.get(w);if(i!=null)P.push([i,(1-d/7.5)**1.5*.85,cp[3*i],cp[3*i+1],cp[3*i+2]])});S.pins=P;S.to.set(0,0,0);S.grab=true}
 /* two hands at the waist, for the stretch demo: S.to.x then pulls the sides apart */
 function hands(){const P=[];for(const sg of[-1,1]){let b=0,q=1e9;for(let i=0;i<n;i++){const d=hyp(PX[i]-sg*26.5,PY[i]+42);if(d<q){q=d;b=i}}ball(b,15,(w,d)=>{const i=cOf.get(w);if(i!=null)P.push([i,(1-d/15)**2*.5,cp[3*i],cp[3*i+1],cp[3*i+2],sg])})}S.pins=P;S.to.set(0,0,0);S.grab=true}
 const spot=(px,py,sd)=>{let b=0,bd=1e9;for(let i=0;i<n;i++)if(side[i]==sd||!side[i]){const d=hyp(PX[i]-px,PY[i]-py);if(d<bd){bd=d;b=i}}return{p:[gp[3*b],gp[3*b+1],gp[3*b+2]],n:[N[3*b],N[3*b+1],N[3*b+2]]}};
 function size(){const r=cv.getBoundingClientRect();re.setPixelRatio(Math.min(devicePixelRatio||1,2));re.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.updateProjectionMatrix();S.fit=Math.max(1.2/HF,1.02/HF/cam.aspect)}
 function paint(){sc.updateMatrixWorld();const b=bo.visible;sc.overrideMaterial=dm;re.setRenderTarget(sT);re.setClearColor(0xffffff,1);re.clear();re.render(sc,sC);re.setRenderTarget(null);re.setClearColor(0,0);sc.overrideMaterial=null;re.render(sc,cam)}
 const AN=new T.Vector3(0,1+JY/36,-.02);
 function onPhoto(on){U.worn.value=on?1:0;bmat.colorWrite=!on;bmat.transparent=!on;bo.renderOrder=on?-1:0;bmat.needsUpdate=true;S.photo=on?S.photo||{x:0,y:0,sx:1,sy:1,roll:0}:null;shape="";bo.visible=!on;if(!on)grp.position.set(0,0,0)}
 /* front and back side by side: the same shirt drawn twice, each in its own half */
 const lens=a=>{if(cam.aspect!=a){cam.aspect=a;cam.updateProjectionMatrix()}},pose=i=>{const r=cv.getBoundingClientRect(),a=r.width/2/r.height;lens(a);cam.position.set(0,-.05,Math.max(1.22/HF,.97/HF/a));cam.lookAt(0,-.05,0);grp.rotation.set(.02,i?Math.PI:0,0)};
 function pair(){const v=re.getSize(new T.Vector2()),w=v.x/2;re.setScissorTest(true);for(const i of[0,1]){pose(i);re.setViewport(i*w,0,w,v.y);re.setScissor(i*w,0,w,v.y);paint()}re.setScissorTest(false);re.setViewport(0,0,v.x,v.y)}
 function draw(){if(S.duo&&!S.photo)return pair();{const r=cv.getBoundingClientRect();if(r.height)lens(r.width/r.height)}cam.position.set(S.tgt.x,S.tgt.y,S.tgt.z+S.dist);cam.lookAt(S.tgt);grp.rotation.set(S.pitch,S.yaw,S.photo?S.photo.roll:0);if(S.photo){const f=S.photo;grp.scale.set(f.sx,f.sy,f.sx);const v=AN.clone().multiply(grp.scale).applyEuler(grp.rotation);grp.position.set(f.x-v.x,f.y-v.y,0)}paint()}
 function shot(out,tex,place_="front",yaw=-.3,back,ground){const pose=cp.slice();cp.set(c0);write();const w=out.width,keep=["qon","non","ton","ssd","worn","mel","tex","side","wash","split","night","warm","meth"].map(k=>[k,U[k].value]),rc=U.rect.value.clone(),gc=U.ground.value.clone(),b=bo.visible,sg=grp.scale.clone(),py=grp.position.clone(),tn=U.tint.value.clone(),as=cam.aspect;U.tint.value.set(1,1,1);
  const live=place_=="live";U.tex.value=tex;U.ssd.value=0;if(!live)U.qon.value=U.non.value=U.ton.value=0;U.worn.value=U.wash.value=U.night.value=U.warm.value=U.meth.value=0;U.split.value=-1;U.mel.value=shot.mel||0;const cc=U.col.value.clone();U.col.value.setStyle(shot.col);U.ground.value.setStyle(ground||"#ffffff");bo.visible=false;grp.scale.set(1,1,1);grp.position.set(0,0,0);if(!live)place(place_);
  re.setPixelRatio(1);re.setSize(w,w,false);cam.aspect=1;cam.updateProjectionMatrix();cam.position.set(0,-.05,1.22/HF);cam.lookAt(0,-.05,0);grp.rotation.set(.03,place_=="back"||live&&U.side.value<0?Math.PI+yaw:yaw,0);paint();
  const c=out.getContext("2d");if(back){c.fillStyle=back;c.fillRect(0,0,w,w)}else c.clearRect(0,0,w,w);c.drawImage(re.domElement,0,0,w,w);
  for(const[k,v]of keep)U[k].value=v;U.col.value.copy(cc);U.rect.value.copy(rc);U.ground.value.copy(gc);bo.visible=b;grp.scale.copy(sg);grp.position.copy(py);U.tint.value.copy(tn);cam.aspect=as;cp.set(pose);write();size();draw()}
 const ray=new T.Raycaster(),hit=e=>{const r=cv.getBoundingClientRect();let X=(e.clientX-r.left)/r.width;if(S.duo&&!S.photo){const i=X<.5?0:1;pose(i);cam.updateMatrixWorld();X=X*2-i}grp.updateMatrixWorld();ray.setFromCamera(new T.Vector2(X*2-1,1-(e.clientY-r.top)/r.height*2),cam);return ray.intersectObject(me)[0]};
 fit(1.128,74);still();
 return{layer,PL,two,name,side,hands,code,points,warp,onPhoto,U,S,re,grp,bo,HF,size,draw,shot,mkTex,place,hit,cloth,still,pin,spot,fit,T}
}
