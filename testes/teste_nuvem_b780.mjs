// B780: etiqueta por produto (08/09/04 P e D, 08/09 A da oferta) e 01 N (não aceitou)
import fs from 'fs'; const s = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = s.indexOf('const ETQ_P780'); const j = s.indexOf('async function zjRelogio', i); const code = s.slice(i, j);
const ag = Date.now(); const H = 3600000;
const props = [
  { id: 9, stage: 'awaiting_formalization', customer: { cpf: '11111111111' }, proposal: { product: { id: 10, name: 'Port com Refin' }, bank: { name: 'C6' } } },
  { id: 8, stage: 'in_progress', customer: { cpf: '22222222222' }, proposal: { product: { id: 2, name: 'Refinanciamento' }, bank: { name: 'FACTA' } } },
  { id: 7, stage: 'awaiting_formalization', customer: { cpf: '33333333333' }, proposal: { product: { id: 13, name: 'Crédito do Trabalhador' }, bank: { name: 'C6' } } },
  { id: 6, stage: 'in_progress', customer: { cpf: '44444444444' }, proposal: { product: { id: 1, name: 'Margem Livre' }, bank: { name: 'FACTA' } } },
  { id: 5, stage: 'canceled', customer: { cpf: '55555555555' }, proposal: { product: { id: 3, name: 'Portabilidade' }, bank: { name: 'C6' } } } ];
const f2 = [
  { fone: '5511900000006', st: 'sim', v: JSON.stringify({ cpf: '66666666666', tSim: ag - 2 * H, oferta: { itens: [{ tipo: 'margem' }, { tipo: 'port' }, { tipo: 'refin' }] } }) },
  { fone: '5511900000007', st: 'fim', v: JSON.stringify({ cpf: '77777777777', tSim: ag - 30 * H, lib: '3.000,00' }) },
  { fone: '5511900000008', st: 'fim', v: JSON.stringify({ cpf: '88888888888', tSim: ag - 30 * H, lib: '3.000,00' }) },
  { fone: '5511900000009', st: 'feito', v: JSON.stringify({ cpf: '99999999999', tSim: ag - 30 * H, lib: '3.000,00' }) } ];
const map = { '11111111111': '5511900000001', '22222222222': '5511900000002', '33333333333': '5511900000003', '44444444444': '5511900000004' };
const kv = {}; const marcas = [];
const env = { DB: { prepare: q => ({ bind: (...a) => ({ first: async () => /FROM f2 WHERE json_extract/.test(q) ? (map[a[0]] ? { fone: map[a[0]] } : null) : null, all: async () => ({ results: f2 }) }) }) } };
const ncReq2 = async (e, m, u) => /search=88888888888/.test(u) ? { data: [{ stage: 'in_progress', dates: { created_at: new Date(ag - 20 * H - 3 * H).toISOString().slice(0, 19).replace('T', ' ') } }] } : /search=/.test(u) ? { data: [] } : { data: props, meta: {} };
const ETQ_ID = {};
const fn = new Function('kvGet1438', 'kvPut1438', 'ETQ_ID', 'ncReq2', 'etqLe', 'etqMarca', 'log', 'numL2', 'cntMais', code + '; return etqProd780;')(async (e, k) => kv[k], async (e, k, v) => { kv[k] = v; }, ETQ_ID, ncReq2, async () => [], async (e, f, add, tira, por) => { marcas.push(f.slice(-1) + ':' + add.join('+') + (tira.length ? '-' + tira.join('/') : '')); }, async () => {}, x => +String(x).replace(/\./g, '').replace(',', '.') || 0, async () => {});
const n = await fn(env); console.log(n, marcas);
const esp = ['1:08P-08A/01N', '2:09D-09A/09P/01N', '3:04P-04A/01N', '6:08A+09A', '7:01N'];
if (JSON.stringify(marcas) !== JSON.stringify(esp) || ETQ_ID['01N'] !== '6b2adac695ee9574bdb14958') process.exit(1);
const n2 = await fn(env); if (n2 !== 0) process.exit(1); console.log('10 min: não repete', n2);
