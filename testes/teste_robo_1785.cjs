/* 17.85: C6 Autorizador — cancelamento que não para na lista de avisos, avisos guardados cedo (script dos avisos), ordem de
   cancelamento na frente do documento e o SILÊNCIO depois de abrir a DOCUMENTAÇÃO. Roda os trechos reais do dinseguro-core.js. Dados falsos. */
const fs = require('fs'); const core = fs.readFileSync(__dirname + '/../dinseguro-core.js', 'utf8');
const corta = (a, b) => { const i = core.indexOf(a), f = core.indexOf(b, i); if (i < 0 || f < 0) throw new Error('trecho não achado: ' + a); return core.slice(i, f + b.length); };
const { cedo1785, trava1785 } = new Function(corta('/* 1785-CEDO-INI */', '/* 1785-CEDO-FIM */') + '; return { cedo1785, trava1785 };')();
const nomeIgual = new Function(corta('/* 1780-NOME-INI */', '/* 1780-NOME-FIM */') + '; return nome1780;')();
const tick = new Function(corta('/* 1780-TICK-INI */', '/* 1780-TICK-FIM */') + '; return canc1780;')();
const confEst = new Function(corta('/* 1789-CONF-INI */', '/* 1789-CONF-FIM */') + '; return conf1789;')();   /* 17.89: a conferência na hora de executar entra na rotina */
let bad = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (!c) bad++; };
const NUM = '900000001', NOME = 'MARIA APARECIDA DO TESTE';
const MIN = 60000, AG = new Date(2026, 11, 23, 12, 3, 0).getTime();

// ───── 1. o aviso do registro em uso ─────
const USO = 'O registro está sendo utilizado pelo usuário: 00000000000_000000.Em outra instância desde 23/12/2026 11:35:33 com previsão de desbloqueio em 23/12/2026 12:18:32 do tipo T e o bloqueio ocorreu no sequencial 1 da proposta.\nNúmero da Proposta: ' + NUM;
let u = trava1785.uso(USO, AG);
T('lê o nº da proposta e o horário de desbloqueio do aviso do C6', u && u.num === NUM && u.ate === new Date(2026, 11, 23, 12, 18, 32).getTime() + 90000, u);
u = trava1785.uso(USO, new Date(2026, 11, 23, 12, 30, 0).getTime()); T('horário já passado → espera só 2 min', u && u.ate === new Date(2026, 11, 23, 12, 32, 0).getTime(), u);
u = trava1785.uso('O registro está sendo utilizado pelo usuário X.\nNúmero da Proposta: ' + NUM, AG); T('aviso sem horário → 47 min', u && u.num === NUM && u.ate === AG + 47 * MIN, u);
u = trava1785.uso('O registro está sendo utilizado… previsão de desbloqueio em 24/12/2026 23:00:00', AG); T('horário absurdo (mais de 6 h) → 47 min', u && u.ate === AG + 47 * MIN, u);
T('outro aviso do C6 não é registro em uso', trava1785.uso('Proposta cancelada com sucesso!', AG) === null && trava1785.uso('', AG) === null);

// ───── 2. o silêncio (GM c6doc_trava1785) ─────
const gm = (ini = {}) => { const G = Object.assign({}, ini); return { G, g: (k, d) => (k in G ? G[k] : d), s: (k, v) => { G[k] = v; } }; };
let M = gm(); T('sem abertura não há silêncio', trava1785.le(M.g, AG) === null);
trava1785.poe(M.g, M.s, NUM, AG); T('abrir a DOCUMENTAÇÃO → silêncio de 47 min', trava1785.le(M.g, AG + 46 * MIN) && trava1785.le(M.g, AG + 46 * MIN).num === NUM && trava1785.le(M.g, AG + 48 * MIN) === null, M.G);
trava1785.poe(M.g, M.s, NUM, AG + 20 * MIN); T('o C6 repetiu a abertura 20 min depois → o silêncio vai até 47 min DESSA abertura', trava1785.le(M.g, AG + 60 * MIN) && !trava1785.le(M.g, AG + 68 * MIN), M.G);
trava1785.poe(M.g, M.s, NUM, AG + 21 * MIN, AG + 30 * MIN); T('horário menor não encurta o silêncio da mesma proposta', trava1785.le(M.g, AG + 60 * MIN) !== null, M.G);
trava1785.solta(M.g, M.s, '900000002'); T('soltar OUTRA proposta não tira o silêncio', trava1785.le(M.g, AG + 30 * MIN) !== null);
trava1785.solta(M.g, M.s, NUM); T('saiu pelo Voltar / terminou → silêncio acaba', trava1785.le(M.g, AG + 30 * MIN) === null);
trava1785.poe(M.g, M.s, NUM, AG, AG + 15 * MIN + 90000); T('com o horário que o C6 informou, o silêncio vai só até ele', trava1785.le(M.g, AG + 16 * MIN) !== null && trava1785.le(M.g, AG + 17 * MIN) === null, M.G);
trava1785.solta(M.g, M.s, ''); T('soltar sem número (saída pelo Voltar da tela) tira qualquer silêncio', trava1785.le(M.g, AG + 1) === null);
M = gm({ v1785_off: 1 }); trava1785.poe(M.g, M.s, NUM, AG); T('GM v1785_off = 1 → não marca nem respeita silêncio', !M.G.c6doc_trava1785 && trava1785.le(gm({ v1785_off: 1, c6doc_trava1785: { num: NUM, ate: AG + MIN } }).g, AG) === null, M.G);

// ───── 3. avisos guardados antes de a página carregar ─────
const ss = o => ({ getItem: k => (k in o ? o[k] : null) });
let c = cedo1785({ __dinsAvC6: [{ t: 100, m: 'a' }, { t: 300, m: 'c' }] }, ss({ dins_av_c6: JSON.stringify([{ t: 200, m: 'b' }, { t: 300, m: 'c' }, { t: 50, m: 'velho' }]) }), 100);
T('junta os avisos da página e os da aba, sem repetir, em ordem e só os novos', c.map(x => x.m).join() === 'a,b,c', c);
T('sem o script dos avisos instalado → lista vazia, sem erro', cedo1785({}, ss({}), 0).length === 0 && cedo1785({ __dinsAvC6: 'x' }, ss({ dins_av_c6: '{quebrado' }), 0).length === 0);

// ───── 4. cancelamento ─────
const mundo = (o = {}) => { const M = { GM: { canc1785_on: 1, esteira_c62: { [NUM]: { sit: 'PEN', ativ: 'AGUARDA FORM DIG WEB', form: 'NÃO INICIADO', t: 1000 } }, canc_vivas: { t: 1000, ids: ['cq_' + NUM] }, canc_fila: [{ id: 'cq_' + NUM, num: NUM, nome: NOME, t: 1000 }], doc_res: {}, ...(o.GM || {}) }, ss: {}, caminho: '/WebAutorizador/MenuWeb/Esteira/AprovacaoConsulta/UI.AprovacaoConsultaAnd.aspx', idas: [], logs: [], cliques: 0, W: o.W || {}, num: '', nome: '', cedo: [] };
  const opt = t => ({ textContent: t, selected: false });
  let O = ['000001 - Cancelamento', '000003 - Decurso de Prazo'].map(opt), D = [];
  const recarrega = (limpa) => { M.W = o.W ? Object.assign({}, o.W) : {}; if (limpa) { M.num = ''; M.nome = ''; O = ['000001 - Cancelamento', '000003 - Decurso de Prazo'].map(opt); D = []; } };   // página nova: as variáveis da página somem
  const iN = { get value() { return M.num; }, set value(v) { M.num = v; }, dispatchEvent() { if (o.recarga) { recarrega(false); if (o.jaCancelada) { M.cedo.push({ t: M.t, m: 'Proposta já se encontra cancelada!' }); M.num = ''; } else M.nome = NOME; } else if (o.jaCancelada) M.W.alert('Proposta já se encontra cancelada!'); else M.nome = NOME; } };
  const iC = { get value() { return M.nome; } };
  const mv = { click() { const sel = O.filter(x => x.selected); O = O.filter(x => !x.selected); D = D.concat(sel); } };
  const conf = { click() { M.cliques++; if (o.recarga) { recarrega(true); if (!o.semAviso) M.cedo.push({ t: M.t, m: o.resposta || 'Proposta cancelada com sucesso!' }); } else M.W.alert(o.resposta || 'Proposta cancelada com sucesso!'); } };
  M.doc = { querySelector: s => /txtNumeroProposta/.test(s) ? iN : /txtNomeCliente/.test(s) ? iC : /btnMoverParaDestino/.test(s) ? mv : /btnConfirmar/.test(s) ? conf : null, querySelectorAll: s => /LsOrigem/.test(s) ? O : /lsDestino/.test(s) ? D : [] };
  M.SS = { getItem: k => (k in M.ss ? M.ss[k] : null), setItem: (k, v) => { M.ss[k] = String(v); }, removeItem: k => { delete M.ss[k]; } };
  M.roda = async agora => { M.t = agora; return tick({ d: M.doc, SS: M.SS, g: (k, d) => (k in M.GM ? M.GM[k] : d), s: (k, v) => { M.GM[k] = v; }, W: M.W, agora, log: m => M.logs.push(m), ocupado: () => false, vai: cm => { M.idas.push(cm); M.caminho = cm; recarrega(true); }, caminho: M.caminho, nomeIgual, conf: confEst, Ev: function () {}, cedo: o.semScript ? undefined : desde => M.cedo.filter(x => x.t >= desde) }); };
  M.ate = async (n = 14) => { let r = '', t = 2000; for (let i = 0; i < n; i++) { r = await M.roda(t); t += 3000; if (r === 'ok' || r === 'erro') break; } return r; };
  return M; };
(async () => {
  let M = mundo({ W: { __canc1780: function ordens() {} } }); let r = await M.ate();
  T('a função das ordens (__canc1780) na página NÃO atrapalha mais: cancela', r === 'ok' && M.cliques === 1 && /cancelada no C6/.test(M.GM.doc_res['cq_' + NUM].d), { r, res: M.GM.doc_res, logs: M.logs });
  T('a lista de avisos tem nome próprio', /W\.__cancAv1785/.test(corta('/* 1780-TICK-INI */', '/* 1780-TICK-FIM */')) && !/W\.__canc1780\b/.test(corta('/* 1780-TICK-INI */', '/* 1780-TICK-FIM */')));
  M = mundo({ recarga: 1 }); r = await M.ate();
  T('o C6 recarrega a página a cada passo e o aviso vem do script dos avisos → cancela e lê "cancelada com sucesso"', r === 'ok' && M.cliques === 1 && /cancelada no C6/.test(M.GM.doc_res['cq_' + NUM].d), { r, res: M.GM.doc_res });
  M = mundo({ recarga: 1, jaCancelada: 1 }); r = await M.ate();
  T('página recarregada com "já se encontra cancelada" → ok sem clicar em Confirmar', r === 'ok' && M.cliques === 0 && /já estava cancelada/.test(M.GM.doc_res['cq_' + NUM].d), M.GM.doc_res);
  M = mundo({ recarga: 1, resposta: 'Proposta nao pode ser cancelada nesta atividade' }); r = await M.ate();
  T('página recarregada com recusa do C6 → erro com o texto do banco', r === 'erro' && /o C6 respondeu: Proposta nao pode/.test(M.GM.doc_res['cq_' + NUM].d), M.GM.doc_res);
  M = mundo({ recarga: 1, semAviso: 1 }); r = await M.ate(20);
  T('Confirmar recarregou, tela em branco e nenhuma resposta lida → NÃO clica de novo; manda conferir', r === 'erro' && M.cliques === 1 && /voltou em branco/.test(M.GM.doc_res['cq_' + NUM].d) && /não cliquei de novo/.test(M.GM.doc_res['cq_' + NUM].d), { r, c: M.cliques, res: M.GM.doc_res });
  M = mundo({ recarga: 1, semAviso: 1, GM: { v1785_off: 1 } }); r = await M.ate(30);
  T('GM v1785_off = 1 → como antes (tenta o Confirmar de novo)', M.cliques >= 1 && !/voltou em branco/.test(JSON.stringify(M.GM.doc_res)), { r, c: M.cliques, res: M.GM.doc_res });
  M = mundo({ recarga: 1, semScript: 1, semAviso: 1 }); r = await M.ate(20);
  T('sem o script dos avisos a rotina não quebra (mesma saída: conferir, sem 2º clique)', r === 'erro' && M.cliques === 1, { r, c: M.cliques });
  M = mundo(); r = await M.ate(); T('tela que não recarrega (como no teste antigo) continua cancelando', r === 'ok' && M.cliques === 1, { r });

  // ───── 5. a rotina do documento (trechos do código) ─────
  const i0 = core.indexOf("setInterval(async () => { if (ocupD27) return; let it = null; try { if (+GM_getValue('doc_c6_off', 0) === 1) return;"); const volta = core.slice(i0, i0 + 5000);
  T('começo da volta do documento: cancelamento esperando passa na frente', /canc_fila[^;]*\.some\(x => x && x\.id && !R85\[x\.id\][^;]*\)\) return;/.test(volta), 0);
  T('começo da volta do documento: silêncio respeitado', /if \(trava1785\.le\(GM_getValue, ag85\)\) return;/.test(volta), 0);
  T('retomada em andamento, DOCUMENTAÇÃO aberta e Aprova não esperam o silêncio', /if \(!naCn85 && !c85 && !sessionStorage\.getItem\('dins_c6aprova64'\)\)/.test(volta), 0);
  T('marca de abertura com mais de 5 min fora da DOCUMENTAÇÃO é descartada', /ag85 - \(\+c85\.t \|\| 0\) >= 5 \* 60000\) \{ sessionStorage\.removeItem\('dins_c6cont'\)/.test(volta), 0);
  T('aviso do registro em uso lido → pausa a proposta, marca o silêncio e sai da volta', /trava1785\.uso\(x\.m, ag85\)/.test(volta) && /P85\[U85\.num\] = Math\.max/.test(volta) && /trava1785\.poe\(GM_getValue, GM_setValue, U85\.num, ag85, U85\.ate\)/.test(volta), 0);
  T('o clique do robô na atividade marca o silêncio', /GM_setValue\('c6doc_pausa1761', P69\); \} \} catch \(e\) \{\} try \{ trava1785\.poe\(GM_getValue, GM_setValue, num, Date\.now\(\)\); \}/.test(core), 0);
  T('abertura repetida pelo C6 (DOCUMENTAÇÃO sem pedido) renova o silêncio', /if \(nums72\.length === 1\) trava1785\.poe\(GM_getValue, GM_setValue, nums72\[0\], Date\.now\(\)\)/.test(core), 0);
  T('sair pelo Voltar e terminar o documento soltam o silêncio', (core.match(/trava1785\.solta\(/g) || []).length >= 6, (core.match(/trava1785\.solta\(/g) || []).length);
  T('o cancelamento recebe o leitor dos avisos guardados', /cedo: desde => \(\+GM_getValue\('v1785_off', 0\) \? \[\] : cedo1785\(W, sessionStorage, desde\)\)/.test(core), 0);
  T('versão 17.85', /const VERSAO(_17_85)? = '17\.85';/.test(core) && /const VERSAO_1784 = '17\.84';/.test(core), 0);   /* a 17.85 virou VERSAO_17_85 */

  // ───── 6. o script dos avisos ─────
  const us = fs.readFileSync(__dirname + '/../dinseguro-c6-avisos.user.js', 'utf8');
  T('script dos avisos: só no C6, entra antes da página e roda no mundo da página', /@match\s+https:\/\/c6\.c6consig\.com\.br\/\*/.test(us) && (us.match(/@match/g) || []).length === 1 && /@run-at\s+document-start/.test(us) && /@grant\s+none/.test(us), 0);
  const corpo = us.slice(us.indexOf('(function () {'));
  const pagina = () => { const st = {}; const w = { sessionStorage: { getItem: k => (k in st ? st[k] : null), setItem: (k, v) => { st[k] = String(v); } }, document: { body: null, addEventListener() {}, getElementById: () => null, createElement: () => ({ style: {}, remove() {} }), documentElement: { appendChild() {} } }, setTimeout: () => 0, clearTimeout() {} }; new Function('window', 'document', 'sessionStorage', 'setTimeout', 'clearTimeout', corpo)(w, w.document, w.sessionStorage, w.setTimeout, w.clearTimeout); return { w, st }; };
  let P = pagina(); const ret = P.w.alert('Proposta cancelada com sucesso!'); const cf = P.w.confirm('Confirma?');
  T('script dos avisos: alert não abre janela (só guarda) e confirm responde OK', ret === undefined && cf === true && P.w.__dinsAvC6.length === 2 && P.w.__dinsAvC6[0].m === 'Proposta cancelada com sucesso!', P.w.__dinsAvC6);
  T('script dos avisos: o aviso fica guardado na aba para a página seguinte', JSON.parse(P.st.dins_av_c6).length === 2 && JSON.parse(P.st.dins_av_c6)[1].k === 'confirm', P.st);
  for (let i = 0; i < 20; i++) P.w.alert('aviso ' + i); T('script dos avisos: guarda só os 12 últimos na aba', JSON.parse(P.st.dins_av_c6).length === 12 && /aviso 19/.test(JSON.parse(P.st.dins_av_c6)[11].m));
  T('o robô lê o que o script guardou', cedo1785(P.w, P.w.sessionStorage, 0).some(x => x.m === 'Proposta cancelada com sucesso!'));
  T('script dos avisos: não lê nem manda dado, não clica', !/fetch\(|XMLHttpRequest|\.click\(|GM_|cookie|FISession/i.test(corpo), 0);
  // cancelamento automático DESLIGADO (era o padrão na 17.85; desde a 17.89 é a chave GM canc1789_off = 1, porque a conferência na hora de executar passou a existir)
  M = mundo({ GM: { canc1789_off: 1 } }); r = await M.roda(5000);
  T('cancelamento desligado pela chave: não abre a tela de cancelar nem clica', r === 'off89' && M.idas.length === 0 && M.cliques === 0, { r, idas: M.idas });
  T('cancelamento desligado: a ordem volta à nuvem como erro "cancelar à mão" e sai da fila', !!M.GM.doc_res['cq_' + NUM] && M.GM.doc_res['cq_' + NUM].r === 'erro' && /DESLIGADO/.test(M.GM.doc_res['cq_' + NUM].d) && /à mão/.test(M.GM.doc_res['cq_' + NUM].d) && /NÃO assinada/.test(M.GM.doc_res['cq_' + NUM].d) && M.GM.canc_fila.length === 0, M.GM);
  r = await M.roda(8000); M.GM.canc_fila = [{ id: 'cq_' + NUM, num: NUM, nome: NOME, t: 7000 }]; r = await M.roda(11000);
  T('cancelamento desligado: a mesma ordem reenviada não gera aviso em dobro e a fila volta a ficar vazia', M.logs.filter(x => /desligado/.test(x)).length === 1 && M.GM.canc_fila.length === 0, M.logs);
  M = mundo({ GM: { canc1789_off: 1 } }); M.ss.dins_canc = JSON.stringify({ id: 'cq_' + NUM, num: NUM, passo: 'numero', t: 1, t0: 1 }); M.ss.dins_doc_ocup = '1'; r = await M.roda(5000);
  T('cancelamento desligado no meio de uma ordem: larga a ordem e solta a aba', r === 'off89' && !('dins_canc' in M.ss) && !('dins_doc_ocup' in M.ss), M.ss);
  M = mundo({ GM: { canc1789_off: 1, v1780_off: 1 } }); r = await M.roda(5000);
  T('chave antiga do cancelamento (v1780_off) continua mandando: nem devolve a ordem', r === 'off' && !M.GM.doc_res['cq_' + NUM] && M.GM.canc_fila.length === 1, { r });
  T('documento do C6 não espera ordem de cancelar quando o cancelamento está desligado', core.includes("if (!+GM_getValue('v1780_off', 0) && !+GM_getValue('canc1789_off', 0) && (GM_getValue('canc_fila', []) || []).some("), 0);   /* 17.89: a chave mudou de nome e de sentido */
  T('a nota da 17.85 continua no arquivo (desde a 17.89 o cancelamento automático é ligado, com conferência na hora)', /const VERSAO(_17_85)? = '17\.85';/.test(core) && /CANCELAMENTO AUTOMÁTICO DESLIGADO POR PADRÃO/.test(core) && /GM canc1789_off = 1 desliga/.test(core), 0);
  console.log(bad + ' errados'); process.exit(bad ? 1 : 0);
})();
