/* 17.91: aba do C6 parada fora da esteira → o robô sai sozinho pelo botão Voltar da própria tela, só quando não há rotina dele em
   andamento, ninguém mexeu e nada foi digitado por 15 min. Roda os trechos reais do dinseguro-core.js numa tela de mentira. Dados falsos.
   Uso: node testes/teste_robo_1791.cjs [arquivo]  — o arquivo opcional serve para testar o teste com defeito plantado. */
const fs = require('fs'); const core = fs.readFileSync(process.argv[2] || __dirname + '/../dinseguro-core.js', 'utf8');
const corta = (a, b) => { const i = core.indexOf(a), f = core.indexOf(b, i); if (i < 0 || f < 0) throw new Error('trecho não achado: ' + a); return core.slice(i, f + b.length); };
const BLOCO = corta('/* 1791-FORA-INI */', '/* 1791-FORA-FIM */');
const { fora, ocup, digit, voltar, passo } = new Function(BLOCO + '; return { fora: fora1791, ocup: ocup1791, digit: digit1791, voltar: voltar1791, passo: passo1791 };')();
let bad = 0, bons = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (c) bons++; else bad++; };
const MIN = 60000, AG = new Date(2026, 11, 23, 21, 15, 0).getTime();
const TELA = '/WebAutorizador/Esteira/Processos/Web/CDALTUNI/UI.CDALTUNI.aspx', ESTEIRA = '/WebAutorizador/MenuWeb/Esteira/AprovacaoConsulta/UI.AprovacaoConsultaAnd.aspx';

// ───── 1. a decisão (função pura) ─────
const D = (o = {}) => fora(Object.assign({ agora: AG, caminho: TELA, marca: { p: TELA, t: AG - 16 * MIN }, mexeu: 0, min: 15, saidas: [], digitado: 0, temVoltar: true, ocupado: false, senha: false, off: false }, o));
T('na esteira: nada a fazer e a marca é limpa', D({ caminho: ESTEIRA }).r === 'limpa');
T('na página inicial do Autorizador (com e sem barra) e na raiz: é a rotina antiga que leva à esteira', D({ caminho: '/WebAutorizador' }).r === 'limpa' && D({ caminho: '/WebAutorizador/' }).r === 'limpa' && D({ caminho: '/' }).r === 'limpa' && D({ caminho: '' }).r === 'limpa');
T('tela de login (pelo caminho ou pelo campo de senha): não mexe', D({ caminho: '/WebAutorizador/Login/AC.UI.LOGIN.aspx' }).r === 'limpa' && D({ senha: true }).r === 'limpa');
T('desligado (GM v1791_off): não faz nada, nem marca', D({ off: true }).r === '');
T('rotina do robô em andamento: zera a contagem', D({ ocupado: true }).r === 'zera');
T('cheguei agora nesta tela (sem marca, ou marca de outra tela): começa a contar', D({ marca: null }).r === 'marca' && D({ marca: { p: '/outra/UI.X.aspx', t: AG - 60 * MIN } }).r === 'marca');
T('14 min parada: espera · 15 min: sai pelo Voltar', D({ marca: { p: TELA, t: AG - 14 * MIN - 59000 } }).r === 'espera' && D({ marca: { p: TELA, t: AG - 15 * MIN } }).r === 'voltar');
T('alguém mexeu há 5 min: a contagem recomeça dali', D({ marca: { p: TELA, t: AG - 40 * MIN }, mexeu: AG - 5 * MIN }).r === 'espera' && D({ marca: { p: TELA, t: AG - 40 * MIN }, mexeu: AG - 15 * MIN }).r === 'voltar');
T('tem algo digitado: NÃO sai', D({ digitado: 2 }).r === 'digitado' && /2 campo\(s\) com algo digitado/.test(D({ digitado: 2 }).m));
T('tela sem botão Voltar: NÃO sai', D({ temVoltar: false }).r === 'semVoltar');
T('acabei de clicar no Voltar (menos de 2 min): espera a tela responder', D({ marca: { p: TELA, t: AG - 20 * MIN, clique: AG - 60000 } }).r === 'espera' && D({ marca: { p: TELA, t: AG - 20 * MIN, clique: AG - 3 * MIN } }).r === 'voltar');
T('3 saídas na última hora: para de sair', D({ saidas: [AG - 50 * MIN, AG - 30 * MIN, AG - 5 * MIN] }).r === 'limite' && D({ saidas: [AG - 70 * MIN, AG - 30 * MIN, AG - 5 * MIN] }).r === 'voltar');
T('o limite de 3 saídas vale mesmo com algo digitado ou sem Voltar (não fica tentando)', D({ saidas: [AG - 9 * MIN, AG - 6 * MIN, AG - 3 * MIN], digitado: 1 }).r === 'limite');
T('minutos configuráveis, entre 5 e 240; sem valor = 15', D({ min: 2, marca: { p: TELA, t: AG - 4 * MIN } }).r === 'espera' && D({ min: 2, marca: { p: TELA, t: AG - 5 * MIN } }).r === 'voltar' && D({ min: 999, marca: { p: TELA, t: AG - 239 * MIN } }).r === 'espera' && D({ min: 999, marca: { p: TELA, t: AG - 240 * MIN } }).r === 'voltar' && D({ min: 0, marca: { p: TELA, t: AG - 15 * MIN } }).r === 'voltar' && D({ min: NaN, marca: { p: TELA, t: AG - 14 * MIN } }).r === 'espera');
T('a mensagem diz a tela e há quantos minutos', (() => { const r = D({ marca: { p: TELA, t: AG - 47 * MIN } }); return r.tela === 'CDALTUNI' && /47 min parada em "CDALTUNI", sem rotina do robô, sem ninguém mexer e sem nada digitado/.test(r.m); })(), D());
T('a decisão não lê nada da página, da rede nem da memória do robô', !/fetch\(|document\.|querySelector|GM_|location\.|sessionStorage/.test(corta('const fora1791 = o =>', 'const ocup1791')));

// ───── 2. rotina do robô em andamento ─────
const mkSS = obj => { const m = new Map(Object.entries(obj || {})); return { get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, _m: m }; };
T('sem marca nenhuma: livre', ocup(mkSS({}), {}, AG) === false);
T('digitação de portabilidade ou leitura de link rodando: ocupado', ocup(mkSS({}), { __c6portRodando: 1 }, AG) === true && ocup(mkSS({}), { __c6linkBusy: true }, AG) === true);
T('marca de documento (dins_doc_ocup) de 1 min: ocupado · de 6 min: livre', ocup(mkSS({ dins_doc_ocup: String(AG - MIN) }), {}, AG) === true && ocup(mkSS({ dins_doc_ocup: String(AG - 6 * MIN) }), {}, AG) === false);
T('marca em JSON com hora nova (cancelamento, documento, refin): ocupado', ocup(mkSS({ dins_canc: JSON.stringify({ id: 'x', passo: 'tela', t: AG - 2 * MIN, t0: AG - 3 * MIN }) }), {}, AG) === true && ocup(mkSS({ dins_refin_job: JSON.stringify({ cpf: '0', t: AG - 4 * MIN }) }), {}, AG) === true && ocup(mkSS({ dins_c6cont: JSON.stringify({ id: 'x', num: '9', t: AG - 30000 }) }), {}, AG) === true);
T('marca em JSON só com t0, tAt ou tAbre novo: ocupado', ocup(mkSS({ dins_x: JSON.stringify({ t0: AG - MIN }) }), {}, AG) === true && ocup(mkSS({ dins_y: JSON.stringify({ tAt: AG - MIN }) }), {}, AG) === true && ocup(mkSS({ dins_z: JSON.stringify({ tAbre: AG - MIN }) }), {}, AG) === true);
T('lista de horas (recarregamento automático) nova: ocupado · velha: livre', ocup(mkSS({ dins_auto_reload: JSON.stringify([AG - 2 * MIN]) }), {}, AG) === true && ocup(mkSS({ dins_auto_reload: JSON.stringify([AG - 40 * MIN]) }), {}, AG) === false);
const REAL = () => mkSS({ dins_doc27: JSON.stringify({ id: '900000001_abc', t: AG - 140 * MIN }), dins_doc27_esp: JSON.stringify({ id: '900000001_abc', n: 1, d: 'pesquisando a proposta 900000001' }), dins_av_c6: JSON.stringify([{ t: AG - 400 * MIN, m: 'O registro está sendo utilizado' }]), dins_auto_reload: JSON.stringify([AG - 40 * MIN]), dins_doc_escolha: '20:08:52 900000001 (fila 900000001)', dins_uso1785: String(AG - 383 * MIN), dins_c6_pg: '0', dins_c6_lido: String(AG - 44 * MIN), dins_c6_ref: String(AG - 44 * MIN), dins_c6_nav: String(AG - 201 * MIN), dins_reload_vr1418: '17.89' });
T('o caso real de 23/12 (marcas velhas de horas atrás): livre', ocup(REAL(), {}, AG) === false);
T('a marca da própria regra não conta como rotina', ocup(mkSS({ dins_fora91: JSON.stringify({ p: TELA, t: AG - 1000, clique: AG - 500 }) }), {}, AG) === false);
T('marcas de fora do robô e textos soltos não contam', ocup(mkSS({ outra: String(AG), dins_texto: 'abc', dins_json_ruim: '{quebrado', dins_num_pequeno: '12345' }), {}, AG) === false);
T('hora no futuro distante ou zerada não conta', ocup(mkSS({ dins_a: JSON.stringify({ t: 0 }), dins_b: JSON.stringify({ t: 99999999999999 }) }), {}, AG) === false);
T('erro ao ler as marcas: na dúvida, ocupado', ocup({ get length() { throw new Error('x'); } }, {}, AG) === true);

// ───── 3. algo digitado ─────
const campo = (o = {}) => Object.assign({ type: 'text', value: '', defaultValue: '' }, o);
const mkDoc = (o = {}) => { const campos = o.campos || [], bts = o.bts || []; return { campos, bts, senha: !!o.senha, querySelectorAll: sel => { if (sel === 'input, textarea, select') return campos; if (sel === '[id$="btnVoltar_dvBtn"]') return bts.filter(b => /btnVoltar_dvBtn$/.test(b.id || '')); if (sel === '#btnVoltar_txt') return bts.filter(b => b.id === 'btnVoltar_txt'); if (/^input\[type=button\]\[value="Voltar"\]/.test(sel)) return bts.filter(b => b.tag === 'input' && b.value === 'Voltar'); return []; }, querySelector: sel => (sel === 'input[type=password]' && o.senha ? {} : null) }; };
T('campos como a página chegou: nada digitado', digit(mkDoc({ campos: [campo({ value: 'SN', defaultValue: 'SN' }), campo({ type: 'checkbox', checked: true, defaultChecked: true }), campo({ type: 'select-one', options: [{ selected: true, defaultSelected: true }, { selected: false, defaultSelected: false }] })] })) === 0);
T('texto mudado conta', digit(mkDoc({ campos: [campo({ value: '120', defaultValue: 'SN' })] })) === 1);
T('caixa marcada/desmarcada conta', digit(mkDoc({ campos: [campo({ type: 'checkbox', checked: true, defaultChecked: false }), campo({ type: 'radio', checked: false, defaultChecked: true })] })) === 2);
T('lista com outra opção escolhida conta', digit(mkDoc({ campos: [campo({ type: 'select-one', options: [{ selected: false, defaultSelected: true }, { selected: true, defaultSelected: false }] })] })) === 1);
T('área de texto mudada conta', digit(mkDoc({ campos: [campo({ type: 'textarea', value: 'obs', defaultValue: '' })] })) === 1);
T('campos escondidos e botões não contam', digit(mkDoc({ campos: [campo({ type: 'hidden', value: 'a', defaultValue: 'b' }), campo({ type: 'button', value: 'a', defaultValue: 'b' }), campo({ type: 'submit', value: 'a', defaultValue: 'b' }), campo({ type: 'image', value: 'a', defaultValue: 'b' })] })) === 0);
T('erro ao ler os campos: na dúvida, conta como digitado', digit({ querySelectorAll: () => { throw new Error('x'); } }) === 1);

// ───── 4. o botão Voltar ─────
const bt = (o = {}) => { const b = Object.assign({ id: 'ctl00_Cph_UcAltUni_FIJN2_JnBotoes_UcBotoes_btnVoltar_dvBtn', innerText: 'Voltar', offsetWidth: 80, n: 0 }, o); b.click = () => { b.n++; }; return b; };
T('acha o botão Voltar padrão do Autorizador', (() => { const b = bt(); return voltar(mkDoc({ bts: [b, bt({ id: 'x_btnGravar_dvBtn', innerText: 'Gravar' })] })) === b; })());
T('dois botões Voltar visíveis: nenhum (não adivinha)', voltar(mkDoc({ bts: [bt(), bt({ id: 'outro_btnVoltar_dvBtn' })] })) === null);
T('botão escondido não vale', voltar(mkDoc({ bts: [bt({ offsetWidth: 0, offsetHeight: 0, getClientRects: () => [] })] })) === null);
T('texto diferente de "Voltar" não vale', voltar(mkDoc({ bts: [bt({ innerText: 'Voltar e Gravar' })] })) === null && voltar(mkDoc({ bts: [bt({ innerText: 'Cancelar' })] })) === null);
T('botão Voltar da tela de documentos (#btnVoltar_txt) e botão simples também valem', (() => { const b1 = bt({ id: 'btnVoltar_txt' }), b2 = bt({ id: 'q', tag: 'input', value: 'Voltar', innerText: '' }); return voltar(mkDoc({ bts: [b1] })) === b1 && voltar(mkDoc({ bts: [b2] })) === b2; })());
T('tela sem Voltar: nenhum', voltar(mkDoc({ bts: [bt({ id: 'x_btnGravar_dvBtn', innerText: 'Gravar' })] })) === null && voltar({ querySelectorAll: () => { throw new Error('x'); } }) === null);

// ───── 5. o passo inteiro (tela de mentira) ─────
const mundo = (o = {}) => { const G = Object.assign({}, o.G || {}); const voltarBt = o.semVoltar ? null : bt(); const gravar = bt({ id: 'x_btnGravar_dvBtn', innerText: 'Gravar' }), cancelar = bt({ id: 'x_btnCancelar_dvBtn', innerText: 'Cancelar' }); const W = { SS: o.SS || mkSS({}), loc: { pathname: o.caminho || TELA }, doc: mkDoc({ campos: o.campos || [campo({ value: 'SN', defaultValue: 'SN' })], bts: [voltarBt, gravar, cancelar].filter(Boolean), senha: o.senha }), Wn: o.W || {}, G, logs: [], voltarBt, gravar, cancelar, mexeu: 0 }; W.roda = (t) => passo({ agora: t, loc: W.loc, doc: W.doc, SS: W.SS, W: W.Wn, g: (k, d) => (k in G ? G[k] : d), s: (k, v) => { G[k] = JSON.parse(JSON.stringify(v)); }, mexeu: W.mexeu, log: m => W.logs.push(m) }); return W; };
let M = mundo({ SS: REAL() }); let r = M.roda(AG);
T('caso real: 1ª vez na tela → só marca a hora', r.r === 'marca' && JSON.parse(M.SS.getItem('dins_fora91')).t === AG && M.voltarBt.n === 0);
r = M.roda(AG + 14 * MIN + 30000); T('…14 min e meio depois: espera, sem clicar', r.r === 'espera' && M.voltarBt.n === 0 && M.logs.length === 0, r);
r = M.roda(AG + 15 * MIN); T('…aos 15 min: clica UMA vez no Voltar', r.r === 'voltar' && M.voltarBt.n === 1, r);
T('…sem tocar em Gravar nem em Cancelar', M.gravar.n === 0 && M.cancelar.n === 0);
T('…registra a saída (hora, tela) e escreve no diário', M.G.fora91_saidas.length === 1 && M.G.fora91_ult.tela === 'CDALTUNI' && M.logs.length === 1 && /↩️ 17\.91: aba 15 min parada em "CDALTUNI".*saí pelo botão Voltar da própria tela \(sem gravar nada\)/.test(M.logs[0]), { g: M.G, l: M.logs });
r = M.roda(AG + 15 * MIN + 30000); T('…30 s depois, com a tela ainda carregando: não clica de novo', r.r === 'espera' && M.voltarBt.n === 1);
M.loc.pathname = ESTEIRA; r = M.roda(AG + 16 * MIN); T('…a tela voltou para a esteira: marca limpa', r.r === 'limpa' && M.SS.getItem('dins_fora91') === null);
M = mundo({ campos: [campo({ value: '120', defaultValue: 'SN' })] }); M.roda(AG); r = M.roda(AG + 20 * MIN); const r2 = M.roda(AG + 21 * MIN);
T('com algo digitado: nunca clica, e avisa no diário uma vez só', r.r === 'digitado' && r2.r === 'digitado' && M.voltarBt.n === 0 && M.logs.length === 1 && /⏸️ 17\.91: aba parada fora da esteira \("CDALTUNI"\): 1 campo/.test(M.logs[0]), { r, l: M.logs });
M = mundo({ semVoltar: 1 }); M.roda(AG); r = M.roda(AG + 20 * MIN); M.roda(AG + 21 * MIN);
T('tela sem botão Voltar: não faz nada além de registrar uma vez', r.r === 'semVoltar' && M.logs.length === 1 && M.gravar.n === 0 && M.cancelar.n === 0, { r, l: M.logs });
M = mundo({}); M.roda(AG); M.SS.setItem('dins_doc_ocup', String(AG + 9 * MIN)); r = M.roda(AG + 10 * MIN); const rA = M.roda(AG + 24 * MIN), rB = M.roda(AG + 25 * MIN);
T('rotina do robô até o minuto 10: a contagem recomeça dali (sai aos 25, não aos 15)', r.r === 'zera' && rA.r === 'espera' && rB.r === 'voltar' && M.voltarBt.n === 1, { r, rA, rB });
M = mundo({}); M.roda(AG); M.mexeu = AG + 12 * MIN; r = M.roda(AG + 20 * MIN); const rC = M.roda(AG + 27 * MIN);
T('alguém mexeu no minuto 12: sai só aos 27', r.r === 'espera' && rC.r === 'voltar' && M.voltarBt.n === 1, { r, rC });
M = mundo({}); M.roda(AG); const R = []; for (let m = 15; m <= 40; m++) R.push(M.roda(AG + m * MIN).r);
T('o Voltar não tira a aba da tela: tenta 3 vezes (com 2 min entre elas) e para', M.voltarBt.n === 3 && R.filter(x => x === 'voltar').length === 3 && R[R.length - 1] === 'limite' && M.logs.filter(l => /paro de sair/.test(l)).length === 1, { n: M.voltarBt.n, R: R.join() });
M = mundo({ G: { v1791_off: 1 } }); M.roda(AG); r = M.roda(AG + 60 * MIN);
T('GM v1791_off = 1: não marca, não clica', r.r === '' && M.voltarBt.n === 0 && M.SS.getItem('dins_fora91') === null);
M = mundo({ G: { fora91_min: 5 } }); M.roda(AG); r = M.roda(AG + 5 * MIN);
T('GM fora91_min = 5: sai aos 5 min', r.r === 'voltar' && M.voltarBt.n === 1);
M = mundo({ senha: 1 }); M.roda(AG); r = M.roda(AG + 60 * MIN);
T('tela com campo de senha (login): nunca clica', r.r === 'limpa' && M.voltarBt.n === 0);
M = mundo({ W: { __c6portRodando: 1 } }); M.roda(AG); r = M.roda(AG + 60 * MIN);
T('robô digitando proposta nesta aba: nunca clica', r.r === 'zera' && M.voltarBt.n === 0);
M = mundo({ caminho: '/WebAutorizador/MenuWeb/Esteira/CancelamentoProposta/UI.CancProp.aspx', SS: mkSS({ dins_canc: JSON.stringify({ id: 'c', num: '9', passo: 'motivo', t: AG + 19 * MIN, t0: AG + 18 * MIN }) }) }); M.roda(AG); r = M.roda(AG + 20 * MIN);
T('tela de cancelamento com a rotina de cancelar em andamento: não mexe', r.r === 'zera' && M.voltarBt.n === 0);

// ───── 6. encaixe no robô ─────
T('a regra não digita endereço nem clica em nada além do botão achado', !/location\.href\s*=|\.submit\(|btnGravar|btnCancelar|btnConfirma/.test(BLOCO) && (BLOCO.match(/\.click\(\)/g) || []).length === 1);
T('roda a cada 30 s na aba do C6 e escuta teclado e mouse de gente (eventos de verdade)', /setInterval\(\(\) => \{ try \{ passo1791\(X91\(\)\); \} catch \(e\) \{\} \}, 30000\);/.test(core) && /if \(e && e\.isTrusted\) mexeu91 = Date\.now\(\)/.test(core) && /\['keydown', 'mousedown', 'wheel', 'touchstart', 'input', 'mousemove'\]/.test(core));
T('estado da regra pode ser lido (W.dinsC6ForaEstado)', /W\.dinsC6ForaEstado = \(\) =>/.test(core));
T('versão', /const VERSAO(_17_91)? = '17\.91';/.test(core) && core.includes("const VERSAO_17_90 = '17.90';") && /GM v1791_off = 1 desliga/.test(core) && (core.match(/globalThis\.__ver1790 = VERSAO;/g) || []).length === 1);
console.log(bons + ' certos · ' + bad + ' errados'); process.exit(bad ? 1 : 0);
