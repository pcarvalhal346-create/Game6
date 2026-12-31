// Capítulo V: a casa do pai. A voz que não é da Isaura, o compartimento atrás dos livros, a caixa de música e o Snape Dog à porta.
import { AU } from './audio.js';
import { PZ } from './puzzles.js';

const VC = 'Vilhena (cassete):';
export const TIPS_CASA = 'Se ouvires a minha voz a chamar por ti, certifica-te de que sou mesmo eu.';
export const LOCK_CASA = { chave_pai: 'Trancada. Era o escritório do pai. Nem nós podíamos entrar.', estante: 'Uma estante com livros a mais.' };

export class Casa {
  constructor(st) { this.st = st; this.g = st.g; }
  get F() { return this.g.S.flags; }
  diz(t, s, w, p) { this.g.ui.sub(t, s, w, p); }
  enter() { const F = this.F, Z = this.g.zone; if (F.c_abre) this.abre(1); if (F.c_ronda) { const d = Z.door.c_porta; this.g.S.doors.c_porta = { u: 1, o: 1 }; if (d.target <= 0) { d.toggle(0, 7, 1); d.open = 1; d.pose(); } } }
  arrive() {
    const g = this.g, F = this.F; if (F.c_ini) return; F.c_ini = 1; g.cine.play('c_chegada').then(() => { this.st.obj('Encontra quem está a chamar. A voz vem do quarto dos miúdos.'); g.saveGame('auto'); });
  }
  abre(ja) { const g = this.g, d = g.zone.door.c_sec; d.lock = null; g.S.doors.c_sec = { u: 1, o: 1 }; g.zone.addCol({ x: d.x - 1.08, z: d.z + .34, hx: .56, hz: .16, ry: 0, y0: 0, y1: 2.3 }); if (ja) { d.target = d.open = 1; d.pose(); d.sync(); } else { d.toggle(d.x, d.z + 1, 1); AU.play('scrape', { v: 1, r: .7 }); AU.play('slide', { v: .8, d: .2 }); } g.zone.navDirty = true; }
  update() {
    const g = this.g, F = this.F; if (g.inv.key('caixa') && !F.c_ronda && g.room?.id === 'hall' && g.pl.pos.z < 2 && !g.cine.run) { F.c_ronda = 1; for (const e of g.enemies) if (['chase', 'attack', 'grab', 'hunt'].includes(e.state)) e.set('search', 4); g.cine.play('c_ronda').then(() => { const d = g.zone.door.c_porta; g.S.doors.c_porta = { u: 1, o: 1 }; if (d.target <= 0) d.toggle(0, 7, 1); this.st.obj('Segue pela estrada da quinta. O portão fica do lado direito do pátio.'); g.ui.toast('Caixa de música', 'caixa', 'Quando o Snape Dog estiver perto, dá corda à caixa. Demora a recuperar.'); g.saveGame('auto'); }); }
  }
  trig(id) {
    const g = this.g, F = this.F; switch (id) {
      case 't_patioc': this.diz('Doze anos sem cá vir. A mãe fechou a porta e nunca mais disse o nome dele.', 4); break;
      case 't_hallc': this.diz('Velas. Alguém acende velas numa casa fechada.', 3); break;
      case 't_voz': { const e = g.enemies.find(q => q.id === 'c_cham'); if (!e || e.state === 'dead' || F.c_grito) break; F.c_grito = 1; g.cine.play('c_voz').then(() => { g.spawnCond(); e.o.vozes = null; e.gr = 15; e.lost = 0; e.k = { ...e.k, blind: 0, see: 8 }; e.set('chase'); const d = g.zone.door.c_porta; g.after(3.4, () => { if (d.target <= 0) { d.toggle(0, 7, 1); AU.play('door_wood', { k: 2, v: 1, p: { x: 0, y: 1, z: 5.8 } }); } for (const q of g.enemies) if (/^c_z/.test(q.id) && !['dead', 'chase', 'attack', 'grab'].includes(q.state)) { q.goal = [g.pl.pos.x, g.pl.pos.z]; q.set('investigate'); } }); this.st.obj('Não era ela. O pai escondia tudo no escritório: descobre onde a mãe guardou a chave.'); g.once('dica_cham', () => g.after(1.2, () => g.ui.toast('Chamadora', null, 'Repete vozes que ouviu. Cala-a antes que grite: cada grito traz os outros.'))); }); break; }
    }
  }
  read(id) {
    const F = this.F, st = this.st; if (id === 'c_mae' && !F.c_lata) st.obj('A chave do escritório está na lata do pão, na cozinha.'); if (id === 'c_mae' && F.c_lata && !F.c_abre) st.obj('O segredo da estante: a data em que voltaste a ouvir. Está na ombreira do quarto dos miúdos.');
    const R = { c_recorte: ['Ele odiava conduzir de noite. Dizíamos-lhe isso, e ninguém ouviu.', 3.6], c_mae: ['O dia em que voltei a ouvir.', 2.6], c_ficha: ['Sujeito zero. Sou eu.', 2.6] }[id]; if (R && !F['li_' + id]) { F['li_' + id] = 1; this.g.after(.5, () => this.diz(...R)); }
    if (id === 'c_fita' && !F.li_c_fita) { F.li_c_fita = 1; const p = { x: -5.3, y: .9, z: -9.9 }; AU.play('sw', { v: .7 }); this.diz('Joaquim, se algum dia ouvires isto, quero que saibas que tudo começou porque eu queria ajudar-te.', 6, VC, p); this.diz('Mas há descobertas que um homem não tem o direito de perseguir.', 4, VC, p); this.diz('Espero que um dia me consigas perdoar.', 3, VC, p); this.diz('Então foi por mim. Tudo isto foi por mim.', 3.4); }
  }
  picked(k) { if (k === 'caixa') { this.nota(0); this.st.obj('Sai da casa e segue para a quinta.'); this.g.after(2.6, () => this.diz('Ainda toca.', 1.8)); } if (k === 'chave_pai') this.st.obj('Abre o escritório do pai, ao fundo do corredor.'); }
  nota(t0) { [392, 329.6, 261.6, 293.7, 196].forEach((f, i) => AU.play('mbox', { v: .7, r: f / 880 * 2, d: t0 + i * .46, jit: 0 })); }
  label(i) { const F = this.F; switch (i.id) { case 'lata': return F.c_lata ? null : i.label; case 'estante': return F.c_abre ? null : i.label; default: return i.label; } }
  use(i) {
    const g = this.g, F = this.F, st = this.st; switch (i.id) {
      case 'retrato': this.diz('O pai. Não há uma fotografia em que esteja a olhar para a máquina.', 3.4); break;
      case 'barao_foto': this.diz('O Farrusco, e nós os dois às cavalitas dele. Era manso como uma ovelha.', 3.8); break;
      case 'baloico': AU.play('creak', { v: .6 }); this.diz('A Isaura caiu daqui e não chorou. Eu chorei por ela.', 3.2); break;
      case 'correio': this.diz('Vilhena. Já ninguém me chama isso há doze anos.', 3.2); break;
      case 'alturas': F.c_alt = 1; AU.play('paper', { v: .5 }); this.diz('As nossas alturas, a lápis. A dela sempre atrás da minha.', 3); this.diz('Doze do cinco de setenta e nove. «Já ouve!»', 3.4); if (!F.c_abre) st.obj('A estante do escritório abre com uma data de quatro algarismos: o dia em que voltaste a ouvir.'); break;
      case 'lata': F.c_lata = 1; AU.play('case', { v: .6 }); g.gain('chave_pai'); g.saveGame('auto'); break;
      case 'estante': g.pause('puzzle'); PZ.code(g.ui, 'Fecho atrás dos livros', 'Quatro algarismos. O dia em que voltaste a ouvir.', '1205', r => { g.resume(); if (!r) return; F.c_abre = 1; this.abre(); this.st.obj('Vê o que o pai escondeu atrás da estante.'); g.after(1.6, () => this.diz('Treze anos à procura dele, e estava tudo atrás de uma parede.', 3.4)); g.saveGame('auto'); }); break;
      case 'sair_c': if (!F.c_ronda) { this.diz(F.c_grito ? 'Ainda não. Quero saber o que é que a mãe trancou naquele escritório.' : 'É a voz da Isaura. Não saio daqui sem ver.', 3.2); break; } if (g.enemies.some(e => ['chase', 'attack', 'grab', 'hunt'].includes(e.state) && e.dist() < 3)) { this.diz('Com eles em cima, não.', 2); break; } AU.play('gate', { v: .8 }); g.goto('quinta'); break;
    }
  }
}
