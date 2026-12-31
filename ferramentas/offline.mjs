// Escreve em sw.js a lista dos ficheiros do jogo e a marca de cada um. Correr depois de mexer em qualquer ficheiro:
//   node ferramentas/offline.mjs            actualiza sw.js
//   node ferramentas/offline.mjs --verifica  só diz se sw.js está em dia (sai com erro se não estiver)
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..'), F = {}; let total = 0;
const anda = d => { for (const n of readdirSync(join(raiz, d)).sort()) { const p = d ? d + '/' + n : n, s = statSync(join(raiz, p)); if (s.isDirectory()) anda(p); else if (!n.startsWith('.') && !n.endsWith('.md')) poe(p); } };
const poe = p => { const b = readFileSync(join(raiz, p)); F[p] = [createHash('sha256').update(b).digest('hex').slice(0, 12), Math.ceil(b.length / 1024)]; total += b.length; };
for (const p of ['index.html', 'manifest.json', 'style.css']) poe(p); for (const d of ['assets', 'src', 'vendor']) anda(d);
// a marca que o jogo mostra no ecrã: a de todos os ficheiros menos o que a guarda
const vp = 'src/versao.js', marca = createHash('sha256').update(JSON.stringify({ ...F, [vp]: 0 })).digest('hex').slice(0, 6), vt = `// escrito por ferramentas/offline.mjs\nexport const VERSAO = '${marca}';\n`, vv = readFileSync(join(raiz, vp), 'utf8');
if (vv !== vt) { if (process.argv.includes('--verifica')) { console.error('versao.js desactualizado: corre node ferramentas/offline.mjs'); process.exit(1); } writeFileSync(join(raiz, vp), vt); total -= Buffer.byteLength(vv); poe(vp); }
const V = createHash('sha256').update(JSON.stringify(F)).digest('hex').slice(0, 10), sw = join(raiz, 'sw.js'), velho = readFileSync(sw, 'utf8');
const novo = velho.replace(/\/\* lista \*\/[\s\S]*?\/\* fim \*\//, () => `/* lista */ const V = '${V}', F = {\n${Object.entries(F).map(([p, q]) => `  ${JSON.stringify(p)}: ${JSON.stringify(q)}`).join(',\n')}\n}; /* fim */`);
if (process.argv.includes('--verifica')) { if (novo !== velho) { console.error('sw.js desactualizado: corre node ferramentas/offline.mjs'); process.exit(1); } console.log('sw.js em dia', V); }
else { writeFileSync(sw, novo); console.log(`${V}: ${Object.keys(F).length} ficheiros, ${(total / 1048576).toFixed(1)} MB`); }
