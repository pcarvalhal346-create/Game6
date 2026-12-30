// Fatos: a mesma malha com outra roupa. O casaco (1) e as calças (2) são repintados na textura de cor, à medida que se carrega.
export const FATOS = {
  quimze: [
    { n: 'Roupa de casa', d: 'O casaco velho e as calças de ganga. Foi o que apanhou à mão quando o rádio tocou.' },
    { n: 'Farda dos bombeiros', d: 'Azul-escura, engomada pela mãe. Estava de folga. Agora já não.', c: { 1: { cor: [.115, .145, .235] }, 2: { cor: [.085, .095, .135] } } },
    { n: 'Casaco do pai', d: 'Cabedal castanho, com um lenço de pano num bolso. O Vilhena usava-o nas voltas aos doentes.', c: { 1: { cor: [.330, .195, .115] }, 2: { cor: [.150, .150, .155] } } },
    { n: 'Fita antiga', d: 'Como ficaria numa bobina dos anos trinta.', sepia: 1 },
  ],
  ines: [
    { n: 'Farda da ambulância', d: 'A sessenta e um, turno da noite. O casaco era para ter sido do irmão.' },
    { n: 'Casaco do irmão', d: 'Dois números acima. Estava no banco do carro dele, com as chaves.', c: { 1: { cor: [.330, .300, .205] }, 2: { cor: [.225, .295, .410] } } },
    { n: 'Farda de Inverno', d: 'Vermelho-escuro, faixas novas. Só saiu do armário depois de tudo acabar.', c: { 1: { cor: [.470, .095, .065], faixas: 1 }, 2: { cor: [.110, .115, .140], faixas: 1 } } },
    { n: 'Fita antiga', d: 'Como ficaria numa bobina dos anos trinta.', sepia: 1 },
  ],
};
export const FATO = { quimze: 0, ines: 0 }; // o que cada um veste
export function pinta(im, D, F) { // imagem de cor, malha (uv, regiões e triângulos) e fato
  const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const I = x.getImageData(0, 0, w, h), d = I.data;
  if (F.sepia) { for (let i = 0; i < d.length; i += 4) { const l = Math.pow((d[i] * .30 + d[i + 1] * .59 + d[i + 2] * .11) / 255, .94) * 255; d[i] = l * 1.05; d[i + 1] = l * .93; d[i + 2] = l * .74; } x.putImageData(I, 0, 0); return c; }
  const si = D.a.skinIndex.array, sw = D.a.skinWeight.array, zona = v => { if (Math.round(D.rg[v * 2] / 60) !== 1) return 0; let b = 0; for (let j = 1; j < 4; j++) if (sw[v * 4 + j] > sw[v * 4 + b]) b = j; const o = si[v * 4 + b]; return [11, 12, 14, 15].includes(o) || o === 0 && D.p[v * 3 + 1] < D.J.hips.y - .07 ? 2 : 1; };
  const uv = D.a.uv.array, ix = D.ix.array, m = document.createElement('canvas'); m.width = w; m.height = h; const y = m.getContext('2d', { willReadFrequently: true }); // que região cobre cada ponto da textura
  for (const r in F.c) { y.fillStyle = y.strokeStyle = r === '1' ? '#f00' : '#0f0'; y.lineWidth = 3; y.lineJoin = 'round'; y.beginPath(); for (let i = 0; i < ix.length; i += 3) { if (zona(ix[i]) !== +r) continue; for (let j = 0; j < 3; j++) { const v = ix[i + j] * 2, a = uv[v] / 65535 * w, b = (1 - uv[v + 1] / 65535) * h; j ? y.lineTo(a, b) : y.moveTo(a, b); } y.closePath(); } y.fill(); y.stroke(); }
  const M = y.getImageData(0, 0, w, h).data, S = { 1: [0, 0], 2: [0, 0] }, q = i => M[i] > 128 ? 1 : M[i + 1] > 128 ? 2 : 0; const lum = i => (d[i] * .30 + d[i + 1] * .59 + d[i + 2] * .11) / 255, vivo = i => d[i] > d[i + 1] * 1.55 && d[i] > 70; // a camisola vermelha fica
  for (let i = 0; i < d.length; i += 16) { const r = q(i); if (r && !vivo(i)) { S[r][0] += lum(i); S[r][1]++; } } const A = [0, 0, 0]; for (const r of [1, 2]) A[r] = S[r][1] ? S[r][0] / S[r][1] : .2;
  for (let i = 0; i < d.length; i += 4) { const r = q(i), f = r && F.c[r]; if (!f || vivo(i)) continue; const l = lum(i); if (f.faixas && (l > A[r] * 1.9 && l > .34)) continue; const k = Math.min(1.75, Math.pow(l / A[r], .85)); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, f.cor[j] * k * 255); }
  x.putImageData(I, 0, 0); return c;
}
