// Teste SEM ENVIO do B651 (campanha com Compra só na assinatura: novo 70%, port 40%, refin 100%). Dados fictícios. uso: node --no-warnings nuvem/teste_b651.mjs
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 400)); } };
const pega = (ini, fim) => { const a = src.indexOf(ini); const b = src.indexOf(fim, a); if (a < 0 || b < 0) throw new Error('não achei ' + ini); return src.slice(a, b); };
const bloco = pega('/* B651 META_CAMP', 'async function capiNovo(env, P, quando)');
const novoCalc = pega('const COM_NOVO_BANCO', 'async function comNovo(env, P)');
const C = { novo: { FACTA: { '1': { f: [[108, 108, 4, 'B']], n: 'Inss Novo Smart 1' } } }, port: { 'C6 BANK': { '900': { f: [[1, 108, 1.9, 'B']] } } }, refin: { 'C6 BANK': { '800': { f: [[108, 108, 6.84, 'L']] } } }, refinPort: { FACTA: { '700': { f: [[108, 108, 7.28, 'M', 2.73, 4.55]] } } } };
const envios = [], logs = [];
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');
const DB = { prepare: s => { const st = db.prepare(s); let b = []; const o = { bind: (...a) => { b = a; return o; }, first: async () => st.get(...b) || null, run: async () => st.run(...b), all: async () => ({ results: st.all(...b) }) }; return o; } };
db.prepare("INSERT INTO kv VALUES ('meta_camp', ?, 0)").run(JSON.stringify([{ id: 'CAMP1', nome: 'teste', ads: ['AD1', 'AD2'], novo: 70, port: 40, refin: 100 }]));
const ANUN = { '5511900000001': 'AD1', '5511900000002': 'AD9', '5511900000003': 'AD2' };
const helpers = `const numL2 = x => typeof x === 'number' ? x : (+String(x || '').replace(/\\./g, '').replace(',', '.') || 0); const brl2 = v => (+v).toFixed(2).replace('.', ','); const PORT_INVAL = []; const ncEhAum = d => /aument/i.test(String(((d.proposal||{}).product||{}).name||''));`;
const F = new Function('capiAnuncio', 'capiEnvia', 'log', 'refinComLe', 'ncReq2', helpers + novoCalc + bloco + '\nreturn { comPropCalc, capiCampAss, capiCampDe, campAssinou, capiCampRefaz };')(
  async (env, f) => ANUN[f] ? { t: Date.now(), clid: 'x', ad: ANUN[f] } : null,
  async (env, fone, tipo, valor, v) => { envios.push({ fone, tipo, valor, v }); return 'ok'; },
  async (env, k, t) => logs.push(t), async () => C,
  async () => ({ data: [D('101', 'Facta', 'Margem Livre', '1', 10000, 10000, '5511900000001', 'in_progress', 'ANDAMENTO'), D('102', 'Banco C6', 'Portabilidade', '900', 0, 20000, '5511900000003', 'in_progress', 'AVERBACAO')], meta: {} }));
function D(id, banco, prod, code, lib, fin, fone, stage, st) { return { id, stage, proposal: { bank: { name: banco }, product: { name: prod }, table_code: code, table_name: prod === 'Margem Livre' ? 'Inss Novo Smart 1' : 'X', term: 108, released_amount: lib, financed_amount: fin }, bank_reference: { bank_status: st }, dates: { formalization_date: '2026-12-17 10:00:00' }, customer: { phones: [{ area_code: fone.slice(2, 4), number: fone.slice(4) }] } }; }
const env = { DB };
// comissões
let c = F.comPropCalc(C, D('1', 'Facta', 'Margem Livre', '1', 10000, 10000, '5511900000001', 'in_progress', 'x')); T('novo FACTA 4% de 10.000 = 400', c && c.valor === 400 && c.tipo === 'novo', c);
c = F.comPropCalc(C, D('2', 'Banco C6', 'Portabilidade', '900', 0, 20000, '5511900000001', 'in_progress', 'x')); T('port C6 1,9% de 20.000 = 380', c && c.valor === 380 && c.tipo === 'port', c);
c = F.comPropCalc(C, D('3', 'Banco C6', 'Refinanciamento', '800', 5000, 6000, '5511900000001', 'in_progress', 'x')); T('refin C6 6,84% L de 5.000 = 342', c && c.valor === 342 && c.tipo === 'refin', c);
c = F.comPropCalc(C, D('4', 'Facta', 'Refinanciamento', '700', 5000, 6000, '5511900000001', 'in_progress', 'x')); T('refin FACTA misto 2,73% de 6.000 + 4,55% de 5.000', c && Math.abs(c.valor - (163.8 + 227.5)) < 0.01, c);
T('não assinada não conta', !F.campAssinou(D('5', 'Facta', 'Margem Livre', '1', 1, 1, '5511900000001', 'awaiting_formalization', 'PENDENTE FORMALIZACAO')));
T('paga conta como assinada', F.campAssinou(Object.assign(D('6', 'Facta', 'Margem Livre', '1', 1, 1, '5511900000001', 'paid', 'PAGO'), {})));
// envio
let r = await F.capiCampAss(env, '101', D('101', 'Facta', 'Margem Livre', '1', 10000, 10000, '5511900000001', 'in_progress', 'ANDAMENTO'));
T('novo da campanha: Compra 70% de 400 = 280', r === 'ok' && envios[0] && envios[0].tipo === 'assinatura' && envios[0].v === 280, envios);
r = await F.capiCampAss(env, '101', D('101', 'Facta', 'Margem Livre', '1', 10000, 10000, '5511900000001', 'in_progress', 'ANDAMENTO'));
T('mesma proposta não repete', r === 'já visto' && envios.length === 1, r);
r = await F.capiCampAss(env, '201', D('201', 'Facta', 'Margem Livre', '1', 10000, 10000, '5511900000002', 'in_progress', 'ANDAMENTO'));
T('anúncio de fora da campanha: nada', r === '' && envios.length === 1, r);
r = await F.capiCampAss(env, '301', D('301', 'Facta', 'Aumento Salarial', '1', 10000, 10000, '5511900000003', 'in_progress', 'ANDAMENTO'));
T('aumento não conta', r === '' && envios.length === 1, r);
// refaz (atrasados de hoje)
db.prepare("INSERT INTO kv VALUES ('capi_camp_refaz', '1', 0)").run(); db.prepare("DELETE FROM kv WHERE k = 'campass_101'").run();
const n = await F.capiCampRefaz(env); const res = JSON.parse(db.prepare("SELECT v FROM kv WHERE k = 'capi_camp_res'").get().v);
T('refaz: 2 propostas da campanha', n === 2 && res.lidas === 2, res);
T('port da campanha: 40% de 380 = 152', envios.some(e => e.v === 152), envios);
// desligado
const r0 = await F.capiCampAss({ DB, META_CAMP: '0' }, '999', D('999', 'Facta', 'Margem Livre', '1', 10000, 10000, '5511900000001', 'in_progress', 'ANDAMENTO'));
T('META_CAMP = 0 desliga', r0 === '', r0);
console.log(`B651: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
