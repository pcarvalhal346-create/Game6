// Cenas cinematográficas em tempo real: planos de câmara, actores, luz própria, legendas e «Saltar».
import * as THREE from 'three';
import { G } from '../gfx/materials.js';
import { Actor, loadMonsters } from '../models/monsters.js';
import { AU } from './audio.js';
import { FALA } from './falas.js';
import { riso } from './humor.js';
import { clamp, damp, lerp, smooth, angDiff } from '../util.js';
import { V, head, at, vig, title, LOGO } from './planos.js';
import { CENAS_INES } from './cine_ines.js';
import { CENAS_VILA } from './cine_vila.js';
import { CENAS_CASA } from './cine_casa.js';
import { CENAS_MANSAO } from './cine_mansao.js';
import { CENAS_CAVE } from './cine_cave.js';
import { CENAS_QUARTEL } from './cine_quartel.js';

const QZ = 'QuimZé:', HV = 'Altifalante:', DL = 'Dra. Perpétua:';
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
export class Cine {
  constructor(g) {
    this.g = g; this.cam = new THREE.PerspectiveCamera(34, 2, .05, 150); this.cam.rotation.order = 'YXZ'; this.run = null; this.tgt = V(); const b = this.btn = document.createElement('button'); b.id = 'skip'; b.textContent = 'Saltar'; b.onclick = e => { e.stopPropagation(); this.skip(); }; g.stage.append(b); const tv = this.tv = document.createElement('div'); tv.id = 'cctv'; g.stage.append(tv); addEventListener('keydown', e => { if (this.run && ['Escape', 'Enter', 'Space'].includes(e.code)) this.skip(); });
  }
  skip() { if (this.run && this.run.t > .15) { this.run.skipped = true; this.end(); } }
  // actor da cena (as criaturas do jogo também podem entrar)
  act(kind, x, z, ry, o = {}) { const g = this.g, Z = g.zone, r = Z.roomAt(x, z); const a = new Actor(kind, r, { day: Z.day, skin: o.skin, scale: o.scale }); a.root.position.set(x, Z.groundY(x, z), z); a.root.rotation.y = ry; if (o.anim) a.play(o.anim, o); Z.scene.add(a.root); this.run.A.push(a); a.go = null; return a; }
  walk(a, x, z, sp = 1.25) { a.go = { x, z, sp }; } // anda até um ponto
  key(i, p, c, r = 7) { G.uPtP.value[i].set(p[0], p[1], p[2], r); this.run.K[i] = c; } // luz principal (0) e recorte (1)
  snd(n, o) { AU.play(n, o); }
  async play(id, o = {}) {
    const g = this.g, ui = g.ui, Z = g.zone; if (this.run || !SCENES[id]) return; g.sinais?.cala(); const run = this.run = { id, o, A: [], K: [], t: 0, T: 0, i: -1, F: [], busy: 1, done: null }; g.mode = 'cine'; g.inp.on(false); ui.show(false); ui.clearSubs(); ui.boss(null); g.pl.aim = false; g.pl.arms.g.visible = false; this.lp = G.uFlC.value.clone(); ui.q.place.classList.remove('on');
    const fin = new Promise(r => { run.done = r; }); await ui.fade(true, o.fast ? 180 : 420); g.stage.classList.add('cine');
    try {
      const need = SCENES[id].need || ['quimze']; await loadMonsters(need, g.pl3.q.tex < 700 ? .5 : 1, true); run.s = SCENES[id](this, o); for (const e of g.enemies) e.a.root.visible = false; if (g.enx) g.enx.a.root.visible = false; this.next(); this.frame(0); const cam = this.cam; try { await Promise.race([g.pl3.r.compileAsync(Z.scene, cam), new Promise(r => setTimeout(r, 5000))]); } catch { /* compila ao desenhar */ }
    } catch (e) { console.error(e); run.busy = 0; await this.finish(); return; }
    run.busy = 0; ui.fade(false, 700); await fin; await this.finish();
  }
  next() {
    const run = this.run; run.i++; run.t = 0; const s = run.s.shots[run.i]; if (!s) { this.end(); return; } this.shot = s; this.first = 1; this.g.ui.clearSubs(); this.g.ui.q.place.classList.remove('on'); const L0 = [s.sub].flat(1).length ? (Array.isArray(s.sub?.[0]) ? s.sub : s.sub ? [s.sub] : []) : [], L = L0.flatMap(q => riso(q[0], q[1] || 3, q[2], 1) || [q]); let soma = 0, voz = L.length > L0.length ? 1 : 0; for (const q of L) { const d = FALA.dura(q[0], q[2]); if (d) voz = 1; soma += d ? Math.max(q[1] || 3, d + .3) : q[1] || 3; this.g.ui.sub(q[0], q[1] || 3, q[2], null, 1); } if (voz && soma > s.t) s.t = soma; /* o plano espera pelo fim da fala */ run.ev = (s.ev || []).map(e => [...e]); this.tv.innerHTML = s.tv ? `<b>${s.tv}</b><i>REC</i><span>ORFEU · 15-11-98</span>` : ''; this.tv.classList.toggle('on', !!s.tv); if (s.tv) AU.play('static', { v: .3 }); s.on?.(this); this.g.gcut = 1; if (s.cut) this.g.fx.fade = 0;
  }
  end() { const r = this.run; if (!r || r.out) return; r.out = 1; r.done(); }
  async finish() {
    const run = this.run, g = this.g, ui = g.ui; run.busy = 1; await ui.fade(true, run.skipped ? 160 : 420); run.s?.end?.(!!run.skipped); for (const a of run.A) a.dispose(); for (const f of run.F) f.removeFromParent(); this.tv.classList.remove('on'); g.fx.noise = 0; g.fx.sat = 1; ui.clearSubs(); ui.q.place.classList.remove('on'); g.stage.classList.remove('cine'); g.pl.arms.g.visible = true; G.uPtC.value.forEach(c => c.set(0, 0, 0)); g.pl3.dof(0); g.fx.fade = 0; this.run = null; this.shot = null; g.inp.edge = {};
    if (run.o.hold) return; g.mode = 'play'; ui._hp = -1; ui.hp(g.pl.hp); ui.show(true); g.inp.on(true); g.syncHud(); ui.fade(false, 450);
  }
  update(dt) { const run = this.run; if (!run || run.busy || run.out) return; this.frame(dt); }
  frame(dt) {
    const g = this.g, Z = g.zone, run = this.run, s = this.shot, c = this.cam; run.t += dt; run.T += dt; const k = clamp(run.t / s.t), e = s.lin ? k : smooth(0, 1, k); for (let i = run.ev.length - 1; i >= 0; i--) if (run.t >= run.ev[i][0]) { const f = run.ev.splice(i, 1)[0][1]; f(this); }
    s.up?.(k, run.t, dt, this); for (const a of [...run.A, ...run.s.X || []]) a.voz = FALA.quem && BOCA[a.kind] === FALA.quem ? FALA.nivel * .42 : 0;
    for (const a of run.A) { if (a.go) { const p = a.root.position, dx = a.go.x - p.x, dz = a.go.z - p.z, d = Math.hypot(dx, dz); if (d < .12) { a.go = null; a.speed = 0; if (a.anim === 'walk' || a.anim === 'run') a.play('idle'); } else { const v = Math.min(a.go.sp, d * 2.2 + .2); a.speed = damp(a.speed, v, 6, dt); p.x += dx / d * a.speed * dt; p.z += dz / d * a.speed * dt; a.root.rotation.y += angDiff(a.root.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 6); a.play(a.speed > 1.7 ? 'run' : 'walk'); a.stp = (a.stp || 0) + a.speed * dt; if (a.stp > .72) { a.stp = 0; const r = Z.roomAt(p.x, p.z); this.snd('step_' + (r?.step || 'terra'), { k: 4, v: .3, p: { x: p.x, y: 0, z: p.z } }); } } p.y = Z.groundY(p.x, p.z); } const r = Z.roomAt(a.root.position.x, a.root.position.z); if (r) a.setRoom(r); a.pose(dt); }
    for (const a of run.s.X || []) { a.root.visible = true; a.pose(dt); }
    const v = x => typeof x === 'function' ? x(k, run.t) : x; const A = v(s.a), B = v(s.b) || A, L0 = v(s.la), L1 = v(s.lb) || L0; const p = mix3(A, B, e), l = mix3(L0, L1, e); const hh = s.hand ?? .35, t = run.T; p[0] += (Math.sin(t * .9) * .5 + Math.sin(t * 2.3) * .2) * .018 * hh; p[1] += (Math.sin(t * 1.1 + 2) * .5 + Math.sin(t * 2.7) * .2) * .016 * hh; if (s.col !== 0) { const dx = p[0] - l[0], dy = p[1] - l[1], dz = p[2] - l[2], L = Math.hypot(dx, dy, dz); if (L < 6 && L > .3) { const h = Z.ray({ x: l[0], y: l[1], z: l[2] }, { x: dx / L, y: dy / L, z: dz / L }, L + .15, {}); if (h && h.t < L + .12) { const q = Math.max(.35, h.t - .14) / L; p[0] = l[0] + dx * q; p[1] = l[1] + dy * q; p[2] = l[2] + dz * q; } } } c.position.set(...p); this.tgt.set(...l); c.up.set(Math.sin((s.roll || 0)), Math.cos(s.roll || 0), 0); c.lookAt(this.tgt); const sh = g.pl.shake = Math.max(0, g.pl.shake - dt * 1.4); if (sh > 0) { c.rotation.x += Math.sin(t * 47) * sh * sh * .05; c.rotation.y += Math.sin(t * 39) * sh * sh * .05; } const f = v(s.f) || 34; c.fov = Array.isArray(f) ? lerp(f[0], f[1], e) : f; c.aspect = g.W / g.H; c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    const room = Z.roomAt(c.position.x, c.position.z) || g.room; Z.cull(c, room); Z.update(dt); for (const q of g.enemies) { q.vis = Z.vis.has(q.room); q.a.root.visible = q.vis && !(s.hide || run.s.hide)?.includes(q.id); if (q.a.root.visible && !run.A.includes(q.a)) q.a.pose(dt); }
    for (const i of [0, 1]) { const q = run.K[i]; if (q) { const w = typeof q === 'function' ? q(k, run.t) : q; const lp = G.uPtP.value[i], z = Math.min(1, Math.pow(Math.max(.2, Math.hypot(lp.x - l[0], lp.y - l[1], lp.z - l[2])) / 3.0, 1.35)); G.uPtC.value[i].set(w[0] * z, w[1] * z, w[2] * z); } else G.uPtC.value[i].set(0, 0, 0); } G.uFlC.value.set(0, 0, 0); if (s.torch) { const q = v(s.torch); G.uFlP.value.set(...q.p); G.uFlD.value.set(q.t[0] - q.p[0], q.t[1] - q.p[1], q.t[2] - q.p[2]).normalize(); G.uFlC.value.set(1, .93, .80).multiplyScalar(q.i ?? 4.9); }
    g.env(dt, c, room); g.fx.hurt = 0; g.fx.fade = damp(g.fx.fade, 0, 4, dt); g.fx.exposure = g.opt.bright * (s.ex || 1); g.fx.sat = s.tv ? .16 : 1; g.fx.noise = s.tv ? .10 + .75 * Math.exp(-run.t * 6) + (v(s.ns) || 0) : 0; const fd = s.fd === undefined ? c.position.distanceTo(this.tgt) : v(s.fd); g.pl3.dof(s.dof ?? .8, fd); g.lamps(c.position); g.pl3.vm = [0, 0]; g.pl3.rastos([...run.A, ...g.enemies.map(q => q.a)], c); g.pl3.render(Z.scene, c, dt, { day: Z.day, wet: Z.def.wet || (room?.floorO?.wet ? 1 : 0), focus: c.position, exposure: (Z.def.ex || 1) * (run.s.ex || 1) }); g.ui.tick(dt); if (g.frame % 30 === 0) AU.listener(c.position, V(l[0] - p[0], 0, l[2] - p[2]).normalize()); AU.tick(); if (run.t >= s.t && !run.busy) this.next();
  }
}
const BOCA = { quimze: 'QuimZé', ines: 'Isaura', zines: 'Isaura', leal: 'Dra. Perpétua', chico: 'Tibúrcio', mutante: 'Snape Dog' }; // quem mexe a boca com que voz
export const SCENES = {
  ...CENAS_INES, ...CENAS_VILA, ...CENAS_CASA, ...CENAS_QUARTEL,
  // ---------------------------------------------------------------- chegada à quinta
  chegada(c) {
    const q = c.act('quimze', -21.9, 39.9, 1.9); q.eye = [0, 0]; const sol = [2.2, 1.45, .8];
    return { shots: [
      { t: 6.2, a: [-33, 5.6, 47.5], b: [-27.4, 3.0, 45.6], la: [-14, 2.2, 36], lb: [-15.5, 1.6, 37.5], f: [40, 34], dof: .25, on() { title(c, 'Quinta da Surdina', 'Domingo, 15 de Novembro de 1998, 07:05'); AU.play('bird', { v: .3 }); } },
      { t: 5.2, a: () => at(q, 1.75, 1.66, .5), b: () => at(q, 1.25, 1.67, .28), la: () => head(q, .06), f: 30, dof: 1, on() { c.key(0, [-23.5, 2.6, 42.4], sol, 7); q.look = [.25, .05]; }, up(k) { q.look[0] = lerp(.45, -.05, smooth(.2, .7, k)); }, sub: [['Vínhamos aqui aos domingos, com o pai.', 2.6, QZ], ['Nunca nos deixou descer à cave.', 2.3, QZ]] },
      { t: 6.0, a: [-20.6, .55, 41.3], b: [-13.0, .75, 39.4], la: [-14, 1.2, 37.2], lb: [-6.6, 1.35, 33.8], f: 38, dof: .5, on() { c.walk(q, -9.5, 35.4, 1.45); }, sub: [['As pegadas vêm todas da vila.', 2.4, QZ], ['Nenhuma volta para trás.', 2.2, QZ]] },
      { t: 5.4, a: [-9.2, 1.5, 36.4], b: [-7.4, 1.35, 35.0], la: [-5.2, 1.1, 33.2], f: [44, 36], dof: .7, on() { q.root.position.set(-11, 0, 36.8); q.go = null; AU.play('static', { v: .35 }); c.key(1, [-5.2, 1.7, 33.0], (k, t) => Math.sin(t * 7) > .2 ? [2.4, .2, .12] : [.1, .02, .02], 6); }, sub: [['A ambulância dela.', 2.1, QZ], ['Sem ela.', 2, QZ]] },
      { t: 6.0, a: [-3.1, 1.1, 24.6], b: [-3.0, 1.5, 21.4], la: [-.6, 3.4, 0], lb: [0, 5.4, 0], f: [38, 32], dof: .2, on() { AU.play('crow', { v: .6 }); AU.play('bell', { v: .35, d: 2.2, r: .7 }); }, ev: [[2.4, () => title(c, LOGO)]] },
    ], end() { const p = c.g.zone.def.start; c.g.pl.place(p.x, p.z, p.ry); } };
  },
  // ---------------------------------------------------------------- o primeiro (a cabeça vira-se devagar)
  primeiro(c, o) {
    const e = o.e, a = e.a, x = e.x, z = e.z, f = e.ry; const P = (d, h, g) => [x + Math.sin(f + g) * d, h, z + Math.cos(f + g) * d]; const q = c.act('quimze', c.g.pl.pos.x, c.g.pl.pos.z, Math.atan2(x - c.g.pl.pos.x, z - c.g.pl.pos.z)); q.fist = [.6, .6]; a.look[0] = 0; c.g.pl.shake = 0;
    return { shots: [
      { t: 4.2, a: () => { const h = Math.atan2(c.g.pl.pos.x - x, c.g.pl.pos.z - z) - f; return P(3.0, 1.25, h); }, b: () => { const h = Math.atan2(c.g.pl.pos.x - x, c.g.pl.pos.z - z) - f; return P(2.3, 1.1, h); }, la: P(.1, .75, 0), f: 34, dof: .9, on() { c.key(0, P(1.7, 2.1, -1.2), [2.6, 1.5, .7], 5); c.key(1, P(2.2, 1.6, 2.6), [.35, .5, .7], 5); AU.play('flesh', { k: 2, v: .7 }); AU.play('flesh', { k: 2, v: .6, d: 1.3 }); AU.play('flesh', { k: 2, v: .7, d: 2.7 }); } },
      { t: 4.8, a: () => { const h = head(a, .04); return [h[0] + Math.sin(f + 1.35) * .95, h[1] + .10, h[2] + Math.cos(f + 1.35) * .95]; }, la: () => head(a, .05), f: [30, 24], dof: 1, hand: .6, up(k) { a.look[0] = 1.75 * smooth(.18, .72, k); a.eye = k > .6 ? [.1, 0] : null; if (k > .2 && a.anim === 'feed') a.t += .0; }, ev: [[.7, () => { AU.play('piano', { v: .7, r: .5, bus: 'mus' }); }], [2.9, () => AU.play('alert', { k: 3, v: .9 })]] },
      { t: 2.0, a: () => at(q, 1.05, 1.62, .35), la: () => head(q, .05), f: 28, dof: 1, on() { c.key(0, at(q, 1.6, 2.1, -.8), [2.2, 1.3, .65], 5); q.look = [0, .05]; }, sub: ['Gervásio? Sou eu. O Joaquim, o do doutor.', 2.6, QZ] },
      { t: 2.6, a: P(1.9, .7, .75), b: P(2.3, .95, .6), la: () => head(a, 0), f: 36, dof: .8, hand: .9, on() { a.look[0] = 0; a.play('kneel'); AU.play('moan', { k: 6, v: 1 }); }, sub: ['Menino… Joaquim… não faça barulho…', 3.2, 'Gervásio:'], ev: [[1.0, () => { a.alert = 1; a.play('idle'); }]] },
    ], end() { a.eye = null; a.look[0] = 0; e.set('rise', .9); e.aware = 2; } };
  },
  // ---------------------------------------------------------------- a porta fecha-se
  entrada(c) {
    const g = c.g, r = g.zone.room.atrio, q = c.act('quimze', 0, -1.0, Math.PI); return { shots: [
      { t: 5.0, a: [r.x1 - 1.0, 2.9, r.cz - 2.2], b: [r.x1 - 1.5, 2.3, r.cz - 1.2], la: [0, 1.3, -1.2], lb: [0, 1.35, -2.6], f: 40, dof: .4, on() { AU.play('door_wood', { k: 2, v: 1 }); c.walk(q, 0, -3.4, 1.15); c.key(0, [.4, 2.6, -.8], [1.6, 1.5, 1.7], 7); } },
      { t: 3.2, a: () => at(q, 1.35, 1.6, .5), b: () => at(q, 1.05, 1.62, .4), la: () => head(q, .05), f: 30, dof: 1, on() { c.key(0, [-1.6, 2.5, -5], [2.4, 1.45, .75], 6); }, ev: [[.9, () => { AU.play('boom', { v: .8 }); AU.play('locked', { v: 1, d: .25 }); g.pl.shake = .5; r.elec.fl = 1; }], [1.2, () => { q.look = [1.2, 0]; }]] },
      { t: 3.0, a: [.5, 1.55, -4.6], b: [.3, 1.5, -3.9], la: [0, 1.4, 0], f: 36, dof: .5, on() { q.root.position.set(.25, 0, -2.6); q.root.rotation.y = 0; q.look = [0, 0]; }, sub: ['Trancou-se. Sozinha.', 2.4, QZ] },
      { t: 6.8, ...vig('CAM 01 · ÁTRIO', [r.x0 + .7, r.h - .7, r.cz - 2.6], [.2, .7, -2.4], [.5, .9, -2.0]), on() { q.root.position.set(.1, 0, -2.4); q.root.rotation.y = Math.PI; }, up(k, t) { q.look = [Math.sin(t * .9) * .9, -.15 - .2 * smooth(.5, .8, k)]; }, sub: [['Fui eu que a fechei, Joaquim. Já vinham atrás de ti.', 3.4, HV], ['Bem-vindo a casa do teu pai.', 2.4, HV]] },
      { t: 5.0, a: [0, 1.3, -3], b: [0, 1.9, -5.4], la: [0, 1.7, -12], lb: [0, 2.6, -12], f: [44, 38], dof: .2, on() { q.look = [0, 0]; q.root.position.set(0, 0, -2); g.lightning(); }, sub: [['A Isaura está lá em baixo. Eu também.', 2.8, DL], ['Só falta tu desceres.', 2, DL]], ev: [[2.6, () => AU.play('moan', { k: 6, v: .5, r: .8 })]] },
    ], end() { r.elec.fl = 0; } };
  },
  // ---------------------------------------------------------------- o Snape Dog
  osvaldo(c) {
    const g = c.g, Z = g.zone, r = Z.room.corredor, d = Z.door.m_var, m = c.act('mutante', r.cx, r.z1 + 1.5, Math.PI); const q = c.act('quimze', g.pl.pos.x, g.pl.pos.z, Math.PI / 2); m.alert = 0; const X = r.cx; return { hide: ['cr_s', 'cr_z', 'osvaldo'], shots: [
      { t: 3.4, a: () => at(q, 1.2, 1.55, .6), b: () => at(q, .95, 1.6, .5), la: () => head(q, .05), f: 30, dof: 1, on() { c.key(0, at(q, 1.5, 2.0, -.9), [2.4, 1.4, .7], 5); AU.play('mbox', { v: .5, r: .75 }); AU.play('mbox', { v: .4, r: .5, d: .7 }); for (let i = 0; i < 3; i++) AU.play('stepbig', { k: 2, v: .5 + i * .2, d: 1.1 + i * .75 }); }, up(k, t) { if (Math.abs(t % .75 - .35) < .02) g.pl.shake = .25; q.look = [lerp(0, 1.0, smooth(.4, .7, k)), 0]; } },
      { t: 3.4, a: [X - .6, .5, r.z1 - 5.4], b: [X - .4, .6, r.z1 - 4.8], la: [X, 1.5, r.z1], f: 40, dof: .4, hand: .8, on() { d.toggle(X, r.z1 + 2, 1); d.open = .001; AU.play('door_wood', { k: 2, v: 1 }); AU.play('metalhit', { v: .7 }); g.lightning(); c.walk(m, X, r.z1 - 1.6, 1.2); c.key(0, [X, 3.0, r.z1 + 2.6], (k, t) => { const f = 1 + 3 * Math.exp(-t * 3); return [.9 * f, 1.3 * f, 1.7 * f]; }, 9); c.key(1, [X + 2, 1.8, r.z1 - 4], [1.7, .85, .32], 6); } },
      { t: 2.2, a: [X + .7, .22, r.z1 - 3.5], b: [X + .6, .2, r.z1 - 3.8], la: [X, .35, r.z1 - 1.8], lb: [X, .3, r.z1 - 2.6], f: 34, dof: .9, hand: .5, on() { m.root.position.set(X, 0, r.z1 - 1.8); c.walk(m, X, r.z1 - 4.6, 1.1); AU.play('stepbig', { k: 2, v: 1 }); AU.play('stepbig', { k: 2, v: 1, d: .95 }); } },
      { t: 4.4, a: () => { const h = head(m, .02); return [h[0] + .55, h[1] - .12, h[2] - 1.5]; }, b: () => { const h = head(m, .02); return [h[0] + .28, h[1] - .06, h[2] - 1.15]; }, la: () => head(m, .06), f: [36, 30], dof: 1, hand: .9, on() { m.go = null; m.speed = 0; m.play('idle'); m.root.position.set(X, 0, r.z1 - 4.2); m.root.rotation.y = Math.PI; c.key(0, [X + 1.3, 2.5, r.z1 - 6.2], [2.5, 1.35, .6], 6); c.key(1, [X - 1.2, 2.6, r.z1 - 2.8], [.5, .9, 1.3], 5); }, up(k) { m.look[0] = Math.sin(k * 9) * .35 * (1 - smooth(.45, .55, k)); }, ev: [[2.1, () => { m.play('scream', { restart: 1 }); AU.play('roar', { v: 1 }); g.pl.shake = .9; }]] },
      { t: 2.6, a: () => at(q, 1.0, 1.6, .3), la: () => head(q, .05), f: 28, dof: 1, on() { c.key(0, at(q, 1.5, 2.0, -.9), [2.2, 1.3, .65], 5); c.key(1, at(q, 1.5, 2.2, 2.4), [.5, .8, 1.1], 5); }, sub: [['Veio à cantiga.', 1.8, QZ], ['Não abras a boca, Joaquim. Ele conhece esta casa melhor do que tu.', 4, DL]] },
    ] };
  },
};
Object.assign(SCENES, CENAS_MANSAO, CENAS_CAVE); SCENES.osvaldo.need = ['quimze', 'mutante'];
