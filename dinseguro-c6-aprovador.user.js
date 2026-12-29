// ==UserScript==
// @name         Dinseguro - C6 aprovador (análise Corban)
// @namespace    dinseguro
// @version      1.0
// @description  Só no Chrome do usuário APROVADOR do C6: aprova sozinho o que cai em ANALISE CORBAN (portabilidade e refin de qualquer valor; empréstimo novo até R$ 30 mil). Baixa sempre a versão mais nova do robô no GitHub.
// @updateURL    https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/main/dinseguro-c6-aprovador.user.js
// @downloadURL  https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/main/dinseguro-c6-aprovador.user.js
// @match        https://c6.c6consig.com.br/*
// @run-at       document-start
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      raw.githubusercontent.com
// @connect      dinseguro-zap.dinseguro.workers.dev
// ==/UserScript==

/* Carregador do C6 APROVADOR — Stefany 28/12/2026 21:17 "vamos padronizar isso aí para ser feito automático".
   O robô mora em c6-aprovador.js (as regras estão explicadas lá). Este arquivo só: (1) guarda os avisos do C6, para a janelinha de OK não travar a aba;
   (2) anota quando alguém usa o teclado ou o mouse, para o robô esperar; (3) entra no C6 quando a sessão cai; (4) baixa o robô e liga, numa aba só.
   ⚠️ Não instalar no Chrome do atendimento: lá o usuário é o que digita, e ele não pode aprovar (se instalar, este script percebe e não liga). */
(function () {
  'use strict';
  if (window.top !== window) return;
  const UW = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window, MIN = 60000;
  const ss = { get: k => { try { return UW.sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { UW.sessionStorage.setItem(k, v); } catch (e) {} } };
  const anota = m => { try { const L = GM_getValue('diario', []) || []; L.push({ t: Date.now(), m }); GM_setValue('diario', L.slice(-200)); } catch (e) {} };

  /* (1) avisos: guarda em vez de abrir a janela que congela a aba ("O registro está sendo utilizado…", "já conectado em outra estação") */
  try { const g = m => { try { const L = JSON.parse(ss.get('c6ap_av') || '[]'); L.push({ t: Date.now(), m: String(m == null ? '' : m).slice(0, 300) }); ss.set('c6ap_av', JSON.stringify(L.slice(-10))); } catch (e) {} }; UW.alert = m => { g(m); }; UW.confirm = m => { g(m); return true; }; } catch (e) {}

  /* (2) gente usando a aba */
  for (const n of ['keydown', 'mousedown', 'wheel', 'touchstart']) window.addEventListener(n, e => { if (e && e.isTrusted) ss.set('c6ap_mexeu', String(Date.now())); }, { capture: true, passive: true });

  /* o Chrome freia o relógio da aba que fica atrás; o relógio do Worker não é freado */
  let W = null; try { const w = new Worker(URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(e.data[0]),e.data[1])'], { type: 'text/javascript' }))), P = new Map(); let n = 0; w.onmessage = e => { const f = P.get(e.data); P.delete(e.data); if (f) f(); }; const f = ms => new Promise(r => { const i = ++n; P.set(i, r); w.postMessage([i, ms]); }); Promise.race([f(10).then(() => 1), new Promise(r => setTimeout(() => r(0), 1500))]).then(ok => { if (ok) W = f; }); } catch (e) {}
  const esp = ms => W ? W(ms) : new Promise(r => setTimeout(r, ms));

  /* (3) entrar no C6. Nunca mostra nem manda a senha para lugar nenhum. O Chrome só entrega a senha salva depois de um clique de alguém na página: campo vazio → pede 1 clique, ou guarda a senha se ela quiser */
  const senha = () => document.querySelector('input[type=password]:not(#c6ap_p)'), naEntrada = () => /login/i.test(location.pathname) && !!senha();
  const cred = () => { const c = GM_getValue('cred', null); return c && c.u && c.p ? c : null; };
  const botaoEntrar = () => [...document.querySelectorAll('a,button,input[type=submit],input[type=button],span')].find(x => /^\s*Entrar\s*$/i.test(String(x.innerText || x.value || '')));
  const pedeEntrada = aviso => { if (document.getElementById('c6ap_ent')) return; const d = document.createElement('div'); d.id = 'c6ap_ent'; d.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#fff;border:3px solid #f5c400;border-radius:8px;padding:14px;font:14px/1.45 Arial;color:#222;max-width:330px;box-shadow:0 4px 16px rgba(0,0,0,.3)';
    const t = (tag, tx, st) => { const e = document.createElement(tag); if (tx) e.textContent = tx; if (st) e.style.cssText = st; d.appendChild(e); return e; };
    t('div', '🤖 Aprovador do C6: preciso entrar', 'font-weight:bold'); if (aviso) t('div', aviso, 'color:#b00020;margin-top:4px'); t('div', 'Dê 1 clique em qualquer parte da tela: o Chrome preenche a senha salva e eu clico em Entrar.', 'margin:6px 0');
    t('div', 'Para eu entrar sozinho sempre, digite uma vez. Fica guardado só neste computador.', 'margin:6px 0'); const u = t('input', '', 'width:100%;margin:3px 0;box-sizing:border-box'); u.placeholder = 'usuário aprovador'; const p = t('input', '', 'width:100%;margin:3px 0;box-sizing:border-box'); p.id = 'c6ap_p'; p.type = 'password'; p.placeholder = 'senha'; p.autocomplete = 'off';
    const b = t('button', 'Guardar', 'margin-top:4px'); b.type = 'button'; b.onclick = e => { e.stopPropagation(); const a = u.value.trim(), s = p.value; if (!a || !s) return; GM_setValue('cred', { u: a, p: s, t: Date.now() }); GM_setValue('ent_falha', 0); p.value = ''; d.remove(); anota('🔑 usuário e senha do aprovador guardados neste computador'); }; document.body.appendChild(d); };
  const entra = () => { try { if (!naEntrada()) { if (ss.get('c6ap_ent_t')) { ss.set('c6ap_ent_t', ''); GM_setValue('ent_falha', 0); anota('🔑 entrei no C6 ✅'); } return; } if (+GM_getValue('off', 0)) return; const ult = +ss.get('c6ap_ent_t') || 0, fal = +GM_getValue('ent_falha', 0) || 0, c = cred(), pw = senha(), us = [...document.querySelectorAll('input[type=text]')].find(x => x.offsetParent !== null && x.closest('#c6ap_ent') === null) || null;
      if (ult && Date.now() - ult < MIN) return; if (ult && Date.now() - ult < 10 * MIN) { if (ss.get('c6ap_ent_c') !== '1') { ss.set('c6ap_ent_c', '1'); GM_setValue('ent_falha', fal + 1); } pedeEntrada('O C6 não aceitou a entrada. Confira o usuário e a senha.'); return; }
      if (fal >= 2) { pedeEntrada('Tentei entrar 2 vezes e o C6 não aceitou. Parei para não bloquear o usuário.'); return; }
      const poe = (el, v) => { const s = Object.getOwnPropertyDescriptor(UW.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
      if (c) { if (us && us.value !== c.u) poe(us, c.u); poe(pw, c.p); } else if (!pw.value || !us || !us.value) { pedeEntrada(''); return; }
      const b = botaoEntrar(); if (!b) return; ss.set('c6ap_ent_t', String(Date.now())); ss.set('c6ap_ent_c', ''); anota('🔑 o C6 estava fora → cliquei em Entrar'); b.click(); } catch (e) {} };

  /* (4) baixa e liga */
  const MARCA = 'Dinseguro — C6 APROVADOR', ONDE = 'https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/main/c6-aprovador.js', NV = 'https://dinseguro-zap.dinseguro.workers.dev/c6aprov';
  const pega = (url, ms) => new Promise(ok => { try { GM_xmlhttpRequest({ method: 'GET', url, nocache: true, timeout: ms || 20000, onload: r => ok(r.status === 200 ? String(r.responseText || '') : ''), onerror: () => ok(''), ontimeout: () => ok('') }); } catch (e) { ok(''); } });
  const baixa = async () => { const c = await pega(ONDE + '?t=' + Date.now()); if (!c.includes(MARCA) || !/function iniciaC6Aprovador\(/.test(c)) return ''; try { new Function(c); return c; } catch (e) { return ''; } };
  const nuvem = async q => { const u = NV + '?' + Object.keys(q).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(q[k])).join('&'); const t = await pega(u, 15000); try { const j = JSON.parse(t); return j && j.ok ? j : null; } catch (e) { return null; } };
  const liga = async () => {
    try { if (UW.localStorage.getItem('dins_versao')) { console.log('[Aprovador C6] este é o Chrome do atendimento: não ligo aqui'); return; } } catch (e) {}
    entra(); setInterval(entra, 5000); if (naEntrada()) return;
    let cod = GM_getValue('codigo', ''), novo = await baixa(); if (novo && novo !== cod) { GM_setValue('codigo', novo); cod = novo; } if (!cod) { console.error('[Aprovador C6] não consegui baixar o robô'); return; }
    let R = null; const amb = { win: UW, pagina: UW, get: (k, d) => GM_getValue(k, d), set: (k, v) => GM_setValue(k, v), esp, mexeu: () => +ss.get('c6ap_mexeu') || 0, nuvem, login: () => { if (Date.now() - (+GM_getValue('foi_login', 0) || 0) < 10 * MIN) return; GM_setValue('foi_login', Date.now()); location.href = location.origin + '/WebAutorizador/'; } };
    const roda = () => { R = new Function('amb', cod + '\n;return iniciaC6Aprovador(amb);')(amb); setInterval(async () => { const c = await baixa(); if (c && c !== GM_getValue('codigo', '')) { GM_setValue('codigo', c); ss.set('c6ap_novo', '1'); } if (ss.get('c6ap_novo') === '1' && /^(ok|pausado|erro)$/.test(R.esta.fase) && Date.now() - amb.mexeu() > 5 * MIN) { ss.set('c6ap_novo', ''); location.href = location.origin + location.pathname + location.search; } }, 30 * MIN); return R.laco(); };
    /* uma aba só: a segunda espera a primeira fechar */
    try { if (navigator.locks) { navigator.locks.request('dins_c6_aprovador', () => roda()); return; } } catch (e) {} roda(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { liga(); }); else liga();
})();
