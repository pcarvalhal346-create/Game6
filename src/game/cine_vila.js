// Cutscenes da vila de Valdrava: a chegada, a missa, o sino e a rádio.
import { AU } from './audio.js';
import { head, at, title } from './planos.js';
import { lerp, smooth } from '../util.js';

const QZ = 'QuimZé:', IN = 'Inês:'; const PI = Math.PI, frio = [1.15, 1.25, 1.4], quente = [2.3, 1.45, .75];
const roda = (a, z) => { a.root.rotation.y = z; };
export const CENAS_VILA = {
  // ---------------------------------------------------------------- a rua, às sete da manhã
  v_chegada(c) {
    const g = c.g, F = g.S.flags, s = F.ines_salva; const q = c.act('quimze', 1.2, 33.2, PI), i = s ? c.act('ines', 2.0, 34.9, PI + .2) : null, v = c.act('zumbi', -4.02, 26.5, -PI / 2, { skin: 3 }), w = c.act('zumbi', 4.0, 19.6, PI / 2, { skin: 2 }), e1 = c.act('zumbi', -1.6, -6, .3, { skin: 0 }), e2 = c.act('zumbi', 2.2, -8, PI, { skin: 2 }); if (g.story.ines) g.story.ines.root.visible = false;
    return { hide: ['v_r1', 'v_r2', 'v_l3', 'v_l4'], shots: [
      { t: 6.4, a: [-1.2, 4.6, 37.2], b: [-.6, 2.7, 34.8], la: [0, 2.6, 8], lb: [0, 2.2, 6], f: [44, 36], dof: .15, on() { title(c, 'Valdrava', 'Quarta, 18 de Novembro de 1998, 06:58'); AU.play('crow', { v: .3, d: 1.4 }); c.walk(q, .9, 30.6, .8); }, sub: [['Há luz em todas as casas.', 2.6, QZ], ['Voltaram.', 1.8, QZ]] },
      { t: 5.6, a: [-1.9, 1.5, 28.6], b: [-2.5, 1.5, 27.9], la: () => head(v, .0), f: [36, 28], dof: .9, on() { c.key(0, [-3.2, 2.5, 25.4], quente, 5); c.key(1, [-2.4, 2.2, 28.4], frio, 5); AU.play('knock', { v: .7, d: .8, p: { x: -4.4, y: 1.3, z: 26.4 } }); AU.play('knock', { v: .7, d: 3.0, p: { x: -4.4, y: 1.3, z: 26.4 } }); }, up(k, t) { const b = Math.max(0, Math.sin(t * 3.0)) * (t % 2.2 < 1 ? 1 : 0); v.look = [0, .1 + b * .25]; }, sub: [['A dona Graça do correio.', 2.2, QZ], ['Está à espera que lhe abram a porta de casa.', 2.8, QZ]] },
      { t: 5.0, a: () => at(q, 1.5, 1.6, .55), b: () => at(q, 1.2, 1.62, .4), la: () => head(q, .05), f: 31, dof: 1, on() { q.go = null; q.root.position.set(1.2, 0, 31.4); roda(q, PI); q.play('idle'); c.key(0, [-.4, 2.3, 29.8], [1.9, 1.7, 1.5], 6); c.key(1, [2.6, 2.4, 32.6], [1.2, .9, .6], 5); }, sub: [['A rádio é atrás do café. Ouve-se em todas as cozinhas do vale.', 3.2, QZ], ...(s ? [] : [['Duzentos e doze nomes. E o dela.', 1.8, QZ]])] },
      ...(i ? [{ t: 7.0, a: () => at(i, 1.35, 1.5, -.5), b: () => at(i, 1.1, 1.52, -.35), la: () => head(i, .02), f: 31, dof: 1, on() { roda(i, PI + .35); c.key(0, [.6, 2.2, 33.4], [1.9, 1.7, 1.5], 6); c.key(1, [3.4, 2.4, 36], [1.2, .9, .6], 5); i.look = [.15, .05]; }, sub: [['Ainda não consigo correr. Fico aqui, com o rádio ligado.', 2.8, IN], ['A lista vai contigo. Lê-os devagar, QuimZé.', 2.4, IN], ['São pessoas.', 1.4, IN]] }] : []),
      { t: 5.8, a: [-.8, 1.5, 11.4], b: [-.5, 1.7, 9.4], la: [0, 3.4, -10], lb: [.6, 4.6, -12], f: [42, 34], dof: .2, on() { AU.play('static', { v: .3 }); w.look = [.2, 0]; c.walk(e1, -4, -3, .5); }, sub: ['Às nove vêm deitar fogo a isto. Temos duas horas.', 3.6, QZ] },
    ], end() { if (g.story.ines) g.story.ines.root.visible = true; } };
  },
  // ---------------------------------------------------------------- a missa das oito
  v_igreja(c) {
    const g = c.g, q = c.act('quimze', 0, -13.0, PI); const v = g.enemies.filter(e => e.id.startsWith('v_i'));
    return { ex: 1.05, shots: [
      { t: 5.6, a: [-1.0, 3.9, -28.4], b: [-.5, 2.9, -27.6], la: [0, 1.3, -18], lb: [0, 1.4, -17], f: [44, 38], dof: .2, on() { AU.play('door_wood', { k: 2, v: .8, p: { x: 0, y: 1, z: -12.2 } }); c.key(0, [0, 3.2, -24.8], quente, 9); c.walk(q, 0, -14.4, .7); }, sub: ['Velas acesas. Ninguém sentado.', 3.2, QZ] },
      { t: 4.8, a: [.6, 1.62, -26.7], b: [.35, 1.58, -26.4], la: () => { const e = v[0]; return e ? [e.x, 1.52, e.z] : [0, 1.5, -23]; }, f: [32, 26], dof: 1, on() { c.key(0, [-.4, 1.4, -26], [2.6, 1.5, .7], 5); c.key(1, [-3, 2.4, -22.4], frio, 5); AU.play('moan', { k: 6, v: .35 }); }, sub: ['Estão à espera que alguém cante.', 3, QZ] },
      { t: 4.4, a: () => at(q, 1.4, 1.55, .5), b: () => at(q, 1.15, 1.56, .4), la: () => head(q, .04), f: 31, dof: 1, on() { q.go = null; q.play('idle'); q.root.position.set(0, 0, -14.4); roda(q, PI); q.look = [-.1, .1]; c.key(0, [.9, 1.9, -15.8], [2.2, 1.4, .75], 5); c.key(1, [-1.2, 2.4, -13.2], frio, 5); }, up(k) { q.look = [lerp(-.35, .35, smooth(.2, .8, k)), .08]; }, sub: [['Então é passar por eles sem lhes dar nota nenhuma.', 3.4, QZ]] },
    ] };
  },
  // ---------------------------------------------------------------- o relógio dá as sete
  v_sino(c) {
    const g = c.g, q = c.act('quimze', 6.6, -14.4, PI / 2), v = [[-1.6, -23.4, 0], [1.7, -21.8, 2], [-.2, -20.2, 3]].map(([x, z, s]) => c.act('zumbi', x, z, PI, { skin: s })), m = c.act('mutante', .4, 23, PI); const ouve = v.map(a => a.root.rotation.y);
    return { hide: g.enemies.filter(e => e.id.startsWith('v_i') || /^v_[lr]/.test(e.id)).map(e => e.id), shots: [
      { t: 4.4, a: [5.15, 1.6, -12.95], b: [5.3, 1.6, -13.1], la: [7.3, 1.35, -14.7], f: [46, 40], dof: .5, on() { q.root.position.set(6.75, 0, -14.75); roda(q, 1.35); c.key(0, [7.2, 1.9, -13.6], [2.4, 1.7, .9], 5); c.key(1, [5.0, 2.4, -15.8], frio, 4); AU.play('charge', { v: .6 }); }, sub: [['Emissor ligado. Dezasseis certos.', 2.2, QZ], ['Agora só tem de aquecer.', 1.8, QZ]] },
      { t: 5.0, a: [6.0, 3.4, 1.0], b: [6.5, 5.2, -1.6], la: [6.6, 8.4, -12.4], lb: [6.62, 10.7, -13], f: [34, 24], dof: .1, up(k, t, dt) { g.story.vila?.badala(dt, t > 1.2); }, ev: [[1.2, () => { AU.play('lever', { v: .9, r: .6 }); }], [2.0, () => { AU.play('bell', { v: 1.1, jit: 0 }); g.pl.shake = .5; }]], sub: ['O relógio. Estava parado porque não tinha corrente.', 3.4, QZ] },
      { t: 4.6, a: [.5, 1.5, -26.2], b: [.4, 1.55, -25.4], la: [0, 1.45, -21], f: [38, 30], dof: .6, on() { c.key(0, [0, 2.8, -24.6], quente, 8); AU.play('bell', { v: .9, d: .3, jit: 0 }); }, up(k, t) { v.forEach((a, i) => { const s = smooth(.16 + i * .10, .34 + i * .10, k); roda(a, ouve[i] - s * 2.9 * (i % 2 ? -1 : 1)); a.look = [0, -.2 * s]; }); }, ev: [[2.6, () => AU.play('alert', { k: 3, v: .7 })]] },
      { t: 6.0, a: [-1.4, 1.1, 8.4], b: [-1.0, 1.2, 9.4], la: [.4, 1.7, 20], f: [34, 26], dof: .4, on() { m.alert = 0; m.root.position.set(.4, 0, 22.4); c.walk(m, .2, 14.0, 1.25); c.key(1, [2.4, 3.2, 16], [1.6, 1.6, 1.7], 9); AU.play('bell', { v: .7, d: .4, jit: 0 }); for (let i = 0; i < 5; i++) AU.play('stepbig', { k: 2, v: .5 + i * .08, d: .6 + i * .9 }); }, sub: [['E lá vem ele também.', 2.4, QZ], ['Veio atrás de mim. Ou veio para casa.', 2.8, QZ]] },
    ] };
  },
  // ---------------------------------------------------------------- onze minutos
  v_radio(c) {
    const g = c.g, F = g.S.flags, s = F.ines_salva; const q = c.act('quimze', 24.2, -2.45, PI), i = s ? c.act('ines', 25.45, -2.0, PI + .35) : null; const L = [[6.2, 1.8, .9, 0], [8.4, -2.0, 1.3, 2], [4.4, 4.6, 2.2, 3], [9.2, 4.2, 1.6, 0], [2.8, -3.4, 1.0, 2]].map(([x, z, r, k]) => c.act('zumbi', x, z, r, { skin: k })), m = c.act('mutante', 15.6, .1, PI / 2), v = c.act('zumbi', -4.0, 26.5, -PI / 2, { skin: 3 }); const on = () => { c.key(0, [23.0, 2.1, -4.1], [.42, .31, .20], 5); c.key(1, [25.6, 2.2, -4.2], [.9, .10, .05], 4); };
    const deita = (a, k, t0) => { if (k > t0 && a.anim !== 'kneel') { a.go = null; a.speed = 0; a.play('kneel'); } };
    return { ex: .92, hide: g.enemies.map(e => e.id), shots: [
      { t: 7.6, a: [22.9, 1.45, -4.1], b: [23.1, 1.45, -3.9], la: () => head(q, -.02), f: [34, 28], dof: 1, on() { AU.music('fim'); on(); q.look = [0, .18]; }, sub: [['Bom dia, Valdrava. Fala o Joaquim José Salgueiro, da Rua da Fonte.', 3.8, QZ], ...(s ? [['Vou ler uma lista. Não desliguem.', 2.4, QZ]] : [['A lista é da minha irmã. Não desliguem.', 2.6, QZ]])] },
      ...(i ? [{ t: 6.0, a: () => at(i, 1.15, 1.5, .6), b: () => at(i, 1.0, 1.5, .5), la: () => head(i, .02), f: 30, dof: 1, on() { on(); c.key(0, [24.2, 2.1, -4.1], [.22, .16, .11], 5); i.look = [.2, .15]; }, sub: [['Pus o tom por baixo da tua voz. Sol grave, do avesso.', 3, IN], ['Não acorda ninguém. Deixa-os descansar.', 2.6, IN]] }] : [{ t: 5.0, a: [22.6, 1.3, -3.6], b: [22.9, 1.35, -3.6], la: [24.2, 1.0, -3.2], f: 34, dof: .8, on() { on(); }, sub: [['Por baixo da voz vai a nota dela. Sol grave, do avesso.', 3.8, QZ]] }]),
      { t: 6.4, a: [11.2, 4.6, -1.4], b: [10.2, 3.6, -.6], la: [7, 1.4, 1.2], lb: [6.6, 1.2, 1.4], f: [44, 38], dof: .2, on() { c.key(1, [9, 4.2, 1], [1.4, 1.5, 1.6], 10); AU.play('static', { v: .35 }); L.forEach((a, j) => c.walk(a, 11 + j * .2, -1 + j * .5, .75)); }, up(k) { L.forEach((a, j) => { if (k > .42 + j * .07 && a.go) { a.go = null; a.speed = 0; a.play('idle'); } a.look = [0, k > .5 ? -.3 : 0]; }); }, sub: [['Osvaldo Pires. Graça Pires.', 2.6, QZ], ['Anselmo Duarte. Mário Fontes. Lurdes Fontes.', 3.2, s ? IN : QZ]] },
      { t: 5.6, a: [-1.8, 1.4, 28.2], b: [-2.2, 1.2, 27.8], la: [-4.0, 1.25, 26.5], lb: [-4.0, .85, 26.5], f: [36, 30], dof: .7, on() { c.key(0, [-3.2, 2.5, 25.4], quente, 5); }, up(k) { deita(v, k, .35); }, sub: [['Alberto Reis. Conceição Reis.', 2.6, QZ], ['Joaquina Sá.', 1.8, s ? IN : QZ]] },
      { t: 8.4, a: [19.6, 1.5, -.6], b: [18.4, 1.35, -.4], la: [15.6, 1.9, .1], lb: [15.6, 1.35, .1], f: [40, 30], dof: .6, on() { c.key(0, [17.8, 2.6, 1.7], [.75, .52, .30], 7); c.key(1, [14, 2.7, -1.6], [.5, .56, .66], 6); AU.play('growl', { quem: 'mutante', k: 3, v: .5 }); m.alert = 0; }, up(k) { deita(m, k, .58); m.look = [0, lerp(.1, .4, smooth(.3, .6, k))]; }, sub: [['Duzentos e doze.', 2.0, QZ], ['Henrique Vilhena.', 2.6, s ? IN : QZ], ['Pode deitar-se, pai.', 2.8, QZ]] },
      { t: 5.6, a: () => at(q, 1.05, 1.52, .5), b: () => at(q, .9, 1.52, .42), la: () => head(q, .0), f: 29, dof: 1, on() { on(); q.look = [0, .3]; }, up(k) { q.look = [0, lerp(.35, -.05, smooth(.45, .75, k))]; }, sub: s ? [['E Rosa Salgueiro, que ninguém pôs na lista.', 3.2, QZ], ['Somos os filhos dela.', 2, IN]] : [['E Rosa Salgueiro, que ninguém pôs na lista.', 2.9, QZ], ['E Inês Salgueiro. Foi por mim.', 2.6, QZ]] },
      { t: 9.0, a: [2, 7.5, 16], b: [-1, 13.5, 27], la: [3, 3.5, -6], lb: [0, 5, -14], f: [38, 42], dof: .08, on() { L.forEach((a, j) => { a.go = null; a.root.position.set(-6 + j * 3.1, 0, 2 + (j % 3) * 2.6); a.play('kneel'); }); AU.play('bell', { v: .4, d: 3.0, jit: 0 }); }, sub: ['Foi a Rádio Valdrava. São sete e meia. Bom dia.', 4.2, s ? IN : QZ] },
    ] };
  },
};
