// Teste SEM ENVIO da FILA 1: as trocas esperando viram tarefas da fila (sem repetir em 4 min) e o leitor da fila trava a troca. uso: node --no-warnings nuvem/teste_fila1.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { portFila, portUmFila, filaConsome };\n';
fs.writeFileSync('/tmp/worker_fila1_teste.mjs', src); const W = await import('/tmp/worker_fila1_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
function mundo(o) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT)');
  const env = Object.assign({ NC_TOKEN: 'x', KV: { m: new Map(), async get(k) { return this.m.get(k) ?? null; }, async put(k, v) { this.m.set(k, v); }, async delete(k) { this.m.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const env2 = env; env2.FILA = { lotes: [], async sendBatch(L) { this.lotes.push(L); }, async send(b) { this.lotes.push([{ body: b }]); } }; if (o.semFila) delete env2.FILA;
  globalThis.fetch = async () => new Response(JSON.stringify({}), { status: 200, headers: { 'content-type': 'application/json' } });
  const poe = (cpf, estado) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, 0)').run('portjob:' + cpf, JSON.stringify({ cpf, estado, t0: Date.now(), tExtrato: Date.now() - 3600000, fone: '5511900000077' }));
  return { env, db, poe }; }
{ const w = mundo({}); w.poe('00000000191', 'extrato'); w.poe('00000000272', 'erro'); w.poe('00000000353', 'digitado'); await W.portFila(w.env); const msgs = w.env.FILA.lotes.flat(); T('J01 só as trocas esperando vão para a fila (2 de 3)', msgs.length === 2 && msgs.every(m => m.body.t === 'port'), msgs);
  await W.portFila(w.env); T('J02 na rodada seguinte não repete (4 min)', w.env.FILA.lotes.flat().length === 2, w.env.FILA.lotes.flat().length); }
{ const w = mundo({ env: { PORT_Q: '0' } }); w.poe('00000000191', 'erro'); await W.portFila(w.env); T('J03 PORT_Q = 0 → não usa a fila', w.env.FILA.lotes.length === 0, w.env.FILA.lotes); }
{ const w = mundo({}); w.poe('00000000191', 'erro'); const r = await W.portUmFila(w.env, '00000000191'); T('J04 troca que não está esperando → nada', r === 0, r); const lk = w.db.prepare("SELECT k FROM kv WHERE k LIKE 'portlk:%'").all(); T('J05 a trava sai no fim', lk.length === 0, lk); }
{ const w = mundo({}); w.db.prepare("INSERT INTO kv (k, v, exp) VALUES ('portlk:00000000191', '1', ?)").run(Date.now() + 60000); w.poe('00000000191', 'extrato'); const r = await W.portUmFila(w.env, '00000000191'); T('J06 troca travada por outra execução → não pega', r === 0, r); }
{ const w = mundo({}); let ack = 0, rt = 0; await W.filaConsome({ messages: [{ body: { t: 'port', cpf: '00000000191' }, ack() { ack++; }, retry() { rt++; } }] }, w.env); T('J07 leitor da fila reconhece a tarefa da troca', ack === 1 && rt === 0, { ack, rt }); }
console.log('teste_fila1: ' + ok + ' certos · ' + er + ' errados');
