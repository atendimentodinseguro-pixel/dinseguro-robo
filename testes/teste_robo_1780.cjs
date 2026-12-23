/* 17.80: cancelamento automático no C6 (ordem da nuvem). Roda os trechos reais do dinseguro-core.js numa tela de mentira. Dados falsos. */
const fs = require('fs'); const core = fs.readFileSync(__dirname + '/../dinseguro-core.js', 'utf8');
const corta = (a, b) => { const i = core.indexOf(a), f = core.indexOf(b, i); if (i < 0 || f < 0) throw new Error('trecho não achado: ' + a); return core.slice(i, f + b.length); };
const nomeIgual = new Function(corta('/* 1780-NOME-INI */', '/* 1780-NOME-FIM */') + '; return nome1780;')();
const tick = new Function(corta('/* 1780-TICK-INI */', '/* 1780-TICK-FIM */') + '; return canc1780;')();
const confEst = new Function(corta('/* 1789-CONF-INI */', '/* 1789-CONF-FIM */') + '; return conf1789;')();   /* 17.89: a conferência na hora de executar entra na rotina */
let bad = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (!c) bad++; };
const NUM = '900000001', NOME = 'MARIA APARECIDA DO TESTE';
// tela de mentira do C6
const mundo = (o = {}) => { const M = { GM: { canc1785_on: 1, esteira_c62: { [NUM]: { sit: 'PEN', ativ: 'AGUARDA FORM DIG WEB', form: 'NÃO INICIADO', t: 1000 } }, canc_vivas: { t: 1000, ids: ['cq_' + NUM] }, canc_fila: [{ id: 'cq_' + NUM, num: NUM, nome: o.nomeOrdem || NOME, t: 1000 }], doc_res: {}, ...(o.GM || {}) }, ss: {}, caminho: '/WebAutorizador/MenuWeb/Esteira/AprovacaoConsulta/UI.AprovacaoConsultaAnd.aspx', idas: [], logs: [], cliques: 0, W: {}, origem: ['000001 - Cancelamento', '000003 - Decurso de Prazo'], destino: [], num: '', nome: '', semCampos: !!o.semCampos };
  const opt = (t, lista) => ({ textContent: t, selected: false, lista });
  let O = M.origem.map(t => opt(t, 'o')), D = [];
  const iN = { get value() { return M.num; }, set value(v) { M.num = v; }, dispatchEvent() { if (o.jaCancelada) M.W.alert('Proposta já se encontra cancelada!'); else if (!o.semNome) M.nome = o.nomeTela || NOME; } };
  const iC = { get value() { return M.nome; } };
  const mv = { click() { const sel = O.filter(x => x.selected); O = O.filter(x => !x.selected); D = D.concat(sel); if (o.moveDois) D.push(opt('000003 - Decurso de Prazo')); } };
  const conf = { click() { M.cliques++; if (o.surdo && M.cliques <= o.surdo) return; M.W.alert(o.resposta || 'Proposta cancelada com sucesso!'); } };
  M.doc = { querySelector: s => M.semCampos ? null : /txtNumeroProposta/.test(s) ? iN : /txtNomeCliente/.test(s) ? iC : /btnMoverParaDestino/.test(s) ? mv : /btnConfirmar/.test(s) ? conf : null, querySelectorAll: s => /LsOrigem/.test(s) ? O : /lsDestino/.test(s) ? D : [] };
  M.SS = { getItem: k => (k in M.ss ? M.ss[k] : null), setItem: (k, v) => { M.ss[k] = String(v); }, removeItem: k => { delete M.ss[k]; } };
  M.roda = async agora => tick({ d: M.doc, SS: M.SS, g: (k, d) => (k in M.GM ? M.GM[k] : d), s: (k, v) => { M.GM[k] = v; }, W: M.W, agora, log: m => M.logs.push(m), ocupado: () => !!o.ocupado, vai: c => { M.idas.push(c); M.caminho = c; M.W = {}; }, caminho: M.caminho, nomeIgual, conf: confEst, Ev: function () {} });
  M.ate = async (n = 12) => { let r = '', t = 2000; for (let i = 0; i < n; i++) { r = await M.roda(t); t += 3000; if (r === 'ok' || r === 'erro') break; } return r; };
  return M; };
(async () => {
  T('nome: primeiro e último iguais, com acento e caixa diferentes', nomeIgual('José da Silva Antônio', 'JOSE S. ANTONIO') && !nomeIgual('Maria Teste', 'Maria Outra') && !nomeIgual('Maria', 'Maria Teste') && !nomeIgual('', ''));
  let M = mundo(); let r = await M.ate();
  T('caminho feliz: abre a tela, confere o nome, motivo 000001, Confirmar → ok', r === 'ok' && M.cliques === 1 && M.GM.doc_res['cq_' + NUM].r === 'ok' && /cancelada no C6/.test(M.GM.doc_res['cq_' + NUM].d) && M.GM.canc_fila.length === 0, { r, res: M.GM.doc_res, logs: M.logs });
  T('abre o Cancelamento de Proposta e volta para a esteira no fim', /UI\.CancProp\.aspx/.test(M.idas[0]) && /AprovacaoConsulta/.test(M.idas[M.idas.length - 1]) && !M.ss.dins_canc && !M.ss.dins_doc_ocup, M.idas);
  M = mundo({ nomeTela: 'JOAO OUTRO CLIENTE' }); r = await M.ate(); T('nome diferente na tela → NÃO cancela', r === 'erro' && M.cliques === 0 && /nome na tela/.test(M.GM.doc_res['cq_' + NUM].d), M.GM.doc_res);
  M = mundo({ nomeOrdem: 'Maria' }); r = await M.ate(); T('ordem só com o primeiro nome → NÃO cancela', r === 'erro' && M.cliques === 0, M.GM.doc_res);
  M = mundo({ jaCancelada: 1 }); r = await M.ate(); T('proposta já cancelada → ok sem clicar em Confirmar', r === 'ok' && M.cliques === 0 && /já estava cancelada/.test(M.GM.doc_res['cq_' + NUM].d), M.GM.doc_res);
  M = mundo({ surdo: 1 }); r = await M.ate(20); T('1º Confirmar não pegou → clica de novo (2 no total) e cancela', r === 'ok' && M.cliques === 2, { r, c: M.cliques, res: M.GM.doc_res });
  M = mundo({ surdo: 9 }); r = await M.ate(30); T('C6 mudo nas 2 tentativas → erro, no máximo 2 cliques', r === 'erro' && M.cliques === 2 && /2 vezes/.test(M.GM.doc_res['cq_' + NUM].d), { r, c: M.cliques });
  M = mundo({ resposta: 'Proposta nao pode ser cancelada nesta atividade' }); r = await M.ate(); T('C6 recusou → erro com o texto do C6', r === 'erro' && /o C6 respondeu: Proposta nao pode/.test(M.GM.doc_res['cq_' + NUM].d), M.GM.doc_res);
  M = mundo({ semNome: 1 }); r = await M.ate(20); T('C6 não trouxe o cliente → erro, sem Confirmar', r === 'erro' && M.cliques === 0 && /não trouxe o cliente/.test(M.GM.doc_res['cq_' + NUM].d), M.GM.doc_res);
  M = mundo({ moveDois: 1 }); r = await M.ate(); T('dois motivos na lista da direita → NÃO confirma', r === 'erro' && M.cliques === 0, M.GM.doc_res);
  M = mundo({ semCampos: 1 }); r = await M.ate(20); T('tela sem os campos → erro', r === 'erro' && M.cliques === 0, M.GM.doc_res);
  M = mundo({ ocupado: 1 }); r = await M.ate(4); T('aba ocupada (documento, averbar, login) → espera, não navega', r === '' && M.idas.length === 0 && !M.ss.dins_canc);
  M = mundo({ GM: { v1780_off: 1 } }); r = await M.ate(3); T('GM v1780_off = 1 desliga', r === 'off' && M.idas.length === 0);
  M = mundo({ GM: { doc_res: { ['cq_' + NUM]: { r: 'ok' } } } }); r = await M.ate(3); T('ordem que já tem resultado não roda de novo', r === '' && M.idas.length === 0);
  M = mundo(); await M.roda(2000); r = await M.roda(2000 + 5 * 60000); T('parado 4 min → desiste e devolve o erro', r === 'erro' && /4 min/.test(M.GM.doc_res['cq_' + NUM].d));
  // central: só aceita ordem bem formada
  const central = new Function('GM_getValue', 'GM_setValue', 'const globalThis = {}; ' + corta('  globalThis.__canc1780 = L => {', "catch (e) { return 0; } };") + ' return globalThis.__canc1780;');
  const G = { doc_res: { cq_900000009: { r: 'ok' } } }; const f = central((k, d) => (k in G ? G[k] : d), (k, v) => { G[k] = v; });
  const n = f([{ id: 'cq_900000001', num: '900000001', nome: 'A B' }, { id: 'cq_900000001', num: '900000001', nome: 'A B' }, { id: 'cq_1', num: '900000002', nome: 'A B' }, { id: 'xx_900000003', num: '900000003' }, { id: 'cq_900000009', num: '900000009', nome: 'A B' }]);
  T('central: guarda 1 ordem (sem repetida, sem id estranho, sem a que já tem resultado)', n === 1 && G.canc_fila.length === 1 && G.canc_fila[0].num === '900000001', G);
  T('a rotina de documentos do C6 espera o cancelamento', core.includes("sessionStorage.getItem('dins_av') || sessionStorage.getItem('dins_canc')) return;"));
  T('só o motivo 000001 e só o botão Confirmar da tela de cancelamento', core.includes("/^\\s*000001\\b/") && core.includes("q('[id$=\"ConfCanVol_btnConfirmar\"] a')"));
  T('versão 17.80 ou mais nova', /const VERSAO(_1780)? = '17\.80';/.test(core));
  console.log(bad + ' errados'); process.exit(bad ? 1 : 0);
})();
