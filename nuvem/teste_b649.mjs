// Teste SEM ENVIO do B649 (nota da nuvem que falha na API vai para a fila notaq; o agente busca em /ag/notas). uso: node --no-warnings nuvem/teste_b649.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { nvNota, notasPega, notasVarre, WORKER8 };\n';
fs.writeFileSync('/tmp/worker_b649_teste.mjs', src); const W = await import('/tmp/worker_b649_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
function mk(envX, st) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE fila (k TEXT, v TEXT)');
  const env = Object.assign({ ZR_API_KEY: 'k', AG_CHAVE: 'x'.repeat(20), DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } }, KV: { async get() { return null; }, async put() {}, async delete() {} } }, envX || {});
  const chamadas = []; globalThis.fetch = async (url, o) => { const u = String(url); chamadas.push(u); if (/\/comment$/.test(u)) return new Response('{}', { status: st }); return new Response('{}', { status: 200 }); };
  return { env, db, chamadas }; }
const C = 'aaaaaaaaaaaaaaaaaaaaaaaa';
{ const { env, db } = mk({}, 401); const r = await W.nvNota(env, { fone: '5575990000001', conv: C, sid: 'x' }, 'PENDENTE: teste'); T('API 401 → vai para o agente', r === 'agente', r); const n = db.prepare('SELECT COUNT(*) AS n FROM notaq').get().n; T('gravou na notaq', n === 1, n);
  const L = await W.notasPega(env, 10); T('agente recebe a nota', L.length === 1 && L[0].conversationId === C && /PENDENTE: teste/.test(L[0].nota) && L[0].fone_final === '0001', L); const L2 = await W.notasPega(env, 10); T('não entrega 2 vezes', L2.length === 0, L2); }
{ const { env, db } = mk({}, 200); const r = await W.nvNota(env, { fone: '5575990000002', conv: C, sid: 'x' }, 'ok'); T('API 200 → nota direto', r === 'api', r); let n = 0; try { n = db.prepare('SELECT COUNT(*) AS n FROM notaq').get().n; } catch (e) {} T('nada na fila', n === 0, n); }
{ const { env, db } = mk({ NOTA_AGENTE: '0' }, 401); const r = await W.nvNota(env, { fone: '5575990000003', conv: C, sid: 'x' }, 'x'); T('NOTA_AGENTE=0 → fila do robô como antes', r === 'fila', r); }
{ const { env } = mk({}, 401); const req = new Request('https://x/ag/notas', { method: 'POST', headers: { authorization: 'Bearer ' + 'y'.repeat(20) }, body: '{}' }); const r = await W.WORKER8.fetch(req, env, { waitUntil() {} }); T('rota sem a chave certa → 404', r.status === 404, r.status); }
{ const { env } = mk({}, 401); await W.nvNota(env, { fone: '5575990000004', conv: C, sid: 'x' }, 'nota rota'); const req = new Request('https://x/ag/notas', { method: 'POST', headers: { authorization: 'Bearer ' + 'x'.repeat(20) }, body: '{}' }); const r = await W.WORKER8.fetch(req, env, { waitUntil() {} }); const j = await r.json(); T('rota devolve a nota', j.ok === 1 && j.n === 1 && j.notas[0].nota.includes('nota rota'), j); }
{ const { env } = mk({}, 401); T('varredura sem agente configurado não faz nada', (await W.notasVarre(env)) === 0); }
console.log('B649:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
