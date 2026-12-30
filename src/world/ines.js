// A noite da Isaura: as mesmas salas do QuimZé, com outras portas, outros itens e outra gente.
import { P } from '../models/props.js';
import { HUMOR } from '../game/humor.js';

const M = { X: p => (p - 315) * .042, Z: p => (p - 750) * .042 }, K = { X: p => (p - 1129) * .042, Z: p => (p - 400) * .042 };
const PI = Math.PI;
// gente parada às escuras: só ouve
const quieto = (r, id, x, z, ry, skin, o = {}) => r.enemy(id, 'zumbi', x, z, { st: 'idle', ry, skin, cego: 1, ...o });
// só se pode apanhar depois de uma marca (vê-se desde o início)
const espera = (r, cond) => { Object.assign(r.inter[r.inter.length - 1], { cond, ver: 1 }); return r; };
const morto = (r, id, k, x, z, o = {}) => r.enemy(id, k, x, z, { st: 'dead', inerte: 1, ...o });

// uso, gatilhos e resto do cenário que se mantêm em cada zona; tudo o que não está aqui fica por usar
const FICA = { noite: ['porta_casa', 'portao', 'carro'], mansao: ['sair', 'gravar', 'arca', 'fogao', 'tabuas', 'vista', 'caixa_musica'], cave: ['gravar', 'arca', 'circuito', 'valvulas'], alva: ['carro', 'fim'] };

const PLANO = {
  // ---------------------------------------------------------------- 00:12, à porta da quinta; e mais tarde, já do lado de fora outra vez
  noite: {
    def: { start: { x: -4.4, z: 35.2, ry: .32 }, spawns: { corda: { x: 4.4, z: 2.4, ry: PI } }, kinds: ['zumbi:0', 'zumbi:2', 'zumbi:3', 'mastim'] },
    portas: { q_port: { open: 1, lock: null }, q_ptt: { lock: 'i_ptt' }, q_casa: { lock: 'i_casa' }, q_jar: { lock: 'i_jar' } },
    salas: {
      estrada(r) {
        r.use('i_sirene', -5.5, 1.3, 30.2, 'Desligar a sirene', { rad: 1.9 }); r.item('i_fr1', 'frasco', -5.0, .86, 33.6, 2); const o = { ate: 'varanda' };
        quieto(r, 'i_e1', -10.6, 24.4, .5, 0, o); quieto(r, 'i_e2', .4, 25.4, -.7, 3, o); quieto(r, 'i_e3', -12.8, 33.8, 1.5, 2, o); quieto(r, 'i_e4', 2.2, 31.4, -1.4, 6, o); quieto(r, 'i_e5', -1.4, 22.2, -.2, 7, o);
      },
      patio(r) {
        morto(r, 'i_g', 'zumbi', -4.7, 13.4, { skin: 6 }); r.use('i_guarda', -4.4, .5, 13.0, 'Ver o guarda', { rad: 1.5 }); r.trig('i_portao', -8, 15.2, 4, 18.2); r.item('i_lg1', 'ligadura', 3.3, .03, 6.6); const o = { ate: 'varanda' };
        quieto(r, 'i_p1', -7.2, 9.8, 2.2, 0, o); quieto(r, 'i_p2', 3.4, 14.0, 3.6, 3, o); quieto(r, 'i_p3', 5.4, 8.8, -1.2, 2, o); quieto(r, 'i_p4', -3.0, 5.0, .4, 7, o); quieto(r, 'i_p5', -10.8, 14.6, 1.2, 4, o); quieto(r, 'i_p6', 1.8, 4.0, 2.9, 6, o);
        r.enemy('i_v1', 'zumbi', -7, 8, { cond: 'varanda', st: 'wander', skin: 3 }).enemy('i_v2', 'mastim', -16, 12, { cond: 'varanda', st: 'wander' }); quieto(r, 'i_v3', -19.4, 4.2, 1.6, 0, { cond: 'varanda' });
      },
      estabulo(r) { r.item('i_man', 'manivela', -45.75, 1.30, -2.1); r.item('i_fr2', 'frasco', -28.5, .85, -1, 1); r.item('i_m1', 'mun9', -44.0, .78, -1.0, 8); r.enemy('i_cao', 'mastim', -34.2, -6.2, { st: 'fake', wake: 'i_man' }); quieto(r, 'i_s1', -39.6, -5.4, .3, 2); quieto(r, 'i_s2', -36.2, -2.6, 2.8, 3); },
      terreiro(r) { quieto(r, 'i_t1', -30.2, 5.4, -.6, 6); quieto(r, 'i_t2', -36.0, 4.0, 2.2, 0); quieto(r, 'i_t3', -41.4, 6.6, 1.4, 3); r.item('i_lg2', 'antisseptico', -30.5, .85, 1.0); },
      mata(r) { r.use('i_boca', -47.6, 1.2, -22.9, 'Entrar no túnel', { rad: 2.1 }); r.enemy('i_w1', 'zumbi', -50.6, -15.2, { st: 'wander', skin: 2 }).enemy('i_w2', 'mastim', -41.2, -20.6, { st: 'wander' }); },
    },
  },
  // ---------------------------------------------------------------- a mansão, meia hora depois
  mansao: {
    def: { start: { x: 0, z: -1.6, ry: 0 }, spawns: { porta: { x: 0, z: -1.4, ry: 0 } } },
    sala: { quarto1: { safe: 1, name: 'Quarto da Deolinda' }, segura: { safe: 0 } },
    portas: { m_seg: { lock: 'i_seg' }, m_q2: { lock: 'chave_servico' }, m_cave: { lock: 'i_cave' }, m_cd: { lock: 'i_desp' } },
    salas: {
      atrio(r) { r.item('i_at1', 'ligadura', r.x0 + 1.75, .02, M.Z(690) + .35); morto(r, 'i_a1', 'zumbi', -1.9, M.Z(538), { skin: 5 }); quieto(r, 'i_a2', 1.7, M.Z(560), 2.4, 5); quieto(r, 'i_a3', -1.6, M.Z(452), .4, 3); r.trig('i_t_atrio', r.x0, M.Z(470), r.x1, M.Z(560)); r.use('i_rel1', r.x0 + .3, 1.6, M.Z(500) + .75, 'Relógio de pé', { rad: 1.5 }); if (HUMOR.on) r.doc('i_livro', r.x1 - .40, .93, M.Z(505), -PI / 2 + .1); },
      salao(r) { r.doc('i_convite', M.X(100), .925, r.z1 - .3, .3); r.item('i_sa1', 'frasco', r.cx + .4, .775, M.Z(438) + .1, 2); quieto(r, 'i_s3', M.X(168), M.Z(404), 1.2, 0); quieto(r, 'i_s4', M.X(110), M.Z(330), -.6, 7); morto(r, 'i_s5', 'zumbi', M.X(176), M.Z(300), { skin: 5 }); },
      escada0(r) { r.trig('i_escada', r.x0, r.z1 - 2.4, r.x1, r.z1); r.trig('i_volta', r.x0, r.z1 - 2.6, r.x1, r.z1); r.use('i_hv', -2.2, 1, r.z1 - 1.9, 'Dr. Pancrácio', { rad: 1.6 }); },
      cozinha(r) { morto(r, 'i_rita', 'socorrista', M.X(478), M.Z(356), { ry: 2.6 }); r.item('i_saco', 'saco', M.X(462), .02, M.Z(366)); espera(r, 'i_cham'); r.use('i_ver_rita', M.X(474), .4, M.Z(360), 'Zulmira', { rad: 1.5 }); r.doc('i_rita', r.cx - .1, .775, M.Z(326), -.3); r.item('i_co1', 'antisseptico', M.X(452) + .4, .92, r.z0 + .3); r.item('i_co2', 'frasco', r.cx + .9, .77, M.Z(316), 1); r.enemy('i_c1', 'zumbi', M.X(510), M.Z(290), { st: 'fake', wake: 'i_saco', skin: 5 }).enemy('i_c2', 'zumbi', M.X(398), M.Z(268), { st: 'fake', wake: 'i_saco', skin: 4 }); },
      corredor(r) { // seis pessoas e nenhuma responde
        quieto(r, 'i_k1', r.cx - 1.0, -11.0, .2, 1); quieto(r, 'i_k2', r.cx + 1.5, -9.6, -.5, 3); quieto(r, 'i_k3', r.cx - .4, -7.0, .1, 5); quieto(r, 'i_k4', r.cx + .8, -5.6, 3.0, 4); quieto(r, 'i_k5', r.cx - 1.7, -4.2, .8, 7); quieto(r, 'i_k6', r.cx + .4, -2.0, -.3, 4); r.trig('i_t_corr', r.x0, r.z0, r.x1, r.z0 + 1.6); r.use('i_rel2', r.x0 + .3, 1.6, M.Z(660), 'Relógio de pé', { rad: 1.5 });
      },
      quarto1(r) { P.storage(r, 14.80, r.z1 - .36, PI); P.recorder(r, M.X(640), r.z1 - .32, PI, .925); r.use('gravar', M.X(640), 1, r.z1 - .4, 'Gravar'); r.use('arca', 14.80, .6, r.z1 - .4, 'Abrir a arca'); r.use('i_berco', M.X(738), .8, M.Z(250) + .3, 'Olhar para o berço'); r.use('i_roupeiro', M.X(700), 1.1, r.z1 - .6, 'Roupeiro'); r.doc('i_enf', r.x1 - .3, .925, M.Z(300) - .3, .8); r.item('i_q1', 'frasco', r.x0 + .42, .56, M.Z(346) + 1.3, 1); },
      wc(r) {
        r.onWall('n', M.X(950), 1.22, 0, h => { h.mat('paintmetal', {}, [.62, .64, .60]).box(.64, .74, .20, 0, 0, .10, { bev: .015 }).box(.56, .62, .02, 0, .06, .205, { bev: .006 }); h.mat('plastic', { nocast: 1 }, [.42, .04, .03]).box(.20, .06, .004, 0, .42, .217, { bev: 0 }).box(.06, .20, .004, 0, .35, .217, { bev: 0 }); h.mat('brass').box(.22, .055, .02, 0, .13, .22, { bev: .003 }); h.mat('steel', {}, [.5, .5, .5]); for (let i = 0; i < 4; i++) h.cyl(.016, .016, .03, -.069 + i * .046, .157, .215, { axis: 'z', seg: 12 }); });
        r.use('i_armario', M.X(950), 1.4, r.z0 + .5, 'Armário dos remédios', { rad: 1.6 }); r.doc('i_diario', M.X(1052) - .5, .02, M.Z(718), .4); r.enemy('i_w', 'zumbi', M.X(1008), M.Z(690), { st: 'fake', wake: 'ev:armario', skin: 7 });
      },
      quarto2(r) { r.item('i_q2', 'antisseptico', r.x0 + .42, .56, M.Z(614) + 1.3); r.item('i_q3', 'frasco', M.X(704), .8, r.z1 - .62, 1); },
      arquivo(r) { morto(r, 'i_ar1', 'zumbi', M.X(1020), M.Z(536), { skin: 5, ry: 1.2 }); r.item('i_pist', 'pistola', M.X(1008), .03, M.Z(548)); r.item('i_ar2', 'mun9', M.X(1000), .02, M.Z(500), 9); r.doc('i_tratador', M.X(1036) + .15, .768, M.Z(566), .5); r.doc('i_orfeu', M.X(935) + 1, 1.33, r.z1 - .3, .1); },
      escritorio(r) { r.doc('i_plano', r.cx + .2, .795, M.Z(320) + .1, .1); r.item('i_es1', 'mun9', M.X(1050) - .4, .02, M.Z(262), 8); r.item('i_es2', 'penso', r.cx - .3, .81, M.Z(320) - .2); },
      varanda(r) { r.item('i_va1', 'frasco', r.x1 - .6, .02, r.z0 + .5, 1); },
    },
  },
  // ---------------------------------------------------------------- a cave, pelo túnel
  cave: {
    def: { start: { x: 30.6, z: 11.66, ry: PI / 2 }, spawns: { tunel: { x: 30.6, z: 11.66, ry: PI / 2 } }, kinds: ['zumbi:0', 'zumbi:2', 'zumbi:3', 'socorrista', 'mastim'] },
    portas: { c_tun: { lock: 'manivela' }, c_esc: { lock: 'i_esc' }, c_lab: { lock: null }, c_cel: { lock: 'energia' } },
    salas: {
      tunel(r) { r.doc('i_tunel', r.x1 - 4.6, .02, r.cz + .3, 1.2); r.item('i_tu1', 'frasco', r.x0 + 4.2, .02, r.cz - .7, 2); },
      arena(r, g) {
        const x = 12.1; g.at(x, 0, r.z0, 0, () => { g.mat('paintmetal', { grime: 1 }, [.36, .42, .40]).box(.7, 1.05, .3, 0, 0, .15, { bev: .02 }); g.mat('plastic', {}, [.05, .05, .05]).box(.5, .34, .06, 0, 1.08, .16, { bev: .01 }); g.mat('plastic', { emis: 1, em: 2.4, nocast: 1 }, [.3, 1, .55], 0).box(.42, .26, .01, 0, 1.12, .195, { bev: 0 }); g.mat('steel').cyl(.045, .045, .05, -.16, .86, .3, { axis: 'z', seg: 16 }).cyl(.045, .045, .05, .16, .86, .3, { axis: 'z', seg: 16 }); g.solid(.7, 1.1, .3, 0, 0, .15); }); r.light('fire', x, 1.3, r.z0 + .5, [.3, 1, .55], .7, { s: .1 });
        r.use('i_consola', x, 1.2, r.z0 + .3, 'Consola do tratador', { rad: 1.5 }); r.trig('i_canil', r.x1 - 3.4, r.z0, r.x1 - .2, r.z1); morto(r, 'i_ar', 'zumbi', r.x0 + 7.4, r.z0 + 5.6, { skin: 6 }); r.item('i_an1', 'mun9', r.x1 - .6, .02, r.z1 - .6, 10); r.item('i_an2', 'penso', r.x1 - .6, .02, r.z0 + .6);
      },
      corredor(r) { r.trig('i_corr', r.x0, r.z1 - 2.6, r.x1, r.z1 - .5); quieto(r, 'i_x1', r.cx - .9, K.Z(540), .3, 0, { ate: 'mordida' }); quieto(r, 'i_x2', r.cx + 1.1, K.Z(486), 2.2, 3, { ate: 'mordida' }); r.item('i_cc1', 'antisseptico', r.x1 - .5, .82, K.Z(492) + .6); r.enemy('i_x3', 'socorrista', r.cx, K.Z(470), { cond: 'mordida', st: 'wander', path: [[r.cx - .4, K.Z(585)], [r.cx, K.Z(440)]] }); },
      gerador(r) { r.doc('i_celas', K.X(1500), .02, K.Z(410), .3); r.item('i_ge1', 'mun9', K.X(1464) - .2, .02, K.Z(400), 8); quieto(r, 'i_g1', r.cx + 1.4, K.Z(370), 2.4, 2); quieto(r, 'i_g2', r.x0 + 1.5, K.Z(300), 1.0, 4); r.enemy('i_g3', 'zumbi', r.cx - .6, K.Z(396), { cond: 'mordida', st: 'wander', skin: 7 }); },
      armazem(r) { r.use('i_caixote', K.X(1212), .5, K.Z(330), 'Esconder o fusível no caixote', { rad: 1.9 }); r.item('i_am1', 'kit', K.X(1210), .44, K.Z(248)); r.item('i_am2', 'incendiaria', K.X(1286), .93, K.Z(369)); quieto(r, 'i_m1', K.X(1246), K.Z(352), -.8, 3); r.enemy('i_m2', 'zumbi', K.X(1190), K.Z(286), { st: 'fake', wake: 'ev:caixote', skin: 6 }); },
      lab(r) { r.doc('i_saida', r.cx - .5, .775, K.Z(530) + .3, .3); P.recorder(r, r.cx + .95, K.Z(530) + .1, 0, .775); r.use('i_fita', r.cx + .95, 1, K.Z(530) + .1, 'Gravar uma fita para o QuimZé'); r.item('i_la1', 'frasco', r.cx + .1, .775, K.Z(530) - .3, 2); quieto(r, 'i_l1', K.X(1216), K.Z(576), 2.4, 0); r.enemy('i_l2', 'socorrista', K.X(1250), K.Z(480), { cond: 'mordida', st: 'wander' }); },
      celas(r) { const w = r.w / 3, zn = K.Z(442) + 2.75, zs = K.Z(622) - 2.05; r.enemy('i_z1', 'zumbi', r.x0 + .55 * w, r.z0 + 1.9, { st: 'idle', ry: 0, skin: 2, preso: 1 }).enemy('i_z2', 'zumbi', r.x0 + 1.55 * w, r.z0 + 1.9, { st: 'idle', ry: 0, skin: 3, preso: 1 }); r.trig('i_celas', r.x0 + .4, zn, r.x1, zs); r.use('i_cela', r.x0 + 2.5 * w, 1.3, zn - .1, 'Fechar-me na cela 3', { rad: 1.7 }); r.inesPos = [r.x0 + 2.5 * w, r.z0 + 1.7]; },
    },
  },
  // ---------------------------------------------------------------- segunda-feira, de madrugada: a voz do irmão vem da mata
  alva: {
    def: { start: { x: -47.3, z: -17.6, ry: .35 }, kinds: ['ines', 'carpideira', 'zumbi:0', 'zumbi:2', 'zumbi:3'] },
    salas: {
      terreiro(r) { quieto(r, 'a_t1', -32.4, 6.2, -.8, 0); quieto(r, 'a_t2', -39.4, 3.0, 1.9, 3); r.item('a_fr1', 'frasco', -30.0, .02, 3.4, 2); },
      patio(r) { r.enemy('a_cham', 'carpideira', -9.4, 8.6, { cond: 'i_paz', st: 'idle', ry: -1.2, cego: 1, quieto: 1, vozes: [['Isaura? Estás aí?', 2.4], ['Isaura, espera por mim.', 2.4]], quem: 'QuimZé?:' }); quieto(r, 'a_p1', -13.8, 12.4, 1.1, 2); quieto(r, 'a_p2', -5.6, 13.8, 2.6, 4); quieto(r, 'a_p3', 1.8, 9.4, -1.4, 7); },
      estrada(r) { quieto(r, 'a_e1', -9.8, 24.8, .6, 6); quieto(r, 'a_e2', -14.6, 32.6, 1.8, 0); r.item('a_lg1', 'ligadura', -4.2, .03, 30.2); },
    },
  },
};

export function comInes(id, def) {
  const pl = PLANO[id]; if (!pl) return def; Object.assign(def, pl.def); const fica = FICA[id] || [], so = (r, n) => function (i, ...a) { if (fica.includes(i)) Object.getPrototypeOf(r)[n].call(r, i, ...a); return r; };
  for (const d of def.rooms) {
    const b = d.build, q = pl.salas[d.id]; Object.assign(d, pl.sala?.[d.id]); if (!b && !q) continue;
    d.build = function (r, g, z) { r.item = r.doc = r.enemy = () => r; r.use = so(r, 'use'); r.trig = so(r, 'trig'); b?.call(r, r, g, z); for (const k of ['item', 'doc', 'enemy', 'use', 'trig']) delete r[k]; q?.(r, g, z); };
  }
  for (const d of def.doors) Object.assign(d, pl.portas?.[d.id]); return def;
}
