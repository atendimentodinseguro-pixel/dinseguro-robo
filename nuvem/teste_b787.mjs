// Teste SEM ENVIO do B787 (Compra da campanha também para CLT e FGTS). Comissões de MENTIRA (as reais ficam só no D1).
// uso: TZ=UTC node --no-warnings nuvem/teste_b787.mjs
process.env.TZ = 'America/Sao_Paulo';
import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const src = SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { campTipo, comPropCalc, comClt787, campTipo787, comCampLe787 };\n';
fs.writeFileSync('/tmp/worker_b787_teste.mjs', src); const W = await import('/tmp/worker_b787_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const prop = (o) => ({ proposal: Object.assign({ bank: { name: 'FACTA' }, product: { id: 1, name: 'Margem Livre' }, covenant: { id: 7000, name: 'INSS' }, table_code: 99999, table_name: 'X', released_amount: 1000, financed_amount: 1200, term: 48 }, o) });
const C = { clt: { FACTA: { '11111': { f: [[48, 48, 5, 'B'], [24, 24, 3, 'B']] }, '22222': { f: [[36, 60, 4, 'L']] } }, 'PRESENCA BANK': { '33333': { f: [[36, 36, 2, 'B']] } } }, fgts: { FACTA: { '44444': { f: [[1, 20, 10, 'L']] } } }, novo: {}, port: {}, refin: {}, refinPort: {} };
globalThis.__ENV778 = {};
T('T1 produto 13 = clt', W.campTipo(prop({ product: { id: 13, name: 'Crédito do Trabalhador' } })) === 'clt');
T('T2 convênio 54451 = clt', W.campTipo(prop({ covenant: { id: 54451, name: 'Privado' } })) === 'clt');
T('T3 produto 7 = fgts', W.campTipo(prop({ product: { id: 7, name: 'Antecipação' } })) === 'fgts');
T('T4 nome FGTS = fgts', W.campTipo(prop({ product: { id: 0, name: 'Antecipação FGTS' } })) === 'fgts');
T('T5 INSS margem livre continua novo', W.campTipo(prop({})) === 'novo');
T('T6 INSS portabilidade continua port', W.campTipo(prop({ product: { id: 10, name: 'Portabilidade' } })) === 'port');
globalThis.__ENV778 = { B787: '0' }; T('T7 chave B787 = 0 → CLT volta a cair como novo', W.campTipo(prop({ product: { id: 13, name: 'Crédito do Trabalhador' } })) === 'novo'); globalThis.__ENV778 = {};
let r = W.comPropCalc(C, prop({ product: { id: 13, name: 'CLT' }, table_code: 11111, term: 48 }));
T('C1 FACTA CLT 48x tabela 11111: 5% do bruto 1200 = 60', r && r.valor === 60 && r.tipo === 'clt', r);
r = W.comPropCalc(C, prop({ product: { id: 13, name: 'CLT' }, table_code: 11111, term: 24 })); T('C2 24x = 3% = 36', r && r.valor === 36, r);
r = W.comPropCalc(C, prop({ product: { id: 13, name: 'CLT' }, table_code: 22222, term: 48 })); T('C3 base líquida: 4% de 1000 = 40', r && r.valor === 40, r);
r = W.comPropCalc(C, prop({ product: { id: 13, name: 'CLT' }, table_code: 0, table_name: 'FACTA - CLT - NOVO (11111)', term: 48 })); T('C4 sem código: acha pelo número no nome da tabela', r && r.valor === 60, r);
r = W.comPropCalc(C, prop({ product: { id: 13, name: 'CLT' }, table_code: 55555, term: 48 })); T('C5 tabela desconhecida → sem comissão (não inventa)', r === null, r);
r = W.comPropCalc(C, prop({ product: { id: 13, name: 'CLT' }, table_code: 11111, term: 36 })); T('C6 prazo fora das faixas → sem comissão', r === null, r);
r = W.comPropCalc(C, prop({ bank: { name: 'PRESENCA BANK' }, product: { id: 13, name: 'CLT' }, table_code: 33333, term: 36 })); T('C7 Presença', r && r.valor === 24, r);
r = W.comPropCalc(C, prop({ product: { id: 7, name: 'FGTS' }, table_code: 44444, term: 10, released_amount: 500 })); T('C8 FGTS 10% do líquido 500 = 50', r && r.valor === 50 && r.tipo === 'fgts', r);
r = W.comPropCalc({ novo: {}, port: {}, refin: {}, refinPort: {} }, prop({ product: { id: 7, name: 'FGTS' }, table_code: 44444 })); T('C9 sem a tabela com_clt → sem comissão', r === null, r);
// leitura do D1
const db = { 'com_port': JSON.stringify({ novo: { FACTA: {} }, port: {} }), 'com_clt': JSON.stringify({ clt: { FACTA: { '1': { f: [[1, 1, 1, 'B']] } } }, fgts: {} }) };
const env = { DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { const k = (sql.match(/k = '([^']+)'/) || [])[1] || a[0]; return db[k] ? { v: db[k] } : null; } }; return q; } } };
const L = await W.comCampLe787(env); T('D1 junta com_port + com_clt', L && L.novo && L.clt && L.clt.FACTA && L.port);
const L0 = await W.comCampLe787(Object.assign({}, env, { B787: '0' })); T('D2 chave desligada não lê com_clt', L0 && !L0.clt);
T('E1 capiCampAss usa a leitura nova', /const C = await comCampLe787\(env\); const c = comPropCalc\(C, d\);/.test(SRC));
console.log(`B787: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
