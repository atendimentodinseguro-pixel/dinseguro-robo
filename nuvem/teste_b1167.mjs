// uso: node --no-warnings nuvem/teste_b1167.mjs (W8SRC=outra cópia) · recado do agente ao engenheiro com citação entre aspas. Código real, dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os';
const arq = os.tmpdir() + '/worker_b1167_' + process.pid + '.mjs'; fs.writeFileSync(arq, fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const W1167 = {') + '\nexport { recado952 };\n'); const W = await import(arq); fs.unlinkSync(arq);
let ok = 0, er = 0, tel = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 700)); } };
async function vai(tx, envX = {}) { const db = new DatabaseSync(':memory:'), M = new Map(); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const env = Object.assign({ KV: { async get(k) { return M.has(k) ? M.get(k) : null; }, async put(k, v) { M.set(k, String(v)); }, async delete(k) { M.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } } }, envX);
  globalThis.fetch = async () => new Response('{}'); const ag = Date.now(); await W.recado952(env, '55119000' + String(10000 + ++tel), [{ autor: 'comentario', createdAt: new Date(ag - 60000).toISOString(), mensagem: tx, message: tx, texto: tx, content: tx, text: tx }], ag);
  return JSON.parse(M.get('log:erro') || '[]').filter(x => /B952 RECADO/.test(x)).map(x => x.split('(PENDENTE): ')[1]); }
const P = 'ENGENHEIRO: o CONSULTAR CPF ignorou a linha "PEDIDO À NUVEM: CONSULTAR CPF" escrita na nota.';
let r = await vai(P); T('citação do pedido: recado inteiro', r.length === 1 && /escrita na nota\.$/.test(r[0]), r);
r = await vai('ENGENHEIRO: a mensagem das 10:09 saiu mesmo com "⛔ não mandar nada" na nota'); T('citação com ⛔: inteiro', r.length === 1 && /na nota$/.test(r[0]), r);
r = await vai('ENGENHEIRO: a nuvem encerrou a conversa que tinha “STEFANY: decidir” escrito'); T('aspas curvas: inteiro', r.length === 1 && /escrito$/.test(r[0]), r);
r = await vai('ENGENHEIRO: conferir a fila do robô agora. PEDIDO À NUVEM: ENCERRAR'); T('pedido de verdade continua cortando', r.length === 1 && /agora\.?$/.test(r[0]), r);
r = await vai('ENGENHEIRO: ver "isto aqui" na fila do robô ⛔ não mexer'); T('marca fora das aspas corta', r.length === 1 && /robô$/.test(r[0]), r);
r = await vai('ENGENHEIRO: ver a tela de 15" do computador STEFANY: decidir'); T('aspa solta: corta como antes', r.length === 1 && !/decidir/.test(r[0]), r);
r = await vai('ENGENHEIRO: conferir a esteira do banco\nPróximo: nada'); T('linha seguinte fica de fora', r.length === 1 && !/nada/.test(r[0]), r);
r = await vai('ENGENHEIRO: ' + 'texto longo do recado '.repeat(40)); T('recado longo: até 595', r.length === 1 && r[0].length > 480 && r[0].length < 595, r[0] && r[0].length);
r = await vai(P, { B1167: '0' }); T('B1167 = 0 → como era', r.length === 1 && /linha "?$/.test(r[0]), r);
console.log('teste_b1167: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
