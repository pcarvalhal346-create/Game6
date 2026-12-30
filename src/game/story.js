// História do QuimZé: objectivos, interacções especiais, gatilhos, enigmas e finais.
import * as THREE from 'three';
import { AU } from './audio.js';
import { PZ } from './puzzles.js';
import { Actor } from '../models/monsters.js';
import { Enemy, Barao } from './enemies.js';
import { makeFire } from '../gfx/sky.js';
import { Vila, TIPS_VILA, LOCK_VILA } from './story_vila.js';
import { Quartel, TIPS_QUARTEL, LOCK_QUARTEL } from './story_quartel.js';
import { Casa, TIPS_CASA, LOCK_CASA } from './story_casa.js';

const CAPITULOS = { quartel: Quartel, vila: Vila, casa: Casa };
export const TIPS = {
  quartel: TIPS_QUARTEL, casa: TIPS_CASA,
  quinta: 'Novembro de 1998. A Inês fez o turno do irmão. Há três noites que ninguém a vê.', mansao: 'Eles não vêem. Ouvem. Agachado, os teus passos quase não fazem barulho.', noite: 'De noite, o jardim da estufa abre-se. Quem lá dorme também.',
  cave: 'Os três altifalantes de bronze chamavam o Barão à ração.', alva: 'Duzentas e doze pessoas.', vila: TIPS_VILA,
};
export const LOCKMSG = {
  corrente: 'Uma corrente da grossura do meu pulso. Do outro lado, alguém pede pão com muita educação.', energia: 'Porta eléctrica. Não há corrente na cave.', som: 'Uma fechadura que só abre com som. A consola fica ao lado.', barao: 'Estore blindado. Fecha por dentro do canil.', arena: 'Fechou-se atrás de mim.',
  cadeado: 'Cadeado novo. Alguém fechou o portão depois de eu entrar.', jardim: 'Encravado. Talvez do outro lado, ou mais tarde.', chave_corvo: 'Trancada. Há um corvo gravado na fechadura.', chave_lua: 'Trancada. Há uma lua gravada na fechadura.', chave_cave: 'Portão de aço, fechadura nova. Desce para a cave.', ...LOCK_VILA, ...LOCK_QUARTEL, ...LOCK_CASA,
};
const LOCK_ITEM = { corrente: 'alicate' };
export const keyOf = l => LOCK_ITEM[l] || l;
const QZ = 'QuimZé:', IN = 'Inês:', DL = 'Dra. Leal:';

export class Story {
  constructor(game) { this.g = game; this.tips = TIPS; this.trancas = LOCKMSG; this.inicio = 'quartel'; }
  // o que cada campanha pode mudar
  prepara() { } porta() { return false; } rotulo() { return null; } fica() { return false; }
  final() { const s = this.g.S.flags.ines_salva; return s ? ['Os nomes', 'O QuimZé e a Inês leram duzentos e doze nomes ao microfone da Rádio Valdrava, às sete e meia da manhã. Demorou onze minutos. Um a um, deitaram-se todos à porta de casa. A Orfeu desmentiu antes do fim.'] : ['Duzentos e treze', 'O QuimZé leu a lista da irmã até ao último nome, e depois disse mais um. Os jornais falaram numa fuga de gás. Quem tinha o rádio ligado nessa manhã sabe que não foi.']; }
  fins() { return ['Ouviram-te.', 'Duzentos e treze.', 'Às onze, a Ronda passa por ti.']; }
  obj(t) { const g = this.g; if (g.S.obj === t) return; g.S.obj = t; g.ui.toast('Objectivo', null, t); }
  say(t, s = 2.8, who) { this.g.ui.sub(t, s, who); }
  // --- ao preparar uma zona (antes de se ver)
  enter(id) {
    const g = this.g, F = g.S.flags, Z = g.zone; this.esc = null; this.boss = null; this.ines = null; this.cd = {}; this.sumN = 0; this.floorT = 0; this.cap = CAPITULOS[id] ? new CAPITULOS[id](this) : null; this.cap?.enter();
    if (id === 'mansao' && F.lua) this.stalker(0);
    if (id === 'cave') {
      const c = Z.room.celas; if (!F.barao && c.inesPos) { const a = this.ines = new Actor('ines', c, {}); a.root.position.set(c.inesPos[0], 0, c.inesPos[1]); Z.scene.add(a.root); if (F.ines_salva) a.play('sit'); }
      for (const r of Z.rooms) if (['gerador', 'lab', 'celas', 'arena', 'corredor'].includes(r.id)) r.elec.base = F.energia ? 1 : 0; for (const k of ['c_cel']) if (F.energia) { g.S.doors[k] = g.S.doors[k] || { u: 1 }; Z.door[k].lock = null; }
      if (F.energia) this.genLoop(); if (!F.barao) { const r = Z.room.arena; this.boss = new Barao(g, r, [r.x0 + 3.2, r.z1 - 3.0, .5]); g.enemies.push(this.boss); } else this.alarm(true);
    }
    if (id === 'alva') { this.burning(); if (F.ines_salva) { const r = Z.roomAt(-46.5, -19) || Z.rooms[0], a = this.ines = new Actor('ines', r, { day: 1 }); a.root.position.set(-46.4, Z.groundY(-46.4, -18.6), -18.6); Z.scene.add(a.root); } }
  }
  // --- já dentro da zona, com imagem
  arrive(id) {
    const g = this.g, F = g.S.flags; if (this.cap) return this.cap.arrive();
    if (id === 'quinta' && !F.intro) { F.intro = 1; return g.cine.play('chegada').then(() => { this.obj('Procura a Inês. A ambulância ficou na estrada da quinta.'); g.after(1.5, () => g.ui.toast(g.inp.touch ? 'Esquerda: andar. Direita: olhar.' : 'WASD andar, rato olhar, E interagir', null, g.inp.touch ? 'Empurra o manípulo até ao fim para correr.' : 'Shift corre, C agacha.')); }); }
    if (id === 'mansao' && !F.mans) { F.mans = 1; return g.cine.play('entrada').then(() => { this.obj('A Inês está na cave. Encontra maneira de lá chegar.'); this.say('Nunca lhe disse como me chamo.', 3); }); }
    if (id === 'noite' && !F.noite) { F.noite = 1; g.after(1, () => { g.lightning(); this.say('Três horas lá dentro e já é noite fechada.', 3); this.say('O armário das armas fica no estábulo. A estufa, para lá do jardim.', 4); }); }
    if (id === 'cave' && !F.cavev) { F.cavev = 1; g.after(.8, () => { this.say('Isto já não é uma adega. É um hospital.', 2.8); this.say('Finalmente. Ligue o gerador, Sr. Salgueiro. Faço o resto daqui.', 4, DL); }); this.obj('Encontra a Inês na cave.'); }
    if (id === 'alva' && !F.alv) { F.alv = 1; g.S.obj = 'Vai até ao carro.'; g.after(2, () => { this.say('A chuva parou. Atrás de nós, a casa arde.'.replace('nós', F.ines_salva ? 'nós' : 'mim'), 3.4); if (F.ines_salva) this.say('QuimZé. Diz qualquer coisa, alto. Já se pode.', 4, IN); else this.say('Trago a lista dela no bolso. Duzentos e doze nomes, e o dela.', 4.5); }); }
  }
  burning() { // a mansão a arder ao amanhecer
    const g = this.g, Z = g.zone, r = Z.room.fora || Z.rooms[0]; this.fires = [[-9, 7.6, -5, 5.5], [-3, 8.8, -8, 7], [4.5, 8.4, -6, 6.5], [9.4, 7.8, -9, 5], [-6.6, 5.2, .5, 2.6], [6.2, 5.2, .5, 2.6], [0, 5.0, .4, 2.8]]; for (const [x, y, z, s] of this.fires) { const f = makeFire(x, y, z, s); r.group.add(f); } this.smk = 0;
  }
  stalker(d = 0, at) { // a Ronda: Henrique Vilhena, o que sobra dele
    const g = this.g; const go = () => { if (g.zone.id !== 'mansao' || g.enx) return; const Z = g.zone, p = g.pl.pos, L = at ? [at] : [Z.room.corredor, Z.room.atrio].map(r => [r.cx, r.z1 - 1.4]); const c = L.sort((a, b) => Math.hypot(b[0] - p.x, b[1] - p.z) - Math.hypot(a[0] - p.x, a[1] - p.z))[0]; const e = new Enemy(g, { id: 'osvaldo', k: 'mutante', x: c[0], z: c[1], st: 'wander', ry: Math.PI }, Z.roomAt(...c)); e.hu = at ? 5 : 20; g.enemies.push(e); g.enx = e; }; d ? g.after(d, go) : go();
  }
  // a caixa de música do pai: só com a Ronda perto
  corda() { const g = this.g, e = g.enx; if (this.corT > 0 || !e || !g.inv.key('caixa') || ['dead', 'down', 'calma'].includes(e.state) || g.pl.grab) return null; const d = e.dist(); if (d > 8) return null; return { t: 'use', id: 'corda', x: g.pl.pos.x, z: g.pl.pos.z, y: 1, d, _l: 'Dar corda à caixa' }; }
  tocaCaixa() { const g = this.g, e = g.enx; this.corT = 110; [392, 329.6, 261.6, 293.7, 196].forEach((f, i) => AU.play('mbox', { v: .8, r: f / 880 * 2, d: i * .5, jit: 0 })); e?.acalma(11); g.noise(g.pl.pos.x, g.pl.pos.z, 6, e); g.once('corda1', () => g.after(1.2, () => this.say(g.S.flags.sabe_pai ? 'Sou eu, pai. Sou eu.' : 'Ouve. Ouve isto.', 2.4))); }
  piso(x) { return this.g.zone.def.piso ? this.g.zone.def.piso(x) : 0; }
  follow(dt) { // muda de andar pelas escadas quando te perde lá em cima ou lá em baixo
    const g = this.g, e = g.enx, p = g.pl.pos; if (!e || g.zone.id !== 'mansao' || g.safe || e.state === 'down') { this.floorT = 0; return; } if (this.piso(e.x) === this.piso(p.x)) { this.floorT = 0; return; } this.floorT += dt; const pr = g.room?.id?.startsWith('escada'); if (this.floorT < 9 || pr) return; this.floorT = 0; const r = g.zone.room[this.piso(p.x) ? 'escada1' : 'escada0']; if (Math.hypot(r.cx - p.x, r.z1 - p.z) < 6) { this.floorT = 5; return; } e.x = r.cx + (this.piso(p.x) ? 1.3 : -1.3); e.z = r.z1 - .9; e.path = null; e.room = r; e.a.setRoom(r); e.home = [e.x, e.z + 3]; e.set('investigate'); e.goal = [p.x, p.z]; e.hu = 12; AU.play('stepbig', { k: 2, v: 1, p: e.pos() }); AU.play('growl', { quem: 'mutante', k: 3, v: 1, p: e.pos(), occ: 1, max: 60 });
  }
  update(dt) {
    const g = this.g, F = g.S.flags, Z = g.zone, p = g.pl.pos; if (this.corT > 0) this.corT -= dt; if (this.cap) return this.cap.update(dt); this.follow(dt);
    if (Z.id === 'quinta' && !F.primeiro && g.room?.id === 'estabulo') { const e = g.enemies.find(q => q.id === 'q_z1'); if (e && e.state === 'feed' && e.dist() < 5.6 && Z.los(p, e)) { F.primeiro = 1; g.cine.play('primeiro', { e }); return; } if (e?.state === 'dead' || e?.state === 'chase') F.primeiro = 1; }
    if (this.ines) { const a = this.ines.root, I = this.ines; if (Z.id === 'alva') { const dx = p.x - a.position.x, dz = p.z - a.position.z, d = Math.hypot(dx, dz); a.rotation.y = Math.atan2(dx, dz); const s = d > 2.2 ? Math.min(3.4, d * .8) : 0; if (s) { const q = { x: a.position.x + dx / d * s * dt, z: a.position.z + dz / d * s * dt }; Z.collide(q, .25); a.position.x = q.x; a.position.z = q.z; } a.position.y = Z.groundY(a.position.x, a.position.z); I.play(s > 1.6 ? 'run' : s > .1 ? 'walk' : 'idle'); I.speed = s; const r = Z.roomAt(a.position.x, a.position.z); if (r) I.setRoom(r); a.visible = true; } else { const near = Math.hypot(p.x - a.position.x, p.z - a.position.z) < 6; if (!F.ines_salva && near) { const t = Math.atan2(p.x - a.position.x, p.z - a.position.z); a.rotation.y += Math.sin(t - a.rotation.y) * dt * 2; } a.visible = Z.vis?.has(I.room); } if (a.visible) I.pose(dt); }
    if (this.fires && Z.id === 'alva') { this.smk -= dt; if (this.smk <= 0) { this.smk = .22; const f = this.fires[Math.random() * this.fires.length | 0]; g.parts.emit({ x: f[0], y: f[1] + 2, z: f[2], vy: 3 + Math.random() * 2, vx: 1.2, l: 7, s: 1.6, gs: 1.1, r: .05, gr: .045, b: .045, a: .5, fi: 1 }); } }
    if (this.esc) { this.esc.t -= dt; g.ui.timer(Math.max(0, this.esc.t)); this.esc.r -= dt; if (this.esc.r <= 0) { this.esc.r = 2.5 + Math.random() * 3.5; g.pl.shake = Math.max(g.pl.shake, .55); AU.play('boom', { v: .7 }); } if (this.esc.t <= 0) { this.esc = null; g.ui.timer(null); g.pl.hurt(999, null, { force: 1 }); } }
    for (const k in this.cd || {}) if (this.cd[k] > 0) { this.cd[k] -= dt; if (this.cd[k] <= 0 && this.boss?.state !== 'dead') AU.play('sw', { v: .8 }); }
  }
  trig(id) {
    const g = this.g, F = g.S.flags, Z = g.zone; if (F[id] && !['t_barao', 'fim', 'fim_tunel', 't_fuga'].includes(id)) return; F[id] = 1; if (this.cap) return this.cap.trig(id);
    switch (id) {
      case 't_estrada': this.say('A ambulância dela. Portas abertas, motor frio.', 3.2); this.say('Inês?', 1.6, QZ); break;
      case 't_patio': AU.play('crow', { k: 0, v: .6 }); this.say('O guarda ainda tem a pistola na mão. Não chegou a usá-la.', 3.6); this.obj('Entra na mansão.'); break;
      case 't_terreiro': this.say('O Osvaldo devia andar por aqui. Conheço-o desde miúdo.', 3.2); break;
      case 't_atrio': g.after(.6, () => AU.play('knock', { v: .8, p: { x: Z.room.atrio.x1, y: 1, z: Z.room.atrio.cz } })); this.say('Alguém bate, do lado da despensa. Três vezes, com muita educação.', 3.8); break;
      case 't_cave': this.say('Lixívia, água parada e cão molhado.', 2.8); if (!F.energia) { this.say('Está tudo sem corrente. O gerador fica à direita.', 3.2); this.obj('Dá corrente à cave: encontra um fusível e liga o gerador.'); } break;
      case 't_barao': if (this.boss && this.boss.state === 'sleep') { const d = Z.door.c_are; if (d.target > 0) d.toggle(0, 0, 0); d.lock = 'arena'; g.S.doors.c_are = { u: 0, o: 0 }; AU.play('lab', { v: 1 }); g.saveGame('auto'); g.cine.play('barao', { e: this.boss }).then(() => { this.boss.begin(); g.ui.boss(1); this.obj('Atrai o Barão para junto de um altifalante de bronze e liga-o. Dispara ao peito aberto.'); }); } break;
      case 't_fuga': if (!F.barao || this.fugiu) break; this.fugiu = 1; AU.play('boom', { v: 1 }); g.pl.shake = .8; { const r = Z.room.tunel; const e = new Enemy(g, { id: 'osvaldo_f', k: 'mutante', x: r.x0 - 1.6, z: r.cz, st: 'idle', ry: Math.PI / 2 }, Z.room.arena); e.hu = 99; e.k = { ...e.k, run: 3.1 }; g.enemies.push(e); g.enx = e; e.alert(); g.ui.clearSubs(); this.say(F.pai ? 'É ele. É o nosso pai. Corre!' : 'A Ronda! Corre!', 2.8); } break;
      case 'fim_tunel': if (!F.barao) { F[id] = 0; break; } this.esc = null; g.ui.timer(null); g.goto('alva'); break;
      case 'fim': if (Z.id === 'alva' && !this.ended) { this.ended = 1; g.cine.play('fim', { hold: 1 }).then(() => { this.ended = 0; g.S.hp = g.pl.hp; g.load('vila').catch(e => g.fail(e)); }); } else F[id] = 0; break;
    }
  }
  wakeBy(id, k) { const g = this.g; for (const e of g.enemies) if (e.o.wake === id && e.state === 'fake') g.after((k ?? .5) + Math.random() * .5, () => e.state === 'fake' && e.wake()); }
  picked(id, k) { // apanhar itens dispara acontecimentos
    const g = this.g, F = g.S.flags; this.wakeBy(id); if (this.cap) return this.cap.picked(k);
    switch (k) {
      case 'pistola': g.after(.6, () => this.say('Fiz a tropa. As mãos ainda se lembram.', 3)); break;
      case 'chave_casa': F.chave_casa_ok = 1; g.spawnCond(); g.after(1.4, () => { AU.play('shriek', { quem: 'mastim', tom: .82, v: 1, r: .7, p: { x: -19, y: 1, z: 7 }, max: 90, occ: 1 }); this.say('Um cão. Um cão enorme, no pátio.', 3); }); this.obj('Volta ao pátio e abre a porta da mansão.'); break;
      case 'detector': g.after(.6, () => g.ui.toast('Detector de vibração', 'detector', 'Liga-o no botão do radar. Só vê o que se mexe.')); break;
      case 'chave_corvo': g.after(3.4, () => { AU.play('static', { v: .4 }); this.say('Muito bem, Sr. Salgueiro. Três dias, e eu nunca consegui abrir essa.', 4, DL); }); this.obj('Usa a Chave do Corvo: biblioteca, em baixo, e Quarto 2, no primeiro andar.'); break;
      case 'chave_lua': this.obj('A Chave da Lua abre o escritório, o arquivo e a porta da rua.'); break;
      case 'alicate': this.obj('Corta a corrente da despensa.'); break;
      case 'chave_cave': this.obj('Desce à cave pela escada da mansão.'); if (!F.leal_cave) { F.leal_cave = 1; g.after(3, () => { AU.play('static', { v: .4 }); this.say('Essa é a minha chave. Desça. A sua irmã não tem muito tempo.', 3.8, DL); }); } if (!F.arm) g.after(1.2, () => g.ui.toast('Opcional', 'chave_armaria', 'Lá fora, no estábulo, há um armário de armas. E a estufa.')); break;
      case 'fusivel': this.obj('Põe o fusível no quadro do gerador.'); break;
      case 'reagente_b': g.after(.6, () => this.say('Rosa S. É o nome da minha mãe. Vinte e sete anos num frigorífico.', 4)); break;
    }
    if ((k === 'reagente_a' || k === 'reagente_b') && g.inv.key('reagente_a') && g.inv.key('reagente_b')) { g.ui.toast('Tens os dois reagentes', k, 'Combina-os no separador Chaves.'); this.obj('Combina os reagentes e leva o soro à Inês.'); }
  }
  read(id) { // documentos que mudam o rumo
    const g = this.g, F = g.S.flags; this.wakeBy(id, .9); if (this.cap) return this.cap.read(id); const T = { guarda: 'Procura a chave da mansão na casa do caseiro.', caseiro2: 'A chave da mansão está no estábulo, na parede do fundo.', mordomo: 'Encontra a cantiga no quarto da Rosa: Quarto 1, lá em cima.', cantiga: 'Põe as três rodas da lareira do salão na ordem da cantiga.', carta: 'Toca a cantiga na caixa de música.', vilhena: 'Abre o cofre do escritório com o ano da primeira pedra.' }; const done = { guarda: F.chave_casa_ok, caseiro2: F.chave_casa_ok, mordomo: F.rodas, cantiga: F.rodas, carta: F.lua, vilhena: F.cofre }; if (T[id] && !done[id]) this.obj(T[id]); const R = { projecto: ['Duas crianças. Eu e a Inês. A chamada era uma armadilha.', 4], socorro: ['Claro que vim.', 2.4], caseiro3: ['A Ronda é o doutor. O dono da casa.', 3], cantiga: ['Eu conheço isto. A mãe cantava-nos isto.', 3.4], lapide: ['Rosa e os meninos. Eu sou um dos meninos.', 3.8], formula: ['«Meus filhos.» Ele escreveu «meus filhos».', 3.8], ambulancia: ['Era o meu turno. Foi ela por mim.', 3], caseiro: ['Osvaldo…', 2] }[id]; if (id === 'formula') F.pai = 1; if (R && !F['li_' + id]) { F['li_' + id] = 1; g.after(.5, () => this.say(...R)); }
  }
  soro() { const g = this.g; if (g.S.flags.soro) return; g.S.flags.soro = 1; g.after(.4, () => this.say('Uma dose. Uma pessoa.', 3)); this.obj('Leva o soro à Inês, na cela 3.'); }
  power() { const g = this.g; AU.play('power', { v: 1 }); g.flashK = .3; for (const r of g.zone.rooms) if (!r.elec.base) { r.elec.base = 1; r.elec.v = 0; } }
  genLoop() { const r = this.g.zone.room.gerador; this.g.loopAt('gerador', { x: r.cx, y: 1, z: r.z0 + 3 }, .9); }
  alarm(re) { const g = this.g, F = g.S.flags; this.unlock('c_tun'); if (!re) for (const k of ['ce_z1', 'ce_s1']) F['solta_' + k] = 1; this.esc = { t: re ? 45 : 50, r: 1 }; F.fuga = 1; }
  bossDead(b) {
    const g = this.g, F = g.S.flags; g.ui.boss(null); F.barao = 1; g.stats.kills++; AU.music(null); for (const e of g.enemies) if (e !== b && e.state !== 'dead' && e.id.startsWith('sm_')) e.damage(999, 'torso', null); g.pl.invul = 6;
    g.after(2.6, () => g.cine.play('fimbarao', { e: b }).then(() => { if (this.ines) { this.ines.dispose(); this.ines = null; } this.obj('Foge pelo túnel atrás do canil.'); this.alarm(); if (F.ines_salva) this.say('A cela abriu. Vai, QuimZé, eu vou à tua frente!', 2.6, IN); else this.say('Vai! Já quase não te conheço a voz. Vai!', 2.6, IN); }));
  }
  summon(ph) { const g = this.g, R = g.zone.room.arena; const al = g.enemies.filter(e => e.id.startsWith('sm_') && e.state !== 'dead').length; for (let i = al; i < Math.min(2, ph); i++) { const x = i % 2 ? R.x1 - 1.2 : R.x0 + 6.4, z = i % 2 ? R.z0 + 1.4 : R.z1 - 1.2; const e = new Enemy(g, { id: 'sm_' + (this.sumN = (this.sumN || 0) + 1), k: 'socorrista', x, z, st: 'idle', drop: Math.random() < .7 ? 'mun9' : 'cartuchos', dn: 6 }, R); e.alert(); g.enemies.push(e); } }
  unlock(id, open = 1) { const g = this.g, d = g.zone.door[id]; if (!d) return; g.S.doors[id] = { u: 1, o: open }; d.lock = null; if (open && d.target <= 0) { d.toggle(g.pl.pos.x, g.pl.pos.z, 1); g.doorSound(d); } }
  // etiqueta dinâmica (null = esconder)
  label(i) {
    const F = this.g.S.flags; if (this.cap) return this.cap.label(i); switch (i.id) {
      case 'rodas': return F.rodas ? null : i.label; case 'caixa_musica': return F.lua ? null : i.label; case 'cofre': return F.cofre ? null : i.label; case 'circuito': return F.energia ? null : F.fus ? 'Quadro do gerador' : 'Quadro do gerador, sem fusível'; case 'valvulas': return F.valvulas ? null : i.label; case 'consola_som': return F.som ? null : i.label; case 'frigo': return F.frigo ? null : i.label; case 'armario_armas': return F.arm ? null : i.label; case 'ines': return F.barao ? null : i.label;
      case 'porta_casa': return this.g.zone.id === 'alva' ? null : this.g.zone.id === 'noite' ? 'Entrar na mansão' : i.label; case 'portao': return this.g.zone.id === 'noite' ? i.label : null; case 'ress0': case 'ress1': case 'ress2': return !this.boss || ['dead', 'sleep'].includes(this.boss.state) || this.cd?.[i.id] > 0 ? null : i.label; default: return i.label; }
  }
  use(i) {
    const g = this.g, F = g.S.flags, ui = g.ui, say = (t, s) => this.say(t, s || 2.8); const pz = (fn, ...a) => { g.pause('puzzle'); fn.call(PZ, ui, ...a); }; const back = f => r => { g.resume(); if (r) f(r); }; if (i.id === 'corda') return this.tocaCaixa(); if (this.cap && !['gravar', 'arca'].includes(i.id)) return this.cap.use(i);
    switch (i.id) {
      // quinta
      case 'carro': if (g.zone.id === 'alva') break; say(g.zone.id === 'noite' ? 'Com o portão fechado, não vou a lado nenhum.' : 'Não saio daqui sem ela.'); break;
      case 'portao': AU.play('locked', { v: .8 }); say(LOCKMSG.cadeado, 3.4); break;
      case 'porta_casa': if (g.zone.id === 'noite') { g.goto('mansao', 'porta'); break; } if (F.porta || g.inv.key('chave_casa')) { if (!F.porta) { F.porta = 1; g.inv.dropKey('chave_casa'); AU.play('unlock', { v: .9 }); } g.goto('mansao', 'porta'); } else { AU.play('locked', { v: .8 }); say('Trancada. Ferro forjado e três voltas de chave.', 3); if (!F.pcasa) { F.pcasa = 1; this.obj('Encontra a chave da mansão. A casa do caseiro fica ao lado do pátio.'); } } break;
      case 'armario_armas': if (g.inv.key('chave_armaria')) { if (!g.inv.spot('espingarda')) { say('Não me cabe na mala. Preciso de espaço.'); break; } g.inv.dropKey('chave_armaria'); F.arm = 1; AU.play('unlock', { v: .9 }); g.after(.4, () => { AU.play('door_wood', { k: 2, v: .8 }); g.gain('espingarda'); g.S.mag.espingarda = 2; const l = g.inv.add('cartuchos', 6); if (l) g.dropAt('cartuchos', l); g.pl.weapon = 'espingarda'; g.pl.det = false; ui.ammo(); g.syncHud(); this.wakeBy('ev:armas', .8); }); } else { AU.play('locked', { v: .8 }); say('Trancado. A chave não está por aqui.'); } break;
      // mansão
      case 'sair': if (!F.lua) { AU.play('locked', { v: .9 }); say('Fechou-se sozinha. Há uma lua gravada na fechadura.', 3.2); break; } AU.play('unlock', { v: .7 }); g.goto('noite', 'porta'); break;
      case 'gravar': AU.play('sw', { v: .6 }); g.pause('save'); ui.set('', 'save'); ui.slots('save', () => g.resume()); break; case 'arca': AU.play('case', { v: .7 }); g.pause('inv'); ui.sel = null; ui.inv('mala', true); break;
      case 'fogao': say('Cozinharam para a vila inteira. Ninguém chegou a comer.', 3.2); break; case 'tabuas': say('Pregada por dentro. Alguém se fechou ali e não saiu.', 3); break; case 'vista': say('O pátio está cheio. Conheço metade daquela gente.', 3); break;
      case 'rodas': pz(PZ.symbols, ['corvo', 'olho', 'lua'], back(() => { F.rodas = 1; const r = g.zone.room.salao; g.noise(r.cx, r.cz, 14, null); say('A pedra da lareira cedeu. Alguém também ouviu.', 3); g.after(.5, () => g.gain('chave_corvo')); })); break;
      case 'caixa_musica': pz(PZ.music, ['sol', 'mi', 'do', 're', 'solg'], back(() => { F.lua = 1; g.gain('chave_lua'); g.saveGame('auto'); g.after(1.2, () => { const r = g.zone.room.corredor; g.cine.play('osvaldo').then(() => { g.spawnCond(); this.stalker(0, [r.cx, r.z1 - 1.2]); this.obj('Foge da Ronda. A Chave da Lua abre o escritório e o arquivo.'); this.say('Isso não está nos meus registos. Corra.', 3, DL); }); }); })); break;
      case 'cofre': pz(PZ.code, 'Cofre do doutor', 'Quatro algarismos. O ano em que o bisavô assentou a primeira pedra.', '1887', back(() => { F.cofre = 1; g.gain('chave_cave'); g.after(.9, () => g.gain('chave_armaria')); })); break;
      case 'fita_ines': AU.play('static', { v: .5 }); this.wakeBy('ev:fita', 13); this.say('Se estás a ouvir isto, és teimoso como a mãe.', 3.4, IN); this.say('A porta do canil abre com um som. Sol grave. Cento e noventa e seis hertz.', 4.6, IN); this.say('Mas ao contrário: a mesma onda, virada do avesso. Cento e oitenta graus.', 4.6, IN); this.say('Estou na cave. Não faças barulho. E não confies na d…', 3.6, IN); this.say('A fita está estragada, Sr. Salgueiro. Que pena.', 3, DL); if (!F.fita) { F.fita = 1; if (!F.cofre) this.obj('A Inês está na cave. A chave deve estar no cofre do escritório.'); } break;
      // cave
      case 'circuito': if (!F.fus) { if (g.inv.key('fusivel')) { g.inv.dropKey('fusivel'); F.fus = 1; AU.play('mag_in', { v: .8 }); } else { AU.play('sw', { v: .6 }); say('Falta um fusível. O armazém fica do outro lado do corredor.', 3.4); break; } } pz(PZ.circuit, back(() => { F.energia = 1; this.power(); this.genLoop(); g.pl.shake = .3; const r = g.zone.room.gerador; g.noise(r.cx, r.cz, 40, null, 1); this.unlock('c_cel', 0); g.spawnCond(); this.obj('Procura a Inês nas celas.'); g.after(1.1, () => g.cine.play('camaras').then(() => say('Pegou. E toda a cave ouviu.', 3))); })); break;
      case 'valvulas': pz(PZ.valves, back(() => { F.valvulas = 1; AU.play('valve', { v: 1 }); g.noise(i.x, i.z, 14, null); say('Pressão nos três colectores. Falta o tom.', 3); this.obj('Afina a consola ao lado da porta do canil.'); }), g.S); break;
      case 'consola_som': if (!F.energia) { say('O ecrã está morto. Não há corrente.'); break; } if (!F.valvulas) { say('«Pressão insuficiente.» Os colectores ficam no laboratório.', 3.4); this.obj('Repõe a pressão nos colectores do laboratório.'); break; } pz(PZ.tone, back(() => { F.som = 1; this.unlock('c_are'); say('A última nota da cantiga. Do avesso.', 2.8); this.obj('Atravessa o canil. O túnel fica do outro lado.'); })); break;
      case 'frigo': F.frigo = 1; AU.play('door_metal', { v: .6, r: 1.3 }); g.after(.5, () => g.gain('reagente_b')); this.wakeBy('ev:frigo', 1.4); break;
      case 'ines': this.talkInes(); break; case 'ress0': case 'ress1': case 'ress2': this.reson(i); break;
    }
  }
  talkInes() {
    const g = this.g, F = g.S.flags; if (F.ines_salva) { this.say('A cela só abre com o alarme. Acaba com aquilo e eu corro.', 4, IN); return; }
    if (g.inv.key('soro')) { g.inv.dropKey('soro'); F.ines_salva = 1; g.cine.play('soro').then(() => { this.ines?.play('sit'); g.saveGame('auto'); this.obj('Acaba com o Barão. O alarme abre as celas.'); }); return; }
    if (!F.ines1) { F.ines1 = 1; g.cine.play('ines').then(() => this.obj(F.som ? 'Atravessa o canil. (Opcional: levar o soro à Inês.)' : 'Abre a porta do canil: pressão no laboratório e tom na consola. (Opcional: o soro para a Inês.)')); return; }
    this.say(Math.random() < .5 ? 'Ainda sei o teu nome. Despacha-te.' : 'Fala-me baixinho. Dói menos.', 3, IN);
  }
  reson(i) { const g = this.g, b = this.boss; if (!b || b.state === 'dead' || this.cd?.[i.id] > 0) return; this.cd = this.cd || {}; this.cd[i.id] = 24; AU.play('charge', { v: .8 }); g.once('d_ress', () => this.say('Está a carregar. Que ele se aproxime…', 2.6)); g.after(1.5, () => { AU.play('pulse', { v: 1 }); g.pl.shake = Math.max(g.pl.shake, .6); g.ring(i.x, i.z); const d = Math.hypot(b.x - i.x, b.z - i.z); if (d < 6.5 && b.state !== 'dead') { b.stunned(8.5 - b.phase); g.once('d_pt', () => this.say('Deitou-se. Agora, o peito!', 2.2)); } else g.once('d_long', () => this.say('Longe demais. Tenho de o trazer para cá.', 3)); for (const e of g.enemies) if (e.id.startsWith('sm_') && Math.hypot(e.x - i.x, e.z - i.z) < 7) e.damage(60, 'torso', null); }); }
}
void THREE;
