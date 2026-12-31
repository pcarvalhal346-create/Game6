// Capítulos VII a IX: laboratórios, traição, a última memória do pai, a escolha, e os sítios onde cada final acaba.
import { AU } from './audio.js';
import { PZ } from './puzzles.js';
import { Actor } from '../models/monsters.js';
import { Enemy, Barao } from './enemies.js';

const QZ = 'QuimZé:', IN = 'Isaura:', DL = 'Dra. Perpétua:', HV = 'Altifalante:';
export const TIPS_CAVE = 'Os três altifalantes de bronze chamavam o Farrusco à ração.';
export const LOCK_CAVE = { gas: 'Trancada por fora. E o gás não pára.', leal: 'Fechadura de cartão. O cartão anda no bolso dela.' };
const GAS = { facil: 210, normal: 160, dificil: 120 }, FECHO = { facil: 300, normal: 240, dificil: 180 };

// quem acompanha o QuimZé pisa exactamente por onde ele passou
class Rasto {
  constructor(g, a) { this.g = g; this.a = a; this.L = []; }
  update(dt) {
    const g = this.g, Z = g.zone, p = g.pl.pos, A = this.a, a = A.root.position, L = this.L, u = L[L.length - 1]; if (!u || Math.hypot(u[0] - p.x, u[1] - p.z) > .45) L.push([p.x, p.z]); if (L.length > 160) L.shift();
    const d = Math.hypot(p.x - a.x, p.z - a.z); let s = 0; while (L.length > 1 && Math.hypot(L[0][0] - a.x, L[0][1] - a.z) < .3) L.shift();
    if (d > 1.9 && L.length) { const q = L[0], dx = q[0] - a.x, dz = q[1] - a.z, k = Math.hypot(dx, dz) || 1; s = Math.min(4.4, (d - 1.5) * 1.5 + .4); a.x += dx / k * Math.min(k, s * dt); a.z += dz / k * Math.min(k, s * dt); this.vira(Math.atan2(dx, dz), dt); } else this.vira(Math.atan2(p.x - a.x, p.z - a.z), dt);
    a.y = Z.groundY(a.x, a.z); A.speed = s; A.play(s > 1.7 ? 'run' : s > .1 ? 'walk' : 'idle'); const r = Z.roomAt(a.x, a.z); if (r) A.setRoom(r); A.root.visible = !!Z.vis?.has(A.room); if (A.root.visible) A.pose(dt);
  }
  vira(t, dt) { const r = this.a.root.rotation; r.y += Math.atan2(Math.sin(t - r.y), Math.cos(t - r.y)) * Math.min(1, dt * 7); }
}

class Cap {
  constructor(st) { this.st = st; this.g = st.g; }
  get F() { return this.g.S.flags; }
  diz(t, s, w, p) { this.g.ui.sub(t, s, w, p); }
  obj(t) { this.st.obj(t); }
  por(kind, x, z, ry) { const g = this.g, Z = g.zone, r = Z.roomAt(x, z) || Z.rooms[0], a = new Actor(kind, r, { day: Z.day }); a.root.position.set(x, Z.groundY(x, z), z); a.root.rotation.y = ry; Z.scene.add(a.root); return a; }
  tranca(k, l) { const d = this.g.zone.door[k]; if (!d) return; d.lock = l; delete this.g.S.doors[k]; d.open = d.target = 0; d.pose(); d.sync(); }
  livre(k) { const e = this.g.enemies.some(q => ['chase', 'attack', 'grab', 'hunt'].includes(q.state) && q.dist() < 4); if (e) this.diz('Com eles em cima, não.', 2); void k; return !e; }
  arrive() { } trig() { } picked() { } read() { } label(i) { return i.label; } use() { } porta() { return false; } update(dt) { this.st.comum(dt); }
}

export class Cave extends Cap {
  enter() {
    const g = this.g, F = this.F, st = this.st, Z = g.zone, c = Z.room.celas; if (!g.inv.key('caixa')) g.inv.S.keys.push('caixa');
    for (const r of Z.rooms) if (['gerador', 'lab', 'celas', 'arena', 'corredor'].includes(r.id)) r.elec.base = F.energia ? 1 : 0; if (F.energia) st.genLoop();
    if (!F.energia) this.tranca('c_lab', 'energia'); else Z.door.c_lab.lock = null; if (F.traida && !F.valvulas) this.gaseia();
    if (!F.barao) { const r = Z.room.arena; st.boss = new Barao(g, r, [r.x0 + 3.2, r.z1 - 3.0, .5]); g.enemies.push(st.boss); }
    if (!F.final) { st.ines = this.por('ines', c.inesPos[0], c.inesPos[1], 0); } else if (!F.a_porta) this.vem(g.pl.pos.x + .8, g.pl.pos.z + .6);
    if (F.energia && !F.traida) this.leal = this.por('leal', 4.3, 6.6, Math.PI); if (F.leal_fim && !F.pai_fim) this.ronda(); if (F.pai_fim) this.guarda();
  }
  vem(x, z) { const st = this.st; if (!st.ines) st.ines = this.por('ines', x, z, 0); this.ras = new Rasto(this.g, st.ines); }
  arrive() {
    const g = this.g, F = this.F; if (!F.cavev) { F.cavev = 1; g.after(.8, () => { this.diz('Isto já não é uma adega. É um hospital.', 2.8); this.diz('Finalmente. Liga o gerador, Joaquim. Do resto trato eu.', 3.8, DL); }); this.obj('Dá corrente à cave: encontra um fusível e liga o gerador.'); return; }
    if (F.barao && !F.leal_fim) this.fimLeal(null); if (F.traida && !F.valvulas) this.diz('Os colectores. É por aí que o gás entra.', 3);
  }
  // --- a doutora
  sangue() { const g = this.g, F = this.F; F.sangue = 1; g.cine.play('sangue').then(() => { if (!g.inv.key('reagente_a') && !g.inv.key('soro')) g.inv.S.keys.push('reagente_a'); g.gain('reagente_b'); this.obj('Junta a surdina-branca e o sangue: abre a mala, separador Chaves, e combina-os.'); g.saveGame('auto'); }); }
  soro() { const F = this.F; if (F.soro) return; F.soro = 1; this.obj('Entrega o soro à Dra. Perpétua, no laboratório.'); }
  traicao() {
    const g = this.g, F = this.F, st = this.st; F.traida = 1; g.inv.dropKey('soro'); g.cine.play('traicao').then(() => {
      this.leal?.dispose(); this.leal = null; this.gaseia(); st.wakeBy('ev:gas', 9); this.obj('Sai do laboratório: o gás vem dos colectores da parede. As pressões certas estão numa folha, em cima do armário.'); this.diz('Os colectores. Se eu lhes virar a pressão, o gás volta para trás.', 3.6); g.saveGame('auto');
    });
  }
  gaseia() { this.tranca('c_lab', 'gas'); this.tranca('c_al', 'gas'); this.gas = { t: GAS[this.g.S.diff] || GAS.normal, f: 0, s: 6 }; }
  gasear(dt) {
    const g = this.g, G = this.gas, r = g.zone.room.lab; G.t -= dt; g.ui.timer(Math.max(0, G.t)); G.f -= dt; if (G.f <= 0) { G.f = .16; const x = r.x0 + .5 + Math.random() * (r.x1 - r.x0 - 1), z = r.z0 + .5 + Math.random() * (r.z1 - r.z0 - 1); g.parts.emit({ x, y: .15 + Math.random() * 1.4, z, vy: .12, vx: (Math.random() - .5) * .3, vz: (Math.random() - .5) * .3, l: 5, s: .7, gs: .35, r: .07, gr: .12, b: .05, a: .20, fi: 1 }); }
    G.s -= dt; if (G.s <= 0) { G.s = G.t < 40 ? 4 : 9; AU.play('gasp', { v: .5, r: .8 }); g.fx.hurt = Math.max(g.fx.hurt, G.t < 40 ? .6 : .3); if (G.t < 40) AU.play('heart', { v: .7 }); } if (G.t < 60) g.once('gas60', () => this.diz('Fecha os olhos, Joaquim. É mais fácil.', 2.8, DL)); if (G.t <= 0) { this.gas = null; g.ui.timer(null); g.pl.hurt(999, null, { force: 1 }); }
  }
  // --- o canil
  trig(id) {
    const g = this.g, F = this.F, Z = g.zone, st = this.st, b = st.boss; switch (id) {
      case 't_cave': if (!F.energia) { this.diz('Lixívia, água parada e cão molhado.', 2.8); this.diz('Está tudo sem corrente. O gerador fica à direita.', 3.2); } break;
      case 't_barao': if (F.final && !F.a_porta) { if (!F.emb) { F.emb = 1; st.summon(2); g.after(.6, () => this.diz(F.final === 'a' ? 'Atrás de mim!' : 'Fica atrás de mim, Isaura!', 2, QZ)); } break; } if (b?.state !== 'sleep') break; { const d = Z.door.c_are; if (d.target > 0) d.toggle(0, 0, 0); d.lock = 'arena'; g.S.doors.c_are = { u: 0, o: 0 }; AU.play('lab', { v: 1 }); g.saveGame('auto'); g.cine.play('barao', { e: b }).then(() => { b.begin(); g.ui.boss(1); this.obj('Atrai o Farrusco para junto de um altifalante de bronze e liga-o. Dispara ao peito aberto.'); }); } break;
      case 't_fuga': if (F.final !== 'b') { F[id] = 0; break; } this.diz('Está quase. Vês o dia?', 2.4, QZ); this.diz('Vejo. Dói-me tanto.', 2.4, IN); break;
      case 'fim_tunel': if (F.final !== 'b') { F[id] = 0; break; } g.goto('alva'); break;
    }
  }
  bossDead(b) { const g = this.g, F = this.F; g.ui.boss(null); F.barao = 1; g.stats.kills++; AU.music(null); for (const e of g.enemies) if (e !== b && e.state !== 'dead' && e.id.startsWith('sm_')) e.damage(999, 'torso', null); g.pl.invul = 9; g.after(2.6, () => this.fimLeal(b)); }
  fimLeal(b) {
    const g = this.g, F = this.F, st = this.st; if (F.leal_fim || g.cine.run) return; g.cine.play('leal_fim', { e: b }).then(() => {
      F.leal_fim = 1; st.corT = 0; g.S.doors.c_are = { u: 1, o: 1 }; const d = g.zone.door.c_are; d.lock = null; d.open = d.target = 1; d.pose(); d.sync(); for (const k of ['soro', 'cartao']) if (!g.inv.key(k)) g.gain(k); this.ronda(); this.obj('O cartão da Perpétua abre as celas. O Snape Dog está no corredor: aproxima-te e dá corda à caixa de música.'); this.diz('A mão já não me dói. É isso que me assusta.', 3); g.saveGame('auto');
    });
  }
  ronda() { const g = this.g, r = g.zone.room.corredor, e = new Enemy(g, { id: 'osvaldo', k: 'mutante', x: r.cx, z: r.z0 + 1.8, st: 'wander', ry: 0 }, r); e.hu = 9; g.enemies.push(e); g.enx = e; this.st.corT = 0; this.st.esc = { t: FECHO[g.S.diff] || FECHO.normal, r: 9 }; }
  // --- a cantiga, pela última vez
  caixa() {
    const g = this.g, F = this.F, st = this.st; if (!F.leal_fim || F.pai_fim) return false; F.pai_fim = 1; st.esc = null; g.ui.timer(null); g.cine.play('pai').then(() => {
      const e = g.enx; if (e) { e.dispose(); g.enemies.splice(g.enemies.indexOf(e), 1); g.enx = null; } for (const q of g.enemies) if (['cv_s1', 'cv_z1'].includes(q.id) && q.state !== 'dead') { q.dispose(); g.S.dead[q.id] = [q.x, q.z, q.ry]; g.enemies.splice(g.enemies.indexOf(q), 1); } this.guarda(); this.obj('Vai buscar a Isaura: cela 3.'); g.saveGame('auto');
    }); return true;
  }
  guarda() { const g = this.g, Z = g.zone, d = Z.door.c_esc; this.tranca('c_esc', 'arena'); this.pai = this.por('mutante', d.x, d.z + 1.15, Math.PI); this.pai.alert = 1; this.bat = 3; Z.addCol({ x: d.x, z: d.z + 1.1, hx: .5, hz: .4, ry: 0, y0: 0, y1: 2 }); Z.navDirty = true; }
  // --- a cela e a escolha
  cela() { const g = this.g; g.saveGame('auto'); g.cine.play('cela').then(() => this.escolha()); }
  escolha() {
    const g = this.g, ui = g.ui; g.pause('escolha'); const m = document.createElement('div'); m.className = 'escolha'; m.innerHTML = '<h2>Uma dose.</h2>'; const L = document.createElement('div'); L.className = 'dois'; m.append(L);
    for (const [k, t, s] of [['a', 'O soro para a Isaura', 'Ela vive. Alguém tem de fechar a porta por dentro.'], ['b', 'O soro para mim', 'Alguém tem de sair daqui a saber o que aconteceu.']]) L.append(ui.B(`<b>${t}</b><small>${s}</small>`, () => { AU.play('heart', { v: .9 }); g.resume(); this.decide(k); })); ui.set(m, 'escolha');
  }
  decide(k) {
    const g = this.g, F = this.F, st = this.st; F.final = k; F.ines_salva = k === 'a' ? 1 : 0; g.inv.dropKey('soro'); g.cine.play(k === 'a' ? 'soro_ines' : 'soro_quim').then(() => { this.vem(); this.obj('Leva a Isaura até ao túnel, atrás do canil.'); F.t_barao = 0; g.saveGame('auto'); });
  }
  chama() { const g = this.g, F = this.F; if (F.fim_a) return; F.fim_a = 1; g.cine.play('fim_a', { hold: 1 }).then(() => { g.S.hp = g.pl.hp; g.load('memorial').catch(e => g.fail(e)); }); }
  porta(d) {
    const g = this.g, F = this.F, st = this.st, no = (...a) => { AU.play('locked', { v: .8 }); this.diz(...a); return true; }; switch (d.id) {
      case 'c_lab': if (F.energia && !F.sangue) g.once('batelab', () => this.diz('Está aberta. Entra.', 1.8, DL)); return false;
      case 'c_esc': if (F.traida && !F.leal_fim) return no('Fechada. Ela trancou tudo de cima a baixo.', 2.6); if (F.pai_fim) return no('Eles não passam por ele. E eu também não.', 3); if (F.leal_fim) return no('Quando esta porta abrir, desce a vila inteira.', 3); return false;
      case 'c_cel': if (F.final || !d.lock) return false; if (!F.energia) return no('Porta eléctrica. Não há corrente na cave.', 2.8); if (!F.leal_fim) { AU.play('locked', { v: .8 }); let n = 1; g.once('voz_cela', () => { n = 0; this.diz('Isaura! Estás aí?', 1.8, QZ); this.diz('Vai-te embora, Quim. Ela está a ouvir tudo.', 3, IN); }); if (n) this.diz(LOCK_CAVE.leal, 2.8); return true; } if (!F.pai_fim) return no('Com ele às costas não consigo. A caixa. Tenho de lhe dar corda.', 3.4);
        g.inv.dropKey('cartao'); AU.play('beep', { v: .8 }); st.unlock('c_cel'); return true;
      case 'c_tun': if (F.a_porta) return no('Fica fechada. É para isso que cá estou.', 2.8); if (!F.barao) return false; if (!F.final) return no('Não saio daqui sem ela.', 2.4); if (F.final === 'b') { if (d.lock) { st.unlock('c_tun'); this.obj('Sai pelo túnel com a Isaura.'); return true; } return false; }
        if (!this.livre()) return true; F.a_porta = 1; g.cine.play('porta_fim').then(() => { st.ines?.dispose(); st.ines = null; this.ras = null; this.tranca('c_tun', 'barao'); this.obj('Volta à consola, ao pé da porta do canil, e chama-os a todos pelos altifalantes.'); g.saveGame('auto'); }); return true;
    } return false;
  }
  label(i) {
    const F = this.F, st = this.st; switch (i.id) {
      case 'circuito': return F.energia ? null : F.fus ? 'Quadro do gerador' : 'Quadro do gerador, sem fusível'; case 'valvulas': return F.valvulas ? null : i.label; case 'consola_som': return F.a_porta ? 'Chamar todos pelos altifalantes' : F.som ? null : i.label; case 'ines': return F.final || !F.pai_fim ? null : 'Abrir a cela 3';
      case 'ress0': case 'ress1': case 'ress2': return !st.boss || ['dead', 'sleep'].includes(st.boss.state) || st.cd?.[i.id] > 0 ? null : i.label; default: return i.label; }
  }
  picked(k) { if (k === 'fusivel') this.obj('Põe o fusível no quadro do gerador.'); }
  read(id) { const F = this.F, R = { formula: ['A primeira dose é para ela. Nunca foi para a Isaura.', 3.8], valv: ['Vermelho, azul, amarelo. Quatro, seis, quatro.', 3], protocolo: ['Têm um protocolo para isto. Escreveram um protocolo.', 3.2], preso: ['Mais um que confiou nela.', 2.6] }[id]; if (R && !F['li_' + id]) { F['li_' + id] = 1; this.g.after(.5, () => this.diz(...R)); } }
  use(i) {
    const g = this.g, F = this.F, st = this.st, ui = g.ui; const pz = (fn, ...a) => { g.pause('puzzle'); fn.call(PZ, ui, ...a); }, back = f => r => { g.resume(); if (r) f(r); }; switch (i.id) {
      case 'circuito': if (!F.fus) { if (g.inv.key('fusivel')) { g.inv.dropKey('fusivel'); F.fus = 1; AU.play('mag_in', { v: .8 }); } else { AU.play('sw', { v: .6 }); this.diz('Falta um fusível. O armazém fica do outro lado do corredor.', 3.4); break; } }
        pz(PZ.circuit, back(() => { F.energia = 1; st.power(); st.genLoop(); g.pl.shake = .3; const r = g.zone.room.gerador; g.noise(r.cx, r.cz, 40, null, 1); st.unlock('c_lab', 0); g.spawnCond(); this.leal = this.por('leal', 4.3, 6.6, Math.PI); this.obj('Leva a surdina-branca à Dra. Perpétua, no laboratório.'); g.after(1.1, () => g.cine.play('camaras').then(() => this.diz('Pegou. E toda a cave ouviu.', 3))); })); break;
      case 'valvulas': if (!F.traida) { AU.play('ui2', { v: .5 }); this.diz('Pressão a zero. Alguém os esvaziou de propósito.', 3); break; } pz(PZ.valves, back(() => {
        F.valvulas = 1; this.gas = null; ui.timer(null); AU.play('valve', { v: 1 }); AU.play('charge', { v: .5, r: .6 }); g.noise(i.x, i.z, 14, null); st.unlock('c_lab'); st.unlock('c_al', 0); this.diz('Teimoso como o teu pai.', 2.2, DL); this.diz('Se queres o cartão das celas, vem buscá-lo. Estou do outro lado do canil.', 4, DL); this.diz('A mesma pressão que abriu esta porta abre a do canil. Falta o tom.', 3.6); this.obj('Vai atrás da Perpétua: afina a consola ao lado da porta do canil.'); g.saveGame('auto'); }), g.S); break;
      case 'consola_som': if (F.a_porta) { if (this.livre()) this.chama(); break; } if (!F.energia) { this.diz('O ecrã está morto. Não há corrente.'); break; } if (!F.valvulas) { this.diz('«Pressão insuficiente.» Os colectores ficam no laboratório.', 3.4); break; } pz(PZ.tone, back(() => { F.som = 1; st.unlock('c_are'); this.diz('A última nota da cantiga. Do avesso.', 2.8); this.obj('Atravessa o canil. A Perpétua está do outro lado.'); })); break;
      case 'ines': if (this.livre()) this.cela(); break; case 'ress0': case 'ress1': case 'ress2': st.reson(i); break;
    }
  }
  update(dt) {
    const g = this.g, F = this.F, st = this.st, sala = g.room?.id, p = g.pl.pos; st.comum(dt); if (g.mode !== 'play') return;
    if (sala === 'lab' && F.energia && !g.cine.run) { if (!F.sangue) return this.sangue(); if (F.soro && !F.traida && g.inv.key('soro')) return this.traicao(); }
    if (this.gas) this.gasear(dt); this.ras?.update(dt);
    if (this.leal) { const a = this.leal, q = a.root.position; a.root.visible = !!g.zone.vis?.has(a.room); if (a.root.visible) { const t = Math.atan2(p.x - q.x, p.z - q.z), d = Math.sin(t - a.root.rotation.y); a.root.rotation.y += d * dt * 1.6; a.look = [0, .1]; a.pose(dt); } if (F.sangue && !F.soro && Math.hypot(p.x - q.x, p.z - q.z) < 1.5) g.once('l_pressa', () => this.diz('As mãos não te tremem. Bom sinal. Por enquanto.', 3, DL)); }
    if (this.pai) { const a = this.pai; this.bat -= dt; if (this.bat <= 0) { this.bat = 2.6 + Math.random() * 3; const o = { p: { x: a.root.position.x, y: 1.2, z: a.root.position.z } }; AU.play('metalhit', { v: .8, ...o }); if (Math.random() < .4) AU.play('growl', { quem: 'mutante', k: 3, v: .7, ...o }); else AU.play('moan', { k: 6, v: .5, occ: 1, ...o }); } a.root.visible = !!g.zone.vis?.has(a.room); if (a.root.visible) a.pose(dt); }
    if (F.leal_fim && F.final !== 'b') { this.sin = (this.sin ?? 12) - dt; if (this.sin <= 0) { this.sin = 22 + Math.random() * 14; AU.play('sing', { k: 2, v: .22, r: .75 }); g.fx.hurt = Math.max(g.fx.hurt, .35); g.once('sint', () => this.diz('Dói-me a luz.', 1.8)); } }
  }
}

// --- alvorada: só quem escolheu sobreviver
export class Alva extends Cap {
  enter() { const g = this.g, F = this.F, st = this.st; st.burning(); if (!F.vira) { const p = g.pl.pos; st.ines = this.por('ines', p.x + .9, p.z - .8, 0); this.ras = new Rasto(g, st.ines); } else if (!F.vira_fim) { const p = g.pl.pos; this.dela(p.x + 5, p.z + 3, 0); } }
  arrive() { const g = this.g, F = this.F; if (F.alv) return; F.alv = 1; this.obj('Leva a Isaura até ao teu carro.'); g.after(1.6, () => { this.diz('O gás apanhou o gerador. A casa está a arder.', 3); this.diz('Deixa arder.', 1.8, IN); }); }
  dela(x, z, ry) { const g = this.g, r = g.zone.roomAt(x, z); const e = this.e = new Enemy(g, { id: 'ines_v', k: 'zines', x, z, st: 'idle', ry }, r); g.enemies.push(e); e.alert(); AU.music('boss'); g.ui.boss(e.hp / e.maxhp); this.fala = 5; this.obj('Ela pediu-te que não olhasses. Acaba com isto.'); }
  update(dt) {
    const g = this.g, F = this.F, st = this.st, p = g.pl.pos; st.comum(dt); if (g.mode !== 'play' || g.cine.run) return; this.ras?.update(dt);
    if (this.ras) { const n = g.room?.id; if (n === 'terreiro') g.once('al1', () => { this.diz('Lembras-te do Gervásio a dar-nos amêndoas?', 2.8, IN); this.diz('Às escondidas da mãe.', 2, QZ); }); if (n === 'patio' && p.z > 5) this.vira(); return; }
    const e = this.e; if (e) { if (e.state === 'dead') { if (this.fim) return; this.fim = 1; g.ui.boss(null); AU.music(null); g.pl.invul = 9; g.after(2.4, () => { F.vira_fim = 1; g.cine.play('vira_fim', { e, hold: 1 }).then(() => { g.S.hp = g.pl.hp; g.load('lar').catch(x => g.fail(x)); }); }); } else { g.ui.boss(Math.max(0, e.hp / e.maxhp)); this.fala -= dt; if (this.fala <= 0) { this.fala = 7 + Math.random() * 6; this.diz(['Quim?', 'Quim? Estás aí?', 'Não me respondas.'][Math.random() * 3 | 0], 1.8, 'Isaura?:', e.pos()); } } }
  }
  vira() { const g = this.g, F = this.F, st = this.st; F.vira = 1; const a = st.ines.root.position; g.cine.play('vira').then(() => { const x = a.x, z = a.z; st.ines.dispose(); st.ines = null; this.ras = null; if (!F.vira_mun) { F.vira_mun = 1; const p = g.pl.pos; g.drop('mun9', p.x + 1.4, p.z + 1, 15); if (g.inv.has('espingarda')) g.drop('cartuchos', p.x - 1.4, p.z + 1, 6); } this.dela(x, z, 0); g.saveGame('auto'); }); }
  trig(id) { if (id === 'fim') { this.F.fim = 0; if (this.F.vira) this.diz('Não a deixo assim.', 2); } }
  label(i) { return ['porta_casa', 'portao'].includes(i.id) ? null : i.label; }
  use(i) { if (i.id === 'carro') this.diz(this.F.vira ? 'Não a deixo assim.' : 'As chaves. Onde é que eu pus as chaves.', 2.6); }
}

// --- onde cada final acaba: só se vê
class Epilogo extends Cap {
  constructor(st, cena) { super(st); this.cena = cena; }
  enter() { this.g.fx.fade = 1; if (this.g.zone.id === 'memorial') { this.capa = this.g.zone.capacete; if (this.capa) this.capa.visible = false; } }
  arrive() { const g = this.g; g.ui.show(false); g.ui.q.place.classList.remove('on'); g.cine.play(this.cena, { hold: 1, fast: 1 }).then(() => { AU.apaga(1); g.ending(); }); }
  update() { this.g.fx.fade = 1; }
}
export class Memorial extends Epilogo { constructor(st) { super(st, 'memorial'); } }
export class Lar extends Epilogo { constructor(st) { super(st, 'lar'); } }
void HV;
