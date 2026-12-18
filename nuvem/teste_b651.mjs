// Teste SEM ENVIO do B651 (engenheiro só para tipo de falha novo; sem Botmaker). uso: node --no-warnings nuvem/teste_b651.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { engRelogio, falhaDb };\n';
fs.writeFileSync('/tmp/worker_b651_teste.mjs', src); const W = await import('/tmp/worker_b651_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');
let chamadas = 0; globalThis.fetch = async (u) => { if (/routines/.test(String(u))) { chamadas++; return new Response('{}', { status: 200 }); } return new Response('{}', { status: 200 }); };
const mem = {}; const env = { ENG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_abc123/fire', ENG_TOKEN: 'x'.repeat(30), BM_NUVEM: '0', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } }, KV: { async get(k) { return mem[k] ?? null; }, async put(k, v) { mem[k] = v; }, async delete(k) { delete mem[k]; } } };
await W.falhaDb(env); const ins = (cat, l) => db.prepare('INSERT INTO falhas (t, cat, linha) VALUES (?1, ?2, ?3)').run(Date.now(), cat, l);
const zera = () => { mem.eng_t = String(Date.now() - 31 * 60000); db.prepare("DELETE FROM kv WHERE k = 'eng_t'").run(); };
ins('bm', '05:06 B607 lista do Botmaker falhou (HTTP 401)'); zera(); await W.engRelogio(env); T('só falha do Botmaker com BM desligado → não chama', chamadas === 0, chamadas);
ins('anuncio', '06:25:09 8179 cliente de anúncio sem contato no Zap → 1ª tentativa HTTP 400 ("Missing phone"); não consegui criar (HTTP 400)'); zera(); await W.engRelogio(env); T('falha nova → chama', chamadas === 1, chamadas);
ins('anuncio', '06:49:56 5798 cliente de anúncio sem contato no Zap → 1ª tentativa HTTP 400 ("Missing phone"); não consegui criar (HTTP 400)'); zera(); await W.engRelogio(env); T('mesma falha com outro cliente → NÃO chama', chamadas === 1, chamadas);
ins('f2', '07:02:26 1939 agente pediu "DIGITAR" → a nuvem NÃO fez: não tenho a simulação'); zera(); await W.engRelogio(env); T('tipo novo → chama', chamadas === 2, chamadas);
env.ENG_SO_NOVA = '0'; ins('anuncio', '07:39:18 6783 cliente de anúncio sem contato no Zap → 1ª tentativa HTTP 400 ("Missing phone"); não consegui criar (HTTP 400)'); zera(); await W.engRelogio(env); T('ENG_SO_NOVA=0 → chama como antes', chamadas === 3, chamadas);
console.log('B651:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
