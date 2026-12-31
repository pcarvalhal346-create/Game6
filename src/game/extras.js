// Extras: o que se ganha ao acabar o jogo (fatos, armas sem fim, galeria) e a montra em 3D onde se vêem.
import * as THREE from 'three';
import { G } from '../gfx/materials.js';
import { Actor, loadMonsters, KIND } from '../models/monsters.js';
import { FATOS, FATO } from '../models/fatos.js';
import { AU } from './audio.js';
import { clamp, damp, angDiff } from '../util.js';

const LS = 'unsung.extras', el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const BASE = () => ({ fins: {}, dif: {}, vistos: {}, fato: { quimze: 0, ines: 0 }, inf: {} });
export const EX = {
  D: BASE(),
  le() { try { this.D = { ...BASE(), ...JSON.parse(localStorage.getItem(LS) || '{}') }; } catch { /* sem memória: vale até fechar a página */ } this.veste(); },
  grava() { try { localStorage.setItem(LS, JSON.stringify(this.D)); } catch { /* idem */ } },
  veste() { for (const k in FATO) FATO[k] = this.tem(k, this.D.fato[k]) ? this.D.fato[k] : 0; },
  get q() { const f = this.D.fins; return !!(f.a || f.b); }, get i() { return !!this.D.fins.i; },
  tem(k, n) { // que fatos estão abertos
    const f = this.D.fins; return !n || !!(k === 'quimze' ? [0, f.a, f.b, this.D.dif.q, this.D.mortes >= 10] : [0, f.i, this.q && this.i, this.D.dif.i, this.D.mortes >= 10])[n];
  },
  falta: { quimze: ['', 'Acaba o turno do QuimZé dando o soro à Isaura.', 'Acaba o turno do QuimZé ficando com o soro.', 'Acaba o turno do QuimZé na dificuldade Silêncio.', 'Morre dez vezes, em qualquer das campanhas. Alguém devia ter ficado em casa.'], ines: ['', 'Acaba a noite da Isaura.', 'Acaba as duas campanhas.', 'Acaba a noite da Isaura na dificuldade Silêncio.', 'Morre dez vezes, em qualquer das campanhas. Alguém devia ter ficado em casa.'] },
  temArma(k) { const f = this.D.fins; return k === 'pistola' ? this.q || this.i : !!(f.a && f.b && f.i); },
  semFim(k, S) { return !!(this.D.inf[k] && this.temArma(k) && !S.merc); },
  viu(k, s) { const id = k + (KIND[k].f.length > 1 ? s % KIND[k].f.length : ''); if (this.D.vistos[id] || !GAL.some(o => o.id === id)) return; this.D.vistos[id] = 1; this.grava(); },
  morre() { const D = this.D; D.mortes = (D.mortes || 0) + 1; this.grava(); return D.mortes === 10 ? 'os pijamas do QuimZé e da Isaura' : ''; },
  acaba(S) { // devolve o que se abriu com este fim
    const D = this.D, antes = this.abertos(), k = S.camp === 'ines' ? 'i' : S.flags.final === 'b' ? 'b' : 'a'; D.fins[k] = (D.fins[k] || 0) + 1; if (S.diff === 'dificil') D.dif[k === 'i' ? 'i' : 'q'] = 1; if (k === 'b') D.vistos.zines = 1; this.grava(); return this.abertos().filter(n => !antes.includes(n));
  },
  abertos() { const L = []; for (const k in FATOS) FATOS[k].forEach((f, n) => { if (n && this.tem(k, n)) L.push(`Fato: ${f.n} (${k === 'ines' ? 'Isaura' : 'QuimZé'})`); }); for (const [k, n] of ARM) if (this.temArma(k)) L.push(n); return L; },
};
const ARM = [['pistola', 'Pistola sem fim', 'O carregador nunca esvazia, em qualquer das campanhas.', 'Acaba uma das campanhas.'], ['espingarda', 'Caçadeira sem fim', 'Dois canos sempre cheios. Só o QuimZé a encontra.', 'Vê os três fins: os dois do QuimZé e o da Isaura.']];
export const GAL = [
  { id: 'zumbi2', n: 'Vizinho', f: 'Fase III, regressão', t: 'Subiu à quinta no sábado para um rastreio gratuito. Os olhos já não lhe servem. O ouvido chega por dois.', c: 'Um frasco partido ao longe leva-o para onde quiseres.' },
  { id: 'zumbi3', n: 'Criada da casa', f: 'Fase III, regressão', t: 'Servia o jantar quando a corrente falhou. Continua a passar de sala em sala.', c: 'Agachado, a dois passos, ela não dá por ti.' },
  { id: 'zumbi1', n: 'Mordomo', f: 'Fase III, regressão', t: 'Abriu a porta a duzentas e doze pessoas. Não a abriu a nenhuma para sair.', c: 'Fica muito tempo parado. Não confies nisso.' },
  { id: 'zumbi0', n: 'Homem da lavoura', f: 'Fase III, regressão', t: 'Trabalhava na estufa e respirou aquilo antes de toda a gente.', c: 'Cai devagar e levanta-se melhor. Garante que ficou no chão.' },
  { id: 'socorrista', n: 'Socorrista', f: 'Fase III, regressão', t: 'Vieram buscar os feridos na mesma noite. As macas batiam nas ombreiras, e a casa inteira ouviu.', c: 'O casaco grosso aguenta mais. Aponta à cabeça.' },
  { id: 'chico', n: 'Tibúrcio', f: 'Fase II, sobrecarga', t: 'Vinte anos na central do quartel, com um auscultador em cada ouvido. Foi o primeiro a pedir silêncio.', c: 'Passa por ele agachado. Ele não quer fazer-te mal.' },
  { id: 'carpideira', n: 'Chamadora', f: 'Fase III, com vozes', t: 'Repete o que ouviu, com a voz de quem o disse. Quando grita, chama os outros todos.', c: 'Se a voz não te responde, não é a pessoa. Abate-a primeiro.' },
  { id: 'sineiro', n: 'Zé Badaladas', f: 'Fase III, surdo', t: 'Quarenta anos ao pé do sino. Quando o vírus chegou aos ouvidos dele, já não havia nada para salvar.', c: 'Só acorda com tiros. Faca, frascos e paciência.' },
  { id: 'mutante', n: 'Snape Dog', f: 'Fase IV, treze anos', t0: 'Passa à mesma hora, pelo mesmo caminho, e parte as portas que encontra fechadas. Há quem lhe chame por um nome. Ele abranda.', t: 'Belmiro Vilhena. Entrou a 17 de Março de 1985 às 03:17. Ainda faz a ronda a que se obrigou, e ainda conhece uma cantiga.', c: 'Não morre. Uma caixa de música pára-o. As balas só o atrasam.' },
  { id: 'mastim', n: 'Farrusco', f: 'Fase IV, cobaia', t: 'Era o cão da casa e levava os miúdos às cavalitas. A doutora precisava de um que ouvisse melhor.', c: 'Os altifalantes de bronze abrem-lhe o peito. Dispara aí.' },
  { id: 'zines', n: 'Isaura', f: 'Fase IV', t: 'Foi até ao carro pelo próprio pé. Não chegou a entrar.', c: '' },
];

export class Montra { // actor sozinho diante da câmara, no campo do menu
  constructor(g) { this.g = g; this.a = null; this.n = 0; this.rot = .35; this.vr = 0; this.ry = .35; this.cam = new THREE.PerspectiveCamera(30, 2, .05, 400); this.gesto = 'idle'; this.t = 0; this.h = 1.75; this.alt = .9; const K = this.nv = g.ef?.A?.nevoa?.material.uniforms.uK; if (K) { this.nk = K.value; K.value = .10; } }
  get q() { return this.g.pl3.q.tex < 700 ? .5 : 1; }
  async mostra(k, s = 0) {
    const n = ++this.n, g = this.g; await loadMonsters(['mutante', k + ':' + s], this.q, true); if (n !== this.n || g.montra !== this) return; const v = this.a; this.a = new Actor(k, g._room, { skin: s }); this.k = k; const p = this.a.root.position; p.set(0, 0, -.9); g.zone.scene.add(this.a.root); this.a.alert = 0; v?.dispose(); this.gesto = 'idle'; this.t = 0; this.a.pose(.02, true);
    const b = new THREE.Vector3(); this.a.root.updateMatrixWorld(true); this.a.B.head.getWorldPosition(b); this.h = this.a.K.quad ? 1.5 : b.y + .24; this.alt = this.a.K.quad ? .62 : this.h * .5; this.larg = this.a.K.quad ? 1.9 : 0; loadMonsters(['mutante', k + ':' + s], this.q).catch(() => { });
  }
  faz(k) { const a = this.a; if (!a) return; this.gesto = k; this.t = 0; a.speed = 0; if (k === 'walk') { a.play('walk'); a.speed = this.k === 'mutante' ? 1.2 : .8; } else a.play(k, { restart: 1 }); const q = { quem: this.k === 'mastim' ? 'barao' : this.k }; if (k === 'attack') AU.play('attack', { v: .7, ...q }); if (k === 'scream') AU.play('roar', { v: .8, ...q }); if (k === 'idle' && Math.random() < .5) AU.play('moan', { v: .5, ...q }); }
  arrasta(dx) { this.rot += dx * .011; this.vr = 0; }
  quadro(dt) {
    const g = this.g, c = this.cam, Z = g.zone, a = this.a; this.t += dt; if (a) { if (this.t > (this.gesto === 'attack' ? 1.5 : 2.6) && !['idle', 'walk'].includes(this.gesto)) { this.gesto = 'idle'; a.play('idle'); } this.ry += angDiff(this.ry, this.rot) * Math.min(1, dt * 9); a.root.rotation.y = this.ry; a.pose(dt); }
    this.vh = damp(this.vh ?? this.h, this.h, 5, dt); this.va = damp(this.va ?? this.alt, this.alt, 5, dt); c.aspect = g.W / g.H; const tg = Math.tan(c.fov * Math.PI / 360), d = Math.max(this.vh * 1.42 / (2 * tg), this.larg ? this.larg / (2 * tg * c.aspect * .5) : 0); c.position.set(0, this.va + .02, -.9 + d); c.rotation.set(-.02, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    const L = [[1.5, this.vh * 1.12, .9, 5.5, 3.8, 2.8, 1.9], [-1.5, this.vh * 1.15, -2.3, 5, 1.4, 2.0, 2.8]]; L.forEach(([x, y, z, r, ...k], i) => { G.uPtP.value[i].set(x, y, z, r); G.uPtC.value[i].set(...k); }); G.uFlC.value.set(0, 0, 0);
    if (g.storm < 3) g.storm = 8; Z.update(dt); g.env(dt, c, g._room); g.fx.ln = 0; g.fx.exposure = g.opt.bright * 1.05; g.fx.grain = g.opt.grain; g.pl3.dof(.45, d); g.lamps(c.position); g.pl3.vm = [0, 0]; g.pl3.rastos(a ? [a] : [], c); g.pl3.render(Z.scene, c, dt, { wet: 1, focus: a ? a.root.position : c.position, exposure: Z.def.ex });
  }
  fecha() { this.n++; if (this.nv) this.nv.value = this.nk; this.a?.dispose(); this.a = null; loadMonsters(['mutante'], this.q).catch(() => { }); }
}

export function painel(ui, aba = 'fatos') { // ecrã dos extras
  const g = ui.game, M = g.montra = new Montra(g), w = el('div', 'mostra'), esq = el('div', 'me'), T = el('div', 'mt'), L = el('nav'), dir = el('div', 'md'), pe = el('div', 'mp'), palco = el('div', 'mc'); g.mv.root.visible = false; EX.le();
  let hero = 'quimze', id = null; const sai = () => { g.montra = null; M.fecha(); EX.veste(); ui.mainMenu(); };
  const gestos = quais => { pe.innerHTML = ''; for (const [k, n] of quais) pe.append(ui.B(n, () => M.faz(k))); };
  const texto = (n, f, t, c, x) => { dir.innerHTML = `<h2>${n}</h2>${f ? `<b>${f}</b>` : ''}<p>${t}</p>${c ? `<p class="cs">${c}</p>` : ''}`; if (x) dir.append(x); };
  const linha = (n, on, ok, fn, no = 'Por abrir') => { const b = ui.B(ok ? n : no, () => { b.scrollIntoView?.({ block: 'nearest' }); [...L.children].forEach(q => q.classList.toggle('on', q === b)); fn(); }); b.classList.toggle('on', on); b.classList.toggle('fx', !ok); return b; };
  const fatos = () => { const F = FATOS[hero], sub = el('div', 'seg'); for (const [k, n] of [['quimze', 'QuimZé'], ['ines', 'Isaura']]) { const b = ui.B(n, () => { hero = k; pinta('fatos'); }); b.classList.toggle('on', k === hero); sub.append(b); } L.append(sub); const ver = n => { const ok = EX.tem(hero, n), f = F[n]; const usar = () => { const b = ui.B(EX.D.fato[hero] === n ? 'Vestido' : 'Vestir', () => { EX.D.fato[hero] = n; EX.grava(); AU.play('case', { v: .5 }); usa(); }, 'red'); b.disabled = EX.D.fato[hero] === n; const usa = () => { b.textContent = 'Vestido'; b.disabled = true; }; return b; }; texto(ok ? f.n : 'Por abrir', '', ok ? f.d : EX.falta[hero][n], '', ok ? usar() : null); if (ok) { FATO[hero] = n; M.mostra(hero, 0); } }; F.forEach((f, n) => L.append(linha(f.n, n === EX.D.fato[hero], EX.tem(hero, n), () => ver(n)))); ver(EX.D.fato[hero]); gestos([['idle', 'Parado'], ['walk', 'Andar']]); };
  const armas = () => { const ver = ([k, n, d, f]) => { const ok = EX.temArma(k); let b = null; if (ok) { const t = () => { b.textContent = EX.D.inf[k] ? 'Desligar' : 'Ligar'; }; b = ui.B('', () => { EX.D.inf[k] = EX.D.inf[k] ? 0 : 1; EX.grava(); AU.play('mag_in', { v: .6 }); t(); }, 'red'); t(); } texto(ok ? n : 'Por abrir', '', ok ? d : f, ok ? 'Com uma arma destas ligada não há classificação no fim. Nos Mercenários não contam.' : '', b); }; ARM.forEach((A, i) => L.append(linha(A[1], !i, EX.temArma(A[0]), () => ver(A)))); ver(ARM[0]); gestos([]); M.mostra('quimze', 0); };
  const galeria = () => { const ver = o => { const ok = EX.D.vistos[o.id], [, k, s] = /^([a-z]+)(\d?)$/.exec(o.id); id = o.id; texto(ok ? o.n : 'Por ver', ok ? o.f : '', ok ? (o.t0 && !EX.q && !EX.i ? o.t0 : o.t) : 'Aparece aqui quando deres de caras com ele no jogo.', ok ? o.c : ''); if (ok) M.mostra(k, +s || 0); gestos(ok ? k === 'mastim' ? [['idle', 'Parado'], ['walk', 'Andar'], ['attack', 'Atacar'], ['scream', 'Rugir']] : [['idle', 'Parado'], ['walk', 'Andar'], ['attack', 'Atacar'], ['scream', 'Gritar']] : []); }; const V = GAL.find(o => EX.D.vistos[o.id]) || GAL[0]; for (const o of GAL) L.append(linha(o.n, o === V, EX.D.vistos[o.id], () => ver(o), 'Por ver')); ver(V); };
  const pinta = k => { aba = k; L.innerHTML = ''; [...T.children].forEach(b => b.classList.toggle('on', b._k === k)); EX.veste(); ({ fatos, armas, galeria })[k](); };
  for (const [k, n] of [['fatos', 'Fatos'], ['armas', 'Armas'], ['galeria', 'Monstros']]) { const b = ui.B(n, () => pinta(k)); b._k = k; T.append(b); }
  esq.append(T, L, ui.B('Voltar', sai, 'vt')); let px = null; const X = e => g.inp.map(e.clientX, e.clientY)[0]; palco.addEventListener('pointerdown', e => { px = X(e); palco.setPointerCapture?.(e.pointerId); }); palco.addEventListener('pointermove', e => { if (px === null) return; const x = X(e); M.arrasta(x - px); px = x; }); for (const e of ['pointerup', 'pointercancel']) palco.addEventListener(e, () => { px = null; });
  w.append(palco, esq, dir, pe); ui.set(w, 'extras'); pinta(aba); void id; void clamp; return M;
}
