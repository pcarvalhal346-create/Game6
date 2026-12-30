// Braços em primeira pessoa. O ombro está preso ao corpo; a mão segue a arma; cotovelo e antebraço saem de
// cinemática inversa de dois ossos, para o braço entrar sempre pelo sítio certo do ecrã.
import * as THREE from 'three';
import { clamp, damp, lerp, smooth, angDiff } from '../util.js';
import { G, moveMat } from '../gfx/materials.js';
import { W, FORE, UPPER, vmMat, build } from '../models/weapons.js';
import { mao, manga, maoMat } from '../models/maos.js';

const V3 = THREE.Vector3;
const VS = 'varying vec2 q;uniform mat4 uVP;void main(){q=uv;vec4 w=modelMatrix*vec4(position,1.);gl_Position=uVP*viewMatrix*w;gl_Position.z=-gl_Position.w+(gl_Position.z+gl_Position.w)*.012;}';
export const GUNS = {
  pistola: { mag: 7, ammo: 'mun9', dmg: 21, cd: .26, rel: 1.75, spread: [.030, .0035], noise: 24, kick: .030, hip: [.088, -.106, -.335, .02, .045, 0], ads: [0, -.0655, -.27, 0, 0, 0], fov: 50 },
  espingarda: { mag: 2, ammo: 'cartuchos', dmg: 15, pel: 9, cd: .42, rel: 2.5, spread: [.060, .042], noise: 32, kick: .085, hip: [.112, -.128, -.285, .02, .055, 0], ads: [0, -.0715, -.304, .045, 0, 0], fov: 54 },
  faca: { dmg: 24, cd: .62, noise: 3, hip: [.15, -.155, -.34, 0, 0, 0], ads: [.13, -.14, -.33, 0, 0, 0], fov: 62 },
  incendiaria: { cd: .9, noise: 6, hip: [.15, -.15, -.33, 0, 0, 0], ads: [.13, -.12, -.33, 0, 0, 0], fov: 60 },
  frasco: { cd: .9, noise: 2, hip: [.15, -.15, -.33, 0, 0, 0], ads: [.13, -.12, -.33, 0, 0, 0], fov: 60 },
};

// peças que se montam: arma a que pertencem e o que mudam nela
export const PECAS = {
  silenciador: { a: 'pistola', m: () => ({}) },
  mira: { a: 'pistola', m: D => ({ spread: [D.spread[0] * .85, D.spread[1] * .3], fov: 39, ads: [0, -.0832, -.205, 0, 0, 0] }) },
  carregador: { a: 'pistola', m: () => ({ mag: 12 }) },
  coronha: { a: 'pistola', m: D => ({ spread: [D.spread[0] * .62, D.spread[1] * .8], kick: D.kick * .42, cd: .20, firme: .5 }) },
  cartucheira: { a: 'espingarda', m: () => ({ rel: 1.7 }) },
  estrangulador: { a: 'espingarda', m: D => ({ spread: [.046, .027] }) },
};
const _arma = {};
export function arma(k, p) { // números da arma com as peças que tem
  const D = GUNS[k]; if (!D || !p) return D; const L = Object.keys(PECAS).filter(q => p[q] && PECAS[q].a === k); if (!L.length) return D; const c = k + L; if (_arma[c]) return _arma[c]; let o = { ...D }; for (const q of L) o = { ...o, ...PECAS[q].m(o) }; return _arma[c] = o;
}
// vidro da mira: o ponto está no infinito, por isso segue o eixo da arma e não a posição do olho
const VM = 'varying vec2 q;varying vec3 p,d;uniform mat4 uVP;void main(){q=uv;mat4 m=viewMatrix*modelMatrix;vec4 w=m*vec4(position,1.);p=w.xyz;d=-normalize(m[2].xyz);gl_Position=uVP*w;gl_Position.z=-gl_Position.w+(gl_Position.z+gl_Position.w)*.012;}';
const FM = 'varying vec2 q;varying vec3 p,d;void main(){vec2 u=abs(q-.5)*2.;float b=1.-smoothstep(.86,1.,length(max(u-vec2(.55),0.))/.45);vec3 v=normalize(p);float a=length(v-d);float o=1.-smoothstep(.0036,.0056,a),h=exp(-a*a*7000.)*.30;float r=smoothstep(.55,1.,max(u.x,u.y));gl_FragColor=vec4((vec3(1.7,.012,.008)*o+vec3(1.4,.05,.03)*h+vec3(.006,.012,.018)*(1.+r*1.6))*b,min(1.,o+h*.5)*b);}';

// ombro e sentido do cotovelo, em metros, no espaço da câmara
const side = (x, y, z, px) => ({ s: new V3(x, y, z), pole: new V3(px, -.8, .1).normalize() });
const BODY = {
  base: { R: side(.19, -.27, .03, .62), L: side(-.19, -.27, .03, -.62) },
  pistola: { R: side(.22, -.30, .31, .4), L: side(-.18, -.36, .25, -1) },
  espingarda: { R: side(.18, -.24, .16, .2), L: side(-.12, -.27, .07, -.15) },
};
export const WRIST_MAX = .72; // desvio máximo do pulso (~41 graus)

// curva suave (Hermite) por pontos [t, x, y, z]
function curve(K, t, out) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], p = K[i - 1] || a, n = K[i + 2] || b, h = b[0] - a[0], u = clamp((t - a[0]) / h), u2 = u * u, u3 = u2 * u; const o = [0, 0, 0];
  for (let k = 0; k < 3; k++) { const ma = p === a ? 0 : (b[k + 1] - p[k + 1]) / (b[0] - p[0]) * h, mb = n === b ? 0 : (n[k + 1] - a[k + 1]) / (n[0] - a[0]) * h; o[k] = (2 * u3 - 3 * u2 + 1) * a[k + 1] + (u3 - 2 * u2 + u) * ma + (-2 * u3 + 3 * u2) * b[k + 1] + (u3 - u2) * mb; }
  return out.set(...o);
}
// golpes: P = posição do pulso, B = para onde aponta a lâmina (ou o gargalo da garrafa)
const KNIFE = [.150, -.178, -.330], KB = [-.42, .74, -.52];
const MOVES = {
  corte: { P: [[0, ...KNIFE], [.17, .205, -.085, -.285], [.35, .070, -.080, -.400], [.50, -.085, -.140, -.385], [.63, -.105, -.200, -.345], [1, ...KNIFE]], B: [[0, ...KB], [.17, .30, .93, .05], [.35, -.22, .52, -.82], [.50, -.82, .02, -.57], [.63, -.84, -.02, -.50], [1, ...KB]] },
  reves: { P: [[0, ...KNIFE], [.19, -.060, -.105, -.315], [.37, .040, -.105, -.405], [.53, .185, -.150, -.375], [.66, .215, -.190, -.335], [1, ...KNIFE]], B: [[0, ...KB], [.19, -.72, .66, -.18], [.37, -.18, .46, -.87], [.53, .52, .22, -.82], [.66, .46, .40, -.78], [1, ...KB]] },
  lanca: { P: [[0, .150, -.170, -.330], [.26, .215, -.020, -.200], [.36, .190, .005, -.290], [.47, .120, -.045, -.455], [.62, .080, -.200, -.400], [.78, .130, -.360, -.300], [1, .150, -.170, -.330]], B: [[0, .05, .97, -.20], [.26, .10, .82, .56], [.36, .08, .92, .10], [.47, .0, .62, -.78], [.62, -.10, .30, -.95], [.78, 0, .9, -.4], [1, .05, .97, -.20]] },
};
export const ATIRA = new Set(['incendiaria', 'frasco']); // o que se atira à mão
const smoothK = (a, b, c, d, x) => smooth(a, b, x) * (1 - smooth(c, d, x));

export class Arms {
  constructor(cam) {
    this.g = new THREE.Group(); cam.add(this.g); this.mats = new Set(); this.w = {}; this.cur = null; this.t = {}; this.hm = maoMat(); this.mats.add(this.hm); this.kick = 0; this.kickR = 0; this.sway = [0, 0]; this.bob = 0; this.up = 0; this.rel = 0; this.det = 0; this.swing = 0; this.move = 'corte'; this.dbg = {};
    const mf = (n, o) => { const k = n + JSON.stringify(o); const m = this.t[k] || (this.t[k] = vmMat(n, o)); this.mats.add(m); return m; };
    const mesh = (p, par, o = [0, 0, 0]) => { if (Array.isArray(p)) { o = p[1]; p = p[0]; } const m = build(p, mf); m.position.set(...o); par.add(m); return m; };
    const hand = (par, kind, p = [0, 0, 0], r = [0, 0, 0]) => { const M = mao(kind), h = new THREE.Mesh(M.g, this.hm); h.position.set(...p); h.rotation.set(...r); par.add(h); h.userData = { kind, w: M.w.clone(), d: M.d.clone() }; return h; };
    { const r = new THREE.Group(), P = W.pistola(), x = this.w.pistola = { r }; x.f = mesh(P.f, r); x.s = mesh(P.s, r); x.h = mesh(P.h, r); x.m = mesh(P.m, r); x.q = mesh(P.q, r); x.mi = new THREE.Group(); x.s.add(x.mi); mesh(P.mi, x.mi); { const v = new THREE.Mesh(new THREE.PlaneGeometry(.0262, .0190), new THREE.ShaderMaterial({ uniforms: { uVP: G.uVP }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: VM, fragmentShader: FM })); v.position.set(0, .0803, -.018); x.mi.add(v); } x.ml = mesh(P.ml, x.m); x.co = mesh(P.co, r); x.R = hand(r, 'R'); x.L = hand(r, 'sup'); x.M = hand(r, 'mag'); }
    { const r = new THREE.Group(), P = W.espingarda(), x = this.w.espingarda = { r }; x.f = mesh(P.f, r); x.b = new THREE.Group(); x.b.position.set(0, .008, -.052); r.add(x.b); const off = new THREE.Group(); off.position.set(0, -.008, .052); x.b.add(off); mesh(P.b, off); x.sh = mesh(P.sh, off); x.es = mesh(P.es, off); x.ca = mesh(P.ca, r); x.R = hand(r, 'R', [0, -.012, .075], [.55, 0, 0]); x.S = hand(off, 'shell'); x.L = hand(off, 'fore', [0, 0, -.19]); }
    { const r = new THREE.Group(), x = this.w.faca = { r }; const k = new THREE.Group(); mesh(W.faca().f, k); k.rotation.set(Math.PI / 2, 0, 0); k.position.set(0, .004, .006); r.add(k); x.R = hand(r, 'fist'); }
    for (const [n, y] of [['incendiaria', -.222], ['frasco', -.085]]) { const r = new THREE.Group(), x = this.w[n] = { r }; const k = new THREE.Group(); mesh(W[n]().f, k); k.position.set(0, y, .005); r.add(k); x.R = hand(r, 'fist'); x.o = k; }
    { const r = new THREE.Group(), x = this.w.detector = { r }; mesh(W.detector().f, r); x.H = hand(r, 'det', [0, -.05, 0]); const c = this.cv = document.createElement('canvas'); c.width = 160; c.height = 122; this.tx = new THREE.CanvasTexture(c); this.tx.minFilter = THREE.LinearFilter; this.tx.generateMipmaps = false; const s = new THREE.Mesh(new THREE.PlaneGeometry(.088, .066), new THREE.ShaderMaterial({ uniforms: { uVP: G.uVP, t: { value: this.tx } }, vertexShader: VS, fragmentShader: 'varying vec2 q;uniform sampler2D t;void main(){vec3 c=texture2D(t,q).rgb;gl_FragColor=vec4(c*c*1.7+vec3(.004,.010,.006),0.);}' })); s.position.set(0, .078, .0195); r.add(s); }
    for (const k in this.w) { this.w[k].r.visible = false; this.g.add(this.w[k].r); }
    const limb = s => { const L = manga(s, this.hm); this.g.add(L.m); return L; }; this.limbs = { R: limb('r'), L: limb('l'), D: limb('l') };
    this.fl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { uVP: G.uVP, k: { value: 0 }, s: { value: 0 } }, transparent: true, premultipliedAlpha: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: VS, fragmentShader: 'varying vec2 q;uniform float k,s;void main(){vec2 p=(q-.5)*2.;float r=length(p),a=atan(p.y,p.x);float f=pow(max(0.,1.-r),2.2)*(1.+.8*sin(a*5.+s)*sin(a*3.-s*2.));float c=pow(max(0.,1.-r*2.4),2.);gl_FragColor=vec4((vec3(1.,.55,.18)*f*3.+vec3(1.,.9,.7)*c*8.)*k,0.);}' })); this.fl.visible = false; this.g.add(this.fl); this.g.traverse(o => { o.frustumCulled = false; }); this.vp = new THREE.PerspectiveCamera(46, 2, .01, 5);
  }
  room(u) { if (this._u === u) return; this._u = u; for (const m of this.mats) moveMat(m, u); }
  dispose() { this.g.removeFromParent(); }
  aspect(a) { this.vp.aspect = a; this.vp.fov = a < 1.7 ? 50 : 46; this.vp.updateProjectionMatrix(); G.uVP.value.copy(this.vp.projectionMatrix); }
  flash(big) { this.fk = 1; const p = this.cur === 'espingarda' ? [0, .03, -.70] : [0, .0445, this.w.pistola.q.visible ? -.32 : -.20]; this.fp = p; this.fs = big; }
  screen(dt, P, list, t) { // varrimento do detector
    this.sc = (this.sc || 0) + dt; if (this.sc < .066) return; this.sc = 0; const c = this.cv, x = c.getContext('2d'), w = c.width, h = c.height, cx = w / 2, cy = h * .94, R = h * .86; x.fillStyle = 'rgba(4,14,9,.42)'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(70,190,110,.33)'; x.lineWidth = 1; for (let i = 1; i <= 4; i++) { x.beginPath(); x.arc(cx, cy, R * i / 4, Math.PI, 0); x.stroke(); } for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); x.stroke(); }
    const sw = (t * .9) % 1; x.strokeStyle = `rgba(150,255,180,${.8 * (1 - sw)})`; x.lineWidth = 2.4; x.beginPath(); x.arc(cx, cy, R * sw, Math.PI, 0); x.stroke(); let near = 0; for (const e of list) { const dx = e.x - P.x, dz = e.z - P.z; const d = Math.hypot(dx, dz); if (d > 16) continue; const mv = e.moving ? 1 : .25; const a = angDiff(P.yaw, Math.atan2(-dx, -dz)); const X = cx - Math.sin(a) * d / 16 * R, Y = cy - Math.cos(a) * d / 16 * R; if (Y > cy + 4) continue; const k = mv * clamp(1 - Math.abs(sw - d / 16) * 2.4, .18, 1); x.fillStyle = e.big ? `rgba(255,96,60,${k})` : `rgba(190,255,150,${k})`; x.beginPath(); x.arc(X, Y, (e.big ? 6 : 3.4) + k * 1.5, 0, 7); x.fill(); near = Math.max(near, mv * (1 - d / 16)); } x.fillStyle = 'rgba(160,240,170,.8)'; x.font = '700 11px monospace'; x.fillText('VIB ' + (near * 99 | 0).toString().padStart(2, '0'), 6, 13); x.fillText('16 m', w - 34, 13); if (Math.random() < .08) { x.fillStyle = 'rgba(140,255,170,.14)'; x.fillRect(0, Math.random() * h, w, 3); } this.tx.needsUpdate = true; this.near = near;
  }
  // cotovelo para um pulso em P; o ombro acompanha se o braço não chegar
  elbow(side, P, out, body = 'base') {
    const { s, pole } = (BODY[body] || BODY.base)[side]; const S = this._s = (this._s || new V3()).copy(s), D = new V3().subVectors(P, S); let d = D.length(); const max = (FORE + UPPER) * .985; if (d > max) { S.addScaledVector(D, (d - max) / d); D.subVectors(P, S); d = max; } D.divideScalar(d);
    const a = (UPPER * UPPER - FORE * FORE + d * d) / (2 * d), h = Math.sqrt(Math.max(0, UPPER * UPPER - a * a)); const N = new V3().copy(pole).addScaledVector(D, -pole.dot(D)).normalize(); this._n = N; return out.copy(S).addScaledVector(D, a).addScaledVector(N, h);
  }
  // liga uma mão ao ombro
  limb(id, side, h, vis) {
    const L = this.limbs[id]; L.m.visible = !!vis; if (!vis) { delete this.dbg[id]; return; } const M = this._m = this._m || new THREE.Matrix4(); M.identity(); for (let o = h; o !== this.g; o = o.parent) { o.updateMatrix(); M.premultiply(o.matrix); }
    const P = h.userData.w.clone().applyMatrix4(M), E = this.elbow(side, P, new V3(), id === 'D' ? 'base' : this.cur), F = new V3().subVectors(E, P).normalize(), U = new V3().subVectors(this._s, E).normalize(); L.f.position.copy(P); this.frame(L.f, F); L.u.position.copy(E); this.frame(L.u, U); L.f.updateMatrixWorld(true); L.u.updateMatrixWorld(true);
    const q = this._q = this._q || new THREE.Quaternion(); q.setFromRotationMatrix(this._r = (this._r || new THREE.Matrix4()).extractRotation(M)); const nat = h.userData.d.clone().applyQuaternion(q); this.dbg[id] = { wrist: P, elbow: E, dev: Math.acos(clamp(nat.dot(F), -1, 1)), bend: Math.acos(clamp(-F.dot(U), -1, 1)) };
  }
  frame(o, z) { const n = this._n, y = new V3().copy(n).addScaledVector(z, -n.dot(z)).normalize(), x = new V3().crossVectors(y, z); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }
  // mão livre: dá-se o pulso e a direcção do punho; a rotação sai do antebraço, com limite anatómico
  grip(r, h, P, B) {
    const E = this.elbow('R', P, new V3()), F = E.sub(P).normalize(), d = h.userData.d; B.normalize(); const nat = Math.acos(d.y), a = Math.acos(clamp(B.dot(F), -1, 1)), lim = clamp(a, nat - WRIST_MAX, nat + WRIST_MAX);
    const N = new V3().copy(B).addScaledVector(F, -B.dot(F)); if (N.lengthSq() < 1e-6) N.set(0, 1, 0).addScaledVector(F, -F.y); N.normalize(); if (lim !== a) B.copy(F).multiplyScalar(Math.cos(lim)).addScaledVector(N, Math.sin(lim));
    const fp = new V3().copy(F).addScaledVector(B, -F.dot(B)).normalize(), dp = new V3(d.x, 0, d.z).normalize(); const X = new V3().crossVectors(B, fp), x = new V3(0, 1, 0).cross(dp); const A = new THREE.Matrix4().makeBasis(B, fp, X), C = new THREE.Matrix4().makeBasis(new V3(0, 1, 0), dp, x).transpose();
    r.quaternion.setFromRotationMatrix(A.multiply(C)); r.position.copy(P).sub(h.userData.w.clone().applyQuaternion(r.quaternion));
  }
  ecra() { if (!this.cur || !this.pt || this.pt.z > -.05) return null; const p = this.pt, e = this.vp.projectionMatrix.elements; return [p.x / -p.z * e[0] * .5, p.y / -p.z * e[5] * .5]; } // ponto da arma no ecrã, para o desfoque de movimento
  slash() { const t = this.tt || 0; this.move = ATIRA.has(this.cur) ? 'lanca' : t - (this.last ?? -9) < 1.1 && this.move === 'corte' ? 'reves' : 'corte'; this.last = t; this.swing = 1; return this.move; }
  update(dt, s) { // s: {weapon, ads, move, run, look:[dx,dy], reload:0..1, det, crouch, air}
    this.tt = s.t; if (this.next === undefined) this.next = s.weapon; if (s.weapon !== this.next) this.next = s.weapon; if (this.cur !== this.next) { this.up = Math.max(0, this.up - dt * 5); if (this.up <= 0) { if (this.cur) this.w[this.cur].r.visible = false; this.cur = this.next; this.swing = 0; if (this.cur) this.w[this.cur].r.visible = true; } } else this.up = Math.min(1, this.up + dt * 3.6);
    const wantDet = s.det && this.cur !== 'espingarda' && s.reload <= 0; this.det = damp(this.det, wantDet ? 1 : 0, 9, dt); if (!wantDet && this.det < .01) this.det = 0;
    this.sway[0] = damp(this.sway[0], clamp(s.look[0] * 2.2, -.09, .09), 9, dt); this.sway[1] = damp(this.sway[1], clamp(s.look[1] * 2.2, -.07, .07), 9, dt); const m = s.move * (1 - s.ads * .75); this.bobA = damp(this.bobA || 0, m, 8, dt); const b = s.phase, bx = Math.sin(b) * .0075 * this.bobA * (s.run ? 2.1 : 1), by = -Math.abs(Math.cos(b)) * .0075 * this.bobA * (s.run ? 2 : 1) + .003; const br = Math.sin(s.t * 1.5) * .0016 * (1 - s.ads * .6) + (s.hurt ? Math.sin(s.t * 2.7) * .002 : 0);
    this.kick = damp(this.kick, 0, 13, dt); this.kickR = damp(this.kickR, 0, 10, dt); const A = smooth(0, 1, s.ads); const runk = this.runK = damp(this.runK || 0, s.run && s.reload <= 0 ? 1 : 0, 7, dt); this.g.position.set(this.sway[0] * .16 + bx, this.sway[1] * .14 + by + br, 0); this.g.rotation.set(this.sway[1] * .35, this.sway[0] * .5, this.sway[0] * .3);
    const c = this.cur, u = s.reload, q = 1 - smooth(0, 1, this.up); let hR = null, hL = null;
    if (c === 'faca' || ATIRA.has(c)) { const x = this.w[c], P = new V3(), B = new V3(), K = MOVES[c !== 'faca' ? 'lanca' : this.move]; const w = this.swing > 0 ? 1 - this.swing : 0; if (this.swing > 0) this.swing = Math.max(0, this.swing - dt * (c === 'faca' ? 2.4 : 1.7)); curve(K.P, w, P); curve(K.B, w, B); P.y -= q * .22 + runk * .02; P.z += runk * .03; this.pt = (this.pt || new V3()).copy(P).addScaledVector(B, .15); if (c !== 'faca') x.o.visible = w < .46 || w > .78; this.grip(x.r, x.R, P, B); hR = x.R; }
    else if (c) { const D = arma(c, s.pecas), x = this.w[c], pc = s.pecas || {}; const p = D.hip.map((v, i) => lerp(v, D.ads[i], A)); let rx = p[3] - q * .9 + this.kickR * (1 - A * .55), ry = p[4], rz = p[5]; let X = p[0], Y = p[1] - q * .16, Z = p[2] + this.kick * .055 * (c === 'pistola' && pc.coronha ? .45 : 1); X -= runk * .03; Y -= runk * .035; ry += runk * .55; rx -= runk * .18; rz += runk * .12; hR = x.R;
      if (c === 'pistola') { // carregador cai; a esquerda vai buscar outro, encaixa-o e volta ao apoio
        const T = 1.75, k = u > 0 ? Math.sin(clamp(Math.min(u / .14, (1 - u) / .16)) * Math.PI / 2) : 0; rx += k * .24; rz -= k * .40; ry += k * .24; X -= k * .040; Y += k * .078; Z -= k * .030;
        const fall = Math.max(0, u - .11) * T; const old = u > 0 && u < .33, come = 1 - smooth(.36, .54, u), seat = smoothK(.52, .56, .56, .62, u); const my = u <= 0 ? 0 : old ? -4.9 * fall * fall : -come * .20 + seat * .002; x.m.position.set(old || u <= 0 ? 0 : -come * .055, my, old || u <= 0 ? 0 : come * .050); x.m.rotation.x = old ? fall * fall * 5 : 0; x.m.visible = !(old && fall > .32);
        const go = smooth(.06, .22, u) * (1 - smooth(.70, .84, u)); const dt2 = smooth(0, .55, this.det); x.L.position.set(-.07 * go - dt2 * .08, -.17 * go - dt2 * .22, .05 * go + dt2 * .06); x.L.rotation.set(0, 0, 0); x.L.visible = !(u > .22 && u < .68) && dt2 < .98;
        const away = smooth(.60, .74, u); x.M.visible = u > .33 && u < .75; x.M.position.set(-.004 - come * .055 - away * .07, -.085 - come * .20 - away * .15, .020 + come * .050 + away * .05); x.M.rotation.set(-.16, 0, 0); hL = x.M.visible ? x.M : x.L.visible ? x.L : null;
        const sl = u > 0 && u < .80 ? 1 : 0; const bk = s.empty ? 1 : 0; this.sl = damp(this.sl || 0, sl && s.wasEmpty ? 1 : bk, 40, dt); x.s.position.z = Math.max(this.sl * .036, Math.max(0, this.kick - .35) * .06); x.h.rotation.x = .55 - Math.min(1, x.s.position.z * 30) * .1; x.q.visible = !!s.sil; x.mi.visible = !!pc.mira; x.ml.visible = !!pc.carregador; x.co.visible = !!pc.coronha; }
      if (c === 'espingarda') { // a esquerda abre e segura os canos; a direita traz os cartuchos
        x.es.visible = !!pc.estrangulador; x.ca.visible = !!pc.cartucheira;
        const k = u > 0 ? smoothK(0, .12, .86, 1, u) : 0; rx += k * .40; ry += k * .20; rz += k * .10; X -= k * .075; Y += k * .010; Z -= k * .035; const o = smoothK(.10, .22, .80, .90, u); x.b.rotation.x = -o * .62;
        const T = 2.5, ej = Math.max(0, u - .22) * T, out = u > .22 && u < .40; const v = this._v = (this._v || new V3()); if (out) v.set(.02 * ej, .30 * ej - 4.9 * ej * ej * .55, .95 * ej); else if (u > .40) curve([[.40, .17, -.34, .16], [.52, .050, -.035, .135], [.59, .004, .004, .085], [.66, 0, 0, 0], [1, 0, 0, 0]], u, v); else v.set(0, 0, 0);
        x.sh.position.copy(v); x.sh.rotation.x = out ? -ej * 3 : 0; x.sh.visible = u <= 0 ? s.mag > 0 : !(out && ej > .34);
        const sv = this._w = (this._w || new V3()); if (u > .66) curve([[.66, 0, 0, .020], [.73, .09, -.05, .09], [.80, .17, -.34, .16], [1, .17, -.34, .16]], u, sv); else { sv.copy(v); sv.z = Math.max(.020, sv.z); } x.S.visible = u > .40 && u < .80; x.S.position.set(sv.x, .028 + sv.y, -.052 + sv.z);
        const lv = smooth(.24, .38, u) * (1 - smooth(.78, .92, u)); x.R.position.set(.10 * lv, -.012 - .24 * lv, .075 + .12 * lv); x.R.rotation.set(.55, 0, 0); x.R.visible = !(u > .38 && u < .80); hR = x.S.visible ? x.S : x.R; hL = x.L; }
      x.r.position.set(X, Y, Z); x.r.rotation.set(rx, ry, rz, 'YXZ'); this.pt = (this.pt || new V3()).set(0, 0, -.12).applyEuler(x.r.rotation).add(x.r.position); }
    const dv = this.w.detector, d = dv.r; d.visible = this.det > .3; if (d.visible) { const k = smooth(.35, 1, this.det); d.position.set(-.118 + bx * .6, -.108 - (1 - k) * .28 + by * .6 + br * 1.4 - A * .035, -.335); d.rotation.set(-.16 + (1 - k) * .5, .22, .06, 'YXZ'); }
    this.limb('R', 'R', hR, hR); this.limb('L', 'L', hL, hL); this.limb('D', 'L', dv.H, d.visible);
    if (this.fk > 0) { this.fk -= dt * 17; const f = this.fl; f.visible = this.fk > 0; if (f.visible && this.cur && this.w[this.cur]) { const r = this.w[this.cur].r; f.position.set(...this.fp).applyEuler(r.rotation).add(r.position); f.scale.setScalar((this.fs ? .34 : .20) * (.8 + Math.random() * .4)); f.rotation.z = Math.random() * 6; f.material.uniforms.k.value = Math.max(0, this.fk) * (this.w.pistola.q.visible && this.cur === 'pistola' ? .15 : 1); f.material.uniforms.s.value = Math.random() * 6; } } else this.fl.visible = false;
  }
}
