#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
static int D=1024,M=1023;
static float h[1024*1024],o[1024*1024];
static unsigned s=12345;static float R(){s^=s<<13;s^=s>>17;s^=s<<5;return (s>>8)/16777216.f;}
static float gr(int x,int y,int f,int sd,float dx,float dy){x=(x%f+f)%f;y=(y%f+f)%f;unsigned q=x*374761393u+y*668265263u+sd*974634777u;q=(q^(q>>13))*1274126177u;q^=q>>16;float a=q/4294967296.f*6.2832f;return cosf(a)*dx+sinf(a)*dy;}
static float pn(float x,float y,int f,int sd){int X=floorf(x),Y=floorf(y);float u=x-X,v=y-Y,U=u*u*u*(u*(u*6-15)+10),V=v*v*v*(v*(v*6-15)+10);
 float a=gr(X,Y,f,sd,u,v),b=gr(X+1,Y,f,sd,u-1,v),c=gr(X,Y+1,f,sd,u,v-1),d=gr(X+1,Y+1,f,sd,u-1,v-1);return (a+(b-a)*U+(c-a)*V+(a-b-c+d)*U*V)*1.41f;}
static float H(float x,float y,float*gx,float*gy){int X=floorf(x),Y=floorf(y);float u=x-X,v=y-Y;X&=M;Y&=M;int X1=(X+1)&M,Y1=(Y+1)&M;float a=h[Y*D+X],b=h[Y*D+X1],c=h[Y1*D+X],d=h[Y1*D+X1];*gx=(b-a)*(1-v)+(d-c)*v;*gy=(c-a)*(1-u)+(d-b)*u;return a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+d*u*v;}

static void glatt(){memcpy(o,h,sizeof(float)*D*D);for(int y=0;y<D;y++)for(int x=0;x<D;x++)h[y*D+x]=(4*o[y*D+x]+2*(o[y*D+((x+1)&M)]+o[y*D+((x-1)&M)]+o[((y+1)&M)*D+x]+o[((y-1)&M)*D+x])+o[((y+1)&M)*D+((x+1)&M)]+o[((y-1)&M)*D+((x+1)&M)]+o[((y+1)&M)*D+((x-1)&M)]+o[((y-1)&M)*D+((x-1)&M)])/16;}
static void ero(int N,int st,float er0,int rad){float sum=0;for(int b=-rad;b<=rad;b++)for(int c=-rad;c<=rad;c++)sum+=fmaxf(0,rad+.5f-sqrtf(b*b+c*c));
 for(int i=0;i<N;i++){float x=R()*D,y=R()*D,dx=0,dy=0,sp=1,wa=1,se=0;
  for(int k=0;k<st;k++){float gx,gy,h0=H(x,y,&gx,&gy);int X=(int)floorf(x)&M,Y=(int)floorf(y)&M;float u=x-floorf(x),v=y-floorf(y);
   dx=dx*.12f-gx*.88f;dy=dy*.12f-gy*.88f;float l=sqrtf(dx*dx+dy*dy);if(l<1e-6)break;dx/=l;dy/=l;x+=dx;y+=dy;float q,r,h1=H(x,y,&q,&r),dh=h1-h0;
   float cap=fmaxf(-dh,.02f)*sp*wa*5.f;if(se>cap||dh>0){float dep=dh>0?fminf(dh,se):(se-cap)*.25f;se-=dep;h[Y*D+X]+=dep*(1-u)*(1-v);h[Y*D+((X+1)&M)]+=dep*u*(1-v);h[((Y+1)&M)*D+X]+=dep*(1-u)*v;h[((Y+1)&M)*D+((X+1)&M)]+=dep*u*v;}
   else{float er=fminf((cap-se)*er0,-dh);for(int b=-rad;b<=rad;b++)for(int c=-rad;c<=rad;c++){float w=fmaxf(0,rad+.5f-sqrtf(b*b+c*c))/sum;h[((Y+b)&M)*D+((X+c)&M)]-=er*w;}se+=er;}
   sp=sqrtf(fmaxf(0,sp*sp-dh*3));if(sp>5)sp=5;wa*=.99f;x=fmodf(x+D,D);y=fmodf(y+D,D);}}}
static void hoch(int f,float am){int E=D*2;static float n[1024*1024];for(int y=0;y<E;y++)for(int x=0;x<E;x++){float a,b;n[y*E+x]=2*H(x*.5f,y*.5f,&a,&b)+am*pn((float)x/E*f,(float)y/E*f,f,33+f)+am*.5f*pn((float)x/E*f*2,(float)y/E*f*2,f*2,34+f);}D=E;M=D-1;memcpy(h,n,sizeof(float)*D*D);}
int main(){D=128;M=127;
 for(int y=0;y<D;y++)for(int x=0;x<D;x++){float u=(float)x/D,v=(float)y/D;float wx=pn(u*3,v*3,3,91)*.12f,wy=pn(u*3,v*3,3,92)*.12f,U=u+wx,V=v+wy;
  float t=(1-fabsf(pn(U*3,V*3,3,1))*1.5f)*1.f+pn(U*3,V*3,3,7)*.5f+(1-fabsf(pn(U*7,V*7,7,2))*1.4f)*.42f+pn(U*14,V*14,14,3)*.2f+pn(U*28,V*28,28,4)*.12f;h[y*D+x]=t*27;}
 ero(2500,60,.2f,1);hoch(32,1.6f);ero(13000,70,.2f,1);hoch(64,1.7f);ero(60000,80,.16f,2);hoch(128,1.4f);ero(230000,90,.12f,2);glatt();
 float lo=1e9,hi=-1e9;for(int i=0;i<D*D;i++){if(h[i]<lo)lo=h[i];if(h[i]>hi)hi=h[i];}
 FILE*f=fopen("b.raw","wb");fwrite(h,4,D*D,f);fclose(f);printf("%f %f\n",lo,hi);}
