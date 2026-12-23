// ==UserScript==
// @name         Dinseguro - C6 sem janela que trava a aba
// @namespace    dinseguro
// @version      1.0
// @description  No Autorizador do C6, guarda os avisos do banco (as janelinhas de "OK") em vez de abrir a janela que congela a aba até alguém apertar OK. O robô lê os avisos guardados; quem estiver olhando a tela vê o aviso num quadro no canto.
// @updateURL    https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/main/dinseguro-c6-avisos.user.js
// @downloadURL  https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/main/dinseguro-c6-avisos.user.js
// @match        https://c6.c6consig.com.br/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

/* Por que existe (23/12/2026, visto ao vivo três vezes entre 12:03 e 12:07):
   O C6 responde a várias ações com uma janela de aviso do navegador ("O registro está sendo utilizado…",
   "Proposta cancelada com sucesso!"). Essa janela é aberta pela própria página enquanto ela carrega, ANTES de o robô
   (dinseguro.user.js, que entra depois da página pronta) conseguir trocar o aviso por uma anotação. Enquanto a janela
   está aberta a aba inteira fica congelada: documento, cancelamento, leitura da esteira, tudo para até alguém apertar OK.
   Este script tem um trabalho só: entrar ANTES da página (document-start) e guardar o aviso em vez de abrir a janela.
   - window.__dinsAvC6: os avisos desta página ({ t, m, k });
   - sessionStorage 'dins_av_c6': os 12 últimos da aba (sobrevive à troca de página; o robô lê daqui).
   Não clica em nada, não lê nem manda dado nenhum, não muda a página. "confirm" responde OK, como o robô já fazia. */
(function () {
  'use strict';
  try {
    if (window.__dinsAvC6) return;
    var L = window.__dinsAvC6 = [];
    var quadro = function (m) {
      try {
        var poe = function () {
          try {
            var d = document.getElementById('dins-av-c6');
            if (!d) {
              d = document.createElement('div'); d.id = 'dins-av-c6';
              d.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483647;max-width:520px;background:#1f2937;color:#fff;font:13px/1.4 Arial,sans-serif;padding:10px 12px;border-radius:8px;box-shadow:0 4px 14px rgba(0,0,0,.35);white-space:pre-wrap';
              (document.body || document.documentElement).appendChild(d);
            }
            d.textContent = 'Aviso do C6 (' + new Date().toTimeString().slice(0, 8) + '):\n' + String(m);
            clearTimeout(window.__dinsAvC6T); window.__dinsAvC6T = setTimeout(function () { try { d.remove(); } catch (e) {} }, 20000);
          } catch (e) {}
        };
        if (document.body) poe(); else document.addEventListener('DOMContentLoaded', poe);
      } catch (e) {}
    };
    var guarda = function (k, m) {
      var it = { t: Date.now(), m: String(m == null ? '' : m).slice(0, 600), k: k };
      try { L.push(it); if (L.length > 30) L.shift(); } catch (e) {}
      try { var S = []; try { S = JSON.parse(sessionStorage.getItem('dins_av_c6') || '[]') || []; } catch (e) { S = []; } if (!Array.isArray(S)) S = []; S.push(it); sessionStorage.setItem('dins_av_c6', JSON.stringify(S.slice(-12))); } catch (e) {}
      quadro(it.m);
    };
    window.alert = function (m) { guarda('alert', m); };
    window.confirm = function (m) { guarda('confirm', m); return true; };
  } catch (e) {}
})();
