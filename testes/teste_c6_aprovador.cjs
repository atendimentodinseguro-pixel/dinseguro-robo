// Regras do C6 APROVADOR (sem tela, sem rede). uso: node testes/teste_c6_aprovador.cjs   (CORE=<arquivo> testa outra cópia)
const fs = require('fs'), path = require('path'); const s = fs.readFileSync(process.env.CORE || path.join(__dirname, '..', 'c6-aprovador.js'), 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i)); } };
const R = new Function(s + '\n;return iniciaC6Aprovador({ so: "regras" });')(); const cfg = { novoMax: 30000 };
const DOC = [['CCB dossie_1.pdf', 1], ['Demonstrativo de Condições Finais', 0], ['DOC IDENTIFICACAO foto.jpg', 1], ['EXTRATO BANCARIO', 0], ['SELFIE 1_Selfie.jpg', 1], ['TERMO AUTORIZACAO CONSULTA INSS (IN100) x.pdf', 1]].map(([n, on]) => ({ n, on: !!on }));
const L = m => Object.assign({ num: '980000001', nome: 'FULANO DE TAL DA SILVA', mod: 'Refinanciamento', sit: 'PEN', ativ: 'ANALISE CORBAN', val: 4311.66, dt: '28/12', hr: '21:14' }, m);
const S = m => Object.assign({ titulo: 'ANALISE CORBAN', num: '980000001001', nome: 'FULANO DE TAL DA SILVA', prod: '000038 - INSS REF PORT DWEB', sol: 4311.66, lib: 4311.66, docs: DOC.concat(DOC), temAprova: true }, m);
const D = (l, t, c) => R.decide(L(l), S(t), c || cfg);

T('valores do C6', R.num('4.311,66') === 4311.66 && R.num('30.500') === 30500 && R.num('30.000,00') === 30000 && R.num('') === 0 && R.num('91,90') === 91.9 && R.num('1.234.567,89') === 1234567.89);
T('valor escrito', R.brl(30000) === '30.000,00' && R.brl(4311.66) === '4.311,66' && R.brl(0) === '0,00');
T('só ANALISE CORBAN entra', R.ehCorban({ ativ: 'ANALISE CORBAN' }) && R.ehCorban({ ativ: 'Análise Corban' }) && !R.ehCorban({ ativ: 'ANALISE CREDITO' }) && !R.ehCorban({ ativ: 'ANALISE SELFIE' }) && !R.ehCorban({ ativ: 'NAO ANALISE CORBAN X' }) && !R.ehCorban({}));
T('tipos', R.tipoDe('Refinanciamento', '000038 - INSS REF PORT DWEB') === 'refport' && R.tipoDe('Portabilidade', '000037 - INSS PORT DWEB') === 'port' && R.tipoDe('Refinanciamento', '000005 - INSS Refinanciamento') === 'refin' && R.tipoDe('Nova', '000036 - INSS MARGEM LIVRE DWEB') === 'novo' && R.tipoDe('Nova', '000040 - AUMENTO MARGEM LIVRE') === 'novo');
T('refin depois da portabilidade pronta é refin comum (paga logo)', R.tipoDe('Refinanciamento', '000025 - INSS REF PORT POS DG') === 'refin');
T('lista e tela discordam → sem tipo', R.tipoDe('Nova', '000038 - INSS REF PORT DWEB') === '' && R.tipoDe('Refinanciamento', '000036 - INSS MARGEM LIVRE') === '' && R.tipoDe('Portabilidade', '000005 - INSS Refinanciamento') === '');
T('cartão, saque, FGTS e produto em branco → sem tipo', ['INSS CARTAO RMC', 'SAQUE COMPLEMENTAR', 'EMPR SAQUE-ANIVERSARIO', 'CDC FGTS', 'REFINANCIAMENTO DE CARTAO', ''].every(p => R.tipoDe('Nova', p) === '' && R.tipoDe('Refinanciamento', p) === ''));

T('refin da portabilidade aprova direto', D().r === 'aprova' && D().tp === 'refport', D());
T('portabilidade aprova direto, de qualquer valor', D({ mod: 'Portabilidade', val: 98000 }, { prod: '000037 - INSS PORT DWEB', sol: 98000, lib: 98000 }).r === 'aprova');
T('refin da portabilidade de R$ 250 mil aprova', D({ val: 250000 }, { sol: 250000, lib: 250000 }).r === 'aprova');
const novo = (v, l) => D({ mod: 'Nova', val: v }, { prod: '000036 - INSS MARGEM LIVRE DWEB', sol: v, lib: l === undefined ? v : l });
T('empréstimo novo até R$ 30 mil: pergunta da conta antes', novo(12000).r === 'nuvem' && novo(30000).r === 'nuvem', novo(30000));
T('empréstimo novo de R$ 30.000,01 não aprova', novo(30000.01).r === 'segura' && novo(30000.01).c === 'valor', novo(30000.01));
T('vale o maior entre solicitado e liberado', novo(29000, 30500).r === 'segura' && novo(29000, 30500).c === 'valor');
T('refin comum também pergunta da conta', D({}, { prod: '000005 - INSS Refinanciamento' }).r === 'nuvem');
T('outra proposta na tela não aprova', D({}, { num: '980000002001' }).r === 'segura' && D({}, { num: '980000001' }).r === 'segura' && D({}, { num: '' }).r === 'segura');
T('outro nome na tela não aprova', D({}, { nome: 'BELTRANO DE TAL DA SILVA' }).c === 'nome' && D({}, { nome: '' }).c === 'nome');
T('nome cortado na lista é o mesmo cliente', D({ nome: 'MARCOS VINICIUS ERNERTO GUIMAR' }, { nome: 'MARCOS VINICIUS ERNERTO GUIMARAES' }).r === 'aprova' && R.mesmoNome('JOÃO DA SILVA', 'JOAO DA SILVA') && !R.mesmoNome('MARIA', 'MARIA JOSE DA SILVA') && !R.mesmoNome('ANA', 'ANA'));
T('valor diferente do da lista não aprova', D({ val: 4311.65 }).r === 'segura' && D({}, { sol: 0 }).r === 'segura');
T('outra tela não aprova', D({}, { titulo: 'ANALISE CREDITO' }).r === 'segura' && R.decide(L(), null, cfg).r === 'segura');
T('sem o botão Aprova não aprova', D({}, { temAprova: false }).r === 'segura');
const sem = re => DOC.concat(DOC).map(d => re.test(d.n) ? { n: d.n, on: false } : d), tira = re => DOC.concat(DOC).filter(d => !re.test(d.n));
T('falta selfie, documento, CCB ou termo → não aprova e diz qual', [[/^SELFIE/, 'selfie'], [/^DOC/, 'documento de identificação'], [/^CCB/, 'CCB'], [/^TERMO/, 'termo do INSS']].every(([re, nm]) => { const x = D({}, { docs: sem(re) }); return x.r === 'segura' && x.c === 'doc' && x.m === 'falta ' + nm; }));
T('desmarcado em uma das duas listas já segura', D({}, { docs: DOC.concat(DOC.map(d => /^SELFIE/.test(d.n) ? { n: d.n, on: false } : d)) }).c === 'doc');
T('linha do termo que não existe não segura; as outras seguram', D({}, { docs: tira(/^TERMO/) }).r === 'aprova' && D({}, { docs: tira(/^SELFIE/) }).c === 'doc' && D({}, { docs: tira(/^DOC/) }).c === 'doc' && D({}, { docs: [] }).c === 'doc');
T('extrato bancário e demonstrativo não são cobrados', D().r === 'aprova');

T('pela lista: novo acima do limite nem abre', R.pre(L({ mod: 'Nova', val: 30000.01 }), cfg).c === 'valor' && R.pre(L({ mod: 'Nova', val: 30000 }), cfg).r === 'abre' && R.pre(L({ val: 99999 }), cfg).r === 'abre' && R.pre(L({ num: '12' }), cfg).r === 'segura' && R.pre(L({ ativ: 'AVERBE JA' }), cfg).r === 'nao');
const M = 60000, ag = 1e12, SG = m => Object.assign({ k: '28/12 21:14', c: 'doc', t: ag - 5 * M, n: 1 }, m);
T('segurou: não reabre à toa', R.jaSegurou(SG(), L(), ag) && !R.jaSegurou(SG({ t: ag - 61 * M }), L(), ag) && R.jaSegurou(SG({ c: 'valor', t: ag - 9000 * M }), L(), ag) && R.jaSegurou(SG({ c: 'uso' }), L(), ag) && !R.jaSegurou(SG({ c: 'uso', t: ag - 11 * M }), L(), ag));
T('segurou: a atividade mudou de hora no banco → olha de novo', !R.jaSegurou(SG({ c: 'valor' }), L({ hr: '21:20' }), ag) && !R.jaSegurou(null, L(), ag));
T('conta e nuvem são perguntadas em toda volta', !R.jaSegurou(SG({ c: 'conta', t: ag }), L(), ag) && !R.jaSegurou(SG({ c: 'nuvem', t: ag }), L(), ag));
T('erro 3 vezes → para de tentar por 6 h', !R.jaSegurou(SG({ c: 'erro', n: 2, t: ag - 11 * M }), L(), ag) && R.jaSegurou(SG({ c: 'erro', n: 3, t: ag - 11 * M }), L(), ag) && !R.jaSegurou(SG({ c: 'erro', n: 3, t: ag - 361 * M }), L(), ag));
const lista = (a, p) => Array.from({ length: a }, () => ({ sit: 'AND' })).concat(Array.from({ length: p }, () => ({ sit: 'PEN' })));
T('filtro esquecido: só pendentes, só andamento ou metade da lista', !R.completa(lista(0, 200), 600) && !R.completa(lista(200, 0), 600) && !R.completa(lista(150, 100), 600) && R.completa(lista(400, 180), 600) && R.completa(lista(1, 1), 0));
T('⛔ o código não tem clique em Reprova, Pendente, Cancelar nem Gravar', !/BBRep|BBPen|btnCancelar|btnGravar|botao\([^)]*'(Reprova|Pendente|Cancelar|Gravar)'/.test(s));
T('nada digitado na proposta: só o campo de busca da lista recebe valor', (s.match(/\.value = /g) || []).length === 2 && s.includes("s.value = 'Nr. Proposta'") && s.includes('c.value = n;'));
T('sem dado de cliente nem usuário do C6 no arquivo', !/\b\d{11}\b|_\d{6}\b|\b9[78]\d{7}\b/.test(s));
console.log('C6 aprovador, regras: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
