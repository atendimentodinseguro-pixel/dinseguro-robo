// Teste da B938 — troca reprovada na esteira do C6 não entra no valor do aviso da retenção. Dados inventados. Sem envio.
// uso: node --no-warnings nuvem/teste_b938.mjs   (W8SRC=arquivo para testar outra cópia do worker)
import fs from 'node:fs'; import os from 'node:os';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { troco815 };\n';
const tmp = os.tmpdir() + '/worker_b938_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i)); } };
const F = '5511900000938', reg = (id, num, troco, x) => Object.assign({ id, refin: id + 1, fone: F, bco: 'Mercantil', c6: 1, num: String(num), troco }, x || {});
const env = (L, est, o) => Object.assign({ KV: { async get(k) { return k === 'c6_esteira' && est ? JSON.stringify({ t: 1, p: est }) : null; }, async put() {}, async delete() {} },
  DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return a.includes('c6_esteira') && est ? { v: JSON.stringify({ t: 1, p: est }) } : null; }, async run() { return { meta: { changes: 1 } }; }, async all() { return { results: /rpt:%/.test(sql) ? L.map(o => ({ v: JSON.stringify(o) })) : [] }; } }; return q; } } }, o || {});
const A = reg(1, 980000001, 2112.71), B = reg(3, 980000003, 1378.95), C = reg(5, 980000005, 1384.94);
const R0 = { '980000003': { s: 'REP', a: 'REPROVADA' }, '980000001': { s: 'AND', a: 'AGUARDA REFIN' } };
const v = async (L, est, o, R) => W.troco815(env(L, est, o), R || A);
T('sem reprovada: soma as 3', await v([A, B, C], { '980000001': R0['980000001'] }) === 4876.6);
T('caso real: a reprovada na esteira sai da soma', await v([A, B, C], R0) === 3497.65, await v([A, B, C], R0));
T('já marcada pela B818, mesmo sem a esteira', await v([A, { ...B, e818: 2 }, C], null) === 3497.65);
T('esteira sem ler e sem marca: como antes', await v([A, B, C], null) === 4876.6);
T('paga não sai da soma', await v([A, { ...B, pago: 9 }, C], R0) === 4876.6);
T('troca que não é do C6: o número igual na esteira não vale', await v([A, { ...B, c6: 0 }, C], R0) === 4876.6);
T('a própria troca do aviso nunca sai', await v([A], { '980000001': R0['980000003'] }) === 2112.71);
T('B938 = 0 volta ao de antes', await v([A, B, C], R0, { B938: '0' }) === 4876.6);
console.log('B938: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
