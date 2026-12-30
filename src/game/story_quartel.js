// Capítulo I, «O Último Turno»: a chamada da Isaura, o Tibúrcio e a saída pela parada.
import { AU } from './audio.js';
import { Geo, meshGroup } from '../gfx/geo.js';
import { Q } from '../models/quartel.js';

const IR = 'Isaura (rádio):'; const SIR = { x: 8.2, y: 5.8, z: -10.6 };
export const TIPS_QUARTEL = 'Domingo, 15 de Novembro de 1998. Meia-noite e vinte.';
export const LOCK_QUARTEL = { q_casaco: 'A chover assim, só de casaco. E preciso das chaves.', q_parada: 'Dá para a parada. Primeiro quero saber para onde a mandaram: o registo está na central.' };

export class Quartel {
  constructor(st) { this.st = st; this.g = st.g; this.sirT = 0; }
  get F() { return this.g.S.flags; }
  diz(t, s, w) { this.st.say(t, s, w); }
  enter() {
    const g = this.g, F = this.F, Z = g.zone, r = Z.room.garagem, s = new Geo(3); Q.capacete(s, 0, 0, 0, 0); this.capa = meshGroup(s, (n, o) => r.mat(n, o)); this.capa.position.set(-6.28, 1.95, -.6); this.capa.rotation.y = Math.PI / 2; r.group.add(this.capa); if (F.q_chico) this.caiu();
    if (F.q_casaco) this.st.unlock('q_casa1', 0); if (F.q_reg) this.st.unlock('q_par', 0); if (F.q_sirene) this.liga(); g.loopAt('lab', { x: -12.9, y: 1.2, z: 16 }, .10);
  }
  caiu() { this.capa.position.set(-5.3, .03, -.6); this.capa.rotation.set(0, .7, .10); }
  liga() { const g = this.g; g.loops = (g.loops || []).filter(l => l.n !== 'sirene'); g.loopAt('sirene', SIR, .9); this.on = 1; this.sirT = 0; }
  arrive() {
    const g = this.g, F = this.F; if (F.q_ini) return; F.q_ini = 1; g.cine.play('q_chamada').then(() => { this.st.obj('Veste o casaco e pega nas chaves, ao lado da porta.'); g.after(1.5, () => g.ui.toast(g.inp.touch ? 'Esquerda: andar. Direita: olhar.' : 'WASD andar, rato olhar, E interagir', null, g.inp.touch ? 'Empurra o manípulo até ao fim para correr.' : 'Shift corre, C agacha.')); g.saveGame('auto'); });
  }
  update(dt) {
    if (this.on && (this.sirT -= dt) <= 0) { this.sirT = 3.2; const g = this.g; for (const e of g.enemies) if (e.k.blind && !e.gone && /^q_p/.test(e.id) && !['dead', 'fake'].includes(e.state) && (e.dist() > 2.2 || g.pl.crouch)) { e.k.hear = 1.3; e.hear(SIR.x - 1 + Math.random() * 1.6, SIR.z - 1.4 - Math.random() * 1.4, 60, 1); } }
  }
  trig(id) {
    const g = this.g, F = this.F; switch (id) {
      case 't_ruaq': this.diz('Portas abertas. Televisões ligadas. E ninguém à janela.', 3.4); break;
      case 't_garagem': g.pl.crouch = false; g.cine.play('q_chico').then(() => { F.q_chico = 1; this.caiu(); g.spawnCond(); this.st.obj('Passa pelo Tibúrcio sem barulho e vê o registo na central, ao fundo da garagem.'); g.after(.6, () => g.ui.toast('Eles só ouvem', 'frasco', g.inp.touch ? 'Agacha-te: quase não fazes barulho. Atira um frasco para os mandar para outro lado.' : 'C agacha: quase não fazes barulho. Atira um frasco para os mandar para outro lado.')); g.saveGame('auto'); }); break;
      case 't_parada': this.diz('Estão todos à volta do portão. E é por ali que eu saio.', 3.2); if (!F.q_sirene) this.st.obj('Afasta-os do portão da parada. O botão da sirene está na central.'); break;
    }
  }
  read(id) {
    const F = this.F, st = this.st; if (id === 'q_registo' && !F.q_reg) { F.q_reg = 1; st.unlock('q_par', 0); st.obj('A Isaura foi para a Quinta da Surdina. Sai pela parada, nas traseiras, e atravessa a vila.'); }
    const R = { q_registo: ['A quinta. Foi para a quinta, no meu lugar.', 3], q_escala: ['Era o meu nome que lá estava.', 2.6], q_aviso: ['O Bonifácio foi lá perguntar-lhes. E o jipe ficou aqui.', 3.2] }[id]; if (R && !F['li_' + id]) { F['li_' + id] = 1; this.g.after(.5, () => this.diz(...R)); }
  }
  picked(k) { const g = this.g; if (k === 'pistola') g.after(.6, () => { this.diz('Desculpa, Bonifácio. Fiz a tropa. As mãos ainda se lembram.', 3.4); g.ui.toast('O silêncio é mais importante do que as balas', 'pistola', 'Cada tiro chama os que ainda não te ouviram.'); }); }
  label(i) {
    const F = this.F; switch (i.id) { case 'q_casaco': return F.q_casaco ? null : i.label; case 'q_sirene': return F.q_sirene ? null : i.label; case 'q_radio': case 'q_central': return i.label; default: return i.label; }
  }
  use(i) {
    const g = this.g, F = this.F, st = this.st; switch (i.id) {
      case 'q_radio': AU.play('static', { v: .5 }); this.diz('Central, responde. Tibúrcio? Zulmira? Alguém.', 2.6); this.diz('Só chuva.', 1.8); break;
      case 'q_foto': this.diz('O pai, no Verão de 84. Foi o último.', 3.2); break;
      case 'q_tv': AU.play('static', { v: .3 }); this.diz('Mira técnica. Àquela hora ainda devia estar a dar o filme.', 3); break;
      case 'q_casaco': F.q_casaco = 1; AU.play('case', { v: .7 }); AU.play('pickup', { v: .8, d: .3 }); g.ui.toast('Casaco, chaves e lanterna', null, g.inp.touch ? 'A lanterna liga-se no botão do foco.' : 'A lanterna liga-se com F.'); st.unlock('q_casa1', 0); st.obj('Atravessa a rua e vai ao quartel. Ninguém responde na central.'); break;
      case 'q_jipe': this.diz('O jipe do cabo Bonifácio. Portas abertas, luzes ligadas.', 3); break;
      case 'q_estrada': this.diz('Dois homens da Orfeu puseram isto aqui ao fim da tarde. Nem sequer são polícia.', 3.6); break;
      case 'q_cacifo': this.diz('O cacifo dela. Um elástico, um livro de bolso e uma fotografia minha a cair do escadote.', 4); break;
      case 'q_central': AU.play('static', { v: .5 }); this.diz('Ambulância 61, daqui quartel. Isaura, responde.', 2.8); this.diz('Nada.', 1.4); break;
      case 'q_sirene': if (!F.q_reg) { this.diz('Primeiro o registo. Depois logo acordo a vila.', 2.6); break; } F.q_sirene = 1; AU.play('sw', { v: .9 }); this.liga(); g.pl.shake = .2; st.obj('A sirene leva-os para o canto da parada. Sai pelo portão, agachado.'); this.diz('Vão, vão. É para ali que há barulho.', 2.8); g.saveGame('auto'); break;
      case 'sair_q': { const perto = g.enemies.some(e => ['chase', 'attack', 'grab', 'hunt'].includes(e.state) && e.dist() < 3); if (perto) { this.diz('Com eles em cima, não.', 2); break; } AU.play('door_metal', { v: .8 }); g.goto('vila'); break; }
    }
  }
}
void IR;
