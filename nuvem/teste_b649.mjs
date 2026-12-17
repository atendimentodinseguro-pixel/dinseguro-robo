// Teste SEM ENVIO do B649 (nuvem pede ao New Corban a consulta no banco das propostas em andamento). Dados fictícios. uso: node --no-warnings nuvem/teste_b649.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ini = src.indexOf('/* B649 NC_CONSULTA_BANCO'); const fim = src.indexOf('async function ncTkPega(env) {');
const tkF = src.slice(fim, src.indexOf('\n', fim));
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 400)); } };
const logs = []; let chamadas = []; let listaNC = []; let respCons = 202;
const mk = new Function('ncReq2', 'log', 'fetch', 'Date', src.slice(ini, fim) + tkF + '\nreturn { ncConsultaBanco, ncbEscolhe, NCB_SLUG, NCB_QUENTE };');
let agora = Date.parse('2026-12-17T19:30:00-03:00');
class D extends Date { constructor(...a) { if (a.length) super(...a); else super(agora); } static now() { return agora; } }
const F = mk(async (env, m, c) => ({ data: listaNC, meta: {} }), async (env, k, t) => logs.push(t), async (u, o) => { chamadas.push({ u, b: o && o.body }); return new Response('{}', { status: respCons }); }, D);
function db() { const d = new DatabaseSync(':memory:'); d.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); d.prepare("INSERT INTO kv VALUES ('nc_web_tk_nv','aaa.bbb.ccc',?)").run(agora + 864e5); return { prepare: s => { const st = d.prepare(s); let b = []; const o = { bind: (...a) => { b = a; return o; }, first: async () => st.get(...b) || null, run: async () => st.run(...b), all: async () => ({ results: st.all(...b) }) }; return o; }, raw: d }; }
const up = h => new Date(agora - h * 3600000 - 3 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
const P = (id, banco, stage, bst, h = 2, num = 'X' + id) => ({ id, stage, proposal: { bank: { name: banco } }, bank_reference: { proposal_number: num, bank_status: bst }, dates: { updated_at: up(h) } });
listaNC = [P(1, 'Banco C6', 'awaiting_formalization', 'PENDENTE FORMALIZACAO'), P(2, 'Facta', 'in_progress', 'EM ANALISE'), P(3, 'Quali Banking', 'awaiting_formalization', 'AGUARDANDO DESBLOQUEIO'), P(4, 'Happy Consig', 'in_progress', 'ANDAMENTO'), P(5, 'Facta', 'paid', 'PAGO'), P(6, 'Banco C6', 'canceled', 'CANCELADA'), P(7, 'Facta', 'in_progress', 'EM ANALISE', 24 * 10), P(8, 'Quali Banking', 'awaiting_formalization', 'PENDENTE FORMALIZACAO', 1, ''), P(2, 'Facta', 'in_progress', 'EM ANALISE')];
// 1) escolha
const L = F.ncbEscolhe(listaNC, agora, 7);
T('escolhe só andamento, bancos com consulta, 7 dias, com nº, sem repetir', JSON.stringify(L.map(x => x.id).sort()) === '["1","2","3"]', L);
T('quentes primeiro (2 e 3 antes do 1)', L[0].q === 1 && L[1].q === 1 && L[2].id === '1', L);
T('slug', F.NCB_SLUG('Banco C6') === 'c6' && F.NCB_SLUG('Quali Banking') === 'qualibank' && F.NCB_SLUG('Presença Bank') === 'presencabank' && F.NCB_SLUG('Daycoval') === '', 0);
// 2) 1º ciclo = lista inteira, 5 por minuto
let env = { DB: db(), NC_TOKEN: 'x' };
let n = await F.ncConsultaBanco(env);
T('1º minuto pede 3 (lista inteira)', n === 3 && chamadas.length === 3, chamadas);
T('rota consult-proposal do banco certo', chamadas[0].u === 'https://apiv2.newcorban.com.br/api/v2/integrations/facta/consult-proposal' && JSON.parse(chamadas[0].b).proposal_id === '2', chamadas[0]);
T('log da lista inteira', logs.some(t => /lista inteira — 3 propostas/.test(t)), logs);
// 3) minuto seguinte: nada (quentes só em 15 min)
chamadas = []; agora += 60000; n = await F.ncConsultaBanco(env);
T('sem ciclo antes de 15 min', n === 0 && chamadas.length === 0, n);
// 4) 15 min depois: só quentes, sem reler a lista
agora += 15 * 60000; let lidas = 0; const F2 = mk(async () => { lidas++; return { data: listaNC, meta: {} }; }, async (e, k, t) => logs.push(t), async (u, o) => { chamadas.push({ u, b: o && o.body }); return new Response('{}', { status: 202 }); }, D);
n = await F2.ncConsultaBanco(env);
T('15 min: só as 2 quentes, sem reler a lista', n === 2 && lidas === 0 && !chamadas.some(c => JSON.parse(c.b).proposal_id === '1'), { n, lidas, chamadas });
// 5) fora do horário
chamadas = []; agora = Date.parse('2026-12-17T22:30:00-03:00'); n = await F.ncConsultaBanco({ DB: db(), NC_TOKEN: 'x' });
T('22h30 não roda', n === 0 && chamadas.length === 0, n);
// 6) desligado
agora = Date.parse('2026-12-18T09:00:00-03:00'); n = await F.ncConsultaBanco({ DB: db(), NC_TOKEN: 'x', NC_CONSULTA_BANCO: '0' });
T('chave 0 desliga', n === 0 && chamadas.length === 0, n);
// 7) 401 para o ciclo
respCons = 401; chamadas = []; env = { DB: db(), NC_TOKEN: 'x' }; n = await F.ncConsultaBanco(env);
T('401 para no 1º pedido e esvazia a fila', chamadas.length === 1 && logs.some(t => /recusou \(HTTP 401\)/.test(t)), chamadas);
// 8) muitos: 5 por minuto
respCons = 202; chamadas = []; listaNC = Array.from({ length: 12 }, (_, i) => P(100 + i, 'Facta', 'in_progress', 'EM ANALISE')); env = { DB: db(), NC_TOKEN: 'x' }; agora += 3600000;
n = await F.ncConsultaBanco(env); T('5 por minuto', n === 5, n); agora += 60000; n = await F.ncConsultaBanco(env); T('mais 5', n === 5, n); agora += 60000; n = await F.ncConsultaBanco(env); T('últimas 2', n === 2, n);
console.log(`B649: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
