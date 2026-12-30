// Céu procedural (tempestade com cidade em chamas / tarde dourada / alvorada), chuva, fogo, fumo, faíscas, pó.
import * as THREE from 'three';
import { G, makeMat } from './materials.js';
import { rng } from '../util.js';

const NO = `float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}`;
const PRES = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export function makeSky(kind) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, defines: Object.fromEntries(kind.toUpperCase().split(' ').map(k => [k, 1])), uniforms: { uTime: G.uTime, uFlash: { value: 0 }, uFA: { value: 0 }, uSunD: G.uSunD, uSunC: G.uSunC, uFog: G.uFog },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `precision highp float;varying vec3 d;uniform float uTime,uFlash,uFA;uniform vec3 uSunD,uSunC;uniform vec4 uFog;${NO}
void main(){vec3 r=normalize(d);float el=r.y;float az=atan(r.x,r.z);vec3 c;
#ifdef STORM
 vec2 p=r.xz/(max(el,0.)+.22);float n=fb(p*1.1+vec2(uTime*.02,uTime*.011));float n2=fb(p*2.7-vec2(uTime*.03,0.)+n);float cl=smoothstep(.25,.85,n*.65+n2*.45);
 c=mix(vec3(.014,.024,.034),vec3(.072,.098,.115),cl);
 float fd=.5+.5*cos(az-uFA);c+=uFlash*vec3(.55,.68,1.)*(.08+pow(fd,6.)*1.6*smoothstep(.2,.9,n2)*exp(-abs(el-.35)*2.2));
 float sd=max(dot(r,uSunD),0.);float mo=smoothstep(.99955,.9997,sd)*(.75+.25*n);
 #ifdef CAPA
 float vl=smoothstep(.35,.75,n2*.7+n*.4);c=mix(vec3(.040,.056,.078),vec3(.150,.185,.230),smoothstep(.18,.82,n*.6+n2*.5))*(.72+.5*smoothstep(.75,.0,el));c+=vec3(.16,.20,.25)*pow(sd,9.)*(1.-vl*.45)+vec3(.20,.24,.28)*pow(sd,70.)*(1.-vl*.6);
 #else
 c+=mo*vec3(1.6,1.9,2.0)*(1.-cl*.8)+(vec3(.30,.44,.50)*pow(sd,260.)+vec3(.075,.115,.135)*pow(sd,14.))*(1.-cl*.35);
 #endif

 for(int k=0;k<2;k++){float hh=.05+float(k)*-.018+.050*fb(vec2(az*(k==0?2.2:4.),float(k)*7.+1.))+.012*fb(vec2(az*(k==0?40.:70.),3.));float s=smoothstep(hh+.002,hh-.002,el);vec3 b=mix(uFog.rgb*1.7,vec3(.020,.032,.036),k==0?.35:.75);c=mix(c,b+uFlash*vec3(.05,.065,.09),s);}
 c=mix(c,uFog.rgb*1.5+uFlash*.05,smoothstep(.10,-.05,el)*.7);
#else
 float sd=max(dot(r,uSunD),0.);vec3 zen,hor;
 #ifdef DAWN
 zen=vec3(.13,.24,.46);hor=vec3(.98,.60,.36);
 #else
 zen=vec3(.13,.30,.62);hor=vec3(.66,.72,.72);
 #endif
 c=mix(hor,zen,pow(clamp(el,0.,1.),.52));c+=uSunC*(pow(sd,900.)*5.+pow(sd,60.)*.18+pow(sd,7.)*.10);
 vec2 p=r.xz/(max(el,0.)+.12);float n=fb(p*.85+uTime*.006);float n2=fb(p*2.6+n*2.-uTime*.01);float cl=smoothstep(.48,.78,n*.75+n2*.36)*smoothstep(.0,.16,el);float th=smoothstep(.55,.95,n*.75+n2*.36);
 vec3 cc=mix(vec3(1.18,1.10,1.0),vec3(.60,.62,.68),th);
 #ifdef DAWN
 cc=mix(vec3(1.35,.82,.52),vec3(.44,.40,.50),th);
 #endif
 c=mix(c,cc+uSunC*.10*pow(sd,5.),cl*.88);
 float hh=.03+.028*fb(vec2(az*5.,1.))+.022*fb(vec2(az*22.,3.));float tr=smoothstep(hh+.003,hh-.003,el-.0);vec3 far=mix(uFog.rgb*.9,vec3(.12,.16,.13),.45);c=mix(c,far,tr);
#endif
 gl_FragColor=vec4(c,0.);}` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(80, 40, 24), m); s.frustumCulled = false; s.renderOrder = -10; s.matrixAutoUpdate = false; return s;
}
// chuva: riscos instanciados à volta da câmara + salpicos no chão
export function makeRain(n) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 4); const R = rng(3); for (let i = 0; i < n * 4; i++) a[i] = R(); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const U = { uTime: G.uTime, uAmt: { value: 1 }, uL: { value: new THREE.Vector3(.2, .25, .32) }, uFlP: G.uFlP, uFlD: G.uFlD, uFlC: G.uFlC, uBox: { value: new THREE.Vector4(-100, -100, 100, 100) } };
  const m = new THREE.ShaderMaterial({ ...PRES, uniforms: U, side: THREE.DoubleSide, vertexShader: `attribute vec4 a;uniform float uTime;uniform vec4 uBox;varying float vA;varying vec3 vP;varying vec2 q;void main(){vec3 B=vec3(18.,11.,18.);vec3 p=a.xyz*B;p.y=B.y-mod(a.y*B.y+uTime*(13.+a.w*5.),B.y);vec3 o=cameraPosition-B*vec3(.5,0.,.5);p.xz=mod(a.xz*B.xz-cameraPosition.xz,B.xz)-B.xz*.5+cameraPosition.xz;p.x+=p.y*.07;p.y+=cameraPosition.y-3.5;vec3 up=normalize(vec3(.07,1.,.0));vec3 v=normalize(p-cameraPosition);vec3 s=normalize(cross(up,v));float w=.0035+.0022*a.w;p+=s*position.x*w+up*position.y*(.34+.25*a.w);vP=p;q=position.xy;vA=step(uBox.x,p.x)*step(uBox.y,p.z)*step(p.x,uBox.z)*step(p.z,uBox.w)*step(-.1,p.y)*smoothstep(.4,1.4,length(p-cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying float vA;varying vec3 vP;varying vec2 q;uniform vec3 uL,uFlP,uFlD,uFlC;uniform float uAmt;void main(){vec3 t=vP-uFlP;float d=length(t);float c=smoothstep(.84,.97,dot(t/d,uFlD));float e=smoothstep(0.,.3,q.y)*smoothstep(1.,.5,q.y);gl_FragColor=vec4((uL*.55+uFlC*c*.10/(1.+d*d*.06))*vA*e*uAmt*.42,0.);}` });
  const r = new THREE.Mesh(g, m); r.frustumCulled = false; r.renderOrder = 20;
  const g2 = new THREE.InstancedBufferGeometry(); g2.setAttribute('position', g.attributes.position); g2.setIndex(g.index); g2.setAttribute('a', g.attributes.a); g2.instanceCount = Math.min(n, 700);
  const m2 = new THREE.ShaderMaterial({ ...PRES, uniforms: U, side: THREE.DoubleSide, vertexShader: `attribute vec4 a;uniform float uTime;uniform vec4 uBox;varying vec2 q;varying float t,vA;varying vec3 vP;float h(float n){return fract(sin(n)*43758.5);}void main(){float T=uTime*(2.2+a.w)+a.y*9.;t=fract(T);float k=floor(T);vec2 r=vec2(h(k+a.x*77.),h(k*1.7+a.z*91.));vec2 B=vec2(16.);vec2 p=mod(r*B-cameraPosition.xz,B)-B*.5+cameraPosition.xz;vec3 P=vec3(p.x,.01,p.y);vec3 v=normalize(P-cameraPosition);vec3 s=normalize(cross(vec3(0,1,0),v));float z=.022+.03*a.w;P+=s*position.x*z*(.5+t)+vec3(0,1,0)*position.y*z*1.5*(.4+sin(t*3.1));vP=P;q=position.xy;vA=step(uBox.x,P.x)*step(uBox.y,P.z)*step(P.x,uBox.z)*step(P.z,uBox.w);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader: `varying vec2 q;varying float t,vA;varying vec3 vP;uniform vec3 uL,uFlP,uFlD,uFlC;uniform float uAmt;void main(){float r=length(vec2(q.x,(q.y-.0)*1.1));float c=smoothstep(.12,.0,abs(r-.25-t*.6))*(1.-t);vec3 tt=vP-uFlP;float d=length(tt);float f=smoothstep(.84,.97,dot(tt/d,uFlD));gl_FragColor=vec4((uL+uFlC*f*.16/(1.+d*d*.08))*c*vA*uAmt*.42,0.);}` });
  const s = new THREE.Mesh(g2, m2); s.frustumCulled = false; s.renderOrder = 19; const o = new THREE.Group(); o.add(r, s); o.userData.U = U; return o;
}
// chamas: billboards cilíndricos com ruído; fumo por cima
export function makeFire(x, y, z, s) {
  const o = new THREE.Group(); o.position.set(x, y, z); const u = { uTime: G.uTime, uS: { value: x * 3.1 + z } };
  const vs = k => `varying vec2 q;void main(){q=vec2(position.x+.5,position.y);vec3 c=(modelMatrix*vec4(0,0,0,1)).xyz;vec3 v=c-cameraPosition;v.y=0.;v=normalize(v);vec3 r=vec3(-v.z,0.,v.x);vec3 p=c+r*position.x*float(${(s * k).toFixed(3)})+vec3(0,1,0)*position.y*float(${(s * (k > 2 ? 6 : 2.3)).toFixed(3)})-v*${(k > 2 ? -.1 : .1).toFixed(2)};gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), new THREE.ShaderMaterial({ ...PRES, uniforms: u, vertexShader: vs(1.7), fragmentShader: `varying vec2 q;uniform float uTime,uS;${NO}void main(){vec2 p=q;float t=uTime*1.4+uS;float n=fb(vec2(p.x*3.+uS,p.y*2.6-t*1.5));float n2=fb(vec2(p.x*7.-uS,p.y*5.-t*2.6));float x=(p.x-.5)*2.+(n-.5)*.9*p.y;float w=.72*(1.-p.y*.85)*smoothstep(-.04,.14,p.y);float f=smoothstep(w,w*.15,abs(x)+(n2-.45)*.65*(.3+p.y));f*=smoothstep(1.,.45,p.y+n2*.35);vec3 c=mix(vec3(1.,.13,.01),vec3(1.,.55,.10),f);c=mix(c,vec3(1.,.85,.42),pow(f,4.));gl_FragColor=vec4(c*f*f*5.5,0.);}` })); f.renderOrder = 12;
  const k = new THREE.Mesh(f.geometry, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { ...u, uSky: G.uSky }, vertexShader: vs(3.4), fragmentShader: `varying vec2 q;uniform float uTime,uS;uniform vec3 uSky;${NO}void main(){float t=uTime*.5+uS;vec2 p=q;p.x+=(p.y*p.y)*-.18;float n=fb(vec2(p.x*3.+uS,p.y*3.-t));float n2=fb(vec2(p.x*7.,p.y*6.-t*1.7)+n);float w=.10+.34*p.y;float a=smoothstep(w,w*.2,abs(p.x-.5)+(n2-.5)*.3)*smoothstep(1.,.35,p.y)*smoothstep(.03,.22,p.y)*smoothstep(.2,.62,n*.5+n2*.6);vec3 c=mix(vec3(.5,.16,.04),vec3(.025,.026,.03)+uSky*.12,smoothstep(.05,.36,p.y));gl_FragColor=vec4(c,a*.72);}` })); k.renderOrder = 11; f.frustumCulled = k.frustumCulled = false; o.add(k, f); o.userData.R = s * 6; return o;
}
// partículas genéricas (fumo, sangue, faíscas, pó, cinza)
export class Particles {
  constructor(scene, n = 260) {
    this.n = n; this.i = 0; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const mk = (k, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.pA = mk('p', 4); this.cA = mk('c', 4); this.kA = mk('k', 4); g.instanceCount = n; this.p = Array.from({ length: n }, () => ({ l: 0 }));
    const mat = add => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: add ? THREE.OneFactor : THREE.SrcAlphaFactor, blendDst: add ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, defines: add ? { ADD: 1 } : {}, uniforms: { uNoise: G.uNoise }, vertexShader: `attribute vec4 p,c,k;varying vec4 vC;varying vec2 q;varying float vK,vS;void main(){vC=c;q=position.xy;vK=k.x;vS=k.w;
#ifdef ADD
float on=step(.5,k.x);
#else
float on=1.-step(.5,k.x);
#endif
vec4 v=viewMatrix*vec4(p.xyz,1.);float a=k.y,s=sin(a),cs=cos(a);vec2 o=mat2(cs,s,-s,cs)*(position.xy*vec2(1.,k.z))*p.w*on;v.xy+=o;gl_Position=projectionMatrix*v;}`, fragmentShader: `precision highp float;varying vec4 vC;varying vec2 q;varying float vK,vS;uniform sampler2D uNoise;void main(){float r=length(q);if(r>1.)discard;
#ifdef ADD
gl_FragColor=vec4(vC.rgb*vC.a*pow(1.-r,1.6),0.);
#else
float n=texture2D(uNoise,q*.22+vS).r;float a=vS<0.?smoothstep(1.,.55,r+(n-.5)*.9):smoothstep(1.,.1,r+(n-.5)*1.1)*smoothstep(.25,.6,n+.12);gl_FragColor=vec4(vC.rgb,vC.a*a);
#endif
}` });
    this.a = new THREE.Mesh(g, mat(false)); this.b = new THREE.Mesh(g, mat(true)); for (const m of [this.a, this.b]) { m.frustumCulled = false; m.renderOrder = 15; scene.add(m); }
  }
  emit(o) { const p = this.p[this.i = (this.i + 1) % this.n]; Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, l: 1, L: 1, s: .1, gs: 0, g: 0, dr: 0, r: 1, gr: 1, b: 1, a: 1, k: 0, rot: Math.random() * 6.3, vr: 0, st: 1, sd: Math.random() }, o); p.L = p.l; p.a0 = p.a; }
  burst(n, f) { for (let i = 0; i < n; i++) this.emit(f(i)); }
  update(dt) { const P = this.pA.array, C = this.cA.array, K = this.kA.array; let any = false; for (let i = 0; i < this.n; i++) { const p = this.p[i], j = i * 4; if (p.l <= 0) { P[j + 3] = 0; continue; } any = true; p.l -= dt; p.vy -= p.g * dt; const d = Math.exp(-p.dr * dt); p.vx *= d; p.vy *= d; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s += p.gs * dt; p.rot += p.vr * dt; if (p.fl !== undefined && p.y < p.fl) { p.y = p.fl; p.vx = p.vz = p.vy = 0; } const t = Math.max(0, p.l / p.L); const a = p.a0 * (p.fi ? Math.min(1, (1 - t) * 6) : 1) * Math.min(1, t * 2.2); P[j] = p.x; P[j + 1] = p.y; P[j + 2] = p.z; P[j + 3] = Math.max(0, p.s); C[j] = p.r; C[j + 1] = p.gr; C[j + 2] = p.b; C[j + 3] = a; K[j] = p.k; K[j + 1] = p.rot; K[j + 2] = p.st; K[j + 3] = p.sd; } this.a.visible = this.b.visible = any || this._w; this._w = any; if (any) this.pA.needsUpdate = this.cA.needsUpdate = this.kA.needsUpdate = true; }
}
// pó em suspensão iluminado pela lanterna
export function makeDust(n = 160) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PRES, uniforms: { uTime: G.uTime, uFlP: G.uFlP, uFlD: G.uFlD, uFlC: G.uFlC, uSunC: G.uSunC, uK: { value: 1 } }, vertexShader: `attribute vec4 a;uniform float uTime;varying vec2 q;varying vec3 vP;varying float f;void main(){vec3 B=vec3(5.,2.6,5.);vec3 p=mod(a.xyz*B+vec3(sin(uTime*.13+a.w*9.),uTime*-.03*(a.w+.3),cos(uTime*.11+a.w*7.))*.5-cameraPosition,B)-B*.5+cameraPosition;vP=p;q=position.xy;f=smoothstep(2.4,1.2,length(p-cameraPosition))*smoothstep(.25,.6,length(p-cameraPosition));vec4 v=viewMatrix*vec4(p,1.);v.xy+=position.xy*(.0022+.003*a.w*a.w);gl_Position=projectionMatrix*v;}`, fragmentShader: `varying vec2 q;varying vec3 vP;varying float f;uniform vec3 uFlP,uFlD,uFlC,uSunC;uniform float uK;void main(){vec3 t=vP-uFlP;float d=length(t);float c=smoothstep(.86,.98,dot(t/d,uFlD));gl_FragColor=vec4((uFlC*c*.10+uSunC*.05)*f*uK*pow(max(0.,1.-length(q)),2.),0.);}` })); m.frustumCulled = false; m.renderOrder = 14; return m; }
void makeMat;
