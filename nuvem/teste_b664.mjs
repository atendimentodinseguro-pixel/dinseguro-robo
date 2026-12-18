// Teste B664 WA_MORTO: aviso parado >20 min na fila do WhatsApp Web com o robô vivo → 1 aviso pelo modelo a cada 2 h. uso: node --no-warnings nuvem/teste_b664.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { avWebVarre };\n';
fs.writeFileSync('/tmp/worker_b664_teste.mjs', src); const W = await import('/tmp/worker_b664_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');
const env = { DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: {} }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } }, KV: { async get() { return null; }, async put() {}, async delete() {} } };
globalThis.fetch = async () => new Response('{"messages":[{"id":"x"}]}', { status: 200 });
const ag = Date.now(); const put = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k,v,exp) VALUES (?,?,?)').run(k, v, ag + 864e5);
put('batida_viva', String(ag - 30000)); put('av_web', JSON.stringify([{ h: 'AVN_1', titulo: 'PENDENTE STEFANY x', detalhe: 'd', t: ag - 25 * 60000 }])); put('wa_ord', JSON.stringify([{ h: 'DESBWA_1', fone: '5511900000001', t: ag - 3 * 3600000 }, { h: 'AVN_1', t: ag - 25 * 60000 }]));
const avs = () => db.prepare("SELECT v FROM kv WHERE k='wa_morto_av'").get();
await W.avWebVarre(env, [], []); T('aviso parado 25 min + robô vivo → avisa que o WhatsApp Web parou', !!avs(), avs());
const v1 = avs().v; await W.avWebVarre(env, [], []); T('2ª volta logo depois → não repete', avs().v === v1, avs());
db.prepare("DELETE FROM kv WHERE k='wa_morto_av'").run(); put('av_web', JSON.stringify([{ h: 'AVN_2', titulo: 't', detalhe: 'd', t: ag - 5 * 60000 }])); await W.avWebVarre(env, [], []); T('aviso de 5 min → ainda não', !avs(), avs());
env.WA_MORTO = '0'; put('av_web', JSON.stringify([{ h: 'AVN_3', titulo: 't', detalhe: 'd', t: ag - 30 * 60000 }])); await W.avWebVarre(env, [], []); T('WA_MORTO=0', !avs(), avs()); delete env.WA_MORTO;
console.log('B664:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
