// 大自然の映像：1枚の画面を光線で描くシェーダー（山・湖・雲・オーロラ・星）
export const VERT = `#version 300 es
in vec2 aPos; void main(){ gl_Position=vec4(aPos,0.,1.); }`;

export const SCENE = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D;
out vec4 o;
uniform vec2 uRes; uniform vec2 uJit; uniform float uT; uniform float uSeed; uniform float uW;
uniform vec3 uCam; uniform vec3 uTgt; uniform float uRoll; uniform float uFocal;
uniform vec3 uSun; uniform vec3 uSunCol; uniform float uSunDisk;
uniform vec3 uZen; uniform vec3 uHor; uniform vec3 uHorSun; uniform vec3 uGlow;
uniform float uStars; uniform float uAur;
uniform vec4 uCl; uniform vec3 uClOff; uniform float uClScale; uniform float uClSteps; uniform float uClStep;
uniform vec3 uFog; uniform float uGod; uniform float uMist;
uniform float uWL; uniform vec3 uAmb; uniform float uSnow; uniform float uCirrus; uniform float uBirds; uniform float uCsh;
uniform sampler3D uN3;

const float PI=3.14159265;
const float TMAX=90.;
const float HMAX=7.2;

// ---------- 乱数とノイズ（整数で作るので、どの機械でも同じ形になる）
float h21(ivec2 p){ uvec2 q=uvec2(p)*uvec2(1597334677U,3812015801U); uint n=(q.x^q.y)*1597334677U; return float(n)*(1./4294967295.); }
float h31(ivec3 p){ uvec3 q=uvec3(p)*uvec3(1597334677U,3812015801U,2798796415U); uint n=(q.x^q.y^q.z)*1597334677U; return float(n)*(1./4294967295.); }
// ちらし用の乱数（規則的な模様が出ないよう、よく混ぜる）
float hd(ivec3 p){ uvec3 q=uvec3(p); uint n=q.x*1664525U+q.y*22695477U+q.z*747796405U+2891336453U; n^=n>>16; n*=2246822519U; n^=n>>13; n*=3266489917U; n^=n>>16; return float(n)*(1./4294967295.); }
vec3 noised(vec2 x){
  vec2 i=floor(x); vec2 f=x-i; ivec2 ip=ivec2(i);
  vec2 u=f*f*f*(f*(f*6.-15.)+10.); vec2 du=30.*f*f*(f*(f-2.)+1.);
  float a=h21(ip), b=h21(ip+ivec2(1,0)), c=h21(ip+ivec2(0,1)), d=h21(ip+ivec2(1,1));
  return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y, du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));
}
float noise(vec2 x){
  vec2 i=floor(x); vec2 f=x-i; ivec2 ip=ivec2(i); vec2 u=f*f*(3.-2.*f);
  return mix(mix(h21(ip),h21(ip+ivec2(1,0)),u.x), mix(h21(ip+ivec2(0,1)),h21(ip+ivec2(1,1)),u.x), u.y);
}
const mat2 M2=mat2(0.8,-0.6,0.6,0.8);
float fbm(vec2 p){ float a=0.,b=.5; for(int i=0;i<5;i++){ a+=b*noise(p); p=M2*p*2.03; b*=.5; } return a; }
float fbm3(vec2 p){ float a=0.,b=.5; for(int i=0;i<3;i++){ a+=b*noise(p); p=M2*p*2.03; b*=.5; } return a; }
float n3(vec3 p){ vec3 i=floor(p); vec3 f=p-i; f=f*f*(3.-2.*f); return textureLod(uN3,(i+f+.5)/64.,0.).r; }

// ---------- 地形
float shapeH(vec2 p, float a){
  float r=length(p);
  float m=smoothstep(1.3,4.8,r);
  float ring=exp(-(r-6.2)*(r-6.2)/8.);
  float x=clamp((a-0.30)/1.2,0.,1.22);
  float h=3.3*pow(x,1.6);          // 谷は平らに、峰はとがらせる
  return 0.16*m+h*mix(0.07,1.,m)*(1.+0.55*ring);
}
#define TERR(NAME,OCT) float NAME(vec2 p){ vec2 x=p*0.21+vec2(3.7,1.3); float a=0.,b=1.; vec2 d=vec2(0.); for(int i=0;i<OCT;i++){ vec3 n=noised(x); d+=n.yz; a+=b*n.x/(1.+dot(d,d)); b*=.5; x=M2*x*2.; } return shapeH(p,a); }
TERR(terL,7)
TERR(terM,4)
TERR(terH,12)

float march(vec3 ro, vec3 rd, float tmin, float tmax, int steps){
  float t=tmin, lt=tmin, lh=1.;
  for(int i=0;i<steps;i++){
    vec3 p=ro+rd*t;
    if(p.y>HMAX && rd.y>=0.) return TMAX+1.;
    float h=p.y-terL(p.xz);
    if(h<0.0008*t){ t=mix(lt,t,clamp(lh/(lh-h+1e-5),0.,1.)); return t; }
    lt=t; lh=h;
    t+=max(0.30*h,0.0011*t);
    if(t>tmax) return TMAX+1.;
  }
  return t;
}
float shadow(vec3 p, vec3 l){
  float res=1., t=0.03;
  for(int i=0;i<60;i++){
    vec3 q=p+l*t; float h=q.y-terM(q.xz);
    res=min(res,10.*h/t);
    if(res<0.002||q.y>HMAX) break;
    t+=clamp(h*0.5,0.025,0.6);
  }
  return clamp(res,0.,1.);
}
float shadowS(vec3 p, vec3 l){   // 雲に落ちる山の影（やわらかい）
  float res=1., t=0.1;
  for(int i=0;i<22;i++){
    vec3 q=p+l*t; float h=q.y-terM(q.xz);
    res=min(res,5.*h/t+0.25);
    if(res<0.02||q.y>HMAX) break;
    t+=clamp(h*0.8,0.1,1.0);
  }
  return clamp(res,0.,1.);
}
float shadowC(vec3 p, vec3 l){   // 光の筋用の粗い影
  float t=0.12;
  for(int i=0;i<14;i++){
    vec3 q=p+l*t; float h=q.y-terM(q.xz);
    if(h<0.) return 0.;
    if(q.y>HMAX) break;
    t+=clamp(h*0.9,0.12,1.2);
  }
  return 1.;
}

// ---------- 空
vec3 skyGrad(vec3 rd){
  float y=max(rd.y,0.);
  vec2 sh=normalize(uSun.xz+vec2(1e-4)); vec2 rh=normalize(rd.xz+vec2(1e-5));
  float toward=dot(sh,rh)*.5+.5;
  vec3 hor=mix(uHor,uHorSun,pow(toward,2.2));
  vec3 col=mix(hor,uZen,1.-exp(-y*3.2));
  col=mix(col,uZen*0.75,smoothstep(0.35,1.,y)*.5);
  float sd=max(dot(rd,uSun),0.);
  float low=exp(-y*5.);
  col+=uGlow*(pow(sd,6.)*.22+pow(sd,40.)*.5+pow(sd,300.)*1.2)*(0.35+0.65*low);
  return col;
}
vec3 starField(vec3 rd){
  vec3 col=vec3(0.);
  for(int l=0;l<3;l++){
    float sc=150.+float(l)*95.;
    vec3 q=rd*sc+float(l)*31.7; ivec3 id=ivec3(floor(q)); vec3 f=q-floor(q)-.5;
    float h=h31(id);
    if(h>0.978-0.02*exp(-pow(dot(rd,normalize(vec3(0.42,0.38,-0.82))),2.)*14.)){
      vec3 off=(vec3(h31(id+ivec3(7,0,0)),h31(id+ivec3(0,13,0)),h31(id+ivec3(0,0,29)))-.5)*.6;
      float d=length(f-off);
      float mag=pow((h-0.978)/0.022,4.);
      float tw=0.8+0.2*sin(uT*(3.+h*9.)+h*90.);
      vec3 tint=mix(vec3(1.,.82,.62),vec3(.68,.82,1.),h31(id+ivec3(3,5,9)));
      float sr=0.13+0.07*mag; float sg=max(1.-d/sr,0.); col+=tint*(0.30+7.5*mag)*tw*sg*sg;
    }
  }
  // 天の川
  vec3 ax=normalize(vec3(0.42,0.38,-0.82));
  float b=dot(rd,ax);
  float band=exp(-b*b*11.);
  vec3 mq=rd*5.5+vec3(3.,1.,7.);
  float cl=n3(mq)*.5+n3(mq*2.1)*.28+n3(mq*4.3)*.15+n3(mq*8.9)*.07;
  float dust=smoothstep(0.46,0.66,n3(mq*1.7+vec3(11.,2.,5.))*.6+n3(mq*3.9+vec3(1.,8.,3.))*.4);
  float core=exp(-b*b*60.);
  vec3 mw=(vec3(.42,.52,.95)*band*(.35+.3*cl)+vec3(1.,.82,.62)*core*.45)*(1.-.75*dust*(0.25+0.75*core));
  col+=mw*.065;
  // 流れ星（3秒すぎに1本）
  float mt=(uT-2.9)/0.55;
  if(mt>0.&&mt<1.){
    vec3 a=normalize(vec3(-0.50,0.80,0.22)), bdir=normalize(vec3(-0.80,0.52,0.42));
    vec3 hd=normalize(mix(a,bdir,mt)); vec3 tl=normalize(mix(a,bdir,max(mt-0.16,0.)));
    vec3 ab=tl-hd; float hh=clamp(dot(rd-hd,ab)/dot(ab,ab),0.,1.);
    float dd=length(rd-(hd+ab*hh));
    col+=vec3(.9,.97,1.)*smoothstep(0.0016,0.,dd)*(1.-hh)*(1.-hh)*sin(mt*PI)*9.;
  }
  return col;
}
// オーロラ：空を横切る3枚の光のカーテン。ひだは波でゆっくり動き、縦のすじが流れる
float curtains(vec2 p, float tm, out float glow){
  vec2 fd=normalize(vec2(-0.69,0.72)); vec2 sd=vec2(fd.y,-fd.x);
  vec2 c=p-vec2(1.3,-1.9);
  float f=dot(c,fd), s=dot(c,sd);
  float acc=0.; glow=0.;
  for(int i=0;i<3;i++){
    float fi=float(i);
    float D=5.2+fi*4.6;
    float w1=sin(s*0.21+fi*2.1+tm*0.13), w2=sin(s*0.50-fi*1.3-tm*0.19), w3=sin(s*1.15+fi*4.+tm*0.27);
    float fc=D+2.3*w1+1.0*w2+0.35*w3+1.6*(noise(vec2(s*0.33+fi*7.,tm*0.09))-.5);
    float d=f-fc;
    float wd=0.24+0.09*fi;
    float core=exp(-d*d/(wd*wd));
    float rays=0.30+0.70*noise(vec2(s*5.2+fi*13.+tm*0.9,fi*3.+tm*0.11));
    float slow=smoothstep(0.30,0.70,noise(vec2(s*0.26-tm*0.16+fi*5.,fi*9.+tm*0.05)));
    float br=(1.-0.22*fi)*slow;
    acc+=core*rays*br;
    glow+=exp(-d*d/5.)*br;
  }
  return acc;
}
vec3 aurora(vec3 ro, vec3 rd, float dith){
  if(rd.y<0.03||uAur<=0.) return vec3(0.);
  vec3 col=vec3(0.);
  for(int i=0;i<84;i++){
    float fi=float(i)+dith; float v=fi/84.;
    float hgt=5.2+v*7.5;
    float t=(hgt-ro.y)/rd.y;
    vec3 p=ro+rd*t;
    float gl; float pat=curtains(p.xz,uT,gl);
    vec3 c=mix(vec3(0.08,1.0,0.40),vec3(0.50,0.18,0.95),smoothstep(0.16,0.72,v));
    c=mix(c,vec3(0.95,0.22,0.45),smoothstep(0.62,1.,v)*.65);
    float env=smoothstep(0.,0.035,v)*exp(-v*3.4);
    col+=c*(pat+gl*0.006)*env*exp(-t*0.010);
  }
  return col*uAur*(5.6/84.)*smoothstep(0.03,0.2,rd.y)*(0.8/max(rd.y,0.16));
}
float cirrus(vec3 ro, vec3 rd){
  if(rd.y<0.02) return 0.;
  float t=(9.-ro.y)/rd.y; vec2 p=(ro+rd*t).xz*0.05+uClOff.xz*0.02;
  float n=fbm(p*vec2(1.,2.6)+fbm3(p*2.)*.9);
  return smoothstep(0.42,0.85,n)*exp(-t*0.008)*smoothstep(0.02,0.15,rd.y);
}
vec3 sky(vec3 ro, vec3 rd, float dith, bool disk){
  vec3 col=skyGrad(rd);
  if(uStars>0.&&rd.y>-0.02) col+=starField(rd)*uStars*smoothstep(-0.02,0.12,rd.y);
  col+=aurora(ro,rd,dith);
  float sd=max(dot(rd,uSun),0.);
  if(disk) col+=uSunCol*uSunDisk*smoothstep(0.99985,0.99996,sd);
  if(uCirrus>0.){
    float c=cirrus(ro,rd)*uCirrus;
    vec3 cc=uSunCol*(0.10+0.55*pow(sd,3.))+uHorSun*.35+uZen*.25;
    col=mix(col,cc,c*.75);
  }
  return col;
}

// ---------- 霧（高さで薄くなる）
float fogAmt(vec3 ro, vec3 rd, float t){
  float b=uFog.y; float k=rd.y*b;
  float f=uFog.x*exp(-ro.y*b)*t;
  if(abs(k)>1e-4) f*=(1.-exp(-t*k))/(t*k);
  return f;
}
vec3 fogCol(vec3 rd){
  float sd=max(dot(rd,uSun),0.);
  vec3 base=mix(uHor,uHorSun,pow(sd*.5+.5,3.));
  return base*.9+uGlow*(pow(sd,5.)*.25+pow(sd,24.)*.4);
}

// ---------- 雲
float cloudD(vec3 p, bool fine){
  float hn=(p.y-uCl.x)/(uCl.y-uCl.x);
  if(hn<0.||hn>1.) return 0.;
  vec3 q=p*uClScale+uClOff;
  float n=n3(q)*.52+n3(q*2.03+vec3(11.,3.,7.))*.30+n3(q*4.1+vec3(5.,17.,1.))*.18;
  float prof=smoothstep(0.,0.12,hn)*(1.-smoothstep(0.30,1.,hn)*0.88);
  float cov=uCl.z*mix(0.70,1.16,noise(p.xz*0.075+uClOff.xz*.05));
  float d=n*prof-(1.-cov);
  if(d<-0.16) return 0.;
  if(fine){
    float dt=n3(q*8.3+vec3(1.,9.,4.))*.5+n3(q*17.+vec3(8.,2.,6.))*.3+n3(q*35.+vec3(2.,5.,3.))*.2;
    d-=dt*0.24*(1.-hn*.25);
  }
  return clamp(d*5.5,0.,1.)*uCl.w;
}
float cloudShadow(vec3 p){
  if(uCl.w<=0.||uSun.y<0.02) return 1.;
  float s=0.;
  for(int i=0;i<3;i++){
    float y=mix(uCl.x,uCl.y,(float(i)+.5)/3.*.7+.1);
    if(y<p.y) continue;
    vec3 q=p+uSun*((y-p.y)/uSun.y);
    s+=cloudD(q,false);
  }
  return exp(-s*(uCl.y-uCl.x)/max(uSun.y,0.08)*1.3);
}
vec4 clouds(vec3 ro, vec3 rd, float tmax, float dith, int steps){
  if(uCl.w<=0.) return vec4(0.,0.,0.,1.);
  float t0,t1;
  if(abs(rd.y)<1e-4){ if(ro.y<uCl.x||ro.y>uCl.y) return vec4(0.,0.,0.,1.); t0=0.; t1=tmax; }
  else { float a=(uCl.x-ro.y)/rd.y, b=(uCl.y-ro.y)/rd.y; t0=max(min(a,b),0.); t1=min(max(a,b),tmax); }
  t1=min(t1,t0+34.);
  if(t1<=t0) return vec4(0.,0.,0.,1.);
  // 近くは細かく、遠くは粗く進む
  float k=uClStep; float t=t0+max(0.012,k*t0)*dith; float T=1.; vec3 col=vec3(0.);
  float sd=dot(rd,uSun);
  float ph=mix(0.079577*(1.-.04)/pow(1.04+.4*sd,1.5), 0.079577*(1.-.5184)/pow(1.5184-1.44*sd,1.5), .5)*12.566;
  ph=min(ph,2.6);
  float thick=uCl.y-uCl.x;
  vec3 fc=fogCol(rd);
  vec3 Lc=normalize(vec3(uSun.x,max(uSun.y,0.055),uSun.z));   // 日の出前も、雲の上面は地平線の光を横から受ける
  for(int i=0;i<steps;i++){
    if(t>t1) break;
    float ds=max(0.012,k*t);
    vec3 p=ro+rd*t;
    float d=cloudD(p,true);
    if(d>0.003){
      float ld=0.; float ls=thick*0.07;
      for(int j=0;j<6;j++){ ld+=cloudD(p+Lc*ls*(float(j)+.6),false)*ls; ls*=1.5; }
      float hn=clamp((p.y-uCl.x)/thick,0.,1.);
      float beer=exp(-ld*16.)+0.22*exp(-ld*2.6);
      float powd=1.-exp(-d*5.5);
      vec3 sunL=uSunCol*beer*mix(1.,powd*1.6,.5)*ph;
      if(uCsh>0.) sunL*=mix(1.,shadowS(p,Lc),uCsh);
      float up=cloudD(p+vec3(0.,thick*0.11,0.),false);
      vec3 amb=mix(uHor*.30+uHorSun*.06,uZen*.85+uHor*.28,hn)*uAmb*(0.42+0.58*hn)*(0.35+0.65*exp(-up*3.));
      vec3 L=sunL+amb;
      float a=exp(-d*30.*ds);
      float fa=1.-exp(-fogAmt(ro,rd,t)*.6);
      L=mix(L,fc,fa);
      col+=T*L*(1.-a); T*=a;
      if(T<0.01) break;
    }
    t+=ds;
  }
  return vec4(col,T);
}

// ---------- 地面の色と光
vec3 land(vec3 p, vec3 rd, float t, bool fine){
  float e=max(0.0011*t,0.0007);
  float h0=terH(p.xz), hx=terH(p.xz+vec2(e,0.)), hz=terH(p.xz+vec2(0.,e));
  vec3 n=normalize(vec3(h0-hx,e,h0-hz));
  float e2=0.06; float g0=terM(p.xz), gx=terM(p.xz+vec2(e2,0.)), gz=terM(p.xz+vec2(0.,e2));
  vec3 ng=normalize(vec3(g0-gx,e2,g0-gz));
  float alt=p.y;
  float nA=fbm(p.xz*2.7+vec2(1.3,7.7)); float nB=fbm(p.xz*13.+vec2(9.1,2.2));
  // 岩
  float strata=noise(vec2(alt*26.+nA*5.,nA*3.));
  vec3 rock=mix(vec3(0.085,0.078,0.075),vec3(0.21,0.18,0.155),nA*.55+strata*.45);
  rock=mix(rock,vec3(0.26,0.19,0.13),smoothstep(0.55,0.9,nB)*.5);
  rock*=0.55+0.6*smoothstep(0.2,0.9,n.y);
  // 草と森
  float lowv=1.-smoothstep(uSnow-0.75,uSnow-0.2,alt+(nA-.5)*.5);
  float veg=smoothstep(0.55,0.78,ng.y+(nB-.5)*.2)*lowv;
  float forest=smoothstep(0.36,0.52,fbm3(p.xz*1.3+vec2(4.,9.)))*smoothstep(uSnow-0.5,uSnow-0.85,alt);
  float tree=noise(p.xz*95.)*noise(p.xz*41.+3.);
  vec3 grass=mix(vec3(0.030,0.062,0.016),vec3(0.085,0.115,0.030),nB);
  vec3 fcol=mix(vec3(0.008,0.024,0.011),vec3(0.028,0.058,0.018),tree);
  vec3 vcol=mix(grass,fcol,forest);
  vec3 alb=mix(rock,vcol,veg);
  // 岸の砂と濡れ
  float shore=smoothstep(uWL+0.035,uWL+0.004,alt);
  alb=mix(alb,vec3(0.17,0.15,0.12)*(0.6+0.4*nB),shore*.8);
  // 雪
  float sn=smoothstep(uSnow-0.22,uSnow+0.3,alt+(nA-.5)*.7)*smoothstep(0.50,0.74,n.y+(nB-.5)*.16+ng.y*.25);
  sn=max(sn,smoothstep(uSnow+0.5,uSnow+1.1,alt)*smoothstep(0.35,0.6,n.y));
  alb=mix(alb,vec3(0.86,0.9,0.96),sn);
  // 岩の細かい凹凸（遠くでは弱める）
  vec3 b1=noised(p.xz*31.+vec2(p.y*11.,0.)); vec3 b2=noised(p.xz*77.+vec2(3.,p.y*23.)); vec3 b3=noised(vec2(p.y*140.+nA*9.,(p.x+p.z)*6.));
  float bk=(1.-veg*.75)*(1.-sn*.8)/(1.+t*0.22);
  n=normalize(n+vec3(-(b1.y*.5+b2.y*.28),0.,-(b1.z*.5+b2.z*.28))*0.34*bk+vec3(0.,-b3.y*0.10*bk,0.));
  n=normalize(n+vec3(tree-.25,0.,noise(p.xz*120.)-.5)*0.5*veg*forest/(1.+t*0.2));
  // 光
  float nl=max(dot(n,uSun),0.);
  float sh=nl>0.?shadow(p+n*0.004,uSun):0.;
  if(fine) sh*=cloudShadow(p);
  float skyv=0.5+0.5*n.y;
  float occ=clamp(0.55+0.45*(n.y)+0.0*alt,0.,1.)*mix(0.55,1.,smoothstep(-0.2,0.5,dot(ng,n)));
  vec3 bl=normalize(vec3(-uSun.x,0.25,-uSun.z));
  vec3 lin=uSunCol*nl*sh;
  lin+=(uZen*1.1+uHor*.35)*skyv*occ*uAmb;
  lin+=uSunCol*.07*max(dot(n,bl),0.)*occ;
  lin+=vec3(0.08,0.9,0.42)*uAur*0.012*skyv;   // オーロラの照り返し
  vec3 col=alb*lin;
  // 雪のきらめきと濡れた岸の反射
  vec3 hv=normalize(uSun-rd);
  float sp=pow(max(dot(n,hv),0.),48.)*sh;
  col+=uSunCol*sp*(sn*.35+shore*.25);
  // 雪の影は青く
  col+=alb*sn*uZen*.25*(1.-sh*nl)*uAmb;
  return col;
}

// 地面か空か（反射にも使う）
vec3 scene(vec3 ro, vec3 rd, float tmin, float tmax, int steps, float dith, bool fine, out float tOut){
  float t=march(ro,rd,tmin,tmax,steps);
  vec3 col;
  if(t>TMAX){ col=sky(ro,rd,dith,fine); tOut=TMAX+1.; }
  else {
    vec3 p=ro+rd*t;
    col=land(p,rd,t,fine);
    tOut=t;
  }
  return col;
}
vec3 fogged(vec3 col, vec3 ro, vec3 rd, float t, float dith, bool fine){
  float tt=min(t,TMAX*0.8);
  float fa=fogAmt(ro,rd,tt);
  vec3 fc=fogCol(rd);
  float T=exp(-fa);
  if(fine&&uGod>0.){
    // 光の筋：霧の中で、山と雲の影になっていない所だけ光らせる
    float tm=min(tt,34.); float ds=tm/22.; float vis=0.; float wsum=0.;
    for(int i=0;i<22;i++){
      float ti=ds*(float(i)+dith);
      vec3 q=ro+rd*ti;
      float w=exp(-q.y*uFog.y)*exp(-fogAmt(ro,rd,ti));
      float s=shadowC(q,uSun)*cloudShadow(q);
      vis+=w*s; wsum+=w;
    }
    vis/=max(wsum,1e-4);
    float sd=max(dot(rd,uSun),0.);
    vec3 shaft=uSunCol*(0.05+0.5*pow(sd,4.)+1.4*pow(sd,18.))*uGod;
    fc=fc*(0.5+0.5*vis)+shaft*vis;
  }
  col=col*T+fc*(1.-T);
  // 水面に低くたまる朝もや
  if(uMist>0.){
    float y0=uWL+0.015, y1=uWL+0.16;
    if(abs(rd.y)>1e-4){
      float a=(y0-ro.y)/rd.y, b=(y1-ro.y)/rd.y; float ta=max(min(a,b),0.), tb=min(max(a,b),tt);
      if(tb>ta){
        float m=0.; float ds=(tb-ta)/8.;
        for(int i=0;i<8;i++){
          vec3 q=ro+rd*(ta+ds*(float(i)+dith));
          float hn=(q.y-y0)/(y1-y0);
          float dn=smoothstep(0.5,0.8,n3(vec3(q.xz*1.1,q.y*5.)+vec3(uT*.05,0.,uT*.03)))*(1.-hn)*smoothstep(0.,.15,hn);
          dn*=smoothstep(4.8,2.5,length(q.xz));
          m+=dn*ds;
        }
        float mt=exp(-m*uMist*3.);
        vec3 mc=(uHor*.6+uHorSun*.4)*uAmb*1.2+uSunCol*.25*(0.4+pow(max(dot(rd,uSun),0.),6.)*2.);
        col=col*mt+mc*(1.-mt);
      }
    }
  }
  return col;
}

vec2 waveG(vec2 p, float t){
  vec2 g=vec2(0.); float a=1.; vec2 q=p;
  for(int i=0;i<4;i++){
    vec3 n=noised(q*9.+vec2(t*.35,-t*.22)*(1.+float(i)*.4)); g+=a*n.yz; a*=.55; q=M2*q*2.1;
  }
  return g;
}

void main(){
  vec2 fc=gl_FragCoord.xy+uJit;
  vec2 uv=(fc-.5*uRes)/uRes.y;
  float dith=hd(ivec3(ivec2(gl_FragCoord.xy),int(uSeed)));
  float dith2=hd(ivec3(ivec2(gl_FragCoord.xy)+ivec2(37,91),int(uSeed)+977));
  vec3 ro=uCam;
  vec3 ww=normalize(uTgt-uCam); vec3 uu=normalize(cross(ww,vec3(sin(uRoll),cos(uRoll),0.))); vec3 vv=cross(uu,ww);
  vec3 rd=normalize(uv.x*uu+uv.y*vv+uFocal*ww);

  float t; vec3 col=scene(ro,rd,0.02,TMAX,260,dith,true,t);
  float tw=(rd.y<-1e-4)?(uWL-ro.y)/rd.y:-1.;
  bool water=tw>0.&&(t>TMAX||(ro+rd*t).y<uWL);
  float tVis=t;
  if(water){
    vec3 wp=ro+rd*tw;
    float depth=(t>TMAX)?5.:(t-tw);
    float dist=tw;
    vec2 g=waveG(wp.xz,uT)*0.0035/(1.+dist*0.35);
    g+=waveG(wp.xz*0.13+5.,uT*.6)*0.006;
    vec3 n=normalize(vec3(-g.x,1.,-g.y));
    float fr=0.02+0.98*pow(1.-max(dot(-rd,n),0.),5.);
    vec3 rr=reflect(rd,n); rr.y=abs(rr.y)+0.002; rr=normalize(rr);
    float t2; vec3 rc=scene(wp,rr,0.03,TMAX,90,dith2,false,t2);
    rc=fogged(rc,wp,rr,t2,dith2,false);
    vec4 cr=clouds(wp,rr,min(t2,TMAX),dith2,40);
    rc=rc*cr.a+cr.rgb;
    // 太陽・月のきらめき
    vec3 hv=normalize(uSun-rd); float sp=pow(max(dot(n,hv),0.),900.);
    rc+=uSunCol*sp*6.*shadowC(wp+vec3(0.,.01,0.),uSun);
    // 水の中：浅い所は底が見え、深い所は青緑に沈む
    vec3 ab=exp(-depth*vec3(9.,3.2,2.2)*3.);
    vec3 deep=(vec3(0.010,0.06,0.075)*(uZen+uHor)*1.6*uAmb+uSunCol*vec3(0.004,0.03,0.035)*max(uSun.y,0.));
    vec3 under=col*ab*.7+deep*(1.-ab);
    col=mix(under,rc,fr);
    tVis=tw;
  }
  col=fogged(col,ro,rd,tVis,dith,true);
  vec4 cl=clouds(ro,rd,min(tVis,TMAX),dith,int(uClSteps));
  col=col*cl.a+cl.rgb;
  // 鳥の群れ（湖の上を横切る小さな影）
  if(uBirds>0.){
    float cov=0.;
    for(int i=0;i<9;i++){
      float fi=float(i); float side=mod(fi,2.)*2.-1.; float rank=floor((fi+1.)*.5);
      float bt=uT-13.2;
      vec3 bp=vec3(2.9-bt*0.46-rank*0.085, uWL+0.50+0.035*sin(bt*.9+fi)+rank*0.012, 0.2-bt*0.36+side*rank*0.075+0.02*sin(fi*7.));
      vec3 v=bp-ro; float z=dot(v,ww);
      if(z>0.05&&z<tVis){
        vec2 sp=vec2(dot(v,uu),dot(v,vv))/z*uFocal;
        float sz=0.013/z*uFocal;
        vec2 dpx=(uv-sp)/sz;
        float flap=sin(uT*7.5+fi*1.9)*0.5+0.08;
        dpx.x=abs(dpx.x);
        vec2 tip=vec2(1.,flap); vec2 mid=vec2(0.5,flap*0.75+0.1);
        float h1=clamp(dot(dpx,mid)/dot(mid,mid),0.,1.); float d1=length(dpx-mid*h1);
        vec2 e=tip-mid; float h2=clamp(dot(dpx-mid,e)/dot(e,e),0.,1.); float d2=length(dpx-mid-e*h2);
        float th=0.085*(1.-0.6*max(h1*.5,h2)); float aa=max(1.5/(sz*uRes.y),0.02);
        cov=max(cov,smoothstep(th+aa,th-aa*.3,min(d1,d2)));
      }
    }
    col=mix(col,col*0.06+vec3(0.012,0.014,0.02),cov*uBirds);
  }
  col=min(col,vec3(40.));
  o=vec4(col*uW,uW);
}`;

// 明るい所だけ取り出して縮める／広げる（にじむ光）
export const DOWN = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx; uniform float uThr;
void main(){
  vec2 uv=gl_FragCoord.xy*uPx*2.;
  vec3 a=texture(uTex,uv+uPx*vec2(-1.,-1.)).rgb, b=texture(uTex,uv+uPx*vec2(1.,-1.)).rgb, c=texture(uTex,uv+uPx*vec2(-1.,1.)).rgb, d=texture(uTex,uv+uPx*vec2(1.,1.)).rgb, e=texture(uTex,uv).rgb;
  vec3 s=(a+b+c+d)*.2+e*.2;
  if(uThr>0.){ float l=max(s.r,max(s.g,s.b)); s*=smoothstep(uThr*.6,uThr*1.6,l); s=min(s,vec3(12.)); }
  o=vec4(s,1.);
}`;
export const UP = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx;
void main(){
  vec2 uv=gl_FragCoord.xy*uPx*.5;
  vec3 s=vec3(0.);
  s+=texture(uTex,uv+uPx*vec2(-1.,0.)).rgb+texture(uTex,uv+uPx*vec2(1.,0.)).rgb+texture(uTex,uv+uPx*vec2(0.,-1.)).rgb+texture(uTex,uv+uPx*vec2(0.,1.)).rgb;
  s=s*.125+texture(uTex,uv).rgb*.25;
  s+=(texture(uTex,uv+uPx*vec2(-1.,-1.)).rgb+texture(uTex,uv+uPx*vec2(1.,-1.)).rgb+texture(uTex,uv+uPx*vec2(-1.,1.)).rgb+texture(uTex,uv+uPx*vec2(1.,1.)).rgb)*.0625;
  o=vec4(s,1.);
}`;

// 仕上げ：にじみ・色・周辺の落ち・フィルムの粒
export const FINAL = `#version 300 es
precision highp float; precision highp int; out vec4 o;
uniform sampler2D uScene; uniform sampler2D uB0;
uniform vec2 uRes; uniform float uExp; uniform float uFade; uniform float uFrame; uniform float uBloom; uniform vec3 uTint; uniform float uSat;
float h31(ivec3 p){ uvec3 q=uvec3(p); uint n=q.x*1664525U+q.y*22695477U+q.z*747796405U+2891336453U; n^=n>>16; n*=2246822519U; n^=n>>13; n*=3266489917U; n^=n>>16; return float(n)*(1./4294967295.); }
vec3 aces(vec3 x){ x*=0.6; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 c=uv-.5;
  // 画面の端だけ、ごくわずかに色をずらす（レンズらしさ）
  float ca=dot(c,c)*0.0016;
  vec3 col=vec3(texture(uScene,uv+c*ca).r,texture(uScene,uv).g,texture(uScene,uv-c*ca).b);
  vec3 bl=texture(uB0,uv).rgb/6.;
  col+=bl*uBloom;
  col*=uExp;
  col*=1.-dot(c,c)*0.62;
  col=aces(col);
  col=pow(col,vec3(1./2.2));
  float l=dot(col,vec3(.2126,.7152,.0722));
  col=mix(vec3(l),col,uSat);
  col*=uTint;
  col=mix(col,col*col*(3.-2.*col),0.22);
  float g=h31(ivec3(ivec2(gl_FragCoord.xy),int(uFrame)))-.5;
  col+=g*0.018*(1.-l*.6);
  col*=uFade;
  o=vec4(clamp(col,0.,1.),1.);
}`;
