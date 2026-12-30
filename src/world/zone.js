// Salas, portas, lightmaps, colisões, navegação e visibilidade por portais.
import * as THREE from 'three';
import { Geo, toGeo } from '../gfx/geo.js';
import { makeMat, signMat, roomUniforms, skyProbe, G } from '../gfx/materials.js';
import { bakeRoom } from '../gfx/lightbake.js';
import { clamp, damp, rng } from '../util.js';
import { loadModels, placeModels, model } from '../models/mdl.js';

const ALB = { plaster: [.45, .42, .36], paint: [.38, .4, .36], brick: [.3, .16, .11], concrete: [.28, .28, .27], stone: [.27, .24, .2], cobble: [.13, .125, .12], slab: [.24, .23, .21], checker: [.22, .21, .18], walltile: [.45, .46, .41], parquet: [.18, .11, .06], planks: [.23, .2, .17], bark: [.18, .15, .11], marble: [.36, .33, .28], panel: [.35, .36, .35], plate: [.18, .18, .18], dirt: [.2, .16, .11], ashlar: [.22, .2, .17], wains: [.09, .055, .035], oak: [.09, .055, .035], damask: [.34, .32, .27], concf: [.13, .13, .12], moss: [.07, .07, .03], leaves: [.1, .07, .03], boards: [.09, .07, .05] };
// tinta que envelhece os modelos claros
const MT = { poltrona: [.34, .13, .09], moldura_h: [.30, .20, .10], moldura_v: [.32, .22, .11], vaso: [.16, .22, .24], livros: [.62, .55, .46], mesinha: [.42, .34, .30], jarra: [.62, .5, .36], sofa2: [1.5, 1.3, 1.1], candeeiro: [.5, .5, .46], esplanada: [.42, .40, .38] };
export class Room {
  constructor(zone, d) {
    Object.assign(this, { h: 3, y: 0, floor: 'concrete', wall: 'concrete', ceil: 'concrete', doors: [], wins: [], lamps: [], lights: [], rects: [], quads: [], inter: [], spawns: [], dyn: [] }, d); this.zone = zone; [this.x0, this.z0, this.x1, this.z1] = d.r;
    this.w = this.x1 - this.x0; this.d = this.z1 - this.z0; this.cx = (this.x0 + this.x1) / 2; this.cz = (this.z0 + this.z1) / 2; this.g = new Geo(d.seed || d.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)); this.rnd = this.g.rnd;
    this.u = d.sky ? skyProbe(1, 0, .35, 0) : roomUniforms(); this.group = new THREE.Group(); this.group.visible = false; this.elec = { base: d.elec ?? 1, fl: 0, v: d.elec ?? 1, seed: this.rnd() * 99 };
  }
  // superfície lightmapped: origem o, eixos u,v (metros) + buracos [u0,v0,u1,v1] + bandas de material
  surf(o, u, v, mat, { holes = [], bands, tint = [1, 1, 1], opts = {}, wet = 0, dens = 1, uv0 = [0, 0], flip = false } = {}) {
    const U = new THREE.Vector3(...u), W = U.length(), Vv = new THREE.Vector3(...v), H = Vv.length(); const rc = { o, u, v, W, H, dens }; this.rects.push(rc); U.divideScalar(W); Vv.divideScalar(H);
    bands = bands || [{ to: 1e3, mat, tint, opts }]; let y = 0;
    const us = new Set([0, W]), vs = new Set([0, H]); for (const h of holes) { us.add(clamp(h[0], 0, W)); us.add(clamp(h[2], 0, W)); vs.add(clamp(h[1], 0, H)); vs.add(clamp(h[3], 0, H)); } for (const b of bands) { vs.add(Math.min(H, b.to)); } void y;
    const A = [...us].sort((a, b) => a - b), B = [...vs].sort((a, b) => a - b);
    for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < A.length - 1; i++) {
      const a0 = A[i], a1 = A[i + 1], b0 = B[j], b1 = B[j + 1]; if (a1 - a0 < 1e-4 || b1 - b0 < 1e-4) continue; const mu = (a0 + a1) / 2, mv = (b0 + b1) / 2; if (holes.some(h => mu > h[0] && mu < h[2] && mv > h[1] && mv < h[3])) continue; const bd = bands.find(b => mv < b.to);
      this.quads.push({ rc, mat: bd.mat, opts: { lm: 1, shell: 1, ...(wet ? { wet: 1, ...(this.open ? {} : { seco: 1 }) } : {}), ...(bd.opts || {}) }, tint: bd.tint || tint, wet, a0, a1, b0, b1, U, V: Vv, uv0, flip });
    } return this;
  }
  light(k, x, y, z, c, i, o = {}) { const l = { k, x, y, z, c, i, ...o }; this.lights.push(l); if (o.glow) this.lamps.push({ x, y, z, c, w: o.glow, k }); return this; }
  // parede: n (z0), s (z1), w (x0), e (x1). a = coordenada mundial ao longo da parede
  wallInfo(s) { return { n: { o: [this.x0, 0, this.z0], u: [this.w, 0, 0], len: this.w, n: [0, 0, 1], a0: this.x0, sg: 1 }, s: { o: [this.x1, 0, this.z1], u: [-this.w, 0, 0], len: this.w, n: [0, 0, -1], a0: this.x1, sg: -1 }, w: { o: [this.x0, 0, this.z1], u: [0, 0, -this.d], len: this.d, n: [1, 0, 0], a0: this.z1, sg: -1 }, e: { o: [this.x1, 0, this.z0], u: [0, 0, this.d], len: this.d, n: [-1, 0, 0], a0: this.z0, sg: 1 } }[s]; }
  onWall(s, a, y, off, fn) { const p = s === 'n' ? [a, this.z0 + off, 0] : s === 's' ? [a, this.z1 - off, Math.PI] : s === 'w' ? [this.x0 + off, a, Math.PI / 2] : [this.x1 - off, a, -Math.PI / 2]; return this.g.at(p[0], y, p[1], p[2], fn); }
  shell() {
    if (this.sky) return; const { x0, z0, x1, z1, h, w, d } = this; const fo = this.floorO || {}, co = this.ceilO || {}, wo = this.wallO || {};
    if (!this.noFloor) this.surf([x0, 0, z1], [w, 0, 0], [0, 0, -d], this.floor, { ...fo });
    if (!this.open && this.vault) { const r = w / 2, sp = this.vault, N = 9; let pa = null; for (let i = 0; i <= N; i++) { const a = Math.PI * i / N; const p = [this.cx - Math.cos(a) * r, h + Math.sin(a) * sp]; if (pa) { const len = Math.hypot(p[0] - pa[0], p[1] - pa[1]); this.surf([pa[0], pa[1], z1], [0, 0, -d], [p[0] - pa[0], p[1] - pa[1], 0], this.ceil, { ...co, uv0: [0, i * len] }); } pa = p; } }
    else if (!this.open) this.surf([x0, h, z0], [w, 0, 0], [0, 0, d], this.ceil, { dens: .6, ...co });
    for (const s of ['n', 's', 'w', 'e']) {
      if (this.noWall?.includes(s)) continue; const W = this.wallInfo(s); const holes = []; const add = (a, wd, y0, y1) => { const c = (a - W.a0) * W.sg; holes.push([c - wd / 2, y0 - B0, c + wd / 2, y1 - B0]); }; const B0 = this.y0 || 0;
      for (const p of this.doors) if (!p.mid && p.side(this) === s) add(p.axis === 'z' ? p.x : p.z, p.w, 0, p.h); for (const q of this.wins) if (q.s === s) add(q.a, q.w, q.y, q.y + q.h);
      const H = (this.vault && (s === 'n' || s === 's') ? h + this.vault : this['h_' + s] || h) - B0; W.o[1] = B0; this.surf(W.o, W.u, [0, H, 0], this.wall, { holes, ...wo, ...(this['wall_' + s] || {}) });
      // colisores da parede
      if (!this.noCol) { const cuts = holes.filter(q => q[1] + B0 < .5 && q[3] + B0 > 1.2).sort((a, b) => a[0] - b[0]); let c = 0; const T = .3; const seg = (a, b) => { if (b - a < .01) return; const m = (a + b) / 2, t = W.a0 + m * W.sg; const cx = s === 'n' || s === 's' ? t : (s === 'w' ? x0 - T / 2 : x1 + T / 2), cz = s === 'n' ? z0 - T / 2 : s === 's' ? z1 + T / 2 : t; const L = (b - a) / 2; this.zone.addCol({ x: cx, z: cz, hx: s === 'n' || s === 's' ? L : T / 2, hz: s === 'n' || s === 's' ? T / 2 : L, ry: 0, y0: 0, y1: 20, wall: 1 }); }; for (const q of cuts) { seg(c, q[0]); c = q[2]; } seg(c, W.len); }
      if (this.trim && !this.open) { const g = this.g; g.mat(this.trim.m || 'planks', {}, this.trim.t || [.5, .4, .3]); const cuts = holes.filter(q => q[1] < .1).sort((a, b) => a[0] - b[0]); let c = 0; const T = (a, b) => { if (b - a > .05) this.onWall(s, W.a0 + (a + b) / 2 * W.sg, 0, .012, () => g.box(b - a, this.trim.h || .16, .03, 0, 0, 0, { bev: .006, nob: 1 })); }; for (const q of cuts) { T(c, q[0] - .1); c = q[2] + .1; } T(c, W.len); }
    }
    for (const q of this.wins) this.window(q);
  }
  frisos() { if (!this.rails || this.sky) return; const g = this.g; for (const s of ['n', 's', 'w', 'e']) { if (this.noWall?.includes(s)) continue; const W = this.wallInfo(s); const H = []; for (const p of this.doors) if (!p.mid && p.side(this) === s) H.push([((p.axis === 'z' ? p.x : p.z) - W.a0) * W.sg, p.w / 2 + .09, 0, p.h]); for (const q of this.wins) if (q.s === s) H.push([(q.a - W.a0) * W.sg, q.w / 2 + .06, q.y, q.y + q.h]); for (const [a, w] of this.cuts?.[s] || []) H.push([(a - W.a0) * W.sg, w / 2, 0, 99]); for (const q of this.rails) { const C = H.filter(h => q.y < h[3] && q.y + q.h > h[2]).map(h => [h[0] - h[1], h[0] + h[1]]).sort((a, b) => a[0] - b[0]); let c = 0; const T = (a, b) => { if (b - a < .04) return; g.mat(q.m, {}, q.t); this.onWall(s, W.a0 + (a + b) / 2 * W.sg, q.y, q.d / 2, () => g.box(b - a, q.h, q.d, 0, 0, 0, { bev: Math.min(.018, q.d * .4) })); }; for (const [a, b] of C) { T(c, a); c = Math.max(c, b); } T(c, W.len); } } }
  window(q) { // janela embutida com caixilho, parapeito e vidro ao luar
    const W = this.wallInfo(q.s); const g = this.g, dp = .34; const wn = W.n;
    this.onWall(q.s, q.a, q.y, 0, () => {
      g.mat(q.reveal || this.wallMat || 'plaster', {}, [.8, .78, .72]); g.box(.06, q.h, dp, -q.w / 2 - .034, 0, -dp / 2 - .003, { bev: 0 }).box(.06, q.h, dp, q.w / 2 + .034, 0, -dp / 2 - .003, { bev: 0 }).box(q.w + .13, .06, dp, 0, q.h + .004, -dp / 2 - .003, { bev: 0 }); /* recuado: o reboco e a cantaria de fora não ficam no mesmo plano */
      g.mat('planks', {}, [.55, .5, .42]).box(q.w + .24, .05, dp + .12, 0, -.054, -dp / 2 + .06);
      const f = .055, z = -dp + .05; g.mat('paintmetal', {}, q.ft || [.5, .5, .45]); g.box(q.w, f, f, 0, 0, z).box(q.w, f, f, 0, q.h - f, z).box(f, q.h, f, -q.w / 2 + f / 2, 0, z).box(f, q.h, f, q.w / 2 - f / 2, 0, z).box(f * .8, q.h, f * .8, 0, 0, z); for (let i = 1; i < 3; i++) g.box(q.w, f * .6, f * .6, 0, q.h * i / 3, z);
      if (q.boards) { g.mat('planks', {}, [.75, .68, .6]); for (let i = 0; i < q.boards; i++) g.box(q.w + .3, .17, .03, 0, .15 + i * (q.h - .2) / q.boards, .03, { rz: (this.rnd() - .5) * .3 }); }
      if (q.bars) { g.mat('rust'); for (let i = 1; i < 6; i++) g.cyl(.012, .012, q.h, -q.w / 2 + q.w * i / 6, 0, z + .12, { seg: 6 }); }
      g.mat('plastic', { glass: 1, em: q.em || 1.6, nocast: 1 }, [this.rnd(), .3, .3]).poly([[-q.w / 2, 0, z], [q.w / 2, 0, z], [q.w / 2, q.h, z], [-q.w / 2, q.h, z]], [[0, 0], [q.w, 0], [q.w, q.h], [0, q.h]], { col: [this.rnd(), .3, .3, 1] });
    });
    const c = q.s === 'n' ? [q.a, this.z0 - .28] : q.s === 's' ? [q.a, this.z1 + .28] : q.s === 'w' ? [this.x0 - .28, q.a] : [this.x1 + .28, q.a]; const hz = q.s === 'n' || q.s === 's';
    this.lights.push({ k: 'win', x: c[0] + wn[0] * .3, y: q.y + q.h / 2, z: c[1] + wn[2] * .3, c: [1, 1, 1], i: (q.i ?? 1) * q.w * q.h * (q.boards ? .35 : 1) * 1.3, u: hz ? [q.w / 2, 0, 0] : [0, 0, q.w / 2], v: [0, q.h / 2, 0], dir: wn, cos: -1 });
  }
  finish(renderer, q) {
    const g = this.g, zone = this.zone; const occ = []; for (const s of g.solids) { if (s.col || s.bul) zone.addCol({ x: s.x, z: s.z, hx: s.hx, hz: s.hz, ry: s.ry, y0: s.y - s.hy, y1: s.y + s.hy, nocol: !s.col, vaza: !s.bul }); if (s.occ) occ.push(s); }
    if (!this.sky) {
      // empacotar atlas
      let size = this.lmSize || q.lm; if (this.open) size = Math.max(256, size); let dens = this.lmDens || q.lmd; for (; ;) { if (pack(this.rects, size, dens)) break; dens *= .9; }
      occ.sort((a, b) => b.hx * b.hy * b.hz - a.hx * a.hy * a.hz); const al = k => ALB[k] || [.3, .3, .3]; const m3 = (a, t = [1, 1, 1]) => a.map((v, i) => v * t[i]);
      const top = this.h + (this.vault || 0); const wb = this.wallO?.bands;
      this.bake = bakeRoom(renderer, { min: [this.x0, this.y0 || 0, this.z0], max: [this.x1, top, this.z1], wh: ['n', 's', 'w', 'e'].map(s => this.noWall?.includes(s) ? (this.edge?.[s] ?? 0) : this['h_' + s] || 1e3), open: !!this.open, occ, lights: this.lights, rects: this.rects, size, albedo: { w: m3(al(wb ? wb[wb.length - 1].mat : this.wall), wb ? wb[wb.length - 1].tint : this.wallO?.tint), f: m3(al(this.floor), this.floorO?.tint), c: m3(al(this.ceil), this.ceilO?.tint) } }, q);
      const u = this.u; [u.uLA.value, u.uLB.value, u.uLD.value] = this.bake.lm.textures;[u.uPA.value, u.uPB.value, u.uPD.value] = this.bake.probe.textures; u.uRMin.value.set(this.x0, this.y0 || 0, this.z0); u.uRSz.value.set(this.w, top - (this.y0 || 0), this.d);
      const bufs = new Map(); for (const k of this.quads) {
        const key = k.mat + JSON.stringify(k.opts); let b = bufs.get(key); if (!b) bufs.set(key, b = { name: k.mat, opts: k.opts, p: [], n: [], u: [], c: [], l: [], i: [] }); const r = k.rc; const n = new THREE.Vector3().crossVectors(k.U, k.V); const base = b.p.length / 3;
        for (const [a, e] of [[k.a0, k.b0], [k.a1, k.b0], [k.a1, k.b1], [k.a0, k.b1]]) { b.p.push(r.o[0] + k.U.x * a + k.V.x * e, r.o[1] + k.U.y * a + k.V.y * e, r.o[2] + k.U.z * a + k.V.z * e); b.n.push(n.x, n.y, n.z); const s = 1; const uu = a + k.uv0[0] + r.o[0] * .37 + r.o[2] * .73, vv = e + k.uv0[1]; b.u.push((k.flip ? vv : uu) * s, (k.flip ? uu : vv) * s); b.c.push(...k.tint, k.wet || 1); b.l.push((r.ax + a / r.W * r.aw) / size, (r.ay + e / r.H * r.ah) / size); }
        b.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
      for (const b of bufs.values()) { const m = new THREE.Mesh(toGeo(b), this.mat(b.name, b.opts)); m.matrixAutoUpdate = false; this.group.add(m); }
    }
    for (const m of g.build((n, o) => this.mat(n, o))) this.group.add(m);
    for (const sg of this.signs || []) { const c = document.createElement('canvas'); c.width = sg.px || 256; c.height = Math.round(c.width * sg.h / sg.w); sg.draw(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(sg.w, sg.h), signMat(t, this.u, { ...(this.zone.day ? { day: 1 } : {}), bump: .4, ...(sg.o || {}) })); const n = m.geometry.attributes.position.count; m.geometry.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(n * 4).fill(1), 4)); m.geometry.setAttribute('aLm', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
      if (sg.p) { m.position.set(...sg.p); m.rotation.set(sg.rx || 0, sg.ry || 0, 0, 'YXZ'); } else { const p = sg.s === 'n' ? [sg.a, this.z0 + .015, 0] : sg.s === 's' ? [sg.a, this.z1 - .015, Math.PI] : sg.s === 'w' ? [this.x0 + .015, sg.a, Math.PI / 2] : [this.x1 - .015, sg.a, -Math.PI / 2]; m.position.set(p[0], sg.y, p[1]); m.rotation.set(0, p[2], sg.rz || 0, 'YXZ'); } this.group.add(m); if (sg.ref) this[sg.ref] = m; }
    if (this.mdls) placeModels(this, this.mdls); this.after?.(this, q); this.quads = null; this.g.bufs = null; this.g.solids = null;
  }
  mat(name, o = {}) { const { wscale, ...r } = o; const t = r.card ? 1 : (MSC[name] || 1); return makeMat(name, this.u, { ...r, ...(r.tri ? {} : { scale: (wscale || 1) * t }), ...(this.zone.day ? { day: 1 } : {}) }); }
  update(dt, t) { const e = this.elec; let v = e.base; if (e.fl > 0 && v > 0) { const n = Math.sin(t * 13 + e.seed) * Math.sin(t * 31.7 + e.seed * 2) * Math.sin(t * 5.1 + e.seed); v *= n > (.62 - e.fl * .8) ? .12 + .3 * Math.random() : 1; } e.v = damp(e.v, v, v < e.v ? 40 : 18, dt); this.u.uElec.value = e.v; }
  // mobília digitalizada: colisor automático pela caixa do modelo
  mdl(n, x, y, z, ry = 0, o = {}) { (this.mdls = this.mdls || []).push({ n, x, y, z, ry, t: MT[n], ...o }); const d = model(n); if (d && o.solid !== 0) { const s = Array.isArray(o.s) ? o.s : [o.s || 1, o.s || 1, o.s || 1], b = d.b, k = o.k || .92; this.g.push(x, y, z, ry); this.g.solid((b[3] - b[0]) * s[0] * k, (b[4] - b[1]) * s[1] * (o.kh || 1), (b[5] - b[2]) * s[2] * k, 0, b[1] * s[1], 0, 0, { col: o.col, occ: o.occ, bul: o.bul }); this.g.pop(); } return this; }
  // conteúdo jogável
  item(id, k, x, y, z, n, o) { this.inter.push({ t: 'item', id, k, x, y, z, n, ...o }); return this; }
  // peça de arma pousada num pano, para se ver de longe
  peca(id, k, x, y, z, ry = 0, w = .24, d = .30) { const g = this.g; g.at(x, y, z, ry + .22, () => { g.mat('velvet', { wscale: .5 }, [.92, .12, .10]).box(w, .005, d, 0, 0, 0, { bev: .002 }); for (const [a, b, c, e] of [[-.32, .1, .5, .016], [.22, -.2, -.35, .013], [.05, .36, 1.4, .012]]) g.box(e, .006, d * .5, a * w, .002, b * d, { bev: .003, ry: c }); }); this.inter.push({ t: 'item', id, k, x, y: y + .007, z, ry }); return this; }
  doc(id, x, y, z, ry = 0) { this.inter.push({ t: 'doc', id, x, y, z, ry }); return this; }
  use(id, x, y, z, label, o = {}) { this.inter.push({ t: 'use', id, x, y, z, label, ...o }); return this; }
  enemy(id, k, x, z, o = {}) { this.spawns.push({ id, k, x, z, ...o }); return this; }
  trig(id, x0, z0, x1, z1, o = {}) { (this.trigs = this.trigs || []).push({ id, x0, z0, x1, z1, ...o }); return this; }
  has(x, z, m = 0) { return x > this.x0 - m && x < this.x1 + m && z > this.z0 - m && z < this.z1 + m; }
}
import { MATS } from '../gfx/textures.js';
const MSC = new Proxy({}, { get: (_, k) => MATS[k]?.scale || 1 });

function pack(rects, size, dens) {
  const S = [...rects]; for (const r of S) { r.aw = Math.max(2, Math.min(size - 4, Math.round(r.W * dens * r.dens))); r.ah = Math.max(2, Math.min(size - 4, Math.round(r.H * dens * r.dens))); } S.sort((a, b) => b.ah - a.ah); let x = 0, y = 0, sh = 0;
  for (const r of S) { const w = r.aw + 3, h = r.ah + 3; if (x + w > size) { x = 0; y += sh; sh = 0; } if (y + h > size) return false; r.ax = x + 1.5 | 0; r.ay = y + 1.5 | 0; x += w; sh = Math.max(sh, h); } return true;
}

export class Door {
  constructor(zone, d) { Object.assign(this, { w: 1.1, h: 2.2, kind: 'wood', open: 0, target: 0, lock: null }, d); this.zone = zone; this.A = zone.room[d.a]; this.B = zone.room[d.b]; const A = this.A, B = this.B; if (d.axis) this.axis = d.axis; else this.axis = Math.abs(this.z - A.z0) < .5 || Math.abs(this.z - A.z1) < .5 ? 'z' : 'x'; A?.doors.push(this); if (B !== A) B?.doors.push(this); }
  side(r) { if (this.axis === 'z') return Math.abs(this.z - r.z0) < Math.abs(this.z - r.z1) ? 'n' : 's'; return Math.abs(this.x - r.x0) < Math.abs(this.x - r.x1) ? 'w' : 'e'; }
  other(r) { return r === this.A ? this.B : this.A; }
  build() {
    const Z = this.zone, A = this.A; const ry = this.axis === 'z' ? 0 : Math.PI / 2; this.ry = ry; this.group = new THREE.Group(); this.group.position.set(this.x, Z.groundY(this.x, this.z), this.z); this.group.rotation.y = ry; const { w, h, kind } = this;
    // moldura no vão
    const f = new Geo(this.x * 7 + this.z | 0); const T = .34; const fr = { wood: ['oak', [.62, .56, .52]], metal: ['paintmetal', [.42, .47, .42]], double: ['oak', [.62, .56, .52]], arch: [A.wall, [.8, .8, .8]], gate: ['paintmetal', [.13, .13, .13]], gate2: ['paintmetal', [.13, .13, .13]], shutter: ['paintmetal', [.5, .5, .45]], lab: ['steel', [.8, .82, .85]], slab: ['stone', [.9, .9, .9]], estante: ['oak', [.5, .44, .4]] }[kind] || ['concrete', [1, 1, 1]];
    if (kind !== 'none') { f.mat(fr[0], {}, fr[1]); const e = kind === 'arch' ? .001 : .07; const j = kind === 'arch' ? .02 : .1; if (kind === 'wood' || kind === 'double') for (const sd of [-1, 1]) { for (const s of [-1, 1]) f.box(.14, h + .06, .03, s * (w / 2 + .10), 0, sd * (T / 2 + .012), { bev: .01, rot: 1 }); f.box(w + .42, .16, .04, 0, h + .04, sd * (T / 2 + .016), { bev: .014 }).box(w + .5, .04, .07, 0, h + .2, sd * (T / 2 + .03), { bev: .012 }); } for (const s of [-1, 1]) f.box(j, h, T + e, s * (w / 2 + j / 2 - .02), 0, 0, { bev: .008 }); f.box(w + 2 * j - .04, j, T + e, 0, h - .02, 0, { bev: .008 }); f.mat(this.sill || 'concrete', {}, [.6, .6, .6]).box(w, .02, T, 0, -.012, 0, { bev: 0 }); }
    for (const m of f.build((n, o) => A.mat(n, o))) { m.matrixAutoUpdate = true; this.group.add(m); }
    this.leaves = []; const leaf = (lw, px, dir) => { const pv = new THREE.Group(); pv.position.set(px, 0, 0); for (const [room, sd] of [[A, this.frontSide(A)], [this.B || A, -this.frontSide(A)]]) { const g = new Geo(3); leafGeo(g, kind, lw, h - .03, dir, sd, this); for (const m of g.build((n, o) => room.mat(n, o))) { m.matrixAutoUpdate = true; pv.add(m); } } this.group.add(pv); this.leaves.push({ pv, dir, w: lw }); };
    if (kind === 'double' || kind === 'labd' || kind === 'gate2') { leaf(w / 2, -w / 2, 1); leaf(w / 2, w / 2, -1); } else if (kind !== 'arch' && kind !== 'none') leaf(w, -w / 2, 1);
    Z.scene.add(this.group); this.col = { x: this.x, z: this.z, hx: this.axis === 'z' ? w / 2 : .12, hz: this.axis === 'z' ? .12 : w / 2, ry: 0, y0: 0, y1: 3, door: this }; if (this.leaves.length) Z.addCol(this.col); else this.open = this.target = 1; if (this.open) { this.target = this.open = 1; this.pose(); } this.sync();
  }
  frontSide(A) { return this.axis === 'z' ? (A.cz > this.z ? 1 : -1) : (A.cx > this.x ? 1 : -1); }
  sync() { this.col.off = this.target > 0; }
  slides() { return this.kind === 'shutter' || this.kind === 'lab' || this.kind === 'slab' || this.kind === 'estante'; }
  toggle(px, pz, force) { this.target = force ?? (this.target > 0 ? 0 : 1); if (this.target) { const s = this.axis === 'z' ? pz - this.z : px - this.x; this.swing = s > 0 ? 1 : -1; } this.sync(); this.zone.navDirty = true; }
  pose() { const k = this.open; for (const l of this.leaves) { if (this.slides()) { if (this.kind === 'lab' || this.kind === 'estante') l.pv.position.x = -this.w / 2 - k * this.w * .97; else l.pv.position.y = k * (this.h - .12); } else l.pv.rotation.y = k * 1.75 * l.dir * (this.swing || 1) * (this.axis === 'z' ? 1 : 1); } }
  update(dt) { if (Math.abs(this.open - this.target) < .001) return false; const sp = this.slides() ? .55 : 1.9; this.open += clamp(this.target - this.open, -dt * sp, dt * sp); if (Math.abs(this.open - this.target) < .002) this.open = this.target; this.pose(); return true; }
}
function leafGeo(g, kind, w, h, dir, sd, D) { // metade da folha virada para o lado sd (+1/-1 em z local)
  const x = dir * w / 2, t = .024, z = sd * t / 2; const kn = dir * (w - .09); if (D.folha) return D.folha(g, w, h, x, sd, sd === D.frontSide(D.A));
  if (kind === 'wood' || kind === 'double') {
    const c = D.tint || [.78, .70, .64]; g.mat('oak', {}, c); g.box(w - .01, h, t, x, .01, z, { bev: .003, rot: 1 }); g.mat('oak', {}, c.map(v => v * .8)); const P = [[.12, .55], [.75, .45], [1.28, h - 1.45]]; for (const [y, ph] of P) { g.box(w - .26, .03, .016, x, y, sd * (t + .006), { bev: .005 }).box(w - .26, .03, .016, x, y + ph, sd * (t + .006), { bev: .005 }); for (const s of [-1, 1]) g.box(.03, ph, .016, x + s * (w / 2 - .13), y, sd * (t + .006), { bev: .005, rot: 1 }); }
    g.mat('brass', {}, [.6, .6, .6]).box(.05, .2, .008, kn, .95, sd * (t + .004), { bev: .003 }).sphere(.03, kn, 1.05, sd * (t + .045)).cyl(.01, .01, .04, kn, 1.05, sd > 0 ? t : -t - .04, { axis: 'z' });
  } else if (kind === 'metal') {
    g.mat('paintmetal', {}, D.tint || [.40, .48, .42]).box(w - .01, h, t, x, .01, z, { bev: .003 }); for (const y of [.25, 1.15]) g.box(w - .24, .78, .012, x, y, sd * (t + .004), { bev: .01 }); g.mat('rust'); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.sphere(.014, x + s * (w / 2 - .06), .15 + i * (h - .3) / 5, sd * t, { seg: 6, seg2: 4 }); g.mat('steel').box(.04, .17, .02, kn, .96, sd * (t + .01)).box(.14, .025, .02, kn - dir * .06, 1.05, sd * (t + .05));
  } else if (kind === 'gate' || kind === 'gate2') { g.mat('paintmetal', { grime: 1 }, [.13, .13, .13]); const n = Math.round(w / .16); for (let i = 0; i <= n; i++) g.cyl(.015, .015, h, dir * i * w / n, 0, 0, { seg: 6 }); for (const y of [.2, 1.1, h - .3]) g.box(w, .05, .03, x, y, 0, { bev: .004 }); if (sd > 0) for (let i = 0; i <= n; i++) g.cyl(.017, 0, .1, dir * i * w / n, h, 0, { seg: 6 }); }
  else if (kind === 'shutter') { g.mat('paintmetal', {}, [.5, .5, .46]); const n = Math.floor(h / .11); for (let i = 0; i < n; i++) g.box(w, .105, t, x, i * .11, z, { bev: .02 }); }
  else if (kind === 'slab') { g.mat('stone', {}, [1, 1, 1]).box(w, h, .1, x, 0, sd * .05, { bev: .02 }); }
  else if (kind === 'lab') { g.mat('panel', {}, [.9, .92, .95]).box(w, h, .05, x, 0, sd * .025, { bev: .006 }); g.mat('paintmetal', {}, [.75, .55, .12]).box(w - .1, .12, .01, x, 1.0, sd * .054); g.mat('steel').box(.05, .5, .04, kn, .8, sd * .07); }
}

export class Zone {
  constructor(def, renderer, q) { this.def = def; this.id = def.id; this.scene = new THREE.Scene(); this.r = renderer; this.q = q; this.day = def.day; this.cols = []; this.grid = new Map(); this.room = {}; this.doors = []; this.time = 0; this.navDirty = true; this.big = []; }
  groundY(x, z) { return this.def.ground ? this.def.ground(x, z) : 0; }
  async build(tick) {
    const D = this.def; const rs = D.rooms; if (D.models) await loadModels(D.models); for (const r of rs) this.room[r.id] = new Room(this, r); this.rooms = Object.values(this.room);
    for (const d of D.doors || []) this.doors.push(new Door(this, d)); this.door = Object.fromEntries(this.doors.map(d => [d.id, d]));
    let i = 0; for (const r of this.rooms) { r.build?.(r, r.g, this); r.shell(); r.frisos(); r.finish(this.r, this.q); this.scene.add(r.group); i++; if (tick) await tick(i / this.rooms.length, r.name); }
    for (const d of this.doors) d.build(); D.after?.(this); this.buildNav();
  }
  addCol(c) { c.c = Math.cos(c.ry || 0); c.s = Math.sin(c.ry || 0); c.id = this.cols.length; this.cols.push(c); const ex = Math.abs(c.c) * c.hx + Math.abs(c.s) * c.hz, ez = Math.abs(c.s) * c.hx + Math.abs(c.c) * c.hz; for (let i = Math.floor((c.x - ex - .6) / 4); i <= Math.floor((c.x + ex + .6) / 4); i++) for (let j = Math.floor((c.z - ez - .6) / 4); j <= Math.floor((c.z + ez + .6) / 4); j++) { const k = i * 1000 + j; if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(c); } return c; }
  // empurra um círculo para fora dos obstáculos
  collide(p, r, y0 = .3, y1 = 1.6) { let hit = false; for (let it = 0; it < 3; it++) { const L = this.grid.get(Math.floor(p.x / 4) * 1000 + Math.floor(p.z / 4)); if (!L) break; let any = false; for (const c of L) { if (c.off || c.nocol || c.y0 > y1 || c.y1 < y0) continue; const dx = p.x - c.x, dz = p.z - c.z; const lx = c.c * dx - c.s * dz, lz = c.s * dx + c.c * dz; const qx = clamp(lx, -c.hx, c.hx), qz = clamp(lz, -c.hz, c.hz); let ex = lx - qx, ez = lz - qz; const d2 = ex * ex + ez * ez; if (d2 >= r * r) continue; let nx, nz, pen; if (d2 > 1e-9) { const d = Math.sqrt(d2); nx = ex / d; nz = ez / d; pen = r - d; } else { const px = c.hx - Math.abs(lx), pz = c.hz - Math.abs(lz); if (px < pz) { nx = Math.sign(lx) || 1; nz = 0; pen = px + r; } else { nx = 0; nz = Math.sign(lz) || 1; pen = pz + r; } } p.x += (c.c * nx + c.s * nz) * pen; p.z += (-c.s * nx + c.c * nz) * pen; any = hit = true; } if (!any) break; } return hit; }
  // raio 3D contra caixas; devolve {t,n,c}
  ray(o, d, max, opt = {}) {
    let t = max, hit = null; for (const c of this.cols) { if (c.off || c.vaza || (opt.los && (c.y1 < 1.2 || c.y0 > 1.6))) continue; const px = o.x - c.x, pz = o.z - c.z; const lx = c.c * px - c.s * pz, lz = c.s * px + c.c * pz, dx = c.c * d.x - c.s * d.z, dz = c.s * d.x + c.c * d.z; let t0 = 0, t1 = t, ax = -1, sg = 0; const sl = (p, v, a, b, k) => { if (Math.abs(v) < 1e-8) { if (p < a || p > b) t1 = -1; return; } let q0 = (a - p) / v, q1 = (b - p) / v, s = -1; if (q0 > q1) { [q0, q1] = [q1, q0]; s = 1; } if (q0 > t0) { t0 = q0; ax = k; sg = s; } if (q1 < t1) t1 = q1; }; sl(lx, dx, -c.hx, c.hx, 0); if (t1 < t0) continue; sl(lz, dz, -c.hz, c.hz, 2); if (t1 < t0) continue; sl(o.y, d.y, c.y0, c.y1, 1); if (t1 < t0 || t0 >= t || ax < 0) continue; if (c.door?.kind.startsWith('gate')) continue; t = t0; const n = ax === 0 ? [c.c * sg, 0, -c.s * sg] : ax === 2 ? [c.s * sg, 0, c.c * sg] : [0, sg, 0]; hit = { t, n, c }; }
    if (!opt.los) { const gy = this.groundY(o.x + d.x * 3, o.z + d.z * 3); if (d.y < -1e-4) { const tf = (gy - o.y) / d.y; if (tf > 0 && tf < t) { t = tf; hit = { t, n: [0, 1, 0], floor: 1 }; } } const R = this.roomAt(o.x, o.z); if (R && !R.open && !R.sky && d.y > 1e-4) { const tc = (R.h - o.y) / d.y; if (tc > 0 && tc < t && !R.vault) { t = tc; hit = { t, n: [0, -1, 0], ceil: 1 }; } } }
    return hit;
  }
  los(a, b) { const d = { x: b.x - a.x, y: 0, z: b.z - a.z }; const L = Math.hypot(d.x, d.z); if (L < .01) return true; d.x /= L; d.z /= L; return !this.ray({ x: a.x, y: 1.4, z: a.z }, d, L - .1, { los: 1 }); }
  roomAt(x, z) { let best = null, bd = 1e9; for (const r of this.rooms) { if (r.pano || r.sky && this.rooms.some(q => q !== r && !q.pano && q.has(x, z))) continue; const dx = Math.max(r.x0 - x, 0, x - r.x1), dz = Math.max(r.z0 - z, 0, z - r.z1); const d = dx * dx + dz * dz; if (d < bd) { bd = d; best = r; } if (d === 0) return r; } return bd < 1 ? best : null; }
  // visibilidade por portais
  cull(cam, cur) {
    const fr = this._fr || (this._fr = new THREE.Frustum()), pm = this._pm || (this._pm = new THREE.Matrix4()); cam.updateMatrixWorld(); pm.multiplyMatrices(cam.projectionMatrix, pm.copy(cam.matrixWorld).invert()); fr.setFromProjectionMatrix(pm); const vis = new Set([cur]); const q = [[cur, 0]]; const fora = r => { if (r.open && !vis.fora) { vis.fora = 1; for (const o of this.rooms) if ((o.open || o.pano) && !vis.has(o)) { if (o.pano) { vis.add(o); continue; } if (this.outN > 0 && !this.inFr(fr, o)) continue; vis.add(o); q.push([o, 1]); } } }; this.outN = 1; if (cur) fora(cur); const s = new THREE.Sphere();
    while (q.length) { const [r, dp] = q.shift(); if (dp > 4 || !r) continue; for (const d of r.doors) { const o = d.other(r); if (!o || vis.has(o)) continue; if (d.open < .02 && !d.kind.startsWith('gate')) continue; s.center.set(d.x, 1.1, d.z); s.radius = Math.max(d.w, d.h) * .75; const near = Math.hypot(cam.position.x - d.x, cam.position.z - d.z) < 1.6; if (!near && !fr.intersectsSphere(s)) continue; vis.add(o); q.push([o, dp + 1]); fora(o); } }
    for (const r of this.rooms) r.group.visible = vis.has(r); for (const d of this.doors) d.group.visible = vis.has(d.A) || vis.has(d.B); this.vis = vis; return vis;
  }
  inFr(fr, o) { const b = this._bb || (this._bb = new THREE.Box3()); b.min.set(o.x0 - 1, -1, o.z0 - 1); b.max.set(o.x1 + 1, o.h + 2, o.z1 + 1); return fr.intersectsBox(b); }
  update(dt) { this.time += dt; for (const r of this.rooms) r.update(dt, this.time); let ch = false; for (const d of this.doors) ch = d.update(dt) || ch; if (ch) this.navDirty = true; G.uFire.value = .92 + .1 * Math.sin(this.time * 9) * Math.sin(this.time * 5.3) + .06 * Math.sin(this.time * 23); }
  // --- navegação em grelha + A*
  buildNav() {
    const C = this.C = .4; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; const nr = this.rooms.filter(r => !r.pano); for (const r of nr) { x0 = Math.min(x0, r.x0); z0 = Math.min(z0, r.z0); x1 = Math.max(x1, r.x1); z1 = Math.max(z1, r.z1); } this.nx0 = x0 - .5; this.nz0 = z0 - .5; const W = this.nw = Math.ceil((x1 - x0 + 1) / C), H = this.nh = Math.ceil((z1 - z0 + 1) / C); this.nav = new Uint8Array(W * H); this.navD = new Int16Array(W * H).fill(-1);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = this.nx0 + (i + .5) * C, z = this.nz0 + (j + .5) * C; let ok = nr.some(r => r.has(x, z, -.25)); this.doors.forEach((d, k) => { const a = this.axisDist(d, x, z); if (a[0] < .6 && a[1] < d.w / 2 - .12) { ok = true; this.navD[j * W + i] = k; } }); if (ok && (this.def.nav && !this.def.nav(x, z) || this.def.walk && !this.def.walk(x, z))) ok = false; this.nav[j * W + i] = ok ? 1 : 0; }
    const R = .3, nd = new Uint8Array(W * H); for (const d of this.doors) for (let j = Math.floor((d.z - 1.4 - this.nz0) / C); j <= (d.z + 1.4 - this.nz0) / C; j++) for (let i = Math.floor((d.x - 1.4 - this.nx0) / C); i <= (d.x + 1.4 - this.nx0) / C; i++) if (i >= 0 && j >= 0 && i < W && j < H) nd[j * W + i] = 1; /* junto às portas a grelha é mais tolerante */ for (const c of this.cols) { if (c.door || c.nocol || c.y0 > 1.5 || c.y1 < .25) continue; const ex = Math.abs(c.c) * c.hx + Math.abs(c.s) * c.hz + R, ez = Math.abs(c.s) * c.hx + Math.abs(c.c) * c.hz + R; for (let j = Math.floor((c.z - ez - this.nz0) / C); j <= (c.z + ez - this.nz0) / C; j++) for (let i = Math.floor((c.x - ex - this.nx0) / C); i <= (c.x + ex - this.nx0) / C; i++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const dx = this.nx0 + (i + .5) * C - c.x, dz = this.nz0 + (j + .5) * C - c.z; const lx = Math.abs(c.c * dx - c.s * dz) - c.hx, lz = Math.abs(c.s * dx + c.c * dz) - c.hz; if (Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) < (nd[j * W + i] ? .19 : R - .02)) this.nav[j * W + i] = 0; } }
  }
  axisDist(d, x, z) { return d.axis === 'z' ? [Math.abs(z - d.z), Math.abs(x - d.x)] : [Math.abs(x - d.x), Math.abs(z - d.z)]; }
  walkable(i, opener) { if (!this.nav[i]) return false; const k = this.navD[i]; if (k >= 0) { const d = this.doors[k]; if (!d.leaves.length || d.target > 0) return true; return opener && !d.lock && !d.slides(); } return true; }
  cell(x, z) { return [clamp(Math.floor((x - this.nx0) / this.C), 0, this.nw - 1), clamp(Math.floor((z - this.nz0) / this.C), 0, this.nh - 1)]; }
  nearFree(x, z, op) { const [a, b] = this.cell(x, z); for (let r = 0; r < 6; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const X = a + i, Y = b + j; if (X < 0 || Y < 0 || X >= this.nw || Y >= this.nh) continue; const k = Y * this.nw + X; if (this.walkable(k, op)) return k; } return -1; }
  path(ax, az, bx, bz, op) {
    const W = this.nw, H = this.nh, s = this.nearFree(ax, az, op), e = this.nearFree(bx, bz, op); if (s < 0 || e < 0) return null; if (s === e) return [[bx, bz]]; const n = W * H; if (!this._g || this._g.length !== n) { this._g = new Float32Array(n); this._f = new Int32Array(n); this._st = new Uint32Array(n); this._k = 0; } const g = this._g, fr = this._f, st = this._st, k = ++this._k; const ex = e % W, ez = e / W | 0; const h = i => { const dx = Math.abs(i % W - ex), dz = Math.abs((i / W | 0) - ez); return Math.max(dx, dz) + .414 * Math.min(dx, dz); };
    const hp = [], hf = []; const pu = (i, f) => { let c = hp.length; hp.push(i); hf.push(f); while (c > 0) { const p = c - 1 >> 1; if (hf[p] <= hf[c]) break;[hp[p], hp[c]] = [hp[c], hp[p]];[hf[p], hf[c]] = [hf[c], hf[p]]; c = p; } }; const po = () => { const r = hp[0]; const l = hp.pop(), lf = hf.pop(); if (hp.length) { hp[0] = l; hf[0] = lf; let c = 0; for (; ;) { let a = 2 * c + 1; if (a >= hp.length) break; if (a + 1 < hp.length && hf[a + 1] < hf[a]) a++; if (hf[a] >= hf[c]) break;[hp[a], hp[c]] = [hp[c], hp[a]];[hf[a], hf[c]] = [hf[c], hf[a]]; c = a; } } return r; };
    g[s] = 0; st[s] = k; fr[s] = -1; pu(s, h(s)); let it = 0, ok = false; while (hp.length && it++ < (this.maxIt || 14000)) { const c = po(); if (c === e) { ok = true; break; } const cx = c % W, cz = c / W | 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const X = cx + i, Y = cz + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = Y * W + X; if (!this.walkable(q, op)) continue; if (i && j && (!this.walkable(cz * W + X, op) || !this.walkable(Y * W + cx, op))) continue; const ng = g[c] + (i && j ? 1.414 : 1); if (st[q] === k && g[q] <= ng + 1e-3) continue; st[q] = k; g[q] = ng; fr[q] = c; pu(q, ng + h(q)); } } if (!ok) return null;
    const cells = []; for (let c = e; c >= 0; c = fr[c]) cells.push(c); cells.reverse(); const P = cells.map(c => [this.nx0 + (c % W + .5) * this.C, this.nz0 + ((c / W | 0) + .5) * this.C]); const out = []; let a = 0; while (a < P.length - 1) { let b = Math.min(P.length - 1, a + 14); while (b > a + 1 && !this.navLine(P[a], P[b], op)) b--; out.push(P[b]); a = b; } if (out.length) out[out.length - 1] = [bx, bz]; return out;
  }
  navLine(a, b, op) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .2); for (let i = 1; i < n; i++) { const t = i / n; const [x, z] = this.cell(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); if (!this.walkable(z * this.nw + x, op)) return false; } return true; }
  dispose() { this.scene.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); for (const r of this.rooms) r.bake?.dispose(); }
}
void rng;
