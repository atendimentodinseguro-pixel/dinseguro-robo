// Teste SEM ENVIO do B869 (engenheiro 24/12). uso: node --no-warnings nuvem/teste_b869.mjs
import fs from 'node:fs';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { falhaTxt, FALHA_RE };\n';
const tmp = '/tmp/worker_b869_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const f = (l, env = {}) => W.FALHA_RE.test(W.falhaTxt(env, l));
const B = '1111 AUMENTO: junto da troca: entra pela conta, mas o banco não deu oferta · ', M = 'FACTA: simulação recusada: contrato inferior ao valor minimo';
T('caso real não é falha', !f(B + M)); T('com acento', !f(B + 'FACTA: simulação recusada: contrato inferior ao valor mínimo'));
T('dois bancos por política', !f(B + M + ' · QUALIBANK: simulação recusada: CPF impedido de operar | POLITICA INTERNA - CPF IMPEDIDO DE OPERAR'));
T('B869=0 volta', f(B + M, { B869: '0' }));
T('HTTP 500 segue falha', f(B + 'FACTA: HTTP 500')); T('política + HTTP 500 segue falha', f(B + M + ' · QUALIBANK: HTTP 500')); T('HTTP 500 + política segue falha', f(B + 'QUALIBANK: HTTP 500 · ' + M));
T('outra recusa segue falha', f(B + 'FACTA: simulação recusada: erro interno')); T('sem motivo segue falha', f(B)); T('outra linha segue falha', f('1111 PORT falhou · ' + M));
const C = '1111 AUMENTO: entra pela conta (FACTA parcela R$ 28,83), mas a simulação do banco não deu oferta → sem margem de sempre · ';
T('depois da troca: política não é falha', !f(C + M)); T('depois da troca: B869=0 volta', f(C + M, { B869: '0' })); T('depois da troca: HTTP 500 segue falha', f(C + 'FACTA: HTTP 500')); T('depois da troca: misto segue falha', f(C + M + ' · QUALIBANK: HTTP 500'));
console.log(`${ok} certos, ${er} errados`); process.exit(er ? 1 : 0);
