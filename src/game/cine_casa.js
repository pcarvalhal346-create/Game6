// Cutscenes da casa do pai: a chegada, a voz que não é da Isaura e o Snape Dog com a caixa de música.
import { AU } from './audio.js';
import { head, at, title } from './planos.js';
import { lerp, smooth } from '../util.js';
import { worldItem } from './icons.js';

const QZ = 'QuimZé:', IX = 'Isaura?:', RO = 'Snape Dog:', PI = Math.PI, frio = [.9, 1.15, 1.5], quente = [2.3, 1.45, .75];
const nota = (i, d = 0, v = .8) => AU.play('mbox', { v, r: [392, 329.6, 261.6, 293.7, 196][i] / 880 * 2, d, jit: 0 });
export const CENAS_CASA = {
  c_chegada(c) {
    const g = c.g, q = c.act('quimze', 0, 20.6, PI); const cara = { a: () => at(q, 1.25, 1.58, .45), b: () => at(q, 1.05, 1.6, .35), la: () => head(q, .04), f: 30, dof: 1, on() { q.go = null; q.play('idle'); c.key(0, [-1.0, 2.2, 14.6], [1.7, 1.5, 1.3], 5); c.key(1, [1.6, 2.4, 18.0], frio, 5); } };
    return { shots: [
      { t: 6.0, a: [-.1, 3.2, 23.4], b: [-.2, 2.4, 22.0], la: [0, 1.9, 6], f: [46, 38], dof: .15, on() { title(c, 'A casa do caminho velho', 'Domingo, 15 de Novembro de 1998, 03:40'); g.lightning(); c.walk(q, 0, 16.2, .8); }, sub: [['Vendida, disse a mãe.', 2, QZ], ['Nunca foi vendida.', 2, QZ]] },
      { t: 5.0, a: [5.3, 1.75, 11.6], b: [5.2, 1.65, 9.9], la: [5.1, 1.7, 6.2], f: [40, 32], dof: .5, on() { c.key(1, [6.4, 3.0, 9.6], frio, 5); AU.play('gasp', { v: .2 }); }, sub: [['Há luz lá dentro.', 2, QZ]] },
      { t: 6.4, ...cara, on() { cara.on(); q.root.position.set(0, 0, 16.2); }, sub: [['Quim? Estás aí?', 2.4, IX], ['Isaura?', 1.4, QZ]], up(k) { q.look = [lerp(0, .35, smooth(.32, .5, k)), .02]; } },
      { t: 5.4, a: [1.6, 1.3, 13.6], b: [.9, 1.5, 11.4], la: [0, 1.6, 6], f: [38, 30], dof: .4, on() { q.root.position.set(-6, 0, 20); c.key(1, [0, 3.4, 9.8], frio, 6); AU.play('creak', { v: .4, d: 1 }); }, sub: [['Quim, ouve-me bem.', 2.4, IX]] },
    ], end() { g.pl.place(0, 16.6, 0); } };
  },
  // ---------------------------------------------------------------- a voz
  c_voz(c) {
    const g = c.g, q = c.act('quimze', 3.0, -2.0, PI - .95), h = c.act('carpideira', 6.0, -4.5, PI - .5); h.look = [0, .2];
    return { ex: 1.1, hide: ['c_cham'], shots: [
      { t: 5.6, a: [2.25, 1.72, -.7], b: [2.6, 1.66, -1.2], la: [6.0, 1.3, -4.5], f: [44, 36], dof: .5, on() { q.root.position.set(3.35, 0, -1.75); c.key(0, [5.0, 2.0, -5.6], quente, 4); c.key(1, [7.6, 2.5, -3.0], frio, 4); }, sub: [['Quim? Estás aí?', 2.2, IX], ['Estou aqui. Estou aqui, Isaura.', 2.4, QZ]] },
      { t: 5.0, a: () => at(q, 1.1, 1.57, .5), b: () => at(q, .95, 1.58, .4), la: () => head(q, .03), f: 30, dof: 1, on() { c.key(0, [4.4, 2.0, -2.9], quente, 4); c.key(1, [2.4, 2.4, -.6], frio, 4); }, sub: [['Isaura. Olha para mim.', 2, QZ], ['Quim? Estás aí?', 2, IX]] },
      { t: 5.2, a: () => { const p = head(h, 0); return [p[0] - .75, p[1] + .1, p[2] + 1.0]; }, b: () => { const p = head(h, 0); return [p[0] - .55, p[1] + .06, p[2] + .8]; }, la: () => head(h, .02), f: [32, 26], dof: 1, hand: .7, on() { c.key(0, [5.0, 1.9, -3.2], [1.7, 1.4, 1.1], 4); c.key(1, [7.4, 2.4, -4.2], frio, 5); }, up(k, t) { h.root.rotation.y = PI - .5 + 2.6 * smooth(.30, .62, k); h.look = [Math.sin(t * 9) * .05, .1]; }, sub: [['Se ouvires a minha voz a chamar por ti…', 2.8, IX], ['Quim. Quim. Quim.', 1.8, IX]] },
      { t: 3.0, a: () => { const p = head(h, 0); return [p[0] - .55, p[1] - .05, p[2] + .75]; }, b: () => { const p = head(h, 0); return [p[0] - .4, p[1] - .02, p[2] + .52]; }, la: () => head(h, .0), f: [34, 24], dof: 1, hand: 1.3, on() { h.root.rotation.y = PI + 2.65; h.play('scream', { restart: 1 }); h.alert = 1; c.key(0, [5.0, 1.8, -3.4], [2.0, 1.6, 1.2], 5); }, ev: [[.35, () => { AU.play('shriek', { v: 1.1, r: 1.35 }); g.pl.shake = .6; }], [1.5, () => AU.play('shriek', { v: .9, r: 1.2 })]] },
      { t: 3.4, a: [3.2, 3.2, 17.4], b: [2.4, 2.6, 16.2], la: [0, 1.6, 7], f: [44, 38], dof: .2, on() { g.lightning(); for (const [x, z, s] of [[-3.2, 15.0, 2], [2.6, 14.0, 4], [.2, 17.0, 3]]) { const a = c.act('zumbi', x, z, PI, { skin: s }); a.alert = 1; c.walk(a, x * .3, 7.6, 1.5); } AU.play('alert', { k: 3, v: .9 }); AU.play('alert', { k: 3, v: .8, d: .6 }); AU.play('shriek', { v: .5, r: 1.3, d: .2 }); }, sub: [['Vêm todos.', 1.6, QZ]] },
    ], end() { g.pl.place(3.0, -1.7, -.9); } };
  },
  // ---------------------------------------------------------------- a caixa toca sozinha
  c_ronda(c) {
    const g = c.g, q = c.act('quimze', 0, -2.6, 0), m = c.act('mutante', 0, 8.4, PI), P = g.zone.door.c_porta; const b = worldItem('caixa', g.zone.room.hall, 0); b.position.set(.32, .9, -1.95); b.visible = false; b.rotation.set(0, .5, 0); g.zone.scene.add(b); b.traverse(o => { o.matrixAutoUpdate = true; }); let vy = 0; const cai = dt => { if (b.position.y > .004) { vy += 9.8 * dt; b.position.y = Math.max(.004, b.position.y - vy * dt); b.rotation.z += 3 * dt; if (b.position.y <= .004) { b.rotation.z = 0; AU.play('knock', { v: .9 }); } } };
    const fio = () => { c.key(0, [1.1, 1.6, 1.4], quente, 4); c.key(1, [0, 2.6, 6.8], [1.1, 1.3, 1.6], 7); };
    return { ex: 1.1, hide: g.enemies.map(e => e.id), shots: [
      { t: 5.0, a: [.55, 1.72, -3.6], b: [.4, 1.68, -3.3], la: [0, 1.35, 5.8], f: [42, 36], dof: .4, on() { fio(); AU.play('stepbig', { k: 2, v: .8 }); AU.play('stepbig', { k: 2, v: 1, d: .9 }); if (P.target > 0) P.toggle(0, 0, 0); }, ev: [[2.0, () => { P.toggle(0, 7, 1); AU.play('door_wood', { k: 2, v: 1.2, r: .7 }); AU.play('metalhit', { v: .8 }); g.lightning(); g.pl.shake = .5; c.walk(m, 0, 2.4, 1.15); }]], up(k, t, dt) { P.update(dt); }, sub: [['Está alguém à porta.', 1.6, QZ]] },
      { t: 4.4, a: [-.7, .5, -.6], b: [-.6, .7, -.9], la: () => head(m, -.35), f: [44, 34], dof: .7, hand: .5, on() { fio(); m.root.position.set(0, 0, 3.4); m.root.rotation.y = PI; c.walk(m, 0, .4, 1.0); for (let i = 0; i < 4; i++) AU.play('stepbig', { k: 2, v: .7 + i * .1, d: .2 + i * .95 }); AU.play('growl', { quem: 'mutante', k: 3, v: .9, d: 1 }); } },
      { t: 3.6, a: () => at(q, 1.15, 1.5, -.45), b: () => at(q, 1.0, 1.5, -.35), la: () => head(q, .02), f: 31, dof: 1, hand: .8, on() { c.key(0, [.9, 1.8, -1.2], quente, 4); c.key(1, [-1.1, 2.3, -3.4], frio, 4); q.look = [0, -.1]; AU.play('gasp', { v: .6 }); }, ev: [[2.2, () => { b.visible = true; AU.play('scrape', { v: .4 }); }]], sub: [['Não tenho para onde fugir.', 2.2, QZ]] },
      { t: 6.4, a: [1.05, .5, -3.1], b: [.9, .4, -2.85], la: [.32, .16, -1.9], lb: [.26, .34, -1.3], f: [36, 34], dof: .9, on() { b.visible = true; c.key(0, [1.1, 1.3, -1.9], quente, 3.4); c.key(1, [0, 2.4, .8], frio, 6); m.go = null; m.root.position.set(0, 0, .5); m.play('idle'); }, up(k, t, dt) { cai(dt); }, ev: [[1.1, () => nota(0)], [1.7, () => nota(1)], [2.3, () => nota(2)], [2.9, () => nota(3)], [3.6, () => nota(4)], [5.0, () => nota(0, 0, .7)], [5.6, () => nota(1, 0, .7)]] },
      { t: 6.0, a: [.75, .34, -2.75], b: [.62, .30, -2.6], la: () => { const p = head(m, 0); return [p[0] * .7 + .08, p[1] * .84, p[2]]; }, f: [52, 46], dof: .9, on() { c.key(0, [1.1, .9, -1.2], quente, 5); c.key(1, [-1.2, 2.2, -.4], frio, 6); nota(2, .1, .7); nota(3, .7, .7); nota(4, 1.4, .7); }, up(k) { if (k > .22 && m.anim !== 'kneel') m.play('kneel'); m.look = [0, lerp(.1, .5, smooth(.1, .5, k))]; }, sub: [['Parou.', 1.4, QZ]] },
      { t: 6.0, a: () => { const p = head(m, 0); return [p[0] + .40, p[1] - .10, p[2] - .86]; }, b: () => { const p = head(m, 0); return [p[0] + .30, p[1] - .04, p[2] - .74]; }, la: () => head(m, .09), f: [32, 28], dof: 1, hand: .4, on() { c.key(0, [1.1, 1.1, -1.0], quente, 5); c.key(1, [-1.2, 2.0, -.4], frio, 6); AU.play('growl', { quem: 'mutante', k: 3, v: .35, r: .9 }); }, up(k, t) { m.look = [Math.sin(t * .8) * .08, lerp(.45, .02, smooth(.2, .45, k))]; }, sub: [['Joa…', 2.0, RO], ['quim…', 2.2, RO]] },
      { t: 5.0, a: () => at(q, 1.05, 1.5, .5), b: () => at(q, .9, 1.52, .4), la: () => head(q, .03), f: 29, dof: 1, on() { c.key(0, [.9, 1.8, -1.2], quente, 4); c.key(1, [-1.1, 2.3, -3.4], frio, 4); q.look = [0, .22]; }, sub: [['O quê?', 1.4, QZ], ['O que é que disseste?', 2, QZ]] },
      { t: 6.0, a: [.5, 1.6, -3.5], b: [.4, 1.62, -3.2], la: [0, 1.3, 6], f: [40, 34], dof: .35, on() { fio(); m.play('idle'); m.look = [0, .1]; m.root.position.set(0, 0, 1.2); m.root.rotation.y = 0; c.walk(m, 0, 10, 1.25); for (let i = 0; i < 6; i++) AU.play('stepbig', { k: 2, v: .7 - i * .09, d: .3 + i * .85 }); nota(0, 1.6, .5); nota(1, 2.4, .45); nota(2, 3.4, .4); }, ev: [[3.6, () => g.lightning()]] },
      { t: 6.0, a: () => at(q, 1.15, 1.45, .4), b: () => at(q, 1.0, 1.47, .3), la: () => head(q, .0), f: 31, dof: 1, on() { c.key(0, [.9, 1.8, -1.2], quente, 4); c.key(1, [-1.1, 2.3, -3.4], frio, 4); q.look = [.1, .3]; }, up(k) { q.look = [.1, lerp(.3, .0, smooth(.4, .6, k))]; }, sub: [['Sabe o meu nome.', 2, QZ], ['Foi a caixa. Parou por causa da caixa.', 3, QZ]] },
    ], end() { b.removeFromParent(); g.pl.place(0, -2.4, PI); } };
  },
};
CENAS_CASA.c_voz.need = ['quimze', 'carpideira', 'zumbi']; CENAS_CASA.c_ronda.need = ['quimze', 'mutante'];
