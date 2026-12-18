// Teste SEM ENVIO do B653 (chamada de repetição só quando algo mudou + contagem por tipo). uso: node --no-warnings nuvem/teste_b653.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { agSoMudou, agTipo };\n';
fs.writeFileSync('/tmp/worker_b653_teste.mjs', src); const W = await import('/tmp/worker_b653_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); const mem = {};
let msgs = []; globalThis.fetch = async (u) => /messages/.test(String(u)) ? new Response(JSON.stringify({ messages: msgs }), { status: 200 }) : new Response('{}', { status: 200 });
const env = { ZR_API_KEY: 'k', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } }, KV: { async get(k) { return mem[k] ?? null; }, async put(k, v) { mem[k] = v; }, async delete(k) { delete mem[k]; } } };
const iso = m => new Date(Date.now() - m * 60000).toISOString(); const C = 'a'.repeat(24);
const cli = (m, t) => ({ autor: 'usuario', createdAt: iso(m), mensagem: { type: 'text', mensagem: t || 'Sim' } }); const nota = (m, t) => ({ autor: 'comentario', createdAt: iso(m), mensagem: { type: 'text', mensagem: '🧑‍💻 AGENTE NUVEM 07:56 — ' + (t || 'SEM ENVIO DE PROPÓSITO') } }); const nos = m => ({ autor: 'bot', createdAt: iso(m), mensagem: { type: 'text', mensagem: 'link\u2063' } });
msgs = [cli(60), nota(50)]; let r = await W.agSoMudou(env, '5548900000001', C, 'CLIENTE SEM RESPOSTA HÁ 42 MIN — …'); T('repetição e a última é a nota do agente → pula', r.pula === true, r);
msgs = [cli(60), nota(50), cli(5, 'e aí?')]; r = await W.agSoMudou(env, '5548900000001', C, 'CLIENTE SEM RESPOSTA HÁ 12 MIN — …'); T('cliente escreveu depois da nota → chama', r.pula === false, r);
msgs = [cli(60), nota(50), nos(10)]; r = await W.agSoMudou(env, '5548900000001', C, 'PROMESSA NÃO CUMPRIDA HÁ 52 MIN'); T('a nuvem mandou algo depois da nota → chama', r.pula === false, r);
msgs = [cli(60), nota(50)]; r = await W.agSoMudou(env, '5548900000001', C, 'DOCUMENTO CHEGOU PELO WHATSAPP: …'); T('chamada que não é de repetição → chama', r.pula === false, r);
env.AG_SO_MUDOU = '0'; msgs = [cli(60), nota(50)]; r = await W.agSoMudou(env, '5548900000001', C, 'VIGIA DO AGENTE: cliente SEM RESPOSTA há 30 min'); T('AG_SO_MUDOU=0 → chama', r.pula === false, r); delete env.AG_SO_MUDOU;
T('tipo da chamada', W.agTipo('CLIENTE SEM RESPOSTA HÁ 42 MIN — a última') === 'CLIENTE_SEM_RESPOSTA', W.agTipo('CLIENTE SEM RESPOSTA HÁ 42 MIN'));
console.log('B653:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
