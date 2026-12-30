// Cenário do menu: o campo do espantalho, com a mansão acesa ao fundo.
import { X } from '../models/fora.js';
import { mansaoFora, corpo } from './quinta.js';
import { arvoreMorta, poste, corvo, RAMO } from '../models/espantalho.js';

const alto = (x, z) => 4.6 * Math.exp(-(((x - 3) / 34) ** 2) - ((z + 74) / 26) ** 2);
export const ESP = { x: -1.72, z: -3.05 };
export const capa = () => ({
  id: 'capa', name: '', outdoor: 1, storm: 1, wet: 1, day: 0, sky: [.40, .50, .62], fog: [.085, .108, .140, .0125], moon: { d: [-.36, .60, -.72], c: [.80, .98, 1.2] }, ex: 1.75, capa: 1, start: { x: 0, z: 0, ry: 0 }, spawns: {}, models: [], kinds: ['mutante'], walk: () => false,
  rooms: [
    { id: 'campo', name: '', r: [-14, -26, 14, 5], h: 12, open: 1, noWall: ['n', 's', 'w', 'e'], edge: { n: 0, s: 0, w: 0, e: 0 }, floor: 'dirt', floorO: { tint: [.34, .32, .29], wet: 0 }, step: 'terra', lmSize: 512, lmDens: 12,
      build(r, g) {
        const rnd = () => g.rnd(); g.push(ESP.x, 0, ESP.z, .30, 0, 0); poste(g, rnd); g.push(RAMO[4][0] - .06, RAMO[4][1] + .055, RAMO[4][2], -.9); corvo(g); g.pop(); g.pop();
        arvoreMorta(g, 3.9, -7.4, 6.2, rnd); arvoreMorta(g, -7.6, -13, 7, rnd); arvoreMorta(g, 9.5, -17, 7.5, rnd);
        X.capim(r, -7, -8.5, 7, -1.9, 250, { t: [1.5, .92, .62] }); X.capim(r, -13, -25, 13, -8, 150, { t: [1.35, .88, .62] }); for (let i = 0; i < 9; i++) X.moita(r, -12 + i * 3 + rnd(), -12 - rnd() * 10, .8 + rnd() * .5, { k: 2 });
        g.mat('boards', {}, [.62, .60, .58]); for (let i = 0; i < 12; i++) { const x = -13 + i * 2.35, z = -10.4 - Math.sin(i) * .3; g.box(.11, 1.15 + rnd() * .2, .11, x, -.05, z, { rz: (rnd() - .5) * .2, bev: .01, rot: 1 }); if (i < 11 && i !== 6) for (const y of [.45, .85]) g.box(2.4, .10, .035, x + 1.17, y, z + .07, { rz: (rnd() - .5) * .08, bev: .008 }); }
      } },
    { id: 'fora', name: '', r: [-90, -130, 90, 40], sky: 1, pano: 1, build(r, g) {
      g.push(4, 4.3, -72, -.16); mansaoFora(g, { luz: 1 }); corpo(g, { luz: 1 }); X.telhado(g, -23.9, -8.5, -12.7, 0, 3.5, 2.1); g.pop(); g.solids.length = 0;
      g.mat('leaves', { nocast: 1, wscale: 2 }, [.34, .36, .34]); const N = 22; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = -88 + i * 8, b = a + 8, c = -118 + j * 7, d = c + 7; const P = [[a, alto(a, d) - .05, d], [b, alto(b, d) - .05, d], [b, alto(b, c) - .05, c], [a, alto(a, c) - .05, c]]; g.poly(P, P.map(q => [q[0] * .4, -q[2] * .4])); }
      X.floresta(r, 2, -52, 62, 13, { t: [.30, .34, .36], ax: 1.1 }); for (let i = 0; i < 16; i++) { const a = g.rnd() * 6.283, x = 4 + Math.cos(a) * (20 + g.rnd() * 16), z = -66 + Math.sin(a) * (18 + g.rnd() * 10); if (z > -46 && Math.abs(x - 4) < 15) continue; g.push(0, alto(x, z), 0); X.arvore(r, x, z, 7 + g.rnd() * 4, { nb: 6, dens: 3, leaf: .8, solid: 0, t: [[.36, .38, .32], [.4, .34, .26]][i % 2] }); g.pop(); } } },
  ],
  doors: [],
});
