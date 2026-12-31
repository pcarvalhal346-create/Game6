// Capítulos II a IV: a vila de noite. A Perpétua nos altifalantes, o Snape Dog na escola, o padre no confessionário, o sino e a rádio.
import { AU } from './audio.js';
import { PZ } from './puzzles.js';
import { Enemy } from './enemies.js';
import { CABIDES, FILA } from '../world/draw.js';
import { ALTI } from '../world/vila.js';
import { Geo, meshGroup } from '../gfx/geo.js';
import { V } from '../models/vila.js';

const LA = 'Dra. Perpétua (altifalante):', SINO = [5.6, -9.4];
export const TIPS_VILA = 'As caixas do largo ainda têm corrente. Alguém as está a usar.';
export const LOCK_VILA = { chave_estudio: 'Trancada. Do outro lado, uma luz vermelha apagada: «No ar».', chave_torre: 'Trancada. É a porta que sobe para o sino.' };
const DEF = { facil: { max: 3, cad: 9.5 }, normal: { max: 4, cad: 7.5 }, dificil: { max: 5, cad: 6 } };
const NASCE = [[9.2, -5.4], [8.8, 6.4], [5.2, 9.6], [30.2, 4.4], [6.4, -8.6]], PRESOS = ['v_g1', 'v_q1', 'v_co1', 'v_s1', 'v_e1'];
const OCUPADO = ['dead', 'fake', 'chase', 'attack', 'grab', 'stagger', 'down', 'rise'];

export class Vila {
  constructor(st) { this.st = st; this.g = st.g; this.sino = 0; this.toque = 0; this.aq = 0; this.on = 0; this.wv = 0; this.nw = 0; this.rt = 0; this.al = null; this.alc = 0; this.conv = 0; }
  get F() { return this.g.S.flags; }
  diz(t, s, w, p) { this.g.ui.sub(t, s, w, p); }
  leal(t, s, k) { this.diz(t, s, LA, this.ponto(k || this.perto())); }
  ponto(k) { const [x, y, z] = ALTI[k]; return { x, y, z }; }
  perto(longe) { const p = this.g.pl.pos; return Object.keys(ALTI).sort((a, b) => (Math.hypot(ALTI[a][0] - p.x, ALTI[a][2] - p.z) - Math.hypot(ALTI[b][0] - p.x, ALTI[b][2] - p.z)) * (longe ? -1 : 1))[0]; }
  // --- ao preparar a zona
  enter() {
    const F = this.F, Z = this.g.zone; { const s = new Geo(3), f = Z.room.fora; V.sino(s, 0, -.95, 0, 1.4); this.bronze = meshGroup(s, (n, o) => f.mat(n, o)); this.bronze.position.set(6.62, 12.35, -14.05); Z.scene.add(this.bronze); this.bal = 0; }
    if (F.v_emis) this.luzes(); if (F.v_ronda) this.ronda(26, F.v_emis ? [0, 7] : [0, 22]); if (F.v_ponte) this.esvazia(); this.radio();
  }
  radio() { for (const [x, z] of [[-4.6, 26.4], [4.6, 17], [8.7, 12.4], [-8.8, -12.4], [13.6, 8.6], [17.6, -4]]) this.g.loopAt('lab', { x, y: 1.6, z }, .10); if (!this.F.v_leal) this.g.loopAt('sirene', { x: 0, y: 8, z: 96 }, .5); }
  luzes() { const r = this.g.zone.room.torre; if (r.elec) r.elec.base = 1.6; }
  arrive() {
    const g = this.g, F = this.F; if (F.vilav) return; F.vilav = 1; F.v_t0 = g.S.time; g.cine.play('v_chegada').then(() => { this.st.obj('Atravessa a vila. A Quinta da Surdina fica para lá do largo.'); g.after(1, () => this.diz('Devagar. Estão à porta das próprias casas, à espera que alguém abra.', 3.6)); g.saveGame('auto'); });
  }
  ronda(hu, at) { const g = this.g; if (g.enx) return; const e = new Enemy(g, { id: 'ronda_v', k: 'mutante', x: at[0], z: at[1], st: 'wander', ry: Math.PI }, g.zone.roomAt(...at)); e.hu = hu; g.enemies.push(e); g.enx = e; }
  esvazia() { const g = this.g; g.enemies = g.enemies.filter(e => { if (e.kind !== 'zumbi' || ['dead', 'fake'].includes(e.state)) return true; if (g.pl.grab === e) g.pl.grab = null; e.dispose(); return false; }); }
  // --- a cada instante
  update(dt) {
    const g = this.g, F = this.F; this.badala(dt); if (this.sino > 0) { // o sino: vão todos para debaixo da torre
      this.sino -= dt; this.toque -= dt; if (this.toque <= 0) { this.toque = 2.5; AU.play('bell', { v: 1, p: { x: 6.6, y: 10, z: -14 }, max: 160, ref: 14, jit: 0 }); if (g.room?.id === 'torre') g.pl.shake = Math.max(g.pl.shake, .30); this.chama(); }
      if (this.sino <= 0) { g.ui.toast('O sino calou-se', null, 'Agora só te ouvem a ti.'); for (const e of g.enemies) if (e.sinado && !['dead', 'fake'].includes(e.state)) { e.sinado = 0; if (!['chase', 'attack', 'grab'].includes(e.state)) e.set(e.o.id.startsWith('v_h') ? 'wander' : 'search', 6); } }
    }
    if (this.al) this.isca(dt); if (this.alc > 0) this.alc -= dt; if (this.on) this.defesa(dt);
    if (F.v_gav && !F.v_mem && g.room?.id === 'recreio' && !g.ui.fala()) { F.v_mem = 1; this.leal('Ainda te lembras do teu pai?', 2.4, 'escola'); this.diz('Lembro-me de ele sair de casa e não voltar.', 3, 'QuimZé:'); this.leal('Tiveste problemas de audição quando eras pequeno, não foi?', 3.6, 'escola'); this.diz('Quem é que lhe disse isso?', 2.2, 'QuimZé:'); }
  }
  badala(dt, on = this.sino > 0) { this.bal += ((on ? .42 : 0) - this.bal) * Math.min(1, dt * (on ? 1.6 : .5)); this.bt = (this.bt || 0) + dt; this.bronze.rotation.z = Math.sin(this.bt * 2.513) * this.bal; this.bronze.visible = true; }
  chama() {
    for (const e of this.g.enemies) { if (e.kind !== 'zumbi' || OCUPADO.includes(e.state) || e.gone || PRESOS.includes(e.id)) continue; const d = Math.hypot(e.x - SINO[0], e.z - SINO[1]); if (!e.sg) { const a = Math.random() * 6.28, r = .6 + Math.random() * 2.4; e.sg = [SINO[0] + Math.cos(a) * r, SINO[1] + Math.sin(a) * r * .8]; } e.sinado = 1; e.aware = 0; if (d < 3.4) { if (e.state !== 'search') e.set('search', 9); continue; } e.goal = e.sg; if (e.state !== 'investigate') e.set('investigate'); }
  }
  // a Perpétua puxa-os para o altifalante mais afastado
  pede() {
    const g = this.g; AU.play('sw', { v: .5 }); if (!this.F.v_leal) { this.diz('Morto. Mas o auscultador ainda está quente.', 3); return; } if (this.sino > 0 || this.on || this.al) { this.diz('Não atende.', 1.6); return; } if (this.alc > 0) { this.diz('Ainda não, Joaquim. Dá-me um minuto.', 2.4, 'Dra. Perpétua (telefone):'); return; }
    this.alc = 70; this.diz('Fica quieto. Vou levá-los daí.', 2.2, 'Dra. Perpétua (telefone):'); const k = this.perto(1); g.after(2, () => { this.al = { k, t: 16, n: 0 }; g.ui.toast('Altifalante ligado', null, { escola: 'Vão todos para o recreio da escola.', rua: 'Vão todos para a Rua da Fonte.', cafe: 'Vão todos para a porta do café.', igreja: 'Vão todos para a porta da igreja.', cemiterio: 'Vão todos para o cemitério.' }[k]); });
  }
  isca(dt) {
    const g = this.g, A = this.al, [ax, , az] = ALTI[A.k]; A.t -= dt; A.n -= dt; if (A.n <= 0) { A.n = 2.6; AU.play('charge', { v: 1, r: .7, jit: 0, p: this.ponto(A.k), max: 80, ref: 7 }); for (const e of g.enemies) { if (e.kind !== 'zumbi' || e.gone || OCUPADO.includes(e.state) || PRESOS.includes(e.id) || Math.hypot(e.x - ax, e.z - az) > 42) continue; const a = Math.random() * 6.28; e.goal = [ax + Math.cos(a) * 1.6, az + Math.sin(a) * 1.6]; e.aware = 0; e.isc = 3; if (Math.hypot(e.x - ax, e.z - az) < 2.6) { if (e.state !== 'search') e.set('search', 5); } else if (e.state !== 'investigate') e.set('investigate'); } } if (A.t <= 0) this.al = null;
  }
  // um minuto a aquecer as válvulas, com a vila inteira a entrar no café
  defesa(dt) {
    const g = this.g, F = this.F, D = DEF[g.S.diff] || DEF.normal; if (g.pl.dead) { this.on = 0; g.ui.timer(null); return; } this.aq -= dt; g.ui.timer(Math.max(0, this.aq)); this.wv -= dt; this.rt -= dt;
    if (this.wv <= 0 && this.aq > 5) { const vivos = g.enemies.filter(e => e.onda && e.state !== 'dead').length; this.wv = vivos < D.max ? D.cad * (.8 + Math.random() * .4) : 1.5; if (vivos < D.max) this.vem(); }
    if (this.rt <= 0) { this.rt = 2.2; for (const e of g.enemies) if ((e.onda || e === g.enx && this.rv === 1) && ['idle', 'wander', 'search', 'return', 'investigate'].includes(e.state)) { e.goal = [g.pl.pos.x, g.pl.pos.z]; if (e.state !== 'investigate') e.set('investigate'); } }
    if (this.aq < 20 && !this.rv) { this.rv = 1; if (g.enx) { const e = g.enx, d = e.dist(); if (d > 9 || e.state === 'down') { if (!e.vis) { e.x = 9.4; e.z = 1.8; e.path = null; e.room = g.zone.room.largo; e.a.setRoom(e.room); } } if (e.state !== 'down') { e.hu = 0; e.goal = [g.pl.pos.x, g.pl.pos.z]; e.set('investigate'); } } else this.ronda(0, [9.4, 1.8]); AU.play('roar', { quem: 'mutante', v: 1, p: { x: 10, y: 1.6, z: 1.8 }, max: 60, occ: 1 }); this.diz('É o Snape Dog. Está no largo.', 2.4); }
    if (this.aq <= 0) { this.on = 0; F.v_ar = 1; g.ui.timer(null); AU.play('power', { v: .9 }); g.zone.room.estudio.elec.base = 1.5; this.st.obj('Passa a linha à Perpétua: a mesa de emissão, no estúdio.'); g.ui.toast('No ar', null, 'O emissor está quente. Estúdio, nas traseiras do café.'); this.diz('Já tenho sinal. Agora passa-me a linha.', 3, 'Dra. Perpétua (telefone):'); }
  }
  vem() { // nasce onde não se vê
    const g = this.g, Z = g.zone, p = g.pl.pos; const L = NASCE.filter(([x, z]) => { const r = Z.roomAt(x, z), d = Math.hypot(x - p.x, z - p.z); return d > 7.5 && (!Z.vis?.has(r) || !Z.los({ x: p.x, z: p.z }, { x, z })); }); const c = L[(Math.random() * L.length) | 0]; if (!c) return; const e = new Enemy(g, { id: 'v_o' + (this.nw++) + '_' + (g.S.time | 0), k: 'zumbi', x: c[0], z: c[1], st: 'wander', skin: [0, 2, 3][this.nw % 3] + 4, drop: this.nw % 3 === 0 ? (Math.random() < .35 ? 'cartuchos' : 'mun9') : undefined, dn: this.nw % 3 === 0 ? 6 : undefined }, Z.roomAt(...c)); e.onda = 1; e.goal = [p.x, p.z]; g.enemies.push(e); e.set('investigate'); this.abre(c[0] > 25);
  }
  abre(q) { const d = this.g.zone.door[q ? 'v_qt' : 'v_caf']; if (q && d.lock) return; if (d.target <= 0 && Math.random() < .5) this.g.after(3, () => { if (d.target <= 0 && this.on) { d.toggle(this.g.pl.pos.x, this.g.pl.pos.z, 1); AU.play('door_wood', { k: 2, v: 1, p: { x: d.x, y: 1, z: d.z } }); } }); }
  // --- acontecimentos
  trig(id) {
    const g = this.g, F = this.F, st = this.st; switch (id) {
      case 't_rua': this.diz('O carteiro. O homem do talho. Cada um à sua porta.', 3.4); break;
      case 't_largo': g.cine.play('v_leal').then(() => { F.v_leal = 1; g.enemies.filter(e => /^v_l\d/.test(e.id) && !['dead', 'fake'].includes(e.state)).forEach((e, i) => { e.x = -8.6 - (i % 3) * 1.3; e.z = (i - 2) * 1.1; e.path = null; e.home = [e.x, e.z]; e.set('idle'); }); g.loops = (g.loops || []).filter(l => l.n !== 'sirene' || (l.h?.stop?.(.4), 0)); this.al = { k: 'escola', t: 14, n: 0 }; st.obj('A Perpétua precisa do emissor da rádio. Vê como se liga: estúdio, nas traseiras do Café Central.'); g.after(1.5, () => g.ui.toast('Telefones', null, 'Na cabine do largo e no café podes pedir à Perpétua que os afaste.')); g.saveGame('auto'); }); break;
      case 't_igreja': if (!F.v_emis) { const v = g.enemies.filter(e => e.id.startsWith('v_i') && e.state === 'idle').length; if (v > 2) g.cine.play('v_igreja').then(() => { if (!F.v_padre) st.obj(g.inv.key('chave_torre') ? 'Liga o emissor na torre.' : 'A torre está trancada. Procura o padre Hilário: ainda há velas acesas.'); }); } break;
      case 't_cabides': g.cine.play('v_ronda').then(() => { F.v_ronda = 1; g.spawnCond(); g.after(8, () => this.ronda(34, [0, 22])); g.saveGame('auto'); }); break;
      case 't_cem': if (!F.v_emis) this.diz('O portão do largo abre por este lado.', 2.6); break;
    }
  }
  read(id) {
    const F = this.F, st = this.st; if (id === 'v_radio' && !F.v_emis) st.obj('Precisas da chave do estúdio (escola, do outro lado do largo) e do emissor ligado (torre da igreja).'); if (id === 'v_ilda' && !F.v_gav) st.obj('Abre a gaveta: os bonecos dos cabides dos quatro meninos da fila da frente, da janela para a porta.'); if (id === 'v_padre' && !F.v_padre) st.obj('O padre Hilário está no confessionário, à entrada da igreja.');
    const R = { v_ilda: ['Doze. Ela salvou-os aos doze.', 3], v_padre: ['No confessionário. Ainda pode estar vivo.', 2.8], v_equipa: ['«Ninguém sai.» E a Isaura passou por aqui.', 3], v_disj: ['Dezasseis certos. Sem o sino.', 2.6] }[id]; if (R && !F['li_' + id]) { F['li_' + id] = 1; this.g.after(.5, () => this.diz(...R)); }
  }
  picked(k) { const F = this.F; if (k === 'chave_estudio') this.st.obj(F.v_emis ? 'Volta ao estúdio, nas traseiras do café.' : g0(this.g) ? 'Tens as duas chaves. Liga o emissor na torre da igreja.' : 'Já tens a chave do estúdio. Falta o emissor, na torre da igreja.'); if (k === 'chave_torre' && !F.v_emis) this.st.obj('Abre a torre, à entrada da igreja, e liga o emissor.'); }
  label(i) {
    const F = this.F; switch (i.id) {
      case 'gaveta': return F.v_gav ? null : i.label; case 'emissor': return F.v_emis ? null : i.label; case 'mesa': return this.on || F.v_ponte ? null : F.v_ar ? 'Passar a linha à Perpétua' : i.label; case 'confess': return F.v_padre ? 'Falar com o padre' : i.label; default: return i.label; }
  }
  use(i) {
    const g = this.g, F = this.F, st = this.st; const pz = (fn, ...a) => { g.pause('puzzle'); fn.call(PZ, g.ui, ...a); }; const back = f => r => { g.resume(); if (r) f(r); };
    switch (i.id) {
      case 'cabine': case 'telefone': this.pede(); break;
      case 'jazigo': this.diz('Os meus avós. A mãe nunca nos trouxe cá, e nunca disse porquê.', 3.6); break;
      case 'confess': if (F.v_padre) { this.diz(F.v_ponte ? 'Vai, filho. Eu abro-lhes a porta de manhã.' : F.v_emis ? 'Pela sacristia. Vai pela sacristia.' : 'Shhh.', 2.4, 'Padre Hilário:', { x: -3.6, y: 1.4, z: -14.6 }); break; } g.cine.play('v_padre').then(() => { F.v_padre = 1; g.gain('chave_torre'); st.obj('Abre a torre, à entrada da igreja, e liga o emissor.'); g.saveGame('auto'); }); break;
      case 'gaveta': pz(PZ.wheels, { title: 'Gaveta da professora', hint: 'Quatro bonecos em fila. Os mesmos dos cabides, à entrada da escola.', faces: CABIDES.map(c => c[1]), answer: FILA.map(n => CABIDES.find(c => c[0] === n)[1]), sym: 1 }, back(() => { F.v_gav = 1; g.gain('chave_estudio'); g.saveGame('auto'); g.after(1.4, () => { st.wakeBy('ev:gaveta', .2); AU.play('metalhit', { v: .7, p: { x: -33.4, y: .6, z: -3.6 } }); }); })); break;
      case 'emissor': pz(PZ.disjuntores, back(() => this.liga()), () => { g.noise(i.x, i.z, 11, null); g.pl.shake = .25; }); break;
      case 'mesa': if (F.v_ar) { this.ponte(); break; } if (!F.v_emis) { AU.play('sw', { v: .5 }); this.diz('Tudo morto. Falta o emissor, na torre.', 2.8); st.obj('Liga o emissor na torre da igreja.'); break; } this.aquece(); break;
      case 'sair_v': if (!F.v_ponte) { AU.play('moan', { k: 6, v: .7, p: { x: 36, y: 1, z: -21.7 }, occ: 1 }); this.diz('O caminho está cheio deles. Daqui não passo sem a Perpétua os levar.', 3.4); break; } if (g.enemies.some(e => ['chase', 'attack', 'grab', 'hunt'].includes(e.state) && e.dist() < 3)) { this.diz('Com eles em cima, não.', 2); break; } AU.play('gate', { v: .8 }); g.goto('casa'); break;
    }
  }
  liga() {
    const g = this.g, F = this.F, st = this.st; F.v_emis = 1; F.v_sino = 1; AU.play('power', { v: 1 }); this.luzes(); g.after(.8, () => g.cine.play('v_sino').then(() => {
      g.spawnCond(); this.sino = 46; this.toque = 0; for (const e of g.enemies) e.sg = null; this.ronda(30, [0, 9]); const S = g.enemies.find(e => e.id === 'v_sin'); if (S && S.state !== 'dead') { S.goal = [g.pl.pos.x, g.pl.pos.z]; S.aware = 1; S.set('hunt'); } g.S.doors.v_igr = { u: 1, o: 1 }; const d = g.zone.door.v_igr; if (d.target <= 0) { d.toggle(0, -14, 1); g.doorSound(d); }
      st.obj('O Sineiro acordou e a vila vem toda ao sino. Sai pela sacristia, atravessa o cemitério e entra no café pelas traseiras.'); this.diz('Deixa-os entrar. Depois, pela sacristia.', 3); g.saveGame('auto');
    }));
  }
  aquece() { const g = this.g; this.on = 1; if (g.enx) { const e = g.enx; e.hu = 99; if (!e.vis) { e.x = 0; e.z = 10; e.path = null; e.room = g.zone.room.largo; e.a.setRoom(e.room); } e.set('wander'); } this.aq = 60; this.wv = 3; this.rt = 0; this.rv = 0; AU.play('power', { v: .6, r: .8 }); g.loopAt('gerador', { x: 24.2, y: 1, z: -4 }, .4); this.diz('As válvulas levam um minuto a aquecer. Aguenta, Joaquim.', 3.4, 'Dra. Perpétua (telefone):'); this.st.obj('Aguenta um minuto, até o emissor estar quente.'); g.saveGame('auto'); }
  ponte() { const g = this.g, F = this.F; if (F.v_ponte) return; g.cine.play('v_ponte').then(() => { F.v_ponte = 1; this.esvazia(); this.st.obj('Atravessa o cemitério e sai pelo portão do caminho velho.'); g.after(1, () => this.diz('Uma casa fechada, no caminho velho. Vou parar lá, pois claro.', 3.2)); g.saveGame('auto'); }); }
}
const g0 = g => g.inv.key('chave_torre');
