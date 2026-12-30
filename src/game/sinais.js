// Objectos bem à vista: cada coisa que se apanha tem um brilho que cintila, e ao perto um sinal no ecrã com o que é.
import * as THREE from 'three';
import { G } from '../gfx/materials.js';
import { AU } from './audio.js';

const N = 64, QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);
const TIPO = { mun9: 'mun', cartuchos: 'mun', polvora_a: 'mun', polvora_b: 'mun', pistola: 'arma', espingarda: 'arma', incendiaria: 'fogo', frasco: 'fogo', ligadura: 'cura', antisseptico: 'cura', penso: 'cura', kit: 'cura', relogio: 'hora', silenciador: 'peca', mira: 'peca', carregador: 'peca', coronha: 'peca', cartucheira: 'peca', estrangulador: 'peca' };
export const tipo = i => i.t === 'doc' ? 'doc' : TIPO[i.k] || 'chave';
const COR = { mun: [1, .70, .24], arma: [1, .42, .16], fogo: [1, .42, .16], cura: [.36, 1, .46], hora: [1, .85, .5], peca: [1, .42, .16], doc: [.62, .84, 1], chave: [1, .86, .40] };
const SVG = {
  mun: '<path d="M16 4c3 4 4 7 4 11v10h-8V15c0-4 1-7 4-11zM11 27h10v2H11z"/>', arma: '<path d="M4 9h23v6H17l-1 4h-4l-2 8H5l2-10H4z"/>', fogo: '<path d="M16 4c1 6 7 8 7 15a7 7 0 0 1-14 0c0-3 2-5 3-7 1 2 2 3 3 3 2-3 0-7 1-11z"/>', cura: '<path d="M13 5h6v8h8v6h-8v8h-6v-8H5v-6h8z"/>',
  hora: '<path fill="none" stroke="currentColor" stroke-width="2.6" d="M16 7a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM16 11v6l4 3M13 4h6"/>', peca: '<path d="M14 4h4l.6 3.2 2.6 1.1 2.7-1.9 2.8 2.8-1.9 2.7 1.1 2.6 3.1.5v4l-3.1.6-1.1 2.6 1.9 2.7-2.8 2.8-2.7-1.9-2.6 1.1L18 29h-4l-.6-3.1-2.6-1.1-2.7 1.9-2.8-2.8 1.9-2.7L6.1 18.6 3 18v-4l3.1-.5 1.1-2.6-1.9-2.7 2.8-2.8 2.7 1.9 2.6-1.100zM16 12a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" fill-rule="evenodd"/>',
  doc: '<path d="M7 4h12l6 6v18H7zM11 13h10v2H11zM11 18h10v2H11zM11 23h7v2h-7z" fill-rule="evenodd"/>', chave: '<path d="M10 5a6 6 0 0 1 5.6 8.200L28 25.600V28h-5v-3h-3v-3h-3l-3.2-3.400A6 6 0 1 1 10 5zm-1 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" fill-rule="evenodd"/>',
};
const _v = new THREE.Vector3(), _b = new THREE.Box3();

export class Sinais {
  constructor(game, scene) {
    this.g = game; this.t = 0; this.L = []; const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(QUAD, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const mk = k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.p = mk('p'); this.c = mk('c'); g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { uTime: G.uTime, uK: { value: game.zone?.day ? 1.7 : 1 } },
      vertexShader: `attribute vec4 p,c;uniform float uTime,uK;varying vec2 q;varying vec4 vC;varying float vF;void main(){q=position.xy;float z,s,a;vec4 v;if(c.a>.5){float y=q.y*.5+.5;v=viewMatrix*vec4(p.xyz+vec3(0.,y*.60,0.),1.);z=-v.z;v.x+=q.x*(.030+z*.006);a=.26;}
else{v=viewMatrix*vec4(p.xyz,1.);z=-v.z;s=max(.155,z*.034);v.xyz-=normalize(v.xyz)*min(.13,z*.2);v.xy+=q*s;a=1.;}
float t=fract(uTime*.38+p.w);vF=smoothstep(0.,.09,t)*smoothstep(.42,.09,t);a*=uK*smoothstep(17.,10.,z)*smoothstep(.30,.75,z);vC=vec4(c.rgb*a,c.a);gl_Position=projectionMatrix*v;}`,
      fragmentShader: `varying vec2 q;varying vec4 vC;varying float vF;void main(){float r=length(q),a;if(vC.a>.5){float y=q.y*.5+.5;a=exp(-q.x*q.x*7.)*pow(1.-y,1.5)*(.55+.45*vF);}
else{if(r>1.)discard;vec2 d=abs(q);float e=exp(-d.x*30.)*exp(-d.y*3.2)+exp(-d.y*30.)*exp(-d.x*3.2);a=(exp(-r*r*5.)*.20+exp(-r*r*46.)*.75)*(.75+.6*vF)+e*(.30+1.5*vF);a*=smoothstep(1.,.72,r);}
gl_FragColor=vec4(mix(vC.rgb,vec3(dot(vC.rgb,vec3(.5))),vF*.30)*a,0.);}` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 16; this.mesh.visible = false; scene.add(this.mesh);
    const box = document.getElementById('marcas'); box.innerHTML = ''; this.M = Array.from({ length: 6 }, () => { const e = document.createElement('i'); e.innerHTML = '<svg viewBox="0 0 32 32"></svg>'; box.append(e); return { e, i: null, k: 0 }; });
  }
  // ponto do brilho: por cima do meio do modelo
  static ponto(i) { const m = i.m; m.updateMatrixWorld(true); _b.makeEmpty(); m.traverse(o => { if (o.isMesh) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); _b.union(b); } }); i.c = [(_b.min.x + _b.max.x) / 2, _b.max.y + .025, (_b.min.z + _b.max.z) / 2]; }
  salas() { const g = this.g, R = new Set([g.room]); for (const d of g.room?.doors || []) if (d.open > .5 || !d.leaves.length) { const o = d.other(g.room); if (o) R.add(o); } return R; }
  junta() { // o que está à vista, do mais perto para o mais longe
    const g = this.g, S = g.S, cam = g.pl.cam.position, L = this.L; L.length = 0; const vis = g.zone.vis; for (const r of g.zone.rooms) { if (vis && !vis.has(r)) continue; for (const i of r.inter) { if (i.t === 'use' || !i.m || S.taken[i.id] || i.cond && !S.flags[i.cond]) continue; if (!i.c) Sinais.ponto(i); const d = Math.hypot(i.c[0] - cam.x, i.c[1] - cam.y, i.c[2] - cam.z); if (d < 17) L.push([d, i, r]); } } L.sort((a, b) => a[0] - b[0]);
    const P = this.p.array, C = this.c.array; let n = 0; for (const [, i, r] of L) { const c = COR[tipo(i)], ph = (i.c[0] * .37 + i.c[2] * .61) % 1; const poe = f => { if (n >= N) return; const j = n++ * 4; P[j] = i.c[0]; P[j + 1] = f ? i.c[1] - .02 : i.c[1]; P[j + 2] = i.c[2]; P[j + 3] = ph; C[j] = c[0]; C[j + 1] = c[1]; C[j + 2] = c[2]; C[j + 3] = f; }; poe(0); if (i.c[1] - g.zone.groundY(i.x, i.z) < .42) poe(1); void r; } this.mesh.geometry.instanceCount = n; this.p.needsUpdate = this.c.needsUpdate = true; this.n = n;
  }
  livre(i) { // nada entre os olhos e o objecto, a não ser o móvel onde está
    const o = this.g.pl.cam.position, d = _v.set(i.c[0] - o.x, i.c[1] - o.y, i.c[2] - o.z), l = d.length(); d.multiplyScalar(1 / l); const h = this.g.zone.ray(o, d, l - .05, {}); return !h || h.t > l - .75;
  }
  update(dt) {
    const g = this.g, op = g.opt.real; if (!op || this.off) { this.cala(); return; } this.t -= dt; if (this.t <= 0) { this.t = .16; this.junta(); this.escolhe(op); } this.mesh.visible = this.n > 0;
    const cam = g.pl.cam, W = g.W, H = g.H; for (const m of this.M) { const alvo = m.i ? 1 : 0; m.k += (alvo - m.k) * Math.min(1, dt * 9); if (m.k < .02 && !m.i) { if (m.on) { m.e.style.opacity = 0; m.on = 0; m.u = null; } continue; } const i = m.i || m.u; if (!i) continue; m.u = i; m.on = 1; _v.set(i.c[0], i.c[1] + .05, i.c[2]).project(cam); if (_v.z > 1) { m.e.style.opacity = 0; continue; } const uso = g.use === i; m.e.classList.toggle('on', uso); m.e.style.opacity = (m.k * (uso ? 1 : .82)).toFixed(2); m.e.style.transform = `translate(${((_v.x * .5 + .5) * W).toFixed(1)}px,${((.5 - _v.y * .5) * H).toFixed(1)}px)`; }
  }
  escolhe(op) { // até seis sinais, só ao perto, à frente e sem parede no meio
    const g = this.g, R = this.salas(), cam = g.pl.cam, F = []; if (op > 1 && !g.pl.dead) for (const [d, i, r] of this.L) { if (d > 5.2 || F.length >= 6) break; if (!R.has(r)) continue; _v.set(...i.c).project(cam); if (_v.z > 1 || Math.abs(_v.x) > .98 || Math.abs(_v.y) > .98) continue; if (g.use !== i && !this.livre(i)) continue; F.push(i); }
    const V = g.S.seen || (g.S.seen = {}); for (const i of F) if (!V[i.id]) { V[i.id] = 1; if (g.mode === 'play' && !i.drop) AU.play('ui2', { v: .10, r: 1.7 }); }
    for (const m of this.M) if (m.i && !F.includes(m.i)) m.i = null; for (const i of F) { if (this.M.some(m => m.i === i)) continue; const m = this.M.find(m => m.u === i) || this.M.find(m => !m.i && !m.on) || this.M.find(m => !m.i); if (!m) break; m.i = m.u = i; const k = tipo(i); m.e.className = k; m.e.firstChild.innerHTML = SVG[k]; }
  }
  cala() { this.mesh.visible = false; for (const m of this.M) { m.i = m.u = null; m.k = 0; m.on = 0; m.e.style.opacity = 0; } }
  dispose() { this.cala(); this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
