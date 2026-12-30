// Teste SEM ENVIO da B1381 (falha 6245) e da B1382 (falha 6243), engenheiro 30/12. Dados inventados.
// uso: node --no-warnings nuvem/teste_b1381.mjs  (W8SRC=outra cópia)
import fs from 'node:fs'; const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const pega = (a, b) => { const i = src.indexOf(a), f = src.indexOf(b, i + a.length); if (i < 0 || f < 0) throw new Error('sem ' + a); return src.slice(i, f); };
const PEDE945 = new Function('return ' + pega('PEDE945 = /', '/i;').slice(10) + '/i')(), ag = Date.now(), N = '980000001', MIN = 60000;
/* B1381: concl1295 com leitura velha */
const v1 = src.includes('async function velha1381(') ? 'async function velha1381(' : 'async function concl1295('; const B1 = pega(v1, 'async function escolhe932(');
async function c(o = {}) { let nc = 0; const e = { s: o.s || 'AND', a: o.a || 'AG SALDO + ANUENCIA', f: o.f || 'CONCLUÍDO' }, E = { tl: ag - (o.min ?? 33) * MIN, p: { [N]: e } };
  const x = { PEDE945, c6Le: async () => (o.nada ? { tl: ag, p: {} } : E), c6Txt: q => [q.s, q.a, q.f].join(' · '), cntMais: async () => {}, docResolvido: async () => { nc++; if (o.cai) throw new Error('x'); return o.res === undefined ? true : o.res; } };
  const r = await new Function(...Object.keys(x), B1 + '; return concl1295;')(...Object.values(x))(o.env || {}, { num: N, banco: o.banco || 'C6' }); return { r, nc }; }
let r = await c(); T('caso real: 33 min, CONCLUÍDO, New Corban não pede → não chama', r.r === true && r.nc === 1, r);
r = await c({ min: 5 }); T('leitura nova: vale sem consultar o New Corban', r.r === true && r.nc === 0, r);
for (const [n, o] of [['New Corban ainda pede', { res: false }], ['New Corban não respondeu', { res: null }], ['erro no New Corban', { cai: 1 }], ['leitura com mais de 6 h', { min: 400 }], ['formalização não concluída', { f: 'AGUARDANDO ENVIO DOC.' }], ['banco pede documento', { a: 'DOCUMENTOS PENDENTES' }], ['reprovada', { s: 'REP' }], ['proposta fora da leitura', { nada: 1 }], ['Quali', { banco: 'Quali' }], ['B1381 = 0', { env: { B1381: '0' } }]]) { r = await c(o); T(n + ' → como antes', r.r === false, r); }
/* B1382: trava da avaliação */
const v2 = src.includes('async function pago1382(') ? 'async function pago1382(' : 'async function etqSombra('; const B2 = pega(v2, 'async function etqFoneConv(');
const CPF = '11144477735', dia = d => new Date(ag - d * 864e5).toISOString().slice(0, 19).replace('T', ' '), pr = (stage, d, cpf = CPF, nome = 'Port com Refin') => ({ stage, customer: { cpf }, proposal: { product: { name: nome } }, dates: { created_at: dia(30), payment_date: d == null ? null : dia(d) } });
async function s(o = {}) { let g = 0; const x = { f13: f => f, etqLe: async () => o.et || [], f2Pega: async () => ({ cpf: CPF }), ncTem1559: async () => (o.n59 === undefined ? 'proposta QUA1 in_progress' : o.n59), ncReq2: async () => { if (o.cai) throw new Error('429'); return { data: o.L || [] }; }, etqMarca: async (e, f, a) => { if (a.includes('G')) g++; }, log: async () => {}, cntMais: async () => {}, aumLe: async () => null };
  const env = Object.assign({ DB: { prepare: () => ({ bind: () => ({ first: async () => ({ tCli: ag - 60000 }) }) }) } }, o.env || {}); const b = await new Function(...Object.keys(x), B2 + '; return etqSombra;')(...Object.values(x))(env, '5511900000000', o.tx || 'Se puder, mande seu depoimento'); return { b, g }; }
r = await s({ L: [pr('in_progress'), pr('paid', 0)] }); T('caso real: troca em andamento e outra PAGA hoje → sai e ganha a 01 G', r.b === false && r.g === 1, r);
r = await s({ n59: '', L: [pr('paid', 0, CPF, 'Aumento Salarial')] }); T('só o aumento pago → sai', r.b === false && r.g === 1, r);
r = await s({ n59: 'proposta 1 paid' }); T('pago visto como antes → sai', r.b === false && r.g === 1, r);
for (const [n, o] of [['nada pago', { L: [pr('in_progress')] }], ['pago de outro CPF', { L: [pr('paid', 0, '22255588846')] }], ['pago há 40 dias', { L: [pr('paid', 40)] }], ['pago sem data', { L: [pr('paid', null)] }], ['erro no New Corban', { cai: 1 }], ['B1382 = 0', { L: [pr('paid', 0)], env: { B1382: '0' } }]]) { r = await s(o); T(n + ' → barra como antes', r.b === true && r.g === 0, r); }
r = await s({ tx: 'Bom dia' }); T('mensagem comum → não mexe', r.b === false && r.g === 0, r);
console.log('teste_b1381: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
