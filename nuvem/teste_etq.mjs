// Teste SEM ENVIO das etiquetas de estado (modo leitura). Dados falsos. uso: node --no-warnings nuvem/teste_etq.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { WORKER8, etqMarca, etqLe, etqSombra, etqDepois, ETQ_ID };\n';
fs.writeFileSync('/tmp/worker_etq_teste.mjs', src); const W = await import('/tmp/worker_etq_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
function mundo(envx) { const db = new DatabaseSync(':memory:'); db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
  const env = Object.assign({ ZR_API_KEY: 'x', KV: { m: new Map(), async get(k) { return this.m.get(k) ?? null; }, async put(k, v) { this.m.set(k, v); }, async delete(k) { this.m.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envx || {});
  const chamadas = []; globalThis.fetch = async (u, o) => { chamadas.push({ u: String(u), b: o && o.body ? String(o.body) : '' }); return new Response('{"ok":true}', { status: 200, headers: { 'content-type': 'application/json' } }); };
  return { env, db, chamadas, logs: () => [...env.KV.m.entries()].filter(([k]) => /^log:/.test(k)).map(([k, v]) => k + ' ' + v).join(' | ') + ' | ' + db.prepare("SELECT v FROM kv WHERE k LIKE 'log:%'").all().map(x => x.v).join(' ') }; }
const F = '5511900000077';
{ const w = mundo(); await W.etqMarca(w.env, F, ['C'], [], 'teste'); const L = await W.etqLe(w.env, F); const v = w.chamadas.find(c => /vincular_etiquetas/.test(c.u));
  T('E01 coloca a etiqueta no Zap e guarda o estado', L.includes('C') && v && v.b.includes(W.ETQ_ID.C), { L, v });
  const n0 = w.chamadas.length; await W.etqMarca(w.env, F, ['C'], [], 'de novo'); T('E02 já tem → não chama o Zap de novo', w.chamadas.length === n0);
  await W.etqDepois(w.env, F, 'Recebi! Já estou vendo quanto o seu benefício libera'); T('E03 "estou vendo" não tira a 00 C', (await W.etqLe(w.env, F)).includes('C'));
  await W.etqDepois(w.env, F, 'Fiz a simulação: R$ 1.000,00'); T('E04 resposta de verdade tira a 00 C', !(await W.etqLe(w.env, F)).includes('C')); }
{ const w = mundo(); await W.etqMarca(w.env, F, ['T'], [], 'encerrada'); await W.etqSombra(w.env, F, 'Bom dia! Conseguiu ver a proposta?'); T('S01 com 00 T, mensagem automática → anota "teria bloqueado" (e não bloqueia)', /TERIA BLOQUEADO/.test(w.logs()), w.logs());
  w.db.prepare("INSERT INTO zj VALUES (?, ?, ?, '', ?, '{}')").run(F, F, Date.now() - 60000, Date.now()); const w2 = mundo(); await W.etqMarca(w2.env, F, ['T'], [], 'enc'); w2.db.prepare("INSERT INTO zj VALUES (?, ?, ?, '', ?, '{}')").run(F, F, Date.now() - 60000, Date.now()); await W.etqSombra(w2.env, F, 'Respondendo sua dúvida'); T('S02 com 00 T mas o cliente acabou de escrever → é resposta, não anota', !/00 T: TERIA/.test(w2.logs()), w2.logs()); }
{ const w = mundo(); await W.etqSombra(w.env, F, 'Sandra, sua opinião é uma estrela guia para nós!'); T('S03 avaliação sem 01 G → anota', /01 G: avalia/.test(w.logs()), w.logs()); const w2 = mundo(); await W.etqMarca(w2.env, F, ['G'], [], 'pago'); await W.etqSombra(w2.env, F, 'sua opinião é uma estrela guia'); T('S04 com 01 G não anota', !/01 G: avalia/.test(w2.logs())); }
{ const w = mundo({ ETQ_MARCA: '0' }); await W.etqMarca(w.env, F, ['C'], [], 'x'); T('E05 ETQ_MARCA = 0 desliga', w.chamadas.length === 0); }
{ const w = mundo(); await W.etqMarca(w.env, 'bm:ABCDEFGHIJ1234567890', ['T'], [], 'x'); T('E06 Botmaker fica de fora', w.chamadas.length === 0); }
console.log('teste_etq: ' + ok + ' certos · ' + er + ' errados');
