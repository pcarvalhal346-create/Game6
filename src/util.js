import * as THREE from 'three';
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const hash3 = (x, y, z) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function noise3(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = x - X, b = y - Y, c = z - Z; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); const L = lerp; return L(L(L(hash3(X, Y, Z), hash3(X + 1, Y, Z), a), L(hash3(X, Y + 1, Z), hash3(X + 1, Y + 1, Z), a), b), L(L(hash3(X, Y, Z + 1), hash3(X + 1, Y, Z + 1), a), L(hash3(X, Y + 1, Z + 1), hash3(X + 1, Y + 1, Z + 1), a), b), c); }
// Um soluço do servidor ou da rede não pode parar o jogo: tenta outra vez até quatro vezes (um ficheiro que não existe falha logo).
export async function insiste(f) { for (const t of [400, 1200, 3000, 0]) try { return await f(); } catch (e) { if (!t || e.fim) throw e; await new Promise(r => setTimeout(r, t)); } }
// Modelos em base64 (.txt): alguns alojamentos não servem ficheiros binários a toda a gente.
export async function modelo(base) { const t = await insiste(async () => { const r = await fetch(base + '.txt'); if (!r.ok) throw Object.assign(new Error('modelo ' + r.status + ' ' + base), { fim: r.status < 500 && r.status !== 429 }); return r.text(); }); if (Uint8Array.fromBase64) return Uint8Array.fromBase64(t).buffer; const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
