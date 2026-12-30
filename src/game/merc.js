// Mercenários: sobreviver contra o relógio. Cada morte dá pontos e segundos; as seguidas valem mais.
import { AU } from './audio.js';
import { Enemy } from './enemies.js';
import { ITEMS } from './items.js';
import { clamp } from '../util.js';
import { ARENAS } from '../world/merc.js';
const $ = s => document.querySelector(s);
const VALE = { zumbi: [100, 4], socorrista: [180, 6], mastim: [150, 5], mutante: [2500, 45] }; // pontos, segundos
export const NOTAS = [[0, 'Sussurro'], [5000, 'Elegia'], [12000, 'Cantata'], [25000, 'Sinfonia']];
export const nota = p => NOTAS.filter(q => p >= q[0]).pop()[1];
export const QUEM = {
  quimze: { n: 'QuimZé', d: 'Caçadeira e mira.', armas: ['pistola', 'espingarda'], pecas: { mira: 1, cartucheira: 1 }, itens: [['mun9', 42], ['cartuchos', 14], ['penso', 1], ['ligadura', 2], ['incendiaria', 2]], mag: { pistola: 7, espingarda: 2 } },
  ines: { n: 'Isaura', d: 'Doze balas e silenciador.', armas: ['pistola'], pecas: { carregador: 1, coronha: 1 }, sil: 1, itens: [['mun9', 84], ['kit', 1], ['ligadura', 2], ['incendiaria', 3], ['frasco', 3]], mag: { pistola: 12 } },
};
const LS = 'merc'; let mem = {};
export const recordes = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return mem; } };
const guarda = R => { mem = R; try { localStorage.setItem(LS, JSON.stringify(R)); } catch { /* só fica até fechar a página */ } };
export class StoryMerc {
  constructor(game) { this.g = game; this.tips = { noite: 'Cada morte dá segundos. A faca dá mais.', vila: 'As mortes seguidas valem mais.', cave: 'Os relógios de bolso dão trinta segundos.' }; this.trancas = { merc: 'Por aqui não. O relógio não pára.' }; this.inicio = game.S.merc.arena; }
  prepara() { const g = this.g, S = g.S, Q = QUEM[S.merc.quem]; for (const k of Q.armas) g.inv.add(k); for (const [k, n] of Q.itens) g.inv.add(k, n); S.pecas = { ...Q.pecas }; S.sil = Q.sil || 0; S.mag = { ...Q.mag }; S.flags = { energia: 1, merc: 1, mans: 1 }; g.pl.weapon = 'pistola'; g.ui._w = null; }
  porta() { return false; } rotulo() { return null; } fica() { return true; } soro() { } read() { } use() { } trig() { } summon() { } bossDead() { } label() { return ''; } final() { return ['', '']; } fins() { return ['O relógio parou.', 'O relógio parou.', 'O relógio parou.']; }
  obj(t) { this.g.S.obj = t; } say(t, s = 2, who) { this.g.ui.sub(t, s, who); }
  enter(id) {
    const g = this.g, Z = g.zone, A = this.A = ARENAS[id]; this.t = 120; this.pts = 0; this.comb = 0; this.cmax = 0; this.ct = 0; this.n = 0; this.vivo = 0; this.sp = 1.5; this.prox = 95; this.mort = []; this.fim = 0; this.av = {}; this.cont = { zumbi: 0, socorrista: 0, mastim: 0, mutante: 0 };
    for (const r of Z.rooms) if (r.elec) r.elec.base = 1; this.salas = Z.rooms.filter(r => A.salas.includes(r.id)); for (const d of Z.doors) if (d.lock) d.fechada = 1;
    A.horas.forEach((p, i) => this.poe('relogio', p, 'h' + i)); A.caixas.forEach((p, i) => this.poe(['mun9', 'cartuchos', 'ligadura', 'mun9'][i], p, 'c' + i)); if (A.start.sala) { const r = Z.room[A.start.sala], q = this.livre(r); g.pl.place(q.x, q.z, 0); }
  }
  livre(r, m = .9) { const Z = this.g.zone; for (let i = 0; i < 24; i++) { const q = { x: r.x0 + m + Math.random() * Math.max(.1, r.w - 2 * m), z: r.z0 + m + Math.random() * Math.max(.1, r.d - 2 * m) }, a = { ...q }; Z.collide(q, .32); if (Math.hypot(a.x - q.x, a.z - q.z) < .02 && Z.roomAt(q.x, q.z) === r) return q; } return { x: r.cx, z: r.cz }; }
  poe(k, p, id) { const g = this.g, Z = g.zone; let q = typeof p === 'string' ? this.livre(Z.room[p]) : { x: p[0], z: p[1] }; Z.collide(q, .3); const n = { mun9: 12, cartuchos: 5, ligadura: 1, relogio: 1 }[k]; g.drop(k === 'cartuchos' && !g.inv.has('espingarda') ? 'mun9' : k, q.x, q.z, n); void id; }
  arrive() { const g = this.g; $('#merc').classList.add('on'); this.hud(1); g.ui.toast(ITEMS.relogio.n, 'relogio', 'Procura-os: +30 s cada'); g.after(.6, () => this.say('Dois minutos. Vamos a isto.', 2.4)); AU.music('caca'); }
  picked(id, k) { if (k !== 'relogio') return; void id; this.mais(30, 'Relógio'); }
  mais(s, t) { this.t = Math.min(300, this.t + s); this.salta(`+${s} s`, t, 'tm'); }
  salta(a, b, c = '') { const e = document.createElement('div'); e.className = c; e.innerHTML = `<b>${a}</b>${b ? `<small>${b}</small>` : ''}`; const L = $('#mercl'); L.append(e); while (L.children.length > 4) L.firstChild.remove(); setTimeout(() => e.remove(), 1500); }
  morreu(e, zona, w) { // chamado por cada criatura que cai
    if (this.fim) return; const [p, s] = VALE[e.kind] || VALE.zumbi; this.comb = this.ct > 0 ? this.comb + 1 : 1; this.ct = 9; this.cmax = Math.max(this.cmax, this.comb); this.n++; this.cont[e.kind]++; const cab = zona === 'head', fa = w === 'faca'; let v = p * (1 + Math.min(this.comb - 1, 10) * .1) * (fa ? 1.6 : cab ? 1.4 : 1); v = Math.round(v / 10) * 10; this.pts += v; const sg = Math.max(1, Math.round((s + (fa ? 4 : cab ? 2 : 0)) * (e.kind === 'mutante' ? 1 : clamp(1.05 - this.vivo / 300, .08, 1)))); /* o tempo ganho vai encolhendo */ this.t = Math.min(300, this.t + sg); this.salta('+' + v, `${fa ? 'Faca · ' : cab ? 'Cabeça · ' : ''}+${sg} s`); this.mort.push(e); if (this.comb === 10) this.say('Dez seguidos. Venham mais.', 2);
    const g = this.g, r = Math.random(), poucas = g.inv.count('mun9') < 20; if (e.kind === 'mutante') { g.drop('kit', e.x + .5, e.z, 1); g.drop('mun9', e.x - .4, e.z, 20); if (g.inv.has('espingarda')) g.drop('cartuchos', e.x, e.z + .5, 6); } else if (r < (poucas ? .66 : .34)) g.drop('mun9', e.x, e.z, 7 + Math.random() * 6 | 0); else if (r < (poucas ? .80 : .48) && g.inv.has('espingarda')) g.drop('cartuchos', e.x, e.z, 2 + Math.random() * 2 | 0); else if (r > .93) g.drop(g.pl.hp < 50 ? 'penso' : 'ligadura', e.x, e.z, 1); else if (r > .90) g.drop('incendiaria', e.x, e.z, 1);
  }
  nasce(k) { // longe e fora de vista, mas com caminho até cá
    const g = this.g, Z = g.zone, p = g.pl.pos; for (let i = 0; i < 14; i++) { const r = this.salas[Math.random() * this.salas.length | 0], q = this.livre(r, .8), d = Math.hypot(q.x - p.x, q.z - p.z); if (d < 9 || d > 34 || Z.vis?.has(r) && d < 22 && Z.los(p, q)) continue; if (!Z.path(q.x, q.z, p.x, p.z, true)) continue; const e = new Enemy(g, { id: 'mk' + (this.id = (this.id || 0) + 1), k, x: q.x, z: q.z, st: 'idle', skin: Math.random() * 8 | 0, mortal: 1, merc: 1 }, r); e.k = { ...e.k, pressa: 1, run: e.k.run * (k === 'zumbi' ? 1.15 + Math.min(.35, this.vivo / 600) : 1) }; if (k === 'mutante') { e.hu = 1e9; g.enx = e; } g.enemies.push(e); e.goal = [p.x, p.z]; e.set('investigate'); return e; } return null;
  }
  escolhe() { const v = this.vivo, r = Math.random(), K = this.A.kinds; if (K.includes('mastim') && v > 25 && r < Math.min(.30, .10 + v / 900)) return 'mastim'; if (K.includes('socorrista') && r < Math.min(.45, .15 + v / 700)) return 'socorrista'; return 'zumbi'; }
  update(dt) {
    const g = this.g, p = g.pl.pos; if (this.fim) return; if (g.pl.dead) { this.acaba(true); return; } this.vivo += dt; this.t -= dt; if (this.ct > 0 && (this.ct -= dt) <= 0) this.comb = 0; const E = g.enemies.filter(e => e.state !== 'dead' && !e.gone), max = Math.min(g.pl3.q.h < 500 ? 6 : 8, 4 + this.vivo / 40 | 0);
    if ((this.sp -= dt) <= 0) { this.sp = E.length < 2 ? .5 : clamp(3.4 - this.vivo / 90, 1.3, 3.4); if (E.length < max) this.nasce(this.escolhe()); } if (this.vivo > this.prox) { this.prox += 130; if (this.nasce('mutante')) { this.say('Esse não. Esse conheço-lhe os passos.', 2.6); AU.play('roar', { v: .8, quem: 'mutante' }); } else this.prox -= 125; }
    for (const i of g.room?.inter || []) if (i.drop && i.t === 'item' && !g.S.taken[i.id] && !(i.ja > this.vivo) && Math.hypot(i.x - p.x, i.z - p.z) < .85) { i.ja = this.vivo + 4; g.doUse(i); break; } // apanha ao passar
    if ((this.ch = (this.ch || 0) - dt) <= 0) { this.ch = .8; for (const e of E) { if (['idle', 'wander', 'search', 'return'].includes(e.state) || e.state === 'investigate' && e.stT > 3) { e.goal = [p.x + (Math.random() - .5) * 2, p.z + (Math.random() - .5) * 2]; if (e.state !== 'investigate') e.set('investigate'); else e.stT = 0; } if (!e.vis && e.dist() > 40) { e.gone = 1; } } } // vêm sempre ter contigo
    if (this.mort.length > 9) { let i = this.mort.findIndex(e => e.done && (!e.vis || !e.frente())); if (i < 0 && this.mort.length > 15) i = 0; if (i >= 0) { const e = this.mort.splice(i, 1)[0]; e.dispose(); g.enemies = g.enemies.filter(q => q !== e); } } if (E.some(e => e.gone)) { g.enemies = g.enemies.filter(e => { if (e.gone) e.dispose(); return !e.gone; }); }
    if (this.t < 60 && !this.av.m) { this.av.m = 1; } if (this.t > 75) this.av.m = 0; if (this.t < 60 && this.av.m === 1) { this.av.m = 2; this.say('Um minuto.', 1.4); } if (this.t < 10) { const s = Math.ceil(this.t); if (s !== this.av.s) { this.av.s = s; AU.play('tick', { v: .9 }); if (s === 10) this.say('Dez segundos!', 1.4); } } if (this.t <= 0) { this.t = 0; this.acaba(false); } this.hud();
  }
  hud(f) { const s = Math.ceil(this.t); if (f || s !== this._s) { this._s = s; const e = $('#timer'); this.g.ui.timer(this.t); e.classList.toggle('calmo', s > 20); } if (f || this._p !== this.pts || this._c !== this.comb) { this._p = this.pts; this._c = this.comb; $('#mercp').textContent = this.pts.toLocaleString('pt-PT'); $('#mercc').textContent = this.comb > 1 ? '×' + this.comb : ''; } $('#mercb').style.width = clamp(this.ct / 9) * 100 + '%'; }
  acaba(morto) {
    const g = this.g, M = g.S.merc, ui = g.ui; this.fim = 1; const R = recordes(), k = M.arena + '.' + M.quem, antes = R[k]?.p || 0, novo = this.pts > antes; if (novo) R[k] = { p: this.pts, n: this.n, c: this.cmax, t: Math.round(this.vivo) }; guarda(R); AU.play('bell', { v: .9 }); if (!morto) this.say('Acabou o tempo. Já chega.', 2.2); g.inp.on(false); g.pl.invul = 99;
    g.after(morto ? 2.8 : 1.6, () => { AU.music('fim'); ui.timer(null); $('#merc').classList.remove('on'); ui.show(false); ui.boss(null); ui.fade(true, 700).then(() => { ui.q.toast.innerHTML = ''; ui.clearSubs(); g.mode = 'over'; ui.fade(false, 300); ui.mercFim(this, { morto, antes, novo }); }); });
  }
}
