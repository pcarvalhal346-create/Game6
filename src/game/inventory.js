// Mala em grelha, itens-chave, combinação e arca.
import { ITEMS, recipe } from './items.js';
import { PECAS } from './arms.js';
// peça e arma que encaixam uma na outra, por qualquer ordem
export const monta = (a, b) => PECAS[a]?.a === b ? a : PECAS[b]?.a === a ? b : null;
export class Inventory {
  constructor(game) { this.game = game; }
  get S() { return this.game.S.inv; }
  static fresh() { return { w: 8, h: 5, it: [], keys: [], box: [], n: 1 }; }
  dim(i) { const d = ITEMS[i.k]; return i.r ? [d.h, d.w] : [d.w, d.h]; }
  fits(k, x, y, r, skip) { const [w, h] = this.dim({ k, r }), S = this.S; if (x < 0 || y < 0 || x + w > S.w || y + h > S.h) return false; for (const o of S.it) { if (skip?.includes(o)) continue; const [a, b] = this.dim(o); if (x < o.x + a && x + w > o.x && y < o.y + b && y + h > o.y) return false; } return true; }
  spot(k, skip) { const S = this.S, d = ITEMS[k]; for (const r of d.w === d.h ? [0] : [0, 1]) for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) if (this.fits(k, x, y, r, skip)) return { x, y, r }; return null; }
  has(k) { return this.S.it.some(i => i.k === k); } key(k) { return this.S.keys.includes(k); }
  count(k) { return this.S.it.reduce((s, i) => s + (i.k === k ? i.n : 0), 0); }
  add(k, n = 1) { // devolve o que não coube
    const d = ITEMS[k], S = this.S; if (d.key) { if (!S.keys.includes(k)) S.keys.push(k); return 0; } const mx = d.max || 1; for (const i of S.it) if (i.k === k && i.n < mx) { const t = Math.min(n, mx - i.n); i.n += t; n -= t; if (!n) return 0; } while (n > 0) { const p = this.spot(k); if (!p) return n; const t = Math.min(n, mx); S.it.push({ k, n: t, ...p, id: S.n++ }); n -= t; } return 0;
  }
  take(k, n) { let got = 0; const S = this.S; for (const i of [...S.it].reverse()) { if (i.k !== k || got >= n) continue; const t = Math.min(i.n, n - got); i.n -= t; got += t; if (i.n <= 0) S.it.splice(S.it.indexOf(i), 1); } return got; }
  remove(i) { const a = this.S.it, j = a.indexOf(i); if (j >= 0) a.splice(j, 1); }
  dropKey(k) { const a = this.S.keys, j = a.indexOf(k); if (j >= 0) a.splice(j, 1); }
  // combina dois itens da mala; devolve texto ou null
  combine(a, b) { if (a === b) return null; if (a.k === b.k && (ITEMS[a.k].max || 1) > 1 && !recipe(a.k, b.k)) { const t = Math.min(a.n, ITEMS[b.k].max - b.n); if (t <= 0) return null; b.n += t; a.n -= t; if (!a.n) this.remove(a); return 'Agrupado'; } const g = this.game; const pc = monta(a.k, b.k); if (pc) { this.remove(a.k === pc ? a : b); if (pc === 'silenciador') g.S.sil = 1; else (g.S.pecas = g.S.pecas || {})[pc] = 1; return `${ITEMS[pc].n}: ${ITEMS[pc].fem ? 'montada' : 'montado'} na ${pc in { cartucheira: 1, estrangulador: 1 } ? 'caçadeira' : 'pistola'}`; } if (a.k === 'mun9' && b.k === 'pistola' || a.k === 'cartuchos' && b.k === 'espingarda') return null; const r = recipe(a.k, b.k); if (!r) return null; const A = { ...a }, B = { ...b }; a.n--; b.n--; if (a.n <= 0) this.remove(a); if (b.n <= 0) this.remove(b); const left = this.add(r[2], r[3]); if (left) { this.S.it = this.S.it.filter(i => i.id !== A.id && i.id !== B.id); Object.assign(a, A); Object.assign(b, B); this.S.it.push(a, b); return null; } g.stats.crafts++; return ITEMS[r[2]].n + (r[3] > 1 ? ' ×' + r[3] : ''); }
  store(i) { this.remove(i); const B = this.S.box, o = B.find(q => q.k === i.k && (ITEMS[i.k].max || 1) > 1); if (o) o.n += i.n; else B.push({ k: i.k, n: i.n }); }
  fetch(j) { const B = this.S.box, o = B[j]; if (!o) return false; const mx = ITEMS[o.k].max || 1, t = Math.min(o.n, mx); const l = this.add(o.k, t); if (l === t) return false; o.n -= t - l; if (o.n <= 0) B.splice(j, 1); return true; }
  grow() { this.S.h = Math.min(8, this.S.h + 1); }
}
