// XPBD cloth: a sewn T-shirt draped on a body. cm units, y=0 at the high point shoulder.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef float f;
#include "tab.h"
static inline f smin(f a,f b,f k){f h=fmaxf(k-fabsf(a-b),0)/k;return fminf(a,b)-h*h*k*.25f;}
static inline f cap(f x,f y,f z,f ax,f ay,f az,f bx,f by,f bz,f r1,f r2){f dx=bx-ax,dy=by-ay,dz=bz-az,t=((x-ax)*dx+(y-ay)*dy+(z-az)*dz)/(dx*dx+dy*dy+dz*dz);t=t<0?0:t>1?1:t;f u=x-ax-dx*t,v=y-ay-dy*t,w=z-az-dz*t;return sqrtf(u*u+v*v+w*w)-(r1+(r2-r1)*t);}
static f ANG=.70f,CY=1,SY=0,LN=0;
f body(f x,f y,f z){f x_=x*CY-z*SY;z=x*SY+z*CY;x=x_-LN*(y<-20?(-20-y)/50:0);f X=fabsf(x);f ty=(TY0-y)/TDY;ty=ty<0?0:ty>TN-2?TN-2:ty;int i=ty;f u=ty-i,a=TA[i]*(1-u)+TA[i+1]*u,b=TB[i]*(1-u)+TB[i+1]*u,c=TC[i]*(1-u)+TC[i+1]*u;
 f p=powf(powf(X/a,2.3f)+powf(fabsf(z-c)/b,2.3f),1/2.3f);f d=(p-1)*fminf(a,b);if(y>-4)d=fmaxf(d,(y+4)*.8f);if(y<-80)d=smin(1e3,-smin(-d,-(-80-y),4),1);
 d=smin(d,cap(X,y,z,0,-9,-3,17,-7.2f,-1.5f,6.5f,5.2f),5);            // trapezius to shoulder
 d=smin(d,cap(X,y,z,0,-6,-2.5f,0,7,.5f,6.6f,6.1f),5);                 // neck
 d=smin(d,cap(X,y,z,4,-16,7,10.5f,-17.5f,6.2f,5.6f,5.4f),6);          // chest
 f AN=ANG+(x>0?.05f:-.05f)*(ANG-.7f)*2;f ca=cosf(AN),sa=sinf(AN);f sx=17.6f,sy=-8.2f,sz=-.8f,ex=sx+29*ca,ey=sy-29*sa,ez=sz-1.f;f a2=AN+.05f,wx=ex+25*cosf(a2)*.96f,wy=ey-25*sinf(a2)*.96f,wz=ez+6;
 f arm=cap(X,y,z,sx,sy,sz,ex,ey,ez,5.7f,4.1f);arm=smin(arm,cap(X,y,z,ex,ey,ez,wx,wy,wz,4.2f,2.9f),2);arm=smin(arm,cap(X,y,z,wx,wy,wz,wx+11*cosf(a2),wy-11*sinf(a2),wz+3,3.3f,2.4f),2);
 d=smin(d,arm,3.2f);
 d=smin(d,(sqrtf(X*X/(7.6f*7.6f)+(y-17)*(y-17)/(11.8f*11.8f)+(z-2.2f)*(z-2.2f)/(9.6f*9.6f))-1)*7.6f,2.5f);
 d=smin(d,cap(X,y,z,8.6f,-74,-.3f,9.6f,-124,.5f,9.2f,6.2f),3);return d;}
static unsigned rs=1;static f rnd(){rs=rs*1664525u+1013904223u;return (rs>>8)/16777216.f;}
int main(int c,char**v){
 if(!strcmp(v[1],"body")){ANG=1.19f;f lo[3]={-46,-112,-20},h=1.25f;int n[3]={74,115,34};fwrite(n,4,3,stdout);for(int k=0;k<n[2];k++)for(int j=0;j<n[1];j++)for(int i=0;i<n[0];i++){f d=body(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);fwrite(&d,4,1,stdout);}return 0;}
 FILE*F=fopen(v[1],"rb");int n,m;fread(&n,4,1,F);fread(&m,4,1,F);f*P=malloc(n*12);int*T=malloc(m*12);fread(P,12,n,F);fread(T,12,m,F);int nl;fread(&nl,4,1,F);int*lp=malloc(nl*4);fread(lp,4,nl,F);fclose(F);char*nk=calloc(n,1);for(int i=0;i<nl;i++)nk[lp[i]]=1;f fx=atof(v[2]),fy=atof(v[3]);
 f*x=calloc(n,12),*q=calloc(n,12),*vel=calloc(n,12);f*R=malloc(n*8);
 for(int i=0;i<n;i++){f X=P[3*i]*fx,Y=P[3*i+1]*fy,s=P[3*i+2];R[2*i]=X;R[2*i+1]=Y;f z=0;if(s!=0){while(z<32&&body(X,Y,s*z)<.7f)z+=.3f;}x[3*i]=X+.05f*(rnd()-.5f);x[3*i+1]=Y+.6f;x[3*i+2]=s*(z+.3f*rnd());}
 // edges and bends
 typedef struct{int a,b,o;}E;E*e=malloc(m*3*sizeof(E));int ne=0;for(int t=0;t<m;t++)for(int k=0;k<3;k++){int a=T[3*t+k],b=T[3*t+(k+1)%3],o=T[3*t+(k+2)%3];e[ne++]=(E){a<b?a:b,a<b?b:a,o};}
 int cmp(const void*p,const void*r){const E*a=p,*b=r;return a->a!=b->a?a->a-b->a:a->b-b->b;}qsort(e,ne,sizeof(E),cmp);
 int*A=malloc(ne*8),*B=malloc(ne*8),nc=0;f*L=malloc(ne*8),*W=malloc(ne*8);
 for(int i=0;i<ne;i++){f dx,dy;int a=e[i].a,b=e[i].b;if(!i||e[i-1].a!=a||e[i-1].b!=b){dx=R[2*a]-R[2*b];dy=R[2*a+1]-R[2*b+1];A[nc]=a;B[nc]=b;L[nc]=sqrtf(dx*dx+dy*dy)*(nk[a]&&nk[b]?.86f/fx:1);W[nc++]=nk[a]&&nk[b]?0:2e-7f;}
  else{a=e[i-1].o;b=e[i].o;f sa=P[3*a+2],sb=P[3*b+2];dx=R[2*a]-R[2*b];dy=R[2*a+1]-R[2*b+1];f l=sqrtf(dx*dx+dy*dy);if(sa*sb<0){l=1.55f;} A[nc]=a;B[nc]=b;L[nc]=l;W[nc++]=sa*sb<0?2e-3f:1.1e-3f;}}
 for(int i=nc-1;i>0;i--){int j=rnd()*(i+1);if(j>i)j=i;int t=A[i];A[i]=A[j];A[j]=t;t=B[i];B[i]=B[j];B[j]=t;f u=L[i];L[i]=L[j];L[j]=u;u=W[i];W[i]=W[j];W[j]=u;}
 #define HS 65536
 int*hd=malloc(HS*4),*nx=malloc(n*4);const f md=.75f;
 int fr=600,sub=10;f dt=1.f/60/sub;
 for(int g=0;g<fr;g++){f t=(g-60)/170.f;t=t<0?0:t>1?1:t;t=t*t*(3-2*t);ANG=.70f+.49f*t;{f u=(g-190)/200.f;u=u<0?0:u>1?1:u;f y=.42f*sinf(u*9.42f)*(1-u*.5f);CY=cosf(y);SY=sinf(y);LN=4.5f*sinf(u*6.283f)*(1-u*.3f);}
  for(int s=0;s<sub;s++){f damp=g<300?.9992f:.997f;for(int i=0;i<3*n;i++){q[i]=x[i];if(i%3==1)vel[i]-=981*dt;vel[i]*=damp;f l=vel[i];l=l>250?250:l<-250?-250:l;vel[i]=l;x[i]+=l*dt;}
   for(int k=0;k<nc;k++){int a=3*A[k],b=3*B[k];f dx=x[a]-x[b],dy=x[a+1]-x[b+1],dz=x[a+2]-x[b+2],l=sqrtf(dx*dx+dy*dy+dz*dz)+1e-9f;if(W[k]>1e-5f&&l>L[k])continue;f al=W[k]/(dt*dt)*.01f,lam=(l-L[k])/(2+al)/l;dx*=lam;dy*=lam;dz*=lam;x[a]-=dx;x[a+1]-=dy;x[a+2]-=dz;x[b]+=dx;x[b+1]+=dy;x[b+2]+=dz;}
   if(s%2==0){memset(hd,-1,HS*4);
    #define HH(a,b,c) (((unsigned)(a)*73856093u^(unsigned)(b)*19349663u^(unsigned)(c)*83492791u)&(HS-1))
    for(int i=0;i<n;i++){int h=HH((int)floorf(x[3*i]),(int)floorf(x[3*i+1]),(int)floorf(x[3*i+2]));nx[i]=hd[h];hd[h]=i;}
    for(int i=0;i<n;i++){int X=floorf(x[3*i]),Y=floorf(x[3*i+1]),Z=floorf(x[3*i+2]);for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int d=-1;d<2;d++)for(int j=hd[HH(X+a,Y+b,Z+d)];j>=0;j=nx[j])if(j>i){f dx=x[3*i]-x[3*j],dy=x[3*i+1]-x[3*j+1],dz=x[3*i+2]-x[3*j+2],l=dx*dx+dy*dy+dz*dz;if(l>md*md||l<1e-8f)continue;f rx=R[2*i]-R[2*j],ry=R[2*i+1]-R[2*j+1];if(rx*rx+ry*ry<4)continue;l=sqrtf(l);f w=(md-l)*.5f/l;x[3*i]+=dx*w;x[3*i+1]+=dy*w;x[3*i+2]+=dz*w;x[3*j]-=dx*w;x[3*j+1]-=dy*w;x[3*j+2]-=dz*w;}}}
   for(int i=0;i<n;i++){f*p=x+3*i;f d=body(p[0],p[1],p[2]);if(d<.35f){f e=.15f,gx=body(p[0]+e,p[1],p[2])-d,gy=body(p[0],p[1]+e,p[2])-d,gz=body(p[0],p[1],p[2]+e)-d,l=sqrtf(gx*gx+gy*gy+gz*gz)+1e-6f,w=.35f-d;if(w>.6f)w=.6f;gx/=l;gy/=l;gz/=l;p[0]+=gx*w;p[1]+=gy*w;p[2]+=gz*w;f ux=p[0]-q[3*i],uy=p[1]-q[3*i+1],uz=p[2]-q[3*i+2],nn=ux*gx+uy*gy+uz*gz;ux-=nn*gx;uy-=nn*gy;uz-=nn*gz;f ul=sqrtf(ux*ux+uy*uy+uz*uz)+1e-9f,fr_=fminf(1,.35f*w/ul);p[0]-=ux*fr_;p[1]-=uy*fr_;p[2]-=uz*fr_;}}
   for(int i=0;i<3*n;i++)vel[i]=(x[i]-q[i])/dt;}
  if(g%130==129){double k=0;for(int i=0;i<3*n;i++)k+=vel[i]*vel[i];fprintf(stderr,"%d v=%.2f\n",g,sqrt(k/n));}}
 // ambient occlusion on a voxel copy of the cloth
 F=fopen(v[4],"wb");fwrite(x,12,n,F);
 int S=128;f vx=.95f;unsigned char*G=calloc(S*S*S,1);
 #define VI(a,b,c) ((c)*S*S+(b)*S+(a))
 for(int t=0;t<m;t++)for(int u=0;u<=3;u++)for(int w=0;u+w<=3;w++){f a=u/3.f,b=w/3.f,p[3];for(int k=0;k<3;k++)p[k]=x[3*T[3*t]+k]*(1-a-b)+x[3*T[3*t+1]+k]*a+x[3*T[3*t+2]+k]*b;int X=p[0]/vx+64,Y=(p[1]+40)/vx+64,Z=p[2]/vx+64;if(X>=0&&Y>=0&&Z>=0&&X<S&&Y<S&&Z<S)G[VI(X,Y,Z)]=1;}
 f*N=calloc(n,12);for(int t=0;t<m;t++){int a=3*T[3*t],b=3*T[3*t+1],d=3*T[3*t+2];f u[3],w[3];for(int k=0;k<3;k++){u[k]=x[b+k]-x[a+k];w[k]=x[d+k]-x[a+k];}f nn[3]={u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]};for(int k=0;k<3;k++){N[a+k]+=nn[k];N[b+k]+=nn[k];N[d+k]+=nn[k];}}
 f*ao=malloc(n*4);for(int i=0;i<n;i++){f*p=x+3*i,*o=N+3*i;f l=sqrtf(o[0]*o[0]+o[1]*o[1]+o[2]*o[2])+1e-9f;for(int k=0;k<3;k++)o[k]/=l;f hit=0;int R_=96;for(int r=0;r<R_;r++){f d[3];do{for(int k=0;k<3;k++)d[k]=rnd()*2-1;}while(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]>1);f dl=sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]);f s=0;for(int k=0;k<3;k++){d[k]=d[k]/dl+o[k];s+=d[k]*d[k];}s=sqrtf(s)+1e-6f;for(f z=2.2f;z<28;z+=.7f){int X=(p[0]+o[0]*.6f+d[0]/s*z)/vx+64,Y=(p[1]+40+o[1]*.6f+d[1]/s*z)/vx+64,Z=(p[2]+o[2]*.6f+d[2]/s*z)/vx+64;if(X<0||Y<0||Z<0||X>=S||Y>=S||Z>=S)break;if(G[VI(X,Y,Z)]){hit+=1-z/34;break;}}}ao[i]=1-hit/R_;}
 fwrite(ao,4,n,F);fclose(F);return 0;}
