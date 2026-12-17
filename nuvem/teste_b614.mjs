// Teste SEM ENVIO do B614 (anúncio de origem). uso: node --no-warnings nuvem/teste_b614.mjs
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { anuncioGuarda, anuncioAcha };\n';
fs.writeFileSync('/tmp/worker_b614_teste.mjs', src); const W = await import('/tmp/worker_b614_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');
const env = { DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } };
globalThis.fetch = async () => new Response('{}');
await W.anuncioGuarda(env, '5515990000001', { sessionId: 's', conversationId: 'c', raw_message: { referral: { source_id: '120252692688510060', headline: 'Simule pelo WhatsApp', source_type: 'ad', ctwa_clid: 'abc' } } });
const r = db.prepare('SELECT * FROM anuncio').get(); T('guarda o anúncio', r && /120252692688510060/.test(r.v) && /Simule/.test(r.v), r);
await W.anuncioGuarda(env, '5515990000001', { raw_message: { referral: { source_id: 'OUTRO' } } }); T('1ª vez só', !/OUTRO/.test(db.prepare('SELECT v FROM anuncio').get().v));
await W.anuncioGuarda(env, '5515990000002', { message: { type: 'text', mensagem: 'oi' } }); T('sem anúncio → não cria linha', db.prepare('SELECT count(*) n FROM anuncio').get().n === 1);
await W.anuncioGuarda(Object.assign({}, env, { ANUNCIO: '0' }), '5515990000003', { raw_message: { referral: { source_id: 'X' } } }); T('ANUNCIO=0 desliga', db.prepare('SELECT count(*) n FROM anuncio').get().n === 1);
console.log('B614:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
