// Escultura por campos de distância -> malha (surface nets) com pesos de osso, cor e oclusão automáticos.
import * as THREE from 'three';
import { noise3, clamp } from '../util.js';

// primitivas: cap(a,b,ra,rb) cápsula cónica | ell(c,r) elipsóide | box(c,h,r) | sub:1 subtrai
export class Sculpt {
  constructor() { this.p = []; this.cur = { bone: 0, col: [1, 1, 1], k: .03, cl: 0, wet: 0 }; }
  set(o) { this.cur = { ...this.cur, ...o }; return this; }
  cap(a, b, ra, rb = ra, o) { this.p.push({ t: 0, a, b, ra, rb, ...this.cur, ...o }); return this; }
  ell(c, r, o) { this.p.push({ t: 1, a: c, r, ...this.cur, ...o }); return this; }
  box(c, h, r, o) { this.p.push({ t: 2, a: c, h, r, ...this.cur, ...o }); return this; }
  chain(pts, r, o) { for (let i = 0; i < pts.length - 1; i++) this.cap(pts[i], pts[i + 1], Array.isArray(r) ? r[i] : r, Array.isArray(r) ? r[i + 1] : r, o); return this; }
  static d(p, x, y, z) {
    if (p.t === 0) { const a = p.a, b = p.b; const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]; const l = bx * bx + by * by + bz * bz; let h = l > 0 ? (px * bx + py * by + pz * bz) / l : 0; h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h; let q = Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.ra + (p.rb - p.ra) * h); return q; }
    if (p.t === 1) { let px = x - p.a[0], py = y - p.a[1], pz = z - p.a[2]; if (p.rx) { const c = Math.cos(p.rx), s = Math.sin(p.rx); [py, pz] = [c * py + s * pz, -s * py + c * pz]; } if (p.rz) { const c = Math.cos(p.rz), s = Math.sin(p.rz); [px, py] = [c * px + s * py, -s * px + c * py]; } const r = p.r; const a = px / r[0], b = py / r[1], c = pz / r[2]; const k0 = Math.sqrt(a * a + b * b + c * c); if (k0 < 1e-4) return -Math.min(r[0], r[1], r[2]); const e = a / r[0], f = b / r[1], g = c / r[2]; return k0 * (k0 - 1) / Math.sqrt(e * e + f * f + g * g); }
    let px = x - p.a[0], py = y - p.a[1], pz = z - p.a[2]; if (p.rx) { const c = Math.cos(p.rx), s = Math.sin(p.rx); [py, pz] = [c * py + s * pz, -s * py + c * pz]; } if (p.ry) { const c = Math.cos(p.ry), s = Math.sin(p.ry); [px, pz] = [c * px - s * pz, s * px + c * pz]; } const qx = Math.abs(px) - p.h[0] + p.r, qy = Math.abs(py) - p.h[1] + p.r, qz = Math.abs(pz) - p.h[2] + p.r; const mx = Math.max(qx, 0), my = Math.max(qy, 0), mz = Math.max(qz, 0); return Math.sqrt(mx * mx + my * my + mz * mz) + Math.min(Math.max(qx, qy, qz), 0) - p.r;
  }
  field(x, y, z, list) { let d = 1e3; for (const p of list) { const e = Sculpt.d(p, x, y, z); if (p.sub) { const k = p.k, h = Math.max(k - Math.abs(-e - d), 0) / k; d = Math.max(d, -e) + h * h * k * .25; } else { const k = p.k, h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } } return d; }
  bounds(p) { const m = p.t === 0 ? [0, 1, 2].map(i => [Math.min(p.a[i], p.b[i]) - Math.max(p.ra, p.rb), Math.max(p.a[i], p.b[i]) + Math.max(p.ra, p.rb)]) : p.t === 1 ? (() => { const R = p.rx || p.rz ? [Math.max(...p.r), Math.max(...p.r), Math.max(...p.r)] : p.r; return [0, 1, 2].map(i => [p.a[i] - R[i], p.a[i] + R[i]]); })() : (() => { const R = p.rx || p.ry ? Array(3).fill(Math.hypot(...p.h)) : p.h; return [0, 1, 2].map(i => [p.a[i] - R[i], p.a[i] + R[i]]); })(); return m; }
  // disp(x,y,z,prim)->deslocamento
  mesh(cell, o = {}) {
    const P = this.p; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of P) { if (p.sub) continue; const b = this.bounds(p); for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], b[i][0]); hi[i] = Math.max(hi[i], b[i][1]); } } const pad = cell * 2 + (o.pad || .02); for (let i = 0; i < 3; i++) { lo[i] -= pad; hi[i] += pad; }
    const N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cell) + 1); const [nx, ny, nz] = N; const F = new Float32Array(nx * ny * nz).fill(1); const B = 6, disp = o.disp; const R = B * cell * .87; const amp = o.amp || 0;
    // avaliação por blocos com lista de primitivas próximas
    const kmax = Math.max(...P.map(p => p.k));
    for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
      const cx = lo[0] + (bx + B / 2) * cell, cy = lo[1] + (by + B / 2) * cell, cz = lo[2] + (bz + B / 2) * cell; const L = P.filter(p => Sculpt.d(p, cx, cy, cz) < R + kmax + amp + cell * 2); if (!L.some(p => !p.sub)) continue;
      for (let k = bz; k < Math.min(nz, bz + B); k++) for (let j = by; j < Math.min(ny, by + B); j++) for (let i = bx; i < Math.min(nx, bx + B); i++) { const x = lo[0] + i * cell, y = lo[1] + j * cell, z = lo[2] + k * cell; let d = this.field(x, y, z, L); if (disp && Math.abs(d) < amp + cell * 2) d += disp(x, y, z); F[(k * ny + j) * nx + i] = d; }
    }
    const ix = new Int32Array(nx * ny * nz).fill(-1); const pos = [], idx = []; const at = (i, j, k) => (k * ny + j) * nx + i;
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let m = 0; const c = at(i, j, k); const v = [F[c], F[c + 1], F[c + nx], F[c + nx + 1], F[c + nx * ny], F[c + nx * ny + 1], F[c + nx * ny + nx], F[c + nx * ny + nx + 1]]; for (let q = 0; q < 8; q++) if (v[q] < 0) m |= 1 << q; if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, n = 0; const E = Sculpt.E; for (let e = 0; e < 24; e += 2) { const a = E[e], b = E[e + 1]; if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); sz += (a >> 2) + t * ((b >> 2) - (a >> 2)); n++; } ix[c] = pos.length / 3; pos.push(lo[0] + (i + sx / n) * cell, lo[1] + (j + sy / n) * cell, lo[2] + (k + sz / n) * cell); }
    const Q = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const c = at(i, j, k), s = F[c] < 0; if (s !== F[c + 1] < 0) Q(ix[c], ix[c - nx], ix[c - nx - nx * ny], ix[c - nx * ny], !s); if (s !== F[c + nx] < 0) Q(ix[c], ix[c - nx * ny], ix[c - nx * ny - 1], ix[c - 1], !s); if (s !== F[c + nx * ny] < 0) Q(ix[c], ix[c - 1], ix[c - 1 - nx], ix[c - nx], !s); }
    // atributos
    const n = pos.length / 3; const nor = new Float32Array(n * 3), col = new Float32Array(n * 4), aux = new Float32Array(n * 2), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); const e = cell * .6; const solid = P.filter(p => !p.sub && !p.nb);
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; const near = P.filter(p => Sculpt.d(p, x, y, z) < .10 + kmax); const f = (a, b, c) => this.field(a, b, c, near) + (disp ? disp(a, b, c) : 0); let gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; nor.set([gx, gy, gz], i * 3);
      const ao = clamp(.35 + .65 * (f(x + gx * .035, y + gy * .035, z + gz * .035) / .035)) * clamp(.55 + .45 * (f(x + gx * .09, y + gy * .09, z + gz * .09) / .09));
      const W = new Map(); let cr = 0, cg = 0, cb = 0, cw = 0, cl = 0, wt = 0; for (const p of solid) { const d = Sculpt.d(p, x, y, z); if (d > .16) continue; const w = 1 / Math.pow(Math.max(d, 0) + (o.soft || .012), 4); const cw1 = 1 / Math.pow(Math.max(d, 0) + .003, 6); if (p.bone !== undefined) W.set(p.bone, Math.max(W.get(p.bone) || 0, w)); cr += p.col[0] * cw1; cg += p.col[1] * cw1; cb += p.col[2] * cw1; cl += p.cl * cw1; wt += p.wet * cw1; cw += cw1; }
      if (!cw) { cr = cg = cb = cw = 1; } let c = [cr / cw, cg / cw, cb / cw, ao, cl / cw, wt / cw]; if (o.paint) c = o.paint(x, y, z, c, [gx, gy, gz]) || c; col.set(c.slice(0, 4), i * 4); aux[i * 2] = c[4]; aux[i * 2 + 1] = c[5];
      const S = [...W].sort((a, b) => b[1] - a[1]).slice(0, 4); let sm = 0; for (const s of S) sm += s[1]; for (let q = 0; q < 4; q++) { si[i * 4 + q] = S[q]?.[0] || 0; sw[i * 4 + q] = S[q] ? S[q][1] / sm : (q === 0 && !S.length ? 1 : 0); }
    }
    return { pos: new Float32Array(pos), nor, col, aux, si, sw, idx };
  }
}
Sculpt.E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
// junta partes numa BufferGeometry
export function mergeParts(parts, skinned) {
  let n = 0; for (const p of parts) n += p.pos.length / 3; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 4), A = new Float32Array(n * 2), I = new Uint16Array(n * 4), W = new Float32Array(n * 4); const idx = []; let o = 0;
  for (const p of parts) { P.set(p.pos, o * 3); N.set(p.nor, o * 3); C.set(p.col, o * 4); A.set(p.aux, o * 2); I.set(p.si, o * 4); W.set(p.sw, o * 4); for (const i of p.idx) idx.push(i + o); o += p.pos.length / 3; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('aCol', new THREE.BufferAttribute(C, 4)); g.setAttribute('aAux', new THREE.BufferAttribute(A, 2)); g.setAttribute('aLm', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); if (skinned) { g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); } g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(idx), 1) : new THREE.BufferAttribute(new Uint16Array(idx), 1)); g.computeBoundingSphere(); return g;
}
// transforma e reatribui uma parte (ex.: mão genérica -> osso)
export function place(part, M, bone, o = {}) { const n = part.pos.length / 3; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), v = new THREE.Vector3(); const flip = M.determinant() < 0; const NM = new THREE.Matrix3().getNormalMatrix(M); for (let i = 0; i < n; i++) { v.fromArray(part.pos, i * 3).applyMatrix4(M).toArray(pos, i * 3); v.fromArray(part.nor, i * 3).applyMatrix3(NM).normalize().toArray(nor, i * 3); } const si = new Uint16Array(n * 4).fill(bone), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) sw[i * 4] = 1; let col = part.col; if (o.tint) { col = new Float32Array(col); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) col[i * 4 + k] *= o.tint[k]; } const idx = flip ? part.idx.slice() : part.idx; if (flip) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } return { pos, nor, col, aux: part.aux, si, sw, idx }; }
export { noise3 };
