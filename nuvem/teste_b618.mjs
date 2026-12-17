// Teste SEM ENVIO do B618 (chave do refin puro do C6 com dia e conta). uso: node --no-warnings nuvem/teste_b618.mjs
import fs from 'node:fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const ln = s.split('\n').find(l => l.includes("idempotency_key: 'dins-refc6-'")) || '';
T('chave do refin C6 leva o dia de Brasília', /portDiaBr\(Date\.now\(\)\)/.test(ln));
T('chave do refin C6 leva a conta de liberação', /'-c' \+ String\(conta\.bank_code/.test(ln));
T('B618=0 volta à chave antiga', /String\(env\.B618 \|\| '1'\) !== '0' \?/.test(ln));
T('conta definida antes da chave', s.indexOf('const conta = { account_type: U.tipo') < s.indexOf("'dins-refc6-'"));
const portDiaBr = t => new Date(t - 3 * 3600000).toISOString().slice(0, 10);
T('17/12 01:05 Brasília ≠ 16/12 12:47', portDiaBr(Date.parse('2026-12-17T04:05:00Z')) !== portDiaBr(Date.parse('2026-12-16T15:47:00Z')));
console.log('B618:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
