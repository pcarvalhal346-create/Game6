// Para onde ir: em cada momento da história há um sítio seguinte. Uma linha no canto diz qual é, com uma seta que segue
// o caminho pelas portas (não atravessa paredes); a pedido, ou quando alguém anda perdido, o caminho acende-se no chão.
import { AU } from './audio.js';
import { ITEMS } from './items.js';
import { keyOf } from './story.js';
import { angDiff } from '../util.js';

// cada passo devolve [onde, o que lá se faz]. Onde: id de objecto, 'd:' porta, 't:' gatilho, 'r:' sala, 's:cave' escada da cave, [x, z]
const QUIM = {
  quartel(F) { if (!F.q_casaco) return ['q_casaco', 'Veste o casaco, ao lado da porta']; if (!F.q_chico) return ['t:t_garagem', 'Entra no quartel, do outro lado da rua']; if (!F.q_reg) return ['q_registo', 'Lê o registo, na central']; if (!F.q_sirene) return ['q_sirene', 'Liga a sirene, na central']; return ['sair_q', 'Sai pelo portão da parada']; },
  vila(F, { k, li, cap }) {
    if (!F.v_leal) return ['t:t_largo', 'Vai até ao largo da vila']; if (cap.on) return [null, 'Aguenta até o emissor aquecer']; if (F.v_ponte) return ['sair_v', 'Sai pelo portão do cemitério'];
    if (F.v_ar) return ['mesa', 'Passa a linha à Perpétua, no estúdio']; const chave = k('chave_estudio') || F.v_gav;
    if (!F.v_emis && !chave && !F.v_padre) { if (!li('v_radio')) return ['v_radio', 'Vê o aviso da rádio, no café']; }
    if (!chave && !(F.v_padre && !F.v_emis)) return li('v_ilda') ? ['gaveta', 'Abre a gaveta da professora, na escola'] : ['v_ilda', 'Procura a chave do estúdio, na escola'];
    if (!F.v_emis) return !F.v_padre ? ['confess', 'Fala com o padre, na igreja'] : ['emissor', 'Liga o emissor, na torre da igreja'];
    return ['mesa', 'Vai ao estúdio, nas traseiras do café', ['largo', 'rua']];
  },
  casa(F, { k, li, tranca }) {
    if (!F.c_grito) return ['t:t_voz', 'Segue a voz até ao quarto dos miúdos']; if (!F.c_lata) return li('c_mae') ? ['lata', 'Abre a lata do pão, na cozinha'] : ['c_mae', 'Procura a chave, na cozinha']; if (tranca('c_esc')) return ['d:c_esc', 'Abre o escritório do pai'];
    if (!F.c_abre) return F.c_alt ? ['estante', 'Abre o fecho da estante, no escritório'] : ['alturas', 'Vê as alturas, no quarto dos miúdos']; if (!k('caixa')) return ['c_cx', 'Apanha a caixa de música']; if (!F.c_ronda) return ['d:c_porta', 'Sai de casa']; return ['sair_c', 'Segue para a quinta, pelo portão'];
  },
  quinta(F, { k, li }) {
    if (F.porta || F.chave_casa_ok || k('chave_casa')) return ['porta_casa', 'Abre a porta da mansão']; if (!F.t_patio) return F.t_estrada || li('ambulancia') ? ['t:t_patio', 'Entra no pátio da quinta'] : ['ambulancia', 'Vê a ambulância da Isaura, na estrada'];
    if (!F.pcasa && !li('guarda')) return ['porta_casa', 'Vai à porta da mansão']; if (!li('caseiro2')) return ['caseiro2', 'Procura a chave na casa do caseiro']; return ['q_chave', 'Chave no estábulo, parede do fundo'];
  },
  mansao(F, { k, li }) {
    if (F.apagao) return k('reagente_a') || k('soro') || F.sangue ? ['s:cave', 'Desce à cave, pela escada do átrio'] : ['sair', 'Sai para o pátio, a caminho da estufa'];
    if (!F.rodas) return li('cantiga') ? ['rodas', 'Roda as figuras da lareira, no salão'] : li('mordomo') || F.li_cantiga ? ['cantiga', 'Procura a cantiga no Quarto 1, em cima'] : ['mordomo', 'Procura no salão, à esquerda'];
    if (!F.lua) return ['caixa_musica', 'Toca a caixa de música, no Quarto 2']; if (!F.cofre) return !li('vilhena') ? ['vilhena', 'Vai ao escritório, no primeiro andar'] : !li('fundacao') ? ['fundacao', 'Procura o ano da casa, na biblioteca'] : ['cofre', 'Abre o cofre do escritório']; return ['processo', 'Lê o processo que estava no cofre'];
  },
  noite(F, { k }) { return k('reagente_a') || k('soro') || F.sangue ? ['porta_casa', 'Volta à mansão com a flor'] : ['n_ra', 'Traz a flor da estufa, no jardim']; },
  cave(F, { k, li, g, st }) {
    if (!F.energia) return F.fus || k('fusivel') ? ['circuito', 'Põe o fusível no quadro do gerador'] : ['cv_fus', 'Procura um fusível, no armazém']; if (!F.sangue) return [[4.3, 6.2], 'Leva a flor à Perpétua, no laboratório']; if (!F.soro) return [null, 'Junta a flor e o sangue: mala, Chaves']; if (!F.traida) return ['r:lab', 'Entrega o soro, no laboratório'];
    if (!F.valvulas) return li('valv') ? ['valvulas', 'Acerta os colectores da parede'] : ['valv', 'Lê a folha em cima do armário']; if (!F.som) return ['consola_som', 'Afina a consola da porta do canil'];
    if (!F.barao) { const b = st.boss; if (!b || b.state === 'sleep') return ['t:t_barao', 'Atravessa o canil']; const p = g.pl.pos, L = ['ress0', 'ress1', 'ress2'].filter(i => !(st.cd?.[i] > 0)).map(i => g.guia.acha(i)).filter(Boolean).sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z)); return L[0] ? [L[0].id, 'Atrai o Farrusco e liga o altifalante'] : [null, 'Foge até os altifalantes recarregarem']; }
    if (!F.leal_fim) return null; if (!F.pai_fim) return g.enx ? [[g.enx.x, g.enx.z], 'Chega-te ao Snape Dog e dá corda à caixa', 0, 3] : [null, 'Dá corda à caixa de música']; if (!F.final) return ['ines', 'Vai buscar a Isaura: cela 3'];
    if (F.final === 'b') return ['t:fim_tunel', 'Sai pelo túnel com a Isaura']; return F.a_porta ? ['consola_som', 'Volta à consola do canil e chama-os'] : ['d:c_tun', 'Leva a Isaura ao túnel, atrás do canil'];
  },
  alva(F, { st }) { const e = st.cap?.e; return !F.vira ? [[-3, 9], 'Leva a Isaura até ao teu carro'] : e && e.state !== 'dead' ? [[e.x, e.z], 'Acaba com isto', 0, 3] : null; },
};
const ISAURA = {
  noite(F, { k }) { return !F.varanda ? ['porta_casa', 'Entra na casa grande'] : k('manivela') ? ['i_boca', 'Vai pela mata até à boca do túnel'] : ['i_man', 'Procura a manivela, no estábulo']; },
  mansao(F, { k, li }) {
    if (!F.i_escada) return ['t:i_escada', 'Vê quem geme na escada, ao fundo']; if (!F.i_saco) return F.i_cham ? ['i_saco', 'Apanha o saco da Zulmira, na cozinha'] : ['r:cozinha', 'Vai à cozinha buscar o saco']; if (!F.i_subiu) return ['t:i_volta', 'Volta à escada com o saco'];
    if (!F.i_lua) { if (k('chave_servico')) return ['caixa_musica', 'Segue a cantiga até ao Quarto 2']; if (!F.t_i_t_corr) return ['t:i_t_corr', 'Segue o sangue até ao primeiro andar']; if (F.i_ins) return [null, 'Espera pela chave do Felisberto']; if (!F.amilcar) return ['d:m_seg', 'Bate à porta fechada do átrio']; if (k('insulina')) return ['d:m_seg', 'Leva a insulina à porta do átrio']; return ['i_armario', 'Insulina: armário da casa de banho']; }
    if (!F.li_i_tratador) return ['i_tratador', 'Vai ao arquivo, com a Chave da Lua']; if (!F.i_plano) return ['i_plano', 'Procura uma saída, no escritório']; if (!k('lencois')) return ['i_roupeiro', 'Lençóis: roupeiro do Quarto da Deolinda']; if (!F.isca) return ['caixa_musica', 'Dá corda à caixa, no Quarto 2']; return ['vista', 'Desce pela varanda, ao fundo'];
  },
  cave(F, { tranca }) {
    if (!F.i_som) return tranca('c_tun') ? ['d:c_tun', 'Abre o estore com a manivela'] : ['i_consola', 'Passa agachada até à consola']; if (!F.i_corr) return ['t:i_corr', 'Entra na cave']; if (!F.energia) return ['circuito', 'Liga o gerador, ao fundo à direita']; if (!F.mordida) return ['t:i_celas', 'Vai às celas'];
    if (!F.fus_fora) return ['circuito', 'Arranca o fusível do gerador']; if (!F.caixote) return ['i_caixote', 'Esconde o fusível, no armazém']; if (!F.vazio) return ['valvulas', 'Esvazia os colectores, no laboratório']; if (!F.fita) return ['i_fita', 'Grava a fita, no laboratório']; return F.i_cela ? null : ['i_cela', 'Fecha-te na cela 3'];
  },
  alva(F) { return F.i_paz ? ['carro', 'Vai até ao carro do Quim, sem correr'] : null; },
};
// portas que a história abre quando lá se chega
const CEDE = { c_cel: F => F.pai_fim, c_tun: F => F.barao && F.final };
const PERDE = 26, ANDA = 9; // segundos sem chegar mais perto, e metros andados entretanto, até se dizer que alguém está perdido

export class Guia {
  constructor(g) { this.g = g; const e = this.e = document.getElementById('guia'); this.seta = e.querySelector('svg'); this.tx = e.querySelector('b'); this.dx = e.querySelector('i'); this.zera(); }
  zera() { this.id = this.al = this.F = null; this.P = []; this.t = this.perd = this.anda = this.vista = 0; this.best = 1e9; this.sig = ''; this.tr = null; this.ang = 0; this.mostra(0); }
  mostra(v) { if (this.on === v) return; this.on = v; this.e.classList.toggle('on', !!v); this.g.stage.classList.toggle('guiado', !!v); }
  acha(id) { for (const r of this.g.zone.rooms) for (const i of r.inter) if (i.id === id && !(i.cond && !this.g.S.flags[i.cond])) { i._r = r; return i; } return null; }
  // --- o passo seguinte, e as casas da grelha que lhe pertencem
  passo() {
    const g = this.g, S = g.S, Z = g.zone; if (!Z || S.merc || S.camp === 'merc' || g.story.ended) return null; const f = (S.camp === 'ines' ? ISAURA : QUIM)[Z.id]; if (!f) return null; const st = g.story;
    const r = f(S.flags, { g, st, cap: st.cap || {}, k: k => g.inv.key(k), li: d => S.docs.includes(d) || S.flags['li_' + d], tranca: d => { const q = Z.door[d]; return !!(q?.lock && !S.doors[d]?.u); } }); if (!r) return null; const [o, t, evita, raio] = r, a = { t, id: Array.isArray(o) ? 'ponto' : String(o), evita: evita || null };
    if (o === null) return a; if (Array.isArray(o)) return Object.assign(a, { x: o[0], z: o[1], rad: raio || 1.2, move: raio ? 1 : 0 });
    if (o === 's:cave') { const E = Z.def.stairs.find(q => q.k === 0).R; return Object.assign(a, { x: (E[0] + E[2]) / 2 + .7, z: E[1] + 1, rad: .7 }); }
    const n = o.slice(2); if (o[1] === ':') { if (o[0] === 'd') { const d = Z.door[n]; return d && Object.assign(a, { x: d.x, z: d.z, d }); } if (o[0] === 'r') { const q = Z.room[n]; return q && Object.assign(a, { x: q.cx, z: q.cz, R: [q.x0 + .4, q.z0 + .4, q.x1 - .4, q.z1 - .4] }); } for (const q of Z.rooms) for (const u of q.trigs || []) if (u.id === n) return Object.assign(a, { x: (u.x0 + u.x1) / 2, z: (u.z0 + u.z1) / 2, R: [u.x0, u.z0, u.x1, u.z1], r: q }); return a; }
    const i = this.acha(o); return i ? Object.assign(a, { x: i.x, z: i.z, y: i.y, rad: 1.15, r: i._r }) : a;
  }
  chave(d) { const L = d.lock; if (!d.leaves.length || !L || this.g.S.doors[d.id]?.u || CEDE[d.id]?.(this.g.S.flags)) return 1; if (L.startsWith('lado:')) return 2; const k = keyOf(L); return ITEMS[k] && this.g.inv.key(k) ? 1 : 0; }
  // distância de cada casa da grelha até ao destino, pelas portas que se podem abrir; se não houver outra maneira, até à que está trancada
  campo(a, tudo) {
    const Z = this.g.zone, W = Z.nw, H = Z.nh, n = W * H, C = Z.C, F = this.F && this.F.length === n ? this.F : this.F = new Int32Array(n); F.fill(-1); const nav = Z.nav, nD = Z.navD, px = i => Z.nx0 + (i % W + .5) * C, pz = i => Z.nz0 + ((i / W | 0) + .5) * C;
    const pode = Z.doors.map(d => tudo ? 1 : this.chave(d)), lado = Z.doors.map(d => d.lock?.startsWith('lado:') ? d.lock.slice(5) : 0), ev = (a.evita || []).map(q => Z.room[q]).filter(Boolean); const B = [], poe = (i, c) => { if (F[i] >= 0 && F[i] <= c) return; F[i] = c; (B[c] || (B[c] = [])).push(i); };
    // escadas: os inimigos não as sobem (a grelha não as tem); a meio do patamar passa-se para o outro piso, por isso as duas metades não se tocam
    const lig = new Map(), E = (Z.def.stairs || []).map(q => q.R), faixa = this.faixa = E.map(R => (R[0] + R[2]) / 2); if (E.length > 1) for (let z = E[0][1] + .3; z < E[0][1] + 2; z += C) { const ce = (x, q) => { const [u, v] = Z.cell(x, q); return v * W + u; }, p = ce(faixa[0] - .6, z), q = ce(faixa[1] + .6, z); lig.set(p, q); lig.set(q, p); } this.lig = lig;
    const chao = i => { if (!E.length) return nav[i]; const x = px(i), z = pz(i); for (let e = 0; e < E.length; e++) { const R = E[e]; if (x > R[0] && x < R[2] && z > R[1] && z < R[3] - 1.5) return x > R[0] + .2 && x < R[2] - .2 && z > R[1] + .2 && Math.abs(x - faixa[e]) > .32 ? 1 : 0; } return nav[i]; }; const livre = i => chao(i) && !(nD[i] >= 0 && !pode[nD[i]]);
    // partida: tudo o que está ao alcance do destino, na mesma sala
    const [ax, az] = Z.cell(a.x, a.z), k = a.d ? Z.doors.indexOf(a.d) : -1, q = a.R ? Math.ceil(Math.max(a.R[2] - a.R[0], a.R[3] - a.R[1]) / C / 2) + 1 : Math.ceil((a.rad || 1.2) / C) + 1; let nS = 0; const sala = a.r || (a.d || a.R ? null : Z.roomAt(a.x, a.z));
    for (let e = 0; e < 5 && !nS; e++) for (let j = -q - e; j <= q + e; j++) for (let i = -q - e; i <= q + e; i++) { const X = ax + i, Y = az + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const c = Y * W + X, x = px(c), z = pz(c); if (!chao(c)) continue; if (k >= 0) { if (nD[c] !== k) continue; } else { if (!livre(c) || nD[c] >= 0) continue; if (a.R) { if (x < a.R[0] || x > a.R[2] || z < a.R[1] || z > a.R[3]) continue; } else { if (Math.hypot(x - a.x, z - a.z) > (a.rad || 1.2) + e * .4) continue; if (sala && Z.roomAt(x, z) !== sala) continue; } } nS++; poe(c, a.R || k >= 0 ? 0 : Math.round(Math.hypot(x - a.x, z - a.z) / C * 5)); }
    if (!nS) return 0;
    for (let c = 0; c < B.length; c++) { const L = B[c]; if (!L) continue; for (let u = 0; u < L.length; u++) { const i = L[u]; if (F[i] !== c) continue; const x = i % W, y = i / W | 0; const o = lig.get(i); if (o !== undefined && livre(o)) poe(o, c + 5);
      for (let j = -1; j <= 1; j++) for (let l = -1; l <= 1; l++) { if (!j && !l) continue; const X = x + l, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const v = Y * W + X; if (!livre(v)) continue; if (l && j && (!livre(y * W + X) || !livre(Y * W + x))) continue; const kd = nD[v]; let w = l && j ? 7 : 5; if (kd >= 0 && nD[i] !== kd) { if (pode[kd] === 2 && Z.roomAt(px(i), pz(i))?.id === lado[kd]) continue; if (tudo && !this.chave(Z.doors[kd])) w += 300; }
        if (kd < 0 && !(nav[v - 1] && nav[v + 1] && nav[v - W] && nav[v + W])) w += 3; if (ev.length && ev.some(r => r.has(px(v), pz(v), 0))) w += 16; poe(v, c + w); } } }
    return 1;
  }
  perto(x, z) { const Z = this.g.zone, F = this.F, W = Z.nw, [a, b] = Z.cell(x, z); let m = -1, md = 1e9; for (let r = 0; r < 5 && m < 0; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const X = a + i, Y = b + j; if (X < 0 || Y < 0 || X >= W || Y >= Z.nh) continue; const c = Y * W + X; if (F[c] < 0) continue; const d = Math.hypot(Z.nx0 + (X + .5) * Z.C - x, Z.nz0 + (Y + .5) * Z.C - z); if (d < md) { md = d; m = c; } } return m; }
  recta(a, b) { const Z = this.g.zone, F = this.F, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .2); for (let i = 1; i < n; i++) { const t = i / n, [x, z] = Z.cell(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); if (F[z * Z.nw + x] < 0) return false; } return true; }
  // do sítio onde se está até ao destino: troços direitos; muda de troço quando muda de piso
  trilho() {
    const g = this.g, Z = g.zone, F = this.F, W = Z.nw, C = Z.C, p = g.pl.pos; let c = this.perto(p.x, p.z); if (c < 0) return null; const pt = i => [Z.nx0 + (i % W + .5) * C, Z.nz0 + ((i / W | 0) + .5) * C]; const T = [[[p.x, p.z], pt(c)]]; let n = 0;
    while (F[c] > 0 && n++ < 4000) { let b = -1, bv = F[c], bs = 0; const x = c % W, y = c / W | 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= Z.nh) continue; const v = Y * W + X; const q = (F[c] - F[v]) / (i && j ? 1.41 : 1); if (F[v] >= 0 && q > bs && !(i && j && (F[y * W + X] < 0 || F[Y * W + x] < 0))) { bs = q; bv = F[v]; b = v; } }
      const o = this.lig.get(c); if (o !== undefined && F[o] >= 0 && F[o] < bv) { b = -2 - o; const q = pt(c), k = Math.abs(this.faixa[0] - q[0]) < 2 ? 0 : 1; T[T.length - 1].push([this.faixa[k] + (k ? -1.1 : 1.1), q[1]]); }
      if (b === -1) break; if (b < -1) { c = -2 - b; T.push([pt(c)]); } else { c = b; T[T.length - 1].push(pt(c)); } }
    let d = 0; const out = T.map(P => { const o = [P[0]]; let a = 0; while (a < P.length - 1) { let b = Math.min(P.length - 1, a + 26); while (b > a + 1 && !this.recta(P[a], P[b])) b--; const A = P[a], B = P[b]; d += Math.hypot(B[0] - A[0], B[1] - A[1]); o.push(B); a = b; } return o; }); const a = this.al, f = out[out.length - 1], u = f[f.length - 1]; if (!a.R && !a.d) { const q = Math.hypot(a.x - u[0], a.z - u[1]); if (q > .2) { f.push([a.x, a.z]); d += q; } } this.d = d; return out;
  }
  calcula() {
    const g = this.g, Z = g.zone, a = this.passo(); if (!a) { this.al = null; this.P = []; return; } if (a.id !== this.id || a.t !== this.al?.t) { const novo = this.id !== null && a.t !== this.al?.t; this.id = a.id; this.best = 1e9; this.perd = this.anda = 0; this.sig = ''; this.tx.textContent = a.t; if (novo) this.brilha(6); }
    this.al = a; if (a.x === undefined) { this.P = []; this.d = null; return; } const s = a.id + '|' + (a.move ? Math.round(a.x) + ',' + Math.round(a.z) : '') + '|' + Z.doors.map(d => this.chave(d)).join('') + '|' + (Z._nv || 0); if (s !== this.sig || Z.nav !== this.nav) { this.sig = s; this.nav = Z.nav; this.tudo = 0; if (!this.campo(a, 0) || this.perto(g.pl.pos.x, g.pl.pos.z) < 0) { this.tudo = 1; if (!this.campo(a, 1)) { this.P = []; this.d = null; return; } } }
    else if (this.perto(g.pl.pos.x, g.pl.pos.z) < 0 && !this.tudo) { this.sig = ''; } this.P = this.trilho() || []; if (!this.P.length) this.d = null;
  }
  brilha(s) { this.vista = Math.max(this.vista, s); this.e.classList.remove('novo'); void this.e.offsetWidth; this.e.classList.add('novo'); }
  // o caminho acende-se no chão, a correr do jogador para o destino
  acende(som) { const P = this.P[0]; this.brilha(8); if (!P || P.length < 2 || this.d < 1) return; const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.tr = { P, L, s: .9, f: Math.min(L[L.length - 1], 24) }; if (som) { AU.play('mbox', { v: .28, r: .56, jit: 0 }); AU.play('mbox', { v: .22, r: .75, d: .16, jit: 0 }); } }
  rasto(dt) {
    const T = this.tr, g = this.g; const at = Math.min(T.f, T.s + dt * 11); while (T.s < at) { const s = T.s; let i = 1; while (i < T.L.length - 1 && T.L[i] < s) i++; const k = Math.min(1, (s - T.L[i - 1]) / Math.max(.01, T.L[i] - T.L[i - 1])), x = T.P[i - 1][0] + (T.P[i][0] - T.P[i - 1][0]) * k, z = T.P[i - 1][1] + (T.P[i][1] - T.P[i - 1][1]) * k, y = g.zone.groundY(x, z), e = Math.min(1, .35 + s * .12); g.parts.emit({ x, y: y + .07, z, l: 4.2 - s * .05, s: .085, r: 1 * e, gr: .74 * e, b: .34 * e, a: .95, k: 1, vr: 0, fi: 1 }); T.s += .36; } if (T.s >= T.f) this.tr = null;
  }
  update(dt) {
    const g = this.g, op = g.opt.guia, p = g.pl.pos; if (!op || g.pl.dead) { this.mostra(0); return; } if (this.px !== undefined) this.anda += Math.min(1, Math.hypot(p.x - this.px, p.z - this.pz)); this.px = p.x; this.pz = p.z;
    if ((this.t -= dt) <= 0) { this.t = .22; this.calcula(); } const a = this.al; if (!a) { this.mostra(0); this.tr = null; g.inp.hit('guia'); return; } this.mostra(1); this.vista = Math.max(0, this.vista - dt);
    if (g.inp.hit('guia')) this.acende(1); if (this.tr) this.rasto(dt);
    const luta = g.enemies.some(e => ['chase', 'attack', 'grab', 'hunt'].includes(e.state) && e.dist() < 14); if (this.d != null && this.d < this.best - .6) { this.best = this.d; this.perd = this.anda = 0; } else if (!luta && !g.cine.run) this.perd += dt; if (this.perd > PERDE && (this.anda > ANDA || op === 1)) { this.perd = this.anda = 0; this.best = this.d ?? 1e9; this.acende(0); }
    const mini = op === 1 && this.vista <= 0; if (mini !== this.mini) { this.mini = mini; this.e.classList.toggle('mini', mini); } const lu = luta && this.vista <= 0; if (lu !== this.lu) { this.lu = lu; this.e.classList.toggle('luta', lu); }
    const P = this.P[0], ao = this.d == null || this.d < 1.3; if (ao !== this.ao) { this.ao = ao; this.e.classList.toggle('ao', ao); } if (!ao && P) { let w = P[1] || P[0]; for (let i = 1; i < P.length && Math.hypot(w[0] - p.x, w[1] - p.z) < .7; i++) w = P[i]; const al = -angDiff(g.pl.yaw, Math.atan2(-(w[0] - p.x), -(w[1] - p.z))); this.ang += angDiff(this.ang, al) * Math.min(1, dt * 12); this.seta.style.transform = `rotate(${(this.ang * 57.296).toFixed(1)}deg)`; } else if (ao) this.seta.style.transform = '';
    const m = this.d == null ? '' : this.d < 1.3 ? 'aqui' : Math.round(this.d) + ' m'; if (m !== this.dm) { this.dm = m; this.dx.textContent = m; }
    if (g.S.time > 22 && !luta) g.once('dica_guia', () => g.ui.toast('Não sabes para onde ir?', null, g.cmd.on ? 'Segue a seta. Cruz para a direita: o caminho acende-se no chão.' : g.inp.tec ? 'Segue a seta. Carrega em T e o caminho acende-se no chão.' : 'Segue a seta. Toca nela e o caminho acende-se no chão.'));
  }
}
