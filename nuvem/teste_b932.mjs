// Teste SEM ENVIO do B932: C6 em AGUARDA REFIN com PENDENTE DOCUMENTOS não gera ordem ao robô. Dados falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b932.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b932_teste.mjs', SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { docVarre, docRes, docLe, kvPut1438 };\n'); const W = await import('/tmp/worker_b932_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const RealDate = Date; const base = new RealDate('2026-12-23T10:00:00-03:00').getTime(); let agora = base; globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
const notas = []; globalThis.fetch = async (u, o) => { if (o && o.method === 'POST') notas.push(String(o.body || '')); return new Response(JSON.stringify({ data: [] }), { status: 200 }); };
const mem = {}; const env = { ZR_API_KEY: 'k', NC_TOKEN: 'n', DOC_ROBO_C6: '1', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: {} }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } }, KV: { async get(k) { return mem[k] ?? null; }, async put(k, v) { mem[k] = v; }, async delete(k) { delete mem[k]; } } };
const poe = L => db.prepare("INSERT OR REPLACE INTO kv (k,v,exp) VALUES ('doc_pend', ?, ?)").run(JSON.stringify(L), agora + 864e5);
const viva = t => db.prepare("INSERT OR REPLACE INTO kv (k,v,exp) VALUES ('batida_viva', ?, ?)").run(String(t), agora + 864e5);
const esteira = async (ativ, form, tl) => W.kvPut1438(env, 'c6_esteira', JSON.stringify({ t: agora, tl: tl ?? agora, p: { '980000001': { s: 'PEN', a: ativ, f: form || '' } } }));
const N = '980000001'; const item = o => Object.assign({ id: N, num: N, banco: 'C6', canal: 'Zap', ref: '5541900000001', conv: 'a'.repeat(24), nome: 'Maria', t: agora - 60000, t0: agora - 60000, n: 0, rb: 1, oid: N + '_abc', ens: 0, arqs: [{ u: 'https://s3.zapresponder.com.br/x.pdf', mime: 'application/pdf', c: 'zr' }, { u: 'https://s3.zapresponder.com.br/x.pdf', mime: 'application/pdf', c: 'zr' }] }, o);
const um = async () => (await W.docLe(env)).find(x => x.num === N) || {};
viva(agora - 30000);
const caso = async (a, f) => { poe([item({ rb: 6, t6: agora - 11 * 60000 })]); await esteira(a, f); viva(agora - 30000); await W.docVarre(env); return um(); };
let r = await caso('AGUARDA REFIN', 'PENDENTE DOCUMENTOS'); T('A1 AGUARDA REFIN → só espera', r.rb === 6, r); T('A2 o arquivo continua guardado', (r.arqs || []).length === 2, r);
r = await caso('AGUARDA REFIN', 'AGUARDANDO ENVIO DOC.'); T('A3 AGUARDA REFIN + ENVIO DOC → só espera', r.rb === 6, r);
r = await caso('DOCUMENTOS PENDENTES', 'PENDENTE DOCUMENTOS'); T('B1 documento pendente → ordem nova', r.rb === 1, r);
r = await caso('AGUARDA FORM DIG WEB', 'AGUARDANDO ENVIO DOC.'); T('B2 FORM DIG → ordem nova', r.rb === 1, r);
r = await caso('', 'PENDENTE DOCUMENTOS'); T('B3 atividade não lida → como antes', r.rb === 1, r);
env.B932 = '0'; r = await caso('AGUARDA REFIN', 'PENDENTE DOCUMENTOS'); T('C1 B932 = 0 volta ao antigo', r.rb === 1, r);
console.log('B932: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
