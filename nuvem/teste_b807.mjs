// Teste SEM ENVIO do B807: a B805 usa a leitura do extrato guardada quando o PDF saiu da página da conversa. Dados falsos.
import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b807_teste.mjs', SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { extCache807, contaExt805, kvPut1438 };\n'); const W = await import('/tmp/worker_b807_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const mem = {}; const env = { KV: { async get(k) { return mem[k] ?? null; }, async put(k, v) { mem[k] = v; }, async delete(k) { delete mem[k]; } } };
const F = '5511900000807'; const R = { ok: 1, meio: 'Conta Corrente', pagoEm: 'CAIXA ECONOMICA FEDERAL', ag: '1234', cc: '0001234567', ctr: [] };
const guarda = async (t, r) => W.kvPut1438(env, 'extr_' + F, JSON.stringify({ id: t + ':extrato.pdf', r }));
await guarda(Date.now() - 16 * 3600000, R); let E = await W.extCache807(env, { fone: F });
T('A1 leitura guardada há 16 h → serve', E && E.ok && (W.contaExt805(E) || {}).banco === '104' && (W.contaExt805(E) || {}).agencia === '1234', E);
await guarda(Date.now() - 40 * 3600000, R); T('A2 guardada há 40 h → não serve', (await W.extCache807(env, { fone: F })) === null);
await guarda(Date.now() - 3600000, { erro: 'x' }); T('A3 leitura com erro → não serve', (await W.extCache807(env, { fone: F })) === null);
T('A4 sem nada guardado → null', (await W.extCache807(env, { fone: '5511900000000' })) === null);
await guarda(Date.now() - 3600000, R); env.B807 = '0'; T('A5 chave B807 = 0 desliga', (await W.extCache807(env, { fone: F })) === null); delete env.B807;
T('B1 o pedido conta=extrato tenta a leitura guardada antes de devolver', /if \(!contaExt805\(E5\)\) \{ const E7 = await extCache807\(env, P\); if \(E7\) E5 = E7; \}/.test(SRC));
T('B2 a troca automática também', /const c5 = contaExt805\(E8\) \|\| contaExt805\(await extCache807\(env, P\)\);/.test(SRC));
console.log('B807: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
