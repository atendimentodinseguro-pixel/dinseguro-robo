// ==UserScript==
// @name         Dinseguro - Chama o Claude (Ronda imediata)
// @namespace    dinseguro
// @version      1.6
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
  /* 1.6 (04/12 21:34, Stefany: "a página da tarefa que chama imediato tá dando não encontrada… parece que ela sai do ar com o tempo… a última tá 16 horas"):
     a aba recarregava sozinha a cada 3 h abrindo o endereço direto da tarefa, e esse endereço aberto direto dá "não encontrada" (só funciona
     quando se chega nele clicando na lista). Ronda parada das 16:15 às 21:30. Agora: a aba nunca abre o endereço direto — vai para a LISTA de
     tarefas e clica na Ronda; se a página da tarefa disser "não encontrada" ou ficar 60 s sem o botão "Executar agora", volta para a lista e clica
     de novo. O laço roda em qualquer página do claude.ai desta aba (a navegação por clique não recarrega o script). */
  const TID = 'trig_01UMtbkC2yAfcvp95XDHqYA2';
  const NOME = /Ronda imediata \(chamada pela nuvem\)/i;
  const LISTA = 'https://claude.ai/code/routines';
  const naTarefa = () => location.href.indexOf(TID) >= 0;
  const marcada = () => { if (naTarefa()) sessionStorage.setItem('dins_aba_chama', '1'); return sessionStorage.getItem('dins_aba_chama') === '1'; };   // outras abas do claude.ai não são tocadas; a aba vira a fixa quando entra na Ronda (também por clique)
  const URL_CLIQUE = 'https://dinseguro-zap.dinseguro.workers.dev/clique';
  const marca = (txt) => { try { let d = document.getElementById('dins-chama'); if (!d) { d = document.createElement('div'); d.id = 'dins-chama'; d.style.cssText = 'position:fixed;bottom:8px;right:8px;z-index:99999;background:#1f6feb;color:#fff;font:12px sans-serif;padding:6px 10px;border-radius:6px;opacity:.85'; document.body.appendChild(d); } d.textContent = '🤖 Dinseguro: ' + txt; } catch (e) {} };
  const botao = () => [...document.querySelectorAll('button')].find(b => /Executar agora|Run now/i.test(b.textContent || ''));
  let semBotaoDesde = 0, naListaDesde = 0;
  const abreDaLista = () => { const a = document.querySelector('a[href*="' + TID + '"]') || [...document.querySelectorAll('a,[role="link"],[role="button"],button,li,div')].filter(e => NOME.test(e.textContent || '') && (e.textContent || '').length < 300).pop(); if (a) { a.click(); marca('abri a Ronda pela lista'); return true; } return false; };
  const olha = () => {
    if (!marcada()) return;
    if (!naTarefa()) { if (!naListaDesde) naListaDesde = Date.now(); if (abreDaLista()) { naListaDesde = 0; return; } marca('procurando a Ronda na lista'); if (Date.now() - naListaDesde > 60000) { naListaDesde = 0; location.href = LISTA; } return; }
    const b = botao(); const txt = (document.body && document.body.innerText || '');
    if (!b) { if (!semBotaoDesde) semBotaoDesde = Date.now(); if (/n[ãa]o encontrad|not found/i.test(txt) || Date.now() - semBotaoDesde > 60000) { marca('página da Ronda sem o botão — voltando pela lista'); semBotaoDesde = 0; location.href = LISTA; } else marca('esperando o botão "Executar agora"'); return; }
    semBotaoDesde = 0;
    GM_xmlhttpRequest({ method: 'GET', url: URL_CLIQUE + '?n=' + Date.now(), timeout: 10000,
      onload: r => { try {
        const j = JSON.parse(r.responseText || '{}'); const t = +j.t || 0; const ult = +GM_getValue('ult_t', 0) || 0; const ag = Date.now();
        if (!t || t <= ult) { marca('aguardando (último chamado ' + (ult ? new Date(ult).toLocaleTimeString('pt-BR').slice(0, 5) : '—') + ')'); return; }
        if (ag - t > 10 * 60000) { GM_setValue('ult_t', t); marca('pedido velho ignorado'); return; }
        const b2 = botao(); if (!b2 || b2.disabled) { marca('botão "Executar agora" indisponível — tento de novo'); return; }
        GM_setValue('ult_t', t); b2.click(); marca('chamei o Claude às ' + new Date().toLocaleTimeString('pt-BR').slice(0, 5));
      } catch (e) { marca('erro: ' + e.message); } },
      onerror: () => marca('sem conexão com a nuvem'), ontimeout: () => marca('nuvem demorou') });
  };
  setTimeout(olha, 3000); setInterval(olha, 5000);
  // a cada 3 h renova a sessão do claude.ai PELA LISTA (nunca pelo endereço direto da tarefa)
  setTimeout(() => { if (marcada()) location.href = LISTA; }, 3 * 3600000);
})();
