// ==UserScript==
// @name         Dinseguro - Digitação automática (Multicorban -> New Corban FACTA/C6/Qualibank, Quero Mais, Daycoval e BMG)
// @namespace    dinseguro
// @version      3.59
// @description  Carregador: busca sempre a versão mais nova do robô no GitHub (sem precisar atualizar o Tampermonkey).
// @updateURL    https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/main/dinseguro.user.js
// @downloadURL  https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/main/dinseguro.user.js
// @match        https://app.multicorban.com/*
// @match        https://romulorochadesouza.newcorban.com.br/*
// @match        https://go.botmaker.com/*
// @match        https://web.whatsapp.com/*
// @match        https://portaldecredito.daycoval.com.br/*
// @match        https://portaldecredito.queromaisconsignado.com.br/*
// @match        https://consigmais.bancobmg.com.br/*
// @match        https://c6.c6consig.com.br/*
// @match        https://sistema.fullconsig.com.br/*
// @match        https://quali.joinbank.com.br/*
// @match        https://portal.happyconsig.com.br/*
// @match        https://app.zapresponder.com.br/*
// @grant        GM_notification
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_setClipboard
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @grant        GM_openInTab
// @grant        unsafeWindow
// @require      https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/main/dinseguro-core.js?v=17.97
// @connect      raw.githubusercontent.com
// @connect      api.github.com
// @connect      developers.newcorban.com.br
// @connect      api.botmaker.com
// @connect      sistema.fullconsig.com.br
// @connect      api.zapresponder.com.br
// ==/UserScript==

/* Carregador 3.3 — 07/11/2026. Três problemas já resolvidos aqui:

   1. (3.2) Só sabia baixar com GM_xmlhttpRequest, que o Tampermonkey às vezes
      bloqueia esperando uma confirmação que ninguém vê. Agora tenta primeiro o
      fetch normal do navegador, que não precisa de permissão.

   2. (3.2) A decisão de baixar dependia de um commit anotado que podia estar
      errado, e isso travava o robô na cópia velha. Agora roda já a cópia
      guardada e baixa a nova em segundo plano, sem travar.

   3. (3.3) Baixava do endereço do "main", que o GitHub guarda em cache por
      alguns minutos: o robô ficava uma versão atrás mesmo com F5. Agora pergunta
      à API qual é o último commit e baixa pelo endereço DESSE commit, que é
      único e nunca vem velho. Sem a API, cai no main como antes.

   Qual versão está rodando: localStorage.getItem('dins_versao')
   Se baixou uma mais nova que ainda não entrou: localStorage.getItem('dins_versao_nova') */

(function () {
  'use strict';
  // ===================================================================== 3.7 — WHATSAPP WEB DIRETO NO CARREGADOR
  // (Stefany 11/11 08:47). O WhatsApp Web não deixa rodar código baixado (new Function), então o robô principal
  // nunca rodava lá e as mensagens da varredura ficavam paradas na fila. Agora o envio mora aqui, sem baixar nada.
  // Regras: só seg–sex 8h–16h; uma mensagem de cada vez, com PAUSA SORTEADA de 4 a 6 min entre uma e outra
  // ("o WhatsApp é meio chato com robô"); no máximo 10 por hora; abre a conversa direto pelo número
  // (web.whatsapp.com/send?phone=…) e confere os 8 últimos dígitos do cabeçalho antes de escrever.
  // Fila: GM 'wa_fila' (quem põe é a varredura do Botmaker). Depois de enviado, o Botmaker fecha a conversa vencida.
  if (location.host === 'web.whatsapp.com') {
    // 3.59 (25/12, Stefany 17:28 'Sim'): o endereço do @require mudou (?v=17.97) só para o Tampermonkey baixar de novo a cópia do robô que ele guarda: a de 23/12 (17.86) rodava junto com a nova na aba do C6. Módulo do WhatsApp igual (1.21).
    // 3.58 (23/12): cópia embutida = WA 1.21. Achado de 23/12: a cópia embutida tinha parado na 1.16 e, como o WhatsApp Web não roda o módulo baixado, o pulso da aba (1.17–1.19) e o papel da aba (1.20) nunca rodaram — por isso o vigia dizia 'WhatsApp Web: sem sinal' com a aba viva e o 17.79 abriu um WhatsApp repetido. O teste testes/teste_wa_embutido.cjs falha se a cópia embutida ficar diferente do dinseguro-wa.js.
    // 3.55 (10/12 12:30): cópia embutida = WA 1.15 (aviso sai pelo ENVIO DIRETO, sem depender da tela — funciona com a aba do WhatsApp atrás das outras; a aba segura um Web Lock para o Chrome não pôr para dormir).
    // 3.54 (09/12 20:40): cópia embutida = WA 1.14 (contato salvo pelo nome; conferência do envio pelo último balão novo).
    // 3.46 (28/11 19:40): cópia embutida = WA 1.12 (o WhatsApp Web bloqueia o módulo baixado por CSP — vale SEMPRE a cópia embutida; avisos da Stefany + trava 'só avisos' no Chrome do atendimento).
    // 3.34 (17/11): cópia embutida = WA 1.5 (confere o próximo da fila durante a espera; pulado não gasta o tempo do envio).
    // 3.28 (Stefany 16/11 12:41): o envio mora no módulo dinseguro-wa.js do GitHub (abre a conversa pelo + "Nova conversa",
    // sem recarregar o WhatsApp). O carregador baixa a versão mais nova a cada abertura do WhatsApp; se o site não deixar
    // rodar o código baixado, usa a cópia embutida abaixo (mesmo código, versão WA 1.0).
    try { localStorage.setItem('dins_loader', JSON.stringify({ v: '3.59', t: Date.now() })); } catch (e) {}
    const UW = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
    const embutido = () => {
      // Dinseguro — envio da varredura pelo WhatsApp Web (módulo baixado do GitHub pelo carregador 3.28+). Versão WA: 1.21
      // 1.21 (23/12, carregador 3.58): o botão do WhatsApp chama 'Usar nesta janela' (visto na tela em 23/12 08:08), não 'Usar aqui' → o robô clica nele. E o carregador 3.58 passa a levar ESTA versão embutida: o WhatsApp Web não deixa rodar o módulo baixado, então as versões 1.17 a 1.20 (pulso da aba, trava, papel da aba) nunca tinham rodado de verdade.
      // 1.20 (23/12, robô 17.79): a aba sabe se é a original ou a reserva que o robô abriu; a reserva se fecha quando a original volta; clica em 'Usar aqui' / 'Reconectar' sozinha. GM v1779_off = 1 desliga.
      // 1.17 (20/12, robô 17.55): pulso da aba do WhatsApp Web (a aba do Zap reabre esta se cair) e vigia da aba do Zap (reabre a do Zap se ela sumir por 6 min).
      try { (() => { if (typeof GM_setValue !== 'function') return; const bate = () => { try { GM_setValue('pulso1759_wa', Date.now()); } catch (e) {} };   /* 1.19: pulso em chave própria */ bate(); setInterval(bate, 60000); try { if (!+GM_getValue('v1756_off', 0)) { const NAV = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window).navigator; if (NAV && NAV.locks && NAV.locks.request) NAV.locks.request('dinseguro-robo-acordado-wa-' + Math.random().toString(36).slice(2), () => new Promise(() => {})).catch(() => {}); } } catch (e) {}   /* 1.18: trava contra a economia de memória */ const ini = Date.now();
        /* 1779-AJUDA-INI */ const aj1779 = { papel: (site, g, s, SS, hist, agora) => { try { if (+g('v1779_off', 0)) return 0; if (SS && SS.getItem('dins1779_reserva') === '1') return +SS.getItem('dins1779_ini') || agora; const M = g('abriu1779_' + site, null); if (M && !M.pego && agora - (+M.t || 0) < 120000 && hist <= 2) { try { if (SS) { SS.setItem('dins1779_reserva', '1'); SS.setItem('dins1779_ini', String(agora)); } } catch (e) {} s('abriu1779_' + site, { t: M.t, pego: 1 }); return agora; } } catch (e) {} return 0; }, bate: (site, res, id, g, s, agora) => { try { if (+g('v1779_off', 0)) return; s((res ? 'resv1779_' : 'orig1779_') + site, { id, ini: res || 0, t: agora }); } catch (e) {} }, cede: (site, res, id, g, agora) => { try { if (!res || +g('v1779_off', 0)) return ''; const o = g('orig1779_' + site, null); if (o && +o.t > res && agora - +o.t < 90000) return 'a aba original voltou a dar sinal'; const r = g('resv1779_' + site, null); if (r && r.id !== id && +r.ini > res && agora - +r.t < 90000) return 'há uma reserva mais nova aberta'; } catch (e) {} return ''; }, usar: (res, g, agora, U) => { try { if (+g('v1779_off', 0)) return 0; if (res) { const o = g('orig1779_wa', null); if (o && +o.t > res && agora - +o.t < 90000) return 0; } const L = (U || []).filter(t => agora - t < 3600000); if (L.length >= 4 || (L.length && agora - L[L.length - 1] < 120000)) return 0; return 1; } catch (e) { return 0; } } }; /* 1779-AJUDA-FIM */
        /* 1.20 / robô 17.79: papel da aba (original ou reserva), saída da reserva e clique em 'Usar aqui' / 'Reconectar' */ const id79 = Math.random().toString(36).slice(2); const W79 = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window); let SS79 = null; try { SS79 = W79.sessionStorage; } catch (e) {} const dia79 = m => { try { const D = GM_getValue('diario', []) || []; D.push({ t: Date.now(), tipo: 'ABAS', txt: '🗂️ 17.79 (WhatsApp Web): ' + m }); GM_setValue('diario', D.slice(-300)); } catch (e) {} };
        const res79 = aj1779.papel('wa', GM_getValue, GM_setValue, SS79, (() => { try { return W79.history.length; } catch (e) { return 9; } })(), Date.now()); let cedeu79 = 0; const bate79 = () => { if (!cedeu79) aj1779.bate('wa', res79, id79, GM_getValue, GM_setValue, Date.now()); }; bate79(); setInterval(bate79, 60000);
        if (!res79) { for (const ev79 of ['visibilitychange', 'resume', 'pageshow', 'focus']) { try { (ev79 === 'pageshow' || ev79 === 'focus' ? window : document).addEventListener(ev79, () => { bate(); bate79(); }); } catch (e) {} } }
        if (res79) { dia79('esta aba é a RESERVA que o robô abriu (a original estava sem sinal); ela se fecha quando a original voltar'); setInterval(() => { try { if (cedeu79) return; const m79 = aj1779.cede('wa', res79, id79, GM_getValue, Date.now()); if (!m79) return; cedeu79 = 1; GM_setValue('cede1779_wa', { id: id79, t: Date.now() }); dia79('reserva: ' + m79 + ' → fecho esta aba'); try { SS79 && SS79.removeItem('dins1779_reserva'); } catch (e) {} try { W79.close(); } catch (e) {} setTimeout(() => { try { W79.location.replace('about:blank'); } catch (e) {} }, 8000); } catch (e) {} }, 10000); }
        setInterval(() => { try { if (cedeu79 || +GM_getValue('v1779_off', 0)) return; const b79 = [...document.querySelectorAll('button, [role=button]')].find(b => b.offsetParent !== null && /^(usar nesta janela|usar aqui|usar aquí|usar en esta ventana|use here|use in this window|reconectar|reconnect|tentar novamente)$/i.test(String(b.innerText || b.textContent || '').replace(/\s+/g, ' ').trim())); if (!b79) return; const U79 = GM_getValue('usar1779', []) || []; if (!aj1779.usar(res79, GM_getValue, Date.now(), U79)) return; GM_setValue('usar1779', U79.filter(t => Date.now() - t < 3600000).concat([Date.now()])); dia79('o WhatsApp Web mostrou "' + String(b79.innerText || '').trim().slice(0, 20) + '" → cliquei'); b79.click(); } catch (e) {} }, 10000);   /* Stefany 22/12 23:04 'é só ele clicar lá que o WhatsApp volta, então já era para saber fazer isso' */
        setInterval(() => { try { if (+GM_getValue('v1755_off', 0)) return; const P = GM_getValue('pulso1755', {}) || {}; const A = GM_getValue('vig1755_abriu', {}) || {}; const ult = Math.max(+P.zap || 0, +GM_getValue('pulso1759_zap', 0) || 0); const sumiu = ult ? Date.now() - ult > 10 * 60000 : Date.now() - ini > 20 * 60000; if (!sumiu || Date.now() - (+A.zap || 0) < 15 * 60000) return; A.zap = Date.now(); GM_setValue('vig1755_abriu', A); if (!+GM_getValue('v1766_off', 0)) return;   /* 17.66 (Stefany 21/12 13:36): não reabre o Zap (virava aba repetida); o aviso fica na tela do Zap */ const u = 'https://app.zapresponder.com.br/dashboard/chat/all'; if (typeof GM_openInTab === 'function') GM_openInTab(u, { active: false, insert: true }); else (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window).open(u, '_blank'); } catch (e) {} }, 60000); })(); } catch (e) {}
      // 1.15 / carregador 3.55 (Stefany 10/12 11:59 'aviso ainda vindo pelo template pago, deveria vir pelo WhatsApp web gratuito'): a aba do WhatsApp fica ATRÁS das outras e,
      //      com a aba escondida, a tela do WhatsApp não desenha (o resultado da busca vem com o texto vazio, o clique não abre a conversa) e o Chrome freia as esperas (1 por minuto):
      //      o aviso levava 9 min ou dava 'número não apareceu na busca' (era essa a causa dos 122 avisos de 06 a 09/12, não o contato salvo). Agora o AVISO sai pelo ENVIO DIRETO do próprio
      //      WhatsApp Web (mesma função que a tela usa ao apertar Enviar), que não depende da tela: confere o número no WhatsApp, confere os 8 últimos dígitos e só dá como enviado com o OK do WhatsApp.
      //      Se o envio direto não existir (WhatsApp mudou), segue pela tela como antes. Desliga: dinsWaDireto(0) no console da aba do WhatsApp. A varredura (não-aviso) continua pela tela.
      //      Também: a aba segura um Web Lock (o Chrome não congela nem descarta aba com lock) e o aviso que já foi dado como vencido/tratado não é enviado depois.
      // 1.14 / carregador 3.54 (Stefany 09/12 20:10 'resolva tudo'): (a) contato salvo que aparece só pelo nome: resultado ÚNICO e estável (célula do contato) é aceito;
      //      (b) a conferência do balão dava 'sem balão' em mensagem que TINHA saído (3 clientes e os avisos da Stefany em 09/12): agora também vale o último balão NOSSO novo, sem reloginho.
      // 1.12 (Stefany 28/11 19:15): no Chrome do ATENDIMENTO este WhatsApp manda SÓ avisos (nunca a varredura). Reconhece o Chrome do atendimento
      //      pela marca 'aviso1324_dono' (só as abas de atendimento do Botmaker gravam) ou por GM 'wa_so_avisos' = 1; 'wa_so_avisos' = 0 força o modo normal.
      // 1.11 (Stefany 28/11 18:38, robô 13.24): AVISOS para a Stefany (caso 'aviso') saem na frente da varredura, das 7h às 22h todos os dias,
      //      sem a espera de 4–6 min e sem a regra de 'já tem mensagem nossa'; falha num aviso NÃO pausa a varredura.
      // 1.0 (Stefany 16/11 12:41): "era melhor deixar o WhatsApp aberto… colocar o número naquele maisinho de nova conversa…
      //      de vez de ficar reabrindo o WhatsApp". Antes cada cliente = recarregar o WhatsApp Business (3+ min "mensagens sendo
      //      baixadas") e a marca vencia no meio → abria, fechava, abria… sem enviar.
      //  Agora: o WhatsApp fica aberto; a conversa abre pelo botão "Nova conversa" (+) → digita 55+DDD+número → clica no resultado.
      //  Só se o + não achar o número é que tenta UMA vez pelo endereço (send?phone=), o jeito antigo.
      //  Regras mantidas: seg–sex 8h–17h · uma por vez · 4 a 6 min entre envios · no máximo 10 por hora · confere o número
      //  do cabeçalho · não manda para quem já tem mensagem nossa sem resposta nos últimos 7 dias · texto com as quebras de linha.
      // 1.3 (Stefany 16/11 15:35 "uma mensagem a cada 15 minutos"): a aba do WhatsApp fica em segundo plano e o Chrome freia os
      // temporizadores (1 por minuto) → cada espera de 0,7 s virava 1 min. Agora as esperas usam um Worker, que o Chrome não freia.
      // 1.4: o WhatsApp bloqueia Worker por CSP (o 1.3 travou o laço inteiro às 15:43). Agora testa o Worker com um "ping";
      // se não responder em 1,5 s, usa setTimeout normal (como no 1.2).
      // 1.5 (Stefany 17/11 15:42 "já tinha enviado não conta… segue a lista, segue mandando, até completar os 10 por hora enviados"):
      // quem é PULADO (já tem mensagem nossa sem resposta) custava 1–2 min cada e a hora fechava com 6–7 envios. Agora, DURANTE a espera
      // de 4–6 min entre envios, o módulo já abre o próximo da fila e confere (só lê): quem é para pular é pulado na hora e o primeiro
      // que pode receber fica marcado (preOk) esperando o horário. O intervalo entre ENVIOS e o teto de 10 por hora não mudam.
      let ESP_W = null;
      try { const w = new Worker(URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(e.data.id),e.data.ms)'], { type: 'text/javascript' }))); const cb = new Map(); let n = 0;
        w.onmessage = e => { const f = cb.get(e.data); cb.delete(e.data); if (f) f(); };
        const viaW = ms => new Promise(r => { const id = ++n; cb.set(id, r); w.postMessage({ id, ms }); });
        Promise.race([viaW(10).then(() => 1), new Promise(r => setTimeout(() => r(0), 1500))]).then(ok => { if (ok) ESP_W = viaW; });
      } catch (e) {}
      const esp = ms => ESP_W ? ESP_W(ms) : new Promise(r => setTimeout(r, ms));
      const dig = s => String(s || '').replace(/\D/g, '');
      const chave = v => { const n = dig(v); return n.length >= 8 ? n.slice(-8) : ''; };
      // 1.15: aba com Web Lock não é congelada nem descartada pela Economia de memória do Chrome (mesmo recurso do robô do Botmaker, 9.54)
      try { if (navigator.locks && !window.__dinsWaLock115) { window.__dinsWaLock115 = 1; navigator.locks.request('dins_wa_viva_' + Math.random().toString(36).slice(2), () => new Promise(() => {})); } } catch (e) {}
      // 1.15: ENVIO DIRETO do aviso (sem a tela). Devolve { ok: true } · { ok: false, antes: true, motivo } = nada saiu (pode seguir pela tela) · { ok: false, antes: false, motivo } = incerto (NÃO repetir)
      const PW115 = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
      const req115 = n => { try { return typeof PW115.require === 'function' ? PW115.require(n) : null; } catch (e) { return null; } };
      const prazo115 = (p, ms, nome) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(nome + ' sem resposta')), ms))]);
      async function enviarDireto(numero, msg) {
        const k = chave(numero); let chat = null, S = null;
        try {
          const Q = req115('WAWebQueryExistsJob'), A = req115('WAWebApiContact'), F = req115('WAWebFindChatAction'); S = req115('WAWebSendTextMsgChatAction');
          if (!k || !Q || !F || !S || typeof Q.queryPhoneExists !== 'function' || typeof F.findOrCreateLatestChat !== 'function' || typeof S.sendTextMsgToChat !== 'function') return { ok: false, antes: true, motivo: 'envio direto não existe nesta versão do WhatsApp' };
          const q = await prazo115(Q.queryPhoneExists('+' + dig(numero)), 90000, 'consulta do número');
          if (!q || !q.wid) return { ok: false, antes: true, fora: true, motivo: 'número não está no WhatsApp' };
          let pn = q.wid; if (String(q.wid.server || '') === 'lid') pn = (A && typeof A.getPhoneNumber === 'function') ? A.getPhoneNumber(q.wid) : null;
          if (!pn || chave(pn.user) !== k) return { ok: false, antes: true, motivo: 'o número que o WhatsApp devolveu não confere com o pedido' };
          const fc = await prazo115(F.findOrCreateLatestChat(q.wid), 90000, 'abertura da conversa'); chat = fc && (fc.chat || fc);
          if (!chat || !chat.id || !chat.msgs) return { ok: false, antes: true, motivo: 'o WhatsApp não devolveu a conversa' };
        } catch (e) { return { ok: false, antes: true, motivo: 'envio direto: ' + String((e && e.message) || e).slice(0, 80) }; }
        const saiu = () => { try { const u = chat.msgs.last && chat.msgs.last(); return !!(u && u.id && u.id.fromMe && u.body === msg && +u.ack >= 1); } catch (e) { return false; } };
        try {
          const r = await prazo115(S.sendTextMsgToChat(chat, msg, {}), 150000, 'envio');
          if ((r && r.messageSendResult === 'OK') || saiu()) return { ok: true };
          return { ok: false, antes: false, motivo: 'o WhatsApp não confirmou o envio direto (' + String(r && r.messageSendResult).slice(0, 30) + ')' };
        } catch (e) { if (saiu()) return { ok: true }; return { ok: false, antes: false, motivo: 'envio direto sem confirmação: ' + String((e && e.message) || e).slice(0, 80) }; }
      }
      try { PW115.dinsWaDireto = v => { if (v !== undefined) GM_setValue('wa_direto', v ? 1 : 0); return GM_getValue('wa_direto', 1); }; PW115.dinsWaDiretoTeste = (numero, msg) => enviarDireto(numero, msg); } catch (e) {}
      const primeiroNome = n => { const p = String(n || '').replace(/[^\p{L}\s'-]/gu, ' ').trim().split(/\s+/)[0] || ''; return p.length >= 3 ? p[0].toUpperCase() + p.slice(1).toLowerCase() : ''; };
      const texto = (caso, nome) => {
        const pn = primeiroNome(nome);
        const ola = pn ? ('Oi, ' + pn + '! Tudo bem?') : 'Oi! Tudo bem?';
        const seg = 'Pode ficar tranquilo(a): não cobramos nada antecipado e nada é feito sem a sua confirmação.';
        const fim = 'Qualquer dúvida, me chama que eu te ajudo.';
        if (caso === 'link') return [ola, 'Passando para falar da sua proposta, que continua disponível e é rápido de concluir.', seg, 'Quer que eu reenvie o link para você finalizar?', fim].join('\n\n');
        if (caso === 'atendimento') return [ola, 'Estou retomando o seu atendimento, que ficou parado porque o WhatsApp encerra a conversa depois de 24 horas.', seg, 'Posso seguir de onde a gente parou?', fim].join('\n\n');
        return [ola, 'Passando para falar da sua simulação, que ficou pendente só do seu CPF para eu conferir o valor liberado certinho.', seg, 'Se ainda tiver interesse, é só me mandar o número do seu CPF ou do seu benefício que eu confiro para você na hora.', fim].join('\n\n');
      };
      const fila = () => { try { return GM_getValue('wa_fila', []) || []; } catch (e) { return []; } };
      const salva = f => { try { GM_setValue('wa_fila', f); } catch (e) {} };
      const horario = () => { const d = new Date(); let fim = 17; try { const x = GM_getValue('varre_ate_hoje', null); if (x && x.dia === d.toDateString() && +x.h > 17 && +x.h <= 20) fim = +x.h; } catch (e) {}   /* 1.10 (Stefany 26/11 17:27 'hoje pode rodar até 18h'): extensão só do dia, ligada por dinsVarreAteHoje(18) na aba [VARREDURA] */ return d.getDay() >= 1 && d.getDay() <= 5 && d.getHours() >= 8 && d.getHours() < fim; };
      const marca = (it, mud) => { const f = fila(); const i = f.findIndex(x => x.hash === it.hash && x.criado === it.criado); if (i >= 0) { Object.assign(f[i], mud); salva(f); } };
      const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const appPronto = () => !!document.querySelector('#pane-side, #side, [aria-label="Lista de conversas"], [data-testid="chat-list"]');
      const caixaMsg = () => document.querySelector('#main footer [contenteditable="true"]');
      const numeroCab = () => { const h = document.querySelector('#main header'); const tel = ((h && h.innerText) || '').match(/\+?\d[\d\s().-]{9,}\d/); return tel ? chave(tel[0]) : ''; };
      // 1.1 (teste 16/11 12:57): no Tampermonkey o 'view: window' quebra o MouseEvent; e o resultado clicável é o [role=button] de dentro
      const clicar = el => { const alvo = el.closest('[role="button"], button') || el; ['mousedown', 'mouseup', 'click'].forEach(t => alvo.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true }))); };
      const log = (...a) => { try { console.log('[Dinseguro WA]', ...a); localStorage.setItem('dins_wa_log', JSON.stringify({ t: new Date().toLocaleTimeString('pt-BR'), m: a.join(' ') })); } catch (e) {} };

      // escreve num campo de busca (input comum ou caixa editável do WhatsApp)
      async function escrever(campo, valor) {
        campo.focus(); await esp(300);
        if (campo.tagName === 'INPUT' || campo.tagName === 'TEXTAREA') {
          const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(campo), 'value').set; set.call(campo, ''); campo.dispatchEvent(new Event('input', { bubbles: true }));
          set.call(campo, valor); campo.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
          document.execCommand('selectAll', false, null); document.execCommand('delete', false, null);
          document.execCommand('insertText', false, valor);
        }
      }

      // abre a conversa pelo botão "Nova conversa" (+) sem recarregar o WhatsApp
      async function abrirPeloMais(numero) {
        const k = chave(numero);
        if (caixaMsg() && numeroCab() === k) return 'já aberta';
        try { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); } catch (e) {}
        await esp(500);
        const botao = [...document.querySelectorAll('[aria-label="Nova conversa"], [title="Nova conversa"], [aria-label="New chat"], [data-icon="new-chat-outline"], [data-icon="new-chat"], [data-icon*="new-chat"]')].find(vis);
        if (!botao) return 'sem botão +';
        clicar(botao); await esp(1500);
        let campo = null;
        for (let i = 0; i < 10 && !campo; i++) {
          // 1.1: o campo da "Nova conversa" é o input "Pesquisar nome, número ou @nomedeusuário" (o outro é a busca da lista de conversas)
          campo = [...document.querySelectorAll('input, div[contenteditable="true"][role="textbox"]')].filter(vis)
            .find(e => !e.closest('#main') && /n[úu]mero|number/i.test((e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('placeholder') || '')))
            /* 3.51 (Stefany 01/12 07:43 'fica digitando meu número e não chega'): o WhatsApp tirou o rótulo do campo da Nova conversa → o campo é o input visível fora da conversa que NÃO é a busca da lista */
            || [...document.querySelectorAll('input')].filter(vis).find(e => !e.closest('#main') && !e.closest('#pane-side') && !/pesquisar ou come[çc]ar|search or start/i.test((e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('placeholder') || '')));
          if (!campo) await esp(500);
        }
        if (!campo) return 'sem campo de busca';
        await escrever(campo, dig(numero));
        // o resultado do número (contato salvo ou "não está nos seus contatos") — confere os 8 últimos dígitos
        let item = null; let unico114 = null;
        for (let i = 0; i < 20 && !item; i++) {
          await esp(700);
          if (i > 8 && /nenhum resultado|no results/i.test(document.body.innerText.slice(0, 4000))) break;
          item = [...document.querySelectorAll('[role="button"], [role="listitem"], [role="option"]')].filter(vis)
            .find(e => !e.closest('#main') && !e.contains(campo) && String(e.innerText || '').length < 80 && dig(e.innerText).length >= 10 && dig(e.innerText).endsWith(k));
          // 1.14: contato salvo → o resultado mostra só o nome. Vale quando é o ÚNICO resultado, igual em duas leituras seguidas (a partir da 3ª)
          if (!item && i >= 2) { const so = [...document.querySelectorAll('[role="button"][data-testid="cell-frame-container"]')].filter(vis).filter(e => !e.closest('#main') && !e.contains(campo) && String(e.innerText || '').trim().length > 0 && String(e.innerText || '').length < 80);
            if (so.length === 1) { if (unico114 === so[0]) item = so[0]; else unico114 = so[0]; } else unico114 = null; }
        }
        // 3.47 (Stefany 30/11 15:28 'o WhatsApp está abrindo e fechando toda hora'): número salvo como CONTATO (ex.: o da Stefany aparece como 'Rômulo', sem os dígitos)
        // não era reconhecido → o envio caía no send?phone=… e recarregava a página a cada aviso. Agora: buscando pelo número completo e vindo UM resultado só, é ele.
        if (!item) { const pane = campo.closest('[role="application"], section, aside, div[tabindex], #app') || document; const cand = [...pane.querySelectorAll('[role="listitem"], [role="button"], [role="option"]')].filter(vis)
            .filter(e => !e.closest('#main') && !e.contains(campo) && !campo.contains(e) && e.querySelector('img, [data-icon="default-user"], [data-icon*="default"]') && String(e.innerText || '').trim().length > 0 && String(e.innerText || '').length < 80 && !/novo grupo|nova comunidade|novo contato|new group|new community|new contact|liga[çc][ãa]o|contatos no whatsapp|transmiss|alcance clientes|broadcast|reach customers/i.test(e.innerText));   /* 3.51: as dicas 'Envie sua primeira transmissão' / 'Alcance clientes…' contavam como resultado e o contato salvo ('Rômulo') não era escolhido */
          const uniq = cand.filter(e => !cand.some(o => o !== e && o.contains(e))); if (uniq.length === 1) item = uniq[0]; }
        if (!item) return 'número não apareceu na busca';
        /* 3.52 (Stefany 01/12 07:49, foto: 'Rômulo' aparecia na busca e ninguém clicava): no WhatsApp novo só o clique na CÉLULA (role=gridcell) abre a conversa — no listitem/button não acontece nada */
        { const cel = (item.matches && item.matches('[role="gridcell"]')) ? item : (item.querySelector('[role="gridcell"]') || (item.closest && item.closest('[role="gridcell"]'))); ['mousedown', 'mouseup', 'click'].forEach(t => (cel || item).dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true }))); await esp(1500); if (!caixaMsg()) clicar(item); }
        for (let i = 0; i < 20; i++) { await esp(700); if (caixaMsg() && (numeroCab() === k || !numeroCab())) return 'ok'; }
        return 'a conversa não abriu depois do clique';
      }

      // 1.2 (16/11 13:04): uma cópia antiga do envio (rodarWA, do core velho guardado no Tampermonkey) continua rodando no WhatsApp e
      // recarrega a página para send?phone=… a cada minuto. Ela para sozinha quando o contador dela ('wa_feitas_ANO-MES-DIA-HORA')
      // passa de 10 → este módulo deixa esse contador sempre cheio (o nosso contador é outro: 'wa_hora_…').
      const calaAntigo = () => { try { const d = new Date(); for (let h = 0; h < 24; h++) GM_setValue('wa_feitas_' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + '-' + h, 99); } catch (e) {} };
      calaAntigo(); setInterval(calaAntigo, 10 * 60000);
      // 1.8 (Stefany 18/11 14:42, José …6520 e Drika …8589 "não enviou"): o robô dava como ENVIADA só porque a caixa esvaziou;
      // com o WhatsApp Web sem conexão a mensagem fica no reloginho e nunca sai — e a conversa ainda era fechada no Botmaker.
      // Agora: (a) sem conexão (aviso "Computador não conectado" / "Conectando…" / "Telefone não conectado") NÃO envia, só espera;
      // (b) depois do clique espera até 25 s o ✓ da mensagem — se ficar no reloginho = ERRO "não confirmado" e o envio PAUSA (não fecha no Botmaker);
      // (c) comando de fora GM 'wa_recarregar' (dinsWaRecarregar() no Botmaker) recarrega esta aba.
      const CARREGOU = Date.now();
      const semConexao = () => { try { if (document.querySelector('[data-icon="alert-computer"],[data-icon="alert-phone"],[data-icon*="alert-offline"],[data-icon="alert-update"]')) return true;
        const sd = document.querySelector('#side'), pn = document.querySelector('#pane-side'); const t = sd ? (sd.innerText || '').replace((pn && pn.innerText) || '', '').slice(0, 800) : (document.body.innerText || '').slice(0, 800);   // só o aviso de cima, nunca as conversas
        return /computador n[ãa]o (est[áa] )?conectado|telefone n[ãa]o (est[áa] )?conectado|conectando\.\.\.|conectando…|tentando (se )?conectar|sem conex[ãa]o|computer not connected|phone not connected|connecting/i.test(t); } catch (e) { return false; } };
      setInterval(() => { try { const rq = +GM_getValue('wa_recarregar', 0) || 0; if (rq > CARREGOU && Date.now() - rq < 10 * 60000 && !ocupado) { GM_setValue('wa_recarregar', 0); location.reload(); } } catch (e) {} }, 15000);
      let ocupado = false;
      const tick = async () => {
        const hA = new Date().getHours(); const avisos = fila().filter(x => x.estado === 'pendente' && x.fone && x.caso === 'aviso' && Date.now() - (+x.criado || 0) < 6 * 3600000 && (hA >= 7 || /^(DESBWA|D91X)_/.test(String(x.hash || '')))); const ehAviso = avisos.length > 0 && hA >= 6 && hA < 22;   // 1.11 · 1.16 (Stefany 14/12 16:38 'no dia que ele completar, às 6 da manhã'): o desbloqueio do dia da liberação (DESBWA_/D91X_) sai a partir das 6h; os outros avisos continuam a partir das 7h
        const soAvisos = GM_getValue('wa_so_avisos', 0) === 1;   // 1.12: só com a marca explícita (ligada no Chrome do atendimento por __R.dinsWaSoAvisos(1)) — o Chrome da varredura nunca é afetado
        if (soAvisos && !ehAviso) return;   // 1.12: Chrome do atendimento → nunca varredura
        if (ocupado || (!horario() && !ehAviso) || !appPronto()) return;   // WhatsApp ainda carregando: só espera (nunca recarrega)
        if (semConexao()) { GM_setValue('wa_status', { t: Date.now(), m: 'WhatsApp Web sem conexão — esperando para enviar' }); return; }   // 1.8
        const pend = ehAviso ? avisos : fila().filter(x => x.estado === 'pendente' && x.fone && x.caso !== 'aviso');
        if (!pend.length) return;
        const prox = +GM_getValue('wa_prox', 0) || 0;
        if (!ehAviso && prox - Date.now() > 86400000) return;                            // pausado à mão (dinsWaPausar)
        const naEspera = !ehAviso && Date.now() < prox;                                  // 4 a 6 min entre envios (1.5: na espera só confere o próximo, não envia)
        const hora = new Date(); const mh = 'wa_hora_' + hora.toDateString() + '_' + hora.getHours();
        // 1.6 (Stefany 18/11 11:37: "como a varredura está atrasada… não precisa limitar no máximo 10 por hora, vou deixar ele rodar direto"): sem teto por hora; a cadência de 4 a 6 min entre envios continua
        if ((+GM_getValue(mh, 0) || 0) >= 999) return;
        const alvo = pend[0];
        if (naEspera && alvo.preOk && Date.now() - alvo.preOk < 15 * 60000) return;   // o próximo já foi conferido: só espera o horário
        const adia = ms => ehAviso ? null : GM_setValue('wa_prox', naEspera ? Math.max(prox, Date.now() + ms) : Date.now() + ms);   // na espera nunca encurta o intervalo
        const numero = alvo.foneAlt || dig(alvo.fone);
        ocupado = true;
        try {
          // conversa aberta pelo endereço (jeito antigo, só como reserva) já está na tela?
          // 1.15: aviso → envio direto (não depende da tela; funciona com a aba atrás das outras)
          if (alvo.caso === 'aviso' && GM_getValue('wa_direto', 1) !== 0 && String(alvo.texto || '').trim()) {
            const d115 = await enviarDireto(numero, String(alvo.texto));
            log(alvo.nome || alvo.hash.slice(0, 5), '→ direto:', d115.ok ? 'ok' : d115.motivo);
            const at115 = fila().find(x => x.hash === alvo.hash && x.criado === alvo.criado);
            if (d115.ok) { marca(alvo, { estado: 'enviado', quando: Date.now(), via: 'direto 1.15', motivo: (at115 && at115.estado !== 'pendente' && at115.motivo) ? 'saiu pelo WhatsApp Web (antes: ' + String(at115.motivo).slice(0, 60) + ')' : '' }); GM_setValue('wa_status', { t: Date.now(), m: 'ok ' + (alvo.nome || alvo.hash.slice(0, 5)) });
              try { localStorage.setItem('dins_wa_ultimo', JSON.stringify({ nome: alvo.nome, caso: alvo.caso, hora: new Date().toLocaleTimeString('pt-BR').slice(0, 5) })); } catch (e) {} return; }
            if (d115.fora || !d115.antes) { marca(alvo, { estado: 'erro', motivo: d115.motivo }); return; }
            if (!at115 || at115.estado !== 'pendente') return;   // já foi dado como vencido/tratado enquanto tentava: não manda depois
          }
          const abrindo = (() => { try { return JSON.parse(sessionStorage.getItem('dins_wa_abrindo') || 'null'); } catch (e) { return null; } })();
          let r = (abrindo && abrindo.hash === alvo.hash && caixaMsg()) ? 'aberta pelo endereço' : await abrirPeloMais(numero);
          log(alvo.nome || alvo.hash.slice(0, 5), '→', r);
          if (!/ok|já aberta|aberta pelo endereço/.test(r)) {
            if (/inv[aá]lido|não está no WhatsApp|isn.t on WhatsApp/i.test(document.body.innerText)) { marca(alvo, { estado: 'erro', motivo: 'número não está no WhatsApp' }); adia(60000); return; }
            const tent = (alvo.tentAbrir || 0) + 1;
            const semNove = /^55\d{2}9\d{8}$/.test(dig(alvo.fone)) && tent === 1 && /não apareceu/.test(r);
            if (semNove) { marca(alvo, { tentAbrir: tent, foneAlt: dig(alvo.fone).replace(/^(55\d{2})9/, '$1') }); adia(20000); return; }
            if (tent <= 2 && alvo.caso !== 'aviso' && !(abrindo && abrindo.hash === alvo.hash)) {   // reserva: UMA vez pelo endereço — 3.47: aviso NUNCA recarrega o WhatsApp
              marca(alvo, { tentAbrir: tent });
              sessionStorage.setItem('dins_wa_abrindo', JSON.stringify({ hash: alvo.hash, t: Date.now() }));
              location.href = 'https://web.whatsapp.com/send?phone=' + dig(alvo.fone); return;
            }
            sessionStorage.removeItem('dins_wa_abrindo');
            marca(alvo, { estado: 'erro', motivo: 'a conversa não abriu (' + r + ') — conferir o número' }); adia(60000); return;
          }
          sessionStorage.removeItem('dins_wa_abrindo');
          const cx = caixaMsg();
          const cab = numeroCab(), al = chave(numero);
          if (cab && cab !== al && cab !== chave(alvo.fone)) { marca(alvo, { estado: 'erro', motivo: 'número do cabeçalho não confere' }); adia(30000); return; }
          // quem já tem mensagem nossa sem resposta (últimos 7 dias) NÃO recebe outra
          await esp(2500);
          const linhas = [...document.querySelectorAll('#main [role="row"]')].filter(x => x.innerText.trim() && !/protegidas com a criptografia/i.test(x.innerText));
          const ehNossa = x => !!x.querySelector('[data-icon*="tail-out"],[data-icon*="msg-dblcheck"],[data-icon*="msg-check"],[data-icon*="msg-time"]');
          const dataDe = x => { const e = x && x.querySelector('[data-pre-plain-text]'); const m = e && /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(e.getAttribute('data-pre-plain-text') || ''); return m ? new Date(+m[3], +m[2] - 1, +m[1]).getTime() : 0; };
          const ult = linhas[linhas.length - 1];
          if (!ehAviso && ult && ehNossa(ult)) { const dt = dataDe(ult); const dias = dt ? (Date.now() - dt) / 86400000 : 0;
            if (!dt || dias < 7) { marca(alvo, { estado: 'pulado', motivo: 'já tem mensagem nossa sem resposta no WhatsApp' + (dt ? ' (há ' + Math.floor(dias) + ' dia(s))' : '') }); adia(20000); return; } }
          if ((cx.innerText || '').trim()) { marca(alvo, { estado: 'erro', motivo: 'a caixa já tinha texto (rascunho)' }); adia(60000); return; }
          if (naEspera) { marca(alvo, { preOk: Date.now() }); log(alvo.nome || alvo.hash.slice(0, 5), '→ conferido, espera o horário'); return; }   // 1.5: pode receber — envia quando o intervalo fechar
          const msg = alvo.caso === 'aviso' ? String(alvo.texto || '') : texto(alvo.caso, alvo.nome);
          cx.focus(); await esp(400);
          try { const dt = new DataTransfer(); dt.setData('text/plain', msg); cx.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); } catch (e) {}
          await esp(1500);
          if (!cx.innerText.trim()) { marca(alvo, { estado: 'erro', motivo: 'o texto não entrou na caixa' }); adia(60000); return; }
          const quebras = cx.querySelectorAll('p, br').length > 2 || (cx.innerText.match(/\n/g) || []).length >= 4;
          if (!quebras) { marca(alvo, { estado: 'erro', motivo: 'o texto entrou sem as quebras de linha — NÃO enviado (rascunho na caixa)' }); (ehAviso || GM_setValue('wa_prox', Date.now() + 365 * 86400000)); return; }
          const ic = document.querySelector('#main footer [data-icon="send"], #main footer [data-icon="wds-ic-send-filled"]');
          const bt = document.querySelector('#main footer button[aria-label="Enviar"]') || (ic && ic.closest('button, [role="button"]'));
          if (!bt) { marca(alvo, { estado: 'erro', motivo: 'botão de enviar não encontrado (rascunho na caixa)' }); (ehAviso || GM_setValue('wa_prox', Date.now() + 365 * 86400000)); return; }
          const ehOut114 = x => !!(x && x.querySelector('[aria-label^="Você"], [aria-label^="You"], [data-icon*="tail-out"], .message-out')); const nAntes114 = [...document.querySelectorAll('#main [role="row"]')].filter(ehOut114).length;
          bt.click(); await esp(3000);
          if (cx.innerText.trim()) { marca(alvo, { estado: 'erro', motivo: 'a caixa continuou cheia depois de enviar' }); (ehAviso || GM_setValue('wa_prox', Date.now() + 365 * 86400000)); return; }
          // 1.8: só é ENVIADA com o ✓ do WhatsApp (reloginho = ainda não saiu)
          { const lp113 = s => String(s || '').replace(/[*_~\u0060]/g, '').replace(/[^\p{L}\p{N}\s.,!?:;()-]/gu, '').replace(/\s+/g, ' ').trim(); const tl113 = lp113(msg); const ini = tl113.slice(0, 22), fim113 = tl113.length <= 400 ? tl113.slice(-14) : ''; let st = '';   /* 1.13 (09/12): negrito e emoji no começo do texto não aparecem iguais no balão — a conferência dava 'sem balão' para mensagem que tinha saído */
            for (let i = 0; i < 25; i++) { await esp(1000);
              const rows = [...document.querySelectorAll('#main [role="row"]')].filter(x => { const tx113 = lp113(x.innerText); return tx113.includes(ini) && tx113.includes(fim113); });
              let r0 = rows[rows.length - 1];
              if (!r0 && i >= 5) { const todas114 = [...document.querySelectorAll('#main [role="row"]')].filter(x => x.innerText.trim()); const ult114 = todas114[todas114.length - 1]; const meio114 = tl113.length >= 40 ? tl113.slice(Math.floor(tl113.length / 2) - 8, Math.floor(tl113.length / 2) + 8) : tl113.slice(0, 12);
                if (ult114 && ehOut114(ult114) && (todas114.filter(ehOut114).length > nAntes114 || lp113(ult114.innerText).includes(meio114))) r0 = ult114; }   /* 1.14: o último balão é nosso e é novo → é a mensagem que acabou de sair */
              // 1.9 (14:58: o ✓ do WhatsApp novo não tem mais o nome "msg-check" → deu "sem ícone" numa mensagem que saiu): ok = qualquer ícone de check; reloginho = ícone de relógio/pendente
              const relo = r0 && r0.querySelector('[data-icon*="time"],[data-icon*="clock"],[data-icon*="pending"],[aria-label*="endente"],[aria-label*="ending"]');
              st = !r0 ? 'sem balão' : relo ? 'reloginho' : r0.querySelector('[data-icon*="check"],[aria-label*="Enviada"],[aria-label*="Entregue"],[aria-label*="Lida"],[aria-label*="Sent"],[aria-label*="Delivered"],[aria-label*="Read"]') ? 'ok' : 'sem ícone';
              if (st === 'ok') break; }
            if (st === 'sem ícone') st = 'ok';   // balão saiu e não está no reloginho → enviado
            if (st !== 'ok') { marca(alvo, { estado: 'erro', motivo: 'mensagem NÃO confirmada pelo WhatsApp (' + st + ' depois de 25 s) — conferir a conexão do WhatsApp Web' });
              (ehAviso || GM_setValue('wa_prox', Date.now() + 365 * 86400000)); GM_setValue('wa_status', { t: Date.now(), m: 'PAUSADO: mensagem ficou no ' + st }); log(alvo.nome || alvo.hash.slice(0, 5), '→ NÃO confirmada (' + st + ') — envio pausado'); return; } }
          marca(alvo, { estado: 'enviado', quando: Date.now() });
          GM_setValue('wa_status', { t: Date.now(), m: 'ok ' + (alvo.nome || alvo.hash.slice(0, 5)) });
          if (!ehAviso) GM_setValue(mh, (+GM_getValue(mh, 0) || 0) + 1);
          if (!ehAviso) GM_setValue('wa_prox', Date.now() + (3 + Math.random() * 1.5) * 60000);   // 1.7 (Stefany 18/11 11:58: 'demorou 8 min de intervalo'): espera 3 a 4,5 min — com a conferência do próximo, o envio fica entre 4 e 6 min
          try { localStorage.setItem('dins_wa_ultimo', JSON.stringify({ nome: alvo.nome, caso: alvo.caso, hora: new Date().toLocaleTimeString('pt-BR').slice(0, 5) })); } catch (e) {}
        } catch (e) { marca(alvo, { estado: 'erro', motivo: String(e.message || e) }); }
        finally { ocupado = false; }
      };
      (async () => { await esp(12000); for (;;) { try { await tick(); } catch (e) {} await esp(15000); } })();   // 1.3: laço pelo Worker (sem freio de aba em segundo plano)
      try { (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window).dinsWaAbrirTeste = abrirPeloMais; } catch (e) {}   // teste à mão: só abre, não envia
    };
    const pegarWa = url => new Promise(res => { try { GM_xmlhttpRequest({ method: 'GET', url, nocache: true, timeout: 15000, headers: { 'Cache-Control': 'no-cache' }, onload: r => res(r.status === 200 ? r.responseText : ''), onerror: () => res(''), ontimeout: () => res('') }); } catch (e) { res(''); } });
    const WAURL = ref => 'https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/' + ref + '/dinseguro-wa.js';
    (async () => {
      let codigo = '';
      try { codigo = await pegarWa(WAURL('main') + '?t=' + Date.now()); } catch (e) {}   /* 3.50: sem api.github.com */
      if (codigo && /Dinseguro — envio da varredura/.test(codigo)) { GM_setValue('wa_cache', codigo); } else codigo = GM_getValue('wa_cache', '');
      if (codigo) { try { new Function('GM_getValue', 'GM_setValue', 'unsafeWindow', 'GM_openInTab', codigo)(GM_getValue, GM_setValue, UW, typeof GM_openInTab !== 'undefined' ? GM_openInTab : undefined); console.log('[Dinseguro] WhatsApp: módulo do GitHub', (codigo.match(/Versão WA: ([\d.]+)/) || [])[1]); try { localStorage.setItem('dins_wa_modulo', 'github ' + ((codigo.match(/Versão WA: ([\d.]+)/) || [])[1] || '')); } catch (e) {} return; } catch (e) { console.warn('[Dinseguro] WhatsApp: não deu para rodar o módulo baixado — uso a cópia embutida', e); } }
      try { localStorage.setItem('dins_wa_modulo', 'embutido 1.21'); } catch (e) {}
      embutido();
    })();
    return;   // no WhatsApp Web o robô principal não roda (não precisa)
  }
  const REPO = 'atendimentodinseguro-pixel/dinseguro-robo';
  const RAW = ref => 'https://raw.githubusercontent.com/' + REPO + '/' + ref + '/dinseguro-core.js';

  const rodar = (codigo, origem) => {
    try {
      if (window.__dinsCoreRodou) { console.log('[Dinseguro] robô já rodando pela cópia do @require (eval bloqueado neste site)'); return; }
      // 3.35 (17/11 20:30): passa também GM_xmlhttpRequest e GM_registerMenuCommand (digitação pela API do New Corban — robô 7.86)
      new Function('GM_getValue', 'GM_setValue', 'GM_notification', 'GM_setClipboard', 'unsafeWindow', 'GM_xmlhttpRequest', 'GM_registerMenuCommand', 'GM_openInTab', 'var __dinsViaEvalLocal = 1;\n' + codigo)(   // 3.57 (20/12): GM_openInTab para o robô reabrir as abas que caem
   // 3.13: avisa o core que veio pelo eval
        GM_getValue, GM_setValue, GM_notification, GM_setClipboard,
        typeof unsafeWindow !== 'undefined' ? unsafeWindow : window,
        typeof GM_xmlhttpRequest !== 'undefined' ? GM_xmlhttpRequest : undefined,
        typeof GM_registerMenuCommand !== 'undefined' ? GM_registerMenuCommand : undefined,
        typeof GM_openInTab !== 'undefined' ? GM_openInTab : undefined);
      console.log('[Dinseguro] robô carregado (' + origem + ')');
    } catch (e) { console.error('[Dinseguro] erro ao rodar o robô', e); }
  };

  // baixa um endereço: fetch primeiro (não precisa de permissão), GM_xmlhttpRequest como reserva
  const pegar = url => new Promise(resolve => {
    const reserva = () => {
      try {
        GM_xmlhttpRequest({ method: 'GET', url, nocache: true, timeout: 15000,
          headers: { 'Cache-Control': 'no-cache' },
          onload: r => resolve(r.status === 200 ? r.responseText : ''),
          onerror: () => resolve(''), ontimeout: () => resolve('') });
      } catch (e) { resolve(''); }
    };
    try {
      fetch(url, { cache: 'no-store' }).then(r => (r.ok ? r.text() : '')).then(t => (t ? resolve(t) : reserva())).catch(reserva);
    } catch (e) { reserva(); }
  });

  // o endereço do "main" fica em cache no GitHub; o do commit não.
  async function baixarCore() {
    // 3.50 (Stefany 30/11 17:38 "toda mudança você testa"): o teste mostrou as abas presas na versão velha porque a consulta do GitHub (api.github.com,
    // 60 por hora no computador todo) estava esgotada até 18:03. O robô agora baixa direto do arquivo (raw), que não tem esse limite — sem api.github.com.
    return await pegar(RAW('main') + '?t=' + Date.now());
  }


  const guardado = GM_getValue('core_cache', '');

  // 1. começa já com o que tem guardado
  if (guardado) rodar(guardado, 'cópia guardada');

  // 2. busca a versão nova em segundo plano; vale no próximo F5
  baixarCore().then(codigo => {
    if (!codigo || !/Dinseguro/.test(codigo)) {
      if (!guardado) console.error('[Dinseguro] não consegui baixar o robô e não tenho cópia guardada');
      return;
    }
    const v = (codigo.match(/Versão: ([\d.]+)/) || [])[1] || '?';
    if (codigo === guardado) { try { localStorage.removeItem('dins_versao_nova'); } catch (e) {} return; }
    GM_setValue('core_cache', codigo);
    if (guardado) {
      try { localStorage.setItem('dins_versao_nova', v); } catch (e) {}
      console.log('[Dinseguro] versão ' + v + ' baixada; entra no próximo F5');
    } else rodar(codigo, 'baixado ' + v);   // primeira vez: roda na hora
  });
})();
