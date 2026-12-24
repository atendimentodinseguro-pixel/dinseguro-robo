// B890 (24/12): nascimento do pedido e trava solta na falha técnica do ROBO_REFIN. Dados falsos.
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
  g.r = await new Function(...Object.keys(ctx), corpo + '; return roboRefin;')(...Object.values(ctx))(o.env || {}, '5511900005571', 'c1', o.P === undefined ? { cpf: '52998224725', nome: 'Fulano' } : o.P, txt); g.m = (g.ag[0] || [])[5] || ''; return g; }
const SN = { beneficios: 1, nome: 'FULANO', nascimento: '', especie: '32', beneficio: '1234562150', renda: 2668.12, contratos: [] };
let K = new Map(), g = await roda(PED, { kv: K, ficha: SN }); T('sem nascimento → tela', g.r === 0 && !g.post.length, g);
g = await roda(PED + ' nascimento 24/09/1966', { kv: K, ficha: SN }); T('pedido refeito com o nascimento simula na hora', g.r === 1 && g.post.length === 1 && g.post[0][1].client.birth_date === '1966-09-24', g);
g = await roda(PED + ' nascimento 24/09/1966', { kv: K, ficha: SN }); T('já simulado: a trava de 30 min continua', g.r === 0 && !g.post.length, g);
g = await roda(PED + ' nascimento 01/01/1950'); T('ficha com nascimento vale mais que o pedido', g.post[0][1].client.birth_date === '1966-09-24', g);
K = new Map(); await roda(PED, { kv: K, http: 1 }); g = await roda(PED, { kv: K }); T('erro técnico solta a trava', g.r === 1, g);
K = new Map(); await roda(PED, { kv: K, ficha: { erro: 'fora' } }); g = await roda(PED, { kv: K }); T('FullConsig fora solta a trava', g.r === 1, g);
K = new Map(); await roda(PED, { kv: K, exec: { status: 'failed', error: { category: 'bank_business', message: 'x' } } }); g = await roda(PED, { kv: K }); T('recusa do banco mantém a trava', g.r === 0 && !g.post.length, g);
K = new Map(); await roda(PED, { kv: K, http: 1, env: { B890: '0' } }); g = await roda(PED, { kv: K, env: { B890: '0' } }); T('B890 = 0: como antes (trava)', g.r === 0 && !g.post.length, g);
g = await roda(PED + ' nascimento 24/09/1966', { ficha: SN, env: { B890: '0' } }); T('B890 = 0: nascimento do pedido não usado', g.r === 0 && !g.post.length, g);
console.log(`B890: ${ok} certos, ${er} errados`); process.exit(er ? 1 : 0);
