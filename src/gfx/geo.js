// Construtor de geometria: acumula malhas por material com pilha de transformações, chanfros e UVs em metros.
import * as THREE from 'three';
import { rng } from '../util.js';
import { cutDepth } from './materials.js';

const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();
export class Geo {
  constructor(seed = 1) { this.bufs = new Map(); this.stack = [new THREE.Matrix4()]; this.rnd = rng(seed); this.solids = []; this.mat('concrete'); this.vary = .10; }
  get M() { return this.stack[this.stack.length - 1]; }
  mat(name, opts = {}, tint = [1, 1, 1], a = 1) { this.key = name + '|' + JSON.stringify(opts); this.tint = tint; this.a = a; if (!this.bufs.has(this.key)) this.bufs.set(this.key, { name, opts, p: [], n: [], u: [], c: [], l: [], i: [] }); this.cur = this.bufs.get(this.key); return this; }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sc = 1) { _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')); _s.setScalar(sc); this.stack.push(new THREE.Matrix4().multiplyMatrices(this.M, _m.compose(_p.set(x, y, z), _q, _s))); _s.setScalar(1); return this; }
  pop() { this.stack.pop(); return this; }
  at(x, y, z, ry, fn, rx = 0, rz = 0, sc = 1) { this.push(x, y, z, ry, rx, rz, sc); fn(this); return this.pop(); }
  yaw() { const e = this.M.elements; return Math.atan2(e[8], e[0]); }
  // caixa sólida (colisão + oclusão)
  solid(w, h, d, x = 0, y = 0, z = 0, ry = 0, o = {}) { this.push(x, y + h / 2, z, ry); _v.setFromMatrixPosition(this.M); const r = this.yaw(); this.solids.push({ x: _v.x, y: _v.y, z: _v.z, hx: w / 2, hy: h / 2, hz: d / 2, ry: r, al: o.al, col: o.col !== 0, occ: o.occ !== 0, bul: o.bul !== 0 }); this.pop(); return this; }
  _tint() { const k = 1 + (this.rnd() - .5) * 2 * this.vary; return [this.tint[0] * k, this.tint[1] * k, this.tint[2] * k, this.a]; }
  // polígono plano arbitrário: pts [[x,y,z]..], normal automática
  poly(pts, uvs, o = {}) {
    const b = this.cur, base = b.p.length / 3, c = o.col || this._tint(); const A = new THREE.Vector3(...pts[0]), B = new THREE.Vector3(...pts[1]), C = new THREE.Vector3(...pts[2]); _n.copy(B).sub(A).cross(C.clone().sub(A)).normalize().transformDirection(this.M);
    pts.forEach((p, i) => { _v.set(...p).applyMatrix4(this.M); b.p.push(_v.x, _v.y, _v.z); const nn = o.n ? _p.set(...o.n[i]).transformDirection(this.M) : _n; b.n.push(nn.x, nn.y, nn.z); b.u.push(...uvs[i]); b.c.push(...c); b.l.push(...(o.lm ? o.lm[i] : [0, 0])); });
    for (let i = 1; i < pts.length - 1; i++) b.i.push(base, base + i, base + i + 1); return this;
  }
  box(w, h, d, x = 0, y = 0, z = 0, o = {}) {
    const bev = Math.min(o.bev ?? .012, w * .4, h * .4, d * .4); const X = w / 2, Y = h / 2, Z = d / 2, B = bev; const t = o.col || this._tint(); const P = { col: t };
    this.push(x, y + (o.cy ? 0 : Y), z, o.ry || 0, o.rx || 0, o.rz || 0); const ou = this.rnd() * 3, ov = this.rnd() * 3; const sw = o.rot; const uv = (a, b2) => sw ? [b2 + ou, a + ov] : [a + ou, b2 + ov];
    const f = (pts, ua) => this.poly(pts, pts.map(ua), P); const x1 = X - B, y1 = Y - B, z1 = Z - B;
    f([[-x1, -y1, Z], [x1, -y1, Z], [x1, y1, Z], [-x1, y1, Z]], p => uv(p[0], p[1])); f([[x1, -y1, -Z], [-x1, -y1, -Z], [-x1, y1, -Z], [x1, y1, -Z]], p => uv(p[0], p[1]));
    f([[X, -y1, z1], [X, -y1, -z1], [X, y1, -z1], [X, y1, z1]], p => uv(p[2], p[1])); f([[-X, -y1, -z1], [-X, -y1, z1], [-X, y1, z1], [-X, y1, -z1]], p => uv(p[2], p[1]));
    f([[-x1, Y, z1], [x1, Y, z1], [x1, Y, -z1], [-x1, Y, -z1]], p => uv(p[0], p[2])); if (!o.nob) f([[-x1, -Y, -z1], [x1, -Y, -z1], [x1, -Y, z1], [-x1, -Y, z1]], p => uv(p[0], p[2]));
    if (B > .0004) {
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { // 12 arestas
        const q = (pts, u) => { const cx = _v.set(0, 0, 0); void cx; const A = new THREE.Vector3(...pts[0]), n = new THREE.Vector3(...pts[1]).sub(A).cross(new THREE.Vector3(...pts[2]).sub(A)); const m = new THREE.Vector3(); pts.forEach(p => m.add(new THREE.Vector3(...p))); if (n.dot(m) < 0) pts.reverse(); this.poly(pts, pts.map(u), P); };
        q([[a * X, -y1, b * z1], [a * x1, -y1, b * Z], [a * x1, y1, b * Z], [a * X, y1, b * z1]], p => uv(p[0], p[1]));
        if (!(o.nob && b < 0)) q([[a * X, b * y1, -z1], [a * X, b * y1, z1], [a * x1, b * Y, z1], [a * x1, b * Y, -z1]], p => uv(p[2], p[1]));
        if (!(o.nob && a < 0)) q([[-x1, a * Y, b * z1], [x1, a * Y, b * z1], [x1, a * y1, b * Z], [-x1, a * y1, b * Z]], p => uv(p[0], p[1]));
      }
    }
    this.pop(); if (o.c) this.solid(w, h, d, x, o.cy ? y - Y : y, z, o.ry || 0, { al: o.al }); return this;
  }
  cyl(r0, r1, h, x = 0, y = 0, z = 0, o = {}) { // r0 base, r1 topo
    const s = o.seg || 12; const ax = o.axis; this.push(x, y, z, o.ry || 0, ax === 'z' ? Math.PI / 2 : (o.rx || 0), ax === 'x' ? -Math.PI / 2 : (o.rz || 0)); const t = o.col || this._tint(), P = { col: t }; const a0 = o.a0 || 0, a1 = o.a1 ?? Math.PI * 2; const R = Math.max(r0, r1); const sl = (r0 - r1) / h;
    for (let i = 0; i < s; i++) {
      const a = a0 + (a1 - a0) * i / s, b = a0 + (a1 - a0) * (i + 1) / s; const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); const u0 = a * R, u1 = b * R; const inn = o.inn ? -1 : 1;
      const pts = [[cb * r0, 0, sb * r0], [ca * r0, 0, sa * r0], [ca * r1, h, sa * r1], [cb * r1, h, sb * r1]], uv = [[u1, 0], [u0, 0], [u0, h], [u1, h]].map(q => o.rot ? [q[1], q[0]] : q), n = [[cb * inn, sl, sb * inn], [ca * inn, sl, sa * inn], [ca * inn, sl, sa * inn], [cb * inn, sl, sb * inn]];
      if (o.inn) { pts.reverse(); uv.reverse(); n.reverse(); } this.poly(pts, uv, { ...P, n });
    }
    if (o.cap !== 0) { const top = [], bt = []; for (let i = 0; i < s; i++) { const a = a0 + (a1 - a0) * i / s; top.push([Math.cos(-a) * r1, h, Math.sin(-a) * r1]); bt.push([Math.cos(a) * r0, 0, Math.sin(a) * r0]); } if (r1 > .001) this.poly(top, top.map(p => [p[0], p[2]]), P); if (r0 > .001 && !o.nob) this.poly(bt, bt.map(p => [p[0], p[2]]), P); }
    this.pop(); return this;
  }
  geom(g, x = 0, y = 0, z = 0, o = {}) {
    this.push(x, y, z, o.ry || 0, o.rx || 0, o.rz || 0, 1); const S = o.s || [1, 1, 1]; const gg = g.index ? g : g; const pos = gg.attributes.position, nor = gg.attributes.normal, uv = gg.attributes.uv; const b = this.cur, base = b.p.length / 3; const c = o.col || this._tint(); const us = o.uv || 1; const ca = gg.attributes.color;
    for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i); const lx = _v.x * S[0], ly = _v.y * S[1], lz = _v.z * S[2]; _v.set(lx, ly, lz).applyMatrix4(this.M); b.p.push(_v.x, _v.y, _v.z); _n.fromBufferAttribute(nor, i); const nx = _n.x, ny = _n.y, nz = _n.z; _n.set(nx / S[0], ny / S[1], nz / S[2]).normalize().transformDirection(this.M); b.n.push(_n.x, _n.y, _n.z);
      if (o.planar || !uv) { const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz); if (ax >= ay && ax >= az) b.u.push(lz * us, ly * us); else if (ay >= az) b.u.push(lx * us, lz * us); else b.u.push(lx * us, ly * us); } else b.u.push(uv.getX(i) * us * (o.uw || 1), uv.getY(i) * us * (o.uh || 1));
      if (ca) b.c.push(c[0] * ca.getX(i), c[1] * ca.getY(i), c[2] * ca.getZ(i), c[3]); else b.c.push(...c); b.l.push(0, 0); }
    if (gg.index) for (let i = 0; i < gg.index.count; i++) b.i.push(base + gg.index.getX(i)); else for (let i = 0; i < pos.count; i++) b.i.push(base + i); this.pop(); return this;
  }
  sphere(r, x, y, z, o = {}) { return this.geom(new THREE.SphereGeometry(r, o.seg || 14, o.seg2 || 10, 0, Math.PI * 2, 0, o.th || Math.PI), x, y, z, { planar: 1, ...o }); }
  // perfil 2D [[z,y]...] extrudido ao longo de x (armas, molduras)
  extrude(prof, w, x = 0, y = 0, z = 0, o = {}) {
    const sh = new THREE.Shape(prof.map(p => new THREE.Vector2(p[0], p[1]))); for (const h of o.holes || []) sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))); const bv = o.bev ?? .001;
    const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(.0001, w - 2 * bv), bevelEnabled: bv > 0, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: o.bs || 2, curveSegments: 8 }); g.translate(0, 0, -(w - 2 * bv) / 2); g.rotateY(-Math.PI / 2); g.deleteAttribute('uv'); if (o.smooth) g.computeVertexNormals(); return this.geom(g, x, y, z, { ...o, planar: 1 });
  }
  tube(pts, r, o = {}) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', o.t ?? .5); const n = o.n || pts.length * 5; return this.geom(new THREE.TubeGeometry(c, n, r, o.seg || 7), 0, 0, 0, { uw: c.getLength(), uh: r * 6.28, ...o }); }
  lathe(prof, x, y, z, o = {}) { const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), o.seg || 18); return this.geom(g, x, y, z, { uw: o.uw || 1, uh: o.uh || 1, ...o }); }
  rock(r, x, y, z, o = {}) { const k = Math.floor(this.rnd() * ROCKS.length); return this.geom(rocks()[k], x, y, z, { planar: 1, ry: this.rnd() * 6, rx: o.s && o.s[1] < .4 * o.s[0] ? this.rnd() * .08 : this.rnd() * 3, s: [r * (.8 + this.rnd() * .5), r * (.6 + this.rnd() * .4), r * (.8 + this.rnd() * .5)], ...o }); }
  // cartão com textura alfa
  card(w, h, x, y, z, o = {}) { const X = w / 2; return this.at(x, y, z, o.ry || 0, () => { const b0 = o.a0 ?? this.a, t = this._tint(); const i0 = this.cur.c.length; this.poly([[-X, 0, 0], [X, 0, 0], [X, h, 0], [-X, h, 0]], [[0, 0], [1, 0], [1, 1], [0, 1]], { col: t }); if (o.a0 !== undefined) { this.cur.c[i0 + 3] = this.cur.c[i0 + 7] = b0; } }, o.rx || 0, o.rz || 0); }
  build(f) { // devolve malhas; f(name,opts)->material
    const out = []; for (const b of this.bufs.values()) { if (!b.i.length) continue; const m = new THREE.Mesh(toGeo(b), f(b.name, b.opts)); m.matrixAutoUpdate = false; m.userData.cast = !b.opts.emis && !b.opts.blend && !b.opts.shell && !b.opts.nocast; m.userData.mk = b; if (m.userData.cast && b.opts.card && b.opts.cut) m.userData.depth = cutDepth(b.name, b.opts.wind || 0); out.push(m); } return out;
  }
}
export function toGeo(b) {
  const g = new THREE.BufferGeometry(); const A = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s)); A('position', b.p, 3); A('normal', b.n, 3); A('uv', b.u, 2); A('aLm', b.l, 2);
  g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(b.c), 4)); g.setIndex(b.p.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(b.i), 1) : new THREE.BufferAttribute(new Uint16Array(b.i), 1)); g.computeBoundingSphere(); return g;
}
const ROCKS = [0, 1, 2, 3, 4]; let _r;
function rocks() { if (_r) return _r; const R = rng(77); return _r = ROCKS.map(() => { const g = new THREE.IcosahedronGeometry(1, 1); const p = g.attributes.position; const planes = Array.from({ length: 7 }, () => { const v = new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize(); return [v, .55 + R() * .35]; }); for (let i = 0; i < p.count; i++) { _v.fromBufferAttribute(p, i); for (const [n, d] of planes) { const k = _v.dot(n) - d; if (k > 0) _v.addScaledVector(n, -k); } p.setXYZ(i, _v.x, _v.y, _v.z); } g.computeVertexNormals(); g.deleteAttribute('uv'); return g; }); }
// malha simples a partir de um Geo (armas, itens, portas)
export function meshGroup(g, matf, cast = true) { const o = new THREE.Group(); for (const m of g.build(matf)) { m.matrixAutoUpdate = true; if (!cast) m.userData.cast = false; o.add(m); } return o; }
