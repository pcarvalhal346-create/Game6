// Pipeline de imagem: sombra -> cena HDR -> fumo e névoa macios -> SSAO + névoa volumétrica -> SSR -> bloom -> composição (desfoque de movimento, LUT) -> FXAA.
import * as THREE from 'three';
import { fsQuad, MATS } from './textures.js';
import { G, depthMat, preMat, marca, SOMBRA, Q as SQ } from './materials.js';
import { lut } from './grade.js';

export const PRESETS = {
  baixo: { h: 432, shadow: 512, ao: 0, ssr: 0, vol: 4, fxaa: 0, bloom: 4, rays: 24, lm: 128, tex: 512, rain: 500, grass: .35, lmd: 6, pcss: 0, pcsb: 0, mb: 4, parts: 260 },
  medio: { h: 576, shadow: 1024, ao: 6, ssr: 14, vol: 7, fxaa: 1, bloom: 5, rays: 32, lm: 256, tex: 768, rain: 900, grass: .65, lmd: 9, pcss: 10, pcsb: 6, mb: 6, parts: 480 },
  alto: { h: 720, shadow: 1024, ao: 8, ssr: 20, vol: 10, fxaa: 1, bloom: 5, rays: 48, lm: 256, tex: 1024, rain: 1400, grass: 1, lmd: 11, pcss: 14, pcsb: 8, mb: 8, parts: 760 },
  ultra: { h: 1080, shadow: 2048, ao: 12, ssr: 28, vol: 14, fxaa: 1, bloom: 6, rays: 64, lm: 512, tex: 1024, rain: 2000, grass: 1, lmd: 14, pcss: 20, pcsb: 10, mb: 12, parts: 1100 },
};
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const VS = `precision highp float;in vec3 position;out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const mk = (fs, u, d = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: 'precision highp float;precision highp sampler2DShadow;precision highp sampler3D;in vec2 vUv;out vec4 o;\n' + SOMBRA + '\n' + fs, uniforms: u, defines: d, depthTest: false, depthWrite: false });
const DEP = `uniform sampler2D tD;uniform mat4 uIP,uIV;uniform vec2 uNF;
float lin(vec2 u){float z=textureLod(tD,u,0.).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
vec3 vpos(vec2 u,float d){vec4 p=uIP*vec4(u*2.-1.,1.,1.);vec3 r=p.xyz/p.w;return r/-r.z*d;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;

// um shader que a placa recuse fica de fora do desenho: insistir nele, no Chrome para Windows, deita abaixo a imagem toda
export function protege(r) {
  let ult = null; const R = r.render, maus = r.maus = []; THREE.Material.prototype.onBeforeRender = function () { ult = this; };
  r.debug.onShaderError = (gl, p, v, f) => { const t = [gl.getProgramInfoLog(p), gl.getShaderInfoLog(v), gl.getShaderInfoLog(f)].filter(Boolean).join(' ').trim().slice(0, 300) || 'sem explicação'; if (ult) ult.visible = false; maus.push(t); console.error('Shader recusado pela placa: ' + t); const e = new Error('shader recusado'); e.shader = !gl.isContextLost(); throw e; };
  r.render = (s, c) => { for (let i = 0; ; i++) { try { R.call(r, s, c); return; } catch (e) { if (!e.shader || i > 60) throw e; } } };
}

export class Pipeline {
  constructor(canvas, preset) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    r.autoClear = false; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false; r.setPixelRatio(1); protege(r); try { const g = r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); this.placa = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) || '').replace(/^ANGLE \((.*)\)$/, '$1').slice(0, 110); } catch { this.placa = ''; } SQ.d3d = /Direct3D|D3D/.test(this.placa) ? 1 : 0;
    this.dyn = 1; this.pre = !matchMedia('(pointer:coarse)').matches; this.lamps = Array.from({ length: 4 }, () => ({ p: new THREE.Vector4(), c: new THREE.Vector4(), a: new THREE.Vector3(), b: new THREE.Vector3() }));
    this.fx = { hurt: 0, fade: 0, dead: 0, grain: 1, chroma: 1, vig: 1, warm: 0, exposure: 1, focus: 0, sat: 1, noise: 0, ln: 0, mb: 1 };
    this.shCam = new THREE.PerspectiveCamera(60, 1, .15, 30); this.shOrtho = new THREE.OrthographicCamera(-26, 26, 26, -26, 1, 120);
    this.casters = []; this.shadowTick = 0; this.mc = Array.from({ length: 6 }, () => new THREE.Vector4()); this.mv = Array.from({ length: 6 }, () => new THREE.Vector3()); this.vm = [0, 0]; this.soft = new THREE.Scene(); this.soft.matrixAutoUpdate = false; this.gr = { a: null, b: null, k: 0, s: 1 }; this.setPreset(preset);
  }
  setPreset(name) { this.name = name; this.q = PRESETS[name]; SQ.pcss = this.q.pcss; SQ.pcsb = this.q.pcsb; this.buildShadow(); this.buildMats(); if (this.w) this.resize(this.cw, this.ch, true); }
  buildShadow() {
    this.sh?.dispose(); const s = this.q.shadow; const dt = new THREE.DepthTexture(s, s, THREE.UnsignedIntType); dt.compareFunction = THREE.LessEqualCompare; dt.minFilter = dt.magFilter = THREE.LinearFilter;
    this.sh = new THREE.WebGLRenderTarget(s, s, { depthTexture: dt, depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); G.uShC.value = this.sh.texture; G.uShT.value = dt; G.uShTx.value = 1 / s;
  }
  buildMats() {
    const q = this.q; for (const k in this.m || {}) this.m[k].dispose(); const cam = this.cu = this.cu || { tD: { value: null }, uIP: { value: new THREE.Matrix4() }, uIV: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uV: { value: new THREE.Matrix4() }, uNF: { value: new THREE.Vector2(.05, 150) }, uT: { value: 0 }, uRes: { value: new THREE.Vector2() }, uAsp: { value: 1 } };
    const L = this.lu = this.lu || { uLp: { value: this.lamps.map(l => l.p) }, uLc: { value: this.lamps.map(l => l.c) }, uLa: { value: this.lamps.map(l => l.a) }, uLb: { value: this.lamps.map(l => l.b) } };
    this.m = {
      fx: mk(`${DEP}uniform vec2 uRes;uniform float uT;uniform vec4 uLp[4],uLc[4];uniform vec3 uLa[4],uLb[4];uniform vec3 uFlP,uFlD,uFlC;uniform vec2 uFlK;uniform mat4 uShM;uniform sampler2DShadow uShT;uniform sampler2D uNoise;uniform vec3 uSunD,uSunC;uniform float uVol,uDay;
void main(){float d=lin(vUv);vec3 vp=vpos(vUv,d);vec3 ro=uIV[3].xyz;vec3 wp=(uIV*vec4(vp,1.)).xyz;vec3 rd=wp-ro;float L=length(rd);rd/=L;float ns=ign(gl_FragCoord.xy+fract(uT*7.)*vec2(47.,17.));vec3 ac=vec3(0);
 // brilho analítico das lâmpadas na névoa, limitado à sala
 for(int i=0;i<4;i++){if(uLc[i].w<=0.)continue;vec3 m=1./(rd+1e-6);vec3 a=(uLa[i]-ro)*m,b=(uLb[i]-ro)*m;vec3 mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,max(mn.y,mn.z)),0.),t1=min(L,min(mx.x,min(mx.y,mx.z)));if(t1<=t0)continue;
  vec3 q=ro-uLp[i].xyz;float bq=dot(q,rd),c=dot(q,q)-bq*bq;float h=sqrt(max(c,.0025));float I=(atan((t1+bq)/h)-atan((t0+bq)/h))/h;ac+=uLc[i].rgb*uLc[i].w*I*.42;}
#if VOL>0
 if(uVol>0.){float mt=min(L,uDay>.5?38.:13.);float st=mt/float(VOL);float t=st*ns;vec3 s=vec3(0);for(int i=0;i<VOL;i++){vec3 p=ro+rd*t;vec4 sc=uShM*vec4(p,1.);vec3 c=sc.xyz/sc.w*.5+.5;float v=1.;if(sc.w>0.&&all(greaterThan(c.xy,vec2(0)))&&all(lessThan(c.xy,vec2(1)))&&c.z<1.)v=SOM(vec3(c.xy,c.z-.0004));
   if(uDay>.5)s+=v*uSunC*(.25+2.2*pow(max(dot(rd,uSunD),0.),7.))*.0016;
   else{vec3 tl=p-uFlP;float dd=length(tl);float cc=dot(tl/dd,uFlD);float k=smoothstep(uFlK.x,uFlK.y,cc);float n=texture(uNoise,p.xz*.12+p.y*.09+uT*.006).r;s+=v*k*uFlC*(.35+1.1*n)/(1.+dd*dd*.10)*.0024*smoothstep(.2,1.1,dd);}t+=st;}
  ac+=s*st*uVol;}
#endif
 float ao=1.;
#if AO>0
 if(d>.3&&d<30.){vec3 dx=dFdx(vp),dy=dFdy(vp);vec3 n=normalize(cross(dx,dy));float r=.42;float sr=r/d*.9;float a=0.;float an=ns*6.283;for(int i=0;i<AO;i++){float f=(float(i)+.5)/float(AO);float t=an+float(i)*2.39996;vec2 of=vec2(cos(t)/uRes.x*uRes.y,sin(t))*f*sr;float sd=lin(vUv+of);vec3 q=vpos(vUv+of,sd)-vp;float l=length(q);a+=max(0.,dot(n,q)/(l+1e-4)-.12)*smoothstep(r*1.6,r*.4,l);}
  ao=clamp(1.-a*1.7/float(AO),0.,1.);ao=mix(ao,1.,smoothstep(18.,30.,d));}
#endif
 o=vec4(ac,ao);}`, { ...cam, ...L, uFlP: G.uFlP, uFlD: G.uFlD, uFlC: G.uFlC, uFlK: G.uFlK, uShM: G.uShM, uShT: G.uShT, uNoise: G.uNoise, uSunD: G.uSunD, uSunC: G.uSunC, uVol: { value: 1 }, uDay: { value: 0 } }, { AO: q.ao, VOL: q.vol, ...(SQ.d3d ? { D3D: 1 } : {}) }),
      blur: mk(`uniform sampler2D tA;uniform vec2 uTx;${DEP}void main(){float d=lin(vUv);vec4 s=vec4(0);float w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 u=vUv+(vec2(x,y)-.5)*uTx;float k=1./(.02+abs(lin(u)-d)/d);s+=texture(tA,u)*k;w+=k;}o=s/w;}`, { ...cam, tA: { value: null }, uTx: { value: new THREE.Vector2() } }),
      ssr: mk(`${DEP}uniform sampler2D tC;uniform mat4 uP,uV;uniform sampler2D uNoise;uniform float uT,uRain;uniform vec2 uRes;
void main(){float m=textureLod(tC,vUv,0.).a;if(m<.03){o=vec4(0);return;}float d=lin(vUv);vec3 vp=vpos(vUv,d);vec3 w=(uIV*vec4(vp,1.)).xyz;vec3 ro=uIV[3].xyz;vec3 rd=normalize(w-ro);
 vec2 nz=(texture(uNoise,w.xz*.9+uT*.05*uRain).rg-.5)*(.02+.05*uRain)+(texture(uNoise,w.xz*3.1).gb-.5)*.03*(1.2-m);vec3 n=normalize(vec3(nz.x,1.,nz.y));vec3 r=reflect(rd,n);r.y=abs(r.y);vec3 vr=(uV*vec4(r,0.)).xyz;
 float ns=ign(gl_FragCoord.xy);float st=.12+d*.03;float t=st*(.4+ns);vec3 c=vec3(0);float hit=0.;vec2 hu=vec2(0);float pt=0.;
 for(int i=0;i<SSR;i++){vec3 p=vp+vr*t;if(p.z>-.1)break;vec4 q=uP*vec4(p,1.);vec2 u=q.xy/q.w*.5+.5;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))break;float sd=lin(u);float df=-p.z-sd;if(df>0.&&df<st*3.+t*.14){float a=pt,b=t;for(int k=0;k<4;k++){float mm=(a+b)*.5;vec3 p2=vp+vr*mm;vec4 q2=uP*vec4(p2,1.);vec2 u2=q2.xy/q2.w*.5+.5;if(-p2.z-lin(u2)>0.){b=mm;u=u2;}else a=mm;}hu=u;hit=1.;break;}pt=t;st*=1.17;t+=st;}
 if(hit>.5){vec2 e=smoothstep(vec2(0),vec2(.10),hu)*smoothstep(vec2(0),vec2(.10),1.-hu);hit=e.x*e.y;c=min(textureLod(tC,hu,0.).rgb,vec3(6.));}
 float f=.03+.97*pow(clamp(1.-dot(-rd,n),0.,1.),5.);f=clamp(f*1.25+.05,0.,1.);o=vec4(c*hit,hit)*f*m;}`, { ...cam, tC: { value: null }, uNoise: G.uNoise, uRain: G.uRain }, { SSR: Math.max(1, q.ssr) }),
      down: mk(`uniform sampler2D tA;uniform vec2 uTx;uniform float uTh;void main(){vec3 a=texture(tA,vUv+uTx*vec2(-1,-1)).rgb,b=texture(tA,vUv+uTx*vec2(1,-1)).rgb,c=texture(tA,vUv+uTx*vec2(-1,1)).rgb,d=texture(tA,vUv+uTx*vec2(1,1)).rgb,e=texture(tA,vUv).rgb;vec3 s=(a+b+c+d+e*2.)/6.;float k=s.r+s.g+s.b;s=k>=0.&&k<2e5?min(s,vec3(24.)):vec3(0.);if(uTh>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(uTh*.4,uTh*2.2,l);}o=vec4(s,1.);}`, { tA: { value: null }, uTx: { value: new THREE.Vector2() }, uTh: { value: 0 } }),
      up: mk(`uniform sampler2D tA;uniform vec2 uTx;void main(){vec3 s=texture(tA,vUv).rgb*4.;s+=(texture(tA,vUv+uTx*vec2(1,0)).rgb+texture(tA,vUv-uTx*vec2(1,0)).rgb+texture(tA,vUv+uTx*vec2(0,1)).rgb+texture(tA,vUv-uTx*vec2(0,1)).rgb)*2.;s+=texture(tA,vUv+uTx).rgb+texture(tA,vUv-uTx).rgb+texture(tA,vUv+uTx*vec2(1,-1)).rgb+texture(tA,vUv+uTx*vec2(-1,1)).rgb;o=vec4(s/16.,1.);}`, { tA: { value: null }, uTx: { value: new THREE.Vector2() } }),
      comp: mk(`uniform sampler2D tC,tF,tB,tS,uNoise,tZ,tE;uniform float uOlho;uniform sampler2D tP;uniform sampler3D tG0,tG1;uniform vec4 uA,uB2,uC2,uDof;uniform float uT,uAsp,uSSR,uBr,uLn,uOp,uGm,uPs;uniform vec2 uTx;uniform vec4 uMb;uniform mat4 uIVP,uPVP;uniform vec4 uMc[6];uniform vec3 uMv[6];
float lz(vec2 u){float d=textureLod(tZ,u,0.).r*2.-1.;return 2.*uDof.z*uDof.w/(uDof.w+uDof.z-d*(uDof.w-uDof.z));}
float coc(float z){return clamp((abs(z-uDof.x)-uDof.x*.10)/max(z,.05)*uDof.y,0.,1.);}
vec3 desf(vec2 u,vec3 c0){float c=coc(lz(u));vec3 s=c0;float w=1.;float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*6.28;for(int i=0;i<18;i++){float r=sqrt((float(i)+.7)/18.);float t=a+float(i)*2.39996;vec2 p=u+vec2(cos(t),sin(t))*r*vec2(1./uAsp,1.)*.0135;float q=coc(lz(p));q=lz(p)>uDof.x?min(q,max(c,.0)+.0):q;float k=smoothstep(r-.12,r+.12,q*1.05);vec3 v=min(textureLod(tC,p,0.).rgb,vec3(9.));s+=v*k;w+=k;}return s/w;}
float ha(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
// desfoque de movimento: velocidade de cada píxel, pela profundidade (câmara) e pelos corpos que se mexem
vec2 velo(vec2 u){vec4 w=uIVP*vec4(u*2.-1.,textureLod(tZ,u,0.).r*2.-1.,1.);vec3 p=w.xyz/w.w;for(int i=0;i<6;i++){if(uMc[i].w<=0.)break;p-=uMv[i]*smoothstep(uMc[i].w,uMc[i].w*.55,length(p-uMc[i].xyz));}vec4 q=uPVP*vec4(p,1.);vec2 v=(u-(q.xy/q.w*.5+.5))*uMb.x;float l=length(v);return l>.045?v*(.045/l):v;}
vec3 rasto(vec2 u,vec3 c0){float z0=lz(u),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=c0;
 if(z0>.09){vec2 v=velo(u);if(uMc[0].w>0.){float a=j*6.283;for(int i=0;i<4;i++){float t=a+float(i)*1.5708;vec2 p=u+vec2(cos(t)/uAsp,sin(t))*(.010+.012*float(i)*.33);float z=lz(p);if(z>.09&&z<z0-.12){vec2 q=velo(p);if(dot(q,q)>dot(v,v))v=q;}}}
  if(dot(v*vec2(uAsp,1.),v*vec2(uAsp,1.))>3e-6){vec3 m=c0;float w=1.;for(int i=0;i<MB;i++){vec2 p=u+v*((float(i)+j)/float(MB)-.5);if(lz(p)>.09){m+=min(textureLod(tC,p,0.).rgb,vec3(6.));w+=1.;}}c=m/w;}}
 if(dot(uMb.yz,uMb.yz)>2e-5){vec3 m=vec3(0.);float n=0.;for(int i=0;i<MB+2;i++){vec2 p=u+uMb.yz*((float(i)+j)/float(MB+2)-.5);if(lz(p)<.09){m+=min(textureLod(tC,p,0.).rgb,vec3(6.));n+=1.;}}if(z0<.09){if(n>0.){float k=n/float(MB+2);vec3 bg=vec3(0.);float b=0.;for(int i=0;i<3;i++){vec2 p=u+uMb.yz*(i==0?.75:i==1?-.75:1.1);if(lz(p)>.09){bg+=min(textureLod(tC,p,0.).rgb,vec3(6.));b+=1.;}}c=b>0.?mix(bg/b,m/n,k):m/n;}}else if(n>0.)c=mix(c,m/n,n/float(MB+2));}
 return c;}
// água na lente: gotas que aparecem e secam, e outras que escorrem
vec3 gotas(vec2 u){vec3 r=vec3(0.);for(int i=0;i<2;i++){float s=i==0?5.5:10.;vec2 g=vec2(u.x*uAsp,u.y)*s+float(i)*7.3;vec2 c=floor(g);float h=ha(c),q=uT*(.10+.10*h)+h*9.,t=fract(q);h=ha(c+floor(q)*3.7);if(h>.60){vec2 o=vec2(ha(c+h),ha(c*1.7+h))*.56+.22;vec2 d=g-c-o;d.y*=.86;float R=(.10+.16*fract(h*17.))*smoothstep(1.,.35,t)*smoothstep(0.,.03,t);float l=length(d);float m=smoothstep(R,R*.55,l);r.xy+=d*m/max(R,.02)*.030;r.z+=m;}}
 float cx=floor(u.x*uAsp*8.),h=ha(vec2(cx,3.)),q=uT*(.10+.16*h)+h*13.,y=1.15-1.3*fract(q);if(ha(vec2(cx,floor(q)))>.68){vec2 d=vec2(fract(u.x*uAsp*8.)-.5-.16*sin(u.y*23.+h*40.),(u.y-y)*8.);float m=smoothstep(.17,.08,length(d*vec2(1.,.75)));float tr=smoothstep(.07,.03,abs(d.x))*step(0.,d.y)*smoothstep(2.6,0.,d.y);r.xy+=d*m*.10+vec2(d.x*tr*.12,0.);r.z+=m+tr*.35;}return r;}
vec3 aces(vec3 x){mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return b*x;}
void main(){vec2 c=vUv-.5;float r2=dot(c*vec2(uAsp/1.7,1.),c*vec2(uAsp/1.7,1.));vec2 u=.5+c*(1.+.050*(r2-.62));vec3 gt=vec3(0.);if(uLn>.01){gt=gotas(vUv)*uLn;u=clamp(u-gt.xy,.001,.999);}
 if(uA.x>.001){u+=c*r2*uA.x*.10*sin(uT*9.+vUv.y*7.)*.5;}
 vec2 ca=c*r2*.006*uA.w*(1.+uA.x*5.+uB2.w*1.5);vec3 col;col.r=textureLod(tC,u+ca,0.).r;col.g=textureLod(tC,u,0.).g;col.b=textureLod(tC,u-ca,0.).b;if(uDof.y>.001)col=desf(u,col);
 if(uMb.x>0.)col=rasto(u,col);
 vec4 f=textureLod(tF,u,0.);
 if(uSSR>.5){vec4 s=textureLod(tS,u,0.)*.4+(textureLod(tS,u+uTx*vec2(1.5,2.5),0.)+textureLod(tS,u-uTx*vec2(1.5,2.5),0.)+textureLod(tS,u+uTx*vec2(-1.,4.),0.)+textureLod(tS,u-uTx*vec2(-1.,4.),0.))*.15;col=col*(1.-min(s.a*.9,.9))+s.rgb;}
 col*=mix(1.,f.a,.85);if(uPs>.5){vec4 pt=textureLod(tP,u,0.);if(dot(pt,pt)<1e6)col=col*pt.a+pt.rgb;}col+=f.rgb;col*=1.+gt.z*.10;vec3 bl=textureLod(tB,u,0.).rgb;col+=bl*uBr;col+=max(bl-.10,0.)*vec3(.075,.020,.004)*uC2.w;
 col*=uB2.x*(uOlho>.5?textureLod(tE,vec2(.5),0.).r:1.);
 float vg=1.-smoothstep(.10,.62,r2)*.62*uB2.y;col*=vg;
 col=aces(col*1.12);col=clamp(col,0.,1.);
 float l=dot(col,vec3(.2126,.7152,.0722));col=pow(max(mix(vec3(l),col,uB2.z),0.),vec3(1./2.2));{vec3 q=col*(31./32.)+.5/32.;vec3 a=texture(tG0,q).rgb;col=uGm>.002?mix(a,texture(tG1,q).rgb,uGm):a;}
 // dano: orla de sangue e veias
 if(uA.x>.001){float n=texture(uNoise,vUv*vec2(1.2,.7)).r;float e=smoothstep(.10,.55,r2+(n-.5)*.35-(1.-uA.x)*.32);col=mix(col,vec3(.20,.0,.0)*(l*1.5+.12),e*.85);col=mix(col,vec3(l*1.1,l*.5,l*.5),uA.x*.25);}
 if(uA.z>.001)col=mix(col,vec3(l*l*.9,l*.05,l*.03),uA.z);
 float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*91.,vec2(12.9898,78.233)))*43758.5453)-.5;col+=g*(.026*uC2.y)*(1.-l*.6);
 if(uC2.z>.001){float jt=texture(uNoise,vec2(vUv.y*2.3,uT*2.7)).a,wv=smoothstep(.62,.9,texture(uNoise,vec2(uT*.37,vUv.y*.35-uT*.21)).r);col*=1.-uC2.z*(.30+.5*wv*jt);col=mix(col,vec3(l*.92,l*.98,l*1.05),uC2.z*.7);col+=(jt-.5)*.05*uC2.z*(.3+wv);}
 col*=1.-uA.y;o=vec4(col,uOp>.5?1.:dot(col,vec3(.299,.587,.114)));}`, { tC: { value: null }, tF: { value: null }, tB: { value: null }, tS: { value: null }, uNoise: G.uNoise, uA: { value: new THREE.Vector4() }, uB2: { value: new THREE.Vector4() }, uC2: { value: new THREE.Vector4() }, uT: cam.uT, uAsp: cam.uAsp, uSSR: { value: 0 }, uBr: { value: .06 }, uLn: { value: 0 }, uOp: { value: 0 }, uMb: { value: new THREE.Vector4() }, tZ: { value: null }, tE: { value: null }, uOlho: { value: 0 }, uDof: { value: new THREE.Vector4(1, 0, .05, 150) }, uTx: { value: new THREE.Vector2() }, tP: { value: null }, uPs: { value: 0 }, tG0: { value: lut('natural', 0) }, tG1: { value: lut('natural', 0) }, uGm: { value: 0 }, uIVP: { value: new THREE.Matrix4() }, uPVP: { value: new THREE.Matrix4() }, uMc: { value: this.mc }, uMv: { value: this.mv } }, { MB: q.mb }),
      // recurso, se a placa recusar o passo final: a cena sem efeitos, mas à vista
      tosco: mk(`uniform sampler2D tC;uniform float uEx;void main(){vec3 c=max(textureLod(tC,vUv,0.).rgb,0.)*uEx;o=vec4(pow(c/(c+.55)*1.35,vec3(1./2.2)),1.);}`, { tC: { value: null }, uEx: { value: 1 } }),
      // adaptação do olho: um só píxel guarda a exposição e aproxima-se devagar do valor certo para o que se vê
      olho: mk(`uniform sampler2D tC,tE;uniform float uEx,uDt,uKey;void main(){float s=0.,w=0.;for(int y=0;y<6;y++)for(int x=0;x<10;x++){vec2 u=vec2((float(x)+.5)/10.,(float(y)+.5)/6.);vec3 c=min(textureLod(tC,u,0.).rgb,vec3(3.));float k=1.-.55*length((u-.5)*vec2(1.3,1.1));s+=log(max(dot(c,vec3(.2126,.7152,.0722)),.0012))*k;w+=k;}float a=exp(s/w)*uEx;float t=clamp(pow(uKey/a,.52),.66,2.3);float p=textureLod(tE,vec2(.5),0.).r;o=vec4(uDt>=1.||!(p>.1)?t:mix(p,t,uDt),a,0.,1.);}`, { tC: { value: null }, tE: { value: null }, uEx: { value: 1 }, uDt: { value: 1 }, uKey: { value: .078 } }),
      fxaa: mk(`uniform sampler2D tA;uniform vec2 uTx;void main(){vec4 M=texture(tA,vUv);float l=M.a,a=texture(tA,vUv+uTx*vec2(-1,-1)).a,b=texture(tA,vUv+uTx*vec2(1,-1)).a,c=texture(tA,vUv+uTx*vec2(-1,1)).a,d=texture(tA,vUv+uTx*vec2(1,1)).a;float mn=min(l,min(min(a,b),min(c,d))),mx=max(l,max(max(a,b),max(c,d)));
 vec3 sh=M.rgb;if(mx-mn>max(.04,mx*.11)){vec2 dir=vec2(-((a+b)-(c+d)),((a+c)-(b+d)));float rd=max((a+b+c+d)*.03,.0078);float rm=1./(min(abs(dir.x),abs(dir.y))+rd);dir=clamp(dir*rm,-8.,8.)*uTx;vec3 A=.5*(texture(tA,vUv+dir*(1./3.-.5)).rgb+texture(tA,vUv+dir*(2./3.-.5)).rgb);vec3 B=A*.5+.25*(texture(tA,vUv-dir*.5).rgb+texture(tA,vUv+dir*.5).rgb);float lb=dot(B,vec3(.299,.587,.114));sh=(lb<mn||lb>mx)?A:B;}
 else{vec3 av=(texture(tA,vUv+uTx*vec2(1,0)).rgb+texture(tA,vUv-uTx*vec2(1,0)).rgb+texture(tA,vUv+uTx*vec2(0,1)).rgb+texture(tA,vUv-uTx*vec2(0,1)).rgb)*.25;sh=clamp(sh+(sh-av)*.35,0.,1.);}o=vec4(sh,1.);}`, { tA: { value: null }, uTx: { value: new THREE.Vector2() } }),
    };
  }
  resize(cw, ch, force) {
    this.cw = cw; this.ch = ch; const dpr = Math.min(window.devicePixelRatio || 1, 3); const H = Math.min(this.q.h, Math.round(ch * dpr)) * this.dyn; const h = Math.max(200, Math.round(H / 8) * 8), w = Math.round(h * cw / ch / 8) * 8;
    if (!force && w === this.w && h === this.h) return; this.w = w; this.h = h; this.r.setSize(w, h, false); this.gpu = this.ng = 0; this._ve = 1;
    for (const k in this.rt || {}) this.rt[k].dispose(); const hf = { type: THREE.HalfFloatType, depthBuffer: false }; const hw = w >> 1, hh = h >> 1;
    const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.rt = { c: new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthTexture: dt, depthBuffer: true }), f0: new THREE.WebGLRenderTarget(hw, hh, hf), f1: new THREE.WebGLRenderTarget(hw, hh, hf), s: new THREE.WebGLRenderTarget(hw, hh, hf), p: new THREE.WebGLRenderTarget(hw, hh, hf), l: new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }) };
    for (let i = 0; i < 6; i++) this.rt['b' + i] = new THREE.WebGLRenderTarget(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)), hf);
  }
  // tempo verdadeiro da placa, de seis em seis quadros; só os navegadores de computador o deixam medir
  cron(fim) {
    const g = this.r.getContext(), x = this._tx === undefined ? this._tx = g.getExtension('EXT_disjoint_timer_query_webgl2') : this._tx; if (!x) return; if (fim) { if (this._on) { g.endQuery(x.TIME_ELAPSED_EXT); this._on = 0; } return; }
    if (this._tq) { if (!g.getQueryParameter(this._tq, g.QUERY_RESULT_AVAILABLE)) return; const v = this._ve || g.getParameter(x.GPU_DISJOINT_EXT) ? 0 : g.getQueryParameter(this._tq, g.QUERY_RESULT) / 1e6; g.deleteQuery(this._tq); this._tq = null; this._ve = 0; if (v > .05 && v < 500) { this.gpu = this.gpu ? this.gpu + (v - this.gpu) * .25 : v; this.ng++; } }
    if ((this._nq = (this._nq || 0) + 1) % 6) return; if (this._tq = g.createQuery()) { g.beginQuery(x.TIME_ELAPSED_EXT, this._tq); this._on = 1; }
  }
  dynamic(ms) { // resolução dinâmica; devolve 'lento' quando nem a resolução mínima chega
    if (ms > 250) { this._lt = (this._lt || 0) + 1; if (this._lt < 4) return; ms = 250; } else this._lt = 0; // um soluço não conta; vários seguidos, sim
    const J = this._j || (this._j = []); J.push(ms); this._ac = (this._ac || 0) + ms; if (J.length < 45 && this._ac < 1800) return; const lim = J.sort((a, b) => a - b)[J.length >> 1] * 2.5, t = J.reduce((s, x) => s + Math.min(x, lim), 0) / J.length; J.length = this._ac = 0; let d = this.dyn; if (this._lock > 0) { this._lock--; return; }
    const G = this.gpu || 0; // com o tempo da placa à mão, vai logo à resolução certa e não a baixa quando o atraso é do processador ou do ecrã
    if (t > 19.5 && G && G < Math.min(t * .55, 11)) { if (d >= 1) { this._lock = 4; return; } d = Math.min(1, d + .08); }
    else if (t > 19.5) {
      if (t > 60 && d <= .61) { this._lock = 4; return 'lento'; } if (d >= .999) this._ref = t; d = t > 60 ? .6 : Math.max(.6, Math.min(d - .08, G ? d * Math.sqrt(13.5 / G) : 1));
      // baixar a resolução não ajudou: o limite é do ecrã (ex.: poupança de bateria a 30 fps), não da placa
      if (!G && this.dyn <= .77 && this._ref && t > this._ref * .93) { this._lock = 60; d = 1; if (t > 36) { this.dyn = d; this.resize(this.cw, this.ch); return 'lento'; } } else if (this.dyn <= .61 && t > 23) { this._lock = 6; return 'lento'; }
    } else if (t < 17.2 && d < 1 && !(G * (d + .03) ** 2 > 13.5 * d * d)) d = Math.min(1, d + .03);
    if (Math.abs(d - this.dyn) > .01) { this.dyn = d; this.resize(this.cw, this.ch); }
  }
  renderShadow(scene, day, focus) {
    const r = this.r; let cam;
    if (day) { cam = this.shOrtho; const s = G.uSunD.value; cam.position.copy(focus).addScaledVector(s, 60); const tx = 52 / this.q.shadow; cam.up.set(0, 1, 0); cam.lookAt(focus); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); const o = new THREE.Vector3().applyMatrix4(cam.matrixWorldInverse); cam.translateX(o.x - Math.round(o.x / tx) * tx); cam.translateY(o.y - Math.round(o.y / tx) * tx); G.uShP.value.set(1 / 52, .018, 119, 1); }
    else { cam = this.shCam; const p = G.uFlP.value, d = G.uFlD.value; cam.position.copy(p); cam.up.set(0, 1, 0); cam.lookAt(p.x + d.x, p.y + d.y, p.z + d.z); cam.fov = 58; cam.updateProjectionMatrix(); G.uShP.value.set(.902, .15, 30, 0); }
    cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); G.uShM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const sw = []; scene.traverseVisible(o => { if (!o.isMesh) return; if (this.pre) marca(o); if (o.userData.cast) { sw.push(o, o.material); o.material = o.userData.depth || depthMat; o.layers.enable(1); } });
    cam.layers.set(1); r.setRenderTarget(this.sh); r.setClearColor(0xffffff, 1); r.clear(true, true, false); r.render(scene, cam); for (let i = 0; i < sw.length; i += 2) { sw[i].material = sw[i + 1]; sw[i].layers.disable(1); }
  }
  // cor: passa para outra tabela em s segundos
  grade(name, day, s = 1.6) { const g = this.gr, t = lut(name, day); if (g.b === t || !g.b && g.a === t) return; if (!g.a || s <= 0) { g.a = t; g.b = null; return; } if (g.b && g.k > .5) g.a = g.b; g.b = t; g.k = 0; g.s = s; }
  // até dois bichos próximos deixam rasto próprio: tronco e mãos
  rastos(L, cam, dt) { let i = 0; const Q = L.map(a => [a, a.root.position.distanceToSquared(cam.position)]).filter(q => q[1] < 80 && q[0].root.visible).sort((a, b) => a[1] - b[1]).slice(0, 2); for (const [a] of Q) { const s = a.sc || 1, J = a.K?.quad ? [[2, .75], [4, .45]] : [[2, .62], [7, .34], [10, .34]], old = a._jp, now = a._jp = J.map(([b]) => a.b[b].getWorldPosition(new THREE.Vector3())); now.f = this.nf; if (!old || old.f !== this.nf - 1) continue; J.forEach(([, r], j) => { if (i > 5) return; const d = this.mv[i].copy(now[j]).sub(old[j]), l = d.length(); if (l < .006 || l > 1.2) return; this.mc[i].set(now[j].x, now[j].y, now[j].z, r * s + l * .5); i++; }); } this.nf = (this.nf || 0) + 1; for (; i < 6; i++) this.mc[i].w = 0; void dt; }
  dof(k, d = 2) { const u = this.m.comp.uniforms.uDof.value; u.x = d; u.y = this.q.bloom > 2 || k === 0 ? k : 0; } // desfoque de profundidade (só nas cenas)
  render(scene, cam, dt, o) { this.cron(); try { this.desenha(scene, cam, dt, o); } finally { this.cron(1); } }
  desenha(scene, cam, dt, o = {}) {
    const r = this.r, q = this.q, m = this.m, t = this.rt, c = this.cu; if (!t) return; r.info.reset();
    G.uTime.value += dt; c.uT.value = G.uTime.value % 100; cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    if (o.shadow !== false) this.renderShadow(scene, o.day, o.focus || cam.position); else G.uShM.value.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0); if (o.limpo) { this.vm = [0, 0]; this.mc[0].w = 0; }
    r.setRenderTarget(t.c); r.setClearColor(new THREE.Color(...(o.clear || [0, 0, 0])), 0); r.clear(true, true, false); const au = scene.matrixWorldAutoUpdate; if (o.shadow !== false) scene.matrixWorldAutoUpdate = false; // a passagem da sombra já pôs tudo no sítio
    if (this.pre && o.shadow !== false) { const l = cam.layers.mask; cam.layers.set(2); scene.overrideMaterial = preMat; r.render(scene, cam); scene.overrideMaterial = null; cam.layers.mask = l; } r.render(scene, cam); scene.matrixWorldAutoUpdate = au;
    this.calls = r.info.render.calls; this.tris = r.info.render.triangles;
    c.tD.value = t.c.depthTexture; c.uIP.value.copy(cam.projectionMatrixInverse); c.uIV.value.copy(cam.matrixWorld); c.uP.value.copy(cam.projectionMatrix); c.uV.value.copy(cam.matrixWorldInverse); c.uNF.value.set(cam.near, cam.far); c.uAsp.value = this.w / this.h; c.uRes.value.set(this.w >> 1, this.h >> 1);
    const ps = !o.limpo && this.soft.children.some(q => q.visible); if (ps) { r.setRenderTarget(t.p); r.setClearColor(0x000000, 1); r.clear(true, false, false); r.render(this.soft, cam); }
    m.fx.uniforms.uDay.value = o.day ? 1 : 0; m.fx.uniforms.uVol.value = o.day || G.uFlC.value.x > 0 ? 1 : 0; fsQuad(r, m.fx, t.f0);
    m.blur.uniforms.tA.value = t.f0.texture; m.blur.uniforms.uTx.value.set(1 / t.f0.width, 1 / t.f0.height); fsQuad(r, m.blur, t.f1);
    const ssr = q.ssr > 0 && o.wet; if (ssr) { m.ssr.uniforms.tC.value = t.c.texture; fsQuad(r, m.ssr, t.s); }
    let src = t.c; for (let i = 0; i < q.bloom; i++) { const d = t['b' + i]; m.down.uniforms.tA.value = src.texture; m.down.uniforms.uTx.value.set(.75 / src.width, .75 / src.height); m.down.uniforms.uTh.value = i ? 0 : (o.day ? 1.2 : .55); fsQuad(r, m.down, d); src = d; }
    m.up.blending = THREE.AdditiveBlending; m.up.transparent = true; for (let i = q.bloom - 1; i > 0; i--) { const s = t['b' + i], d = t['b' + (i - 1)]; m.up.uniforms.tA.value = s.texture; m.up.uniforms.uTx.value.set(1 / s.width, 1 / s.height); fsQuad(r, m.up, d); }
    if (o.olho) { const E = this.eo || (this.eo = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }))), w = m.olho.uniforms; w.tC.value = t.c.texture; w.tE.value = E[0].texture; w.uEx.value = this.fx.exposure * (o.exposure || 1); w.uDt.value = this._olho ? Math.min(.9, 1 - Math.exp(-dt * 1.9)) : 1; this._olho = 1; fsQuad(r, m.olho, E[1]); E.reverse(); m.comp.uniforms.tE.value = E[0].texture; } else this._olho = 0; m.comp.uniforms.uOlho.value = o.olho ? 1 : 0;
    const f = this.fx, u = m.comp.uniforms; u.tC.value = t.c.texture; u.tF.value = t.f1.texture; u.tB.value = t.b0.texture; u.tS.value = t.s.texture; u.tZ.value = t.c.depthTexture; u.uDof.value.z = cam.near; u.uDof.value.w = cam.far; u.uSSR.value = ssr ? 1 : 0; u.uBr.value = o.day ? .05 : .10; u.uTx.value.set(1 / this.w, 1 / this.h);
    u.tP.value = t.p.texture; u.uPs.value = ps ? 1 : 0; if (o.limpo) { u.tG0.value = lut('natural', 0); u.uGm.value = 0; this.halo = .6; } else { const g = this.gr; g.k = Math.min(1, g.k + dt / g.s); if (g.b && g.k >= 1) { g.a = g.b; g.b = null; } const a = g.a || lut('natural', o.day), b = g.b || a; u.tG0.value = a; u.tG1.value = b; u.uGm.value = g.b ? g.k * g.k * (3 - 2 * g.k) : 0; this.halo = a.halo + (b.halo - a.halo) * u.uGm.value; }
    u.uA.value.set(f.hurt, f.fade, f.dead, f.chroma); u.uB2.value.set(f.exposure * (o.exposure || 1), f.vig, f.sat * (o.sat || 1), f.focus); u.uC2.value.set(0, f.grain, f.noise, this.halo); u.uLn.value = q.fxaa ? f.ln : 0; u.uOp.value = q.fxaa ? 0 : 1;
    { // de que lado veio cada píxel: matriz da imagem anterior; um corte de câmara não deixa rasto
      const v = u.uMb.value.set(0, 0, 0, 0), M = this._vp || (this._vp = { p: new THREE.Matrix4(), c: new THREE.Vector3(), d: new THREE.Vector3() }), P = u.uPVP.value.copy(M.p), e = cam.matrixWorld.elements, n = _a.set(-e[8], -e[9], -e[10]).normalize(), c0 = _b.set(e[12], e[13], e[14]); M.p.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.uIVP.value.copy(M.p).invert(); void P;
      if (f.mb > 0 && M.cam === cam && M.d.dot(n) > .75 && M.c.distanceTo(c0) < .9) { const k = Math.min(1.1, .0135 / Math.max(dt, .004)) * f.mb; let x = this.vm[0] * k, y = this.vm[1] * k; const l = Math.hypot(x, y); if (l > .10) { x *= .10 / l; y *= .10 / l; } v.set(k, l > .004 ? x : 0, l > .004 ? y : 0, 0); } M.c.copy(c0); M.d.copy(n); M.cam = cam; }
    if (!m.comp.visible) { m.tosco.uniforms.tC.value = t.c.texture; m.tosco.uniforms.uEx.value = f.exposure * (o.exposure || 1) * (1 - f.fade); fsQuad(r, m.tosco, null); } else if (q.fxaa && m.fxaa.visible) { fsQuad(r, m.comp, t.l); m.fxaa.uniforms.tA.value = t.l.texture; m.fxaa.uniforms.uTx.value.set(1 / this.w, 1 / this.h); fsQuad(r, m.fxaa, null); } else fsQuad(r, m.comp, null);
  }
}
void MATS;
