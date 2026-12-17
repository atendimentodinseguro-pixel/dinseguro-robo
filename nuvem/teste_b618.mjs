// Teste do B618 (chave de idempotência do refin pela API leva a hora do pedido). uso: node --no-warnings nuvem/teste_b618.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { refinIdT };\n';
fs.writeFileSync('/tmp/worker_b618_teste.mjs', src); const W = await import('/tmp/worker_b618_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '')); } };
const a = W.refinIdT({}, { t: 1797480261511 }), b = W.refinIdT({}, { t: 1797435986694 });
T('pedidos diferentes → chaves diferentes', a && b && a !== b, [a, b]);
T('mesmo pedido → mesma chave', W.refinIdT({}, { t: 1797480261511 }) === a);
T('REFIN_IDEM_T=0 → como antes', W.refinIdT({ REFIN_IDEM_T: '0' }, { t: 1 }) === '');
T('sem hora → como antes', W.refinIdT({}, {}) === '');
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
T('C6 e FACTA usam', (s.match(/refinIdT\(env, job\),/g) || []).length === 2);
console.log('B618:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
