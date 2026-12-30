// Os dois últimos sítios: o memorial no largo, meses depois, e a sala da casa do pai com a lareira acesa.
import { P } from '../models/props.js';
import { Q } from '../models/quartel.js';
import { vila } from './vila.js';
import { desenha } from './casa.js';
import { D } from './draw.js';

const cala = def => { for (const d of def.rooms) { const b = d.build; if (b) d.build = function (r, g, z) { r.item = r.doc = r.enemy = r.use = r.trig = () => r; b.call(r, r, g, z); for (const k of ['item', 'doc', 'enemy', 'use', 'trig']) delete r[k]; d.mais?.(r, g); }; } return def; };
const so = (def, salas) => { def.rooms = def.rooms.filter(r => salas.includes(r.id)); def.doors = def.doors.filter(d => salas.includes(d.a) && salas.includes(d.b)); return def; };
// duzentas e doze pessoas, sempre as mesmas
const NP = 'Adelaide Albertina Alcino Amélia Américo Ana Aníbal António Armando Artur Augusto Aurora Avelino Beatriz Benjamim Benedita Camila Casimiro Carminda Celeste Custódio Delfina Diamantino Domingos Eduardo Elisa Emília Ermelinda Ernesto Etelvina Eugénia Fausto Felismina Fernanda Filomena Firmino Francisco Gertrudes Glória Gracinda Heliodoro Henriqueta Horácio Idalina Inácia Jacinto Jerónimo Joaquina Jorge Júlia Laurinda Leonor Lucinda Luís Manuel Marcelino Margarida Maximina Maurília Matilde Natália Narciso Olinda Orlando Palmira Pantaleão Petronilha Piedade Quitéria Raul Rosa Rui Salvador Serafim Silvina Sinforosa Teodoro Teresa Tranquilino Tibério Umbelina Valentim Vicente Virgínia Vítor Zita'.split(' '), AP = 'Abrantes Almeida Antunes Baptista Barros Borges Brito Caldeira Cardoso Carvalho Castanheira Correia Cunha Dias Esteves Falcão Faria Fonseca Freire Garcia Gomes Lages Lopes Macedo Marques Matos Meireles Mendes Monteiro Morais Moreira Mota Neves Nogueira Pacheco Pinheiro Pires Queirós Ramalho Rebelo Ribeiro Rocha Sampaio Saraiva Seabra Simões Teixeira Torres Valente Vaz'.split(' ');
const NOMES = (() => { const L = ['Zulmira Prazeres', 'Gervásio Pires', 'Tibúrcio Moura', 'Felisberto Seabra', 'P.ᵉ Hilário Vaz']; for (let i = 0; L.length < 211; i++) { const n = NP[i * 37 % NP.length] + ' ' + AP[(i * 17 + (i / 50 | 0) * 7) % AP.length]; if (!L.includes(n)) L.push(n); } L.sort((a, b) => a.localeCompare(b, 'pt')); L.push('Belmiro Vilhena', 'J. José Salgueiro'); return L; })();

export const memorial = () => {
  const def = so(vila('dia', 'memorial'), ['largo', 'rua']); Object.assign(def, { kinds: ['ines'], start: { x: 3, z: 10, ry: 0 }, spawns: {} }); const L = def.rooms.find(r => r.id === 'largo');
  L.mais = (r, g) => {
    g.at(0, 0, 4.4, 0, () => { g.mat('marble', { rough: .5 }, [.30, .32, .35]).box(4.6, .16, 1.3, 0, 0, .18, { bev: .02 }).box(4.4, .34, .34, 0, .16, .10, { bev: .015 }).box(4.2, 1.72, .22, 0, .16, -.10, { bev: .02 }); g.solid(4.6, 1.9, 1.0, 0, 0, .1); });
    P.sign(r, 's', 0, 0, 4.1, 1.32, D.nomes('VALDRAVA  ·  15 DE NOVEMBRO DE 1998', NOMES), { px: 2048, p: [0, 1.19, 4.415], ry: 0 });
    g.mat('paintmetal', {}, [.55, .08, .06]); for (const [x, z] of [[-1.5, 4.95], [1.1, 4.92], [1.75, 5.0], [-.6, 5.02]]) g.cyl(.045, .04, .11, x, .16, z, { seg: 12 }); for (const [x, z] of [[-1.5, 4.95], [1.1, 4.92], [1.75, 5.0], [-.6, 5.02]]) r.light('fire', x, .36, z, [1, .55, .22], .8, { s: .05 });
    g.mat('leaves', { nocast: 1 }, [1.5, 1.45, 1.3]); for (let i = 0; i < 26; i++) g.sphere(.035 + g.rnd() * .02, -1.05 + (g.rnd() - .5) * .5, .20 + g.rnd() * .10, 4.98 + (g.rnd() - .5) * .22, { seg: 7, seg2: 5 }); g.at(.2, .50, 4.55, .5, () => Q.capacete(g, 0, 0, 0, 0));
  }; return cala(def);
};
export const lar = () => {
  const def = so(desenha(1), ['sala', 'hall']); Object.assign(def, { id: 'lar', kinds: ['quimze'], storm: 0, wet: 0, start: { x: -3, z: 3, ry: 0 }, spawns: {} }); const s = def.rooms.find(r => r.id === 'sala');
  s.mais = r => { P.recorder(r, -5.2, 2.7, Math.PI, .44); r.light('fire', -5.4, .7, .7, [1, .52, .2], 7, { s: .3, glow: .03 }); }; return cala(def);
};
