// falas gravadas: cada legenda tem a sua voz; sem gravação, fica só a legenda
import { modelo } from '../util.js';
import { AU } from './audio.js';
import { INDICE } from './falas_idx.js';
const enc = new TextEncoder(), chave = s => { let a = 2166136261 >>> 0; for (const c of enc.encode(s)) { a ^= c; a = Math.imul(a, 16777619) >>> 0; } return a.toString(36); };
const FITAS = {}, IDX = {}; for (const p in INDICE) { const M = IDX[p] = new Map(); let o = 0; for (const e of INDICE[p].split(';')) { const [k, n, d] = e.split(','); M.set(k, { p, o, n: +n, d: d / 100 }); o += +n; } }
export const FALA = {
  v: 1, fita: 'q', quem: null, nivel: 0, _n: 0, _s: null, _c: new Map(),
  carrega(p) { this.fita = p; return FITAS[p] ||= modelo(new URL('../../assets/som/falas_' + p, import.meta.url)).then(b => (FITAS[p].b = b)).catch(e => { console.warn('falas indisponíveis', e); delete FITAS[p]; }); },
  acha(t, who) { // legenda inteira ou, se o fim muda de jogo para jogo, a primeira frase
    const M = IDX[this.fita], w = (who || (this.fita === 'i' ? 'Isaura' : 'QuimZé')).replace(/:$/, ''); return M?.get(chave(w + '|' + t)) || M?.get(chave(w + '|' + t.split('. ')[0] + '.')) || null;
  },
  dura(t, who) { return this.v > 0 && AU.ready && FITAS[this.fita]?.b ? this.acha(t, who)?.d || 0 : 0; }, // segundos de voz, 0 se não a há
  async som(e) { const k = e.p + e.o; let b = this._c.get(k); if (!b) { b = await new Promise((ok, no) => { const p = AU.ctx.decodeAudioData(FITAS[e.p].b.slice(e.o, e.o + e.n), ok, no); p?.catch?.(no); }); this._c.set(k, b); if (this._c.size > 8) this._c.delete(this._c.keys().next().value); } return b; },
  prepara(t, who) { if (this.dura(t, who)) this.som(this.acha(t, who)).catch(() => { }); }, // a seguinte já fica pronta
  diz(t, who, pos) { // com posição, a voz vem desse sítio
    this.cala(); const d = this.dura(t, who); if (!d) return 0; const n = this._n; this.som(this.acha(t, who)).then(b => { if (n !== this._n) return; this.quem = who ? who.replace(/:$/, '') : null; this._b = b; this._a = b.getChannelData(0); this._o = 0; this._s = 1; this.pos = pos || null; if (!this.parado) this.toca(0); }).catch(e => console.warn('fala', e)); return d;
  },
  toca(o) { const c = AU.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this._b; if (this.pos) { const P = c.createPanner(), q = this.pos; P.panningModel = 'equalpower'; P.distanceModel = 'inverse'; P.refDistance = 3.2; P.rolloffFactor = 1; if (P.positionX) { P.positionX.value = q.x; P.positionY.value = q.y ?? 1.5; P.positionZ.value = q.z; } else P.setPosition(q.x, q.y ?? 1.5, q.z); s.connect(g).connect(P).connect(AU.voz); } else s.connect(g).connect(AU.voz); if (this.quem && !/rádio|Rádio|Alti/.test(this.quem)) { const r = c.createGain(); r.gain.value = .45; g.connect(r).connect(AU.rev); } s.onended = () => { if (this._s?.s === s) { this._s = null; this.quem = null; this.nivel = 0; AU.baixa(false); } }; s.start(0, o); this._s = { s, g, t: c.currentTime - o }; AU.baixa(true); },
  corta() { const h = this._s; if (h?.s) { h.s.onended = null; const t = AU.ctx.currentTime; h.g.gain.setTargetAtTime(0, t, .03); try { h.s.stop(t + .15); } catch { /* já parou */ } } return h; },
  cala() { this._n++; const h = this.corta(); this._s = null; this.quem = null; this.nivel = 0; if (h) AU.baixa(false); },
  pausa(on) { if (!!this.parado === on) return; this.parado = on; const h = this._s; if (!h) return; if (on) { if (h.s) this._o = AU.ctx.currentTime - h.t; this.corta(); this._s = 1; this.nivel = 0; AU.baixa(false); } else if (this._o < this._b.duration - .05) this.toca(this._o); else this.cala(); },
  tick(dt, modo) { // altura da voz neste instante: mexe a boca de quem fala
    this.pausa(modo === 'pause'); const h = this._s; if (!h?.s) { this.nivel = 0; return; } const F = this._b.sampleRate, i = Math.max(0, (AU.ctx.currentTime - h.t) * F | 0), a = this._a, N = F * .035 | 0; let e = 0; for (let j = i; j < Math.min(a.length, i + N); j += 6) e += a[j] * a[j]; const v = Math.min(1, Math.sqrt(e / N * 6) * 4.6); this.nivel += (v - this.nivel) * Math.min(1, dt * (v > this.nivel ? 26 : 15));
  },
};
