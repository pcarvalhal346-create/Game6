// Instalar no telemóvel e jogar sem internet. O sw.js guarda os ficheiros; aqui trata-se do ecrã, do progresso e das versões novas.
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const iphone = () => navigator.standalone !== undefined && navigator.maxTouchPoints > 0;
export const APP = {
  // só no endereço próprio do jogo: dentro de outra página não se pode instalar
  pode: 'serviceWorker' in navigator && isSecureContext && window.top === window && (!/^(localhost|127\.)/.test(location.hostname) || /[?&]sw=1/.test(location.search)),
  app: navigator.standalone === true || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches,
  pc: -1, feito: 0, corre: 0, novo: null, mb: 40, ouve: new Set(),
  diz() { for (const f of this.ouve) f(); },
  async arranca(g) {
    this.g = g; g.app = this; if (!this.pode) return; for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { this.mexeu = 1; }, { capture: true, once: true });
    navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'recarrega') { if (this.trocar || this.sossego()) location.reload(); } else if (e.data === 'trocar?') e.ports[0].postMessage(this.sossego() ? 'sim' : 'nao'); }); navigator.serviceWorker.startMessages?.();
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.pede = e; this.diz(); }); addEventListener('appinstalled', () => { this.pede = null; this.baixa(); });
    try {
      const tinha = !!navigator.serviceWorker.controller; const r = this.reg = await navigator.serviceWorker.register('sw.js'); let com = tinha; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!com) { com = true; return; } const f = () => { if (this.trocar || this.sossego() || this.g.mode === 'menu') location.reload(); else setTimeout(f, 3000); }; f(); }); // a meio do jogo, espera-se pelo menu
      const ve = w => { if (!w) return; const f = () => { if (w.state === 'installed' && navigator.serviceWorker.controller) { this.novo = w; if (this.sossego()) this.actualiza(); else this.diz(); } }; f(); w.addEventListener('statechange', f); }; ve(r.waiting); ve(r.installing); r.addEventListener('updatefound', () => ve(r.installing)); if (tinha) r.update().catch(() => { }); // já, sem esperar que o navegador se lembre
      await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(ok => { navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }); setTimeout(ok, 4000); }); await this.estado(); if (this.app && !this.feito && !navigator.connection?.saveData) this.baixa();
    } catch (e) { this.pode = false; console.warn('sem modo offline:', e.message); } this.diz();
  },
  guardado() { return !!(this.pode && navigator.serviceWorker.controller); }, // o jogo veio do que está guardado: convém ver logo se há versão nova
  sossego() { return this.g.mode === 'boot' || !this.mexeu || !!this.g.lost; }, // ainda a abrir, ninguém mexeu, ou a imagem perdeu-se: pode recarregar sem estragar nada
  async recarrega() { // com a versão mais recente, se houver rede para a ir buscar
    try { await Promise.race([this.reg?.update(), new Promise(ok => setTimeout(ok, 2500))]); } catch { /* sem rede: recarrega a que há */ }
    this.trocar = 1; const vem = this.reg?.installing || this.reg?.waiting; if (this.novo) this.actualiza(); setTimeout(() => location.reload(), vem ? 9000 : 0); // se vem aí uma versão nova, a página recarrega-se assim que ela entrar
  },
  actualiza() { this.trocar = 1; this.novo?.postMessage('troca'); this.diz(); },
  estado() { return new Promise((ok, mau) => { const w = navigator.serviceWorker.controller; if (!w) return mau(new Error('por activar')); const c = new MessageChannel(); const t = setTimeout(() => mau(new Error('sem resposta')), 15000); c.port1.onmessage = e => { clearTimeout(t); const d = e.data; this.lista = d.falta; this.total = d.total; this.mb = Math.round(d.total / 1024); this.feito = d.falta.length ? 0 : 1; this.pc = Math.floor(100 * (1 - d.falta.reduce((a, q) => a + q[1], 0) / d.total)); ok(d); }; w.postMessage('estado', [c.port2]); }); },
  async baixa() {
    if (this.corre || this.feito || !this.pode) return; this.corre = 1; this.erro = 0; this.diz(); try { navigator.storage?.persist?.(); await this.estado(); const L = [...this.lista]; let ja = this.total - L.reduce((a, q) => a + q[1], 0); const espera = () => new Promise(ok => setTimeout(ok, 400));
      const um = async () => { for (let q; q = L.shift();) { while (this.g.mode === 'load' || this.g.mode === 'boot') await espera(); const r = await fetch(q[0]); if (!r.ok) throw new Error(q[0]); await r.arrayBuffer(); ja += q[1]; const p = Math.min(99, Math.floor(100 * ja / this.total)); if (p !== this.pc) { this.pc = p; this.diz(); } } }; await Promise.all([um(), um(), um()]);
      for (let i = 0; i < 8 && !this.feito; i++) { await espera(); await this.estado(); } if (this.feito) this.g.ui.toast('Jogo guardado', null, this.g.mode === 'play' ? 'Já funciona sem internet.' : ''); else this.erro = 1;
    } catch (e) { this.erro = 1; console.warn('guardar para jogar sem internet:', e.message); } this.corre = 0; this.diz();
  },
  frase() { return this.feito ? 'Guardado. Funciona sem internet.' : this.corre ? `A guardar para jogar sem internet: ${Math.max(0, this.pc)}%` : this.erro ? 'Não acabou de guardar. Toca para tentar outra vez.' : ''; },
  // botão discreto no canto do menu
  canto(ui, m) {
    const b = ui.B('', () => { if (this.novo) this.actualiza(); else if (this.app && !this.corre && !this.feito) this.baixa(); else this.painel(ui); }, 'instala'); m.append(b); const f = () => { if (!b.isConnected && b._v) { this.ouve.delete(f); return; } b._v = 1; const t = !this.pode ? '' : this.novo ? (this.trocar ? 'A actualizar' : 'Versão nova. Tocar para actualizar') : this.app ? (this.feito ? '' : this.frase() || 'Guardar para jogar sem internet') : this.corre ? this.frase() : matchMedia('(pointer:coarse)').matches ? 'Instalar no telemóvel' : this.pede ? 'Instalar no computador' : ''; b.textContent = t; b.style.display = t ? '' : 'none'; }; this.ouve.add(f); setTimeout(f);
  },
  painel(ui) {
    const pc = !matchMedia('(pointer:coarse)').matches, p = el('div', 'panel insta', `<h2>Instalar no ${pc ? 'computador' : 'telemóvel'}</h2>`), passos = pc ? ['No Chrome ou no Edge, carrega no ícone de instalar, à direita na barra de endereço, ou no botão Instalar aqui em baixo, se aparecer.', `Abre o jogo pelo ícone novo. Quando acabar de guardar (${this.mb} MB), joga-se sem internet.`] : iphone() ? ['Toca em <b>Partilhar</b>, o quadrado com a seta para cima. Se não o vires, está no botão dos três pontos.', 'Escolhe <b>Adicionar ao ecrã principal</b> e confirma.', 'Abre o jogo pelo ícone novo. Fica em ecrã inteiro, sem as barras do Safari.', `À primeira vez, deixa-o no menu com Wi‑Fi até acabar de guardar (${this.mb} MB). Depois joga-se sem internet.`] : ['No menu do navegador, escolhe <b>Instalar</b> ou <b>Adicionar ao ecrã principal</b>.', `Abre pelo ícone novo e espera que acabe de guardar (${this.mb} MB). Depois joga-se sem internet.`];
    if (!this.pode) p.append(el('p', '', 'Aqui não dá para instalar: o jogo está dentro de outra página. Abre-o no endereço próprio dele.')); else if (this.app) p.append(el('p', '', 'Já está instalado.')); else p.append(el('ol', '', passos.map(t => `<li>${t}</li>`).join('')), el('p', 'aviso', iphone() ? 'Instala antes de começares a jogar: as gravações feitas no Safari não passam para o ícone.' : ''));
    const e = el('p', 'est'), r = el('div', 'row'), g = ui.B('Guardar agora', () => this.baixa()), i = ui.B('Instalar', async () => { const q = this.pede; this.pede = null; await q?.prompt(); this.diz(); }), f = () => { if (!p.isConnected && p._v) { this.ouve.delete(f); return; } p._v = 1; e.textContent = this.pode ? this.frase() : ''; g.style.display = this.pode && !this.feito && !this.corre && (this.app || !iphone()) ? '' : 'none'; i.style.display = this.pede ? '' : 'none'; }; r.append(i, g, ui.B('Voltar', () => ui.modal(null))); p.append(e, r); this.ouve.add(f); setTimeout(f); ui.modal(p);
  }
};
