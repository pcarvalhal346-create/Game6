// Fatos: a mesma malha com outra roupa. O casaco (1) e as calças (2) são repintados na textura de cor, à medida que se carrega.
export const FATOS = {
  quimze: [
    { n: 'Roupa de casa', d: 'O casaco velho e as calças de ganga. Foi o que apanhou à mão quando o rádio tocou.' },
    { n: 'Farda dos bombeiros', d: 'Azul-escura, engomada pela mãe. Estava de folga. Agora já não.', c: { 1: { cor: [.115, .145, .235] }, 2: { cor: [.085, .095, .135] } } },
    { n: 'Casaco do pai', d: 'Cabedal castanho, com um lenço de pano num bolso. O Vilhena usava-o nas voltas aos doentes.', c: { 1: { cor: [.330, .195, .115] }, 2: { cor: [.150, .150, .155] } } },
    { n: 'Fita antiga', d: 'Como ficaria numa bobina dos anos trinta.', sepia: 1 },
    { n: 'Pijama e pantufas', d: 'Casaco de flanela com um botão a menos. O plano para essa noite era canja, chinelos e nada de rádio.', c: { 1: { cor: [.46, .085, .095], pano: 'xadrez' }, 2: { cor: [.70, .76, .84], pano: 'riscas' }, 3: { cor: [.66, .47, .30] } }, pompom: [1.75, 1.45, 1.1] },
  ],
  ines: [
    { n: 'Farda da ambulância', d: 'A sessenta e um, turno da noite. O casaco era para ter sido do irmão.' },
    { n: 'Casaco do irmão', d: 'Dois números acima. Estava no banco do carro dele, com as chaves.', c: { 1: { cor: [.330, .300, .205] }, 2: { cor: [.225, .295, .410] } } },
    { n: 'Farda de Inverno', d: 'Vermelho-escuro, faixas novas. Só saiu do armário depois de tudo acabar.', c: { 1: { cor: [.470, .095, .065], faixas: 1 }, 2: { cor: [.110, .115, .140], faixas: 1 } } },
    { n: 'Fita antiga', d: 'Como ficaria numa bobina dos anos trinta.', sepia: 1 },
    { n: 'Pijama às flores', d: 'Prenda da dona Pulquéria, que nunca pergunta o número a ninguém. Não mete medo a uma mosca.', c: { 1: { cor: [.47, .40, .62], pano: 'flores' }, 2: { cor: [.47, .40, .62], pano: 'flores' }, 3: { cor: [.78, .42, .50] } }, pompom: [1.8, 1.1, 1.25] },
  ],
};
export const FATO = { quimze: 0, ines: 0 }; // o que cada um veste
export function pinta(im, D, F) { // imagem de cor, malha (uv, regiões e triângulos) e fato
  const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const I = x.getImageData(0, 0, w, h), d = I.data;
  if (F.sepia) { for (let i = 0; i < d.length; i += 4) { const l = Math.pow((d[i] * .30 + d[i + 1] * .59 + d[i + 2] * .11) / 255, .94) * 255; d[i] = l * 1.05; d[i + 1] = l * .93; d[i + 2] = l * .74; } x.putImageData(I, 0, 0); return c; }
  const si = D.a.skinIndex.array, sw = D.a.skinWeight.array, osso = v => { let b = 0; for (let j = 1; j < 4; j++) if (sw[v * 4 + j] > sw[v * 4 + b]) b = j; return si[v * 4 + b]; };
  const zona = v => { const t = Math.round(D.rg[v * 2] / 60), o = osso(v); if (t !== 1) return t === 0 && [12, 13, 15, 16, 22, 23].includes(o) ? 3 : 0; return [11, 12, 14, 15].includes(o) || o === 0 && D.p[v * 3 + 1] < D.J.hips.y - .07 ? 2 : 1; };
  const uv = D.a.uv.array, ix = D.ix.array, m = document.createElement('canvas'); m.width = w; m.height = h; const y = m.getContext('2d', { willReadFrequently: true }); // que região cobre cada ponto da textura
  for (const r in F.c) { y.fillStyle = y.strokeStyle = r === '1' ? '#f00' : r === '2' ? '#0f0' : '#00f'; y.lineWidth = 3; y.lineJoin = 'round'; y.beginPath(); for (let i = 0; i < ix.length; i += 3) { if (zona(ix[i]) !== +r) continue; for (let j = 0; j < 3; j++) { const v = ix[i + j] * 2, a = uv[v] / 65535 * w, b = (1 - uv[v + 1] / 65535) * h; j ? y.lineTo(a, b) : y.moveTo(a, b); } y.closePath(); } y.fill(); y.stroke(); }
  const M = y.getImageData(0, 0, w, h).data, S = { 1: [0, 0], 2: [0, 0], 3: [0, 0] }, q = i => M[i] > 128 ? 1 : M[i + 1] > 128 ? 2 : M[i + 2] > 128 ? 3 : 0; const lum = i => (d[i] * .30 + d[i + 1] * .59 + d[i + 2] * .11) / 255, vivo = i => d[i] > d[i + 1] * 1.55 && d[i] > 70; // a camisola vermelha fica
  for (let i = 0; i < d.length; i += 16) { const r = q(i); if (r && !vivo(i)) { S[r][0] += lum(i); S[r][1]++; } } const A = [0, 0, 0, 0]; for (const r of [1, 2, 3]) A[r] = S[r][1] ? S[r][0] / S[r][1] : .2;
  const T = Object.values(F.c).some(f => f.pano) && tecido(D, osso, w, h);
  for (let i = 0; i < d.length; i += 4) { const r = q(i), f = r && F.c[r]; if (!f || vivo(i)) continue; const l = lum(i); if (f.pano) { const c = PANO[f.pano](T[i / 2], T[i / 2 + 1], f.cor), k = Math.max(.42, Math.min(1.22, Math.pow(l / A[r], .55))); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, c[j] * k * 255); continue; } if (f.faixas && (l > A[r] * 1.9 && l > .34)) continue; const k = Math.min(1.75, Math.pow(l / A[r], .85)); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, f.cor[j] * k * 255); }
  x.putImageData(I, 0, 0); return c;
}
// tecidos com desenho: (a, b) são metros ao longo e à volta do tronco, da manga ou da perna
const mist = (a, b, k) => a.map((v, j) => v + (b[j] - v) * k), per = (v, p) => ((v % p) + p) % p, fio = (v, p, o, g) => per(v - o, p) < g ? 1 : 0;
const PANO = {
  xadrez(a, b, c) { const P = .088, x = fio(a, P, 0, .034), y = fio(b, P, 0, .034); let k = mist(c, [.07, .10, .22], (x + y) * .42); k = mist(k, [.90, .80, .58], Math.max(fio(a, P, .058, .005), fio(b, P, .058, .005)) * .75); return k; },
  riscas(a, b, c) { return mist(c, [.22, .33, .55], fio(b, .026, 0, .009) * .85); },
  flores(a, b, c) { const P = .062, l = Math.floor(a / P), o = (l & 1) * .5, m = Math.floor(b / P + o), h = Math.abs(Math.sin(l * 12.9898 + m * 78.233) * 43758.5453) % 1, x = (per(b / P + o, 1) - .5) + (h - .5) * .3, y = per(a / P, 1) - .5 + (h * 7 % 1 - .5) * .3, r = Math.hypot(x, y), t = Math.atan2(y, x) + h * 6; if (r < .07) return [.93, .74, .25]; if (r < .20 + .08 * Math.cos(t * 5)) return h < .5 ? [.95, .90, .86] : [.90, .50, .58]; if (r > .30 && r < .42 && Math.cos(t * 3) > .93) return [.30, .46, .28]; return c; },
};
function tecido(D, osso, w, h) { // põe em cada ponto da textura as coordenadas do pano
  const O = new Float32Array(w * h * 2), J = D.J, p = D.p, uv = D.a.uv.array, ix = D.ix.array, PI = Math.PI;
  const L = { t: [[0, 0, J.chest.z + .02], [0, 1, 0], .16], l: [J.lsho, J.lwri, .062], r: [J.rsho, J.rwri, .062], x: [J.lhip, J.lank, .085], y: [J.rhip, J.rank, .085] }; for (const k of 'lrxy') { const [a, b, r] = L[k], v = [b.x - a.x, b.y - a.y, b.z - a.z], n = Math.hypot(...v); L[k] = [[a.x, a.y, a.z], v.map(q => q / n), r]; }
  for (const k in L) { const n = L[k][1], u = Math.abs(n[2]) < .9 ? [0, 0, 1] : [1, 0, 0], e = u[0] * n[0] + u[1] * n[1] + u[2] * n[2], f = u.map((q, j) => q - n[j] * e), m = Math.hypot(...f); const A = f.map(q => q / m); L[k].push(A, [n[1] * A[2] - n[2] * A[1], n[2] * A[0] - n[0] * A[2], n[0] * A[1] - n[1] * A[0]]); }
  const que = o => [5, 6, 7, 20].includes(o) ? 'l' : [8, 9, 10, 21].includes(o) ? 'r' : [11, 12, 13].includes(o) ? 'x' : [14, 15, 16].includes(o) ? 'y' : 't';
  const C = (v, [o, n, r, A, B]) => { const q = [p[v * 3] - o[0], p[v * 3 + 1] - o[1], p[v * 3 + 2] - o[2]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return [d(q, n), Math.atan2(d(q, B), d(q, A)), r]; };
  for (let i = 0; i < ix.length; i += 3) {
    if (Math.round(D.rg[ix[i] * 2] / 60) !== 1) continue; const l = L[que(osso(ix[i]))], V = [0, 1, 2].map(j => { const v = ix[i + j], c = C(v, l); return [uv[v * 2] / 65535 * w, (1 - uv[v * 2 + 1] / 65535) * h, c[0], c[1]]; }); for (const j of [1, 2]) { while (V[j][3] - V[0][3] > PI) V[j][3] -= 2 * PI; while (V[j][3] - V[0][3] < -PI) V[j][3] += 2 * PI; }
    const [a, b, c] = V, S = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (!S) continue; const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])) - 2), x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0])) + 2), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])) - 2), y1 = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1])) + 2), g = 2.2 / Math.sqrt(Math.abs(S)) + .02;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + .5, Y = y + .5, k1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / S, k2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / S; if (k1 < -g || k2 < -g || k1 + k2 > 1 + g) continue; const e = (y * w + x) * 2, dentro = k1 >= 0 && k2 >= 0 && k1 + k2 <= 1; if (!dentro && O[e + 1]) continue; O[e] = a[2] + (b[2] - a[2]) * k1 + (c[2] - a[2]) * k2; O[e + 1] = (a[3] + (b[3] - a[3]) * k1 + (c[3] - a[3]) * k2) * l[2] || 1e-6; }
  }
  return O;
}
