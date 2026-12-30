// Corpo físico: partículas nas articulações, barras e limites anatómicos. Choca com chão, escadas, paredes e móveis.
import * as THREE from 'three';
import { clamp } from '../util.js';

const V = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c);
// partícula: [articulação, osso, raio]
const HUM = [['hips', 0, .115], ['neck', 3, .10], ['top', 4, .085], ['lsho', 5, .065], ['lelb', 6, .042], ['lwri', 7, .038], ['rsho', 8, .065], ['relb', 9, .042], ['rwri', 10, .038], ['lhip', 11, .095], ['lkne', 12, .055], ['lank', 13, .055], ['rhip', 14, .095], ['rkne', 15, .055], ['rank', 16, .055], ['ltoe', 22, .03], ['rtoe', 23, .03]];
const HB = [[0, 9], [0, 12], [9, 12], [1, 3], [1, 6], [3, 6], [0, 1], [9, 3], [12, 6], [9, 6], [12, 3], [0, 3], [0, 6], [1, 9], [1, 12], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [9, 10], [10, 11], [12, 13], [13, 14], [11, 15], [14, 16]];
const HL = [[2, 3, .8, 1.25], [2, 6, .8, 1.25], [2, 0, .86, 1.02], [3, 5, .46, 1], [6, 8, .46, 1], [9, 11, .66, 1], [12, 14, .66, 1], [10, 15, .84, 1.12], [13, 16, .84, 1.12]]; // mínimos e máximos (fracção do repouso)
const HM = [[10, 13, .13], [11, 14, .12], [4, 1, .20], [7, 1, .20], [5, 0, .17], [8, 0, .17], [4, 0, .20], [7, 0, .20], [10, 1, .34], [13, 1, .34]]; // afastamentos mínimos em metros
const QUA = [['hips', 0, .22], ['neck', 3, .22], ['top', 4, .15], ['lsho', 5, .14], ['lelb', 6, .08], ['lwri', 7, .07], ['rsho', 8, .14], ['relb', 9, .08], ['rwri', 10, .07], ['lhip', 11, .16], ['lkne', 12, .09], ['lank', 13, .07], ['rhip', 14, .16], ['rkne', 15, .09], ['rank', 16, .07]];
const QB = HB.slice(0, 24), QL = [[2, 3, .8, 1.25], [2, 6, .8, 1.25], [2, 0, .86, 1.04], [3, 5, .55, 1], [6, 8, .55, 1], [9, 11, .55, 1], [12, 14, .55, 1]], QM = [[10, 13, .26], [11, 14, .22], [4, 7, .26], [5, 8, .22]];
const _a = V(), _b = V(), _c = V(), _d = V(), _x = V(), _y = V(), _z = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _M = new THREE.Matrix4(), _I = new THREE.Matrix4();
const frame = (m, x, up) => { _x.copy(x).normalize(); _z.crossVectors(_x, up).normalize(); _y.crossVectors(_z, _x); return m.makeBasis(_x, _y, _z); };
const limb = (m, dir, pole) => { _y.copy(dir).normalize().negate(); _z.copy(pole).addScaledVector(_y, -pole.dot(_y)); if (_z.lengthSq() < 1e-8) _z.set(0, 0, 1).addScaledVector(_y, -_y.z); _z.normalize(); _x.crossVectors(_y, _z); return m.makeBasis(_x, _y, _z); };

/* a.R: {rest, tip}; a.b: ossos; a.mir: espelho; a.sc: escala */
export class Ragdoll {
  constructor(a, zone, o = {}) {
    this.a = a; this.zone = zone; const quad = this.quad = a.K.quad; this.D = quad ? QUA : HUM; this.B = quad ? QB : HB; this.L = quad ? QL : HL; this.M = quad ? QM : HM; const n = this.n = this.D.length; const s = this.s = a.sc; const R = a.R;
    const top = R.tip(4); this.rest = this.D.map(d => d[0] === 'top' ? top.clone() : R.rest[d[1]].clone()); const len = (i, j) => this.rest[i].distanceTo(this.rest[j]) * s; this.bl = this.B.map(([i, j]) => len(i, j)); this.ll = this.L.map(([i, j]) => len(i, j)); this.w = this.D.map((d, i) => i < 2 || i === 9 || i === 12 ? .45 : i === 2 || i === 3 || i === 6 ? .7 : 1.3);
    this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.T = 0; this.acc = 0; this.still = 0; this.done = false; this.gr = new Float32Array(n);
    // dados de repouso para reconstruir as rotações
    const r = this.rest; this.rH = frame(new THREE.Matrix4(), _a.copy(r[9]).sub(r[12]), _b.copy(r[1]).sub(r[0])).clone().invert(); this.rC = frame(new THREE.Matrix4(), _a.copy(r[3]).sub(r[6]), _b.copy(r[1]).sub(r[0])).clone().invert(); this.hd = r[2].clone().sub(R.rest[4]).normalize(); this.nd = R.rest[4].clone().sub(R.rest[3]).normalize(); this.sgn = quad ? -1 : 1;
    if (o.pose) { for (let i = 0; i < n * 3; i++) this.p[i] = this.o[i] = o.pose[i]; this.done = true; return; }
    a.root.updateMatrixWorld(true); this.D.forEach((d, i) => { d[0] === 'top' ? a.b[4].localToWorld(_a.copy(top).sub(R.rest[4])) : a.b[d[1]].getWorldPosition(_a); this.set(i, _a); });
    const v = o.v || [0, 0, 0], h = 1 / 60; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) this.o[i * 3 + k] = this.p[i * 3 + k] - (v[k] + (Math.random() - .5) * .25) * h;
    if (o.dir) this.hit(o.zone, o.dir, o.k || 2, o.side);
  }
  set(i, v) { this.p[i * 3] = v.x; this.p[i * 3 + 1] = v.y; this.p[i * 3 + 2] = v.z; }
  get(i, v) { return v.set(this.p[i * 3], this.p[i * 3 + 1], this.p[i * 3 + 2]); }
  hit(zone, dir, k, side = 1) { // impulso concentrado na zona atingida, em m/s
    const h = 1 / 60; const l = side > 0; const W = zone === 'head' ? { 2: 2.4, 1: .9, 3: .5, 6: .5 } : zone === 'leg' ? (l ? { 10: 2.2, 11: 1.5, 9: .5 } : { 13: 2.2, 14: 1.5, 12: .5 }) : zone === 'arm' ? (l ? { 4: 2, 3: 1.2, 1: .4 } : { 7: 2, 6: 1.2, 1: .4 }) : { 1: 1.3, 3: l ? 1.6 : 1, 6: l ? 1 : 1.6, 0: .8, 9: .7, 12: .7, 2: .8 }; for (const i in W) { const w = W[i] * k * h; this.o[i * 3] -= dir.x * w; this.o[i * 3 + 1] -= (dir.y || 0) * w + w * .12; this.o[i * 3 + 2] -= dir.z * w; } this.done = false; this.still = 0;
  }
  step(dt) { if (this.done) return; this.acc = Math.min(this.acc + dt, .07); while (this.acc >= 1 / 60) { this.acc -= 1 / 60; this.sub(1 / 60); } }
  sub(h) {
    const { p, o, n, w, D, s, zone } = this; this.T += h; let mv = 0; for (let i = 0; i < n * 3; i++) { const v = (p[i] - o[i]) * .992; o[i] = p[i]; p[i] += v; if (i % 3 === 1) p[i] -= 9.81 * h * h; mv = Math.max(mv, Math.abs(v)); }
    const pull = (i, j, l, k) => { const a = i * 3, b = j * 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6, q = (d - l) / d / (w[i] + w[j]) * k; p[a] += dx * q * w[i]; p[a + 1] += dy * q * w[i]; p[a + 2] += dz * q * w[i]; p[b] -= dx * q * w[j]; p[b + 1] -= dy * q * w[j]; p[b + 2] -= dz * q * w[j]; }; const dist = (i, j) => Math.hypot(p[i * 3] - p[j * 3], p[i * 3 + 1] - p[j * 3 + 1], p[i * 3 + 2] - p[j * 3 + 2]);
    const gy = zone ? (x, z) => zone.groundY(x, z) : () => 0;
    for (let it = 0; it < 9; it++) {
      for (let c = 0; c < this.B.length; c++) pull(this.B[c][0], this.B[c][1], this.bl[c], 1);
      for (let c = 0; c < this.L.length; c++) { const [i, j, a, b] = this.L[c], l = this.ll[c], d = dist(i, j); if (d < l * a) pull(i, j, l * a, .6); else if (d > l * b) pull(i, j, l * b, .6); }
      for (const [i, j, m] of this.M) if (dist(i, j) < m * s) pull(i, j, m * s, .5);
      if (it % 3 === 0) { // joelhos e cotovelos só dobram para o lado certo
        this.get(9, _a).sub(this.get(12, _b)); this.get(1, _c).sub(this.get(0, _d)); _z.crossVectors(_a, _c).normalize(); const mir = this.a.mir; if (mir < 0) _z.negate(); const bend = (i, j, k, f) => { const mx = (p[i * 3] + p[k * 3]) / 2, my = (p[i * 3 + 1] + p[k * 3 + 1]) / 2, mz = (p[i * 3 + 2] + p[k * 3 + 2]) / 2; const d = ((p[j * 3] - mx) * _z.x + (p[j * 3 + 1] - my) * _z.y + (p[j * 3 + 2] - mz) * _z.z) * f; if (d < .012) { const q = (.012 - d) * .35 * f; p[j * 3] += _z.x * q * 2; p[j * 3 + 1] += _z.y * q * 2; p[j * 3 + 2] += _z.z * q * 2; for (const e of [i, k]) { p[e * 3] -= _z.x * q; p[e * 3 + 1] -= _z.y * q; p[e * 3 + 2] -= _z.z * q; } } }; bend(9, 10, 11, 1); bend(12, 13, 14, 1); if (!this.quad) { bend(3, 4, 5, -1); bend(6, 7, 8, -1); }
      }
      for (let i = 0; i < n; i++) { const r = D[i][2] * s, k = i * 3; const g = gy(p[k], p[k + 2]); const pen = g + r - p[k + 1]; if (pen > 0) { const e = .08, gx = (gy(p[k] + e, p[k + 2]) - gy(p[k] - e, p[k + 2])) / (2 * e), gz = (gy(p[k], p[k + 2] + e) - gy(p[k], p[k + 2] - e)) / (2 * e); const inc = Math.abs(gx) + Math.abs(gz); const sl = inc > .15 && inc < 2; if (sl) { const l = 1 / Math.sqrt(1 + gx * gx + gz * gz); p[k] -= gx * pen * l * l; p[k + 2] -= gz * pen * l * l; p[k + 1] += pen * l * l; } else p[k + 1] += pen; if (it === 8) { const vy = o[k + 1] - (p[k + 1] - pen); if (vy > .028 && i < 3) this.bang?.(vy * 60, i); const f = sl ? .10 : .42; o[k] += (p[k] - o[k]) * f; o[k + 2] += (p[k + 2] - o[k + 2]) * f; o[k + 1] = Math.min(o[k + 1] + 0, p[k + 1] + vy * .12); } } }
      if (zone && it % 4 === 2) for (let i = 0; i < n; i++) { const k = i * 3, r = D[i][2] * s; _pt.x = p[k]; _pt.z = p[k + 2]; const y = p[k + 1] - gy(p[k], p[k + 2]); if (zone.collide(_pt, r * .85, y - r * .3, y + r * .3)) { const dx = _pt.x - p[k], dz = _pt.z - p[k + 2], d = Math.hypot(dx, dz); const m = Math.min(1, .09 / (d + 1e-6)); p[k] += dx * m; p[k + 2] += dz * m; } }
    }
    this.still = mv < .0032 ? this.still + h : 0; if (this.still > .45 || this.T > 7) this.done = true;
  }
  // partículas -> rotações dos ossos, no espaço da raiz
  pull() {
    const a = this.a, B = a.b, r = this.rest, R = a.R.rest; a.root.updateMatrixWorld(true); _I.copy(a.root.matrixWorld).invert(); const L = this.L_ || (this.L_ = this.D.map(() => V())); for (let i = 0; i < this.n; i++) this.get(i, L[i]).applyMatrix4(_I);
    const Q = this.Q || (this.Q = Array.from({ length: 10 }, () => new THREE.Quaternion())); const [qh, qs, qc, qn, qe, qt] = Q;
    qh.setFromRotationMatrix(_M.multiplyMatrices(frame(_m, _a.copy(L[9]).sub(L[12]), _b.copy(L[1]).sub(L[0])), this.rH)); qc.setFromRotationMatrix(_M.multiplyMatrices(frame(_m, _a.copy(L[3]).sub(L[6]), _b.copy(L[1]).sub(L[0])), this.rC)); qs.copy(qh).slerp(qc, .5);
    _a.copy(L[2]).sub(L[1]).normalize(); _b.copy(this.hd).applyQuaternion(qc); qe.setFromUnitVectors(_b, _a).multiply(qc); qn.copy(qc).slerp(qe, .5); const loc = (b, par, q) => B[b].quaternion.copy(par).invert().multiply(q);
    B[0].quaternion.copy(qh); B[0].position.copy(L[0]); loc(1, qh, qs); loc(2, qs, qc); loc(3, qc, qn); loc(4, qn, qe); B[17].rotation.set(.16, 0, 0); if (!this.quad) { B[18].quaternion.identity(); B[19].quaternion.identity(); }
    const fw = _c.set(0, 0, 1).applyQuaternion(qh).clone(), bk = _c.set(0, 0, -1).applyQuaternion(qc).clone(); const two = (i, j, k, b0, b1, par, pole, rp) => { const mid = _d.copy(L[i]).add(L[k]).multiplyScalar(.5); const po = L[j].clone().sub(mid).multiplyScalar(6).add(_c.copy(pole).multiplyScalar(.12)); const e = this.quad ? 0 : 0; void e; qt.setFromRotationMatrix(limb(_m, _a.copy(L[j]).sub(L[i]), po)); _q.setFromRotationMatrix(limb(_M, _b.copy(r[j]).sub(r[i]), rp)).invert(); const q1 = qt.clone().multiply(_q); loc(b0, par, q1); qt.setFromRotationMatrix(limb(_m, _a.copy(L[k]).sub(L[j]), po)); _q.setFromRotationMatrix(limb(_M, _b.copy(r[k]).sub(r[j]), rp)).invert(); const q2 = qt.clone().multiply(_q); loc(b1, q1, q2); return q2; };
    if (this.quad) { const back = _x.set(0, 0, -1).clone(); two(3, 4, 5, 5, 6, qc, bk, back); two(6, 7, 8, 8, 9, qc, bk, back); two(9, 10, 11, 11, 12, qh, fw, V(0, 0, 1)); two(12, 13, 14, 14, 15, qh, fw, V(0, 0, 1)); for (const b of [7, 10, 13, 16]) B[b].quaternion.identity(); for (const b of [18, 19, 20]) B[b].rotation.set(0, .12, 0); a.toes?.(.25); return; }
    two(3, 4, 5, 5, 6, qc, bk, V(0, 0, -1)); two(6, 7, 8, 8, 9, qc, bk, V(0, 0, -1)); B[7].rotation.set(.12, 0, .1); B[10].rotation.set(.2, 0, -.1); const F = (i, j, k, b0, b1, bf, t) => { const q2 = two(i, j, k, b0, b1, qh, fw, V(0, 0, 1)); const d = _a.copy(L[t]).sub(L[k]).normalize(), rd = _b.copy(R[this.D[t][1]]).sub(R[this.D[k][1]]).normalize().applyQuaternion(q2); _q2.setFromUnitVectors(rd, d); _q2.multiply(q2); loc(bf, q2, _q2); }; F(9, 10, 11, 11, 12, 13, 15); F(12, 13, 14, 14, 15, 16, 16);
    a.fingers(.42, .55, .08); a.B.ltoe.rotation.set(0, 0, 0); a.B.rtoe.rotation.set(0, 0, 0);
  }
  save() { return Array.from(this.p, v => Math.round(v * 100) / 100); }
  facing() { this.get(1, _a).sub(this.get(0, _b)); this.get(9, _c).sub(this.get(12, _d)); _z.crossVectors(_c, _a); if (this.a.mir < 0) _z.negate(); const up = _z.y > 0; return { up, ry: up ? Math.atan2(-_a.x, -_a.z) : Math.atan2(_a.x, _a.z) }; }
}
const _pt = { x: 0, z: 0 }; void clamp;
