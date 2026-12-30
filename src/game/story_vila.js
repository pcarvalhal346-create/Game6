// Último capítulo do QuimZé: a vila. Café, escola, igreja, o sino que chama toda a gente e a rádio que os faz parar.
import { AU } from './audio.js';
import { PZ } from './puzzles.js';
import { Actor } from '../models/monsters.js';
import { Enemy } from './enemies.js';
import { CABIDES, FILA } from '../world/draw.js';
import { Geo, meshGroup } from '../gfx/geo.js';
import { V } from '../models/vila.js';

const QZ = 'QuimZé:', IN = 'Inês:', IR = 'Inês (rádio):'; const SINO = [5.6, -9.4], CARRO = [1.5, 35.4];
export const TIPS_VILA = 'Vêm sempre ao sino. E ouvem rádio em todas as cozinhas do vale.';
export const LOCK_VILA = { chave_estudio: 'Trancada. Do outro lado, uma luz vermelha apagada: «No ar».', chave_torre: 'Trancada. É a porta que sobe para o sino.' };
const DEF = { facil: { max: 3, cad: 9.5 }, normal: { max: 4, cad: 7.5 }, dificil: { max: 5, cad: 6 } };
const NASCE = [[9.2, -5.4], [8.8, 6.4], [5.2, 9.6], [30.2, 4.4], [6.4, -8.6]];

export class Vila {
  constructor(st) { this.st = st; this.g = st.g; this.sino = 0; this.toque = 0; this.aq = 0; this.on = 0; this.wv = 0; this.nw = 0; this.rt = 0; }
  get F() { return this.g.S.flags; }
  diz(t, s, w) { this.st.say(t, s, w); }
  // --- ao preparar a zona
  enter() {
    const g = this.g, F = this.F, Z = g.zone; if (F.ines_salva && !F.v_emis) { const r = Z.room.rua, a = this.st.ines = new Actor('ines', r, { day: 1 }); a.root.position.set(CARRO[0], Z.groundY(...CARRO), CARRO[1]); a.root.rotation.y = Math.PI; Z.scene.add(a.root); }
    { const s = new Geo(3), f = Z.room.fora; V.sino(s, 0, -.95, 0, 1.4); this.bronze = meshGroup(s, (n, o) => f.mat(n, o)); this.bronze.position.set(6.62, 12.35, -14.05); Z.scene.add(this.bronze); this.bal = 0; }
    if (F.v_emis) { this.luzes(); this.ronda(26, [0, 7]); } this.radio();
  }
  radio() { for (const [i, x, z] of [[0, -4.6, 26.4], [1, 4.6, 17], [2, 8.7, 12.4], [3, -8.8, -12.4], [4, 13.6, 8.6], [5, 17.6, -4]]) { void i; this.g.loopAt('lab', { x, y: 1.6, z }, .10); } }
  luzes() { const r = this.g.zone.room.torre; if (r.elec) r.elec.base = 1.6; }
  arrive() {
    const g = this.g, F = this.F; if (F.vilav) return; F.vilav = 1; F.v_t0 = g.S.time; g.cine.play('v_chegada').then(() => { this.st.obj('Lê os nomes na rádio: o estúdio é nas traseiras do Café Central, no largo.'); g.after(1, () => this.diz(F.ines_salva ? 'Devagar. Se não lhes mexeres, não te mexem.' : 'Devagar. Estão à porta das próprias casas, à espera que alguém abra.', 3.6, F.ines_salva ? IN : undefined)); g.saveGame('auto'); });
  }
  ronda(hu, at) { const g = this.g; if (g.enx) return; const e = new Enemy(g, { id: 'osvaldo_v', k: 'mutante', x: at[0], z: at[1], st: 'wander', ry: Math.PI }, g.zone.roomAt(...at)); e.hu = hu; g.enemies.push(e); g.enx = e; }
  // --- a cada instante
  update(dt) {
    const g = this.g, F = this.F, Z = g.zone, p = g.pl.pos, I = this.st.ines;
    if (I) { const a = I.root, d = Math.hypot(p.x - a.position.x, p.z - a.position.z); if (d < 7) a.rotation.y += Math.sin(Math.atan2(p.x - a.position.x, p.z - a.position.z) - a.rotation.y) * dt * 2; a.visible = !!Z.vis?.has(I.room) && d < 30; I.speed = 0; I.play('idle'); if (a.visible) I.pose(dt); }
    this.badala(dt); if (this.sino > 0) { // o sino: vão todos para debaixo da torre
      this.sino -= dt; this.toque -= dt; if (this.toque <= 0) { this.toque = 2.5; AU.play('bell', { v: 1, p: { x: 6.6, y: 10, z: -14 }, max: 160, ref: 14, jit: 0 }); if (g.room?.id === 'torre') g.pl.shake = Math.max(g.pl.shake, .30); this.chama(); }
      if (this.sino <= 0) { g.ui.toast('O sino calou-se', null, 'Agora só te ouvem a ti.'); for (const e of g.enemies) if (e.sinado && !['dead', 'fake'].includes(e.state)) { e.sinado = 0; if (!['chase', 'attack', 'grab'].includes(e.state)) e.set(e.o.id.startsWith('v_h') ? 'wander' : 'search', 6); } }
    }
    if (this.on) this.defesa(dt);
  }
  badala(dt, on = this.sino > 0) { this.bal += ((on ? .42 : 0) - this.bal) * Math.min(1, dt * (on ? 1.6 : .5)); this.bt = (this.bt || 0) + dt; this.bronze.rotation.z = Math.sin(this.bt * 2.513) * this.bal; this.bronze.visible = true; }
  chama() {
    for (const e of this.g.enemies) { if (e.kind !== 'zumbi' || ['dead', 'fake', 'chase', 'attack', 'grab', 'stagger', 'down', 'rise'].includes(e.state) || e.gone || ['v_g1', 'v_q1', 'v_co1', 'v_s1', 'v_e1'].includes(e.id)) continue; const d = Math.hypot(e.x - SINO[0], e.z - SINO[1]); if (!e.sg) { const a = Math.random() * 6.28, r = .6 + Math.random() * 2.4; e.sg = [SINO[0] + Math.cos(a) * r, SINO[1] + Math.sin(a) * r * .8]; } e.sinado = 1; e.aware = 0; if (d < 3.4) { if (e.state !== 'search') e.set('search', 9); continue; } e.goal = e.sg; if (e.state !== 'investigate') e.set('investigate'); }
  }
  // um minuto a aquecer as válvulas, com a vila inteira a entrar no café
  defesa(dt) {
    const g = this.g, F = this.F, D = DEF[g.S.diff] || DEF.normal; if (g.pl.dead) { this.on = 0; g.ui.timer(null); return; } this.aq -= dt; g.ui.timer(Math.max(0, this.aq)); this.wv -= dt; this.rt -= dt;
    if (this.wv <= 0 && this.aq > 5) { const vivos = g.enemies.filter(e => e.onda && e.state !== 'dead').length; this.wv = vivos < D.max ? D.cad * (.8 + Math.random() * .4) : 1.5; if (vivos < D.max) this.vem(); }
    if (this.rt <= 0) { this.rt = 2.2; for (const e of g.enemies) if ((e.onda || e === g.enx && this.rv === 1) && ['idle', 'wander', 'search', 'return', 'investigate'].includes(e.state)) { e.goal = [g.pl.pos.x, g.pl.pos.z]; if (e.state !== 'investigate') e.set('investigate'); } }
    if (this.aq < (F.ines_salva ? 28 : 20) && !this.rv) { this.rv = 1; if (g.enx) { const e = g.enx, d = e.dist(); if (d > 9 || e.state === 'down') { if (!e.vis) { e.x = 9.4; e.z = 1.8; e.path = null; e.room = g.zone.room.largo; e.a.setRoom(e.room); } } if (e.state !== 'down') { e.hu = 0; e.goal = [g.pl.pos.x, g.pl.pos.z]; e.set('investigate'); } } else this.ronda(0, [9.4, 1.8]); AU.play('roar', { quem: 'mutante', v: 1, p: { x: 10, y: 1.6, z: 1.8 }, max: 60, occ: 1 }); this.diz('É a Ronda. Está no largo.', 2.4); }
    if (F.ines_salva && this.rv === 1 && this.aq < 13) { this.rv = 2; this.buzina(); } // a Inês chama-o para fora
    if (this.aq <= 0) { this.on = 0; F.v_ar = 1; g.ui.timer(null); AU.play('power', { v: .9 }); g.zone.room.estudio.elec.base = 1.5; this.st.obj('Pega no microfone.'); g.ui.toast('No ar', null, 'O microfone está ligado. Estúdio, nas traseiras do café.'); if (F.ines_salva) this.diz('Verde! Tens sinal! O microfone, QuimZé!', 3, IR); }
  }
  buzina() {
    const g = this.g, e = g.enx; for (let i = 0; i < 5; i++) AU.play('buzina', { v: 1, d: i * .55, jit: 0, p: { x: 0, y: 1, z: 14 }, max: 90, occ: 1 }); this.diz('Aqui! Aqui, seu surdo de um raio! Vem à buzina!', 2.8, IR); const vai = [0, 15]; for (const q of g.enemies) if ((q === e || q.onda && Math.random() < .5) && !['dead', 'fake', 'down', 'grab'].includes(q.state) && (q === e || q.dist() > 3.5)) { q.goal = q === e ? vai : [2 + Math.random() * 3, 13]; q.aware = 0; q.surdo = q === e ? 14 : 8; q.set('investigate'); }
  }
  vem() { // nasce onde não se vê
    const g = this.g, Z = g.zone, p = g.pl.pos; const L = NASCE.filter(([x, z]) => { const r = Z.roomAt(x, z), d = Math.hypot(x - p.x, z - p.z); return d > 7.5 && (!Z.vis?.has(r) || !Z.los({ x: p.x, z: p.z }, { x, z })); }); const c = L[(Math.random() * L.length) | 0]; if (!c) return; const e = new Enemy(g, { id: 'v_o' + (this.nw++) + '_' + (g.S.time | 0), k: 'zumbi', x: c[0], z: c[1], st: 'wander', skin: [0, 2, 3][this.nw % 3] + 4, drop: this.nw % 3 === 0 ? (Math.random() < .35 ? 'cartuchos' : 'mun9') : undefined, dn: this.nw % 3 === 0 ? 6 : undefined }, Z.roomAt(...c)); e.onda = 1; e.goal = [p.x, p.z]; g.enemies.push(e); e.set('investigate'); this.abre(c[0] > 25);
  }
  abre(q) { const d = this.g.zone.door[q ? 'v_qt' : 'v_caf']; if (q && d.lock) return; if (d.target <= 0 && Math.random() < .5) this.g.after(3, () => { if (d.target <= 0 && this.on) { d.toggle(this.g.pl.pos.x, this.g.pl.pos.z, 1); AU.play('door_wood', { k: 2, v: 1, p: { x: d.x, y: 1, z: d.z } }); } }); }
  // --- acontecimentos
  trig(id) {
    const g = this.g, F = this.F; switch (id) {
      case 't_rua': this.diz('O carteiro. O homem do talho. Cada um à sua porta.', 3.4); break;
      case 't_igreja': if (!F.v_emis) { const v = g.enemies.filter(e => e.id.startsWith('v_i') && e.state === 'idle').length; if (v > 2) g.cine.play('v_igreja').then(() => { this.st.obj(g.inv.key('chave_torre') ? 'Liga o emissor na torre.' : 'Procura a chave da torre na sacristia, ao fundo da igreja. Agachado, não te ouvem.'); }); } break;
      case 't_cem': if (!F.v_emis) this.diz('O portão do largo abre por este lado.', 2.6); break;
    }
  }
  read(id) {
    const F = this.F, st = this.st; if (id === 'v_radio' && !F.v_emis) st.obj('Precisas da chave do estúdio (escola, do outro lado do largo) e do emissor ligado (torre da igreja).'); if (id === 'v_ilda' && !F.v_gav) st.obj('Abre a gaveta: os bonecos dos cabides dos quatro meninos da fila da frente, da janela para a porta.');
    const R = { v_ilda: ['Doze. Ela salvou-os aos doze.', 3], v_padre: ['«Vêm sempre ao sino.»', 2.4], v_equipa: ['Às nove, fogo. Temos duas horas.', 3], v_disj: ['Dezasseis certos. Sem o sino.', 2.6] }[id]; if (R && !F['li_' + id]) { F['li_' + id] = 1; this.g.after(.5, () => this.diz(...R)); }
  }
  picked(k) { const F = this.F; if (k === 'chave_estudio') this.st.obj(F.v_emis ? 'Volta ao estúdio, nas traseiras do café.' : 'Já tens a chave do estúdio. Falta ligar o emissor na torre da igreja.'); if (k === 'chave_torre' && !F.v_emis) this.st.obj('Abre a torre, à entrada da igreja, e liga o emissor.'); }
  label(i) {
    const F = this.F; switch (i.id) {
      case 'gaveta': return F.v_gav ? null : i.label; case 'emissor': return F.v_emis ? null : i.label; case 'mesa': return this.on ? null : F.v_ar ? 'Pegar no microfone' : i.label; case 'carro_v': return F.v_emis ? null : F.ines_salva ? 'Falar com a Inês' : i.label; default: return i.label; }
  }
  use(i) {
    const g = this.g, F = this.F, st = this.st; const pz = (fn, ...a) => { g.pause('puzzle'); fn.call(PZ, g.ui, ...a); }; const back = f => r => { g.resume(); if (r) f(r); };
    switch (i.id) {
      case 'carro_v': if (!F.ines_salva) { this.diz('Ainda não. Faltam os nomes.', 2.4); break; } this.diz(!g.S.docs.includes('v_radio') ? 'A rádio é atrás do café. Vai lá ver como aquilo se liga.' : !F.v_gav ? 'A Ilda guarda tudo na secretária. Na escola.' : !g.inv.key('chave_torre') ? 'O padre Anselmo escondia as chaves na cómoda da sacristia.' : 'Dezasseis amperes, QuimZé. E não ligues o sino.', 3.6, IN); break;
      case 'telefone': AU.play('sw', { v: .5 }); this.diz('Nem sinal. Cortaram a linha.', 2.4); break;
      case 'cabine': AU.play('static', { v: .3 }); this.diz('Morto. Mas o auscultador ainda está quente.', 3); break;
      case 'jazigo': this.diz('Os meus avós. A mãe nunca nos trouxe cá, e nunca disse porquê.', 3.6); break;
      case 'gaveta': pz(PZ.wheels, { title: 'Gaveta da professora', hint: 'Quatro bonecos em fila. Os mesmos dos cabides, à entrada da escola.', faces: CABIDES.map(c => c[1]), answer: FILA.map(n => CABIDES.find(c => c[0] === n)[1]), sym: 1 }, back(() => { F.v_gav = 1; g.gain('chave_estudio'); g.saveGame('auto'); g.after(1.4, () => { st.wakeBy('ev:gaveta', .2); AU.play('metalhit', { v: .7, p: { x: -33.4, y: .6, z: -3.6 } }); }); })); break;
      case 'emissor': pz(PZ.disjuntores, back(() => this.liga()), () => { g.noise(i.x, i.z, 11, null); g.pl.shake = .25; }); break;
      case 'mesa': if (F.v_ar) { this.fim(); break; } if (!F.v_emis) { AU.play('sw', { v: .5 }); this.diz('Tudo morto. Falta o emissor, na torre.', 2.8); st.obj('Liga o emissor na torre da igreja.'); break; } this.aquece(); break;
    }
  }
  liga() {
    const g = this.g, F = this.F, st = this.st; F.v_emis = 1; F.v_sino = 1; AU.play('power', { v: 1 }); this.luzes(); g.after(.8, () => g.cine.play('v_sino').then(() => {
      if (st.ines) { st.ines.dispose(); st.ines = null; } g.spawnCond(); this.sino = 46; this.toque = 0; for (const e of g.enemies) e.sg = null; this.ronda(30, [0, 9]); g.S.doors.v_igr = { u: 1, o: 1 }; const d = g.zone.door.v_igr; if (d.target <= 0) { d.toggle(0, -14, 1); g.doorSound(d); } st.obj('Vem toda a gente para o sino. Sai pela sacristia, atravessa o cemitério e entra no café pelas traseiras.'); this.diz('Deixa-os sair. Depois, pela sacristia.', 3); if (F.ines_salva) g.after(7, () => this.diz('Ouvi. A vila toda ouviu. Vou pelas traseiras, ter contigo ao café.', 3.6, IR)); g.saveGame('auto');
    }));
  }
  aquece() { const g = this.g, F = this.F; this.on = 1; if (g.enx) { const e = g.enx; e.hu = 99; if (!e.vis) { e.x = 0; e.z = 10; e.path = null; e.room = g.zone.room.largo; e.a.setRoom(e.room); } e.set('wander'); } this.aq = 60; this.wv = 3; this.rt = 0; this.rv = 0; AU.play('power', { v: .6, r: .8 }); g.loopAt('gerador', { x: 24.2, y: 1, z: -4 }, .4); this.diz('As válvulas levam um minuto a aquecer.', 2.8); this.st.obj('Aguenta um minuto, até o emissor estar quente.'); if (F.ines_salva) g.after(3.4, () => this.diz('Estou no quintal. Se ele aparecer, eu buzino do carro e ele vem a mim.', 3.6, IR)); g.saveGame('auto'); }
  fim() { const g = this.g, st = this.st; if (st.ended) return; st.ended = 1; this.F.v_fim = 1; this.F.pai = 1; g.cine.play('v_radio', { hold: 1 }).then(() => g.ending()); }
}
void QZ;
