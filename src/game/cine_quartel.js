// Cutscenes do capítulo I: a chamada da meia-noite e vinte, e o Tibúrcio.
import { AU } from './audio.js';
import { head, at, title, LOGO } from './planos.js';
import { lerp, smooth } from '../util.js';

const QZ = 'QuimZé:', IR = 'Isaura (rádio):', CH = 'Tibúrcio:', PI = Math.PI, frio = [.9, 1.15, 1.5], quente = [2.4, 1.5, .8];
export const CENAS_QUARTEL = {
  // ---------------------------------------------------------------- a rádio de casa
  q_chamada(c) {
    const g = c.g, q = c.act('quimze', -10.9, 14.45, PI - .1); const R = [-10.8, 1.12, 13.2]; q.look = [0, .25];
    const cara = { a: () => { const h = head(q, .02); return [h[0] + .62, h[1] - .05, h[2] - .85]; }, b: () => { const h = head(q, .02); return [h[0] + .46, h[1] - .03, h[2] - .72]; }, la: () => head(q, .03), f: 30, dof: 1, on() { c.key(0, [-11.7, 1.5, 13.3], quente, 4); c.key(1, [-9.6, 2.2, 15.8], frio, 4); } };
    return { ex: 1.0, shots: [
      { t: 5.6, a: [-1.4, 4.4, 12.2], b: [-3.2, 3.0, 14.2], la: [-7.0, 1.8, 15.2], lb: [-7.0, 1.65, 15.0], f: [44, 34], dof: .2, on() { title(c, 'Valdrava', 'Domingo, 15 de Novembro de 1998, 00:20'); AU.play('static', { v: .25, d: 2.6 }); g.lightning(); }, sub: [['Quim? Estás aí?', 2, IR]] },
      { t: 4.4, a: [-9.2, 1.7, 15.3], b: [-9.7, 1.55, 14.9], la: R, f: [40, 32], dof: .9, on() { c.key(0, [-11.4, 1.6, 13.5], quente, 5); c.key(1, [-9.2, 2.3, 16.2], frio, 5); AU.play('static', { v: .4 }); }, sub: [['Isaura? São meia-noite e vinte.', 2.4, QZ]] },
      { t: 6.4, a: [-10.35, 1.22, 13.95], b: [-10.5, 1.2, 13.75], la: R, f: 30, dof: 1, on() { c.key(0, [-11.4, 1.5, 13.6], quente, 4); }, sub: [['Há qualquer coisa de muito errado com estas pessoas.', 3, IR], ['Não conseguimos…', 1.4, IR]], up(k) { if (k > .82 && !this._g) { this._g = 1; AU.play('shriek', { v: .55, r: 1.25 }); AU.play('static', { v: .9 }); } } },
      { t: 4.6, ...cara, sub: [['Isaura.', 1.2, QZ], ['Isaura!', 1.4, QZ]] },
      { t: 6.6, a: [-10.2, 1.3, 14.1], b: [-10.45, 1.24, 13.8], la: R, f: [32, 26], dof: 1, on() { AU.play('static', { v: .3 }); c.key(0, [-11.4, 1.5, 13.6], quente, 4); }, sub: [['Quim, ouve-me bem.', 1.8, IR], ['Se ouvires a minha voz a chamar por ti, certifica-te de que sou mesmo eu.', 4.4, IR]] },
      { t: 6.0, ...cara, sub: [['Central, daqui Salgueiro. Tibúrcio, estás aí?', 2.8, QZ], ['Tibúrcio.', 1.4, QZ]], up(k) { q.look = [lerp(0, -.5, smooth(.75, .95, k)), .15]; } },
      { t: 5.2, a: [-3.4, 1.6, 20.4], b: [-2.0, 2.0, 18.0], la: [-.6, 2.6, 4], lb: [0, 3.4, 4], f: [42, 34], dof: .15, on() { g.lightning(); AU.play('bell', { v: .25, r: .7, d: .6 }); }, ev: [[1.2, () => title(c, LOGO)]] },
    ], end() { const p = g.zone.def.start; g.pl.place(p.x, p.z, p.ry); } };
  },
  // ---------------------------------------------------------------- o Tibúrcio
  q_chico(c) {
    const g = c.g, S = g.story.cap, q = c.act('quimze', -3.1, 3.0, PI), x = -3.3, z = -4.9, h = c.act('chico', x, z, PI); h.play('sit'); const M = S.capa, M0 = [-6.28, 1.95, -.6]; let v = 0, caiu = 0, w = 0; q.look = [0, .05];
    const deita = (t, dt) => { if (t < 1.5) { M.rotation.z = Math.sin(t * 9) * .05 * (t / 1.5); return; } if (M.position.y > .12) { v += 9.8 * dt; M.position.y = Math.max(.12, M.position.y - v * dt); M.position.x += .5 * dt; M.rotation.x += 5.2 * dt; } else { if (!caiu) { caiu = 1; AU.play('metalhit', { v: 1 }); AU.play('knock', { v: .9, d: .22 }); AU.play('knock', { v: .5, d: .46 }); g.pl.shake = .25; } M.position.x = Math.min(-5.3, M.position.x + 1.2 * dt); M.position.y = .03; w += dt; M.rotation.set(Math.sin(w * 15) * .3 * Math.exp(-w * 2.2), M.rotation.y, .10 + Math.cos(w * 13) * .34 * Math.exp(-w * 2.2)); } };
    M.position.set(...M0); return { ex: 1.38, shots: [
      { t: 5.4, a: [4.6, 3.3, 3.0], b: [2.4, 2.6, 3.2], la: [-3.2, 1.0, -2.8], lb: [-3.3, .9, -4.4], f: [46, 38], dof: .25, on() { c.key(1, [-5.2, 3.2, -6.4], frio, 8); c.walk(q, -3.0, 1.4, .8); }, sub: [['A sessenta e um não está. É a ambulância dela.', 3.2, QZ]] },
      { t: 5.0, a: [-2.3, 1.2, -1.2], b: [-2.6, 1.05, -2.2], la: () => head(h, -.15), f: [36, 30], dof: .9, on() { c.key(0, [-1.8, 2.3, -4.0], [1.5, 1.35, 1.1], 6); c.key(1, [-5.0, 2.4, -6.4], frio, 6); AU.play('drip', { v: .5 }); }, up(k, t) { h.look = [Math.sin(t * 1.2) * .1, .25]; }, sub: [['Tibúrcio? Estás bem, homem?', 2.4, QZ]] },
      { t: 5.6, a: () => { const p = head(h, 0); return [p[0] + 1.0, p[1] + .08, p[2] - .35]; }, b: () => { const p = head(h, 0); return [p[0] + .8, p[1] + .04, p[2] - .5]; }, la: () => head(h, .02), f: 30, dof: 1, hand: .7, on() { c.key(0, [-1.9, 1.7, -5.5], [1.6, 1.4, 1.1], 4); c.key(1, [-4.6, 1.9, -4.4], frio, 4); }, up(k, t) { h.look = [Math.sin(t * 2.2) * .16, .35 + Math.sin(t * 5) * .05]; }, sub: [['Faz com que pare…', 2.0, CH], ['Faz com que pare…', 2.2, CH]] },
      { t: 3.6, a: [-4.7, 1.55, .35], b: [-4.9, 1.45, .2], la: () => [M.position.x, Math.max(.3, M.position.y + .06), M.position.z], f: [36, 32], dof: .9, on() { c.key(0, [-4.8, 2.7, -.2], quente, 5); AU.play('creak', { v: .4 }); }, up(k, t, dt) { deita(t, dt); } },
      { t: 2.2, a: () => { const p = head(h, 0); return [p[0] + .5, p[1] + .1, p[2] + 1.1]; }, la: () => head(h, .02), f: [32, 24], dof: 1, hand: .9, on() { c.key(0, [-2.0, 1.9, -3.8], [1.9, 1.5, 1.1], 4); }, up(k) { h.look = [1.5 * smooth(.05, .3, k), .05]; }, ev: [[.35, () => AU.play('alert', { k: 3, v: 1 })]] },
      { t: 3.6, a: [-2.5, 1.3, 1.9], b: [-2.7, 1.25, 1.5], la: () => head(h, -.25), f: 40, dof: .5, hand: 1, on() { h.look = [0, 0]; h.root.position.set(x, 0, z + .3); h.alert = 1; c.walk(h, -5.05, -1.25, 2.9); AU.play('shriek', { v: .8, r: .9 }); q.root.position.set(-2.4, 0, 2.6); }, up(k, t) { if (!h.go && h.anim !== 'attack') { h.play('attack', { restart: 1, atkDur: .8 }); AU.play('attack', { k: 2, v: .9 }); AU.play('metalhit', { v: .8, d: .3 }); g.pl.shake = .3; } } },
      { t: 4.6, a: () => at(q, 1.2, 1.6, .45), b: () => at(q, 1.0, 1.62, .35), la: () => head(q, .04), f: 30, dof: 1, on() { q.go = null; q.play('idle'); q.root.position.set(-2.4, 0, 2.6); q.root.rotation.y = PI + .45; c.key(0, [-3.4, 2.2, 1.4], [1.9, 1.5, 1.1], 4); c.key(1, [-1.2, 2.4, 3.8], frio, 4); }, ev: [[.4, () => AU.play('metalhit', { v: .5 })], [1.6, () => AU.play('metalhit', { v: .4 })]], sub: [['Nem olhou para mim.', 1.8, QZ], ['Foi ao barulho.', 1.8, QZ]] },
    ], end() { g.pl.place(-2.4, 2.9, .25); } };
  },
};
CENAS_QUARTEL.q_chico.need = ['quimze', 'chico'];
