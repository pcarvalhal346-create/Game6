// A noite da Isaura (15 de Novembro de 1998): objectivos, conversas à porta, enigmas e final.
import * as THREE from 'three';
import { AU } from './audio.js';
import { PZ } from './puzzles.js';
import { Actor } from '../models/monsters.js';
import { Barao } from './enemies.js';
import { Story } from './story.js';
import { Memorial } from './story_cave.js';

const TIPS = {
  noite: 'Domingo, 15 de Novembro de 1998. O turno era do irmão.', mansao: 'Eles não vêem. Ouvem. Um frasco partido ao longe vale mais do que uma bala.', cave: 'O cão dorme com os ouvidos.', alva: 'Segunda-feira, 16 de Novembro. Dez para as sete.', memorial: 'Quatro meses depois.',
};
const TRANCAS = {
  cadeado: 'Cadeado novo. Alguém fechou o portão nas minhas costas.', i_ptt: 'Fechado com corrente. Do outro lado fica o estábulo.', i_jar: 'Encravado. Dá para o jardim da estufa.', i_cave: 'Portão de aço, fechadura nova. Vem de lá um cheiro a hospital.', i_desp: 'Trancada pelo outro lado.', i_esc: 'Portão de aço, fechado do lado da casa. Foi por isso que vim pelo túnel.',
  chave_corvo: 'Trancada. Há um corvo gravado na fechadura.', corrente: 'Uma corrente grossa. Lá dentro há gente a pedir pão, muito baixinho.', chave_servico: 'Trancada. É uma fechadura simples, de criados.', chave_lua: 'Trancada. Há uma lua gravada na fechadura.', manivela: 'Estore blindado. Sobe à manivela.', energia: 'Porta eléctrica. Não há corrente na cave.', som: 'Só abre com som. A consola a pilhas fica ao lado.',
};
const IN = 'Isaura:', DL = 'Dra. Perpétua:', AM = 'Felisberto:', OS = 'Gervásio:', SX = 'Dr. Pancrácio:';
const CANTIGA = ['sol', 'mi', 'do', 're', 'solg'], FEBRE = { facil: 420, normal: 300, dificil: 220 };

export class StoryInes extends Story {
  constructor(game) { super(game); this.febre = this.isca = this.sir = this.hv = this.eco = null; this.sono = 1; this.tips = TIPS; this.trancas = TRANCAS; this.inicio = 'noite'; }
  prepara() { const g = this.g; g.inv.add('ligadura', 1); g.inv.add('frasco', 2); }
  fica(k) { return k === 'chave_lua'; } // volta para a caixa de música
  final() { return ['Ainda sei o meu nome', 'No relatório daquela noite, onde se lê «motivo da chamada», a Isaura escreveu: eu. Voltou ao turno em Janeiro. Às vezes, de madrugada, o rádio da sessenta e um abre sozinho e ninguém fala. Ela trauteia quatro notas e espera pela quinta.']; }
  fins() { return ['Ouviram-te.', 'Já não sabes como te chamas.', 'Ninguém acabou o turno.']; }
  escreve(id, t) { const g = this.g; if (g.S.docs.includes(id)) return; g.S.docs.push(id); g.ui.doc = id; AU.play('paper', { v: .7 }); g.ui.toast('Escreveste no bloco', 'papel', t); }
  outra(id, t = 1) { const g = this.g, Z = g.zone; g.after(t, () => { for (const r of Z.rooms) for (const q of r.trigs || []) if (q.id === id) q.on = 0; }); } // volta a armar um gatilho

  // --- ao preparar uma zona
  enter(id) {
    const g = this.g, F = g.S.flags, Z = g.zone; this.esc = this.boss = this.ines = this.febre = this.isca = this.sir = null; this.fires = null; this.cd = {}; this.floorT = 0; this.eco?.remove(); this.eco = this.hv = null; this.cap = id === 'memorial' ? new Memorial(this) : null; this.cap?.enter();
    if (id === 'noite') {
      const sir = { x: -7.6, y: 2.4, z: 29.4 }; g.loops = (g.loops || []).filter(l => l.n !== 'sirene'); g.loopAt('sirene', sir, .8); this.sir = g.loops[g.loops.length - 1]; this.sir.off = !!(F.i_sirene || F.varanda || !F.i_ini); this.sirT = 2;
      if (F.i_portao || F.varanda) { const d = Z.door.q_port; d.lock = 'cadeado'; if (d.open || d.target) { d.open = d.target = 0; d.pose(); d.sync(); } } if (F.varanda) Z.door.q_ptt.lock = null;
    }
    if (id === 'mansao') {
      if (F.i_lua && !F.varanda) this.stalker(0); if (F.i_saco) for (const r of Z.rooms) if (r.id === 'escada1') g.decal('drag', r.cx, r.z1 - 1.4, .9, r);
      if (F.i_escada && !F.i_saco) this.ferido(); const c = Z.collide, r = Z.room.escada0, lim = r.z1 - 1.7, me = this; Z.collide = function (p, rad) { const q = c.call(this, p, rad); if (p === g.pl.pos && F.i_escada && !F.i_saco && p.x < r.cx && p.x > r.x0 && p.z < lim && p.z > r.z0) { p.z = lim; me.barra(); } return q; };
    }
    if (id === 'cave') {
      F.fus = 1; for (const r of Z.rooms) if (['gerador', 'lab', 'celas', 'arena', 'corredor', 'armazem'].includes(r.id)) r.elec.base = F.energia && !F.fus_fora ? 1 : 0; if (F.energia) { Z.door.c_cel.lock = null; if (!F.fus_fora) this.genLoop(); }
      const r = Z.room.arena, b = this.boss = new Barao(g, r, [r.x0 + 3.2, r.z1 - 3.0, .5]); g.enemies.push(b); this.sono = 1; b.hear = (x, z, R) => this.ouve(x, z, R); if (F.i_corr) this.tranca();
      if (F.mordida && !F.i_cela) this.arde(Math.max(100, g.S.febre || 0));
    }
    if (id === 'alva') this.burning();
  }
  ferido() { const g = this.g, r = g.zone.room.escada0, a = this.hv = new Actor('zumbi', r, { skin: 1 }), x = -2.35, z = r.z1 - 2.3; a.root.position.set(x, g.zone.groundY(x, z), z); a.play('sit'); a.look = [.1, .15]; g.zone.scene.add(a.root); g.decal('blood', x + .3, r.z1 - 1.5, .8, r); }
  chamada() { const g = this.g, F = g.S.flags; F.i_cham = 1; g.ui.clearSubs(); g.cine.play('i_chamada').then(() => { this.obj('Apanha o saco da Zulmira e volta à escada.'); this.say('A voz dela saiu por aquela janela.', 2.8, IN); g.saveGame('auto'); }); }
  barra() { this.g.once('i_barra', () => this.say('Não passo por cima dele. O saco. A Zulmira tem o saco, na cozinha.', 3.4, IN)); }

  // --- já dentro da zona
  arrive(id) {
    const g = this.g, F = g.S.flags; if (this.cap) return this.cap.arrive();
    if (id === 'noite' && !F.i_ini) { F.i_ini = 1; return g.cine.play('i_chegada').then(() => { this.sir.off = false; this.obj('Encontra a Zulmira. Foi à frente com o saco, para a casa grande.'); this.say('A luz saltou e a sirene pegou sozinha. Estão todos a virar-se para ela.', 3.6, IN); g.after(4, () => g.ui.toast('Eles só ouvem', 'frasco', g.inp.touch ? 'Agacha-te para não fazer barulho. Atira um frasco para os mandar para outro lado.' : 'C agacha: quase não fazes barulho. Atira um frasco para os mandar para outro lado.')); }); }
    if (id === 'noite' && F.varanda && !F.i_n3) { F.i_n3 = 1; this.obj('Procura a manivela do estore no estábulo.'); g.after(1, () => { this.say('Desci. Se a Zulmira me visse, chamava-me doida.', 3, IN); this.say('O túnel do canil. A manivela está no estábulo.', 3, IN); }); }
    if (id === 'mansao' && !F.i_mans) { F.i_mans = 1; return g.cine.play('i_entrada').then(() => { this.obj('Alguém geme na escada, ao fundo do átrio.'); this.say('Isto não é a Zulmira.', 2.2, IN); g.after(2.2, () => AU.play('moan', { k: 6, v: .9, r: .8, occ: 1, p: { x: -1, y: 1, z: -16 } })); }); }
    if (id === 'cave' && !F.i_cavev) { F.i_cavev = 1; this.obj('Abre o estore do canil com a manivela.'); g.after(1, () => this.say('Cão molhado e lixívia. É aqui.', 2.8, IN)); }
    if (id === 'cave' && F.i_cela) return this.manha();
    if (id === 'cave' && F.mordida) this.obj(this.falta());
    if (id === 'alva' && !F.i_paz) return this.tunel();
    if (id === 'alva') g.S.obj = 'Vai até ao carro do Quim. Sem correr, e sem lhe responder.';
  }

  // --- à volta de cada frame
  update(dt) {
    if (this.cap) return this.cap.update(dt); super.update(dt); const g = this.g, F = g.S.flags, Z = g.zone, p = g.pl.pos; if (g.mode !== 'play' || g.zone !== Z) return; if (F.i_escada && !F.i_cham && !F.i_saco && g.room?.id === 'cozinha') return this.chamada();
    if (this.sir) Z.room.estrada.elec.fl = this.sir.off ? 0 : 1; if (this.sir && !this.sir.off) { // a sirene chama a vila inteira
      if ((this.sirT -= dt) <= 0) { this.sirT = 3.5; for (const e of g.enemies) if (e.k.blind && !e.gone && e.state !== 'dead' && Math.hypot(e.x + 7.6, e.z - 29.4) < 19 && e.dist() > 3) e.hear(-6.4 + Math.random() * 1.4, 28 + Math.random() * 2, 60, 1); }
    }
    if (this.hv) { const a = this.hv; a.root.visible = Z.vis.has(Z.room.escada0); if (a.root.visible) { a.look[0] = Math.sin(g.time * .7) * .2; a.look[1] = .18 + Math.sin(g.time * 1.9) * .05; a.pose(dt); } }
    if (this.isca) { const i = this.isca; i.t -= dt; if ((i.r = (i.r || 0) - dt) <= 0) { i.r = 5; for (const e of g.enemies) if (e !== g.enx && e.k.blind && e.solid() && e.dist() > 1.5 && Math.hypot(e.x - i.x, e.z - i.z) < 16) e.hear(i.x + Math.random() - .5, i.z + 1.4, 60, 1); } if ((i.n -= dt) <= 0) { const k = CANTIGA[i.k++ % 7]; i.n = .5; if (k) AU.play('mbox', { p: i, v: 1, r: { sol: 392, mi: 329.6, do: 261.6, re: 293.7, solg: 196 }[k] / 440, jit: 0, occ: g.room?.id !== 'quarto2', max: 40 }); } const e = g.enx; if (e && e.state !== 'down') { e.hear = () => { }; e.see = () => 0; if (!(e.state === 'attack' || e.state === 'grab') && e.dist() > .8 && (i.q = (i.q || 0) - dt) <= 0) { i.q = 1; e.goal = [i.x, i.z + 1.1]; e.lost = 0; if (e.state !== 'investigate') e.set('investigate'); } } if (i.t <= 0) { this.isca = null; if (e) { delete e.hear; delete e.see; } } }
    if (this.boss && this.boss.state === 'sleep') { const a = g.room?.id === 'arena'; if (a) { if (this.sono < 1) this.sono = Math.min(1, this.sono + dt * .035); g.ui.boss(this.sono); if ((this.resp = (this.resp || 0) - dt) <= 0) { this.resp = 3.4 - 1.6 * (1 - this.sono); AU.play('growl', { quem: 'barao', k: 3, v: .22 + .3 * (1 - this.sono), r: .55, p: this.boss.pos() }); } } else if (this._sn) g.ui.boss(null); this._sn = a; }
    if (this.febre !== null) {
      const S = g.S; this.febre -= dt; S.febre = this.febre; g.ui.timer(Math.max(0, this.febre)); const k = 1 - this.febre / FEBRE[S.diff]; g.fx.hurt = Math.max(g.fx.hurt, .10 + .22 * k * (.6 + .4 * Math.sin(this.febre * 5))); if ((this.ht = (this.ht || 0) - dt) <= 0) { this.ht = 1.25 - .5 * k; AU.play('heart', { v: .3 + .4 * k }); }
      for (const [t, s] of [[200, 'Já oiço o sangue deles. Nem preciso de me virar.'], [110, 'Salgueiro. Isaura Salgueiro. Vinte e sete anos.'], [45, 'I… Isaura. Isaura. Isaura.']]) if (this.febre < t && this.febre > t - 2) g.once('fb' + t, () => this.say(s, 3, IN));
      this.ouvir(dt); if (this.febre <= 0) { this.febre = null; g.ui.timer(null); g.pl.hurt(999, null, { force: 1 }); }
    }
  }
  // com o Eco no sangue, ela vê o que ouve: anéis onde eles se mexem, mesmo atrás da parede
  ouvir(dt) {
    const g = this.g; if (!this.eco) { this.eco = document.createElement('div'); this.eco.id = 'eco'; g.stage.append(this.eco); } if ((this.et = (this.et || 0) - dt) > 0) return; this.et = .42; const c = g.pl.cam, v = new THREE.Vector3();
    for (const e of g.enemies) { if (!e.solid()) continue; const d = e.dist(); if (d > 15) continue; v.set(e.x, 1.2, e.z).project(c); if (v.z > 1 || Math.abs(v.x) > 1.05) continue; const i = document.createElement('i'), s = Math.min(34, 74 / Math.max(1.2, d)) * (e.sp > .3 ? 1.25 : .8); i.style.cssText = `left:${(v.x + 1) * 50}%;top:${(1 - v.y) * 50}%;--d:${s.toFixed(1)}vh`; this.eco.append(i); setTimeout(() => i.remove(), 1150); }
  }
  arde(t) { this.febre = Math.min(t, FEBRE[this.g.S.diff]); }
  ouve(x, z, R) { // o Farrusco a dormir
    const b = this.boss, g = this.g; if (!b || b.state !== 'sleep' || g.room?.id !== 'arena') return; const d = Math.hypot(b.x - x, b.z - z), k = 1 - d / (R * 3.4); if (k <= 0 || R < 1.2) return; this.sono -= Math.min(.55, .05 + k * R * .022);
    if (this.sono < .5) g.once('i_sono', () => this.say('Devagar. Ele está a ouvir-me.', 2.2, IN)); if (this.sono > 0) return; this.sono = 0; g.ui.clearSubs(); b.begin(); g.ui.boss(1); this.say('Acordou. Acordou!', 1.6, IN);
  }
  tranca() { const g = this.g, d = g.zone.door.c_are; if (d.target > 0 || d.open) { d.toggle(0, 0, 0); AU.play('lab', { v: 1, p: { x: d.x, y: 1, z: d.z } }); } d.lock = 'som'; g.S.doors.c_are = { u: 0, o: 0 }; if (this.boss) { this.boss.gone = 1; g.enemies = g.enemies.filter(e => e !== this.boss); this.boss.a.root.visible = false; this.boss.a.dispose(); this.boss = null; } g.ui.boss(null); }

  // --- gatilhos
  trig(id) {
    const g = this.g, F = g.S.flags, Z = g.zone, say = (t, s = 3, w = IN) => this.say(t, s, w); if (F['t_' + id] && !['fim', 'i_volta', 'i_celas', 'i_corr', 'i_canil'].includes(id)) return; F['t_' + id] = 1;
    switch (id) {
      case 'i_portao': if (F.varanda) break; F.i_portao = 1; { const d = Z.door.q_port; g.after(.5, () => { if (d.target > 0) d.toggle(0, 0, 0); AU.play('gate', { v: 1, p: { x: d.x, y: 1, z: d.z } }); AU.play('locked', { v: .9, d: .9, p: { x: d.x, y: 1, z: d.z } }); d.lock = 'cadeado'; g.S.doors.q_port = { u: 0, o: 0 }; g.pl.shake = .2; say('Quem é que fechou o portão?', 2.4); }); } break;
      case 'i_t_atrio': say('Boa noite. Bombeiros. Alguém me ouve?', 2.4); g.after(2.6, () => { AU.play('moan', { k: 6, v: .5 }); say('Falei baixo. Mesmo assim viraram a cabeça.', 3); }); break;
      case 'i_escada': F.i_escada = 1; g.spawnCond(); g.cine.play('i_escada').then(() => { this.ferido(); this.obj('Vai à cozinha buscar o saco de socorro.'); g.saveGame('auto'); if (!F.i_cham) g.after(1.6, () => { this.say('Isaura? Aqui dentro.', 2.2, 'Zulmira?:'); this.say(F.i_viu ? 'A Zulmira está morta. Eu vi-a.' : 'Zulmira! Já aí vou!', 2.4, IN); }); }); break;
      case 'i_volta': if (!F.i_saco || F.i_subiu) { this.outra(id); break; } F.i_subiu = 1; say('Estava aqui. De peito aberto, e levantou-se.', 3.2); say('Há sangue nos degraus. Vai para cima.', 2.6); this.obj('Segue o sangue até ao primeiro andar.'); break;
      case 'i_t_corr': say('Seis pessoas neste corredor. Nenhuma me responde.', 3.2); say('Agachada. Sem encostar a ninguém.', 2.6); this.obj('Atravessa o corredor sem ruído. O quarto da esquerda tem a porta encostada.'); break;
      case 'i_canil': if (F.i_canil) break; F.i_canil = 1; g.saveGame('auto'); g.cine.play('i_canil').then(() => this.obj('Passa pelo Farrusco sem o acordar e abre a porta da cave na consola.')); break;
      case 'i_corr': if (F.i_corr || !F.i_som) { this.outra(id); break; } F.i_corr = 1; this.tranca(); g.saveGame('auto'); g.after(.8, () => { say(F.li_i_orfeu ? 'Foi a senhora que me chamou.' : 'Passei. Deixei-o a dormir.', 2.4); AU.play('static', { v: .4, d: 2.2 }); if (F.li_i_orfeu) { say('Fui. E nas celas ainda há duas pessoas vivas. Quer discutir isso agora?', 4, DL); } else { say('Isaura Salgueiro? Perpétua Leal, sou médica. Nas celas há duas pessoas vivas.', 4.2, DL); } say('Sem corrente, a porta não abre. O gerador fica ao fundo, à direita.', 3.6, DL); this.obj('Liga o gerador: há duas pessoas vivas nas celas.'); }); break;
      case 'i_celas': if (F.mordida || !F.energia) { this.outra(id); break; } this.mordida(); break;
      case 'fim': if (Z.id === 'alva' && F.i_paz && !this.ended) { this.ended = 1; F.ines_salva = 1; g.cine.play('i_carro', { hold: 1 }).then(() => { g.S.hp = g.pl.hp; g.load('memorial').catch(x => g.fail(x)); }); } else this.outra(id); break;
    }
  }
  mordida() {
    const g = this.g, F = g.S.flags; F.mordida = 1; g.cine.play('i_mordida').then(() => {
      g.spawnCond(); g.S.febre = FEBRE[g.S.diff]; this.arde(g.S.febre); this.obj(this.falta()); g.saveGame('auto'); this.say('Ela precisa de corrente e de pressão para sair daqui comigo. Vai ficar sem as duas.', 4.2, IN); g.after(5, () => g.ui.toast('O Eco', null, 'Agora ouves como eles. Os anéis mostram quem se mexe, mesmo atrás das paredes.'));
    });
  }
  falta() { const F = this.g.S.flags; const L = [[F.fus_fora, 'arranca o fusível do gerador'], [F.caixote, 'esconde-o num caixote do armazém'], [F.vazio, 'esvazia os colectores'], [F.fita, 'grava uma fita para o QuimZé, no laboratório']].filter(q => !q[0]).map(q => q[1]); if (!L.length) return 'Fecha-te na cela 3, antes que a febre ganhe.'; const t = L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0]; return t[0].toUpperCase() + t.slice(1) + '.'; }
  feito(t) { const g = this.g; if (t) this.say(t, 3, IN); g.S.obj = null; this.obj(this.falta()); g.saveGame('auto'); }

  // --- itens e papéis
  picked(id, k) {
    const g = this.g, F = g.S.flags, say = (t, s = 3, w = IN) => this.say(t, s, w); this.wakeBy(id);
    switch (k) {
      case 'saco': F.i_saco = 1; if (this.hv) { this.hv.dispose(); this.hv = null; g.decal('drag', -2.2, g.zone.room.escada0.z1 - 1.3, .8, g.zone.room.escada0); } say('Desculpa, Zulmira. Fazes-me falta.', 2.6); this.obj('Volta à escada com o saco de socorro.'); break;
      case 'insulina': say('Insulina. E ainda está fria.', 2.4); this.obj('Leva a insulina ao Felisberto, à porta do átrio.'); break;
      case 'chave_servico': this.obj('A chave de serviço abre o Quarto 2, no primeiro andar.'); break;
      case 'pistola': g.after(.6, () => say('Sete balas. Prefiro não gastar nenhuma.', 2.8)); break;
      case 'lencois': say('Três lençóis e nós direitos. Fiz isto em exame.', 2.8); this.rumo(); break;
      case 'manivela': this.obj('Vai pela mata, atrás do estábulo, até à boca do túnel.'); break;
    }
  }
  read(id) {
    const g = this.g, F = g.S.flags; this.wakeBy(id, .9); if (F['li_' + id]) return; F['li_' + id] = 1; const R = { i_rita: ['Só virou a cabeça quando ela pousou o saco. É o barulho.', 3.4], i_enf: ['Três e dezassete. Estão todos parados às três e dezassete.', 3.4], i_orfeu: ['A mais nova dos dois. Sou eu. Fui chamada pelo nome.', 3.6], i_diario: ['Muito quietos no corredor. Meu Deus.', 2.8], i_celas: ['Reservada para mim.', 2.2], i_convite: ['Um rastreio. Beberam todos da mesma água.', 3] }[id]; if (R) g.after(.5, () => this.say(...R, IN));
    if (id === 'i_tratador') { g.after(.6, () => { this.escreve('ines1', 'Para o QuimZé, se ele for teimoso.'); this.say('Sol grave, virado do avesso. É a última nota da cantiga do pai.', 3.8, IN); }); if (!F.i_plano) this.obj('Procura uma saída no escritório do doutor.'); }
    if (id === 'i_plano') { F.i_plano = 1; g.after(.6, () => { this.say('Um túnel, pela mata. E a porta da rua está fechada.', 3, IN); this.say('Sobra a varanda.', 1.8, IN); }); this.rumo(); }
  }
  rumo() { const F = this.g.S.flags, g = this.g; if (!F.i_plano) return; this.obj(!g.inv.key('lencois') ? 'Arranja lençóis no roupeiro do Quarto da Deolinda, para descer pela varanda.' : !F.isca ? 'Devolve a chave à caixa de música. Enquanto ela tocar, o Snape Dog não te ouve.' : 'Desce pela varanda, ao fundo do corredor.'); }

  // --- conversas à porta
  rotulo(d) { return d.id === 'm_seg' || d.id === 'q_casa' ? 'Bater à porta' : null; }
  porta(d) {
    const g = this.g, F = g.S.flags, say = (t, s = 3, w) => this.say(t, s, w); if (d.id !== 'm_seg' && d.id !== 'q_casa') return false; if (g.ui._sq) return true; AU.play('knock', { v: .7, p: { x: d.x, y: 1.2, z: d.z } });
    if (d.id === 'q_casa') {
      if (!F.varanda) { const n = F.i_osv = (F.i_osv || 0) + 1; if (n === 1) { say('Menina Isaura? É a menina?', 2.4, OS); say('Sr. Gervásio, abra. Está aqui a vila toda em pé.', 2.8, IN); say('Estou a vê-los. Vá para a casa grande. Cá fora não fica bem.', 3.4, OS); } else say('Vá para a casa grande, menina.', 2.4, OS); return true; }
      const n = F.i_osv2 = (F.i_osv2 || 0) + 1; if (n === 1) { say('Fechou-me lá dentro.', 1.8, IN); say('Mandaram-me. Já não sei bem quem.', 2.8, OS); say('O portão do pátio está aberto. A manivela, na parede do fundo do estábulo. Vá depressa.', 4.4, OS); say('Porquê depressa?', 1.6, IN); say('Porque já lhe oiço o coração, menina.', 3, OS); } else say('Vá-se embora. Por favor.', 2.4, OS); return true;
    }
    if (!F.amilcar) { F.amilcar = 1; say('Não abra! Quem é?', 1.8, AM); say('Bombeiros. Sou a Isaura. Quantos são?', 2.4, IN); say('Três. Sou o Felisberto, o alfaiate. A minha insulina ficou no armário da casa de banho, lá em cima.', 4.6, AM); say('Traga-ma e eu passo-lhe a chave dos quartos por baixo da porta.', 3.4, AM); this.obj('Encontra a insulina do Felisberto: armário da casa de banho, primeiro andar.'); return true; }
    if (g.inv.key('insulina')) { g.inv.dropKey('insulina'); F.i_ins = 1; AU.play('glass', { v: .15 }); say('Está aqui. Abra só uma frincha.', 2.2, IN); say('Não abro a ninguém. Nem a si. Desculpe.', 2.8, AM); say('Pela frincha de baixo. Assim. Deus lhe pague.', 2.8, AM); g.after(5.4, () => g.gain('chave_servico')); return true; }
    if (F.i_ins) say(F.i_lua ? 'Anda alguém pesado lá em cima. Não faça barulho.' : 'O doutor tem um quarto fechado lá em cima. A cantiga vem de lá.', 3.4, AM); else say('A insulina, menina. No armário da casa de banho.', 2.8, AM); return true;
  }

  // --- etiquetas
  label(i) {
    const F = this.g.S.flags, inv = this.g.inv; switch (i.id) {
      case 'i_sirene': return this.sir && !this.sir.off ? i.label : null; case 'i_guarda': return F.i_g2 ? null : i.label; case 'porta_casa': return F.varanda ? null : 'Entrar na mansão'; case 'portao': return F.i_portao || F.varanda ? i.label : null;
      case 'i_ver_rita': return F.i_escada ? null : i.label; case 'carro': return g_carro(this.g); case 'i_hv': return F.i_escada && !F.i_saco ? i.label : null; case 'i_armario': return F.i_arm ? null : i.label; case 'i_roupeiro': return inv.key('lencois') || F.varanda ? null : i.label; case 'caixa_musica': return !F.i_lua ? i.label : this.isca || !F.i_plano ? null : F.isca ? 'Dar corda à caixa' : 'Devolver a chave à caixa'; case 'vista': return 'Descer pela varanda';
      case 'i_consola': return F.i_som ? null : i.label; case 'circuito': return !F.energia ? 'Quadro do gerador' : F.mordida && !F.fus_fora ? 'Arrancar o fusível' : null; case 'i_caixote': return inv.key('fusivel') ? i.label : null; case 'valvulas': return F.mordida && !F.vazio ? 'Esvaziar os colectores' : null; case 'i_fita': return F.mordida && !F.fita ? i.label : null; case 'i_cela': return F.mordida && !F.i_cela ? i.label : null; default: return i.label; }
  }

  // --- interacções
  use(i) {
    const g = this.g, F = g.S.flags, ui = g.ui, say = (t, s = 2.8, w = IN) => this.say(t, s, w); const pz = (fn, ...a) => { g.pause('puzzle'); fn.call(PZ, ui, ...a); }; const back = f => r => { g.resume(); if (r) f(r); };
    switch (i.id) {
      case 'gravar': case 'arca': return super.use(i);
      // lá fora
      case 'i_sirene': F.i_sirene = 1; this.sir.off = true; this.sir.h?.stop(.05); this.sir.h = null; AU.play('sw', { v: .8 }); say('Pronto. Silêncio.', 1.8); say('Foi à sirene que eles vieram.', 2.4); break;
      case 'i_guarda': F.i_g2 = 1; say('Sem pulso, e ainda está quente. Tem a pistola na mão.', 3.2); say('Fica com ela, homem. Eu vim coser pessoas.', 3); break;
      case 'carro': if (g.zone.id === 'alva') break; say('Um carro da vila, com a chave na ignição. O portão da estrada é que não me serve de nada sem a Zulmira.', 3.8); break;
      case 'portao': AU.play('locked', { v: .8 }); say(TRANCAS.cadeado, 3, null); break;
      case 'porta_casa': g.goto('mansao', 'porta'); break;
      case 'i_boca': if (!g.inv.key('manivela')) { say('Lá ao fundo há um estore de ferro. Sem a manivela, não vale a pena.', 3.2); this.obj('Procura a manivela do estore no estábulo.'); break; } g.goto('cave', 'tunel'); break;
      // mansão
      case 'sair': AU.play('locked', { v: .9 }); say('O Gervásio deu três voltas à chave. Por aqui não saio.', 3); break;
      case 'i_ver_rita': F.i_viu = 1; say('Zulmira. Zulmira, olha para mim.', 2.4); say('Sem pulso. Cheguei tarde.', 2.4); AU.play('moan', { k: 6, v: .7, r: .8, occ: 1, p: { x: -1, y: 1, z: -16 } }); say('Há mais alguém. Na escada.', 2.2); break;
      case 'i_hv': AU.play('gasp', { v: .6, r: .8 }); say(['Belmiro… perdoa-me.', 'Treze anos. Treze anos ali em baixo.', 'Não desças.'][(this.hn = (this.hn || 0) + 1) % 3], 2.6, SX); break;
      case 'fogao': say('Sopa para duzentas pessoas. Ninguém lhe tocou.', 2.8); break; case 'tabuas': say('Tábuas pregadas por dentro. Quem é que estava do lado de lá?', 3); break;
      case 'i_berco': say('Este berço é o nosso. A grade está roída pelo Quim.', 3.2); say('O que é que faz nesta casa?', 2.2); break;
      case 'i_roupeiro': if (!F.i_plano) { say('Lençóis de linho com as iniciais D. S. Deolinda Salgueiro. A minha mãe dormia aqui.', 3.6); break; } AU.play('case', { v: .6 }); g.gain('lencois'); break;
      // os relógios parados: a hora é o código do armário dos remédios
      case 'i_rel1': case 'i_rel2': { const outro = F.i_rel && F.i_rel !== i.id; F.i_rel ||= i.id; say(F.i_arm ? 'Três horas e dezassete. Nesta casa ainda é essa noite.' : F.li_i_enf ? 'Três horas e dezassete. Com o zero à frente, são quatro algarismos.' : outro ? 'Três horas e dezassete, como o outro. Alguém os parou de propósito.' : 'Três horas e dezassete. O pêndulo não mexe.', 4); break; }
      case 'i_armario': pz(PZ.code, 'Armário dos remédios', 'Quatro algarismos. A hora a que esta casa parou.', '0317', back(() => { F.i_arm = 1; AU.play('door_metal', { v: .5, r: 1.4 }); g.gain('insulina'); const l = g.inv.add('penso', 1); if (l) g.dropAt('penso', l); this.wakeBy('ev:armario', 1.2); })); break;
      case 'caixa_musica': if (F.i_lua) { if (F.isca && this.isca) break; g.inv.dropKey('chave_lua'); F.isca = 1; AU.play('sw', { v: .7, r: 1.5 }); say('Vai buscar, Belmiro.', 1.8); const r = g.zone.room.quarto2; g.after(4, () => { if (g.zone.room.quarto2 === r) this.isca = { x: i.x, y: 1, z: i.z, t: 55, n: 0, k: 0 }; }); g.ui.toast('A corda dá para um minuto', 'chave_lua', 'Afasta-te da caixa. O Snape Dog vem direito a ela e não ouve mais nada.'); this.rumo(); g.saveGame('auto'); break; }
        pz(PZ.ouvido, { title: 'Caixa de música', hint: 'A caixa toca, tu repetes. De cada vez, lembra-se de mais uma nota.', seq: CANTIGA, de: 2 }, back(() => { F.i_lua = 1; g.gain('chave_lua'); g.saveGame('auto'); g.after(1, () => g.cine.play('i_ronda').then(() => { const r = g.zone.room.corredor; for (const k of ['i_k1', 'i_k2', 'i_k3', 'i_k4']) g.enemies.find(e => e.id === k)?.damage(999, 'torso', null); this.stalker(0, [r.cx, r.z0 + 1.6]); this.obj('Foge do Snape Dog. A Chave da Lua abre o arquivo e o escritório.'); say('Chamou-lhe Belmiro. E ele nem abrandou.', 3); })); })); break;
      case 'vista': if (!F.i_plano) { say('Dá para o pátio. São uns cinco metros.', 2.6); break; } if (!g.inv.key('lencois')) { say('Cinco metros. Preciso de uma corda, ou de qualquer coisa que faça de corda.', 3.4); this.rumo(); break; } if (!F.isca) { say('Se ele me ouve aqui pendurada, acabou. Tenho de lhe dar outra coisa para ouvir.', 3.8); this.rumo(); break; } g.inv.dropKey('lencois'); F.varanda = 1; g.goto('noite', 'corda'); break;
      // cave
      case 'i_consola': pz(PZ.tone, back(() => { F.i_som = 1; this.sono = 1; AU.play('sing', { k: 2, v: .4, r: .75 }); this.unlock('c_are'); say('A última nota da cantiga do pai. Até o cão a conhece.', 3.2); this.obj('Entra na cave.'); g.S.doors.c_are = { u: 1, o: 1 }; })); break;
      case 'circuito': if (F.energia) { F.fus_fora = 1; g.inv.add('fusivel', 1); AU.play('mag_out', { v: .9 }); AU.play('spark', { v: .8 }); AU.play('power', { v: .6, r: .5 }); g.flashK = .25; for (const r of g.zone.rooms) if (r.elec.base) r.elec.base = 0; for (const l of g.loops || []) if (l.n === 'gerador') { l.off = 1; l.h?.stop(.4); l.h = null; } this.feito('Às escuras. Agora somos todos iguais.'); break; }
        pz(PZ.circuit, back(() => { F.energia = 1; this.power(); this.genLoop(); g.pl.shake = .3; const r = g.zone.room.gerador; g.noise(r.cx, r.cz, 26, null, 1); this.unlock('c_cel', 0); say('Pegou. Aguentem-se, eu já aí vou.', 2.8); this.obj('Vai às celas. Há duas pessoas vivas.'); }), 1); break;
      case 'i_caixote': g.inv.dropKey('fusivel'); F.caixote = 1; AU.play('case', { v: .7 }); this.wakeBy('ev:caixote', .9); this.feito('Entre as peças velhas. O QuimZé encontra tudo menos as chaves de casa.'); break;
      case 'valvulas': pz(PZ.valves, back(() => { F.vazio = 1; AU.play('valve', { v: 1 }); g.noise(i.x, i.z, 14, null); this.feito('Zero, zero, zero. Sobe agora, doutora.'); }), g.S, 1); break;
      case 'i_fita': F.fita = 1; AU.play('sw', { v: .7 }); AU.play('static', { v: .4, d: .3 }); say('Se estás a ouvir isto, és teimoso como a mãe.', 3); say('A porta do canil abre com um som. Sol grave. Cento e noventa e seis hertz.', 4.2); say('Mas ao contrário: a mesma onda, virada do avesso. Cento e oitenta graus.', 4); say('Estou na cave. Não faças barulho. E não confies na doutora.', 3.6); g.S.obj = null; this.obj(this.falta()); g.saveGame('auto'); break;
      case 'i_cela': if (this.falta() !== 'Fecha-te na cela 3, antes que a febre ganhe.') { say('Ainda não. ' + this.falta(), 3.4); break; } F.i_cela = 1; this.febre = null; ui.timer(null); this.eco?.remove(); this.eco = null; this.escreve('ines2', 'O que ainda te lembras, por ordem.'); g.saveGame('auto'); this.manha(); break;
    }
  }

  // --- a noite na cela, a dose e a porta: daqui já só se sai para a mata
  manha() { const g = this.g; g.cine.play('i_cela', { hold: 1 }).then(() => { g.mode = 'play'; return g.cine.play('i_porta', { hold: 1, fast: 1 }); }).then(() => { g.mode = 'play'; g.pl.hp = Math.max(g.pl.hp, 70); g.goto('alva'); }); }
  // --- segunda-feira: a voz do irmão vem da mata. Só ele sabe a última nota
  tunel() {
    const g = this.g, F = g.S.flags; let n = 0; const canta = () => { g.pause('puzzle'); PZ.ouvido(g.ui, { title: 'A cantiga do pai', hint: 'A voz é a do Quim. Trauteia, de memória, as primeiras quatro notas. A última, só ele a sabe dar.', seq: CANTIGA.slice(0, 4), memoria: 1, sai: 'Pausa', falha: () => { n++; AU.play('step_erva', { k: 4, v: .5 + n * .2 }); AU.play('gasp', { v: .4 + n * .2, r: .8 }); g.pl.shake = .25; if (n >= 3) { g.resume(); g.pl.hurt(999, null, { force: 1 }); } } }, r => { g.resume(); if (!r) { g.openPause(); g.after(.5, canta); return; } F.i_paz = 1; g.cine.play('i_paz').then(() => { g.spawnCond(); this.obj('Vai até ao carro do Quim. Sem correr, e sem lhe responder.'); this.say('A voz mudou de sítio. Agora vem do pátio.', 3, IN); g.saveGame('auto'); }); }); };
    return g.cine.play('i_tunel').then(canta);
  }
}
const g_carro = g => g.zone.id === 'alva' ? 'Entrar no carro' : 'Carro da vila';
