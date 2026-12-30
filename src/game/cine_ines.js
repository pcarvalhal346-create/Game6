// Cenas da campanha da Inês. Mesmo aparelho das cenas do QuimZé (cine.js).
import { AU } from './audio.js';
import { lerp, smooth } from '../util.js';
import { V, head, at, vig, title, LOGO } from './planos.js';

const IN = 'Inês:', DL = 'Dra. Leal:', OS = 'Osvaldo:', HV = 'Homem ferido:', QZ = 'QuimZé:', RD = 'Rádio:'; const PI = Math.PI;
const perto = (a, dx, dy, dz) => () => { const h = head(a, .03); return [h[0] + dx, h[1] + dy, h[2] + dz]; };

export const CENAS_INES = {
  // ---------------------------------------------------------------- três da manhã, estrada da quinta
  i_chegada(c) {
    const g = c.g, i = c.act('ines', -4.6, 34.6, PI + .25); i.look = [0, 0]; const pisca = (k, t) => Math.sin(t * 7) > .1 ? [2.8, .22, .12] : [.12, .1, .3];
    return { shots: [
      { t: 6.4, a: [4.6, 3.6, 43.5], b: [.8, 2.6, 41.4], la: [-6.4, 1.6, 30.5], lb: [-6.4, 1.5, 31], f: [40, 34], dof: .25, on() { c.key(0, [-6.0, 2.9, 31.4], pisca, 9); c.key(1, [-3.2, 2.4, 36.6], [1.2, .95, .6], 5); title(c, 'Quinta da Surdina', 'Domingo, 15 de Novembro de 1998 · 02:58'); AU.play('static', { v: .4 }); }, sub: [['Sessenta e um, confirme chegada.', 2.4, RD], ['Sessenta e um na Quinta da Surdina. É a Inês, faço o turno do meu irmão.', 3.7, IN]] },
      { t: 5.6, a: () => at(i, 1.7, 1.5, -.55), b: () => at(i, 1.25, 1.52, -.35), la: () => head(i, .04), f: 31, dof: 1, on() { c.key(0, at(i, 1.6, 2.1, .9), [2.0, 1.45, .9], 5); c.key(1, [-6.4, 2.2, 31.6], pisca, 6); }, up(k) { i.look = [lerp(.2, -.35, smooth(.3, .6, k)), 0]; }, sub: [['A Rita já foi à frente com o saco. Há luz na cozinha.', 3, IN], ['Os cães estão calados.', 2, IN]] },
      { t: 5.0, a: [-6.6, .5, 38.6], b: [-6.0, .62, 37.4], la: [-4.2, 1.35, 31], lb: [-3.4, 1.5, 27], f: 36, dof: .5, hand: .6, on() { c.walk(i, -4.0, 30.6, 1.2); c.key(0, [-3.0, 2.6, 34], [1.1, .95, .75], 6); c.key(1, [-6.2, 2.4, 30.8], pisca, 7); }, sub: ['Está alguém ali? Bombeiros!', 2.4, IN], ev: [[3.4, () => { i.go = null; i.speed = 0; i.play('idle'); }]] },
      { t: 5.6, a: () => at(i, -1.5, 1.72, .35), b: () => at(i, -1.2, 1.70, .28), la: [-4.6, 1.3, 23], lb: [-4.4, 1.35, 22], f: 40, dof: .25, on() { i.root.position.set(-4.0, g.zone.groundY(-4, 30.6), 30.6); i.root.rotation.y = PI; i.go = null; i.play('idle'); c.key(0, [-4.4, 4.2, 27.4], (k, t) => t > 1.6 && t < 2.1 || t > 2.4 && t < 3.2 ? [5, 6, 8] : [.35, .42, .55], 15); g.lightning(); }, ev: [[1.6, () => g.lightning()]], sub: [['A vila inteira está aqui.', 2.4, IN], ['De pé. Às escuras. Todos virados para nós.', 3, IN]] },
      { t: 4.6, a: [-9.4, 1.0, 33.4], b: [-9.8, 1.2, 34.0], la: [-6.6, 1.9, 29.6], f: [38, 34], dof: .5, hand: .7, on() { i.root.position.set(-5.0, g.zone.groundY(-5, 32.6), 32.6); i.root.rotation.y = -2.4; c.key(0, [-6.2, 2.9, 31.2], (k, t) => Math.sin(t * 16) > 0 ? [5, .4, .2] : [.4, .4, 2.6], 11); AU.play('spark', { v: .9 }); }, up(k, t) { if (t > .5 && !this.s) { this.s = 1; AU.play('@sirene', { v: .55, jit: 0, t: 4 }); } }, ev: [[1.4, () => title(c, LOGO)]], sub: [['É a sirene.', 1.6, IN], ['Eles vêm à sirene.', 2.2, IN]] },
    ], end() { const p = g.zone.def.start; g.pl.place(p.x, p.z, p.ry); } };
  },
  // ---------------------------------------------------------------- o Osvaldo fecha a porta
  i_entrada(c) {
    const g = c.g, r = g.zone.room.atrio, i = c.act('ines', 0, -1.1, PI); return { shots: [
      { t: 5.0, a: [r.x0 + 1.0, 2.7, r.cz - 2.0], b: [r.x0 + 1.5, 2.2, r.cz - .8], la: [0, 1.3, -1.4], lb: [0, 1.35, -2.8], f: 40, dof: .4, on() { AU.play('door_wood', { k: 2, v: 1 }); c.walk(i, 0, -3.4, 1.05); c.key(0, [-.4, 2.6, -.8], [1.5, 1.4, 1.5], 7); }, sub: ['Rita? Já aqui estou.', 2.2, IN] },
      { t: 3.6, a: () => at(i, 1.35, 1.5, -.5), b: () => at(i, 1.05, 1.52, -.4), la: () => head(i, .05), f: 30, dof: 1, on() { c.key(0, [1.6, 2.5, -5], [2.4, 1.45, .75], 6); }, ev: [[.8, () => { AU.play('boom', { v: .7 }); g.pl.shake = .35; }], [1.2, () => AU.play('locked', { v: 1 })], [1.7, () => AU.play('locked', { v: .9 })], [2.2, () => AU.play('locked', { v: .9 })], [1.3, () => { i.look = [-1.2, 0]; }]] },
      { t: 6.2, a: [-.5, 1.5, -4.9], b: [-.35, 1.45, -4.2], la: [0, 1.4, 0], f: 36, dof: .5, on() { i.root.position.set(-.2, 0, -2.2); i.root.rotation.y = 0; i.look = [0, 0]; i.play('idle'); c.key(0, [1.3, 2.3, -2.6], [2.0, 1.25, .7], 6); AU.play('knock', { v: .6 }); }, sub: [['Sr. Osvaldo? Sou eu, a filha da Rosa!', 2.6, IN], ['Eu sei quem é. Por isso é que fecho.', 2.8, OS]] },
      { t: 5.2, a: [0, 1.3, -3], b: [0, 1.9, -5.4], la: [0, 1.7, -12], lb: [0, 2.4, -12], f: [44, 38], dof: .2, on() { i.root.position.set(0, 0, -1.6); g.lightning(); }, sub: ['Perdoe-me, menina. São ordens.', 3, OS], ev: [[3.0, () => AU.play('moan', { k: 6, v: .5, r: .8 })]] },
    ] };
  },
  // ---------------------------------------------------------------- o homem da escada
  i_escada(c) {
    const g = c.g, Z = g.zone, r = Z.room.escada0, hx = -2.35, hz = r.z1 - 2.3; const h = c.act('zumbi', hx, hz, 0, { skin: 1 }), i = c.act('ines', -.9, r.z1 - .5, PI + .9); h.play('sit'); h.look = [0, .2]; i.look = [0, 0]; const luz = () => { c.key(0, [hx + 1.7, 2.3, hz + 1.5], [5.2, 3.3, 1.8], 7); c.key(1, [hx - .7, 3.0, hz - 1.6], [1.3, 1.8, 2.6], 7); };
    return { shots: [
      { t: 4.6, a: [-2.6, 3.1, r.z1 - 5.6], b: [-2.5, 2.7, r.z1 - 4.9], la: [-1.7, .8, r.z1 - 1.2], f: 40, dof: .4, on() { luz(); c.walk(i, hx + .55, hz + 1.0, .95); AU.play('creak', { k: 2, v: .5 }); }, sub: ['Senhor? Bombeiros. Não se mexa.', 2.6, IN] },
      { t: 5.0, a: [hx + 2.3, 1.05, hz + 1.9], b: [hx + 1.9, 1.0, hz + 1.7], la: [hx + .15, .85, hz + .35], f: 36, dof: .8, on() { luz(); i.go = null; i.speed = 0; i.root.position.set(hx + .45, Z.groundY(hx + .45, hz + .85), hz + .85); i.root.rotation.y = PI + .45; i.play('kneel'); i.look = [0, .15]; }, sub: [['Três tiros no peito.', 2, IN], ['E respira.', 1.8, IN]] },
      { t: 4.4, a: perto(h, .55, .12, .75), b: perto(h, .42, .08, .60), la: () => head(h, .02), f: 30, dof: 1, on() { luz(); h.look = [.25, .1]; }, up(k) { h.look = [.25, lerp(.25, -.05, smooth(.2, .5, k))]; }, sub: [['Inês.', 1.6, HV], ['Tens os olhos dela.', 2.2, HV]] },
      { t: 3.0, a: perto(i, .42, .06, -.66), b: perto(i, .36, .05, -.56), la: () => head(i, .03), f: 30, dof: 1, on() { c.key(0, [hx + 1.7, 2.0, hz + .1], [3.4, 2.1, 1.2], 5); c.key(1, [hx + 1.6, 2.4, hz + 2.2], [.4, .6, .9], 5); }, sub: ['Eu não lhe disse o meu nome.', 2.6, IN] },
      { t: 4.6, a: perto(h, .42, .06, .62), b: perto(h, .36, .04, .54), la: () => head(h, .02), f: 28, dof: 1, hand: .6, on() { luz(); AU.play('gasp', { v: .6, r: .8 }); }, sub: [['Não desças.', 1.8, HV], ['Aconteça o que acontecer. Não desças à cave.', 2.8, HV]] },
      { t: 3.6, a: [hx + 2.0, 1.3, hz + 2.2], b: [hx + 2.3, 1.45, hz + 2.5], la: [hx + .2, 1.0, hz + .5], f: 36, dof: .7, on() { luz(); i.play('idle'); i.look = [0, .1]; }, sub: ['Não feche os olhos. Vou buscar o saco e volto já.', 3.4, IN] },
    ], end() { const p = g.pl.pos; if (p.x < r.cx && p.z < r.z1 - 1.7) p.z = r.z1 - 1.6; } };
  },
  // ---------------------------------------------------------------- a primeira ronda: 3 e 17
  i_ronda(c) {
    const g = c.g, Z = g.zone, r = Z.room.corredor, X = r.cx, d = Z.door.m_esc1; const i = c.act('ines', g.pl.pos.x, g.pl.pos.z, PI / 2), m = c.act('mutante', X, r.z0 - 1.4, 0), gente = [[X - .6, r.z0 + 6.2, .2, 0], [X + .9, r.z0 + 7.6, -.3, 5], [X + .5, r.z0 + 10, 3, 4]].map(([x, z, ry, skin]) => c.act('zumbi', x, z, ry, { skin })); m.alert = 0;
    return { hide: ['i_k1', 'i_k2', 'i_k3', 'i_k4', 'i_k5', 'i_k6', 'osvaldo'], shots: [
      { t: 3.6, a: () => at(i, 1.2, 1.45, .6), b: () => at(i, .95, 1.5, .5), la: () => head(i, .04), f: 30, dof: 1, on() { c.key(0, at(i, 1.5, 2.0, -.9), [2.4, 1.4, .7], 5); for (let k = 0; k < 3; k++) AU.play('stepbig', { k: 2, v: .4 + k * .2, d: 1.0 + k * .8 }); }, up(k) { i.look = [lerp(0, 1.0, smooth(.4, .7, k)), 0]; }, sub: ['Três e dezassete.', 2, IN] },
      { t: 3.8, a: [X + 1.6, 1.25, r.z0 + 6.6], b: [X + 1.3, 1.3, r.z0 + 5.8], la: [X, 1.6, r.z0], f: 40, dof: .4, hand: .7, on() { if (d && d.target <= 0) d.toggle(X, r.z0 + 2, 1); AU.play('door_wood', { k: 2, v: 1 }); AU.play('metalhit', { v: .6 }); c.walk(m, X - .1, r.z0 + 3.2, 1.05); c.key(0, [X - 1.4, 2.7, r.z0 + 2.4], [5, 2.9, 1.4], 7); c.key(1, [X + .8, 2.8, r.z0 - 1.2], [.6, .9, 1.4], 7); } },
      { t: 4.2, a: [X - 1.8, 1.5, r.z0 + 8.4], b: [X - 1.8, 1.45, r.z0 + 7.8], la: [X, 1.5, r.z0 + 4.8], f: 38, dof: .6, hand: .7, on() { m.root.position.set(X - .1, 0, r.z0 + 3.0); c.walk(m, X + .1, r.z0 + 6.0, .9); c.key(0, [X - 1.5, 2.8, r.z0 + 6.4], [2.4, 1.4, .7], 7); for (let k = 0; k < 4; k++) AU.play('stepbig', { k: 2, v: .9, d: .2 + k * .95 }); }, up(k, t) { gente[0].look = [0, .2 * k]; void t; }, ev: [[2.6, () => { const a = gente[0]; a.play('stagger', { restart: 1 }); AU.play('flesh', { k: 2, v: 1 }); AU.play('thud', { v: 1, d: .3 }); g.pl.shake = .5; }]], sub: ['Eles saem-lhe da frente.', 2.6, IN] },
      { t: 4.4, a: perto(m, .55, -.12, 1.5), b: perto(m, .28, -.06, 1.15), la: () => head(m, .06), f: [36, 30], dof: 1, hand: .9, on() { m.go = null; m.speed = 0; m.play('idle'); m.root.position.set(X, 0, r.z0 + 5.2); m.root.rotation.y = 0; gente[0].root.visible = false; gente[0].root.position.x = X - 40; c.key(0, [X + 1.3, 2.5, r.z0 + 7.2], [2.5, 1.35, .6], 6); c.key(1, [X - 1.2, 2.6, r.z0 + 3.8], [.5, .9, 1.3], 5); }, up(k) { m.look[0] = Math.sin(k * 9) * .35 * (1 - smooth(.45, .55, k)); }, ev: [[2.1, () => { m.play('scream', { restart: 1 }); AU.play('roar', { v: 1 }); g.pl.shake = .9; }], [2.5, () => title(c, 'A RONDA', 'Primeira noite')]] },
      { t: 2.6, a: () => at(i, 1.0, 1.5, .3), la: () => head(i, .04), f: 28, dof: 1, on() { c.key(0, at(i, 1.5, 2.0, -.9), [2.2, 1.3, .65], 5); c.key(1, at(i, 1.5, 2.2, 2.4), [.5, .8, 1.1], 5); }, sub: ['Senhor… é o senhor da escada?', 2.4, IN] },
    ] };
  },
  // ---------------------------------------------------------------- o Barão dorme
  i_canil(c) {
    const g = c.g, b = g.story.boss, Z = g.zone, r = Z.room.arena, i = c.act('ines', r.x1 - 1.2, Z.door.c_tun.z, -PI / 2); b.a.play('sleep'); const hd = () => head(b.a, 0), f = b.ry;
    return { ex: 1.5, shots: [
      { t: 4.0, a: [r.x1 - 4.4, 1.5, r.z0 + 4.4], b: [r.x1 - 4.0, 1.5, r.z0 + 3.8], la: [r.x1 - 1.4, 1.35, Z.door.c_tun.z], f: 36, dof: .6, on() { c.key(0, [r.x1 - 2.8, 2.4, Z.door.c_tun.z + 1.4], [4.4, 3.2, 2.1], 8); c.walk(i, r.x1 - 2.0, Z.door.c_tun.z, .8); } },
      { t: 6.0, a: [r.cx + 1.6, 2.8, r.z0 + 1.8], b: [r.x0 + 6.8, 1.9, r.z0 + 3.8], la: [b.x + .6, .8, b.z], lb: [b.x, .65, b.z], f: [42, 34], dof: .4, on() { c.key(0, [b.x + 2.2, 3.0, b.z - 1.8], [4.6, 2.6, 1.6], 9); c.key(1, [b.x - 1.6, 2.4, b.z - .6], [.8, 1.9, 2.4], 7); AU.play('growl', { quem: 'barao', k: 3, v: .35, r: .6 }); AU.play('growl', { quem: 'barao', k: 3, v: .4, r: .55, d: 3 }); }, ev: [[1.4, () => title(c, 'BARÃO', 'Protótipo 19')]] },
      { t: 3.4, a: () => { const h = hd(); return [h[0] + Math.sin(f + .7) * 2.3, h[1] + .45, h[2] + Math.cos(f + .7) * 2.3]; }, la: hd, f: 32, dof: .9, on() { c.key(0, [b.x + 1.6, 2.6, b.z - 1.8], [5.5, 3.0, 1.7], 8); c.key(1, [b.x - 1.6, 2.2, b.z - .4], [.8, 1.9, 2.4], 7); } },
      { t: 4.4, a: () => at(i, 1.15, 1.48, .4), b: () => at(i, 1.0, 1.5, .35), la: () => head(i, .04), f: 29, dof: 1, on() { c.key(0, at(i, 1.5, 2.1, -.8), [2.1, 1.35, .8], 5); i.look = [0, .05]; }, sub: [['Sem correr. Sem falar.', 1.9, IN], ['Se ele acordar, acaba aqui.', 2.2, IN]] },
    ] };
  },
  // ---------------------------------------------------------------- a mão pela grade
  i_mordida(c) {
    const g = c.g, Z = g.zone, r = Z.room.celas, w = r.w / 3, x = r.x0 + .55 * w, zn = r.inesPos[1] + 1.05; const h = c.act('zumbi', x, zn - .42, 0, { skin: 2 }), m = c.act('zumbi', r.x0 + 1.5 * w, zn - .55, -.5, { skin: 3 }), i = c.act('ines', x + .22, zn + 1.7, PI); h.look = [0, 0]; const luz = () => { c.key(0, [x + 1.3, 2.1, zn + .9], [2.2, 1.45, .8], 5); c.key(1, [x - .6, 2.4, zn - 1.4], [.35, .7, .8], 5); };
    return { hide: ['i_z1', 'i_z2'], ex: .9, shots: [
      { t: 4.8, a: [x + 2.4, 1.5, zn + 2.4], b: [x + 2.0, 1.45, zn + 2.0], la: [x, 1.3, zn + .1], f: 38, dof: .6, on() { luz(); c.walk(i, x + .14, zn + .62, .95); }, sub: [['Bombeiros. Já passou. Como é que se chama?', 2.8, IN], ['Mário. Tenho sede, menina.', 1.9, 'Homem na cela:']] },
      { t: 4.6, a: perto(h, .32, .02, 1.25), b: perto(h, .24, .02, 1.05), la: () => head(h, .02), f: 32, dof: 1, on() { luz(); }, up(k, t) { h.look = [Math.sin(t * 1.3) * .12, .1]; }, sub: [['A mão pela grade, Sr. Mário. Deixe-me ver esse pulso.', 3, IN], ['A menina cheira a… a…', 1.5, 'Homem na cela:']] },
      { t: 2.8, a: () => at(i, .95, 1.5, 1.2), b: () => at(i, .82, 1.48, 1.1), la: () => { const q = head(i, 0); return [q[0], q[1] - .04, q[2]]; }, f: 32, dof: 1, on() { c.key(0, [x - 1.0, 2.0, zn + .3], [3.0, 1.95, 1.1], 5); i.look = [0, .3]; AU.play('heart', { v: .6 }); AU.play('heart', { v: .8, d: .9 }); }, sub: ['Está gelado. E tem cento e quarenta de pulso.', 2.6, IN] },
      { t: 1.7, a: [x + .75, 1.45, zn + 1.15], b: [x + .60, 1.45, zn + .95], la: [x - .02, 1.42, zn - .15], f: [40, 34], dof: .7, hand: 1.4, on() { luz(); h.alert = 1; h.play('attack', { restart: 1, atkDur: .8 }); AU.play('alert', { k: 3, v: 1 }); }, ev: [[.45, () => { AU.play('flesh', { k: 2, v: 1 }); AU.play('hurtf', { k: 2, v: 1 }); g.pl.shake = .9; g.ef.sangue(x + .08, 1.25, zn + .1, { x: 0, y: .3, z: 1 }, 10); }]] },
      { t: 3.6, a: () => at(i, 1.25, 1.4, .5), b: () => at(i, 1.05, 1.42, .4), la: () => head(i, 0), f: 31, dof: 1, hand: 1, on() { i.go = null; i.root.position.set(x + .5, 0, zn + 1.35); i.root.rotation.y = PI - .3; i.play('stagger', { restart: 1 }); c.key(0, [x - .5, 2.1, zn + .6], [2.1, 1.35, .8], 5); i.look = [0, .35]; AU.play('gasp', { v: .8, r: 1.3 }); }, sub: ['Não. Não, não, não.', 2.6, IN] },
      { t: 8.2, ...vig('CAM 09 · CELAS', [r.x1 - .5, r.h - .35, zn + 2.2], () => [i.root.position.x, 1.0, i.root.position.z], undefined, { f: 60, ex: 1.7 }), on() { i.play('idle'); i.look = [0, .3]; c.key(0, [x + 1, 2.3, zn + 1.4], [1.8, 1.6, 1.4], 6); AU.play('static', { v: .5 }); }, up(k) { i.look = [lerp(0, .5, smooth(.4, .6, k)), lerp(.3, -.3, smooth(.4, .6, k))]; }, sub: [['Domingo, 15. Quatro e dez. Mordida no antebraço esquerdo.', 3.2, DL], ['Obrigada pela corrente, Inês. Agora vamos ver de que é feita.', 3.2, DL], ['Os outros duraram três horas.', 1.8, DL]] },
    ] };
  },
  // ---------------------------------------------------------------- três noites na cela
  i_cela(c) {
    const g = c.g, Z = g.zone, r = Z.room.celas, K = Z.room.corredor, [ix, iz] = r.inesPos, zn = iz + 1.05; const i = c.act('ines', ix, iz, 0); let m, q; const luz = () => { c.key(0, [ix + 1.1, 2.0, zn + .35], [2.0, 1.3, .75], 5); c.key(1, [ix - 1.2, 2.3, iz - 1.0], [.35, .7, .8], 5); };
    return { ex: .85, shots: [
      { t: 4.6, a: [ix - 1.7, 1.45, zn + 1.9], b: [ix - 1.4, 1.45, zn + 1.6], la: [ix, 1.25, zn - .3], f: 36, dof: .7, on() { luz(); AU.play('gate', { v: .8 }); AU.play('locked', { v: 1, d: .8 }); i.look = [0, .25]; }, sub: [['Fechada. A chave, longe do braço.', 2.4, IN], ['Pronto. Já não faço mal a ninguém.', 2, IN]] },
      { t: 6.4, ...vig('CAM 09 · 15-11 · 04:58', [ix + 1.0, r.h - .3, iz + .85], [ix - .1, .8, iz - .1], [ix - .3, .75, iz - .2], { f: 62, ex: 1.8 }), on() { i.play('sit'); i.look = [0, .3]; c.key(0, [ix - .7, 2.3, iz + .7], [1.6, 1.5, 1.4], 5); }, sub: [['Diga-me o seu nome.', 1.7, DL], ['Inês Salgueiro. Mecanográfico quatro mil cento e doze.', 2.9, IN], ['Extraordinário.', 1.4, DL]] },
      { t: 7.0, ...vig('CAM 09 · 15-11 · 23:00', [ix - 3.5, r.h - .35, zn + 2.2], [ix - .6, 1.0, zn + .5], [ix - .4, 1.1, zn + .4], { f: 52, ex: 1.7 }), on() { m = c.act('mutante', ix - 2.6, zn + 1.3, PI / 2); m.alert = 0; c.walk(m, ix - .25, zn + 1.15, .95); c.key(0, [ix - 1.6, 2.4, zn + 1.9], [2.4, 2.1, 1.8], 6); for (let k = 0; k < 3; k++) AU.play('stepbig', { k: 2, v: .5, d: .3 + k * 1.05 }); }, up(k) { if (k > .55) { m.root.rotation.y = lerp(m.root.rotation.y, PI, .06); m.look = [.2, .3]; } i.look = [0, lerp(.3, -.15, smooth(.5, .7, k))]; }, sub: [['Às onze, pára à porta dela. Não toca na grade.', 3.4, DL], ['Só ouve.', 2.2, DL]] },
      { t: 5.8, a: perto(i, .32, .02, .80), b: perto(i, .22, .02, .66), la: () => head(i, .02), f: 30, dof: 1, on() { m.root.position.set(ix - .3, 0, zn + 1.15); m.root.rotation.y = PI; m.go = null; m.play('idle'); c.key(0, [ix + 1.1, 2.0, zn + .35], [1.25, .85, .52], 5); c.key(1, [ix - 1.2, 2.3, iz - 1.0], [.3, .6, .7], 5); AU.play('sing', { k: 2, v: .4, r: 1.3 }); }, sub: [['Leva isto lá para cima, está bem? Ao arquivo.', 2.8, IN], ['É para o meu irmão. Ele é teimoso.', 2.6, IN]] },
      { t: 4.8, ...vig('CAM 07 · ELEVADOR', [K.cx + .9, K.h - .1, K.z1 - 1.2], [K.cx, 1.0, K.cz], [K.cx, 1.1, K.cz], { ns: k => k > .8 ? .9 : 0 }), on() { m.root.position.set(K.cx, 0, K.z1 - 4.4); c.walk(m, K.cx - .1, K.z0 + 1.6, 1.2); c.key(0, [K.cx, 2.4, K.z0 + 4.2], [1.7, 1.5, 1.2], 7); AU.play('mbox', { v: .3, r: .6 }); }, sub: ['Henrique? O que é que levas aí na mão?', 3, DL] },
      { t: 5.2, a: [ix - 1.85, 1.38, zn + 1.85], b: [ix - 1.5, 1.45, zn + 1.6], la: [ix - .05, 1.3, zn], f: 40, dof: .6, on() { m.root.position.x = K.cx - 60; q = c.act('quimze', ix - .15, zn + .75, PI); i.play('idle'); i.look = [0, 0]; luz(); title(c, 'Terça-feira', '17 de Novembro'); }, sub: [['Era o teu turno, parvo.', 2, IN], ['Eu sei. Vim picar o ponto.', 2.2, QZ]] },
    ] };
  },
  // ---------------------------------------------------------------- à saída do túnel
  i_tunel(c) {
    const g = c.g, F = g.story, m = c.act('mutante', -47.6, -24.8, 0), i = c.act('ines', -47.3, -17.6, PI + .05); m.alert = 0; if (F.ines) F.ines.root.visible = true; const q = F.ines;
    return { X: q ? [q] : [], shots: [
      { t: 4.8, a: [-44.6, 1.3, -14.6], b: [-44.9, 1.4, -15.4], la: [-47, 1.4, -18.4], f: 38, dof: .5, on() { c.key(0, [-48.6, 2.6, -15.2], [2.6, 1.6, .85], 7); title(c, 'Terça-feira', '06:50'); }, sub: [['Já se vê o céu.', 1.8, IN], ['Não olhes para trás. Continua a andar.', 2.6, QZ]] },
      { t: 5.6, a: [-46.2, 1.4, -17.4], b: [-46.5, 1.5, -18.6], la: [-47.6, 1.55, -23.4], f: [40, 32], dof: .4, hand: .7, on() { c.walk(m, -47.6, -21.9, .95); c.key(0, [-49.6, 2.3, -20.6], [2.8, 1.5, .75], 7); c.key(1, [-45.4, 2.7, -20.6], [1.0, 1.1, 1.4], 7); for (let k = 0; k < 4; k++) AU.play('stepbig', { k: 2, v: .6 + k * .1, d: .4 + k * 1.05 }); }, sub: ['Veio atrás de nós.', 2.4, QZ] },
      { t: 4.4, a: () => at(i, 1.1, 1.48, .4), b: () => at(i, .95, 1.5, .3), la: () => head(i, .04), f: 29, dof: 1, on() { i.root.position.set(-47.4, g.zone.groundY(-47.4, -18.4), -18.4); c.key(0, [-46.2, 2.2, -19.8], [2.5, 1.5, .8], 6); }, sub: [['Não corras. Ele não vem por mim.', 2.2, IN], ['Ele vem ouvir.', 1.8, IN]] },
    ], end() { g.pl.place(-47.4, -18.6, 0); } };
  },
  i_paz(c) {
    const g = c.g, m = c.act('mutante', -47.6, -21.7, 0), i = c.act('ines', -47.4, -18.7, PI); m.alert = 0; const q = g.story.ines;
    return { X: q ? [q] : [], shots: [
      { t: 6.0, a: [-44.9, 1.5, -20.0], b: [-45.2, 1.5, -20.1], la: [-47.5, 1.5, -20.2], f: 38, dof: .5, on() { c.key(0, [-45.8, 2.5, -18.6], [2.5, 1.5, .8], 7); c.key(1, [-49.6, 2.5, -21.6], [.9, 1.0, 1.4], 7); AU.play('sing', { k: 2, v: .55, r: 1.25 }); }, up(k) { m.look = [0, lerp(-.2, .35, smooth(.3, .8, k))]; } },
      { t: 6.0, a: perto(m, .5, -.08, 1.35), b: perto(m, .3, -.05, 1.1), la: () => head(m, .05), f: 32, dof: 1, on() { c.key(0, [-46.3, 2.4, -20.0], [2.5, 1.45, .75], 6); c.key(1, [-48.8, 2.6, -22.8], [.6, .9, 1.3], 5); }, up(k) { m.look = [Math.sin(k * 5) * .12, lerp(.35, .15, k)]; }, sub: ['Vai para casa. Já fizeste a ronda.', 3.4, IN], ev: [[4.6, () => AU.play('mbox', { v: .3, r: .5 })]] },
      { t: 4.6, a: [-46.2, 1.5, -16.4], b: [-46.4, 1.55, -17.0], la: [-47.6, 1.55, -23.4], f: 36, dof: .4, on() { c.key(0, [-49.6, 2.3, -20.6], [2.6, 1.4, .7], 7); m.root.rotation.y = 0; c.walk(m, -47.6, -25.6, 1.05); }, sub: ['Como é que sabias?', 2.2, QZ] },
      { t: 4.4, a: () => at(i, 1.1, 1.48, -.4), b: () => at(i, .95, 1.5, -.3), la: () => head(i, .04), f: 29, dof: 1, on() { i.root.rotation.y = .3; c.key(0, [-46.0, 2.2, -16.8], [2.6, 1.6, .85], 6); }, sub: ['A mãe ensinou-a aos três.', 3, IN] },
    ] };
  },
};
const N = CENAS_INES; N.i_chegada.need = ['ines']; N.i_entrada.need = ['ines']; N.i_escada.need = ['ines', 'zumbi:1']; N.i_ronda.need = ['ines', 'mutante', 'zumbi:0', 'zumbi:1']; N.i_canil.need = ['ines']; N.i_mordida.need = ['ines', 'zumbi:2', 'zumbi:3']; N.i_cela.need = N.i_tunel.need = N.i_paz.need = ['ines', 'quimze', 'mutante']; void V;
