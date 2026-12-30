// Comando sem fios (Xbox, PlayStation, MFi) e vibração. Em jogo, os botões fazem o mesmo que os do ecrã;
// nos menus e enigmas, o manípulo move um cursor e a cruz salta de botão em botão.
import { AU } from './audio.js';

const BOT = { 0: 'use', 1: 'crouch', 2: 'reload', 3: 'weapon', 4: 'knife', 5: 'detector', 6: 'aimhold', 7: 'fire', 8: 'bag', 9: 'pause', 12: 'light', 13: 'map', 14: 'heal', 15: 'weapon' };
const VOLTA = /^(Voltar|Fechar|Sair|Continuar|Feito|Ficar|Cancelar|Percebi|Afastar|Pausa)$/, NOME = { a: 'A', x: '✕' };
const zona = (x, y, m = .15) => { const l = Math.hypot(x, y); if (l < m) return [0, 0, 0]; const k = Math.min(1, (l - m) / (.96 - m)); return [x / l * k, y / l * k, k]; };
let tic = null; // iPhone: o interruptor do sistema dá um toque curto quando muda de lado
const toque = () => { if (tic === null) { tic = 0; const i = document.createElement('input'); i.type = 'checkbox'; if ('switch' in i) { i.setAttribute('switch', ''); const l = document.createElement('label'); l.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none'; l.setAttribute('aria-hidden', 'true'); i.tabIndex = -1; l.append(i); document.body.append(l); tic = l; } } tic && tic.click(); };

export class Comando {
  constructor(g) {
    this.g = g; this.b = []; this.x = 0; this.y = 0; this.on = 0; this.corre = 0; this.rep = 0; this.vt = 0; const c = this.cur = document.createElement('div'); c.id = 'cursor'; g.stage.append(c);
    addEventListener('gamepadconnected', e => { this.i = e.gamepad.index; g.ui.toast('Comando ligado', null, g.mode === 'play' ? this.nome(e.gamepad) : ''); }); addEventListener('gamepaddisconnected', () => { this.larga(); if (g.mode === 'play') g.openPause(); g.ui.toast('Comando desligado'); });
    addEventListener('keydown', e => this.tecla(e)); for (const e of ['touchstart', 'mousedown', 'keydown']) addEventListener(e, q => { if (q.isTrusted && this.on) this.mostra(0); }, true);
  }
  nome(p) { return /xbox/i.test(p.id) ? 'Xbox' : /dual|054c|playstation/i.test(p.id) ? 'PlayStation' : ''; }
  get letra() { const p = this.pad(); return p && this.nome(p) === 'PlayStation' ? NOME.x : NOME.a; }
  pad() { if (this.nega) return null; let L; try { L = navigator.getGamepads?.() || []; } catch { this.nega = 1; return null; } // dentro de outra página o navegador pode recusar
    const a = L[this.i]; if (a?.connected) return a; for (const q of L) if (q?.connected && (q.mapping === 'standard' || q.buttons.length > 11)) { this.i = q.index; return q; } return null; }
  mostra(v) { if (this.on === v) return; this.on = v; this.g.stage.classList.toggle('comando', !!v); this.g.inp.letra(v ? this.letra : ''); }
  larga() { const inp = this.g.inp; for (const k of Object.values(BOT)) inp.release(k); inp.pad = null; this.b = []; this.corre = 0; this.cap = null; this.mostra(0); }
  // --- a cada quadro, em qualquer ecrã
  tick(dt) {
    const g = this.g, inp = g.inp, p = this.pad(); if (!p) { if (this.b.length) this.larga(); return; } const B = p.buttons.map((q, i) => (i === 6 || i === 7 ? q.value > .35 : q.pressed) ? 1 : 0), A = this.b, edge = i => B[i] && !A[i], solta = i => !B[i] && A[i]; const [mx, my, ml] = zona(p.axes[0] || 0, p.axes[1] || 0), [lx, ly, ll] = zona(p.axes[2] || 0, p.axes[3] || 0, .12);
    const acorda = !this.on && g.mode !== 'play'; if (B.some((v, i) => v && !A[i]) || ml > .3 || ll > .3) { this.mostra(1); AU.unlock?.(); } // nos menus, o primeiro toque só acorda o cursor
    if (g.mode === 'play' && inp.enabled) {
      this.fora(); if (edge(10)) this.corre = this.corre ? 0 : 1; if (ml < .5) this.corre = 0; if (edge(11)) inp.press('crouch'), inp.release('crouch'); inp.pad = ml ? [mx, -my, this.corre] : null; const mira = B[6] ? .55 : 1, c = v => Math.sign(v) * Math.pow(Math.abs(v), 1.7); inp.lx += c(lx) * dt * 560 * mira; inp.ly += c(ly) * dt * 380 * mira;
      for (const i in BOT) { if (edge(i)) inp.press(BOT[i]); else if (solta(i)) inp.release(BOT[i]); }
    } else { inp.pad = null; if (A.length) for (const i in BOT) if (solta(i)) inp.release(BOT[i]); this.menu(dt, B, acorda ? () => 0 : edge, solta, mx, my, ml, ly); }
    this.b = B;
  }
  // --- menus: cursor e saltos
  topo() { const u = this.g.ui; return u.hasModal ? u.mod : this.g.mode === 'cine' ? this.g.stage : u.scr; }
  alvos() { const T = this.topo(); return [...T.querySelectorAll('button,input,[data-k],.it,.boxg>div,li,.col>div,.cano,.roda,.tubo')].filter(e => !e.disabled && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden').map(e => { const r = e.getBoundingClientRect(), [x, y] = this.g.inp.map(r.left + r.width / 2, r.top + r.height / 2); return { e, x, y, w: r.width }; }).filter(o => o.w > 4 && o.x > 0 && o.y > 0 && o.x < this.g.W && o.y < this.g.H); }
  fora() { if (this.vis) { this.vis = 0; this.cur.classList.remove('on'); this.cap = null; } }
  poe(x, y) { this.x = Math.max(2, Math.min(this.g.W - 2, x)); this.y = Math.max(2, Math.min(this.g.H - 2, y)); this.cur.style.transform = `translate(${this.x}px,${this.y}px)`; }
  manda(t, el = this.cap || this.sob()) { if (!el) return null; if (!el.isConnected) el = document.body; const g = this.g, [cx, cy] = g.inp.rot ? [g.H - this.y, this.x] : [this.x, this.y]; const P = Element.prototype, o = P.setPointerCapture; P.setPointerCapture = () => { }; try { el.dispatchEvent(new (t === 'click' ? MouseEvent : PointerEvent)(t, { bubbles: true, cancelable: true, clientX: cx, clientY: cy, pointerId: 77, pointerType: 'mouse', isPrimary: true, button: 0, buttons: t === 'pointerup' || t === 'click' ? 0 : 1 })); } finally { P.setPointerCapture = o; } return el; }
  sob() { const g = this.g, [cx, cy] = g.inp.rot ? [g.H - this.y, this.x] : [this.x, this.y]; return document.elementFromPoint(cx, cy); }
  menu(dt, B, edge, solta, mx, my, ml, ly) {
    const g = this.g; if (!this.on || g.mode === 'load' || g.mode === 'boot') { this.fora(); return; } const T = this.topo(), tela = T.firstElementChild; if (!this.vis || tela !== this.tela) { const L = this.alvos(); this.tela = tela; if (!this.vis || !L.some(o => Math.hypot(o.x - this.x, o.y - this.y) < 14)) { const a = L.find(o => o.e.matches('.on,.red')) || L[0]; if (a && g.mode !== 'cine') this.poe(a.x, a.y); } this.vis = 1; this.cur.classList.toggle('on', g.mode !== 'cine'); }
    if (g.mode === 'cine') { this.cur.classList.remove('on'); if (edge(0) || edge(1) || edge(9)) { if (this.salta > 0) { g.cine.skip(); this.salta = 0; } else { this.salta = 1.6; g.stage.classList.add('saltar'); } } if (this.salta > 0 && (this.salta -= dt) <= 0) g.stage.classList.remove('saltar'); return; }
    this.cur.classList.add('on'); if (ml) { this.poe(this.x + mx * dt * g.W * .62, this.y + my * dt * g.W * .62); this.manda('pointermove'); const q = this.sob()?.closest?.('button'); if (q && q !== this.ult) { this.ult = q; q.dispatchEvent(new PointerEvent('pointerenter')); } }
    if (Math.abs(ly) > .2) { let e = this.sob(); while (e && e !== g.stage && !(e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; if (e && e !== g.stage) e.scrollTop += ly * dt * 620; }
    this.rep -= dt; const d = [B[15] - B[14], B[13] - B[12]]; if (d[0] || d[1]) { if (edge(12) || edge(13) || edge(14) || edge(15) || this.rep <= 0) { this.rep = edge(12) || edge(13) || edge(14) || edge(15) ? .38 : .13; this.pula(d); } }
    if (edge(0)) { this.cap = this.sob(); this.manda('pointerdown'); this.cur.classList.add('dn'); } if (solta(0) && this.cap) { const c = this.cap; this.manda('pointerup'); this.cap = null; this.cur.classList.remove('dn'); const s = this.sob(); if (s && (s === c || c.contains(s) || s.contains(c)) && c.isConnected) this.manda('click', s === c || s.contains(c) ? c : s); }
    if (edge(1) || edge(9) && g.mode === 'pause') this.volta();
    if (edge(8) && g.mode === 'pause' && g.why === 'inv' && !g.ui.hasModal) g.resume();
    if (g.ui.open === 'inv' && !g.ui.hasModal && (edge(4) || edge(5))) { const t = [...T.querySelectorAll('.tabs button:not(.x)')], i = t.findIndex(e => e.classList.contains('on')); t[(i + (edge(5) ? 1 : t.length - 1)) % t.length]?.click(); }
  }
  volta() { const g = this.g, b = [...this.topo().querySelectorAll('button')].filter(e => e.offsetParent !== null && !e.disabled && VOLTA.test(e.textContent.trim())).pop(); if (b) b.click(); else if (g.ui.hasModal) g.ui.mod.onclick?.({ target: g.ui.mod }); else if (g.mode === 'pause' && ['menu', 'inv'].includes(g.why)) g.resume(); }
  // teclado fora do jogo: Esc volta atrás, Tab, I e M abrem e fecham a mala e o mapa, as setas saltam de botão em botão
  tecla(e) {
    const g = this.g, u = g.ui, c = e.code; if (e.repeat && !c.startsWith('Arrow') || !['pause', 'menu', 'over', 'end'].includes(g.mode)) return; const mala = g.mode === 'pause' && g.why === 'inv' && !u.hasModal; const D = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[c];
    if (D) { if (e.target.type === 'range' && D[0]) return; e.preventDefault(); const L = this.alvos().filter(o => o.e.matches('button,input')), f = document.activeElement, a = L.find(o => o.e === f) || L.find(o => o.e.classList.contains('on')); if (!a) { L[0]?.e.focus(); return; } let m = null, mv = 1e9; for (const o of L) { const x = o.x - a.x, y = o.y - a.y, p = x * D[0] + y * D[1], l = Math.abs(x * D[1]) + Math.abs(y * D[0]); if (p < 6) continue; const v = p + l * 2.2; if (v < mv) { mv = v; m = o; } } if (m) { m.e.focus(); m.e.scrollIntoView?.({ block: 'nearest' }); } return; }
    if (c === 'Escape' || c === 'KeyP' && g.why === 'menu' && !u.hasModal || c === 'KeyE' && g.why === 'doc') { if (g.mode === 'pause' || u.hasModal || g.montra) { e.preventDefault(); this.volta(); } return; }
    if (!mala) return; if (c === 'Tab' || c === 'KeyI') { e.preventDefault(); g.resume(); } else if (c === 'KeyM') { if (u.tab === 'mapa') g.resume(); else [...u.scr.querySelectorAll('.tabs button')].find(b => b.textContent.trim() === 'Mapa')?.click(); } else if (c === 'KeyR') [...u.scr.querySelectorAll('.acts button')].find(b => b.textContent.trim() === 'Rodar')?.click();
  }
  pula([dx, dy]) {
    const L = this.alvos(), s = this.sob(); if (dx && s?.type === 'range') { s.value = +s.value + dx * (s.max - s.min) / 16; s.dispatchEvent(new Event('input', { bubbles: true })); return; } let m = null, mv = 1e9;
    for (const o of L) { const a = o.x - this.x, b = o.y - this.y, f = a * dx + b * dy, l = Math.abs(a * dy) + Math.abs(b * dx); if (f < 6) continue; const v = f + l * 2.2; if (v < mv) { mv = v; m = o; } }
    if (!m) { for (const o of [...this.topo().querySelectorAll('nav,.slots,.opt,.panel')]) if (dy && o.scrollHeight > o.clientHeight + 4) { o.scrollTop += dy * 60; } return; } m.e.scrollIntoView?.({ block: 'nearest' }); const r = m.e.getBoundingClientRect(), [x, y] = this.g.inp.map(r.left + r.width / 2, r.top + r.height / 2); this.poe(x, y); m.e.dispatchEvent(new PointerEvent('pointerenter')); AU.play('ui2', { v: .15 });
  }
  // --- vibração: força grave, força aguda, milésimos
  treme(f, a, ms) {
    if (!this.g.opt.vib) return; const p = this.on && this.pad(); if (p) { const v = p.vibrationActuator; if (v?.playEffect) v.playEffect('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, f), weakMagnitude: Math.min(1, a) }).catch?.(() => { }); return; }
    if (navigator.vibrate) { navigator.vibrate(Math.max(8, Math.round(ms * (.25 + .5 * Math.max(f, a))))); return; } if (Math.max(f, a) > .3 && performance.now() - this.vt > 90) { this.vt = performance.now(); toque(); }
  }
}
