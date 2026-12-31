// História do QuimZé: objectivos, interacções especiais, gatilhos, enigmas e finais.
import { AU } from './audio.js';
import { PZ } from './puzzles.js';
import { Enemy } from './enemies.js';
import { makeFire } from '../gfx/sky.js';
import { Vila, TIPS_VILA, LOCK_VILA } from './story_vila.js';
import { Quartel, TIPS_QUARTEL, LOCK_QUARTEL } from './story_quartel.js';
import { Casa, TIPS_CASA, LOCK_CASA } from './story_casa.js';
import { Cave, Alva, Memorial, Lar, TIPS_CAVE, LOCK_CAVE } from './story_cave.js';

const CAPITULOS = { quartel: Quartel, vila: Vila, casa: Casa, cave: Cave, alva: Alva, memorial: Memorial, lar: Lar };
export const TIPS = {
  quartel: TIPS_QUARTEL, casa: TIPS_CASA,
  quinta: 'Domingo, sete da manhã. A vila inteira subiu por esta estrada. Ninguém desceu.', mansao: 'Eles não vêem. Ouvem. Agachado, os teus passos quase não fazem barulho.', noite: 'De noite, o jardim da estufa abre-se. Quem lá dorme também.',
  cave: TIPS_CAVE, alva: 'Duzentas e doze pessoas.', memorial: 'O som apaga-se devagar.', lar: '«Já ouve, filha. Já ouve.»', vila: TIPS_VILA,
};
export const LOCKMSG = {
  corrente: 'Uma corrente da grossura do meu pulso. Do outro lado, alguém pede pão com muita educação.', energia: 'Porta eléctrica. Não há corrente na cave.', som: 'Uma fechadura que só abre com som. A consola fica ao lado.', barao: 'Estore blindado. Fecha por dentro do canil.', arena: 'Fechou-se atrás de mim.',
  cadeado: 'Cadeado novo. Alguém fechou o portão depois de eu entrar.', jardim: 'Encravado. Talvez do outro lado, ou mais tarde.', chave_corvo: 'Trancada. Há um corvo gravado na fechadura.', chave_lua: 'Trancada. Há uma lua gravada na fechadura.', chave_cave: 'Portão de aço, fechadura nova. Desce para a cave.', ...LOCK_VILA, ...LOCK_QUARTEL, ...LOCK_CASA, ...LOCK_CAVE,
};
const LOCK_ITEM = { corrente: 'alicate' };
export const keyOf = l => LOCK_ITEM[l] || l;
const QZ = 'QuimZé:', IN = 'Isaura:', DL = 'Dra. Perpétua:';

export class Story {
  constructor(game) { this.g = game; this.tips = TIPS; this.trancas = LOCKMSG; this.inicio = 'quartel'; }
  // o que cada campanha pode mudar
  prepara() { } porta(d) { const g = this.g, F = g.S.flags; if (this.cap?.porta) return this.cap.porta(d); if (d.id === 'm_cave' && g.zone.id === 'mansao' && !g.inv.key('reagente_a') && !F.cavev) { this.say(F.apagao ? 'Sem a flor não há soro. Primeiro, a estufa.' : F.cofre ? 'Falta-me ler o que estava no cofre.' : LOCKMSG.chave_cave, 3); return true; } return false; } rotulo() { return null; } fica() { return false; }
  final() { return this.g.S.flags.final === 'b' ? ['O Sobrevivente', 'O QuimZé entregou o caderno da irmã a três jornais. Um publicou os nomes, na página dezoito. O inquérito fala em acidente biológico. Ele dorme com a luz acesa e o rádio desligado. A música continua.'] : ['O Último Turno', 'A Isaura Salgueiro leu duzentos e treze nomes numa sala cheia de gravadores. A Orfeu desmentiu antes do fim. No quartel de Valdrava há um cacifo que ninguém abre e um turno que ninguém troca.']; }
  fins() { return ['Ouviram-te.', 'Dorme, Joaquim.', 'O silêncio também se cala.']; }
  obj(t) { const g = this.g; if (g.S.obj === t) return; g.S.obj = t; g.ui.toast('Objectivo', null, t); }
  say(t, s = 2.8, who) { this.g.ui.sub(t, s, who); }
  // --- ao preparar uma zona (antes de se ver)
  enter(id) {
    const g = this.g, F = g.S.flags, Z = g.zone; this.esc = null; this.boss = null; this.ines = null; this.cd = {}; this.sumN = 0; this.floorT = 0; this.cap = CAPITULOS[id] ? new CAPITULOS[id](this) : null; this.cap?.enter();
    if (id === 'mansao' && F.lua) this.stalker(0);
  }
  // --- já dentro da zona, com imagem
  arrive(id) {
    const g = this.g, F = g.S.flags; if (this.cap) return this.cap.arrive();
    if (id === 'quinta' && !F.intro) { F.intro = 1; return g.cine.play('chegada').then(() => { this.obj('Procura a Isaura. A ambulância ficou na estrada da quinta.'); g.after(1.5, () => g.ui.toast(g.inp.touch ? 'Esquerda: andar. Direita: olhar.' : 'WASD andar, rato olhar, E interagir', null, g.inp.touch ? 'Empurra o manípulo até ao fim para correr.' : 'Shift corre, C agacha.')); }); }
    if (id === 'mansao' && !F.mans) { F.mans = 1; return g.cine.play('entrada').then(() => { this.obj('A Isaura está na cave. Encontra maneira de lá chegar.'); this.say('Ainda cheira ao tabaco dele.', 3); }); }
    if (id === 'noite' && !F.noite) { F.noite = 1; g.after(1, () => { g.lightning(); this.say('Dormi o dia inteiro e está pior do que ontem.', 3); this.say('A estufa fica para lá do jardim. O armário das armas, no estábulo.', 4); }); }
  }
  burning() { // a mansão a arder ao amanhecer
    const g = this.g, Z = g.zone, r = Z.room.fora || Z.rooms[0]; this.fires = [[-9, 7.6, -5, 5.5], [-3, 8.8, -8, 7], [4.5, 8.4, -6, 6.5], [9.4, 7.8, -9, 5], [-6.6, 5.2, .5, 2.6], [6.2, 5.2, .5, 2.6], [0, 5.0, .4, 2.8]]; for (const [x, y, z, s] of this.fires) { const f = makeFire(x, y, z, s); r.group.add(f); } this.smk = 0;
  }
  stalker(d = 0, at) { // o Snape Dog: Belmiro Vilhena, o que sobra dele
    const g = this.g; const go = () => { if (g.zone.id !== 'mansao' || g.enx) return; const Z = g.zone, p = g.pl.pos, L = at ? [at] : [Z.room.corredor, Z.room.atrio].map(r => [r.cx, r.z1 - 1.4]); const c = L.sort((a, b) => Math.hypot(b[0] - p.x, b[1] - p.z) - Math.hypot(a[0] - p.x, a[1] - p.z))[0]; const e = new Enemy(g, { id: 'osvaldo', k: 'mutante', x: c[0], z: c[1], st: 'wander', ry: Math.PI }, Z.roomAt(...c)); e.hu = at ? 5 : 20; g.enemies.push(e); g.enx = e; }; d ? g.after(d, go) : go();
  }
  // a caixa de música do pai: só com o Snape Dog perto
  corda() { const g = this.g, e = g.enx; if (this.corT > 0 || !e || !g.inv.key('caixa') || ['dead', 'down', 'calma'].includes(e.state) || g.pl.grab) return null; const d = e.dist(); if (d > 8) return null; return { t: 'use', id: 'corda', x: g.pl.pos.x, z: g.pl.pos.z, y: 1, d, _l: 'Dar corda à caixa' }; }
  tocaCaixa() { const g = this.g, e = g.enx; if (this.cap?.caixa?.()) return; this.corT = 110; [392, 329.6, 261.6, 293.7, 196].forEach((f, i) => AU.play('mbox', { v: .8, r: f / 880 * 2, d: i * .5, jit: 0 })); e?.acalma(11); g.noise(g.pl.pos.x, g.pl.pos.z, 6, e); g.once('corda1', () => g.after(1.2, () => this.say(g.S.flags.sabe_pai ? 'Sou eu, pai. Sou eu.' : 'Ouve. Ouve isto.', 2.4))); }
  piso(x) { return this.g.zone.def.piso ? this.g.zone.def.piso(x) : 0; }
  follow(dt) { // muda de andar pelas escadas quando te perde lá em cima ou lá em baixo
    const g = this.g, e = g.enx, p = g.pl.pos; if (!e || g.zone.id !== 'mansao' || g.safe || e.state === 'down') { this.floorT = 0; return; } if (this.piso(e.x) === this.piso(p.x)) { this.floorT = 0; return; } this.floorT += dt; const pr = g.room?.id?.startsWith('escada'); if (this.floorT < 9 || pr) return; this.floorT = 0; const r = g.zone.room[this.piso(p.x) ? 'escada1' : 'escada0']; if (Math.hypot(r.cx - p.x, r.z1 - p.z) < 6) { this.floorT = 5; return; } e.x = r.cx + (this.piso(p.x) ? 1.3 : -1.3); e.z = r.z1 - .9; e.path = null; e.room = r; e.a.setRoom(r); e.home = [e.x, e.z + 3]; e.set('investigate'); e.goal = [p.x, p.z]; e.hu = 12; AU.play('stepbig', { k: 2, v: 1, p: e.pos() }); AU.play('growl', { quem: 'mutante', k: 3, v: 1, p: e.pos(), occ: 1, max: 60 });
  }
  update(dt) {
    const g = this.g, F = g.S.flags, Z = g.zone, p = g.pl.pos; if (this.corT > 0) this.corT -= dt; if (this.cap) return this.cap.update(dt); this.follow(dt);
    if (Z.id === 'quinta' && !F.primeiro && g.room?.id === 'estabulo') { const e = g.enemies.find(q => q.id === 'q_z1'); if (e && e.state === 'feed' && e.dist() < 5.6 && Z.los(p, e)) { F.primeiro = 1; g.cine.play('primeiro', { e }); return; } if (e?.state === 'dead' || e?.state === 'chase') F.primeiro = 1; }
    this.comum(dt);
  }
  comum(dt) { // o que corre em qualquer capítulo: a Isaura, o fogo, o relógio e os altifalantes de bronze
    const g = this.g, F = g.S.flags, Z = g.zone, p = g.pl.pos;
    if (this.ines && !this.cap?.ras) { const a = this.ines.root, I = this.ines; if (Z.id === 'alva') { const dx = p.x - a.position.x, dz = p.z - a.position.z, d = Math.hypot(dx, dz); a.rotation.y = Math.atan2(dx, dz); const s = d > 2.2 ? Math.min(3.4, d * .8) : 0; if (s) { const q = { x: a.position.x + dx / d * s * dt, z: a.position.z + dz / d * s * dt }; Z.collide(q, .25); a.position.x = q.x; a.position.z = q.z; } a.position.y = Z.groundY(a.position.x, a.position.z); I.play(s > 1.6 ? 'run' : s > .1 ? 'walk' : 'idle'); I.speed = s; const r = Z.roomAt(a.position.x, a.position.z); if (r) I.setRoom(r); a.visible = true; } else { const near = Math.hypot(p.x - a.position.x, p.z - a.position.z) < 6; if (!F.ines_salva && near) { const t = Math.atan2(p.x - a.position.x, p.z - a.position.z); a.rotation.y += Math.sin(t - a.rotation.y) * dt * 2; } a.visible = Z.vis?.has(I.room); } if (a.visible) I.pose(dt); }
    if (this.fires && Z.id === 'alva') { this.smk -= dt; if (this.smk <= 0) { this.smk = .22; const f = this.fires[Math.random() * this.fires.length | 0]; g.parts.emit({ x: f[0], y: f[1] + 2, z: f[2], vy: 3 + Math.random() * 2, vx: 1.2, l: 7, s: 1.6, gs: 1.1, r: .05, gr: .045, b: .045, a: .5, fi: 1 }); } }
    if (this.esc) { this.esc.t -= dt; g.ui.timer(Math.max(0, this.esc.t)); this.esc.r -= dt; if (this.esc.r <= 0) { this.esc.r = 2.5 + Math.random() * 3.5; g.pl.shake = Math.max(g.pl.shake, .55); AU.play('boom', { v: .7 }); } if (this.esc.t <= 0) { this.esc = null; g.ui.timer(null); g.pl.hurt(999, null, { force: 1 }); } }
    for (const k in this.cd || {}) if (this.cd[k] > 0) { this.cd[k] -= dt; if (this.cd[k] <= 0 && this.boss?.state !== 'dead') AU.play('sw', { v: .8 }); }
  }
  trig(id) {
    const g = this.g, F = g.S.flags, Z = g.zone; if (F[id] && !['t_barao', 'fim', 'fim_tunel', 't_fuga'].includes(id)) return; F[id] = 1; if (this.cap) return this.cap.trig(id);
    switch (id) {
      case 't_estrada': this.say('A ambulância dela. Portas abertas, motor frio.', 3.2); this.say('Isaura?', 1.6, QZ); break;
      case 't_patio': AU.play('crow', { k: 0, v: .6 }); this.say('O guarda ainda tem a pistola na mão. Não chegou a usá-la.', 3.6); this.obj('Entra na mansão.'); break;
      case 't_terreiro': this.say('O Gervásio devia andar por aqui. Dava-nos amêndoas às escondidas da mãe.', 3.8); break;
      case 't_atrio': g.after(.6, () => AU.play('knock', { v: .8, p: { x: Z.room.atrio.x1, y: 1, z: Z.room.atrio.cz } })); this.say('Alguém bate, do lado da despensa. Três vezes, com muita educação.', 3.8); break;
    }
  }
  wakeBy(id, k) { const g = this.g; for (const e of g.enemies) if (e.o.wake === id && e.state === 'fake') g.after((k ?? .5) + Math.random() * .5, () => e.state === 'fake' && e.wake()); }
  picked(id, k) { // apanhar itens dispara acontecimentos
    const g = this.g, F = g.S.flags; this.wakeBy(id); if (this.cap) return this.cap.picked(k);
    switch (k) {
      case 'pistola': g.after(.6, () => this.say('Fiz a tropa. As mãos ainda se lembram.', 3)); break;
      case 'chave_casa': F.chave_casa_ok = 1; g.spawnCond(); g.after(1.4, () => { AU.play('shriek', { quem: 'mastim', tom: .82, v: 1, r: .7, p: { x: -19, y: 1, z: 7 }, max: 90, occ: 1 }); this.say('Um cão. Um cão enorme, no pátio.', 3); }); this.obj('Volta ao pátio e abre a porta da mansão.'); break;
      case 'detector': g.after(.6, () => g.ui.toast('Detector de vibração', 'detector', 'Liga-o no botão do radar. Só vê o que se mexe.')); break;
      case 'chave_corvo': g.after(3.4, () => { AU.play('static', { v: .4 }); this.say('Muito bem, Joaquim. Treze anos, e eu nunca consegui abrir essa.', 4, DL); }); this.obj('Usa a Chave do Corvo: biblioteca, em baixo, e Quarto 2, no primeiro andar.'); break;
      case 'chave_lua': this.obj('A Chave da Lua abre o escritório, o arquivo e a porta da rua.'); break;
      case 'alicate': this.obj('Corta a corrente da despensa.'); break;
      case 'reagente_a': g.after(.6, () => this.say('Uma flor. Toda esta desgraça por causa de uma flor.', 3)); this.obj('Volta à mansão e desce à cave com a surdina-branca.'); break;
    }
  }
  read(id) { // documentos que mudam o rumo
    const g = this.g, F = g.S.flags; this.wakeBy(id, .9); if (this.cap) return this.cap.read(id); if (id === 'v01') return this.apagao(); const T = { guarda: 'Procura a chave da mansão na casa do caseiro.', caseiro2: 'A chave da mansão está no estábulo, na parede do fundo.', mordomo: 'Encontra a cantiga no quarto da Deolinda: Quarto 1, lá em cima.', cantiga: 'Põe as três rodas da lareira do salão na ordem da cantiga.', carta: 'Toca a cantiga na caixa de música.', vilhena: 'Abre o cofre do escritório com o ano da primeira pedra.' }; const done = { guarda: F.chave_casa_ok, caseiro2: F.chave_casa_ok, mordomo: F.rodas, cantiga: F.rodas, carta: F.lua, vilhena: F.cofre }; if (T[id] && !done[id]) this.obj(T[id]); const R = { projecto: ['Sou eu, o zero zero. E a Isaura é o isco.', 3.4], socorro: ['Claro que vim.', 2.4], caseiro3: ['Porta a porta. Anda à nossa procura.', 3], cantiga: ['Eu conheço isto. A mãe cantava-nos isto.', 3.4], lapide: ['Trouxe-lhe flores muitas vezes. A uma campa vazia.', 3.8], ambulancia: ['Eles vêm à sirene. Ela percebeu logo.', 3], caseiro: ['Gervásio…', 2] }[id]; if (R && !F['li_' + id]) { F['li_' + id] = 1; g.after(.5, () => this.say(...R)); }
  }
  processo() { const g = this.g; if (g.mode !== 'play' || g.S.flags.apagao) return; g.doUse({ t: 'doc', id: 'v01' }); }
  // o relatório do cofre: a Perpétua deita-o abaixo com o sol grave e o dia passa por ele
  apagao() {
    const g = this.g, F = g.S.flags; if (F.apagao) return; F.apagao = F.sabe_pai = 1; g.cine.play('apagao').then(() => {
      const e = g.enx, r = g.zone.room.atrio; if (e) { e.x = r.cx; e.z = r.z1 - 3; e.home = [e.x, e.z]; e.path = null; e.room = r; e.a.setRoom(r); e.set('wander'); e.hu = 60; e.sync(); } g.spawnCond(); this.obj('Traz a surdina-branca da estufa, do outro lado do jardim. A Chave da Lua abre a porta da rua.'); g.after(1.2, () => g.ui.toast('Já é noite lá fora', 'chave_armaria', 'A outra chave do cofre abre o armário das armas, no estábulo.')); g.saveGame('auto');
    });
  }
  soro() { this.cap?.soro?.(); }
  power() { const g = this.g; AU.play('power', { v: 1 }); g.flashK = .3; for (const r of g.zone.rooms) if (!r.elec.base) { r.elec.base = 1; r.elec.v = 0; } }
  genLoop() { const r = this.g.zone.room.gerador; this.g.loopAt('gerador', { x: r.cx, y: 1, z: r.z0 + 3 }, .9); }
  bossDead(b) { this.cap?.bossDead?.(b); }
  summon(ph) { const g = this.g, R = g.zone.room.arena; const al = g.enemies.filter(e => e.id.startsWith('sm_') && e.state !== 'dead').length; for (let i = al; i < Math.min(2, ph); i++) { const x = i % 2 ? R.x1 - 1.2 : R.x0 + 6.4, z = i % 2 ? R.z0 + 1.4 : R.z1 - 1.2; const e = new Enemy(g, { id: 'sm_' + (this.sumN = (this.sumN || 0) + 1), k: 'socorrista', x, z, st: 'idle', drop: Math.random() < .7 ? 'mun9' : 'cartuchos', dn: 6 }, R); e.alert(); g.enemies.push(e); } }
  unlock(id, open = 1) { const g = this.g, d = g.zone.door[id]; if (!d) return; g.S.doors[id] = { u: 1, o: open }; d.lock = null; if (open && d.target <= 0) { d.toggle(g.pl.pos.x, g.pl.pos.z, 1); g.doorSound(d); } }
  // etiqueta dinâmica (null = esconder)
  label(i) {
    const F = this.g.S.flags; if (this.cap) return this.cap.label(i); switch (i.id) {
      case 'processo': return F.cofre && !F.apagao ? i.label : null; case 'rodas': return F.rodas ? null : i.label; case 'caixa_musica': return F.lua ? null : i.label; case 'cofre': return F.cofre ? null : i.label; case 'armario_armas': return F.arm ? null : i.label;
      case 'porta_casa': return this.g.zone.id === 'noite' ? 'Entrar na mansão' : i.label; case 'portao': return this.g.zone.id === 'noite' ? i.label : null; default: return i.label; }
  }
  use(i) {
    const g = this.g, F = g.S.flags, ui = g.ui, say = (t, s) => this.say(t, s || 2.8); const pz = (fn, ...a) => { g.pause('puzzle'); fn.call(PZ, ui, ...a); }; const back = f => r => { g.resume(); if (r) f(r); }; if (i.id === 'corda') return this.tocaCaixa(); if (this.cap && !['gravar', 'arca'].includes(i.id)) return this.cap.use(i);
    switch (i.id) {
      // quinta
      case 'carro': say(g.zone.id === 'noite' ? 'Com o portão fechado, não vou a lado nenhum.' : 'Não saio daqui sem ela.'); break;
      case 'portao': AU.play('locked', { v: .8 }); say(LOCKMSG.cadeado, 3.4); break;
      case 'porta_casa': if (g.zone.id === 'noite') { g.goto('mansao', 'porta'); break; } if (F.porta || g.inv.key('chave_casa')) { if (!F.porta) { F.porta = 1; g.inv.dropKey('chave_casa'); AU.play('unlock', { v: .9 }); } g.goto('mansao', 'porta'); } else { AU.play('locked', { v: .8 }); say('Trancada. Ferro forjado e três voltas de chave.', 3); if (!F.pcasa) { F.pcasa = 1; this.obj('Encontra a chave da mansão. A casa do caseiro fica ao lado do pátio.'); } } break;
      case 'armario_armas': if (g.inv.key('chave_armaria')) { if (!g.inv.spot('espingarda')) { say('Não me cabe na mala. Preciso de espaço.'); break; } g.inv.dropKey('chave_armaria'); F.arm = 1; AU.play('unlock', { v: .9 }); g.after(.4, () => { AU.play('door_wood', { k: 2, v: .8 }); g.gain('espingarda'); g.S.mag.espingarda = 2; const l = g.inv.add('cartuchos', 6); if (l) g.dropAt('cartuchos', l); g.pl.weapon = 'espingarda'; g.pl.det = false; ui.ammo(); g.syncHud(); this.wakeBy('ev:armas', .8); }); } else { AU.play('locked', { v: .8 }); say('Trancado. A chave não está por aqui.'); } break;
      // mansão
      case 'sair': if (!F.lua) { AU.play('locked', { v: .9 }); say('Há uma lua gravada na fechadura. Foi ela que a trancou, lá de baixo.', 3.2); break; } if (!F.apagao) { say(F.cofre ? 'Ainda não li o que estava no cofre.' : 'Lá fora está o pátio cheio. E o que eu procuro está no escritório do pai.', 3.2); break; } AU.play('unlock', { v: .7 }); g.goto('noite', 'porta'); break;
      case 'gravar': AU.play('sw', { v: .6 }); g.pause('save'); ui.set('', 'save'); ui.slots('save', () => g.resume()); break; case 'arca': AU.play('case', { v: .7 }); g.pause('inv'); ui.sel = null; ui.inv('mala', true); break;
      case 'fogao': say('Cozinharam para a vila inteira. Ninguém chegou a comer.', 3.2); break; case 'tabuas': say('Pregada por dentro. Alguém se fechou ali e não saiu.', 3); break; case 'vista': say('O pátio está cheio. Conheço metade daquela gente.', 3); break;
      case 'rodas': pz(PZ.symbols, ['corvo', 'olho', 'lua'], back(() => { F.rodas = 1; const r = g.zone.room.salao; g.noise(r.cx, r.cz, 14, null); say('A pedra da lareira cedeu. Alguém também ouviu.', 3); g.after(.5, () => g.gain('chave_corvo')); })); break;
      case 'caixa_musica': pz(PZ.music, ['sol', 'mi', 'do', 're', 'solg'], back(() => { F.lua = 1; g.gain('chave_lua'); g.saveGame('auto'); g.after(1.2, () => { const r = g.zone.room.corredor; g.cine.play('osvaldo').then(() => { g.spawnCond(); this.stalker(0, [r.cx, r.z1 - 1.2]); this.obj('Foge do Snape Dog. A Chave da Lua abre o escritório e o arquivo.'); g.after(1.5, () => g.once('dica_cx', () => g.ui.toast('Caixa de música', 'caixa', 'Quando o Snape Dog estiver perto, dá corda à caixa.'))); }); }); })); break;
      case 'cofre': pz(PZ.code, 'Cofre do doutor', 'Quatro algarismos. O ano em que assentaram a primeira pedra desta casa.', '1887', back(() => { F.cofre = 1; g.gain('chave_cave'); g.after(.8, () => g.gain('chave_armaria')); this.obj('Lê o processo que estava no cofre.'); g.after(1.9, () => this.processo()); })); break;
      case 'processo': this.processo(); break;
      case 'fita_ines': AU.play('static', { v: .5 }); this.wakeBy('ev:fita', 13); this.say('Se estás a ouvir isto, és teimoso como a mãe.', 3.4, IN); this.say('A porta do canil abre com um som. Sol grave. Cento e noventa e seis hertz.', 4.6, IN); this.say('Mas ao contrário: a mesma onda, virada do avesso. Cento e oitenta graus.', 4.6, IN); this.say('Estou na cave. Não faças barulho. E não confies na d…', 3.6, IN); this.say('A fita está estragada, Joaquim. Que pena.', 3, DL); if (!F.fita) { F.fita = 1; if (!F.cofre) this.obj('A Isaura está na cave. A chave deve estar no cofre do escritório.'); } break;
    }
  }
  reson(i) { const g = this.g, b = this.boss; if (!b || b.state === 'dead' || this.cd?.[i.id] > 0) return; this.cd = this.cd || {}; this.cd[i.id] = 24; AU.play('charge', { v: .8 }); g.once('d_ress', () => this.say('Está a carregar. Que ele se aproxime…', 2.6)); g.after(1.5, () => { AU.play('pulse', { v: 1 }); g.pl.shake = Math.max(g.pl.shake, .6); g.ring(i.x, i.z); const d = Math.hypot(b.x - i.x, b.z - i.z); if (d < 6.5 && b.state !== 'dead') { b.stunned(8.5 - b.phase); g.once('d_pt', () => this.say('Deitou-se. Agora, o peito!', 2.2)); } else g.once('d_long', () => this.say('Longe demais. Tenho de o trazer para cá.', 3)); for (const e of g.enemies) if (e.id.startsWith('sm_') && Math.hypot(e.x - i.x, e.z - i.z) < 7) e.damage(60, 'torso', null); }); }
}
