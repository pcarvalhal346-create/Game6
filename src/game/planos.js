// Ajudas para enquadrar planos: cabeça, ponto à volta de um actor, câmara de vigilância e títulos.
import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const head = (a, up = .08) => { const p = V(); a.B.head.getWorldPosition(p); return [p.x, p.y + up, p.z]; };
export const at = (a, d, h, ang = 0) => { const p = a.root.position, r = a.root.rotation.y + ang; return [p.x + Math.sin(r) * d, p.y + h, p.z + Math.cos(r) * d]; }; // ponto à volta de um actor (0 = à frente)
// câmara de vigilância: canto alto da sala, grande angular, a rodar devagar
export const vig = (nome, a, la, lb, o = {}) => ({ tv: nome, a, la, lb, f: 66, hand: 0, col: 0, dof: 0, lin: 1, ex: 1.5, ...o });
export const LOGO = '<img src=assets/logo.webp alt=UNSUNG>';
export const title = (c, t, s) => c.g.ui.place(t, s);
