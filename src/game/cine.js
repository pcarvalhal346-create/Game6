// Cenas cinematográficas em tempo real: planos de câmara, actores, luz própria, legendas e «Saltar».
import * as THREE from 'three';
import { G } from '../gfx/materials.js';
import { Actor, loadMonsters } from '../models/monsters.js';
import { makeFire } from '../gfx/sky.js';
import { AU } from './audio.js';
import { FALA } from './falas.js';
import { clamp, damp, lerp, smooth, angDiff } from '../util.js';
import { V, head, at, vig, title, LOGO } from './planos.js';
import { CENAS_INES } from './cine_ines.js';
import { CENAS_VILA } from './cine_vila.js';
import { CENAS_CASA } from './cine_casa.js';
import { CENAS_MANSAO } from './cine_mansao.js';
import { CENAS_CAVE } from './cine_cave.js';
import { CENAS_QUARTEL } from './cine_quartel.js';

const QZ = 'QuimZé:', IN = 'Inês:', HV = 'Altifalante:', DL = 'Dra. Leal:';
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
    const run = this.run; run.i++; run.t = 0; const s = run.s.shots[run.i]; if (!s) { this.end(); return; } this.shot = s; this.first = 1; this.g.ui.clearSubs(); this.g.ui.q.place.classList.remove('on'); const L = [s.sub].flat(1).length ? (Array.isArray(s.sub?.[0]) ? s.sub : s.sub ? [s.sub] : []) : []; let soma = 0, voz = 0; for (const q of L) { const d = FALA.dura(q[0], q[2]); if (d) voz = 1; soma += d ? Math.max(q[1] || 3, d + .3) : q[1] || 3; this.g.ui.sub(q[0], q[1] || 3, q[2]); } if (voz && soma > s.t) s.t = soma; /* o plano espera pelo fim da fala */ run.ev = (s.ev || []).map(e => [...e]); this.tv.innerHTML = s.tv ? `<b>${s.tv}</b><i>REC</i><span>ORFEU · 15-11-98</span>` : ''; this.tv.classList.toggle('on', !!s.tv); if (s.tv) AU.play('static', { v: .3 }); s.on?.(this); this.g.gcut = 1; if (s.cut) this.g.fx.fade = 0;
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
const BOCA = { quimze: 'QuimZé', ines: 'Inês' }; // quem mexe a boca com que voz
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
      { t: 2.0, a: () => at(q, 1.05, 1.62, .35), la: () => head(q, .05), f: 28, dof: 1, on() { c.key(0, at(q, 1.6, 2.1, -.8), [2.2, 1.3, .65], 5); q.look = [0, .05]; }, sub: ['Osvaldo? Sou eu. O Joaquim, o do doutor.', 2.6, QZ] },
      { t: 2.6, a: P(1.9, .7, .75), b: P(2.3, .95, .6), la: () => head(a, 0), f: 36, dof: .8, hand: .9, on() { a.look[0] = 0; a.play('kneel'); AU.play('moan', { k: 6, v: 1 }); }, sub: ['Menino… Joaquim… não faça barulho…', 3.2, 'Osvaldo:'], ev: [[1.0, () => { a.alert = 1; a.play('idle'); }]] },
    ], end() { a.eye = null; a.look[0] = 0; e.set('rise', .9); e.aware = 2; } };
  },
  // ---------------------------------------------------------------- a porta fecha-se
  entrada(c) {
    const g = c.g, r = g.zone.room.atrio, q = c.act('quimze', 0, -1.0, Math.PI); return { shots: [
      { t: 5.0, a: [r.x1 - 1.0, 2.9, r.cz - 2.2], b: [r.x1 - 1.5, 2.3, r.cz - 1.2], la: [0, 1.3, -1.2], lb: [0, 1.35, -2.6], f: 40, dof: .4, on() { AU.play('door_wood', { k: 2, v: 1 }); c.walk(q, 0, -3.4, 1.15); c.key(0, [.4, 2.6, -.8], [1.6, 1.5, 1.7], 7); } },
      { t: 3.2, a: () => at(q, 1.35, 1.6, .5), b: () => at(q, 1.05, 1.62, .4), la: () => head(q, .05), f: 30, dof: 1, on() { c.key(0, [-1.6, 2.5, -5], [2.4, 1.45, .75], 6); }, ev: [[.9, () => { AU.play('boom', { v: .8 }); AU.play('locked', { v: 1, d: .25 }); g.pl.shake = .5; r.elec.fl = 1; }], [1.2, () => { q.look = [1.2, 0]; }]] },
      { t: 3.0, a: [.5, 1.55, -4.6], b: [.3, 1.5, -3.9], la: [0, 1.4, 0], f: 36, dof: .5, on() { q.root.position.set(.25, 0, -2.6); q.root.rotation.y = 0; q.look = [0, 0]; }, sub: ['Trancou-se. Sozinha.', 2.4, QZ] },
      { t: 6.8, ...vig('CAM 01 · ÁTRIO', [r.x0 + .7, r.h - .7, r.cz - 2.6], [.2, .7, -2.4], [.5, .9, -2.0]), on() { q.root.position.set(.1, 0, -2.4); q.root.rotation.y = Math.PI; }, up(k, t) { q.look = [Math.sin(t * .9) * .9, -.15 - .2 * smooth(.5, .8, k)]; }, sub: [['Fui eu que a fechei, Joaquim. Já vinham atrás de ti.', 3.4, HV], ['Bem-vindo a casa do teu pai.', 2.4, HV]] },
      { t: 5.0, a: [0, 1.3, -3], b: [0, 1.9, -5.4], la: [0, 1.7, -12], lb: [0, 2.6, -12], f: [44, 38], dof: .2, on() { q.look = [0, 0]; q.root.position.set(0, 0, -2); g.lightning(); }, sub: [['A Inês está lá em baixo. Eu também.', 2.8, DL], ['Só falta tu desceres.', 2, DL]], ev: [[2.6, () => AU.play('moan', { k: 6, v: .5, r: .8 })]] },
    ], end() { r.elec.fl = 0; } };
  },
  // ---------------------------------------------------------------- a Ronda
  osvaldo(c) {
    const g = c.g, Z = g.zone, r = Z.room.corredor, d = Z.door.m_var, m = c.act('mutante', r.cx, r.z1 + 1.5, Math.PI); const q = c.act('quimze', g.pl.pos.x, g.pl.pos.z, Math.PI / 2); m.alert = 0; const X = r.cx; return { hide: ['cr_s', 'cr_z', 'osvaldo'], shots: [
      { t: 3.4, a: () => at(q, 1.2, 1.55, .6), b: () => at(q, .95, 1.6, .5), la: () => head(q, .05), f: 30, dof: 1, on() { c.key(0, at(q, 1.5, 2.0, -.9), [2.4, 1.4, .7], 5); AU.play('mbox', { v: .5, r: .75 }); AU.play('mbox', { v: .4, r: .5, d: .7 }); for (let i = 0; i < 3; i++) AU.play('stepbig', { k: 2, v: .5 + i * .2, d: 1.1 + i * .75 }); }, up(k, t) { if (Math.abs(t % .75 - .35) < .02) g.pl.shake = .25; q.look = [lerp(0, 1.0, smooth(.4, .7, k)), 0]; } },
      { t: 3.4, a: [X - .6, .5, r.z1 - 5.4], b: [X - .4, .6, r.z1 - 4.8], la: [X, 1.5, r.z1], f: 40, dof: .4, hand: .8, on() { d.toggle(X, r.z1 + 2, 1); d.open = .001; AU.play('door_wood', { k: 2, v: 1 }); AU.play('metalhit', { v: .7 }); g.lightning(); c.walk(m, X, r.z1 - 1.6, 1.2); c.key(0, [X, 3.0, r.z1 + 2.6], (k, t) => { const f = 1 + 3 * Math.exp(-t * 3); return [.9 * f, 1.3 * f, 1.7 * f]; }, 9); c.key(1, [X + 2, 1.8, r.z1 - 4], [1.7, .85, .32], 6); } },
      { t: 2.2, a: [X + .7, .22, r.z1 - 3.5], b: [X + .6, .2, r.z1 - 3.8], la: [X, .35, r.z1 - 1.8], lb: [X, .3, r.z1 - 2.6], f: 34, dof: .9, hand: .5, on() { m.root.position.set(X, 0, r.z1 - 1.8); c.walk(m, X, r.z1 - 4.6, 1.1); AU.play('stepbig', { k: 2, v: 1 }); AU.play('stepbig', { k: 2, v: 1, d: .95 }); } },
      { t: 4.4, a: () => { const h = head(m, .02); return [h[0] + .55, h[1] - .12, h[2] - 1.5]; }, b: () => { const h = head(m, .02); return [h[0] + .28, h[1] - .06, h[2] - 1.15]; }, la: () => head(m, .06), f: [36, 30], dof: 1, hand: .9, on() { m.go = null; m.speed = 0; m.play('idle'); m.root.position.set(X, 0, r.z1 - 4.2); m.root.rotation.y = Math.PI; c.key(0, [X + 1.3, 2.5, r.z1 - 6.2], [2.5, 1.35, .6], 6); c.key(1, [X - 1.2, 2.6, r.z1 - 2.8], [.5, .9, 1.3], 5); }, up(k) { m.look[0] = Math.sin(k * 9) * .35 * (1 - smooth(.45, .55, k)); }, ev: [[2.1, () => { m.play('scream', { restart: 1 }); AU.play('roar', { v: 1 }); g.pl.shake = .9; }]] },
      { t: 2.6, a: () => at(q, 1.0, 1.6, .3), la: () => head(q, .05), f: 28, dof: 1, on() { c.key(0, at(q, 1.5, 2.0, -.9), [2.2, 1.3, .65], 5); c.key(1, at(q, 1.5, 2.2, 2.4), [.5, .8, 1.1], 5); }, sub: [['Veio à cantiga.', 1.8, QZ], ['Não abras a boca, Joaquim. Ele conhece esta casa melhor do que tu.', 4, DL]] },
    ] };
  },
  // ---------------------------------------------------------------- a Inês
  ines(c) {
    const g = c.g, i = g.story.ines, ip = i.root.position, zn = ip.z + 1.05; const q = c.act('quimze', ip.x - .15, zn + .75, Math.PI); i.play('idle'); i.root.rotation.y = 0; const luz = () => { c.key(0, [ip.x + 1.1, 2.0, zn + .35], [2.3, 1.45, .8], 5); c.key(1, [ip.x - 1.2, 2.3, ip.z - 1.0], [.35, .7, .8], 5); }; const fi = { a: () => { const h = head(q, .04); return [h[0] + .42, h[1] + .02, h[2] + .55]; }, la: () => head(i, .02), f: 34, dof: 1, on: luz }, fq = { a: () => { const h = head(i, .03); return [h[0] + .75, h[1] + .04, h[2] + .35]; }, la: () => head(q, .04), f: 32, dof: 1, on() { c.key(0, [ip.x - 1.2, 2.1, ip.z + .8], [2.1, 1.3, .75], 5); c.key(1, [ip.x + 1.2, 2.2, zn + 2.2], [.4, .75, .9], 5); } }, ci = { a: () => { const h = head(i, .03); return [h[0] + .30, h[1] + .02, h[2] + .80]; }, b: () => { const h = head(i, .03); return [h[0] + .22, h[1] + .02, h[2] + .66]; }, la: () => head(i, .04), f: 30, dof: 1, on: luz }; i.look = [0, 0];
    return { X: [i], ex: .78, shots: [
      { t: 4.2, a: [ip.x - 2.6, 1.35, zn + 2.1], b: [ip.x - 1.7, 1.45, zn + 1.7], la: [ip.x, 1.3, zn], f: 38, dof: .6, on: luz, sub: [['Era o teu turno, parvo.', 1.9, IN], ['Eu sei. Vim picar o ponto.', 2.1, QZ]] },
      { t: 5.4, ...fi, sub: [['Três noites com isto no sangue. Os outros duraram três horas.', 3, IN], ['É da mãe. Ela foi a primeira.', 2.3, IN]] },
      { t: 2.4, ...fq, sub: ['A Dra. Leal diz que te tira daí.', 2.2, QZ] },
      { t: 6.6, ...ci, ev: [[3.2, () => { AU.play('sing', { k: 2, v: .35, r: 1.3 }); i.look = [.5, 0]; }], [4.4, () => { i.look = [0, 0]; }]], sub: [['Foi a Leal que fez a chamada, QuimZé.', 2.7, IN], ['Pediu-me pelo nome. Quer o nosso sangue. O meu e o teu.', 3.6, IN]] },
      { t: 5.0, ...ci, sub: [['Há cura. Metade no frigorífico do laboratório, metade na estufa.', 3.1, IN], ['Se não der tempo, foge pelo canil.', 1.8, IN]] },
      { t: 3.6, ...fq, sub: [['Dá tempo.', 1.3, QZ], ['Eu não largo um turno a meio.', 2, QZ]] },
      { t: 2.8, ...fi, sub: ['Fala baixo. Ela está a ouvir-nos.', 2.5, IN] },
    ], end() { const p = g.pl.pos; g.pl.yaw = Math.atan2(-(ip.x - p.x), -(ip.z - p.z)); g.pl.pitch = 0; } };
  },
  // ---------------------------------------------------------------- a Dra. Leal vê tudo
  camaras(c) {
    const g = c.g, Z = g.zone, G0 = Z.room.gerador, C0 = Z.room.celas, A0 = Z.room.arena, K = Z.room.corredor, i = g.story.ines, ip = i ? i.root.position : { x: C0.cx, z: C0.cz }, b = g.story.boss; const q = c.act('quimze', g.pl.pos.x, g.pl.pos.z, g.pl.yaw + Math.PI); let m; if (i) i.play('sit'); if (b) b.a.play('sleep');
    return { X: i ? [i] : [], shots: [
      { t: 3.4, ...vig('CAM 11 · GERADOR', [G0.x0 + .5, G0.h - .5, G0.z1 - .5], () => [q.root.position.x, 1.0, q.root.position.z]), up(k, t) { q.look = [Math.sin(t * 1.4) * .7, .25 * smooth(.4, .7, k)]; }, sub: ['Já o vejo nas câmaras, Sr. Salgueiro.', 2.7, DL] },
      { t: 5.0, ...vig('CAM 09 · CELAS', [ip.x + 1.0, C0.h - .3, ip.z + .85], [ip.x - .1, .75, ip.z - .1], [ip.x - .3, .7, ip.z - .2], { f: 62, ex: 1.8 }), on() { c.key(0, [ip.x - .7, 2.3, ip.z + .7], [1.6, 1.5, 1.4], 5); }, sub: ['A sua irmã está aqui. Três noites, e ainda sabe o nome.', 4, DL] },
      { t: 5.2, ...vig('CAM 12 · CANIL', [A0.x0 + .7, A0.h - 1.6, A0.z1 - 7.6], [A0.x0 + 3.4, .4, A0.z1 - 3.2], [A0.x0 + 3.0, .4, A0.z1 - 3.0], { f: 58, ex: 2 }), on() { c.key(0, [A0.x0 + 5.4, 3.2, A0.z1 - 4.4], [2.6, 2.2, 1.9], 9); AU.play('growl', { quem: 'barao', k: 3, v: .4, r: .6, d: .8 }); }, sub: ['O canil é a única saída. Abra-me a porta e saímos os três.', 4.2, DL] },
      { t: 4.2, ...vig('CAM 07 · ELEVADOR', [K.cx + .9, K.h - .1, K.z1 - 1.2], [K.cx, 1.0, K.cz], [K.cx, 1.1, K.cz], { ns: k => k > .8 ? .9 : 0 }), on() { m = c.act('mutante', K.cx - .1, K.z0 + 2.4, Math.PI * .5); m.alert = 0; c.key(0, [K.cx, 2.4, K.z0 + 4.2], [1.7, 1.5, 1.2], 7); AU.play('stepbig', { k: 2, v: .5, d: .3 }); AU.play('stepbig', { k: 2, v: .5, d: 1.2 }); }, up(k) { m.look = [lerp(0, .9, smooth(.45, .7, k)), 0]; }, sub: ['E não se demore no corredor.', 2.8, DL] },
    ], end() { if (i) i.play('idle'); } };
  },
  soro(c) {
    const g = c.g, i = g.story.ines, ip = i.root.position, zn = ip.z + 1.05; const q = c.act('quimze', ip.x - .15, zn + .7, Math.PI); i.root.rotation.y = 0; i.play('idle'); const luz = () => { c.key(0, [ip.x + 1.1, 2.0, zn + .35], [1.05, .78, .52], 5); c.key(1, [ip.x - 1.2, 2.3, ip.z - 1.0], [.45, .8, .95], 5); };
    return { X: [i], ex: .7, shots: [
      { t: 3.6, a: [ip.x + .95, 1.42, zn + 1.75], b: [ip.x + .75, 1.44, zn + 1.45], la: [ip.x, 1.34, zn - .4], f: 38, dof: .8, on() { luz(); AU.play('glass', { v: .25 }); }, sub: ['Pela abertura. Depressa. Já te oiço o coração.', 3, IN] },
      { t: 4.6, a: () => { const h = head(i, .03); return [h[0] + .3, h[1], h[2] + .78]; }, b: () => { const h = head(i, .03); return [h[0] + .15, h[1], h[2] + .6]; }, la: () => head(i, .03), f: 30, dof: 1, on: luz, up(k, t) { i.look = [Math.sin(t * 11) * .05 * (1 - k), lerp(.2, -.05, k)]; i.jaw = 0; c.key(1, [ip.x - .3, 1.0, zn], [.2 * (1 - k), .7 * (1 - k), 1.5 * (1 - k)], 2.4); }, ev: [[.4, () => AU.play('gasp', { v: .8, r: 1.3 })], [2.8, () => { AU.music(null); }]] },
      { t: 4.4, a: () => { const h = head(i, .03); return [h[0] - .2, h[1], h[2] + .72]; }, la: () => head(i, .03), f: 28, dof: 1, on() { luz(); i.look = [0, 0]; }, sub: ['Está tudo… tão… calado.', 3.6, IN] },
      { t: 5.6, a: [ip.x - 1.5, 1.5, zn + 1.3], b: [ip.x - 1.8, 1.55, zn + 1.7], la: [ip.x, 1.4, zn - .2], f: 36, dof: .7, on: luz, sub: [['Era o sangue da mãe, naquele frasco.', 2.5, QZ], ['Ainda nos anda a tratar. Vai. O Barão.', 2.7, IN]] },
    ] };
  },
  // ---------------------------------------------------------------- Barão
  barao(c, o) {
    const g = c.g, b = o.e, Z = g.zone, r = Z.room.arena; const bx = b.x, bz = b.z, f = b.ry; const q = c.act('quimze', g.pl.pos.x, g.pl.pos.z, Math.atan2(bx - g.pl.pos.x, bz - g.pl.pos.z)); const P = (d, h, a) => [bx + Math.sin(f + a) * d, h, bz + Math.cos(f + a) * d]; const hd = () => head(b.a, 0); b.a.play('sleep');
    return { shots: [
      { t: 6.0, a: [r.x1 - 5, 3.4, r.z0 + 2.4], b: [r.cx + 1.5, 2.4, r.cz - .6], la: [bx + 2, .8, bz], lb: [bx, .7, bz], f: [42, 34], dof: .4, on() { c.key(0, [bx + 2.6, 3.2, bz - 1.8], [.9, .22, .12], 8); c.key(1, [bx - 1.4, 2.4, bz - 1], [.25, .6, .8], 6); AU.play('growl', { quem: 'barao', k: 3, v: .35, r: .6 }); AU.play('growl', { quem: 'barao', k: 3, v: .4, r: .55, d: 3 }); }, sub: g.S.flags.ines1 ? [['Já falou com a sua irmã. Poupa-me a explicação.', 2.8, DL], ['Obrigada pelas portas. Só preciso de um dos dois vivo.', 3, DL]] : [['Abriu-me as portas todas, Sr. Salgueiro. Obrigada.', 2.8, DL], ['A partir daqui, só preciso do seu sangue.', 2.9, DL]] },
      { t: 3.6, a: () => { const h = hd(); return [h[0] + Math.sin(f + .8) * 1.7, h[1] + .15, h[2] + Math.cos(f + .8) * 1.7]; }, la: hd, f: 30, dof: 1, hand: .5, on() { c.key(0, P(3, 2.6, 1.3), [3.6, 1.7, .95], 8); c.key(1, P(2, 2.8, 2.8), [.8, 1.5, 1.9], 7); }, ev: [[1.7, () => { AU.play('step_pedra', { k: 4, v: .6 }); }], [2.2, () => { b.a.play('idle'); b.a.alert = 1; b.a.look = [.5, 0]; AU.play('growl', { quem: 'barao', k: 3, v: .9, r: .8 }); }]] },
      { t: 2.0, a: () => at(q, 1.05, 1.62, .4), la: () => head(q, .05), f: 28, dof: 1, on() { c.key(0, at(q, 1.5, 2.2, -.7), [2.0, .8, .5], 5); }, sub: ['Barão. Quieto. Quieto…', 1.8, QZ] },
      { t: 4.4, a: () => { const h = hd(); return [h[0] + Math.sin(f + .3) * 3.4, .5, h[2] + Math.cos(f + .3) * 3.4]; }, b: () => { const h = hd(); return [h[0] + Math.sin(f + .2) * 2.8, .6, h[2] + Math.cos(f + .2) * 2.8]; }, la: hd, f: [40, 34], dof: .7, hand: 1, on() { b.a.look = [0, 0]; c.key(0, P(4, 3.2, .9), [4.6, 2.0, 1.1], 11); c.key(1, P(2.6, 3, 2.9), [1.0, 2.0, 2.6], 8); }, ev: [[.8, () => { b.a.play('scream', { restart: 1 }); AU.play('roar', { quem: 'barao', v: 1, r: .65 }); g.pl.shake = 1; }], [1.6, () => title(c, 'BARÃO', 'Protótipo 19')]] },
    ] };
  },
  fimbarao(c, o) {
    const g = c.g, b = o.e, Z = g.zone, r = Z.room.arena; const p = V(); b.a.b[0].getWorldPosition(p); const dx = g.pl.pos.x - p.x, dz = g.pl.pos.z - p.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d; const q = c.act('quimze', p.x + ux * 2.9, p.z + uz * 2.9, Math.atan2(-ux, -uz)); const lk = () => [p.x, .55, p.z]; const K = Z.room.corredor; let m, dl;
    return { ex: 1.45, hide: g.enemies.filter(e => e.room === K).map(e => e.id), shots: [
      { t: 5.0, a: [p.x + ux * 1.4 + uz * 2.6, .6, p.z + uz * 1.4 - ux * 2.6], b: [p.x + ux * 1.9 + uz * 2.9, .85, p.z + uz * 1.9 - ux * 2.9], la: lk, f: 38, dof: .7, on() { c.key(0, [p.x + uz * 2 + ux, 2.6, p.z - ux * 2 + uz], [5.2, 2.6, 1.3], 8); c.key(1, [p.x - ux * 2, 2.6, p.z - uz * 2], [1.0, 2.0, 2.5], 8); AU.play('growl', { quem: 'barao', k: 3, v: .4, r: .5 }); AU.play('bell', { v: .4, d: 2 }); }, sub: ['Pronto, Barão. Já não dói.', 3, QZ] },
      { t: 6.0, a: () => at(q, 1.35, 1.55, -.5), b: () => at(q, 1.05, 1.6, -.4), la: () => head(q, .05), f: 32, dof: 1, on() { c.key(0, at(q, 1.6, 2.2, .8), [3.4, 1.8, 1.0], 6); AU.play('static', { v: .5 }); q.look = [0, -.1]; }, up(k) { q.look = [0, lerp(.15, -.35, smooth(.1, .5, k))]; }, sub: [['Vinte e sete anos de trabalho, e mata-mo um bombeiro.', 3, DL], ['Tanto faz. Levo a amostra e apago o resto.', 2.8, DL]] },
      { t: 4.4, a: [r.cx, 2.4, r.cz + 1.4], b: [r.cx + 2, 2.0, r.cz + .4], la: [r.x1, 1.4, Z.door.c_tun.z], f: 38, dof: .3, on() { AU.play('boom', { v: 1 }); g.pl.shake = 1; c.key(0, [Z.door.c_tun.x - 1.6, 2.6, Z.door.c_tun.z + .8], [5, 1.4, .7], 9); for (const q of Z.rooms) q.elec.fl = 1; }, ev: [[1.0, () => { AU.play('gate', { v: 1 }); const D = Z.door.c_tun; D.lock = null; D.toggle(0, 0, 1); }], [2.4, () => { AU.play('boom', { v: .8 }); g.pl.shake = .8; }]], sub: ['«Purga da cave em curso. Evacuar pelo túnel.»', 3.6, HV] },
      { t: 6.4, ...vig('CAM 07 · ELEVADOR', [K.cx + .9, K.h - .1, K.z1 - 1.2], [K.cx, 1.0, K.cz], [K.cx, 1.25, K.cz + .8], { ns: k => k > .82 ? .9 : 0 }), on() { m = c.act('mutante', K.cx, K.z0 + 2.2, 0); m.alert = 1; c.walk(m, K.cx + .15, K.z1 - 4.0, 1.4); dl = c.act('zumbi', K.cx - .35, K.z1 - 3.3, Math.PI, { skin: 3 }); dl.play('idle'); c.key(0, [K.cx - .8, 2.3, K.cz + 1.5], (k, t) => Math.sin(t * 7) > -.2 ? [3.2, .5, .3] : [.5, .08, .05], 9); for (let i = 0; i < 5; i++) AU.play('stepbig', { k: 2, v: .4 + i * .12, d: .4 + i * .95 }); }, up(k) { dl.look = [0, .1]; dl.root.position.z = K.z1 - 3.3 + .95 * smooth(.25, .75, k); }, sub: [['O elevador não sobe. Porque é que não sobe?', 2.5, DL], ['Henrique? Sou eu. Henrique, sou…', 2.7, DL]], ev: [[4.9, () => { m.go = null; m.play('scream', { restart: 1 }); AU.play('roar', { v: 1 }); g.pl.shake = .7; }]] },
    ] };
  },
  // ---------------------------------------------------------------- madrugada
  fim(c) {
    const g = c.g, F = g.S.flags, Z = g.zone, y = (x, z) => Z.groundY(x, z); const q = c.act('quimze', -20.6, 40.2, 2.2), i = F.ines_salva ? c.act('ines', -19.4, 40.9, 2.4) : null; if (g.story.ines) g.story.ines.root.visible = false; const sol = [2.6, 1.6, .85]; let m;
    return { shots: [
      { t: 6.4, a: [-19.6, 1.1, 43.2], b: [-20.4, 1.6, 44.2], la: [-12, 3.6, 24], lb: [-10, 4.6, 20], f: [40, 34], dof: .2, on() { AU.music('fim'); }, sub: i ? [['Vão dizer que foi uma fuga de gás.', 2.8, IN], ['Duzentas e doze pessoas.', 2.6, QZ]] : [['Vão dizer que foi uma fuga de gás.', 2.8, QZ], ['Duzentas e doze pessoas. E a Inês.', 2.9, QZ]] },
      { t: 6.2, a: [-46.2, 1.5, -16.2], b: [-46.6, 1.55, -17.6], la: [-47.6, 1.55, -23.4], f: [40, 32], dof: .4, hand: .6, on() { m = c.act('mutante', -47.6, -22.9, 0); m.alert = 0; c.key(0, [-49.6, 2.3, -21.2], (k, t) => [3.6 + Math.sin(t * 9) * .4, 1.8, .8], 7); c.key(1, [-45.4, 2.7, -20.8], [1.0, 1.1, 1.4], 7); }, up(k) { if (k < .6) m.look = [Math.sin(k * 7) * .4, .15]; else if (!m.go && k < .65) { m.look = [0, 0]; c.walk(m, -47.6, -25.4, 1.35); } }, sub: [i ? 'Ele parou à saída do túnel. Podia ter-nos apanhado.' : 'Ele parou à saída do túnel. Podia ter-me apanhado.', 4.6, i ? IN : QZ] },
      { t: 6.4, a: () => at(q, 1.6, 1.6, -.7), b: () => at(q, 1.25, 1.62, -.5), la: () => head(q, .05), f: 32, dof: 1, on() { c.key(0, [-17.5, 2.4, 38.2], sol, 7); if (i) { i.root.position.set(-20.1, y(-20.1, 41.2), 41.2); i.root.rotation.y = 2.0; } }, sub: i ? [['Parou quando tu trauteaste a cantiga.', 2.9, QZ], ['A mãe nunca nos disse o nome dele.', 3, QZ]] : [['Ficou só a ouvir-me respirar.', 2.7, QZ], ['A mãe nunca nos disse o nome dele.', 3, QZ]] },
      ...(i ? [{ t: 5.6, a: () => at(i, 1.3, 1.5, .55), b: () => at(i, 1.05, 1.52, .4), la: () => head(i, .03), f: 30, dof: 1, on() { c.key(0, [-17.2, 2.3, 39.4], sol, 7); }, sub: ['Tenho os nomes deles todos. Vamos lê-los até alguém ouvir.', 4.6, IN] }] : []),
      { t: 8.0, a: [-19, 10.5, 46], b: [-19, 15.5, 50], la: [-14, 5, 28], lb: [-3, 6.5, 0], f: [36, 40], dof: .1, on() { AU.play('bell', { v: .35, d: 2.6 }); AU.play('static', { v: .45 }); if (i) i.root.position.set(-19.6, y(-19.6, 40.9), 40.9); }, sub: [['Equipa de limpeza a cinco minutos. A Dra. Leal não responde.', 3.2, 'Rádio:'], ['A Leal substitui-se. E os Salgueiro?', 2.4, 'Rádio:'], ...(i ? [['Vivos. Os dois.', 1.8, 'Rádio:']] : [['Um. Vivo.', 1.8, 'Rádio:']])] },
    ] };
  },
};
Object.assign(SCENES, CENAS_MANSAO, CENAS_CAVE); SCENES.osvaldo.need = ['quimze', 'mutante']; SCENES.fimbarao.need = ['quimze', 'mutante', 'zumbi:3']; SCENES.ines.need = SCENES.soro.need = ['quimze', 'ines']; SCENES.fim.need = SCENES.camaras.need = ['quimze', 'ines', 'mutante']; void makeFire;
