// Mobília digitalizada (CC0, Poly Haven): malha compacta + atlas PBR, desenhada por instâncias.
import * as THREE from 'three';
import { defineModel } from '../gfx/textures.js';

const BASE = new URL('../../assets/mdl/', import.meta.url), CACHE = {};
export async function loadModels(names) { await Promise.all([...names].filter(n => !CACHE[n]).map(async n => { const r = await fetch(new URL(n + '.bin', BASE)); if (!r.ok) throw new Error('modelo ' + n); CACHE[n] = parse(await r.arrayBuffer()); defineModel(n, CACHE[n].tw, CACHE[n].th, CACHE[n].cut); })); }
export const model = n => CACHE[n];
function parse(ab) {
  const dv = new DataView(ab), hl = dv.getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hl))); let o = 4 + hl; const n = h.v; const P = new Int16Array(ab, o, n * 4); o += n * 8; const N = new Int8Array(ab, o, n * 4); o += n * 4; const U = new Int16Array(ab, o, n * 2); o += n * 4; const I = n < 65536 ? new Uint16Array(ab, o, h.i) : new Uint32Array(ab, o, h.i);
  const p = new Float32Array(n * 3), q = new Float32Array(n * 3), u = new Float32Array(n * 2); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { p[i * 3 + k] = P[i * 4 + k] / 32767 * h.s; q[i * 3 + k] = N[i * 4 + k] / 127; } u[i * 2] = U[i * 2] / 32767 * h.u; u[i * 2 + 1] = 1 - U[i * 2 + 1] / 32767 * h.u; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(n * 4).fill(1), 4)); g.setAttribute('aLm', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(new THREE.BufferAttribute(I.slice(), 1)); g.computeBoundingSphere();
  return { ...h, geo: g };
}
// cria as malhas instanciadas de uma sala
export function placeModels(room, list) {
  const by = {}; for (const m of list) { const k = m.n + (m.t ? m.t.join() : ''); (by[k] = by[k] || []).push(m); }
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const k in by) { const L = by[k], D = CACHE[L[0].n]; const o = new THREE.InstancedMesh(D.geo.clone(), room.mat('mdl_' + L[0].n, { ...(D.cut ? { cut: 1 } : {}), ...(L[0].t ? { tint: L[0].t } : {}), bump: 1 }), L.length); L.forEach((m, i) => { const s = m.s || 1; M.compose(new THREE.Vector3(m.x, m.y, m.z), q.setFromEuler(e.set(m.rx || 0, m.ry || 0, m.rz || 0, 'YXZ')), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)); o.setMatrixAt(i, M); }); o.instanceMatrix.needsUpdate = true; o.matrixAutoUpdate = false; o.userData.cast = !D.cut; o.computeBoundingSphere(); room.group.add(o); }
}
