// Shader único ("uber") com GGX, lightmaps direccionais em 2 camadas, volume de sondas, lanterna/sol com sombra, chuva e poças.
import * as THREE from 'three';
import { MATS, CARDS, useTex } from './textures.js';

const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const G = {
  uTime: { value: 0 }, uReal: { value: 1 }, uNoise: { value: null },
  uSky: { value: V3(.05, .07, .1) }, uFire: { value: 1 },
  uFlP: { value: V3() }, uFlD: { value: V3(0, 0, -1) }, uFlC: { value: V3() }, uFlK: { value: new THREE.Vector2(.80, .97) },
  uShM: { value: new THREE.Matrix4() }, uShT: { value: null }, uShTx: { value: 1 / 1024 },
  uShC: { value: null }, uShP: { value: new THREE.Vector4(.902, .06, 30, 0) }, // cor = distância à luz; P = foco, tamanho da luz, alcance, 1 se for sol
  uPtP: { value: [new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, 1)] }, uPtC: { value: [V3(), V3()] },
  uSunD: { value: V3(0, 1, 0) }, uSunC: { value: V3() },
  uFog: { value: new THREE.Vector4(.01, .012, .015, .02) }, uRain: { value: 0 },
  uVP: { value: new THREE.Matrix4() }, uVKey: { value: V3() },
};

const VERT = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec4 aCol;attribute vec2 aLm;
varying vec3 vW;varying vec3 vN;varying vec2 vUv;varying vec2 vLm;varying vec4 vCol;
uniform float uTime;uniform mat4 uVP;
#ifdef TRI
attribute vec2 aAux;varying vec3 vB;varying vec3 vBN;varying vec2 vAux;
#endif
void main(){
 vec3 transformed=position;vec3 objectNormal=normal;
 vCol=aCol;vUv=uv;vLm=aLm;
 #ifdef TRI
 vB=position;vBN=normal;vAux=aAux;
 #endif
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 #ifdef USE_INSTANCING
 transformed=(instanceMatrix*vec4(transformed,1.)).xyz;objectNormal=mat3(instanceMatrix)*objectNormal;
 #endif
 vec4 w=modelMatrix*vec4(transformed,1.);
 #ifdef WIND
 float k=uTime*1.7+w.x*.35+w.z*.27;float s=vCol.a;w.x+=(sin(k)+.5*sin(k*2.7+w.y))*WIND*s;w.z+=cos(k*.8+1.)*WIND*.6*s;
 #endif
 vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);
 #ifdef VIEW
 gl_Position=uVP*viewMatrix*w;gl_Position.z=-gl_Position.w+(gl_Position.z+gl_Position.w)*.012;
 #else
 gl_Position=projectionMatrix*viewMatrix*w;
 #endif
}`;

// no Direct3D, ler a sombra sem gradiente explícito obriga a fazer a conta da penumbra em todos os píxeis, até fora da luz
export const SOMBRA = `#ifdef D3D
#define SOM(p) textureGrad(uShT,p,vec2(0.),vec2(0.))
#else
#define SOM(p) texture(uShT,p)
#endif`;
const FRAG = /* glsl */`
precision highp float;precision highp sampler3D;precision highp sampler2DShadow;
#define PI 3.14159265
${SOMBRA}
varying vec3 vW;varying vec3 vN;varying vec2 vUv;varying vec2 vLm;varying vec4 vCol;
uniform sampler2D tA,tN,uNoise;uniform vec4 uMat;uniform float uBump,uEm,uReal;uniform vec3 uTint;
uniform float uTime,uFire,uElec,uRain;uniform vec3 uSky,uFlP,uFlD,uFlC,uSunD,uSunC,uVKey;uniform vec2 uFlK;uniform vec4 uFog;
uniform mat4 uShM;uniform sampler2DShadow uShT;uniform sampler2D uShC;uniform vec4 uShP;uniform float uShTx;uniform vec4 uPtP[2];uniform vec3 uPtC[2];
#ifdef LM
uniform sampler2D uLA,uLB,uLD;
#else
uniform sampler3D uPA,uPB,uPD;uniform vec3 uRMin,uRSz;
#endif
#ifdef TRI
varying vec3 vB;varying vec3 vBN;varying vec2 vAux;
#endif
#if defined(TRI)||defined(MIX)||defined(WORN)
uniform sampler2D tA2,tN2;
#endif
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec2 ripple(vec2 p,float t){vec2 n=vec2(0);for(int i=0;i<2;i++){vec2 q=p*(1.+float(i)*.6)+float(i)*3.7;vec2 id=floor(q),f=fract(q)-.5;float r=h21(id);float ph=fract(t*(.9+r*.5)+r*7.);vec2 c=f-(h22(id)-.5)*.5;float d=length(c)+1e-4;n+=c/d*sin((d-ph*.42)*46.)*smoothstep(.09,.0,abs(d-ph*.42))*(1.-ph);}return n;}
vec3 bumpN(vec3 N,vec2 uv,vec3 nm){vec3 p=vW;vec3 dp1=dFdx(p),dp2=dFdy(p);vec2 du1=dFdx(uv),du2=dFdy(uv);vec3 a=cross(dp2,N),b=cross(N,dp1);vec3 T=a*du1.x+b*du2.x,B=a*du1.y+b*du2.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));return normalize(T*im*nm.x+B*im*nm.y+N*nm.z);}
float ggx(vec3 N,vec3 V,vec3 L,float r,float f0,out float F){vec3 H=normalize(L+V);float a=r*r,a2=a*a;float nh=max(dot(N,H),0.),nl=max(dot(N,L),0.),nv=max(dot(N,V),.05),vh=max(dot(V,H),0.);float d=nh*nh*(a2-1.)+1.;float D=a2/(PI*d*d+1e-6);float k=a*.5+.03;float vis=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k));F=f0+(1.-f0)*pow(clamp(1.-vh,0.,1.),5.);return min(D*vis,60.);}
// sombra com penumbra: nítida junto do objecto que a faz, cada vez mais macia com a distância
float sombra(vec3 p,float nl){vec4 s=uShM*vec4(p,1.);if(s.w<=0.)return 1.;vec3 c=s.xyz/s.w*.5+.5;if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998)))||c.z>1.)return 1.;
#if PCSS>0
 bool sol=uShP.w>.5;float dr=sol?c.z*uShP.z:s.w,m=sol?1./uShP.x:dr/uShP.x;float inc=min(sqrt(max(0.,1.-nl*nl))/max(nl,.22),3.);
 float sr=sol?uShP.y*9./m:min(uShP.y*(dr/.8-1.)/m,.032);sr=max(sr,uShTx*2.);float fo=sol?1.:0.;float lim=dr-.012-sr*m*inc*(.55+.4*fo)-uShTx*m*inc*.7*fo;float rot=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float db=0.,nb=0.;for(int i=0;i<PCSB;i++){float a=rot+float(i)*2.39996;vec2 e=textureLod(uShC,c.xy+vec2(cos(a),sin(a))*sqrt(float(i)/float(PCSB))*sr,0.).rg;float d=(e.r+e.g/255.)*uShP.z;if(d<lim){db+=d;nb+=1.;}}
 float t=uShTx*1.35;if(nb>0.){db/=nb;t=clamp(sol?uShP.y*(dr-db)/m:uShP.y*(dr-db)/(db*m),uShTx*1.35,sr);}
 float b=(t*(.6+.25*fo)+uShTx*.9*fo)*m*inc+.002;float z=c.z-(sol?b/uShP.z:b*.1508/(dr*dr));float v=0.;for(int i=0;i<PCSS;i++){float a=rot+float(i)*2.39996;v+=SOM(vec3(c.xy+vec2(cos(a),sin(a))*sqrt((float(i)+.5)/float(PCSS))*t,z));}return v/float(PCSS);
#else
 float t=uShTx*1.3;float v=SOM(vec3(c.xy+vec2(-t,-t*.4),c.z))+SOM(vec3(c.xy+vec2(t*.4,-t),c.z))+SOM(vec3(c.xy+vec2(t,t*.4),c.z))+SOM(vec3(c.xy+vec2(-t*.4,t),c.z));return v*.25;
#endif
}
// à volta do jogador há sombra do sol até 26 m: nos últimos metros desvanece, para não acabar em corte
float shadow(vec3 p,float nl){float v=sombra(p,nl);if(uShP.w<.5)return v;vec3 c=(uShM*vec4(p,1.)).xyz;return mix(v,1.,smoothstep(.62,.985,max(abs(c.x),abs(c.y))));}
void main(){
 vec3 V=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);
 vec3 N=normalize(vN);
 #ifdef DOUBLE
 if(!gl_FrontFacing)N=-N;
 #endif
 vec3 Ng=N;
 vec4 A,M;
 #ifdef TRI
  vec3 bw=pow(abs(normalize(vBN)),vec3(5.));bw/=bw.x+bw.y+bw.z;vec3 q=vB*uMat.x;
  if(vAux.x>.5){A=texture2D(tA2,q.zy*UV2)*bw.x+texture2D(tA2,q.xz*UV2)*bw.y+texture2D(tA2,q.xy*UV2)*bw.z;M=texture2D(tN2,q.zy*UV2)*bw.x+texture2D(tN2,q.xz*UV2)*bw.y+texture2D(tN2,q.xy*UV2)*bw.z;A.a=0.;}
  else{A=texture2D(tA,q.zy)*bw.x+texture2D(tA,q.xz)*bw.y+texture2D(tA,q.xy)*bw.z;M=texture2D(tN,q.zy)*bw.x+texture2D(tN,q.xz)*bw.y+texture2D(tN,q.xy)*bw.z;A.a=0.;}
  vec2 uv=bw.z>.5?q.xy:(bw.x>.5?q.zy:q.xz);if(vAux.x>.5)uv*=UV2;
 #else
  vec2 uv=vUv*uMat.x;A=texture2D(tA,uv);M=texture2D(tN,uv);
  #ifdef WORN
  {vec2 q=vW.xz*.061+vW.y*vec2(.037,.052);float k=texture2D(uNoise,q).g*.8+texture2D(uNoise,q*5.3+.37).g*.2;k=smoothstep(USO,USO+.013,k);if(k>.004){vec4 A2=texture2D(tA2,uv),M2=texture2D(tN2,uv);A=mix(A,A2,k);M=mix(M,M2,k);}}
  #endif
  #ifdef MIX
  {vec4 A2=texture2D(tA2,uv),M2=texture2D(tN2,uv);float k=vCol.a+(texture2D(uNoise,vW.xz*.11).g-.5)*.9;k=smoothstep(.4,.6,k+(M2.w-M.w)*.3);A=mix(A,A2,k);M=mix(M,M2,k);}
  #endif
 #endif
 #ifdef CUT
 {vec2 tx=vUv*uMat.x*vec2(textureSize(tA,0));vec2 tdx=dFdx(tx),tdy=dFdy(tx);float mp=max(0.,.5*log2(max(max(dot(tdx,tdx),dot(tdy,tdy)),1e-6)));A.a*=1.+mp*.15;}
 if(A.a<.42)discard;A.a=0.;
 #endif
 float alpha=1.;
 #ifdef BLEND
 alpha=A.a*vCol.a;A.a=0.;if(alpha<.01)discard;
 #endif
 vec3 alb=A.rgb*A.rgb*vCol.rgb*uTint;float metal=clamp(A.a*uMat.w,0.,1.);
 vec3 nm=vec3((M.xy*2.-1.)*uBump,0.);nm.z=sqrt(max(.05,1.-dot(nm.xy,nm.xy)));
 #ifdef FACEUP
 N=normalize(mix(N,vec3(0,1,0),.65));
 #else
 N=bumpN(N,uv,nm);
 #endif
 float rough=clamp(M.z*uMat.y,.05,1.),ao=mix(1.,M.w,.75);float refl=0.;
 #ifdef EMIS
  float on=vCol.a>.5?uElec:1.;vec3 e=vCol.rgb*uEm*on*(.75+.5*A.r);gl_FragColor=vec4(e+alb*.03,0.);return;
 #endif
 #ifdef SHELL
  vec4 nz=texture2D(uNoise,vW.xz*.083+vec2(vW.y*.061,vW.y*.047));vec4 nz2=texture2D(uNoise,vW.zx*.031+vW.y*.02+.3);
  alb*=mix(1.12,.42,smoothstep(.38,.72,nz.r*.6+nz2.b*.4)*uMat.z);
 #endif
 #ifdef WET
  float pud=smoothstep(.50,.60,nz.b*.62+nz2.r*.62-M.w*.16+(vCol.a-.5)*.35)*step(.7,Ng.y);float damp=clamp(vCol.a*1.3,0.,1.);
  alb*=mix(1.,.42,damp);rough=mix(rough,rough*.42,damp);rough=mix(rough,.045,pud);alb*=mix(1.,.55,pud);ao=mix(ao,1.,pud);
  vec3 wn=vec3(0,1,0);
  #ifdef SECO
  if(false){
  #else
  if(uRain>.01&&dist<16.){
  #endif
 vec2 rp=ripple(vW.xz*4.5,uTime)*uRain*(1.-dist/16.);wn=normalize(vec3(rp.x*.22,1.,rp.y*.22));N=normalize(N+vec3(rp.x,0,rp.y)*.12);}
  N=normalize(mix(N,wn,pud*.96));refl=clamp(pud*.95+damp*.16,0.,1.);
 #endif
 #ifndef TRI
 #ifndef WET
 #if !defined(WIND)&&!defined(MIX)&&!defined(BLEND)
 ao*=vCol.a;
 #endif
 #endif
 #else
 ao*=vCol.a;rough=mix(rough,rough*.35,vAux.y);
 #endif
 // luz cozida
 vec4 la,lb,ld;
 #ifdef LM
  la=texture2D(uLA,vLm);lb=texture2D(uLB,vLm);ld=texture2D(uLD,vLm);
 #else
  vec3 pc=clamp((vW+Ng*.22-uRMin)/uRSz,0.,1.);la=texture(uPA,pc);lb=texture(uPB,pc);ld=texture(uPD,pc);
 #endif
 vec3 base=la.rgb*uFire+la.a*uSky+lb.rgb*uElec;float dl=clamp(length(ld.xyz),0.,1.);vec3 D=ld.xyz/max(length(ld.xyz),1e-4);
 #ifndef DAY
 base+=vec3(.0105,.0115,.0125)*(.8+.2*N.y); // nunca breu total: a vista habitua-se
 base+=uSunC*la.a*la.a*max(dot(N,uSunD)*.85+.15,0.);
 #endif
 #ifdef DAY
 base+=uSky*vec3(1.02,.94,.84)*(.12*(.35+.65*ld.a)+.12*(.75+.25*N.y));
 #ifdef WIND
 base+=uSky*.22; // a folhagem deixa passar a luz do céu
 #endif
 #ifdef SKIN
 base*=3.0;
 #endif
 #endif
 vec3 irr;
 #ifdef LM
  float kk=(dot(N,D)*.5+.5)/(dot(Ng,D)*.5+.5);kk*=kk;irr=base*mix(1.,min(kk,2.4),dl);
 #else
  #ifdef FACEUP
  float wr=.75;
  #else
  float wr=dot(N,D)*.5+.5;
  #endif
  irr=base*mix(1.,wr*wr*2.6,dl)*(.72+.28*N.y+.1);
 #endif
 float f0=mix(.04,1.,0.);vec3 F0=mix(vec3(.04),alb,metal);vec3 dif=alb*(1.-metal);float nv=max(dot(N,V),.02);
 vec3 col=dif*irr*ao;
 // especular ambiente (aproximação analítica) + direcção dominante
 vec3 R=reflect(-V,N);vec4 rr=rough*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(rr.x*rr.x,exp2(-9.28*nv))*rr.x+rr.y;vec2 ab=vec2(-1.04,1.04)*a4+rr.zw;vec3 Fe=F0*ab.x+ab.y;
 float lobe=mix(90.,3.,sqrt(rough));float es=.35+.55*smoothstep(-.5,.9,R.y)+dl*(1.4+lobe*.10)*pow(max(dot(R,D),0.),lobe);
 col+=base*es*Fe*ao*(1.-refl*.5);
 float F;
 // lanterna
 #ifndef DAY
 {vec3 tl=uFlP-vW;float d=length(tl);vec3 L=tl/d;float c=dot(-L,uFlD);if(c>uFlK.x-.12&&uFlC.x>0.){float hot=smoothstep(uFlK.x,uFlK.y,c);float spill=smoothstep(uFlK.x-.12,uFlK.y,c);
  float ring=1.+.03*sin(c*90.);float at=(hot*hot*ring+spill*.13)/(1.+d*d*.055+d*.12)*1.12*d*d/(d*d+2.8);
  #ifdef VIEW
  float sh=1.;at*=.0;
  #else
  float ngl=dot(Ng,L);float sh=ngl<-.3?0.:shadow(vW+Ng*(.012+.004*d)+L*.02,ngl);
  #endif
  float nl=dot(N,L);
  #ifdef SKIN
  nl=(nl+.25)/1.25;
  #endif
  nl=max(nl,0.);float sp=ggx(N,V,L,max(rough,.12),f0,F);vec3 Fr=F0+(1.-F0)*F*.96;
  #ifdef SKIN
  col+=vec3(.5,.06,.03)*alb*uFlC*at*sh*max(0.,.35-abs(dot(N,L)-.05))*.9;
  #endif
  vec3 fq=uFlC*at*sh*nl*(dif*(.6+.4*ao)+Fr*sp*ao);col+=fq/(1.+.8*max(fq.r,max(fq.g,fq.b)));}}
 #endif
 for(int i=0;i<2;i++){vec3 tl=uPtP[i].xyz-vW;float d2=dot(tl,tl);float rg=uPtP[i].w;if(d2<rg*rg&&uPtC[i].x>0.){float d=sqrt(d2);vec3 L=tl/d;float at=pow(1.-d/rg,2.)/(1.+d2*.35);float nl=max(dot(N,L),0.);float sp=ggx(N,V,L,max(rough,.15),f0,F);vec3 Fr=F0+(1.-F0)*F*.96;col+=uPtC[i]*at*nl*(dif+Fr*sp);}}
 #ifdef DAY
 {vec3 L=uSunD;float nl=dot(N,L);
  #ifdef WIND
  nl=nl*.5+.5;
  #endif
  #ifdef SKIN
  nl=(nl+.2)/1.2;
  #endif
  nl=max(nl,0.);
  #ifdef VIEW
  float sh=.9;
  #else
  float ngl=dot(Ng,L);
  #if defined(FACEUP)&&!defined(WIND)
  float sh=ngl<-.7?0.:shadow(vW+Ng*.05+L*.03,ngl)*smoothstep(-.7,.25,ngl); // floresta ao longe: passa da luz à sombra aos poucos, sem corte
  #else
  float sh=ngl<-.3?0.:shadow(vW+Ng*.05+L*.03,ngl);
  #endif
  #endif
  float sp=ggx(N,V,L,max(rough,.12),f0,F);vec3 Fr=F0+(1.-F0)*F*.96;
  vec3 sc=dif*(.7+.3*ao);
  #ifdef WIND
  sc+=dif*pow(max(dot(-V,L),0.),3.)*1.6;sp*=.15;
  #endif
  col+=uSunC*sh*nl*(sc+Fr*sp*ao);}
 #endif
 #ifdef VIEW
 {vec3 L=normalize((vec4(-.45,.75,.35,0.)*viewMatrix).xyz);float nl=max(dot(N,L)*.8+.2,0.);float sp=ggx(N,V,L,max(rough,.16),f0,F);vec3 Fr=F0+(1.-F0)*F*.96;col+=uVKey*(dif*nl+Fr*sp*max(dot(N,L),0.)*.8)*(.4+.6*ao);
  vec3 L2=normalize((vec4(.8,.15,-.55,0.)*viewMatrix).xyz);float n2=max(dot(N,L2),0.);sp=ggx(N,V,L2,max(rough,.2),f0,F);col+=uVKey*.35*(dif*n2+F0*sp*n2);
  float ry=(viewMatrix*vec4(R,0.)).y;col+=uVKey*metal*F0*ao*(.05+.30*smoothstep(-.1,.8,ry)+.75*exp(-pow((ry-.12)*(5.-3.*rough),2.)))*(1.-rough*.55);}
 #endif
 #ifdef REAL
 {float pu=.5+.5*sin(uTime*2.6+vW.x*3.+vW.z*2.);vec3 re=alb*(.16+.16*pu)+vec3(1.,.86,.62)*pow(max(0.,1.-nv),2.2)*(.10+.20*pu);
  #ifdef DAY
  re*=2.4;
  #endif
  col+=re*uReal;} // o que se apanha destaca-se do resto
 #endif
 #ifdef GLASS
  // vidro com escorridos de chuva, iluminado pelo céu
  vec2 g=vUv*vec2(9.,1.6);g.y+=uTime*(.18+.25*h21(vec2(floor(g.x),1.)))*uRain;float dr=texture2D(uNoise,g*vec2(.11,.09)).g;float st=smoothstep(.55,.72,dr);vec3 sk=uSky*(.55+.9*texture2D(uNoise,vUv*.35+vCol.r).b)*(1.+st*1.4);col=col*.35+sk*uEm*(.6+.4*vUv.y);refl=.0;
 #endif
 #ifndef VIEW
 float fg=1.-exp(-dist*uFog.w-max(0.,dist-6.)*uFog.w*.5);vec3 fc=uFog.rgb;
 #ifdef DAY
 fc+=uSunC*.10*pow(max(dot(-V,uSunD),0.),6.);
 #endif
 #ifdef BLEND
 col=mix(col,fc,fg);
 #else
 col=mix(col,fc,fg);
 #endif
 refl*=1.-fg;
 #endif
 #ifdef BLEND
 gl_FragColor=vec4(col,alpha);
 #else
 gl_FragColor=vec4(max(col,0.),refl);
 #endif
}`;

// conjunto de uniformes por sala (partilhados por todos os materiais dessa sala)
let white3;
function const3D(r, g, b, a) { const d = new Uint16Array(8 * 4); for (let i = 0; i < 8; i++) { [r, g, b, a].forEach((v, k) => d[i * 4 + k] = THREE.DataUtils.toHalfFloat(v)); } const t = new THREE.Data3DTexture(d, 2, 2, 2); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export function roomUniforms(o = {}) {
  if (!white3) white3 = { a: const3D(0, 0, 0, 0), b: const3D(0, 0, 0, 0), d: const3D(0, .3, 0, 1) };
  return { uLA: { value: null }, uLB: { value: null }, uLD: { value: null }, uPA: { value: o.a || white3.a }, uPB: { value: o.b || white3.b }, uPD: { value: o.d || white3.d }, uRMin: { value: V3(-500, -500, -500) }, uRSz: { value: V3(1000, 1000, 1000) }, uElec: { value: 1 } };
}
export const skyProbe = (k = 1, dx = 0, dy = .35, dz = 0) => { const u = roomUniforms({ a: const3D(0, 0, 0, k), d: const3D(dx, dy, dz, 1) }); return u; };
export const studio = () => roomUniforms({ a: const3D(.95, .92, .85, 0), d: const3D(-.35, .5, .45, 1) });

const PARAM = { // rugosidade, sujidade, metal, relevo
  gun: { bump: .8 }, brass: { bump: 1.2 }, fabric: { bump: .9 }, plaster: { grime: .6 }, paint: { grime: .9 }, concrete: { grime: 1 }, stone: { grime: .8, bump: 1.25 }, checker: { grime: .5 }, marble: { grime: .5 }, walltile: { grime: .5 }, damask: { grime: .45 }, wains: { grime: .5 }, oak: { grime: .5 }, ashlar: { grime: .7, bump: 1.1 }, parquet: { grime: .6 }, planks: { grime: .7 }, concf: { grime: .7 }, boards: { grime: .6 }, brick: { grime: .8, bump: 1.2 }, cobble: { bump: 1.2 }, rug: { grime: .3 },
};
export const Q = { pcss: 8, pcsb: 5, d3d: 0 }; // amostras da penumbra, conforme a qualidade
const cache = new Map(); const WORN = { plaster: 'plaster0', paint: 'paint0', panel: 'panel0', damask: 'damask0' };
export function clearMaterials() { for (const m of cache.values()) m.dispose(); cache.clear(); }
export function makeMat(name, room, o = {}) {
  const key = room ? (room._id || (room._id = Math.random().toString(36).slice(2))) + name + JSON.stringify(o) : null;
  if (key && cache.has(key)) return cache.get(key);
  const t = o.card ? CARDS[name] : MATS[name]; if (!t) throw new Error('material? ' + name); useTex(t);
  const P = PARAM[name] || {}; const d = { PCSS: Q.pcss, PCSB: Q.pcsb }; if (Q.d3d) d.D3D = 1;
  for (const k of ['LM', 'SHELL', 'WET', 'TRI', 'SKIN', 'CUT', 'DOUBLE', 'EMIS', 'VIEW', 'BLEND', 'GLASS', 'DAY', 'FACEUP', 'MIX', 'SECO', 'REAL']) if (o[k.toLowerCase()]) d[k] = 1;
  if (o.wind) d.WIND = o.wind.toFixed(3); if (o.tri) d.UV2 = (o.uv2 || 1).toFixed(2);
  const u = {
    ...G, ...(room || roomUniforms()), tA: { value: t.A }, tN: { value: t.N }, uMat: { value: new THREE.Vector4((o.scale || 1) * (o.tri ? t.scale : 1), o.rough || 1, o.grime ?? P.grime ?? .6, o.metal ?? 1) },
    uBump: { value: o.bump ?? P.bump ?? 1 }, uEm: { value: o.em ?? 1 }, uTint: { value: new THREE.Color(...(o.tint || [1, 1, 1])) },
  };
  if (WORN[name] && !o.card && !o.tri) { const c = MATS[WORN[name]]; useTex(c); d.WORN = 1; d.USO = (o.uso || .553).toFixed(3); u.tA2 = { value: t.A }; u.tN2 = { value: t.N }; u.tA = { value: c.A }; u.tN = { value: c.N }; }
  if (o.tri || o.mix) { const t2 = MATS[o.mat2 || 'fabric']; useTex(t2); u.tA2 = { value: t2.A }; u.tN2 = { value: t2.N }; }
  const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, defines: d, side: o.double ? THREE.DoubleSide : THREE.FrontSide });
  if (o.blend) { m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }
  if (o.cut) m.side = THREE.DoubleSide;
  m.name = name; if (key) cache.set(key, m);
  return m;
}
export function signMat(tex, room, o = {}) { const m = makeMat('paper', null, o); Object.assign(m.uniforms, room); m.uniforms.tA = { value: tex }; m.uniforms.uMat.value.w = 0; return m; }
// passa um material dinâmico para outra sala
export function moveMat(m, room) { for (const k of ['uPA', 'uPB', 'uPD', 'uRMin', 'uRSz', 'uElec']) m.uniforms[k] = room[k]; }

// só profundidade, um nada atrás do sítio certo: a passagem final ganha sempre e só pinta o que se vê
export const preMat = new THREE.ShaderMaterial({ vertexShader: `void main(){vec3 transformed=position;
#ifdef USE_INSTANCING
transformed=(instanceMatrix*vec4(transformed,1.)).xyz;
#endif
vec4 w=modelMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: 'void main(){gl_FragColor=vec4(0.);}', colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
const tapa = m => { const d = m.defines || {}; return !!m.uniforms?.uMat && !m.transparent && m.depthWrite && !m.polygonOffset && !(d.CUT || d.SKIN || d.VIEW || d.WIND || d.GLASS); };
export const marca = o => { if (o.userData.pz !== o.material) { o.userData.pz = o.material; if (!o.isSkinnedMesh && tapa(o.material)) o.layers.enable(2); else o.layers.disable(2); } };
const DV = `#include <common>
#include <skinning_pars_vertex>
varying vec2 vUv;
#ifdef WIND
uniform float uTime;attribute vec4 aCol;
#endif
void main(){vec3 transformed=position;vUv=uv;
#include <skinbase_vertex>
#include <skinning_vertex>
#ifdef USE_INSTANCING
transformed=(instanceMatrix*vec4(transformed,1.)).xyz;
#endif
vec4 w=modelMatrix*vec4(transformed,1.);
#ifdef WIND
float k=uTime*1.7+w.x*.35+w.z*.27;float s=aCol.a;w.x+=(sin(k)+.5*sin(k*2.7+w.y))*WIND*s;w.z+=cos(k*.8+1.)*WIND*.6*s;
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`;
const DF = 'uniform vec4 uShP;vec4 dist(){float d=clamp((uShP.w>.5?gl_FragCoord.z*uShP.z:1./gl_FragCoord.w)/uShP.z,0.,.9999)*255.;return vec4(floor(d)/255.,fract(d),0.,1.);}';
export const depthMat = new THREE.ShaderMaterial({ vertexShader: DV, fragmentShader: DF + 'void main(){gl_FragColor=dist();}', uniforms: { uShP: G.uShP }, side: THREE.DoubleSide });
const cd = {};
export function cutDepth(card, wind) { const k = card + wind; useTex(CARDS[card]); return cd[k] || (cd[k] = new THREE.ShaderMaterial({ vertexShader: DV, fragmentShader: DF + 'uniform sampler2D tA;varying vec2 vUv;void main(){if(texture2D(tA,vUv).a<.42)discard;gl_FragColor=dist();}', uniforms: { tA: { value: CARDS[card].A }, uTime: G.uTime, uShP: G.uShP }, defines: wind ? { WIND: wind.toFixed(3) } : {}, side: THREE.DoubleSide })); }
