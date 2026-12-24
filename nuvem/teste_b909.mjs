// Teste SEM ENVIO do B909: SIMULAR PARCELA/VALOR com pedido antigo encerrado e a consulta de agora "sem margem" → devolve ao agente, não simula.
// Roda o agFaz REAL; só a consulta (f2Remonta) e a simulação (f2ValorFaz) são de mentira. Dados inventados. uso: node --no-warnings nuvem/teste_b909.mjs [worker.js]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { DatabaseSync } from 'node:sqlite';
const SRC = process.argv[2] || new URL('./worker.js', import.meta.url).pathname; let s = fs.readFileSync(SRC, 'utf8');
for (const f of ['f2Remonta', 'f2ValorFaz']) { if (s.split('async function ' + f + '(').length !== 2) throw new Error(f); s = s.replace('async function ' + f + '(', 'async function ' + f + '(...a) { return globalThis.M9.' + f + '(...a); }\nasync function ' + f + '_real('); }
const TMP = path.join(os.tmpdir(), 'worker_b909_' + process.pid + '.mjs'); fs.writeFileSync(TMP, s.replace('export default {', 'const W9 = {') + '\nexport { agFaz };\n'); const W = await import(TMP); fs.unlinkSync(TMP);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
globalThis.fetch = async () => new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
const FONE = '5562900000001', CONV = 'c'.repeat(24), CPF = '52998224725', SM = 'pela consulta de agora: sem margem → responder o cliente pela regra desse caso';
async function roda(erro, pv, envX, cmd) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  const KV = new Map(), r = { sim: 0, remonta: 0 };
  const env = Object.assign({ ZR_API_KEY: 'k', KV: { async get(k) { return KV.get(k) ?? null; }, async put(k, v) { KV.set(k, String(v)); }, async delete(k) { KV.delete(k); } }, DB: { prepare(q) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { try { return db.prepare(q).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(q).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(q).all(...a) }; } catch (e) { return { results: [] }; } } }; return o; } } }, envX);
  const P = Object.assign({ st: 'fim', fone: FONE, conv: CONV, sid: CONV, cpf: CPF, nome: 'Fulano', banco: 'C6', lib: '2.536,53', parc: '57,59', libMax: '2.536,53', parcMax: '57,59', prazo: '108', idade: 61, esp: '42', ficha: { nome: 'FULANO DE TESTE' } }, pv);
  db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(FONE, P.st, Date.now(), JSON.stringify(P));
  globalThis.M9 = { f2Remonta: async () => { r.remonta++; return erro ? { erro } : { P: Object.assign({}, P, { st: 'gente' }), abertas: 0 }; }, f2ValorFaz: async () => { r.sim++; return true; } };
  await W.agFaz(env, FONE, CONV, cmd || 'SIMULAR PARCELA 57,59');
  r.log = KV.get('log:f2') || ''; r.cnt = (db.prepare("SELECT SUM(n) n FROM cnt WHERE k = 'b909'").get() || {}).n || 0; return r; }
let r = await roda(SM, {}, { B909: '0' }); T('B909 = 0 → o defeito: simula com o pedido antigo', r.remonta === 1 && r.sim === 1, r);
r = await roda(SM); T('sem margem agora → não simula e devolve ao agente com o motivo', r.remonta === 1 && r.sim === 0 && /NÃO fez: pela consulta de agora: sem margem/.test(r.log) && r.cnt === 1, r);
r = await roda(SM, {}, {}, 'SIMULAR VALOR 2.000'); T('SIMULAR VALOR também', r.sim === 0 && r.cnt === 1, r);
for (const st of ['repassado', 'zelok', 'erro']) { r = await roda(SM, { st }); T('pedido em ' + st, r.sim === 0 && r.cnt === 1, r); }
for (const e of ['o FullConsig não devolveu a consulta desse CPF agora → tente de novo em 1 minuto', 'pela consulta de agora: idade 77 → responder o cliente pela regra desse caso']) { r = await roda(e); T('outro motivo fica como antes: ' + e.slice(0, 40), r.sim === 1 && r.cnt === 0, r); }
r = await roda(SM, { flashOk: 1, flashT: Date.now() - 3600000 }); T('flash lida há 1 h → como antes', r.sim === 1 && r.cnt === 0, r);
r = await roda(SM, { flashOk: 1, flashT: Date.now() - 25 * 3600000 }); T('flash de 25 h → não vale', r.sim === 0, r);
r = await roda(SM, { flashOk: 0, flashT: Date.now() }); T('flash não lida → não vale', r.sim === 0, r);
r = await roda(''); T('consulta com margem → simula', r.sim === 1 && r.cnt === 0, r);
r = await roda(SM, { st: 'gente' }); T('pedido ainda aberto → não refaz, simula', r.remonta === 0 && r.sim === 1, r);
console.log('B909:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
