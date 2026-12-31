// Capítulos VII a IX: os laboratórios, a traição, a última memória do pai, a escolha e os dois finais.
import { AU } from './audio.js';
import { head, at, vig, title } from './planos.js';
import { lerp, smooth } from '../util.js';
import { worldItem } from './icons.js';

const QZ = 'QuimZé:', IN = 'Isaura:', DL = 'Dra. Perpétua:', HV = 'Altifalante:', RO = 'Snape Dog:', IR = 'Isaura (rádio):', VC = 'Vilhena (cassete):', IC = 'Isaura (cassete):', PI = Math.PI;
const frio = [.9, 1.15, 1.5], quente = [2.3, 1.45, .75], verde = [1.0, 1.5, 1.15], rubro = [3.0, .55, .35];
const NOTAS = [392, 329.6, 261.6, 293.7, 196], nota = (i, d = 0, v = .8) => AU.play('mbox', { v, r: NOTAS[i % 5] / 880 * 2, d, jit: 0 });
const caixa = (v = .7, t0 = 0, dt = .5, n = 5) => { for (let i = 0; i < n; i++) nota(i, t0 + i * dt, v); };
const passos = (n, v = .7, t0 = .2, dt = .95) => { for (let i = 0; i < n; i++) AU.play('stepbig', { k: 2, v: v + i * .08, d: t0 + i * dt }); };
// grande plano de um actor: distância, ângulo e luz
const cara = (c, a, o = {}) => { const d = o.d || 1.05, g = o.ang ?? .42, h = o.h ?? 1.55, L = o.l || quente, R = o.r || frio; return { a: () => at(a, d, h, g), b: () => at(a, d * .84, h + .01, g * .8), la: () => head(a, .02), f: o.f || 30, dof: 1, ...o, on() { c.key(0, at(a, 1.5, 2.0, g > 0 ? -.8 : .8), L, 5); c.key(1, at(a, 1.4, 2.3, g > 0 ? 2.5 : -2.5), R, 5); o.on?.(); } }; };
const poe = (a, x, z, ry) => { a.go = null; a.speed = 0; a.root.position.set(x, 0, z); a.root.rotation.y = ry; };
const objecto = (c, k, x, y, z, ry = 0) => { const g = c.g, m = worldItem(k, g.zone.roomAt(x, z), g.zone.day); m.position.set(x, y, z); m.rotation.y = ry; m.traverse(o => { o.matrixAutoUpdate = true; }); g.zone.scene.add(m); c.run.F.push(m); return m; };
const preto = (c, k, a, b) => { c.g.fx.fade = Math.max(c.g.fx.fade, smooth(a, b, k)); };

export const CENAS_CAVE = {
  // ---------------------------------------------------------------- a luz volta e ela vê tudo
  camaras(c) {
    const g = c.g, Z = g.zone, G0 = Z.room.gerador, C0 = Z.room.celas, A0 = Z.room.arena, K = Z.room.corredor, i = g.story.ines, ip = i ? i.root.position : { x: C0.cx, z: C0.cz }, b = g.story.boss; const q = c.act('quimze', g.pl.pos.x, g.pl.pos.z, g.pl.yaw + PI); let m; if (i) i.play('sit'); if (b) b.a.play('sleep');
    return { X: i ? [i] : [], hide: ['cv_s1', 'cv_z1'], shots: [
      { t: 3.6, ...vig('CAM 11 · GERADOR', [G0.x0 + .5, G0.h - .5, G0.z1 - .5], () => [q.root.position.x, 1.0, q.root.position.z]), up(k, t) { q.look = [Math.sin(t * 1.4) * .7, .25 * smooth(.4, .7, k)]; }, sub: [['Luz. Obrigada, Joaquim.', 2.2, DL]] },
      { t: 5.0, ...vig('CAM 09 · CELAS', [ip.x + 1.0, C0.h - .3, ip.z + .85], [ip.x - .1, .75, ip.z - .1], [ip.x - .3, .7, ip.z - .2], { f: 62, ex: 1.8 }), on() { c.key(0, [ip.x - .7, 2.3, ip.z + .7], [1.6, 1.5, 1.4], 5); }, sub: [['A tua irmã está aqui. Ainda sabe como se chama.', 3.6, DL]] },
      { t: 5.2, ...vig('CAM 12 · CANIL', [A0.x0 + .7, A0.h - 1.6, A0.z1 - 7.6], [A0.x0 + 3.4, .4, A0.z1 - 3.2], [A0.x0 + 3.0, .4, A0.z1 - 3.0], { f: 58, ex: 2 }), on() { c.key(0, [A0.x0 + 5.4, 3.2, A0.z1 - 4.4], [2.6, 2.2, 1.9], 9); AU.play('growl', { quem: 'barao', k: 3, v: .4, r: .6, d: .8 }); }, sub: [['No canil há um velho amigo teu. Depois apresento-vos.', 3.8, DL]] },
      { t: 6.4, ...vig('CAM 07 · CORREDOR', [K.cx + .9, K.h - .1, K.z1 - 1.2], [K.cx, 1.0, K.cz], [K.cx, 1.1, K.cz], { ns: k => k > .8 ? .9 : 0 }), on() { m = c.act('mutante', K.cx - .1, K.z0 + 2.4, PI * .5); m.alert = 0; c.key(0, [K.cx, 2.4, K.z0 + 4.2], [1.7, 1.5, 1.2], 7); passos(2, .5); }, up(k) { m.look = [lerp(0, .9, smooth(.45, .7, k)), 0]; }, sub: [['O teu pai também desceu. Não te demores no corredor.', 3.2, DL], ['O laboratório está aberto. Traz-me a flor.', 2.6, DL]] },
    ], end() { if (i) i.play('idle'); } };
  },
  // ---------------------------------------------------------------- a doutora em pessoa
  sangue(c) {
    const g = c.g, l = g.story.cap.leal, q = c.act('quimze', 6.6, 4.5, -PI / 2); poe(l, 4.3, 6.6, PI); l.play('idle'); l.look = [0, .3];
    return { X: [l], ex: 1.05, hide: g.enemies.map(e => e.id), shots: [
      { t: 5.6, a: [2.7, 1.75, 8.3], b: [3.0, 1.65, 7.9], la: [5.6, 1.35, 4.6], f: [42, 36], dof: .5, on() { c.key(0, [4.6, 2.5, 4.4], verde, 6); c.key(1, [6.4, 2.4, 3.2], frio, 6); c.walk(q, 4.7, 4.3, .8); AU.play('step_ladrilho', { v: .3 }); }, sub: [['Entra, Joaquim. Devagar.', 2.2, DL], ['É mais baixa do que a voz.', 2.2, QZ]] },
      { t: 5.6, ...cara(c, l, { h: 1.5, l: verde, on() { l.look = [0, .0]; } }), sub: [['E tu és mais alto do que a ficha.', 2.3, DL], ['Um metro e trinta e dois, da última vez que te medi.', 3, DL]] },
      { t: 3.0, ...cara(c, q, { l: verde, on() { poe(q, 4.6, 4.3, 0); q.play('idle'); q.look = [0, .04]; } }), sub: [['A minha irmã.', 1.6, QZ]] },
      { t: 7.4, ...cara(c, l, { d: .85, ang: -.4, h: 1.5, l: verde }), up(k, t) { l.look = [Math.sin(t * .8) * .12, .1]; }, sub: [['A minha vista esquerda foi-se na terça. A direita vai a caminho.', 3.6, DL], ['Percebes a pressa.', 1.8, DL]] },
      { t: 5.8, a: [4.0, 1.5, 2.9], b: [4.3, 1.45, 3.1], la: [4.95, 1.25, 4.4], f: [36, 32], dof: .8, on() { poe(q, 4.45, 4.35, PI / 2); poe(l, 5.35, 4.35, -PI / 2); l.look = [0, .45]; q.look = [0, .35]; c.key(0, [4.6, 2.4, 3.0], verde, 5); c.key(1, [6.4, 2.4, 5.6], frio, 5); AU.play('glass', { v: .15 }); }, ev: [[2.6, () => AU.play('gasp', { v: .4, r: .9 })]], sub: [['Arregaça a manga.', 1.6, DL], ['Se isto for um truque…', 1.6, QZ], ['Se fosse, já estavas a dormir.', 2, DL]] },
      { t: 6.6, ...cara(c, l, { d: .95, ang: .5, h: 1.48, l: verde, on() { l.look = [0, .2]; } }), sub: [['Um frasco de cada, e agita-se. Faz tu.', 2.8, DL], ['Eu já não acerto com a agulha.', 2.4, DL]] },
    ], end() { poe(l, 4.3, 6.6, PI); l.look = [0, .1]; g.pl.place(4.9, 4.1, PI); } };
  },
  // ---------------------------------------------------------------- «Foram um erro»
  traicao(c) {
    const g = c.g, Z = g.zone, D = Z.door.c_lab, l = g.story.cap.leal, q = c.act('quimze', 4.6, 4.35, .1); poe(l, 4.4, 6.5, PI); l.look = [0, .2]; let s;
    return { X: [l], ex: 1.05, hide: g.enemies.map(e => e.id), shots: [
      { t: 6.0, a: [6.4, 1.35, 5.75], b: [6.0, 1.28, 5.65], la: [4.4, 1.1, 5.4], f: [38, 34], dof: .8, on() { s = objecto(c, 'soro', 4.45, .80, 5.45, .6); c.key(0, [4.4, 1.9, 5.4], verde, 4); c.key(1, [6.2, 2.4, 6.8], frio, 6); AU.play('glass', { v: .2 }); }, sub: [['Vinte e dois anos de trabalho.', 2.2, DL], ['E cabe-me na palma da mão.', 2.2, DL]] },
      { t: 3.4, ...cara(c, q, { l: verde, ang: -.42 }), sub: [['Agora abra a cela.', 2, QZ]] },
      { t: 7.6, a: [3.6, 1.6, 7.3], b: [3.9, 1.55, 6.9], la: () => head(l, -.05), f: [42, 30], dof: .8, on() { s.visible = false; poe(l, 5.4, 6.5, PI / 2); c.walk(l, 6.7, 4.96, .9); poe(q, 4.7, 4.1, 1.2); c.key(0, [5.6, 2.2, 4.0], verde, 5); c.key(1, [6.9, 2.4, 6.6], frio, 5); if (D.target <= 0) { D.lock = null; D.toggle(6, 4.96, 1); } }, up(k, t, dt) { D.update(dt); if (!l.go) { l.root.rotation.y = lerp(l.root.rotation.y, -PI / 2, Math.min(1, dt * 4)); l.play('idle'); } }, sub: [['Compreendes o que está em causa, Joaquim?', 2.6, DL], ['Eu posso salvar milhares de pessoas.', 2.6, DL]] },
      { t: 3.6, ...cara(c, q, { ang: .4, l: verde, on() { poe(q, 5.0, 4.6, PI / 2); } }), sub: [['E as pessoas cá de Valdrava?', 2.4, QZ]] },
      { t: 3.2, ...cara(c, l, { d: .8, ang: -.35, h: 1.5, l: [1.5, 1.5, 1.4], on() { poe(l, 6.75, 4.96, -PI / 2); l.look = [0, 0]; } }), sub: [['Foram um erro.', 2.2, DL]] },
      { t: 5.0, ...cara(c, q, { d: .85, ang: .3, l: quente, f: 28 }), up(k) { q.look = [0, lerp(.12, -.04, smooth(.1, .5, k))]; }, sub: [['Duzentas e doze pessoas não são um erro, caralho.', 4, QZ]] },
      { t: 3.0, a: [4.2, 1.5, 4.2], b: [4.5, 1.5, 4.4], la: [7.3, 1.2, 4.96], f: 40, dof: .5, hand: 1, on() { poe(l, 8.2, 4.96, PI / 2); poe(q, 5.0, 4.8, PI / 2); c.walk(q, 6.6, 4.96, 2.4); D.toggle(6, 4.96, 0); AU.play('door_metal', { v: 1 }); AU.play('locked', { v: 1, d: .7 }); g.pl.shake = .4; }, up(k, t, dt) { D.update(dt); }, sub: [['Perpétua!', 1.2, QZ]] },
      { t: 6.6, a: [2.2, 2.9, 7.8], b: [2.6, 2.7, 7.4], la: [6.2, 1.1, 5.0], f: [46, 40], dof: .2, on() { l.root.visible = false; poe(q, 6.5, 4.96, PI / 2); c.key(0, [4.0, 2.8, 5.0], [.8, 1.7, .7], 8); AU.play('valve', { v: .8 }); AU.play('static', { v: .4 }); AU.play('gasp', { v: .6, d: 3 }); }, up(k, t) { l.root.visible = false; if ((this.gt = (this.gt || 0) + 1) % 3 === 0) for (const [x, z] of [[1.2, 2.2], [6.8, 8.6], [2.0, 8.8]]) g.parts.emit({ x, y: 2.9, z, vy: -.5, vx: Math.random() - .5, vz: Math.random() - .5, l: 5, s: .5, gs: .7, r: .10, gr: .16, b: .07, a: .32, fi: 1 }); }, sub: [['O gás não dói. É como a cantiga do teu pai.', 3, DL], ['Dorme, Joaquim.', 1.8, DL]] },
    ], end() { D.open = D.target = 0; D.pose(); D.sync?.(); g.pl.place(5.6, 4.7, PI / 2); } };
  },
  // ---------------------------------------------------------------- Farrusco
  barao(c, o) {
    const g = c.g, b = o.e, Z = g.zone, r = Z.room.arena; const bx = b.x, bz = b.z, f = b.ry; const q = c.act('quimze', g.pl.pos.x, g.pl.pos.z, Math.atan2(bx - g.pl.pos.x, bz - g.pl.pos.z)); const P = (d, h, a) => [bx + Math.sin(f + a) * d, h, bz + Math.cos(f + a) * d]; const hd = () => head(b.a, 0); b.a.play('sleep');
    return { shots: [
      { t: 6.0, a: [r.x1 - 5, 3.4, r.z0 + 2.4], b: [r.cx + 1.5, 2.4, r.cz - .6], la: [bx + 2, .8, bz], lb: [bx, .7, bz], f: [42, 34], dof: .4, on() { c.key(0, [bx + 2.6, 3.2, bz - 1.8], [.9, .22, .12], 8); c.key(1, [bx - 1.4, 2.4, bz - 1], [.25, .6, .8], 6); AU.play('growl', { quem: 'barao', k: 3, v: .35, r: .6 }); AU.play('growl', { quem: 'barao', k: 3, v: .4, r: .55, d: 3 }); }, sub: [['Lembras-te do Farrusco, Joaquim?', 2.2, DL], ['Ele já não se lembra de ti.', 2.2, DL]] },
      { t: 3.6, a: () => { const h = hd(); return [h[0] + Math.sin(f + .8) * 1.7, h[1] + .15, h[2] + Math.cos(f + .8) * 1.7]; }, la: hd, f: 30, dof: 1, hand: .5, on() { c.key(0, P(3, 2.6, 1.3), [3.6, 1.7, .95], 8); c.key(1, P(2, 2.8, 2.8), [.8, 1.5, 1.9], 7); }, ev: [[1.7, () => { AU.play('step_pedra', { k: 4, v: .6 }); }], [2.2, () => { b.a.play('idle'); b.a.alert = 1; b.a.look = [.5, 0]; AU.play('growl', { quem: 'barao', k: 3, v: .9, r: .8 }); }]] },
      { t: 2.0, a: () => at(q, 1.05, 1.62, .4), la: () => head(q, .05), f: 28, dof: 1, on() { c.key(0, at(q, 1.5, 2.2, -.7), [2.0, .8, .5], 5); }, sub: ['Farrusco. Quieto. Quieto…', 1.8, QZ] },
      { t: 4.4, a: () => { const h = hd(); return [h[0] + Math.sin(f + .3) * 3.4, .5, h[2] + Math.cos(f + .3) * 3.4]; }, b: () => { const h = hd(); return [h[0] + Math.sin(f + .2) * 2.8, .6, h[2] + Math.cos(f + .2) * 2.8]; }, la: hd, f: [40, 34], dof: .7, hand: 1, on() { b.a.look = [0, 0]; c.key(0, P(4, 3.2, .9), [4.6, 2.0, 1.1], 11); c.key(1, P(2.6, 3, 2.9), [1.0, 2.0, 2.6], 8); }, ev: [[.8, () => { b.a.play('scream', { restart: 1 }); AU.play('roar', { quem: 'barao', v: 1, r: .65 }); g.pl.shake = 1; }], [1.6, () => title(c, 'FARRUSCO', 'Protótipo 19')]] },
    ] };
  },
  // ---------------------------------------------------------------- o fim da doutora
  leal_fim(c, o) {
    const g = c.g, b = o.e, Z = g.zone, D = Z.door.c_are; const p = { x: 6.2, z: 14.6 }; if (b?.a) { const v = head(b.a, 0); p.x = v[0]; p.z = v[2]; } const dx = 9.3 - p.x, dz = 13.6 - p.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d; const q = c.act('quimze', p.x + ux * 2.9, p.z + uz * 2.9, Math.atan2(-ux, -uz)); const X0 = 10.0; let m, l, s, t0;
    const luz = () => { c.key(0, [11.6, 2.4, 12.6], quente, 7); c.key(1, [10.0, 2.6, 7.6], rubro, 7); };
    return { ex: 1.4, hide: g.enemies.filter(e => e !== b).map(e => e.id), shots: [
      { t: 5.0, a: [p.x + ux * 1.4 + uz * 2.6, .6, p.z + uz * 1.4 - ux * 2.6], b: [p.x + ux * 1.9 + uz * 2.9, .85, p.z + uz * 1.9 - ux * 2.9], la: [p.x, .55, p.z], f: 38, dof: .7, on() { c.key(0, [p.x + uz * 2 + ux, 2.6, p.z - ux * 2 + uz], [5.2, 2.6, 1.3], 8); c.key(1, [p.x - ux * 2, 2.6, p.z - uz * 2], [1.0, 2.0, 2.5], 8); AU.play('growl', { quem: 'barao', k: 3, v: .4, r: .5 }); AU.play('bell', { v: .4, d: 2 }); }, sub: ['Pronto, Farrusco. Já não dói.', 3, QZ] },
      { t: 4.4, ...cara(c, q, { d: 1.15, ang: -.45, h: 1.58, f: 31, on() { q.look = [.35, .55]; AU.play('drip', { v: .6 }); } }), up(k) { q.look = [.35, lerp(.6, .35, smooth(.4, .8, k))]; }, sub: [['Mordeste-me, velho.', 2.2, QZ]] },
      { t: 6.4, a: [11.7, 1.5, 14.4], b: [11.3, 1.5, 13.9], la: [X0, 1.35, 9.8], f: [40, 33], dof: .5, on() { luz(); D.lock = null; if (D.target <= 0) D.toggle(X0, 12, 1); AU.play('lab', { v: 1 }); l = c.act('leal', X0, 8.0, 0); l.look = [0, .05]; c.walk(l, X0, 10.9, .75); poe(q, 10.2, 14.0, PI); }, up(k, t, dt) { D.update(dt); }, sub: [['Mordeu-te. Que desperdício.', 2.4, DL], ['A que tu travaste em pequeno era outra, Joaquim. Esta é nova.', 3.6, DL]] },
      { t: 6.2, ...cara(c, l || q, {}), a: () => at(l, .95, 1.5, .4), b: () => at(l, .8, 1.5, .32), la: () => head(l, .02), on() { poe(l, X0, 10.9, 0); l.play('idle'); luz(); c.key(0, at(l, 1.4, 1.9, -.8), quente, 5); }, sub: [['Já somos três a precisar disto.', 2.4, DL], ['E isto dá para um.', 1.8, DL]] },
      { t: 5.2, a: [11.0, 1.35, 13.0], b: [10.9, 1.4, 12.7], la: [X0, 1.6, 8.6], f: [38, 34], dof: .5, hand: .7, on() { luz(); passos(4, .6); m = c.act('mutante', X0, 4.6, 0); m.alert = 0; c.walk(m, X0, 8.6, 1.0); for (const q of Z.rooms) q.elec.fl = 1; }, up(k) { l.look = [lerp(0, 1.1, smooth(.45, .65, k)), 0]; }, sub: [['Belmiro.', 1.6, DL], ['Quieto. Fui eu que te mantive vivo.', 2.6, DL]] },
      { t: 6.0, a: [8.5, 1.5, 11.4], b: [8.7, 1.5, 11.1], la: () => head(m, -.15), f: [38, 32], dof: .8, hand: .5, on() { poe(m, X0, 8.7, 0); m.play('idle'); poe(l, X0 + .1, 10.6, PI); l.look = [0, -.2]; c.key(0, [9.0, 2.2, 10.4], quente, 5); c.key(1, [10.2, 2.7, 7.4], rubro, 6); AU.play('sing', { k: 2, v: .5, r: .75 }); nota(4, .3, .5); nota(4, 1.5, .5); }, up(k, t) { m.look = [Math.sin(t * 2.2) * .25 * (1 - smooth(.5, .6, k)), .1]; }, sub: [['Cento e noventa e seis. Ajoelha-te, Belmiro.', 3, DL], ['A nota sozinha não chega.', 2.2, QZ]] },
      { t: 3.2, a: () => { const h = head(m, 0); return [h[0] + .5, h[1] - .15, h[2] + 1.3]; }, b: () => { const h = head(m, 0); return [h[0] + .3, h[1] - .1, h[2] + 1.0]; }, la: () => head(m, .05), f: [36, 28], dof: 1, hand: 1.1, on() { l.root.visible = false; m.look = [0, .1]; c.key(0, [9.0, 2.2, 10.2], quente, 5); c.key(1, [10.2, 2.7, 7.4], rubro, 6); m.play('scream', { restart: 1 }); AU.play('roar', { v: 1 }); g.pl.shake = .9; }, sub: [['Belmiro, sou eu, a Perpétua, sou…', 2, DL]] },
      { t: 3.6, ...cara(c, q, { ang: .4, d: 1.1, hand: 1, on() { poe(q, 10.2, 13.6, PI); q.look = [0, 0]; AU.play('hurtf', { v: .9 }); AU.play('flesh', { k: 2, v: 1, d: .3 }); AU.play('thud', { v: 1, d: .9 }); passos(3, .8, 1.6); } }), up(k) { q.look = [lerp(0, .3, smooth(.15, .3, k)), lerp(0, .15, smooth(.15, .3, k))]; } },
      { t: 5.6, a: [10.7, .22, 13.4], b: [10.55, .2, 13.1], la: [10.1, .1, 11.9], f: [34, 30], dof: 1, on() { luz(); m.root.visible = false; poe(q, 10.35, 13.9, PI); s = objecto(c, 'soro', 10.0, .02, 10.8, 1.2); t0 = objecto(c, 'cartao', 10.25, .02, 11.95, .4); AU.play('glass', { v: .15 }); AU.play('ping', { v: .3, d: .3 }); }, up(k, t) { m.root.visible = false; s.position.z = lerp(10.6, 12.25, 1 - Math.pow(1 - Math.min(1, t / 2.4), 2)); s.rotation.x = t < 2.4 ? t * 9 : 21.6; }, sub: [['«Contenção perdida. A escada abre dentro de quatro minutos.»', 3.4, HV]] },
      { t: 5.0, ...cara(c, q, { ang: -.4, on() { m.root.visible = false; q.look = [0, .1]; c.key(1, [10.2, 2.7, 9.0], rubro, 7); AU.play('boom', { v: .8 }); g.pl.shake = .7; } }), sub: [['O soro. E o cartão dela.', 2, QZ], ['Aguenta, Isaura.', 1.6, QZ]] },
    ], end() { D.open = D.target = 1; D.pose(); D.sync?.(); for (const q of Z.rooms) q.elec.fl = 0; g.pl.place(10.2, 13.4, 0); } };
  },
  // ---------------------------------------------------------------- uma última memória
  pai(c) {
    const g = c.g, Z = g.zone, E = Z.door.c_esc, X = 10.2, q = c.act('quimze', X + .1, 7.4, PI), m = c.act('mutante', X, 2.6, 0); m.alert = 0; const b = objecto(c, 'caixa', X + .1, .9, 6.6, 0); b.visible = false;
    const luz = () => { c.key(0, [X + 1.6, 2.0, 5.8], quente, 5); c.key(1, [X - 1.6, 2.5, 3.6], frio, 6); }; const deles = { a: () => { const p = head(m, 0); return [p[0] + .60, p[1] + .02, p[2] + 1.25]; }, b: () => { const p = head(m, 0); return [p[0] + .46, p[1] + .06, p[2] + 1.05]; }, la: () => head(m, .14), f: [34, 30], dof: 1, hand: .3 };
    return { ex: 1.02, hide: g.enemies.map(e => e.id), shots: [
      { t: 6.4, a: [X + 1.6, 1.5, 8.7], b: [X + 1.4, 1.35, 8.3], la: [X, 1.3, 4.6], f: [42, 36], dof: .5, on() { luz(); c.walk(m, X, 5.0, 1.0); passos(3, .7); caixa(.8, .6, .62); q.look = [0, 0]; } },
      { t: 5.0, a: [X - 1.7, .5, 7.4], b: [X - 1.6, .55, 7.1], la: () => head(m, -.08), f: [44, 38], dof: .8, on() { luz(); poe(m, X, 5.0, 0); m.play('idle'); caixa(.7, .2, .8); }, up(k) { if (k > .2 && m.anim !== 'kneel') { m.play('kneel'); AU.play('thud', { v: .5 }); } m.look = [0, lerp(.1, .45, smooth(.1, .5, k))]; } },
      { t: 3.6, ...cara(c, q, { ang: .4, d: 1.0 }), up(k) { q.look = [0, lerp(.05, .28, smooth(.1, .5, k))]; }, sub: [['Pai?', 2, QZ]] },
      { t: 7.0, ...deles, on() { c.key(0, [X + 1.2, 1.2, 6.4], quente, 5); c.key(1, [X - 1.4, 2.2, 4.4], frio, 6); AU.play('growl', { quem: 'mutante', k: 3, v: .3, r: .85 }); nota(0, 1.4, .3); nota(1, 2.4, .3); }, up(k, t) { m.look = [Math.sin(t * .7) * .06, lerp(.45, .0, smooth(.15, .4, k))]; }, sub: [['A…', 1.8, RO], ['Isaura…', 2.4, RO]] },
      { t: 6.0, a: [X + 1.55, .95, 6.2], b: [X + 1.45, 1.0, 6.1], la: [X, 1.05, 5.9], f: [42, 38], dof: .6, on() { luz(); poe(q, X + .05, 6.55, PI); q.play('kneel'); q.look = [0, -.15]; b.visible = true; b.position.set(X - .35, .004, 5.85); caixa(.45, 1.0, .9); }, up(k) { m.look = [0, .1]; }, sub: [['Eu vou buscá-la.', 2, QZ], ['Prometo.', 1.8, QZ]] },
      { t: 5.6, a: [X - 1.3, 1.55, 7.6], b: [X - 1.2, 1.5, 7.3], la: [X, 1.4, 0], f: [44, 38], dof: .35, hand: .8, on() { c.key(0, [X, 2.6, 1.2], rubro, 8); c.key(1, [X + 1.4, 2.3, 5.6], quente, 5); E.lock = null; if (E.target <= 0) E.toggle(X, 2, 1); AU.play('door_metal', { v: 1 }); AU.play('alert', { k: 3, v: 1 }); AU.play('alert', { k: 3, v: .8, d: .7 }); for (const [x, z, s] of [[X - .3, -1.0, 2], [X + .5, -1.7, 4], [X - .1, -2.4, 6]]) { const a = c.act('zumbi', x, z, 0, { skin: s }); a.alert = 1; c.walk(a, x * .9 + 1.0, 2.2, 1.1); } }, up(k, t, dt) { E.update(dt); if (k > .30 && m.anim === 'kneel') { m.play('idle'); m.root.rotation.y = PI; m.alert = 1; } }, ev: [[2.6, () => { m.play('scream', { restart: 1 }); AU.play('roar', { v: 1 }); g.pl.shake = .7; }]] },
      { t: 4.4, a: () => { const p = head(m, 0); return [p[0] + .7, p[1] + .05, p[2] + 1.2]; }, b: () => { const p = head(m, 0); return [p[0] + .55, p[1] + .08, p[2] + 1.0]; }, la: () => head(m, .06), f: [34, 30], dof: 1, hand: .6, on() { m.play('idle'); m.root.rotation.y = PI; c.key(0, [X + 1.2, 2.0, 6.2], quente, 5); c.key(1, [X, 2.6, 2.4], rubro, 7); }, up(k) { m.look = [lerp(0, 1.25, smooth(.1, .35, k)) * (1 - smooth(.75, .95, k)), .05]; }, sub: [['Vai…', 2.2, RO]] },
      { t: 5.0, ...cara(c, q, { ang: -.4, d: 1.1, on() { poe(q, X + .4, 6.9, PI); q.play('idle'); q.look = [0, -.05]; } }), sub: [['Obrigado, pai.', 2.4, QZ]] },
    ], end() { E.open = E.target = 0; E.pose(); E.sync?.(); g.pl.place(11.4, 6.2, -PI / 2); } };
  },
  // ---------------------------------------------------------------- ainda estou aqui
  cela(c) {
    const g = c.g, i = g.story.ines, ip = i.root.position, zn = ip.z + 1.05; const q = c.act('quimze', ip.x - .1, zn + .75, PI); i.play('idle'); i.root.rotation.y = 0; i.look = [0, 0]; const luz = () => { c.key(0, [ip.x + 1.0, 2.0, zn + .4], [2.0, 1.35, .85], 5); c.key(1, [ip.x - 1.2, 2.3, zn - 1.6], [.35, .7, .8], 5); }; const X = 17.0, Zc = 5.9; const dois = () => { c.key(0, [X + .6, 2.2, Zc - 1.1], quente, 5); c.key(1, [X - 1.4, 2.3, Zc + 1.0], frio, 5); };
    return { X: [i], ex: .95, shots: [
      { t: 4.4, a: [ip.x - 2.4, 1.4, zn + 2.0], b: [ip.x - 1.6, 1.45, zn + 1.7], la: [ip.x, 1.3, zn], f: [38, 34], dof: .6, on() { luz(); c.walk(i, ip.x, zn - .45, .7); }, sub: [['Demoraste, seu cabrão.', 2.4, IN]] },
      { t: 3.4, a: () => { const h = head(i, .03); return [h[0] + .7, h[1] + .04, h[2] + .4]; }, la: () => head(q, .04), f: 32, dof: 1, on() { i.go = null; i.play('idle'); c.key(0, [ip.x - 1.2, 2.1, zn - .1], [2.1, 1.3, .75], 5); c.key(1, [ip.x + 1.2, 2.2, zn + 2.2], [.4, .75, .9], 5); }, sub: [['Também gosto muito de ti.', 2.2, QZ]] },
      { t: 7.4, a: [X - 1.9, 1.5, Zc + .9], b: [X - 1.6, 1.5, Zc + .75], la: [X, 1.42, Zc], f: [38, 33], dof: .7, on() { AU.play('gate', { v: .7 }); poe(i, X + .45, Zc, -PI / 2); i.play('idle'); poe(q, X - .4, Zc, PI / 2); dois(); }, sub: [['Ele parava à minha porta. A noite toda. Só a ouvir.', 3, IN], ['Eu sei. Está ali fora, a segurar-nos a escada.', 3, QZ]] },
      { t: 6.0, ...cara(c, i, { d: .9, ang: .42, h: 1.48, on() { i.look = [0, .02]; } }), sub: [['Estás a apertar os olhos.', 2, IN], ['Dói-te a luz, Quim.', 2, IN]] },
      { t: 4.8, ...cara(c, q, { d: .95, ang: -.4, on() { q.look = [0, .12]; } }), up(k) { q.look = [lerp(0, -.2, smooth(.1, .3, k)), .15]; }, sub: [['O Farrusco mordeu-me.', 2, QZ], ['Isto é uma dose.', 1.8, QZ]] },
      { t: 3.4, ...cara(c, i, { d: .85, ang: -.35, h: 1.48, on() { i.look = [0, .25]; } }), up(k) { i.look = [0, lerp(.3, 0, smooth(.4, .7, k))]; }, sub: [['Uma.', 1.8, IN]] },
      { t: 5.4, a: [X, 1.45, Zc + 1.9], b: [X, 1.45, Zc + 1.6], la: [X, 1.4, Zc], f: [34, 30], dof: .7, on() { i.look = [0, 0]; q.look = [0, .05]; dois(); }, sub: [['Então cala-te e ouve, que eu já decidi.', 2.6, IN], ['Também eu.', 1.6, QZ]] },
    ], end() { poe(i, X + .45, Zc, -PI / 2); g.pl.place(X - .5, Zc, -PI / 2); } };
  },
  // ---------------------------------------------------------------- A: o soro para ela
  soro_ines(c) {
    const g = c.g, i = g.story.ines, X = 17.0, Zc = 5.9, q = c.act('quimze', X - .3, Zc, PI / 2); poe(i, X + .45, Zc, -PI / 2); i.play('idle'); const dois = () => { c.key(0, [X + .6, 2.2, Zc - 1.1], quente, 5); c.key(1, [X - 1.4, 2.3, Zc + 1.0], frio, 5); };
    return { X: [i], ex: .95, shots: [
      { t: 6.2, a: [X - .1, 1.56, Zc + 1.95], b: [X + .05, 1.55, Zc + 1.75], la: [X + .08, 1.46, Zc], f: [36, 33], dof: .8, on: dois, sub: [['Estica o braço.', 1.8, QZ], ['Tu ainda tens tempo. Eu já não. Não faças contas de herói.', 3.4, IN]] },
      { t: 4.6, ...cara(c, q, { d: .95, ang: -.38, on() { q.look = [0, .1]; } }), sub: [['Ontem fizeste o meu turno. Estica o braço.', 3.4, QZ]] },
      { t: 6.4, ...cara(c, i, { d: .82, ang: .36, h: 1.48, on() { AU.play('gasp', { v: .7, r: 1.3, d: .5 }); AU.music(null); } }), up(k, t) { i.look = [Math.sin(t * 11) * .04 * (1 - k), lerp(.3, -.05, smooth(.2, .7, k))]; }, sub: [['Está tudo… tão… calado.', 3.6, IN]] },
      { t: 6.6, a: [X + 1.4, 1.5, Zc - 1.0], b: [X + 1.2, 1.5, Zc - .9], la: [X - .1, 1.4, Zc], f: [36, 31], dof: .8, on() { c.key(0, [X - .6, 2.1, Zc - 1.0], quente, 5); c.key(1, [X + 1.0, 2.3, Zc + 1.2], frio, 5); i.look = [0, 0]; }, sub: [['E tu?', 1.4, IN], ['Eu ainda tenho de ir fechar uma porta. Anda.', 3, QZ]] },
    ], end() { poe(i, X + .45, Zc, -PI / 2); g.pl.place(X - .3, Zc, PI / 2); } };
  },
  // ---------------------------------------------------------------- B: o soro para ele
  soro_quim(c) {
    const g = c.g, i = g.story.ines, X = 17.0, Zc = 5.9, q = c.act('quimze', X - .3, Zc, PI / 2); poe(i, X + .45, Zc, -PI / 2); i.play('idle'); const dois = () => { c.key(0, [X + .6, 2.2, Zc - 1.1], quente, 5); c.key(1, [X - 1.4, 2.3, Zc + 1.0], frio, 5); };
    return { X: [i], ex: .95, shots: [
      { t: 6.0, ...cara(c, q, { d: .95, ang: -.38, on() { q.look = [0, .22]; } }), sub: [['Se morrermos os dois, ninguém vai saber o que aconteceu aqui.', 4.4, QZ]] },
      { t: 6.0, ...cara(c, i, { d: .85, ang: .38, h: 1.48, on() { i.look = [0, .04]; } }), sub: [['Eu sei. Era isso que eu te ia dizer.', 2.6, IN], ['Dá cá. Eu é que sei dar injecções.', 2.6, IN]] },
      { t: 5.4, a: [X - .1, 1.56, Zc + 1.95], b: [X + .05, 1.55, Zc + 1.75], la: [X + .08, 1.44, Zc], f: [36, 32], dof: .8, on() { dois(); AU.play('gasp', { v: .6, r: .9, d: 1.2 }); AU.music(null); i.look = [0, .35]; }, sub: [['Leva o meu caderno. Estão lá os nomes todos.', 3.2, IN]] },
      { t: 6.6, a: [X + 1.4, 1.5, Zc - 1.0], b: [X + 1.2, 1.5, Zc - .9], la: [X - .1, 1.4, Zc], f: [36, 31], dof: .8, on() { c.key(0, [X - .6, 2.1, Zc - 1.0], quente, 5); c.key(1, [X + 1.0, 2.3, Zc + 1.2], frio, 5); i.look = [0, 0]; }, sub: [['Saímos os dois.', 1.8, QZ], ['Saímos. Mas se eu te chamar duas vezes, não me respondas.', 3.6, IN]] },
    ], end() { poe(i, X + .45, Zc, -PI / 2); g.pl.place(X - .3, Zc, PI / 2); } };
  },
  // ---------------------------------------------------------------- A: a porta de segurança
  porta_fim(c) {
    const g = c.g, Z = g.zone, D = Z.door.c_tun, z = D.z, i = g.story.ines, q = c.act('quimze', 16.6, z - .3, PI / 2); poe(i, 17.2, z + .3, PI / 2);
    return { X: [i], ex: 1.75, hide: g.enemies.map(e => e.id), shots: [
      { t: 5.0, a: [14.0, 1.6, z + 1.9], b: [14.5, 1.55, z + 1.6], la: [18.3, 1.3, z], f: [42, 36], dof: .4, on() { D.lock = null; if (D.target <= 0) D.toggle(16, z, 1); AU.play('gate', { v: 1 }); c.key(0, [16.6, 2.6, z + 1.6], quente, 7); c.key(1, [19.6, 2.0, z], [1.6, 1.5, 1.3], 7); }, ev: [[1.6, () => { i.go = { x: 20.4, z: z + .1, sp: 2.6 }; }]], up(k, t, dt) { D.update(dt); anda(i, dt); }, sub: [['Vejo luz ao fundo! Anda!', 2.4, IN]] },
      { t: 4.6, ...cara(c, q, { ang: .4, d: 1.1, on() { poe(q, 17.3, z, PI / 2); q.look = [0, .05]; } }), up(k) { q.look = [lerp(0, -.5, smooth(.3, .5, k)) * (1 - smooth(.7, .9, k)), .05]; }, ev: [[3.2, () => AU.play('sw', { v: 1 })]] },
      { t: 5.4, a: [15.8, 1.5, z - 1.5], b: [16.1, 1.5, z - 1.2], la: [18.1, 1.3, z], f: [40, 34], dof: .5, hand: .7, on() { poe(i, 19.8, z, -PI / 2); i.play('idle'); i.go = { x: 18.95, z, sp: 2.4 }; D.toggle(16, z, 0); AU.play('gate', { v: 1, r: .9 }); poe(q, 17.4, z, PI / 2); c.key(0, [16.8, 2.4, z + 1.2], quente, 6); c.key(1, [19.6, 2.0, z], [1.6, 1.5, 1.3], 7); }, up(k, t, dt) { D.update(dt); anda(i, dt); }, ev: [[3.6, () => { AU.play('knock', { v: 1 }); AU.play('knock', { v: 1, d: .5 }); }]], sub: [['Não. Quim, não! Abre isto!', 3, IN]] },
      { t: 6.0, ...cara(c, q, { ang: -.36, d: .95, on() { D.open = D.target = 0; D.pose(); poe(q, 17.6, z, PI / 2); q.look = [0, .12]; } }), sub: [['Agora é a minha vez de fazer o teu turno.', 4, QZ]] },
      { t: 6.4, a: [20.6, 1.4, z + .7], b: [20.2, 1.4, z + .5], la: () => head(i, -.02), f: [36, 30], dof: .9, on() { poe(i, 18.95, z, -PI / 2); i.play('idle'); i.look = [0, .3]; c.key(0, [20.4, 1.9, z - .5], [2.2, 1.7, 1.2], 6); c.key(1, [18.9, 2.2, z + .8], rubro, 4); AU.play('knock', { v: .8 }); }, up(k) { i.look = [0, lerp(.1, .45, smooth(.2, .6, k))]; }, sub: [['Seu cabrão.', 2, IN], ['Vai pela mata até à estrada. E não olhes para trás.', 3.6, QZ]] },
    ], end() { D.open = D.target = 0; D.pose(); D.sync?.(); g.pl.place(16.8, z, PI / 2); } };
  },
  // ---------------------------------------------------------------- A: o último turno
  fim_a(c) {
    const g = c.g, Z = g.zone, E = Z.door.c_esc, X = 8.74, q = c.act('quimze', X, 8.2, 0), m = c.act('mutante', 10.4, 6.3, PI); m.alert = 0; let b; const G = [];
    return { ex: 1.0, hide: g.enemies.map(e => e.id), shots: [
      { t: 7.4, a: [10.6, 1.5, 7.2], b: [10.2, 1.5, 7.4], la: () => head(q, -.05), f: [38, 32], dof: .8, on() { AU.music(null); c.key(0, [9.4, 1.7, 8.6], [1.0, 2.0, 1.2], 5); c.key(1, [10.8, 2.3, 6.4], quente, 5); AU.play('static', { v: .6 }); q.look = [0, .15]; }, sub: [['Daqui Quim Salgueiro, Bombeiros de Valdrava.', 3, QZ], ['Se me estão a ouvir, venham. É aqui que o barulho acaba.', 3.6, QZ]] },
      { t: 6.6, a: [9.0, 2.2, 6.6], b: [9.2, 2.0, 6.0], la: [10.2, 1.2, 0], f: [44, 38], dof: .25, on() { E.lock = null; if (E.target <= 0) E.toggle(10, 2, 1); AU.play('door_metal', { v: .9 }); c.key(0, [10.2, 2.6, 1.0], rubro, 8); c.key(1, [11.4, 2.4, 4.8], quente, 6); [[9.9, -.8, 2], [10.5, -1.3, 4], [10.1, -2.0, 6], [10.6, -2.7, 0], [9.9, -3.3, 2], [10.3, -4.0, 4]].forEach(([x, z, s], n) => { const a = c.act('zumbi', x, z, 0, { skin: s }); a.alert = 0; G.push(a); c.walk(a, 8.6 + (n % 3) * 1.4, 1.4 + (n / 3 | 0) * 1.5, .55); }); AU.play('moan', { k: 6, v: .5 }); AU.play('moan', { k: 6, v: .4, d: 2.2 }); }, up(k, t, dt) { E.update(dt); } },
      { t: 7.0, a: [12.4, .8, 9.0], b: [12.1, .85, 8.8], la: [9.9, 1.05, 6.8], f: [47, 42], dof: .6, on() { poe(m, 10.35, 6.6, .3); m.play('kneel'); m.look = [.3, .4]; poe(q, 9.5, 7.7, PI * .75); q.play('sit'); q.look = [-.3, .2]; b = objecto(c, 'caixa', 10.1, .004, 7.75, .5); G.forEach((a, n) => { poe(a, 8.4 + (n % 3) * 1.35, 2.6 + (n / 3 | 0) * 1.3, 0); a.play('kneel'); }); c.key(0, [10.6, 1.0, 8.6], quente, 5); c.key(1, [10.2, 2.7, 3.4], rubro, 6); caixa(.8, .8, .75); }, sub: [['Senta-te, pai. Já podes parar.', 3, QZ]] },
      { t: 8.4, ...cara(c, q, { d: 1.05, ang: .5, h: .82, on() { AU.play('static', { v: .4 }); q.look = [0, -.05]; } }), sub: [['Quim. Estou cá fora.', 2.2, IR], ['Já se vê o dia?', 2, QZ], ['Já.', 1.4, IR], ['Então está feito.', 2, QZ]] },
      { t: 6.6, a: [10.9, .3, 8.7], b: [10.7, .28, 8.5], la: [10.1, .12, 7.75], lb: [10.0, .5, 7.0], f: [36, 32], dof: 1, on() { q.root.visible = true; c.key(0, [10.6, .8, 8.6], quente, 4); caixa(.8, 1.2, 1.0, 4); }, up(k) { g.fx.sat = 1 - .5 * k; }, sub: [['Obrigada, mano.', 2.6, IR]] },
      { t: 5.0, a: [11.2, 1.7, 8.9], b: [11.5, 2.2, 9.1], la: [10.0, .8, 6.0], f: [44, 48], dof: .2, on() { c.key(0, (k => [10.6, .8, 8.6])(0), k => quente.map(v => v * (1 - smooth(.1, .7, k))), 5); c.key(1, [10.2, 2.7, 3.4], k => rubro.map(v => v * (1 - smooth(.0, .6, k))), 6); nota(4, 3.0, .9); }, up(k) { preto(c, k, .25, .6); } },
    ], end() { g.fx.sat = 1; g.fx.fade = 1; } };
  },
  // ---------------------------------------------------------------- A: meses depois
  memorial(c) {
    const g = c.g, i = c.act('ines', 3.2, 11.0, PI + .3); let h; const sol = [2.0, 1.75, 1.35]; AU.music('fim');
    return { shots: [
      { t: 7.4, a: [-4.4, 3.4, 13.0], b: [-2.9, 2.4, 11.4], la: [.3, 1.5, 3.4], f: [44, 36], dof: .15, on() { title(c, 'Valdrava', 'Domingo, 14 de Março de 1999'); AU.play('bell', { v: .35, d: 1 }); AU.play('bird', { v: .4, d: 2 }); c.walk(i, .6, 7.4, .9); } },
      { t: 6.6, a: [2.6, 1.35, 6.5], b: [-.9, 1.4, 6.5], la: [2.0, 1.25, 4.7], lb: [-1.6, 1.25, 4.7], f: 32, dof: .8, lin: 1, on() { poe(i, 4.5, 9.6, PI); AU.play('bird', { v: .3, d: 1.2 }); }, sub: [['Duzentos e doze.', 2.4, IN], ['E mais um.', 2, IN]] },
      { t: 6.0, a: () => at(i, 1.15, 1.48, .45), b: () => at(i, .95, 1.5, .36), la: () => head(i, .02), f: 30, dof: 1, on() { poe(i, .2, 6.1, PI); i.play('idle'); c.key(0, [-1.2, 2.2, 4.9], sol, 5); }, up(k) { i.look = [0, lerp(.05, .35, smooth(.2, .6, k))]; }, sub: [['Picaste o ponto por mim, parvo.', 3, IN]] },
      { t: 6.4, a: [1.5, 1.0, 6.4], b: [1.2, .92, 6.0], la: [.2, .72, 4.75], f: [34, 28], dof: 1, on() { h = g.story.cap?.capa; if (h) h.visible = true; poe(i, .2, 6.6, PI); i.look = [0, .4]; AU.play('knock', { v: .35, r: 1.3 }); c.key(0, [1.4, 2.0, 5.8], sol, 5); }, ev: [[2.6, () => AU.play('step_pedra', { k: 4, v: .4 })]] },
      { t: 9.0, a: () => at(i, 1.3, 1.5, -.35), b: () => at(i, .8, 1.52, -.2), la: () => head(i, .02), f: [32, 26], dof: 1, on() { poe(i, 1.4, 8.4, .4); i.play('idle'); c.key(0, [2.4, 2.2, 9.8], sol, 5); AU.play('bell', { v: .4 }); AU.play('bird', { v: .5, d: .6 }); AU.play('crow', { v: .3, d: 1.8 }); }, up(k) { i.look = [0, lerp(.1, -.18, smooth(.2, .5, k))]; AU.apaga?.(1 - smooth(.15, .62, k)); g.fx.sat = 1 - .55 * smooth(.2, .7, k); preto(c, k, .82, 1); } },
      { t: 6.0, a: [0, 6, 30], la: [0, 6, 0], f: 30, dof: 0, on() { i.root.visible = false; title(c, 'FIM', 'O Último Turno'); }, up() { g.fx.fade = 1.3; } },
    ], end() { AU.apaga?.(1); g.fx.sat = 1; g.fx.fade = 1; } };
  },
  // ---------------------------------------------------------------- B: ela chama duas vezes
  vira(c) {
    const g = c.g, i = g.story.ines, x = g.pl.pos.x, z = g.pl.pos.z, dx = i.root.position.x - x, dz = i.root.position.z - z, a0 = Math.hypot(dx, dz) > .5 ? Math.atan2(dx, dz) : PI; const ix = x + Math.sin(a0) * 2.6, iz = z + Math.cos(a0) * 2.6; const y = Z => g.zone.groundY(ix, iz) + (Z || 0); const q = c.act('quimze', x, z, a0 + PI); i.go = null; i.speed = 0; i.root.position.set(ix, y(), iz); i.root.rotation.y = a0 + PI; i.play('idle'); let n; const sol = [2.6, 1.7, 1.0], az = [.7, .8, 1.1];
    const dela = (d, ang, o = {}) => ({ a: () => at(i, d, 1.5, ang), b: () => at(i, d * .85, 1.5, ang * .85), la: () => head(i, .02), f: 30, dof: 1, on() { c.key(0, at(i, 1.5, 2.1, -.8), sol, 5); c.key(1, at(i, 1.4, 2.3, 2.5), az, 5); }, ...o });
    return { X: [i], shots: [
      { t: 5.0, a: () => at(i, 3.6, 1.5, .5), b: () => at(i, 3.0, 1.5, .42), la: () => [(ix + x) / 2, 1.3 + y(), (iz + z) / 2], f: [40, 35], dof: .5, on() { q.root.rotation.y = a0 + PI; AU.music(null); }, sub: [['Quim.', 1.6, IN], ['Quim.', 1.6, IN]] },
      dela(1.0, .4, { t: 6.4, up(k, t) { i.look = [Math.sin(t * 1.4) * .2, -.05]; }, sub: [['Estou a ouvir o mar.', 2.4, IN], ['Está tão alto.', 2, IN]] }),
      { t: 5.0, a: () => at(q, 1.05, 1.57, .4), b: () => at(q, .9, 1.58, .32), la: () => head(q, .02), f: 29, dof: 1, on() { q.root.rotation.y = a0; c.key(0, at(q, 1.5, 2.1, -.8), sol, 5); c.key(1, at(q, 1.4, 2.3, 2.5), az, 5); }, sub: [['O mar fica a duzentos quilómetros, Isaura.', 3.4, QZ]] },
      dela(.85, -.35, { t: 5.6, up(k) { i.look = [0, lerp(0, .4, smooth(.6, .9, k))]; }, sub: [['Então vira-te para lá.', 2, IN], ['Não quero que vejas.', 2.2, IN]] }),
      { t: 3.0, a: () => at(i, 1.8, .9, .6), b: () => at(i, 1.6, .9, .5), la: () => head(i, -.05), f: 36, dof: .8, hand: .9, on() { i.play('kneel'); AU.play('gasp', { v: .9, r: 1.3 }); AU.play('heart', { v: .9 }); AU.play('heart', { v: 1, d: .7 }); AU.play('heart', { v: 1, d: 1.2 }); c.key(0, at(i, 1.5, 2.1, -.8), sol, 5); } },
      { t: 3.6, a: () => at(n || i, 1.15, 1.45, .3), b: () => at(n || i, .8, 1.48, .2), la: () => head(n || i, .02), f: [34, 26], dof: 1, hand: 1.2, on() { i.root.visible = false; n = c.act('zines', ix, iz, a0 + PI); n.alert = 1; n.play('idle'); c.key(0, at(n, 1.5, 2.1, -.8), [3.0, 1.6, .9], 5); c.key(1, at(n, 1.4, 2.3, 2.5), az, 5); }, up() { i.root.visible = false; }, ev: [[1.0, () => { n.play('scream', { restart: 1 }); AU.play('shriek', { v: 1.2, r: 1.25 }); g.pl.shake = .8; }]], sub: [['Quim? Estás aí?', 1.8, 'Isaura?:']] },
    ], end() { i.root.visible = false; g.pl.yaw = a0 + PI; } };
  },
  vira_fim(c, o) {
    const g = c.g, e = o.e, p = head(e.a, 0), gy = g.zone.groundY(p[0], p[2]); const q = c.act('quimze', p[0] + 1.0, p[2] + .6, Math.atan2(-1.0, -.6)); q.play('kneel'); const sol = [2.8, 1.8, 1.0], az = [.7, .8, 1.1]; let b; const L = () => { c.key(0, [p[0] + 2.0, gy + 2.0, p[2] - .8], sol, 6); c.key(1, [p[0] - 1.4, gy + 2.2, p[2] + 1.6], az, 6); };
    return { shots: [
      { t: 5.4, a: [p[0] + 3.2, gy + 2.2, p[2] + 3.0], b: [p[0] + 2.7, gy + 1.7, p[2] + 2.6], la: [p[0] + .3, gy + .5, p[2] + .2], f: [42, 36], dof: .4, on() { AU.music(null); L(); q.look = [0, .45]; AU.play('bird', { v: .25, d: 2 }); } },
      { t: 6.4, a: () => at(q, 1.0, 1.02, .5), b: () => at(q, .85, 1.04, .4), la: () => head(q, .0), f: 30, dof: 1, on() { L(); c.key(0, at(q, 1.4, 1.5, -.8), sol, 5); q.look = [0, .3]; }, sub: [['Já acabou o turno, mana.', 2.6, QZ], ['Dorme.', 2, QZ]] },
      { t: 7.4, a: [p[0] + 1.3, gy + .32, p[2] - .9], b: [p[0] + 1.1, gy + .30, p[2] - .75], la: [p[0] + .55, gy + .12, p[2] + .1], f: [36, 32], dof: 1, on() { L(); b = objecto(c, 'caixa', p[0] + .55, gy + .01, p[2] + .1, .8); caixa(.85, .8, .95); } },
      { t: 7.0, a: [p[0] + 3.0, gy + 1.6, p[2] + 2.8], b: [p[0] + 4.4, gy + 4.6, p[2] + 5.2], la: [p[0] + .3, gy + .5, p[2]], lb: [p[0] - 3, gy + 3.5, p[2] - 12], f: [38, 46], dof: .1, on() { L(); AU.play('bell', { v: .4, d: 1.5 }); }, up(k) { preto(c, k, .7, 1); }, sub: [['Duzentos e treze.', 3, QZ]] },
    ], end() { g.fx.fade = 1; } };
  },
  // ---------------------------------------------------------------- B: a cassete
  lar(c) {
    const g = c.g, X = -5.2, q = c.act('quimze', X, 4.05, PI); q.play('sit'); const mz = [X, .56, 2.7]; const luz = () => { c.key(0, [X + 1.2, 1.4, 2.4], quente, 5); c.key(1, [X - 1.8, 2.4, 1.2], frio, 5); }; let b;
    return { ex: 1.15, shots: [
      { t: 9.0, a: [-2.7, 1.7, 1.6], b: [-3.2, 1.55, 1.9], la: [X - .6, .9, 3.6], f: [44, 38], dof: .4, on() { title(c, 'A casa do caminho velho', 'Março de 1999'); luz(); AU.play('static', { v: .25 }); q.look = [.2, .1]; }, sub: [['O inquérito concluiu que se tratou de um acidente biológico, com origem natural.', 4.6, 'Rádio:'], ['Não há responsáveis a apontar.', 2.4, 'Rádio:']] },
      { t: 4.6, ...cara(c, q, { d: 1.0, ang: .45, h: .98, on() { q.look = [0, .15]; AU.play('sw', { v: .8 }); } }), sub: [['«Joaquim, Maio de 79.»', 2.6, QZ]] },
      { t: 9.6, a: [X + .9, .95, 2.05], b: [X + .7, .9, 2.15], la: mz, f: [34, 30], dof: 1, on() { luz(); AU.play('mag_in', { v: .5 }); AU.play('sw', { v: .8, d: .5 }); AU.play('static', { v: .2, d: .7 }); }, sub: [['Diz qualquer coisa para o gravador, Joaquim.', 2.8, VC], ['Ele não ouve, pai! Ele não ouve!', 2.4, IC], ['Já ouve, filha.', 2, VC], ['Já ouve.', 1.8, VC]] },
      { t: 8.0, ...cara(c, q, { d: .95, ang: -.42, h: 1.0, on() { q.look = [0, .3]; caixa(.55, .6, .8, 10); } }), up(k) { q.look = [0, lerp(.32, .12, smooth(.3, .8, k))]; }, ev: [[6.6, () => AU.play('sw', { v: 1 })]] },
      { t: 5.0, a: [X + 1.3, 1.1, 1.6], b: [X + 1.1, 1.05, 1.7], la: [X, .75, 3.6], f: [40, 37], dof: .6, on() { luz(); q.look = [0, .2]; } },
      { t: 9.0, ...cara(c, q, { d: 1.05, ang: .1, h: 1.0, f: [30, 24], on() { q.look = [0, .2]; caixa(.5, 1.2, 1.1, 5); caixa(.6, 6.9, 1.1, 2); } }), up(k) { q.look = [Math.sin(k * 5) * .25 * smooth(.25, .4, k), lerp(.2, -.12, smooth(.2, .4, k))]; preto(c, k, .84, 1); } },
      { t: 7.0, a: [X, 1.4, 1.6], la: [X, 1.2, 4], f: 30, dof: 0, on() { title(c, 'FIM', 'O Sobrevivente'); caixa(.6, .2, 1.1, 5); }, up() { g.fx.fade = 1.3; } },
    ], end() { g.fx.fade = 1; } };
  },
};
// os actores que não são da cena (X) também andam
function anda(a, dt) { if (!a.go) return; const p = a.root.position, dx = a.go.x - p.x, dz = a.go.z - p.z, d = Math.hypot(dx, dz); if (d < .12) { a.go = null; a.speed = 0; a.play('idle'); return; } a.speed = a.go.sp; p.x += dx / d * Math.min(d, a.speed * dt); p.z += dz / d * Math.min(d, a.speed * dt); a.root.rotation.y = Math.atan2(dx, dz); a.play(a.speed > 1.7 ? 'run' : 'walk'); }
const need = { camaras: ['quimze', 'ines', 'mutante'], sangue: ['quimze', 'leal'], traicao: ['quimze', 'leal'], barao: ['quimze'], leal_fim: ['quimze', 'leal', 'mutante'], pai: ['quimze', 'mutante', 'zumbi:0', 'zumbi:2'], cela: ['quimze', 'ines'], soro_ines: ['quimze', 'ines'], soro_quim: ['quimze', 'ines'], porta_fim: ['quimze', 'ines'], fim_a: ['quimze', 'mutante', 'zumbi:0', 'zumbi:2'], memorial: ['ines'], vira: ['quimze', 'ines', 'zines'], vira_fim: ['quimze', 'zines'], lar: ['quimze'] };
for (const k in need) CENAS_CAVE[k].need = need[k];
