// Mãos e mangas do QuimZé em primeira pessoa: a mesma malha das cenas, com os dedos dobrados à volta de cada objecto.
import * as THREE from 'three';
import { dataOf, boneNames as BN } from './monsters.js';
import { WRIST, FORE, UPPER } from './weapons.js';
import { makeMat } from '../gfx/materials.js';

const V = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c); const L4 = f => [0, 1, 2, 3].map(f);
const Y0 = [-.004, -.026, -.047, -.066], Y1 = [-.022, -.043, -.063, -.081], Y2 = [-.004, -.0235, -.0425, -.0605];
const mirror = P => P.map(p => p.map(q => [-q[0], q[1], q[2]]));
// alvos das articulações [polegar, indicador, médio, anelar, mindinho], no espaço do objecto
const R = [[[.004, -.018, .052], [-.0175, .000, .034], [-.0215, .009, .002], [-.0205, .0115, -.024]], ...L4(i => { const y = Y0[i]; return i ? [[.0265, y, .022], [.0290, y, -.014], [.0130, y - .001, -.0335], [-.0120, y - .002, -.0305]] : [[.0265, y, .022], [.0280, y + .006, -.018], [.0195, y + .007, -.043], [.0040, y + .005, -.050]]; })];
const POSE = {
  R: ['r', R], mag: ['l', mirror(R)],
  sup: ['l', [[[-.036, -.022, .036], [-.0345, .000, .010], [-.0310, .006, -.020], [-.0290, .0075, -.042]], ...L4(i => { const y = Y1[i]; return [[-.040, y, -.006], [-.031, y, -.041], [-.004, y, -.052], [.020, y - .001, -.044]]; })]],
  fore: ['l', [[[.014, -.034, .026], [.0335, -.016, .008], [.0375, .006, -.012], [.0330, .022, -.026]], ...L4(i => { const z = -.036 + i * .0215; return [[-.0345, -.014, z], [-.0370, .012, z - .004], [-.0270, .0290, z - .006], [-.0110, .0370, z - .007]]; })]],
  det: ['l', [[[-.044, -.046, .026], [-.0515, -.018, .004], [-.0480, .012, -.0135], [-.0420, .034, -.0165]], ...L4(i => { const y = .020 - i * .0225; return [[-.034, y, .034], [.004, y, .038], [.038, y, .027], [.050, y + .001, .006]]; })]],
  fist: ['r', [[[-.002, -.016, .052], [-.0225, .004, .036], [-.0250, .0135, .010], [-.0110, .0150, -.0115]], ...L4(i => { const y = Y2[i]; return [[.0305, y, .028], [.0265, y, -.006], [.0030, y - .001, -.0205], [-.0170, y - .002, -.0040]]; })]],
  shell: ['r', [[[.022, -.036, .060], [-.004, -.030, .038], [-.0195, -.0150, .012], [-.0205, -.0020, -.008]], [[.050, -.012, .040], [.047, .012, .012], [.030, .0165, -.010], [.0165, .0130, -.020]], [[.053, -.030, .044], [.046, -.004, .006], [.030, -.0075, -.016], [.0160, -.0125, -.0215]], [[.051, -.047, .050], [.050, -.032, .014], [.034, -.030, -.002], [.0190, -.030, .010]], [[.047, -.062, .058], [.046, -.052, .026], [.032, -.049, .012], [.0190, -.045, .022]]]],
};
const basis = (d, l) => { const x = d.clone().normalize(), y = l.clone().addScaledVector(x, -l.dot(x)).normalize(), z = x.clone().cross(y); return new THREE.Matrix4().makeBasis(x, y, z); };
const rigid = (Br, Bt, r, t, s = 1) => new THREE.Matrix4().makeTranslation(t.x, t.y, t.z).multiply(Bt).scale(V(s, s, s)).multiply(Br.clone().transpose()).multiply(new THREE.Matrix4().makeTranslation(-r.x, -r.y, -r.z));
const D = () => dataOf('quimze');
const memo = {};
function color(d) { const c = new Uint8Array(d.n * 4); for (let i = 0; i < d.n; i++) { c[i * 4] = c[i * 4 + 1] = c[i * 4 + 2] = 158; c[i * 4 + 3] = d.rg[i * 2 + 1]; } return c; }
// recorta triângulos e devolve índices novos -> antigos
function cut(d, keep) { const ix = d.ix.array, map = new Map(), old = [], tri = []; for (let t = 0; t < ix.length; t += 3) if (keep(ix[t], ix[t + 1], ix[t + 2])) for (let k = 0; k < 3; k++) { const v = ix[t + k]; let n = map.get(v); if (n === undefined) { n = old.length; map.set(v, n); old.push(v); } tri.push(n); } return { old, tri }; }
export function mao(kind) {
  if (memo[kind]) return memo[kind]; const d = D(), J = d.J, [s, P] = POSE[kind], T = P.map(q => q.map(p => V(...p))), nm = b => BN.indexOf(b); const wr = J[s + 'wri'], el = J[s + 'elb']; const K = [2, 3, 4, 5].map(f => J[s + f + 'a']); const mean = A => A.reduce((a, b) => a.add(b), V()).multiplyScalar(1 / A.length);
  const Cr = mean(K), Ct = mean(T.slice(1).map(q => q[0])), Lr = K[0].clone().sub(K[3]), Lt = T[1][0].clone().sub(T[4][0]); const W0 = WRIST[kind], wT = V(...W0.w), dT = V(...W0.d).normalize(); const S = 1.03;
  const Mh = rigid(basis(Cr.clone().sub(wr), Lr), basis(Ct.clone().sub(wT), Lt), Cr, Ct, S); const M = {}; M[nm(s + 'h')] = Mh; const lat = Lr.clone().transformDirection(Mh), w2 = wr.clone().applyMatrix4(Mh);
  const nr = K[0].clone().sub(wr).cross(K[3].clone().sub(wr)).normalize(); if (s === 'r') nr.negate(); const nt = nr.clone().transformDirection(Mh);
  for (let f = 1; f <= 5; f++) { const q = ['a', 'b', 'c', 'd'].map(c => J[s + f + c]); let at = q[0].clone().applyMatrix4(Mh); const cr = K[1].clone().sub(q[0]).normalize().addScaledVector(nr, -.6), ct = K[1].clone().applyMatrix4(Mh).sub(at).normalize().addScaledVector(nt, -.6); for (let k = 0; k < 3; k++) { const dr = q[k + 1].clone().sub(q[k]), len = dr.length() * S; const dt = T[f - 1][k + 1].clone().sub(at).normalize(); if (k && dt.dot(T[f - 1][k + 1].clone().sub(T[f - 1][k]).normalize()) < .5) dt.copy(T[f - 1][k + 1]).sub(T[f - 1][k]).normalize(); const lr = f === 1 ? dr.clone().cross(cr) : Lr, lt = f === 1 ? dt.clone().cross(ct) : lat; M[nm(s + f + 'abc'[k])] = rigid(basis(dr, lr), basis(dt, lt), q[k], at, S); at = at.clone().addScaledVector(dt, len); } }
  const Mf = rigid(basis(el.clone().sub(wr), Lr), basis(dT, lat), wr, w2, S); const def = Mf; const si = d.a.skinIndex.array, sw = d.a.skinWeight.array, p = d.p, n0 = d.a.normal.array, uv = d.a.uv.array, rg = d.rg; const hs = new Set([nm(s + 'h'), ...[1, 2, 3, 4, 5].flatMap(f => ['a', 'b', 'c'].map(c => nm(s + f + c)))]);
  const ax = el.clone().sub(wr).normalize(), t = V(); const okV = v => { let w = 0; for (let k = 0; k < 4; k++) if (hs.has(si[v * 4 + k])) w += sw[v * 4 + k]; if (w > 25) return true; t.set(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]).sub(wr); return t.length() < .055 && t.dot(ax) < .05; };
  const skin = v => Math.round(rg[v * 2] / 60) === 0; const { old, tri } = cut(d, (a, b, c) => skin(a) && skin(b) && skin(c) && okV(a) && okV(b) && okV(c)); const N = old.length, pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), u2 = new Uint16Array(N * 2), col = new Uint8Array(N * 4), c0 = color(d); const a = V(), b = V(), q = V(), m = V();
  old.forEach((v, i) => { a.set(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]); b.set(n0[v * 3], n0[v * 3 + 1], n0[v * 3 + 2]); const P2 = V(), N2 = V(); let ws = 0; for (let k = 0; k < 4; k++) { const w = sw[v * 4 + k]; if (!w) continue; const X = M[si[v * 4 + k]] || def; P2.addScaledVector(q.copy(a).applyMatrix4(X), w); N2.addScaledVector(m.copy(b).transformDirection(X), w); ws += w; } P2.multiplyScalar(1 / ws); N2.normalize(); pos.set([P2.x, P2.y, P2.z], i * 3); nor.set([N2.x, N2.y, N2.z], i * 3); u2.set([uv[v * 2], uv[v * 2 + 1]], i * 2); col.set(c0.subarray(v * 4, v * 4 + 4), i * 4); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u2, 2, true)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('aLm', new THREE.BufferAttribute(new Uint8Array(N * 2), 2, true)); g.setIndex(tri); return memo[kind] = { g, w: w2, d: dT, M: Mh };
}
// manga completa com dois ossos: antebraço (origem no pulso, +Z para o cotovelo) e braço (origem no cotovelo, +Z para o ombro)
export function manga(side, mat) {
  const d = D(), J = d.J, s = side, nm = b => BN.indexOf(b), wr = J[s + 'wri'], el = J[s + 'elb'], sh = J[s + 'sho']; const back = V(0, 0, -1); const fr = (o, to, len) => { const z = to.clone().sub(o), l = z.length(); z.divideScalar(l); const y = back.clone().addScaledVector(z, -back.dot(z)).normalize(), x = y.clone().cross(z); return new THREE.Matrix4().makeBasis(x, y, z).setPosition(o).scale(V(1, 1, l / len)).invert(); }; const IF = fr(wr, el, FORE), IU = fr(el, sh, UPPER);
  let g = memo['m' + s]; if (!g) {
    const si = d.a.skinIndex.array, sw = d.a.skinWeight.array, rg = d.rg; const F = new Set(['fa', 'tw', 'h'].map(b => nm(s + b))), U = new Set(['ua', 'cl'].map(b => nm(s + b))); const W = v => { let f = 0, u = 0; for (let k = 0; k < 4; k++) { const b = si[v * 4 + k], w = sw[v * 4 + k]; if (F.has(b)) f += w; else if (U.has(b)) u += w; } return [f, u]; }; const ok = v => { const [f, u] = W(v); return f + u > 150; }; const cloth = v => Math.round(rg[v * 2] / 60) !== 0; const { old, tri } = cut(d, (a, b, c) => cloth(a) && cloth(b) && cloth(c) && ok(a) && ok(b) && ok(c)); const N = old.length, pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = new Uint16Array(N * 2), col = new Uint8Array(N * 4), SI = new Uint8Array(N * 4), SW = new Float32Array(N * 4), c0 = color(d);
    old.forEach((v, i) => { pos.set(d.p.subarray(v * 3, v * 3 + 3), i * 3); for (let k = 0; k < 3; k++) nor[i * 3 + k] = d.a.normal.array[v * 3 + k] / 127; uv.set(d.a.uv.array.subarray(v * 2, v * 2 + 2), i * 2); col.set(c0.subarray(v * 4, v * 4 + 4), i * 4); const [f, u] = W(v); SI.set([0, 1, 0, 0], i * 4); SW.set([f / (f + u), u / (f + u), 0, 0], i * 4); });
    g = memo['m' + s] = new THREE.BufferGeometry(); for (const [k, a, n, z] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2, true], ['aCol', col, 4, true], ['aLm', new Uint8Array(N * 2), 2, true], ['skinIndex', SI, 4], ['skinWeight', SW, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, n, z)); g.setIndex(tri);
  }
  const f = new THREE.Bone(), u = new THREE.Bone(), m = new THREE.SkinnedMesh(g, mat); m.add(f, u); m.bind(new THREE.Skeleton([f, u], [IF, IU]), new THREE.Matrix4()); m.frustumCulled = false; return { m, f, u };
}
// matriz que põe um objecto (espaço da mão em primeira pessoa) preso ao osso da mão direita do boneco
export const naMao = (kind, inv, extra) => { const m = inv.clone().multiply(mao(kind).M.clone().invert()); if (extra) m.multiply(extra.clone().invert()); return m; };
export const maoMat = () => { const m = makeMat('mon_quimze', null, { cut: 1, skin: 1, bump: 1, rough: 1, metal: 0, view: 1, tint: [.92, .88, .85] }); m.side = THREE.DoubleSide; return m; };
