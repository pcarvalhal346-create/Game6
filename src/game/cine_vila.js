// Cutscenes da vila de noite: a chegada, a voz nos altifalantes, o Snape Dog na escola, o padre, o sino e a ponte.
import { AU } from './audio.js';
import { head, at, title } from './planos.js';
import { lerp, smooth } from '../util.js';

const QZ = 'QuimZé:', LA = 'Dra. Perpétua (altifalante):', LT = 'Dra. Perpétua (telefone):', PA = 'Padre Hilário:'; const PI = Math.PI, frio = [.9, 1.15, 1.5], quente = [2.3, 1.45, .75];
const roda = (a, z) => { a.root.rotation.y = z; };
export const CENAS_VILA = {
  // ---------------------------------------------------------------- a rua, à uma da manhã
  v_chegada(c) {
    const g = c.g; const q = c.act('quimze', 1.2, 33.2, PI), v = c.act('zumbi', -4.02, 26.5, -PI / 2, { skin: 3 }), w = c.act('zumbi', 4.0, 19.6, PI / 2, { skin: 2 }), e1 = c.act('zumbi', -1.6, -6, .3, { skin: 0 });
    return { hide: ['v_r1', 'v_r2', 'v_l3', 'v_l4'], shots: [
      { t: 6.4, a: [-1.2, 4.6, 37.2], b: [-.6, 2.7, 34.8], la: [0, 2.6, 8], lb: [0, 2.2, 6], f: [44, 36], dof: .15, on() { title(c, 'Rua da Fonte', 'Domingo, 15 de Novembro de 1998, 00:58'); g.lightning(); c.walk(q, .9, 30.6, .8); }, sub: [['Há luz em todas as casas.', 2.6, QZ], ['Voltaram.', 1.8, QZ]] },
      { t: 5.6, a: [-1.9, 1.5, 28.6], b: [-2.5, 1.5, 27.9], la: () => head(v, .0), f: [36, 28], dof: .9, on() { c.key(0, [-2.6, 2.3, 26.4], quente, 7); c.key(1, [-2.2, 2.4, 28.6], frio, 8); AU.play('knock', { v: .7, d: .8, p: { x: -4.4, y: 1.3, z: 26.4 } }); AU.play('knock', { v: .7, d: 3.0, p: { x: -4.4, y: 1.3, z: 26.4 } }); }, up(k, t) { const b = Math.max(0, Math.sin(t * 3.0)) * (t % 2.2 < 1 ? 1 : 0); v.look = [0, .1 + b * .25]; }, sub: [['A dona Pulquéria do correio.', 2.2, QZ], ['Está à espera que lhe abram a porta de casa.', 2.8, QZ]] },
      { t: 5.8, a: [-.8, 1.5, 11.4], b: [-.5, 1.7, 9.4], la: [0, 3.4, -10], lb: [.6, 4.6, -12], f: [42, 34], dof: .2, on() { AU.play('static', { v: .3 }); w.look = [.2, 0]; c.walk(e1, -4, -3, .5); }, sub: ['Para a quinta, só pelo largo. E do largo vem uma voz.', 3.8, QZ] },
    ] };
  },
  // ---------------------------------------------------------------- a mulher nos altifalantes
  v_leal(c) {
    const g = c.g, q = c.act('quimze', .3, 8.8, PI); const G = [[-2.2, 3.6, 2.6, 0], [1.8, 2.4, -2.2, 2], [-4.6, -1.8, 1.2, 3], [3.4, -2.6, -.6, 0], [-1.0, -4.2, .4, 2], [5.2, 3.2, -1.6, 3]].map(([x, z, r, s]) => c.act('zumbi', x, z, r, { skin: s })); const casa = G.map(a => a.root.rotation.y);
    const cara = (o = {}) => ({ a: () => at(q, 1.3, 1.58, .5), b: () => at(q, 1.08, 1.6, .38), la: () => head(q, .04), f: 30, dof: 1, on() { q.go = null; q.play('idle'); c.key(0, [-.9, 2.2, 7.2], quente, 5); c.key(1, [1.9, 2.4, 10.4], frio, 5); }, ...o }); const alto = (o = {}) => ({ a: [6.4, 3.3, -8.2], b: [5.9, 3.6, -9.0], la: [4.75, 5.0, -11.6], f: [34, 28], dof: .6, on() { c.key(0, [6.2, 6.2, -9.8], [1.5, 1.6, 1.9], 8); AU.play('static', { v: .3 }); }, ...o });
    return { ex: 1.12, hide: g.enemies.filter(e => /^v_l/.test(e.id)).map(e => e.id), shots: [
      { t: 5.2, a: [1.5, 1.75, 12.4], b: [1.1, 1.65, 11.4], la: [0, 1.4, 0], f: [44, 38], dof: .3, on() { c.walk(q, .3, 7.6, .7); c.key(1, [0, 4.4, 1.5], frio, 12); AU.play('moan', { k: 6, v: .4 }); }, sub: [['Está aqui a vila toda.', 2.4, QZ]] },
      alto({ t: 5.6, on() { c.key(0, [6.2, 6.2, -9.8], [1.5, 1.6, 1.9], 8); AU.play('static', { v: 1 }); AU.play('charge', { v: .3, r: 1.6, d: .1 }); }, sub: [['Joaquim Salgueiro.', 1.8, LA], ['Se me estás a ouvir, não te mexas.', 2.8, LA]] }),
      cara({ t: 3.8, up(k) { q.look = [lerp(0, -.25, smooth(.1, .5, k)), -.12]; } }),
      { t: 6.0, a: [2.6, 1.5, 6.2], b: [2.0, 1.5, 5.4], la: [-1.2, 1.5, -1.0], f: [40, 34], dof: .6, on() { c.key(1, [0, 4.4, 1.5], frio, 12); AU.play('alert', { k: 3, v: .5, d: .5 }); }, up(k) { G.forEach((a, i) => { const s = smooth(.06 + i * .05, .24 + i * .05, k), z = Math.atan2(4.7 - a.root.position.x, -12 - a.root.position.z); let d = z - casa[i]; d = Math.atan2(Math.sin(d), Math.cos(d)); roda(a, casa[i] + d * s); a.look = [0, -.35 * s]; }); }, sub: [['Eles não te vêem. Atacam o que lhes faz doer os ouvidos.', 3.8, LA], ['Agora, sim.', 1.2, LA]] },
      { t: 5.2, a: [-1.6, 3.9, 5.6], b: [-2.6, 3.2, 5.0], la: [-6.6, 1.2, .4], lb: [-9.6, 1.2, .1], f: [46, 40], dof: .2, on() { AU.play('charge', { v: .9, r: .7, jit: 0 }); AU.play('charge', { v: .7, r: .7, d: 2.4, jit: 0 }); c.key(1, [-7, 4.4, 1.5], frio, 12); G.forEach((a, i) => { a.look = [0, 0]; a.root.position.set(-3.4 - (i % 3) * 1.6, 0, -1.6 + i * .7); c.walk(a, -13.5, (i % 3 - 1) * .5, .95 + (i % 2) * .15); }); }, sub: [['Foram todos atrás do outro altifalante.', 3, QZ]] },
      cara({ t: 4.6, sub: [['Quem é a senhora? E como é que sabe o meu nome?', 3.6, QZ]], up() { q.look = [.1, -.18]; } }),
      alto({ t: 7.0, a: [3.6, 3.5, -8.0], b: [3.9, 3.8, -8.8], sub: [['Perpétua Leal. Dirijo o instituto da quinta.', 3, LA], ['Ou preferes que te trate pelo apelido do teu pai?', 3.2, LA]] }),
      cara({ t: 9.4, a: () => at(q, 1.2, 1.56, -.5), b: () => at(q, .98, 1.58, -.36), sub: [['O que é que fizeram a esta gente?', 2.2, QZ], ['Um tratamento experimental. Falhou.', 2.6, LA], ['E a minha irmã?', 1.4, QZ], ['Está viva. E está assistida.', 2.2, LA]], up(k) { q.look = [-.1, lerp(-.18, .02, smooth(.3, .5, k))]; } }),
      { t: 7.2, a: [2.2, 1.7, 5.2], b: [2.6, 2.4, 3.2], la: [5.6, 5.2, -12], lb: [6.6, 9.4, -13], f: [44, 34], dof: .1, on() { g.lightning(); AU.play('static', { v: .3 }); }, sub: [['Liga-me o emissor da torre, Joaquim.', 2.4, LA], ['Com a vila inteira a ouvir-me, levo-os para longe do teu caminho.', 3.8, LA]] },
    ], end() { g.pl.place(.3, 7.8, 0); } };
  },
  // ---------------------------------------------------------------- o Snape Dog, na escola
  v_ronda(c) {
    const g = c.g, q = c.act('quimze', -29.0, 3.5, PI + .25), m = c.act('mutante', -30.75, -2.2, -PI / 2); m.alert = 0; m.look = [0, .3];
    return { ex: 1.02, shots: [
      { t: 5.0, a: [-28.75, 1.75, 4.7], b: [-28.9, 1.7, 4.3], la: [-30.4, 1.3, -1.8], f: [46, 40], dof: .4, on() { c.key(0, [-29.4, 2.4, -2.8], frio, 6); AU.play('growl', { quem: 'mutante', k: 3, v: .4 }); }, sub: [['Está ali alguém.', 1.8, QZ]] },
      { t: 6.0, a: [-31.35, 1.35, -.6], b: [-31.4, 1.45, -.85], la: () => head(m, -.12), f: [36, 30], dof: 1, on() { c.key(0, [-30.2, 1.9, -.7], quente, 4); c.key(1, [-29.0, 2.6, -3.6], frio, 6); m.play('kneel'); AU.play('growl', { quem: 'mutante', k: 3, v: .45, d: 1 }); }, up(k, t) { m.look = [Math.sin(t * .7) * .18, .35]; }, sub: [['Anda à procura de um casaco.', 2.6, QZ], ['Um a um. Com cuidado, como quem não quer acordar ninguém.', 3.2, QZ]] },
      { t: 3.6, a: [-29.6, 1.25, .5], b: [-29.7, 1.3, .3], la: () => head(m, .02), f: [30, 24], dof: 1, hand: .6, on() { c.key(0, [-30.0, 2.0, -.4], [1.8, 1.7, 1.6], 5); AU.play('creak', { v: .5 }); }, up(k) { m.look = [lerp(0, 1.25, smooth(.25, .45, k)), lerp(.3, .02, smooth(.25, .45, k))]; }, ev: [[1.6, () => { title(c, 'Snape Dog'); AU.play('growl', { quem: 'mutante', k: 3, v: .9 }); }]] },
      { t: 6.4, a: [-29.75, 1.6, 3.5], b: [-29.6, 1.6, 3.15], la: () => { const h = head(q, .02); return [h[0] - .3, h[1], h[2]]; }, f: [38, 34], dof: .7, hand: .5, on() { roda(q, -PI / 2 + .25); q.root.position.set(-28.72, 0, 1.6); m.play('idle'); m.look = [0, .05]; m.root.position.set(-30.4, 0, -2.4); c.walk(m, -29.75, .95, 1.0); q.look = [0, .08]; c.key(0, [-29.9, 2.0, 2.5], [1.6, 1.4, 1.1], 5); c.key(1, [-28.8, 2.6, -.4], frio, 5); for (let i = 0; i < 4; i++) AU.play('stepbig', { k: 2, v: .5 + i * .1, d: .3 + i * .95 }); }, up(k) { const s = smooth(.55, .66, k); m.look = [lerp(0, 1.0, s), .12]; q.look = [lerp(0, -.12, s), .08]; }, ev: [[4.2, () => AU.play('growl', { quem: 'mutante', k: 3, v: .7 })]] },
      { t: 5.2, a: () => at(q, 1.35, 1.56, .5), b: () => at(q, 1.15, 1.57, .4), la: () => head(q, .03), f: 30, dof: 1, on() { m.root.position.set(-27, 0, 3.2); m.go = null; roda(q, -PI / 2 + .1); AU.play('door_wood', { k: 2, v: .9, p: { x: -28.2, y: 1, z: 3.2 } }); AU.play('gasp', { v: .6, d: .8 }); c.key(0, [-30.2, 2.2, 1.0], quente, 5); }, sub: [['Parou à minha frente. Ouviu-me respirar.', 2.6, QZ], ['E foi-se embora.', 1.8, QZ]] },
    ], end() { g.pl.place(-29.2, 2.6, .3); } };
  },
  // ---------------------------------------------------------------- a missa que não acabou
  v_igreja(c) {
    const g = c.g, q = c.act('quimze', 0, -13.0, PI); const v = g.enemies.filter(e => e.id.startsWith('v_i'));
    return { ex: 1.1, shots: [
      { t: 5.6, a: [-1.0, 3.9, -28.4], b: [-.5, 2.9, -27.6], la: [0, 1.3, -18], lb: [0, 1.4, -17], f: [44, 38], dof: .2, on() { AU.play('door_wood', { k: 2, v: .8, p: { x: 0, y: 1, z: -12.2 } }); c.key(0, [0, 3.2, -24.8], quente, 9); c.walk(q, 0, -14.4, .7); }, sub: ['Velas acesas. Ninguém sentado.', 3.2, QZ] },
      { t: 4.8, a: [.6, 1.62, -26.7], b: [.35, 1.58, -26.4], la: () => { const e = v[0]; return e ? [e.x, 1.52, e.z] : [0, 1.5, -23]; }, f: [32, 26], dof: 1, on() { c.key(0, [-.4, 1.4, -26], [2.6, 1.5, .7], 5); c.key(1, [-3, 2.4, -22.4], frio, 5); AU.play('moan', { k: 6, v: .35 }); }, sub: ['Estão à espera que alguém cante.', 3, QZ] },
      { t: 5.4, a: () => at(q, 1.4, 1.55, .5), b: () => at(q, 1.15, 1.56, .4), la: () => head(q, .04), f: 31, dof: 1, on() { q.go = null; q.play('idle'); q.root.position.set(0, 0, -14.4); roda(q, PI); q.look = [-.1, .1]; c.key(0, [.9, 1.9, -15.8], [2.2, 1.4, .75], 5); c.key(1, [-1.2, 2.4, -13.2], frio, 5); AU.play('gasp', { v: .4, r: .8, d: .3 }); AU.play('knock', { v: .3, d: 1.2, p: { x: -3.8, y: 1, z: -14.6 } }); }, up(k) { q.look = [lerp(-.1, .75, smooth(.25, .5, k)), .08]; }, sub: [['Então é passar por eles sem lhes dar nota nenhuma.', 3, QZ], ['E no confessionário está alguém a respirar.', 2.4, QZ]] },
    ] };
  },
  // ---------------------------------------------------------------- o confessionário
  v_padre(c) {
    const g = c.g, q = c.act('quimze', -3.0, -13.55, -2.2); q.play('kneel'); q.look = [0, -.3]; const cort = { a: [-3.0, 1.52, -13.25], b: [-3.2, 1.48, -13.4], la: [-3.86, 1.4, -14.2], f: [32, 26], dof: 1, on() { q.root.position.set(-2.2, 0, -12.9); c.key(0, [-3.2, 1.9, -13.3], [1.3, .85, .5], 2.4); c.key(1, [-2.6, 2.6, -12.8], frio, 3); } }, cara = { a: () => { const h = head(q, 0); return [h[0] - .85, h[1] + .06, h[2] - .22]; }, b: () => { const h = head(q, 0); return [h[0] - .72, h[1] + .05, h[2] - .24]; }, la: () => head(q, .02), f: 32, dof: 1, on() { q.root.position.set(-3.0, 0, -13.55); c.key(0, [-3.7, 1.3, -14.0], quente, 3); c.key(1, [-1.8, 2.4, -12.9], frio, 4); } };
    return { ex: 1.12, shots: [
      { t: 5.2, a: [1.5, 1.9, -17.2], b: [.4, 1.6, -16.4], la: [-3.2, 1.1, -14.4], f: [42, 34], dof: .5, on() { c.key(0, [-2.6, 2.0, -15.6], quente, 5); c.key(1, [-1.4, 3.0, -13.0], frio, 5); }, sub: [['Padre Hilário?', 1.6, QZ], ['Baixo, filho. Fala baixo.', 2.2, PA]] },
      { t: 7.4, ...cort, sub: [['Anda aí um que não é como os outros.', 2.8, PA], ['Distingue os sons. Atirei-lhe um castiçal para longe e nem virou a cabeça.', 4.2, PA]] },
      { t: 6.0, ...cara, sub: [['O que é que ele fez?', 1.6, QZ], ['Veio direito à minha respiração. E ficou à porta, a ouvir.', 3.8, PA]] },
      { t: 8.0, ...cort, a: [-3.05, 1.3, -13.45], b: [-3.2, 1.34, -13.6], sub: [['As portas, parte-as. E faz sempre o mesmo caminho.', 3.2, PA], ['O quartel, a escola, a casa abandonada do caminho velho, a quinta.', 4.0, PA]] },
      { t: 4.4, ...cara, sub: [['Anda à procura de alguém.', 2, QZ], ['Eu chamo-lhe Snape Dog.', 2, PA]] },
      { t: 7.4, ...cort, on() { cort.on(); AU.play('pickup', { v: .6, d: .6 }); }, sub: [['Toma. É a chave da torre.', 2, PA], ['E deixa o Zé Badaladas em paz. Já não ouve nada. Só tiros.', 4.0, PA]] },
      { t: 6.0, ...cara, sub: [['Venha comigo.', 1.4, QZ], ['E quem é que lhes abria a porta de manhã?', 3.2, PA]] },
    ], end() { g.pl.place(-2.3, -14.4, PI / 2); } };
  },
  // ---------------------------------------------------------------- o relógio dá horas
  v_sino(c) {
    const g = c.g, q = c.act('quimze', 6.6, -14.4, PI / 2), v = [[-1.6, -23.4, 0], [1.7, -21.8, 2], [-.2, -20.2, 3]].map(([x, z, s]) => c.act('zumbi', x, z, PI, { skin: s })), m = c.act('mutante', .4, 23, PI), S = g.enemies.find(e => e.id === 'v_sin' && e.state !== 'dead'), z = S ? c.act('sineiro', 6.75, -15.35, PI) : null; const ouve = v.map(a => a.root.rotation.y);
    return { hide: g.enemies.filter(e => e.id.startsWith('v_i') || /^v_[lr]/.test(e.id) || e.id === 'v_sin' || e === g.enx).map(e => e.id), shots: [
      { t: 4.4, a: [5.15, 1.6, -12.95], b: [5.3, 1.6, -13.1], la: [7.3, 1.35, -14.7], f: [46, 40], dof: .5, on() { q.root.position.set(6.95, 0, -14.2); roda(q, 1.6); c.key(0, [7.2, 1.9, -13.6], [2.4, 1.7, .9], 5); c.key(1, [5.0, 2.4, -15.8], frio, 4); AU.play('charge', { v: .6 }); }, sub: [['Emissor ligado. Dezasseis certos.', 2.2, QZ], ['Agora só tem de aquecer.', 1.8, QZ]] },
      { t: 5.0, a: [6.0, 3.4, 1.0], b: [6.5, 5.2, -1.6], la: [6.6, 8.4, -12.4], lb: [6.62, 10.7, -13], f: [34, 24], dof: .1, up(k, t, dt) { g.story.cap?.badala?.(dt, t > 1.2); }, ev: [[1.2, () => { AU.play('lever', { v: .9, r: .6 }); }], [2.0, () => { AU.play('bell', { v: 1.1, jit: 0 }); g.pl.shake = .5; }]], sub: ['O relógio. Estava parado porque não tinha corrente.', 3.4, QZ] },
      ...(z ? [{ t: 5.0, a: [5.9, 1.35, -13.6], b: [6.0, 1.45, -13.9], la: () => head(z, -.05), f: [38, 30], dof: .9, on() { c.key(0, [5.5, 2.4, -14.2], quente, 5); c.key(1, [8.2, 2.6, -15.0], frio, 5); q.root.position.set(8.0, 0, -12.9); AU.play('bell', { v: .9, d: .2, jit: 0 }); AU.play('growl', { quem: 'mutante', k: 3, v: .7, r: .8, d: 2.2 }); }, up(k) { const s = smooth(.42, .72, k); roda(z, PI - s * 2.6); z.look = [0, lerp(.25, 0, s)]; }, sub: [['Não ouve o sino. Mas tem as cordas nas mãos.', 3.4, QZ]] }] : []),
      { t: 4.6, a: [.5, 1.5, -26.2], b: [.4, 1.55, -25.4], la: [0, 1.45, -21], f: [38, 30], dof: .6, on() { c.key(0, [0, 2.8, -24.6], quente, 8); AU.play('bell', { v: .9, d: .3, jit: 0 }); }, up(k, t) { v.forEach((a, i) => { const s = smooth(.16 + i * .10, .34 + i * .10, k); roda(a, ouve[i] - s * 2.9 * (i % 2 ? -1 : 1)); a.look = [0, -.2 * s]; }); }, ev: [[2.6, () => AU.play('alert', { k: 3, v: .7 })]] },
      { t: 5.0, a: [-1.4, 1.1, 8.4], b: [-1.0, 1.2, 9.4], la: [.4, 1.7, 20], f: [34, 26], dof: .4, on() { m.alert = 0; m.root.position.set(.4, 0, 22.4); c.walk(m, .2, 14.0, 1.25); c.key(1, [2.4, 3.2, 16], [1.6, 1.6, 1.7], 9); AU.play('bell', { v: .7, d: .4, jit: 0 }); for (let i = 0; i < 5; i++) AU.play('stepbig', { k: 2, v: .5 + i * .08, d: .6 + i * .9 }); }, sub: [['E lá vem o Snape Dog. Esse não vem ao sino.', 3.0, QZ]] },
    ] };
  },
  // ---------------------------------------------------------------- a vila vai para a ponte
  v_ponte(c) {
    const g = c.g; const q = c.act('quimze', 24.2, -2.45, PI); const L = [[6.2, 1.8, .9, 0], [8.4, -2.0, 1.3, 2], [4.4, 4.6, 2.2, 3], [9.2, 4.2, 1.6, 0], [2.8, -3.4, 1.0, 2], [1.2, 1.0, .4, 3]].map(([x, z, r, k]) => c.act('zumbi', x, z, r, { skin: k })); const on = () => { c.key(0, [23.0, 2.1, -4.1], [.62, .46, .30], 5); c.key(1, [25.6, 2.2, -4.2], [.9, .10, .05], 4); };
    return { ex: 1.05, hide: g.enemies.map(e => e.id), shots: [
      { t: 6.0, a: [22.9, 1.45, -4.1], b: [23.1, 1.45, -3.9], la: () => head(q, -.02), f: [34, 28], dof: 1, on() { on(); q.look = [0, .18]; AU.play('static', { v: .4 }); }, sub: [['Já tem a sua linha. Agora tire-os daqui.', 2.8, QZ], ['Bom trabalho, Joaquim.', 2, LT]] },
      { t: 7.0, a: [11.4, 4.8, -1.4], b: [10.2, 3.6, -.6], la: [6, 1.4, 2.2], lb: [4.6, 1.2, 4.4], f: [46, 40], dof: .2, on() { c.key(1, [7, 4.6, 2], [1.0, 1.2, 1.5], 22); AU.play('charge', { v: 1, r: .7, jit: 0 }); AU.play('charge', { v: .9, r: .7, d: 2.6, jit: 0 }); }, up(k) { L.forEach((a, j) => { const s = smooth(.05 + j * .03, .2 + j * .03, k); if (s < 1) a.look = [0, -.3 * s]; else if (!a.go && !a._v) { a._v = 1; a.look = [0, 0]; c.walk(a, (j % 3 - 1) * 1.4, 14 + j, 1.0); } }); }, sub: [['Valdrava. Para a ponte. Devagar.', 3.4, LA]] },
      { t: 5.6, a: [-2.4, 1.6, 13.4], b: [-2.6, 1.8, 14.6], la: [.6, 1.3, 9], lb: [.4, 1.3, 17], f: [40, 36], dof: .4, on() { c.key(1, [1.6, 3.6, 14], [1.0, 1.2, 1.5], 16); L.forEach((a, j) => { a.go = null; a.root.position.set((j % 3 - 1) * 1.3, 0, 8 + j * .9); c.walk(a, (j % 3 - 1) * 1.2, 24 + j, 1.05); }); }, sub: [['Parece que já fez isto antes.', 2.4, QZ]] },
      { t: 8.6, a: () => at(q, 1.05, 1.52, .5), b: () => at(q, .9, 1.52, .42), la: () => head(q, .0), f: 29, dof: 1, on() { on(); q.look = [0, .1]; }, up(k) { q.look = [lerp(0, .16, smooth(.1, .2, k)), lerp(.1, 0, smooth(.5, .6, k))]; }, sub: [['Tens sentido alguma dor? Alguma alteração na forma como ouves?', 4, LT], ['Só a oiço a si. Já chega.', 2.4, QZ]] },
      { t: 8.2, a: [25.9, 1.5, -.2], b: [25.5, 1.45, -.7], la: [24.2, 1.1, -3.1], f: [38, 32], dof: .8, on() { on(); AU.play('static', { v: .3 }); }, sub: [['Atravessa o cemitério e segue pelo caminho velho. A quinta fica no fim.', 4, LT], ['Vais passar por uma casa fechada. Não pares lá.', 3.4, LT]] },
    ] };
  },
};
CENAS_VILA.v_leal.need = ['quimze', 'zumbi']; CENAS_VILA.v_ronda.need = ['quimze', 'mutante']; CENAS_VILA.v_padre.need = ['quimze']; CENAS_VILA.v_sino.need = ['quimze', 'zumbi', 'mutante', 'sineiro']; CENAS_VILA.v_ponte.need = ['quimze', 'zumbi'];
