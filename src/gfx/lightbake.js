// Path-tracer simplificado em GPU: lightmaps direccionais por sala + volume de sondas para objectos dinâmicos.
// Saídas: A = fogo/velas (rgb) + céu/janelas (a); B = luz eléctrica (rgb); D = direcção dominante.
import * as THREE from 'three';

const COMMON = /* glsl */`
precision highp float;precision highp int;
layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;layout(location=2) out vec4 oD;
uniform sampler2D tB,tL;uniform int nB,nL,uN;uniform vec3 rMin,rMax,aW,aF,aC;uniform float uOpen;uniform vec4 uWH;
#define TAU 6.2831853
float vdc(uint b){b=(b<<16u)|(b>>16u);b=((b&0x55555555u)<<1u)|((b&0xAAAAAAAAu)>>1u);b=((b&0x33333333u)<<2u)|((b&0xCCCCCCCCu)>>2u);b=((b&0x0F0F0F0Fu)<<4u)|((b&0xF0F0F0F0u)>>4u);b=((b&0x00FF00FFu)<<8u)|((b&0xFF00FF00u)>>8u);return float(b)*2.3283064365386963e-10;}
vec2 ham(int i,int n){return vec2((float(i)+.5)/float(n),vdc(uint(i)));}
bool box(int i,vec3 ro,vec3 rd,out float tN,out vec3 nn){vec4 a=texelFetch(tB,ivec2(0,i),0),b=texelFetch(tB,ivec2(1,i),0);vec3 p=ro-a.xyz;float c=a.w,s=b.w;p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z);vec3 d=rd;d.xz=vec2(c*d.x-s*d.z,s*d.x+c*d.z);
 vec3 m=1./(d+vec3(1e-6)*(step(0.,d)*2.-1.));vec3 n=m*p,k=abs(m)*b.xyz;vec3 t1=-n-k,t2=-n+k;tN=max(max(t1.x,t1.y),t1.z);float tF=min(min(t2.x,t2.y),t2.z);if(tN>tF||tF<0.||tN<=0.)return false;
 vec3 q=-sign(d)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz);nn=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z);return true;}
bool occ(vec3 ro,vec3 rd,float mx){float t;vec3 n;for(int i=0;i<128;i++){if(i>=nB)break;if(box(i,ro,rd,t,n)&&t<mx)return true;}return false;}
vec3 g_dir;
void lights(vec3 p,vec3 n,bool probe,int ns,bool sh,inout vec4 A,inout vec3 B,float W){
 for(int i=0;i<24;i++){if(i>=nL)break;vec4 l0=texelFetch(tL,ivec2(0,i),0),l1=texelFetch(tL,ivec2(1,i),0),l2=texelFetch(tL,ivec2(2,i),0),l3=texelFetch(tL,ivec2(3,i),0),l4=texelFetch(tL,ivec2(4,i),0);
  float acc=0.;vec3 dd=vec3(0);
  for(int s=0;s<ns;s++){vec2 h=ham(s,ns)*2.-1.;vec3 lp=l0.xyz+l2.xyz*h.x+l3.xyz*h.y;vec3 tl=lp-p;float d2=dot(tl,tl);float d=sqrt(d2);vec3 L=tl/d;float nl=probe?.4:max(dot(n,L),0.);if(nl<=0.)continue;
   float at=nl/(d2+.12);if(l4.w>-1.5){float c=dot(-L,l4.xyz);at*=l4.w<-.5?max(c,0.):smoothstep(l4.w,l4.w+.22,c);}
   if(at*l0.w<1e-5)continue;if(sh&&occ(p,L,d-.06))continue;acc+=at;dd+=L*at;}
  acc/=float(ns);dd/=float(ns);vec3 c=l1.rgb*acc*l0.w;float lm=dot(c,vec3(.3,.6,.1))*W;
  if(l1.w<.5)A.rgb+=c*W;else if(l1.w<1.5)B+=c*W;else A.a+=c.b*W;
  g_dir+=dd/max(acc,1e-5)*lm;
  // mancha de luar/relâmpago com caixilhos
  if(l1.w>1.5&&uOpen<.5){vec3 wn=l4.xyz;vec3 L=normalize(-wn+vec3(0,.85,0)+cross(wn,vec3(0,1,0))*.4);float nl=probe?.25:max(dot(n,L),0.);if(nl>0.){float t=dot(l0.xyz-p,-wn)/max(dot(L,-wn),1e-4);vec3 q=p+L*t-l0.xyz;float u=dot(q,l2.xyz)/dot(l2.xyz,l2.xyz),v=dot(q,l3.xyz)/dot(l3.xyz,l3.xyz);
    float e=.03;float k=smoothstep(1.+e,1.-e,abs(u))*smoothstep(1.+e,1.-e,abs(v));vec2 b=abs(fract(vec2(u*.5+.5,v*.5+.5)*vec2(2.,3.)+.5)-.5)/vec2(2.,3.)*vec2(length(l2.xyz),length(l3.xyz))*2.;k*=smoothstep(.02,.06,b.x)*smoothstep(.02,.06,b.y);
    if(k>0.&&t>0.&&!(sh&&occ(p,L,t-.05))){A.a+=k*nl*2.6*W;g_dir+=L*k*nl*1.2*W;}}}
 }}
void trace(vec3 p,vec3 n,bool probe,out vec4 A,out vec3 B,out vec4 D){A=vec4(0);B=vec3(0);g_dir=vec3(0);lights(p,n,probe,uN>20?12:5,true,A,B,1.);float lumD=dot(A.rgb+B,vec3(.3,.6,.1))+A.a;
 vec3 T=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),Bt=cross(n,T);vec4 gA=vec4(0);vec3 gB=vec3(0);float open=0.;
 for(int i=0;i<uN;i++){vec2 h=ham(i,uN);vec3 rd;if(probe){float z=1.-2.*h.x,r=sqrt(1.-z*z);rd=vec3(r*cos(TAU*h.y),z,r*sin(TAU*h.y));}else{float r=sqrt(h.x);rd=normalize(T*r*cos(TAU*h.y)+Bt*r*sin(TAU*h.y)+n*sqrt(1.-h.x));}
  float t=1e5;vec3 hn=vec3(0,1,0),al=aW;for(int j=0;j<128;j++){if(j>=nB)break;float q;vec3 nn;if(box(j,p,rd,q,nn)&&q<t){t=q;hn=nn;al=texelFetch(tB,ivec2(2,j),0).rgb;}}
  vec3 m=1./(rd+1e-6);vec3 te=max((rMin-p)*m,(rMax-p)*m);float ts=min(te.x,min(te.y,te.z));
  bool sky=false;if(ts<t){t=ts;if(te.y<=te.x&&te.y<=te.z){hn=vec3(0.,-sign(rd.y),0.);al=rd.y>0.?aC:aF;if(rd.y>0.&&uOpen>.5)sky=true;}else if(te.x<te.z){hn=vec3(-sign(rd.x),0.,0.);if(uOpen>.5&&p.y+rd.y*ts>(rd.x<0.?uWH.z:uWH.w))sky=true;}else{hn=vec3(0.,0.,-sign(rd.z));if(uOpen>.5&&p.y+rd.y*ts>(rd.z<0.?uWH.x:uWH.y))sky=true;}}
  if(sky){gA.a+=1.;continue;}
  vec4 a2=vec4(0);vec3 b2=vec3(0);vec3 sv=g_dir;lights(p+rd*max(t-.02,0.),hn,false,1,false,a2,b2,1.);g_dir=sv;
  // segunda reflexão aproximada + oclusão por proximidade
  float near=smoothstep(0.,1.6,t);a2.rgb+=.10*lumD*near*0.;gA.rgb+=a2.rgb*al*mix(.55,1.,near);gA.a+=a2.a*al.b*mix(.55,1.,near);gB+=b2*al*mix(.55,1.,near);open+=near;}
 float iN=1./float(uN);float k=1.35;A+=gA*iN*k;B+=gB*iN*k;open*=iN;A.rgb+=vec3(.0035,.004,.005)*open;
 float tot=dot(A.rgb+B,vec3(.3,.6,.1))+A.a+1e-5;D=vec4(g_dir/tot,open);float l=length(D.xyz);if(l>1.)D.xyz/=l;}
`;
const mkTex = (arr, w) => { const n = Math.max(1, arr.length); const d = new Float32Array(w * n * 4); arr.forEach((r, i) => d.set(r, i * w * 4)); const t = new THREE.DataTexture(d, w, n, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };

// room: {min,max,open,albedo:{w,f,c}, occ:[{x,y,z,hx,hy,hz,ry,al}], lights:[...], rects:[{o,u,v,n,ax,ay,aw,ah}], size}
export function bakeRoom(renderer, room, q) {
  const boxes = room.occ.slice(0, 128).map(b => [b.x, b.y, b.z, Math.cos(b.ry || 0), b.hx, b.hy, b.hz, Math.sin(b.ry || 0), ...(b.al || [.25, .22, .18]), 0]);
  const LT = { fire: 0, elec: 1, win: 2 };
  const ls = room.lights.slice(0, 24).map(l => { const s = l.s ?? .08; const u = l.u || [s, 0, s * .4], v = l.v || [0, s * .5, s]; const d = l.dir || [0, -1, 0]; return [l.x, l.y, l.z, l.i, ...l.c, LT[l.k], ...u, 0, ...v, 0, ...d, l.cos ?? (l.k === 'win' ? -1 : -2)]; });
  const tB = mkTex(boxes, 3), tL = mkTex(ls, 5); const v3 = a => new THREE.Vector3(...a);
  const uni = { tB: { value: tB }, tL: { value: tL }, nB: { value: boxes.length }, nL: { value: ls.length }, uN: { value: q.rays }, rMin: { value: v3(room.min) }, rMax: { value: v3(room.max) }, uOpen: { value: room.open ? 1 : 0 }, uWH: { value: new THREE.Vector4(...(room.wh || [1e3, 1e3, 1e3, 1e3])) }, aW: { value: v3(room.albedo.w) }, aF: { value: v3(room.albedo.f) }, aC: { value: v3(room.albedo.c) } };
  const size = room.size;
  const opt = { count: 3, type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  // --- lightmap
  const rt = new THREE.WebGLRenderTarget(size, size, opt); const P = [], O = [], U = [], V = [], ST = [];
  for (const r of room.rects) {
    const g = 1, q4 = [[-g, -g], [r.aw + g, -g], [r.aw + g, r.ah + g], [-g, -g], [r.aw + g, r.ah + g], [-g, r.ah + g]];
    for (const [a, b] of q4) { P.push((r.ax + a) / size * 2 - 1, (r.ay + b) / size * 2 - 1, 0); O.push(...r.o); U.push(...r.u); V.push(...r.v); ST.push(a / r.aw, b / r.ah, .4 / r.aw, .4 / r.ah); }
  }
  const geo = new THREE.BufferGeometry(); const at = (n, a, s) => geo.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s)); at('position', P, 3); at('o', O, 3); at('u', U, 3); at('v', V, 3); at('st', ST, 4);
  if (!progs.lm) progs.lm = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, depthTest: false, depthWrite: false, uniforms: cpU(uni), vertexShader: `precision highp float;in vec3 position,o,u,v;in vec4 st;out vec3 vo,vu,vv;out vec4 vs;void main(){vo=o;vu=u;vv=v;vs=st;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: COMMON + `in vec3 vo,vu,vv;in vec4 vs;void main(){vec2 s=clamp(vs.xy,vs.zw,1.-vs.zw);vec3 n=normalize(cross(vu,vv));vec3 p=vo+vu*s.x+vv*s.y+n*.015;vec4 A,D;vec3 B;trace(p,n,false,A,B,D);oA=A;oB=vec4(B,1.);oD=D;}` });
  setU(progs.lm, uni);
  const sc = new THREE.Scene(), cam = new THREE.Camera(); const mesh = new THREE.Mesh(geo, progs.lm); mesh.frustumCulled = false; sc.add(mesh);
  renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear();
  // às fatias: no Windows, um só desenho com mais de dois segundos faz o sistema reiniciar a placa gráfica
  { const N = size > 256 ? 12 : size > 128 ? 6 : 3, gl = renderer.getContext(); rt.scissorTest = true; for (let i = 0; i < N; i++) { const a = Math.floor(size * i / N), b = Math.floor(size * (i + 1) / N); rt.scissor.set(0, a, size, b - a); renderer.setRenderTarget(rt); renderer.render(sc, cam); gl.flush(); } rt.scissorTest = false; }
  // --- sondas
  const sz = [0, 1, 2].map(i => room.max[i] - room.min[i]); const step = room.open ? 2.4 : 1.0; const n = sz.map((s, i) => Math.max(2, Math.min(24, Math.round(s / (i === 1 ? step * .8 : step)) + 1)));
  const o3 = { ...opt, count: 1 }; const p3 = new THREE.WebGL3DRenderTarget(n[0], n[1], n[2], o3);
  for (let i = 0; i < 2; i++) { const t = new THREE.Data3DTexture(null, n[0], n[1], n[2]); t.isRenderTargetTexture = true; p3.textures.push(t); }
  p3._setTextureOptions(o3);
  if (!progs.pr) progs.pr = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: cpU({ ...uni, uZ: { value: 0 }, uD: { value: v3(n) } }), vertexShader: `precision highp float;in vec3 position;out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: COMMON + `in vec2 vUv;uniform float uZ;uniform vec3 uD;void main(){vec3 c=vec3(vUv,uZ);vec3 k=clamp((c-.5/uD)/(1.-1./uD),0.,1.);vec3 p=mix(rMin+.12,rMax-.12,k);vec4 A,D;vec3 B;trace(p,vec3(0,1,0),true,A,B,D);oA=A;oB=vec4(B,1.);oD=D;}` });
  const up = { ...uni, uZ: { value: 0 }, uD: { value: v3(n) } }; setU(progs.pr, up);
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); mesh.geometry = tri; mesh.material = progs.pr;
  for (let z = 0; z < n[2]; z++) { progs.pr.uniforms.uZ.value = (z + .5) / n[2]; progs.pr.uniformsNeedUpdate = true; renderer.setRenderTarget(p3, z); renderer.render(sc, cam); }
  renderer.setRenderTarget(null); geo.dispose(); tri.dispose(); tB.dispose(); tL.dispose();
  return { lm: rt, probe: p3, n, dispose() { rt.dispose(); p3.dispose(); } };
}
const progs = {}; const cpU = u => { const o = {}; for (const k in u) o[k] = { value: u[k].value }; return o; };
// o renderer guarda a referência inicial dos uniformes: mudar valores, nunca o objecto
const setU = (m, u) => { for (const k in u) m.uniforms[k].value = u[k].value; m.uniformsNeedUpdate = true; };
