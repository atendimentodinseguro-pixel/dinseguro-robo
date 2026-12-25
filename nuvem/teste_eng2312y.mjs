// ROBO_REFIN (23/12, falha 3959): 'ROBO: simular refin C6 do contrato N' → a nuvem simula pela API. Dados falsos.
import fs from 'node:fs';
const src = fs.readFileSync(process.env.W || new URL('./worker.js', import.meta.url), 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i)); } };
const pega = (a, b) => { const i = src.indexOf(a); if (i < 0) throw new Error('sem ' + a); return src.slice(i, src.indexOf(b, i)); };
const corpo = pega('function roboRefinLe', 'async function roboMargem(') + pega('const PORT_REFIN_MIN = 300;', '/* REFIN DO C6 PELA API') + pega('async function portC6RefinApi(', 'function portRefinPrevia(');
const PED = 'Fulano de Teste (CPF 52998224725): simular no C6 Autorizador, sem gravar, o refinanciamento do contrato 90100000001 (parcela R$ 857,87) e dizer aqui quanto cai na conta dele';
const sim = (o = {}) => ({ status: 'success', released_amount: 1750, rate: 1.8, installment: 857.87, term: 108, table_name: 'INVALIDEZ', ...o });
async function roda(txt, o = {}) { const g = { post: [], ag: [], log: [], kv: o.kv || new Map() };
  const D = { login: () => 'L', dorme: async () => {}, nc: async (m, c, d) => { if (m === 'POST') { g.post.push([c, d]); if (o.http) throw new Error('HTTP 422'); return { data: { execution_id: 'e1' } }; } return { data: o.exec || { status: 'completed', result: { simulations: [sim(o.sim)] } } }; } };
  const ctx = { portDeps: () => D, log: async (e, c, l) => { g.log.push(l); }, chamaClaude: async (...a) => { g.ag.push(a); }, kvGet1438: async (e, k) => g.kv.get(k) || null, kvPut1438: async (e, k, v) => { g.kv.set(k, v); }, cpfOk: c => c === '52998224725', fcPost: async () => ({}), fcFicha: async () => o.ficha === undefined ? { beneficios: 1, nome: 'FULANO', nascimento: '24/09/1966', especie: '32', beneficio: '1234562150', renda: 2668.12, contratos: [] } : o.ficha, portN2: v => Math.round(v * 100) / 100, PORT_N: 108, PORT_INVAL: [32, 92, 4, 5, 6], portIdade: n => 2026 - +n.slice(0, 4), portNeg: () => o.neg || 0, refinEscolhe: () => null };
  g.r = await new Function(...Object.keys(ctx), corpo + '; return roboRefin;')(...Object.values(ctx))({}, '5511900005571', 'c1', o.P === undefined ? { cpf: '52998224725', nome: 'Fulano' } : o.P, txt); g.m = (g.ag[0] || [])[5] || ''; return g; }
let g = await roda(PED); const d = (g.post[0] || [])[1] || {};
T('caso real: simula e devolve', g.r === 1 && g.ag.length === 1 && /APROVADO, cai na conta R\$ 1\.750,00 em 108x de R\$ 857,87/.test(g.m), g);
T('só rota de simulação, 1 vez', g.post.length === 1 && g.post[0][0] === '/integrations/c6/simulate-refin', g.post);
T('corpo certo, sem await_authorization', d.installment_amount === 857.87 && d.contracts[0].contract_number === '90100000001' && d.client.birth_date === '1966-09-24' && d.client.tax_id === '52998224725' && !('await_authorization' in d), d);
T('agente chamado na conversa certa', g.ag[0][2] === '5511900005571' && g.ag[0][4] === 'c1', g.ag);
T('CPF inteiro não vai no recado nem no log', !/52998224725/.test(g.m + g.log.join()), g);
g = await roda(PED, { P: null }); T('sem pedido na memória usa o CPF do texto', g.r === 1, g);
const K = new Map(); await roda(PED, { kv: K }); g = await roda(PED, { kv: K }); T('repetido em 30 min → não simula de novo e devolve o resultado guardado (B942)', g.r === 1 && !g.post.length && /APROVADO/.test(g.m), g);
g = await roda(PED, { http: 1 }); T('erro técnico → tela', g.r === 0 && !g.ag.length && /tela/.test(g.log[0]), g);
g = await roda(PED, { exec: { status: 'failed', error: { category: 'bank_business', message: 'sem margem' } } }); T('recusa do banco → agente avisado', g.r === 1 && /NÃO aprovou/.test(g.m), g);
g = await roda(PED, { sim: { released_amount: 120 } }); T('troco abaixo do mínimo → não oferecer', g.r === 1 && /não oferecer/.test(g.m) && !/APROVADO/.test(g.m), g);
g = await roda(PED, { sim: { table_name: 'NORMAL' } }); T('invalidez não usa tabela comum', /NÃO aprovou/.test(g.m), g);
g = await roda(PED, { neg: 12 }); T('margem negativa avisa (B518)', /NEGATIVA/.test(g.m), g);
g = await roda(PED, { ficha: { erro: 'fora' } }); T('FullConsig fora → tela', g.r === 0 && !g.post.length, g);
const dois = { beneficios: 2, nome: 'F', nascimento: '24/09/1966', especie: '41', beneficio: '1', contratos: [], outrosF: [{ especie: '32', beneficio: '77', renda: 2000, nascimento: '24/09/1966', contratos: [{ contrato: '90100000001', parcela: 857.87 }] }] };
g = await roda(PED, { ficha: dois }); T('dois benefícios: usa o do contrato', (g.post[0] || [0, { client: {} }])[1].client.enrollment === '0000000077', g);
g = await roda(PED, { ficha: { ...dois, outrosF: [] } }); T('dois benefícios sem achar o contrato → tela', g.r === 0 && !g.post.length, g);
g = await roda(PED, { ficha: { beneficios: 1, nascimento: '01/01/1940', contratos: [] } }); T('idade fora → não simula', g.r === 1 && !g.post.length && /idade/.test(g.m), g);
for (const [n, t] of [['digitar', 'digitar no C6 o refinanciamento do contrato 90100000001, já simulado'], ['anexar', 'anexar no C6 o documento na proposta 980000001'], ['outro banco', 'simular na FACTA o refinanciamento do contrato 90100000001'], ['sem contrato', 'simular no C6 o refinanciamento'], ['dois contratos', 'simular refin no C6 contrato 90100000001 e contrato 90100000002'], ['margem', 'consultar a margem']]) { g = await roda(t); T(n + ' → caminho de antes', g.r === 0 && !g.post.length && !g.kv.size, g); }
T('ligado no pedido, com chave', /ROBO_REFIN \|\| '1'\) !== '0'\) \{ try \{ if \(await roboRefin\(/.test(src));
console.log(`ENG2312Y: ${ok} certos, ${er} errados`); process.exit(er ? 1 : 0);
