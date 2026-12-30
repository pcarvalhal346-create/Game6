// Cor de cinema: cada zona tem a sua tabela 3D (LUT), calculada aqui; o filme passa de uma para outra sem corte.
import * as THREE from 'three';

const N = 32, L3 = (r, g, b) => r * .2126 + g * .7152 + b * .0722, Y = (r, g, b) => r * .299 + g * .587 + b * .114, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// base comum do jogo (quente de dia, fria de noite): entrada e saída em gama 2,2
function base(c, w) {
  let [r, g, b] = c.map(v => v ** 2.2); const l = L3(r, g, b), k = ss(0, .55, l); const sh = [mix(.90, 1.12, w), mix(1, 1.02, w), mix(1.10, .86, w)], hi = [mix(1.03, 1.10, w), mix(1, 1.02, w), mix(.95, .88, w)]; [r, g, b] = [r, g, b].map((v, i) => Math.max(0, v * mix(sh[i], hi[i], k)) ** (1 / 2.2));
  const S = v => v * v * (3 - 2 * v), y = Y(r, g, b), yc = mix(y, S(y), .44), q = [r, g, b].map(v => mix(mix(v, S(v), .44), Math.min(1, v * yc / Math.max(y, 1e-3)), .45)); const mx = Math.max(...q), mn = Math.min(...q), st = (mx - mn) / Math.max(mx, 1e-3), y2 = Y(...q), d = .36 * ss(.45, .95, st); const o = q.map(v => mix(v, y2, d)); o[1] += Math.max(0, o[0] - Math.max(o[1], o[2])) * .055; return o;
}
// som: sombras, meios e altas (desvio por canal), contraste, saturação, verdes que caem, sangue que fica, pretos levantados, halo de película
const LOOK = {
  natural: {},
  noite: { w: 0, s: [-.020, .006, .034], m: [-.016, .000, .018], h: [.040, .014, -.034], c: .16, sat: .92, vd: .45, preto: [.004, .010, .018], halo: .8 },
  mansao: { w: 0, s: [-.018, .010, .020], m: [.004, .001, -.002], h: [.030, .010, -.030], c: .17, sat: .98, vd: .35, preto: [.006, .009, .010], halo: 1 },
  segura: { w: .35, s: [.010, .002, -.006], m: [.024, .008, -.018], h: [.040, .018, -.040], c: .04, sat: 1.06, vd: .2, preto: [.014, .010, .006], halo: 1.2 },
  cave: { w: 0, s: [-.018, .016, .010], m: [-.014, .014, -.004], h: [.010, .026, -.022], c: .20, sat: .90, vd: 0, preto: [.003, .010, .008], halo: .7 },
  canil: { w: 0, s: [.014, -.004, .012], m: [.018, -.006, -.002], h: [.034, .010, -.020], c: .24, sat: .98, vd: .5, preto: [.010, .004, .008], halo: 1.1 },
  vale: { w: .8, s: [-.006, .010, .016], m: [-.004, .004, .004], h: [.018, .012, -.016], c: .14, sat: .90, vd: .3, preto: [.010, .013, .014], halo: 1.0 },
  dia: { w: 1, s: [-.006, .008, .008], m: [.012, .004, -.016], h: [.030, .018, -.036], c: .12, sat: 1.04, vd: .22, preto: [.012, .012, .008], halo: .6 },
  alva: { w: .55, s: [.002, -.004, .030], m: [.020, -.006, .004], h: [.052, .012, -.046], c: .13, sat: 1.05, vd: .4, preto: [.010, .006, .016], halo: 1.2 },
  capa: { w: 0, s: [-.016, .002, .026], m: [-.012, .000, .012], h: [.012, .010, .000], c: .12, sat: .86, vd: .3, preto: [.004, .007, .012], halo: .8 },
  fria: { w: 0, s: [-.018, .004, .030], m: [-.014, .004, .014], h: [.004, .010, .010], c: .30, sat: .52, vd: .5, preto: [.004, .008, .014], halo: .4 },
  noir: { w: 0, s: [0, 0, 0], m: [0, 0, 0], h: [.012, .006, -.006], c: .34, sat: 0, sangue: 1, vd: 0, preto: [.008, .008, .010], halo: .5 },
};
function look(c, L, w) {
  let q = base(c, L.w ?? w); if (!L.s) return q; const y = Y(...q), a = (1 - ss(0, .42, y)) * ss(0, .06, y), z = ss(.38, .92, y), m = 4 * y * (1 - y) * .8, hy = Y(...L.h); q = q.map((v, i) => v + L.s[i] * a * 1.5 + L.m[i] * m + (L.h[i] - hy) * z); // contraste em S à volta do cinzento médio
  q = q.map(v => { v = Math.min(1, Math.max(0, v)); const p = .34, t = v < p ? p * (v / p) ** (1 + L.c * .22) : v + L.c * 2.2 * (v - p) * (1 - v) ** 2; return t; });
  const y2 = Y(...q), red = Math.max(0, q[0] - Math.max(q[1], q[2])) / Math.max(q[0], .02), grn = Math.max(0, q[1] - Math.max(q[0], q[2])) / Math.max(q[1], .02); let s = L.sat * (1 - (L.vd || 0) * ss(.03, .35, grn)); if (L.sangue) s = Math.max(s, ss(.45, .75, red) * 1.15); s = mix(s, s * .82, ss(.75, 1, y2)); q = q.map(v => y2 + (v - y2) * s); return q.map((v, i) => L.preto[i] + v * (1 - L.preto[i]));
}
const memo = {};
export function lut(name, day) {
  const k = name + (day ? 1 : 0); if (memo[k]) return memo[k]; const L = LOOK[name] || LOOK.natural, d = new Uint16Array(N * N * N * 4), H = THREE.DataUtils.toHalfFloat, one = H(1); let i = 0; for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++) { const o = look([r / (N - 1), g / (N - 1), b / (N - 1)], L, day ? 1 : 0); for (let j = 0; j < 3; j++) d[i++] = H(Math.min(1, Math.max(0, o[j]))); d[i++] = one; }
  const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; t.halo = L.halo || 0; return memo[k] = t;
}
// escolhe a tabela para o sítio onde se está
export function lookDe(zone, room, opt) { if (opt && opt !== 'cinema') return opt; const id = zone.id; if (zone.def.capa) return 'capa'; if (room?.safe) return 'segura'; if (id === 'cave') return room?.id === 'arena' ? 'canil' : 'cave'; if (zone.def.dawn) return 'alva'; if (zone.def.vale) return 'vale'; if (zone.day) return 'dia'; return id === 'mansao' ? 'mansao' : 'noite'; }
