/* 17.89: cancelamento automático no C6 LIGADO, com a conferência NA HORA de executar (assinatura na esteira lida agora pelo robô +
   ordem ainda viva na nuvem). Roda os trechos reais do dinseguro-core.js numa tela de mentira. Dados falsos. */
const fs = require('fs'); const core = fs.readFileSync(__dirname + '/../dinseguro-core.js', 'utf8');
const corta = (a, b) => { const i = core.indexOf(a), f = core.indexOf(b, i); if (i < 0 || f < 0) throw new Error('trecho não achado: ' + a); return core.slice(i, f + b.length); };
const nomeIgual = new Function(corta('/* 1780-NOME-INI */', '/* 1780-NOME-FIM */') + '; return nome1780;')();
const tick = new Function(corta('/* 1780-TICK-INI */', '/* 1780-TICK-FIM */') + '; return canc1780;')();
const conf = new Function(corta('/* 1789-CONF-INI */', '/* 1789-CONF-FIM */') + '; return conf1789;')();
let bad = 0, bons = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (c) bons++; else bad++; };
const NUM = '900000001', NUM2 = '900000002', NOME = 'MARIA APARECIDA DO TESTE';
const MIN = 60000, AG = new Date(2026, 11, 23, 20, 40, 0).getTime();
const linha = (sit, ativ, form, t) => ({ sit, ativ, form, t: t == null ? AG - MIN : t });
const PARADA = () => linha('PEN', 'AGUARDA FORM DIG WEB', 'NÃO INICIADO');
const viva = (ids, t) => ({ t: t == null ? AG - 20000 : t, ids: ids || ['cq_' + NUM] });
const it = (o = {}) => Object.assign({ id: 'cq_' + NUM, num: NUM, nome: NOME, t: AG - 2 * MIN }, o);
const C = (est, o = {}) => conf(o.it || it(), Object.assign({ agora: AG, est, vivas: viva(), fresca: 6 }, o));

// ───── 1. a conferência (função pura) ─────
T('sem contato com a nuvem → espera', C(PARADA(), { vivas: null }).r === 'espera');
T('contato com a nuvem com mais de 3 min → espera', C(PARADA(), { vivas: viva(null, AG - 4 * MIN) }).r === 'espera' && C(PARADA(), { vivas: viva(null, AG - 2 * MIN) }).r === 'ok');
T('a nuvem não lista mais a ordem → NÃO cancela', C(PARADA(), { vivas: viva([]) }).r === 'nao' && /retirou a ordem/.test(C(PARADA(), { vivas: viva(['cq_' + NUM2]) }).m));
T('proposta ainda não lida na esteira → espera', C(null).r === 'espera' && C({ sit: 'PEN', ativ: 'AGUARDA FORM DIG WEB', form: 'NÃO INICIADO' }).r === 'espera');
T('leitura da esteira com mais de 6 min → espera; com 5 min → segue', C(linha('PEN', 'AGUARDA FORM DIG WEB', 'NÃO INICIADO', AG - 7 * MIN)).r === 'espera' && C(linha('PEN', 'AGUARDA FORM DIG WEB', 'NÃO INICIADO', AG - 5 * MIN)).r === 'ok');
T('minutos aceitos ajustáveis, presos entre 2 e 15', C(linha('PEN', 'AGUARDA FORM DIG WEB', 'NÃO INICIADO', AG - 9 * MIN), { fresca: 10 }).r === 'ok' && C(linha('PEN', 'AGUARDA FORM DIG WEB', 'NÃO INICIADO', AG - 90000), { fresca: 0.1 }).r === 'ok' && C(linha('PEN', 'AGUARDA FORM DIG WEB', 'NÃO INICIADO', AG - 3 * MIN), { fresca: 1 }).r === 'espera' && C(linha('PEN', 'AGUARDA FORM DIG WEB', 'NÃO INICIADO', AG - 16 * MIN), { fresca: 999 }).r === 'espera');
T('PEN · AGUARDA FORM DIG WEB · NÃO INICIADO → pode cancelar', C(PARADA()).r === 'ok');
T('PEN · AGUARDA FORM DIG WEB · AGUARDA SELFIE → pode cancelar (não assinou)', C(linha('PEN', 'AGUARDA FORM DIG WEB', 'AGUARDA SELFIE')).r === 'ok');
T('caixa e acento diferentes não mudam a leitura', C(linha('pen', 'Aguarda Form Dig Web', 'Não Iniciado')).r === 'ok' && C(linha('PEN', 'AGUARDA  FORM  DIG WEB', 'NAO INICIADO')).r === 'ok');
const NAO = [['PEN', 'AGUARDA FORM DIG WEB', 'AGUARDANDO ENVIO DOC.'], ['AND', 'AGUARDA DESBLOQ BNF', 'CONCLUÍDO'], ['PEN', 'ANALISE CORBAN', 'CONCLUÍDO'], ['AND', 'ANALISE CREDITO', 'CONCLUÍDO'], ['PEN', 'DOCUMENTOS PENDENTES', 'PENDENTE DOCUMENTOS'], ['PEN', 'DOCUMENTOS PENDENTES', 'PENDENTE DOC E SELFIE'], ['AND', 'AGUARDA ANUENCIA', 'CONCLUÍDO'], ['AND', 'ANALISE DOCUMENTAL', 'AGUARDA SELFIE'], ['AND', 'ANALISE CREDITO', 'AGUARDA SELFIE'], ['PEN', 'AVERBE JA', 'CONCLUÍDO'], ['AND', 'AGUARDA SLDO PORT', 'CONCLUÍDO'], ['PEN', 'AGUARDA FORM DIG WEB', ''], ['', '', 'NÃO INICIADO'], ['AND', 'AGUARDA FORM DIG WEB', 'NÃO INICIADO'], ['PEN', 'AGUARDA FORM DIG WEB', 'NÃO INICIADO E MAIS'], ['PEN', 'DOCUMENTOS PENDENTES', 'AGUARDA SELFIE'], ['PEN', 'ANALISE CORBAN', 'NÃO INICIADO'], ['PEN', 'AVERBE JA', 'AGUARDA SELFIE']];
const errNao = NAO.filter(x => C(linha(x[0], x[1], x[2])).r !== 'nao');
T('assinada, em andamento ou sem prova de que está parada na assinatura (' + NAO.length + ' situações) → NÃO cancela', errNao.length === 0, errNao);
T('a recusa leva o texto da esteira', /AGUARDA DESBLOQ BNF · CONCLUÍDO/.test(C(linha('AND', 'AGUARDA DESBLOQ BNF', 'CONCLUÍDO')).m) && /NÃO cancelei/.test(C(linha('AND', 'AGUARDA DESBLOQ BNF', 'CONCLUÍDO')).m));
T('refin da portabilidade SEM o par na ordem → NÃO cancela', C(linha('AND', 'AGUARDA REFIN', 'NÃO INICIADO')).r === 'nao');
T('refin com o par: espera a portabilidade ser cancelada pelo robô; depois pode', C(linha('AND', 'AGUARDA REFIN', 'NÃO INICIADO'), { it: it({ par: NUM2 }) }).r === 'espera' && C(linha('AND', 'AGUARDA REFIN', 'NÃO INICIADO'), { it: it({ par: NUM2 }), parOk: true }).r === 'ok');
T('refin ASSINADO não é cancelado nem com o par cancelado', C(linha('AND', 'AGUARDA REFIN', 'CONCLUÍDO'), { it: it({ par: NUM2 }), parOk: true }).r === 'nao' && C(linha('AND', 'AGUARDA REFIN', 'AGUARDANDO ENVIO DOC.'), { it: it({ par: NUM2 }), parOk: true }).r === 'nao' && C(linha('AND', 'AGUARDA REFIN', 'PENDENTE DOC E SELFIE'), { it: it({ par: NUM2 }), parOk: true }).r === 'nao');
T('esteira já mostra reprovada ou cancelada → nada a cancelar', C(linha('REP', 'REPROVADA', 'CANCELADO')).r === 'ja' && C(linha('CAN', 'CANCELADA', '')).r === 'ja' && C(linha('REP', 'REPROVADA', '')).r === 'ja');
T('ordem retirada pela nuvem vale mais que a esteira parada', C(PARADA(), { vivas: viva([]) }).r === 'nao');

// ───── 2. a rotina, numa tela de mentira ─────
const mundo = (o = {}) => { const M = { GM: Object.assign({ esteira_c62: { [NUM]: PARADA() }, canc_vivas: viva(), canc_fila: [it()], doc_res: {} }, o.GM || {}), ss: {}, caminho: '/WebAutorizador/MenuWeb/Esteira/AprovacaoConsulta/UI.AprovacaoConsultaAnd.aspx', idas: [], logs: [], cliques: 0, clicados: [], W: {}, num: '', nome: '' };
  const opt = t => ({ textContent: t, selected: false }); let O = [], D = []; const zera = () => { O = ['000001 - Cancelamento', '000003 - Decurso de Prazo'].map(opt); D = []; M.num = ''; M.nome = ''; M.W = {}; }; zera();
  const iN = { get value() { return M.num; }, set value(v) { M.num = v; }, dispatchEvent() { M.nome = (o.nomes && o.nomes[M.num]) || NOME; } };
  const iC = { get value() { return M.nome; } };
  const mv = { click() { const sel = O.filter(x => x.selected); O = O.filter(x => !x.selected); D = D.concat(sel); } };
  const bt = { click() { M.cliques++; M.clicados.push(M.num); M.W.alert('Proposta cancelada com sucesso!'); } };
  M.doc = { querySelector: s => /txtNumeroProposta/.test(s) ? iN : /txtNomeCliente/.test(s) ? iC : /btnMoverParaDestino/.test(s) ? mv : /btnConfirmar/.test(s) ? bt : null, querySelectorAll: s => /LsOrigem/.test(s) ? O : /lsDestino/.test(s) ? D : [] };
  M.SS = { getItem: k => (k in M.ss ? M.ss[k] : null), setItem: (k, v) => { M.ss[k] = String(v); }, removeItem: k => { delete M.ss[k]; } };
  M.roda = async agora => { M.t = agora; if (o.antes) o.antes(M, agora); return tick({ d: M.doc, SS: M.SS, g: (k, d) => (k in M.GM ? M.GM[k] : d), s: (k, v) => { M.GM[k] = v; }, W: M.W, agora, log: m => M.logs.push(m), ocupado: () => !!M.ocupado, vai: c => { M.idas.push(c); M.caminho = c; zera(); }, caminho: M.caminho, nomeIgual, conf: (o.semConf || (o.semConfNoMotivo && /"passo":"motivo"/.test(M.ss.dins_canc || ''))) ? undefined : conf, Ev: function () {} }); };
  M.ate = async (n = 14, t0 = AG) => { let r = '', t = t0; for (let i = 0; i < n; i++) { r = await M.roda(t); t += 3000; if (r === 'ok' || r === 'erro') break; } M.fim = t; return r; };
  M.res = n => M.GM.doc_res['cq_' + (n || NUM)]; return M; };

(async () => {
  let M = mundo(), r = await M.ate();
  T('proposta parada na assinatura, leitura nova e ordem viva → cancela', r === 'ok' && M.cliques === 1 && /cancelada no C6/.test(M.res().d) && M.GM.canc_fila.length === 0, { r, res: M.GM.doc_res, logs: M.logs });
  T('o registro diz o que a esteira mostrava na hora', M.logs.some(x => /conferida na esteira agora \(PEN · AGUARDA FORM DIG WEB · NÃO INICIADO\)/.test(x)), M.logs);
  T('o cancelamento feito fica anotado (para o refin do par)', +M.GM.canc_ok1789[NUM] > 0, M.GM.canc_ok1789);

  M = mundo({ GM: { esteira_c62: { [NUM]: linha('AND', 'AGUARDA DESBLOQ BNF', 'CONCLUÍDO') } } }); r = await M.roda(AG);
  T('proposta ASSINADA na esteira → não abre a tela, não clica, devolve o motivo', M.idas.length === 0 && M.cliques === 0 && M.res() && M.res().r === 'erro' && /ASSINADA ou já em andamento: NÃO cancelei/.test(M.res().d) && /CONCLUÍDO/.test(M.res().d) && M.GM.canc_fila.length === 0, { r, res: M.GM.doc_res, idas: M.idas });

  M = mundo({ GM: { esteira_c62: { [NUM]: linha('PEN', 'AGUARDA FORM DIG WEB', 'AGUARDANDO ENVIO DOC.') } } }); r = await M.ate(4);
  T('assinou e falta o documento (AGUARDANDO ENVIO DOC.) → NÃO cancela', M.cliques === 0 && M.idas.length === 0 && M.res().r === 'erro', M.GM.doc_res);

  M = mundo({ GM: { esteira_c62: {} } }); r = await M.roda(AG); const r2 = await M.roda(AG + 3000), r3 = await M.roda(AG + 6000);
  T('proposta ainda não lida na esteira → espera na esteira, sem abrir tela', /^esperando: /.test(r) && /^esperando: /.test(r3) && M.idas.length === 0 && M.cliques === 0 && !M.res() && M.GM.canc_fila.length === 1, { r, r2, r3 });
  T('a espera é registrada uma vez só', M.logs.filter(x => /esperando/.test(x)).length === 1, M.logs);
  M.GM.esteira_c62 = { [NUM]: linha('PEN', 'AGUARDA FORM DIG WEB', 'AGUARDA SELFIE', AG + 8000) }; M.GM.canc_vivas = viva(null, AG + 8000); r = await M.ate(14, AG + 9000);
  T('a leitura chegou mostrando a proposta parada na selfie → cancela', r === 'ok' && M.cliques === 1, { r, res: M.GM.doc_res });

  M = mundo({ GM: { esteira_c62: {}, canc_fila: [it({ t: AG - 21 * MIN })] } }); r = await M.roda(AG);
  T('20 min sem conseguir conferir → devolve erro sem cancelar', M.idas.length === 0 && M.cliques === 0 && M.res() && M.res().r === 'erro' && /em 20 min não consegui conferir/.test(M.res().d) && /NÃO cancelei/.test(M.res().d), M.GM.doc_res);

  M = mundo({ GM: { esteira_c62: { [NUM]: linha('PEN', 'AGUARDA FORM DIG WEB', 'NÃO INICIADO', AG - 9 * MIN) } } }); r = await M.roda(AG);
  T('leitura velha (9 min) → espera uma leitura nova', /^esperando: /.test(r) && M.idas.length === 0, { r });
  M.GM.esteira_c62 = { [NUM]: linha('PEN', 'ANALISE CORBAN', 'CONCLUÍDO', AG + 2000) }; r = await M.roda(AG + 3000);
  T('a leitura nova mostra que ASSINOU nesse meio tempo → NÃO cancela', M.idas.length === 0 && M.cliques === 0 && M.res().r === 'erro' && /ANALISE CORBAN/.test(M.res().d), M.GM.doc_res);

  M = mundo({ GM: { canc_vivas: viva(null, AG - 5 * MIN) } }); r = await M.roda(AG);
  T('sem contato novo com a nuvem → espera', /^esperando: sem contato novo com a nuvem/.test(r) && M.idas.length === 0, { r });
  M.GM.canc_vivas = viva([], AG + 1000); r = await M.roda(AG + 3000);
  T('a nuvem voltou e RETIROU a ordem → NÃO cancela', M.idas.length === 0 && M.cliques === 0 && M.res().r === 'erro' && /a nuvem retirou a ordem/.test(M.res().d), M.GM.doc_res);

  M = mundo({ GM: { esteira_c62: { [NUM]: linha('REP', 'REPROVADA', 'CANCELADO') } } }); r = await M.roda(AG);
  T('esteira já mostra a proposta cancelada → ok sem abrir a tela', M.idas.length === 0 && M.cliques === 0 && M.res().r === 'ok' && /nada a cancelar/.test(M.res().d) && +M.GM.canc_ok1789[NUM] > 0, M.GM.doc_res);

  M = mundo({ GM: { esteira_c62: { [NUM]: linha('AND', 'AGUARDA ANUENCIA', 'CONCLUÍDO'), [NUM2]: PARADA() }, canc_vivas: viva(['cq_' + NUM, 'cq_' + NUM2]), canc_fila: [it(), it({ id: 'cq_' + NUM2, num: NUM2 })] } }); r = await M.ate();
  T('duas ordens: a assinada é recusada e a parada na assinatura é cancelada', r === 'ok' && M.cliques === 1 && M.clicados.join() === NUM2 && M.res(NUM).r === 'erro' && M.res(NUM2).r === 'ok', { r, c: M.clicados, res: M.GM.doc_res });

  // par portabilidade + refin: o refin vem primeiro na fila e espera a portabilidade
  M = mundo({ GM: { esteira_c62: { [NUM]: linha('AND', 'AGUARDA REFIN', 'NÃO INICIADO'), [NUM2]: PARADA() }, canc_vivas: viva(['cq_' + NUM, 'cq_' + NUM2]), canc_fila: [it({ par: NUM2 }), it({ id: 'cq_' + NUM2, num: NUM2, par: NUM })] } });
  r = await M.ate(); const p1 = M.clicados.slice();
  T('par: a portabilidade (parada na assinatura) é cancelada primeiro', r === 'ok' && p1.join() === NUM2 && M.res(NUM2).r === 'ok' && !M.res(NUM), { r, p1, res: M.GM.doc_res });
  M.caminho = '/WebAutorizador/MenuWeb/Esteira/AprovacaoConsulta/UI.AprovacaoConsultaAnd.aspx'; r = await M.ate(14, M.fim + 3000);
  T('par: depois o refin dela (AGUARDA REFIN · NÃO INICIADO) é cancelado', r === 'ok' && M.clicados.join() === NUM2 + ',' + NUM && M.res(NUM).r === 'ok', { r, c: M.clicados, res: M.GM.doc_res });
  M = mundo({ GM: { esteira_c62: { [NUM]: linha('AND', 'AGUARDA REFIN', 'NÃO INICIADO') } } }); r = await M.roda(AG);
  T('refin sozinho (ordem sem o par) → NÃO cancela', M.idas.length === 0 && M.res().r === 'erro' && /AGUARDA REFIN/.test(M.res().d), M.GM.doc_res);
  M = mundo({ GM: { esteira_c62: { [NUM]: linha('AND', 'AGUARDA REFIN', 'NÃO INICIADO'), [NUM2]: linha('AND', 'AGUARDA SLDO PORT', 'CONCLUÍDO') }, canc_vivas: viva(['cq_' + NUM, 'cq_' + NUM2]), canc_fila: [it({ par: NUM2 }), it({ id: 'cq_' + NUM2, num: NUM2, par: NUM })] } }); r = await M.ate(6);
  T('par com a portabilidade ASSINADA: nenhuma das duas é cancelada', M.cliques === 0 && M.idas.length === 0 && M.res(NUM2).r === 'erro' && !M.res(NUM), M.GM.doc_res);

  // a esteira muda entre a escolha e o Confirmar
  M = mundo({ antes: (W, agora) => { if (W.ss.dins_canc && /"passo":"motivo"/.test(W.ss.dins_canc)) W.GM.esteira_c62 = { [NUM]: linha('PEN', 'AGUARDA FORM DIG WEB', 'AGUARDANDO ENVIO DOC.', agora - 1000) }; } }); r = await M.ate();
  T('assinou entre a escolha e o Confirmar → NÃO clica no Confirmar', r === 'erro' && M.cliques === 0 && /na hora de confirmar a conferência mudou/.test(M.res().d) && /NÃO cancelei/.test(M.res().d), { r, res: M.GM.doc_res });
  M = mundo({ antes: (W, agora) => { if (W.ss.dins_canc && /"passo":"motivo"/.test(W.ss.dins_canc)) W.GM.canc_vivas = viva([], agora - 1000); } }); r = await M.ate();
  T('a nuvem retirou a ordem entre a escolha e o Confirmar → NÃO clica', r === 'erro' && M.cliques === 0 && /retirou a ordem/.test(M.res().d), { r, res: M.GM.doc_res });

  M = mundo({ semConf: 1 }); r = await M.roda(AG); const rB = await M.roda(AG + 3000);
  T('sem a conferência ligada na rotina → nunca cancela', /sem a conferência/.test(r) && M.idas.length === 0 && M.cliques === 0 && !M.res(), { r, rB });
  M = mundo({ semConfNoMotivo: 1 }); r = await M.ate();
  T('ordem já na tela, motivo escolhido e a conferência some → para antes do Confirmar', r === 'erro' && M.cliques === 0 && /sem a conferência da esteira/.test(M.res().d) && /não cancelei/.test(M.res().d), { r, res: M.GM.doc_res });

  M = mundo({ GM: { canc1789_off: 1 } }); r = await M.roda(AG);
  T('GM canc1789_off = 1 → desligado: a ordem volta à nuvem como "cancelar à mão"', r === 'off89' && M.idas.length === 0 && M.res().r === 'erro' && /DESLIGADO/.test(M.res().d) && /à mão/.test(M.res().d), { r, res: M.GM.doc_res });
  M = mundo({ GM: { v1780_off: 1 } }); r = await M.roda(AG);
  T('GM v1780_off = 1 → tudo parado, como antes', r === 'off' && !M.res() && M.GM.canc_fila.length === 1, { r });
  M = mundo(); M.ocupado = 1; r = await M.roda(AG);
  T('aba ocupada com outra rotina → não começa', r === '' && M.idas.length === 0, { r });
  M = mundo({ nomes: { [NUM]: 'JOSE OUTRO CLIENTE' } }); r = await M.ate();
  T('nome na tela do C6 diferente do da ordem → não cancela (conferência antiga continua)', r === 'erro' && M.cliques === 0 && /nome na tela do C6 não é o do cliente/.test(M.res().d), { r, res: M.GM.doc_res });
  M = mundo({ GM: { canc_fila: [it({ t: AG - 3 * 3600000 })] } }); r = await M.roda(AG);
  T('ordem com mais de 2 h na fila do robô → ignorada', r === '' && M.idas.length === 0 && !M.res(), { r });

  // ───── 3. a chegada das ordens (lista viva da nuvem) ─────
  const i0 = core.indexOf('globalThis.__canc1780 = L => {'), i1 = core.indexOf('/* 17.80: ordens da nuvem (B809)', i0); const G = {}; let grav = 0, relogio = AG;
  const entra = new Function('GM_getValue', 'GM_setValue', 'Date', 'const globalThis = {}; ' + core.slice(i0, i1) + ' return globalThis.__canc1780;')((k, d) => (k in G ? G[k] : d), (k, v) => { G[k] = v; grav++; }, { now: () => relogio });
  entra(undefined); T('fila sem ordens: guarda a lista viva vazia com a hora', G.canc_vivas && G.canc_vivas.t === AG && G.canc_vivas.ids.length === 0, G);
  grav = 0; relogio = AG + 10000; entra(undefined); entra([]); T('sem ordens e lista já vazia: não regrava a cada volta', grav === 0, grav);
  relogio = AG + 50000; entra(undefined); T('…mas renova a hora depois de 45 s (prova de contato com a nuvem)', G.canc_vivas.t === AG + 50000, G.canc_vivas);
  relogio = AG + 60000; const n1 = entra([{ id: 'cq_' + NUM, num: NUM, nome: NOME, par: NUM2, t: 1 }, { id: 'cq_' + NUM2, num: NUM2, nome: NOME, par: 'x', t: 1 }, { id: 'vq_1', num: '1' }]);
  T('ordens novas: entram na fila do robô com o par e a lista viva guarda os ids', n1 === 2 && G.canc_fila.length === 2 && G.canc_fila[0].par === NUM2 && G.canc_fila[1].par === '' && G.canc_vivas.ids.join() === 'cq_' + NUM + ',cq_' + NUM2 && G.canc_vivas.t === AG + 60000, G);
  relogio = AG + 70000; entra([{ id: 'cq_' + NUM2, num: NUM2, nome: NOME }]); T('a nuvem tirou uma ordem: a lista viva muda na hora', G.canc_vivas.ids.join() === 'cq_' + NUM2 && G.canc_fila.length === 2, G.canc_vivas);
  relogio = AG + 75000; entra(undefined); T('a nuvem tirou todas: lista viva vazia na hora', G.canc_vivas.ids.length === 0 && G.canc_vivas.t === AG + 75000, G.canc_vivas);
  G.v1780_off = 1; relogio = AG + 200000; const n2 = entra([{ id: 'cq_900000003', num: '900000003', nome: NOME }]); T('GM v1780_off = 1: não aceita ordem nova', n2 === 0 && G.canc_fila.length === 2, G.canc_fila);

  // ───── 4. o código em volta ─────
  T('a rotina recebe a conferência', /nomeIgual: nome1780, conf: conf1789, Ev: Event/.test(core));
  T('a rotina do documento dá a vez à ordem de cancelar (cancelamento ligado por padrão)', core.includes("if (!+GM_getValue('v1780_off', 0) && !+GM_getValue('canc1789_off', 0) && (GM_getValue('canc_fila', []) || []).some("));
  T('a chave antiga canc1785_on não decide mais nada', !/g\('canc1785_on'/.test(corta('/* 1780-TICK-INI */', '/* 1780-TICK-FIM */')) && !/GM_getValue\('canc1785_on'/.test(core));
  T('a conferência não lê nada da página nem da rede', !/fetch\(|document\.|querySelector|GM_|location/.test(corta('/* 1789-CONF-INI */', '/* 1789-CONF-FIM */')));
  T('versão', /const VERSAO(_17_89)? = '17\.89';/.test(core) && core.includes("const VERSAO_17_88 = '17.88';") && /GM canc1789_off = 1 desliga/.test(core));
  console.log(bons + ' certos · ' + bad + ' errados'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('ERRO geral', e); process.exit(1); });
