// ==UserScript==
// @name         Dinseguro - Chama o Claude (Ronda imediata)
// @namespace    dinseguro
// @version      1.5
// @description  Aba fixa da tarefa "Ronda imediata": quando a nuvem avisa que um cliente precisa de gente, clica em "Executar agora".
// @updateURL    https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/main/dinseguro-claude.user.js
// @downloadURL  https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/main/dinseguro-claude.user.js
// @match        https://claude.ai/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @connect      dinseguro-zap.dinseguro.workers.dev
// ==/UserScript==

/* Stefany 27/11/2026 22:25–22:38: "é fundamental esse atendimento rápido" / "faz aí".
   A nuvem (Cloudflare) guarda um pedido quando um cliente cai em "precisa de gente" (no máximo 1 a cada 3 min).
   Esta aba olha a cada 15 s (GET /clique, só devolve o horário do pedido) e, se houver pedido novo de menos de 10 min,
   clica em "Executar agora" da tarefa "Ronda imediata". A ronda tem trava própria: se outra já estiver trabalhando, sai na hora. */
(function () {
  'use strict';
  /* 1.1 (29/11 10:55): a aba fixa tinha saído para claude.ai/code/routines e ficou de 28/11 14:42 até 29/11 10:55 SEM chamar o Claude.
     Agora a aba marca a si mesma (sessionStorage) e, se sair da página da Ronda imediata, volta sozinha. As outras abas do claude.ai não são tocadas. */
  /* 1.3 (04/12 11:15, Stefany "pode fazer"): a Ronda imediata foi recriada na conta 2 (a antiga, trig_01YMkjmG…, era da conta 1 e
     aparecia "não encontrada" no Chrome do atendimento). Vale qualquer endereço que tenha o id da tarefa (/scheduled-task/ ou /code/routines/). */
  /* 1.4 (04/12 11:30): a tarefa que funciona é a antiga (ligada ao computador do atendimento, projeto IA DE ATENDIMENTO).
     O problema era o claude.ai da aba fixa logado na outra conta. Volta para a tarefa antiga. */
  /* 1.5 (04/12 12:15, Stefany: "funciona a sua"): fica a Ronda nova, da mesma conta do claude.ai do Chrome do atendimento. */
  const TID = 'trig_01UMtbkC2yAfcvp95XDHqYA2';
  const ALVO = 'https://claude.ai/scheduled-task/' + TID;
  if (location.href.indexOf(TID) < 0) {
    if (sessionStorage.getItem('dins_aba_chama') === '1') setTimeout(() => { if (location.href.indexOf(TID) < 0) location.href = ALVO; }, 20000);
    return;
  }
  sessionStorage.setItem('dins_aba_chama', '1');
  const URL_CLIQUE = 'https://dinseguro-zap.dinseguro.workers.dev/clique';
  const marca = (txt) => { try { let d = document.getElementById('dins-chama'); if (!d) { d = document.createElement('div'); d.id = 'dins-chama'; d.style.cssText = 'position:fixed;bottom:8px;right:8px;z-index:99999;background:#1f6feb;color:#fff;font:12px sans-serif;padding:6px 10px;border-radius:6px;opacity:.85'; document.body.appendChild(d); } d.textContent = '🤖 Dinseguro: ' + txt; } catch (e) {} };
  const botao = () => [...document.querySelectorAll('button')].find(b => /Executar agora/i.test(b.textContent || ''));
  const olha = () => {
    GM_xmlhttpRequest({ method: 'GET', url: URL_CLIQUE + '?n=' + Date.now(), timeout: 10000,
      onload: r => { try {
        const j = JSON.parse(r.responseText || '{}'); const t = +j.t || 0; const ult = +GM_getValue('ult_t', 0) || 0; const ag = Date.now();
        if (!t || t <= ult) { marca('aguardando (último chamado ' + (ult ? new Date(ult).toLocaleTimeString('pt-BR').slice(0, 5) : '—') + ')'); return; }
        if (ag - t > 10 * 60000) { GM_setValue('ult_t', t); marca('pedido velho ignorado'); return; }
        const b = botao(); if (!b || b.disabled) { marca('não achei o botão "Executar agora" — tento de novo em 15 s'); return; }
        GM_setValue('ult_t', t); b.click(); marca('chamei o Claude às ' + new Date().toLocaleTimeString('pt-BR').slice(0, 5));
      } catch (e) { marca('erro: ' + e.message); } },
      onerror: () => marca('sem conexão com a nuvem'), ontimeout: () => marca('nuvem demorou') });
  };
  setTimeout(olha, 3000); setInterval(olha, 5000);   // 1.2 (Stefany 29/11 12:25 'o robô chama na hora'): 15 s → 5 s
  // recarrega a aba a cada 3 h para a sessão do claude.ai não ficar velha
  setTimeout(() => location.reload(), 3 * 3600000);
})();
