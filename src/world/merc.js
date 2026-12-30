// Mercenários: três sítios da campanha, sem portas trancadas, sem enigmas e com o relógio a contar.
import { P } from '../models/props.js';
const TUDO = { q_port: { open: 1, lock: null } };
export const ARENAS = {
  noite: { n: 'Quinta', d: 'Pátio, estábulo e jardim.', start: { x: -3, z: 12, ry: 0 }, salas: ['patio', 'terreiro', 'estabulo', 'casa', 'jardim', 'estufa', 'lado'], fecha: { q_l2: { lock: 'merc' }, q_port: { lock: 'merc', open: 0 }, q_ptt: { open: 1, lock: null }, q_jar: { open: 1, lock: null }, q_nor: { lock: 'merc' } }, kinds: ['zumbi:0', 'zumbi:1', 'zumbi:2', 'zumbi:3', 'mastim', 'mutante'],
    horas: [[-36, -4.5], [-18, -4.6], [37, -8], [-49.5, 4], [40, 6], [16, -8]], caixas: [[-20.8, 1.2], [10.6, 2.0], [-30, 7.6], [22, 12]] },
  vila: { n: 'Vila de Valdrava', d: 'Largo, igreja, café e escola.', start: { x: 0, z: 9, ry: 0 }, salas: ['largo', 'rua', 'recreio', 'cafe', 'cozinha', 'quintal', 'cemiterio', 'igreja', 'sacristia', 'cabides', 'sala', 'estudio'], fecha: {}, kinds: ['zumbi:0', 'zumbi:1', 'zumbi:2', 'zumbi:3', 'mastim', 'mutante'],
    horas: [[0, -28.6], [30, -9], [-38, -3], [24.2, -1.2], [-24, 7], [0, 33]], caixas: [[-11.6, 9.8], [11.4, -8.6], [28.6, 3.8], [-2.8, 16]] },
  cave: { n: 'Laboratórios', d: 'Corredores curtos, sem saída.', start: { x: 0, z: 0, ry: 0, sala: 'corredor' }, salas: ['corredor', 'lab', 'armazem', 'gerador', 'celas', 'arena'], fecha: { c_esc: { lock: 'merc' }, c_tun: { lock: 'merc' } }, kinds: ['zumbi:0', 'zumbi:1', 'zumbi:2', 'zumbi:3', 'socorrista', 'mutante'],
    horas: ['lab', 'armazem', 'gerador', 'celas', 'arena', 'arena'], caixas: ['corredor', 'gerador', 'arena', 'lab'] },
};
export function comMerc(id, def) {
  const A = ARENAS[id]; def.start = A.start; def.kinds = A.kinds; def.stairs = null;
  for (const d of def.rooms) { d.safe = 0; const b = d.build; if (b) d.build = function (r, g, z) { r.item = r.doc = r.enemy = r.use = r.trig = () => r; b.call(r, r, g, z); for (const k of ['item', 'doc', 'enemy', 'use', 'trig']) delete r[k]; }; }
  for (const d of def.doors) { d.lock = null; Object.assign(d, TUDO[d.id], A.fecha[d.id]); }
  return def;
}
void P;
