// Teste SEM ENVIO da FILA 5 (encerramento da janela de 24 h, 1 tarefa por conversa). Dados falsos. uso: node --no-warnings nuvem/teste_fila5.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { WORKER8, zjRelogio, zjUmFila, filaConsome };\n';
fs.writeFileSync('/tmp/worker_fila5_teste.mjs', src); const W = await import('/tmp/worker_fila5_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
function mundo(envx) { const db = new DatabaseSync(':memory:'); db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
  const env = Object.assign({ ZR_API_KEY: 'x', TESTE_FONES: '5511900000077', KV: { m: new Map(), async get(k) { return this.m.get(k) ?? null; }, async put(k, v) { this.m.set(k, v); }, async delete(k) { this.m.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { if (/UNIQUE|constraint/i.test(e.message)) throw e; return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envx || {});
  env.FILA = { lotes: [], async sendBatch(L) { this.lotes.push(L); }, async send(b) { this.lotes.push([{ body: b }]); } };
  globalThis.fetch = async () => new Response(JSON.stringify({}), { status: 200, headers: { 'content-type': 'application/json' } });
  return { env, db }; }
const ag = Date.now(), velho = ag - 30 * 3600000;
const semeia = (w, n) => { for (let i = 0; i < n; i++) w.db.prepare("INSERT INTO zj VALUES (?, ?, ?, '', ?, '{}')").run('55119000001' + String(i).padStart(2, '0'), '55119000001' + String(i).padStart(2, '0'), velho, velho); w.db.prepare("INSERT INTO zj VALUES ('5511900000098', '5511900000098', ?, 'pdf', ?, '{}')").run(velho, velho); w.db.prepare("INSERT INTO zj VALUES ('5511900000099', '5511900000099', ?, 'pdf', ?, '{\"pdfOk\":1}')").run(velho, velho); w.db.prepare("INSERT INTO zj VALUES ('5511900000097', '5511900000097', ?, '', ?, '{}')").run(ag - 3600000, ag); };
{ const w = mundo(); semeia(w, 25); await W.zjRelogio(w.env); const F = w.env.FILA.lotes.flat().map(m => m.body).filter(b => b.t === 'zj').map(b => b.fone);
  T('Z01 todas as 25 vencidas + o PDF pronto vão para a fila (sem teto)', F.length === 26 && F.includes('5511900000099'), F.length);
  T('Z02 PDF ainda não baixado e conversa dentro das 24 h ficam de fora', !F.includes('5511900000098') && !F.includes('5511900000097'));
  w.env.KV.m.delete('zj_ult'); await W.zjRelogio(w.env); T('Z03 a mesma conversa não entra 2 vezes na fila (marca de 5 min)', w.env.FILA.lotes.flat().filter(m => m.body.t === 'zj').length === 26); }
{ const w = mundo(); w.db.prepare("INSERT INTO zj VALUES ('5511900000077', '5511900000077', ?, '', ?, '{}')").run(velho, velho); const r = await W.zjUmFila(w.env, '5511900000077'); const st = w.db.prepare("SELECT st FROM zj WHERE fone = '5511900000077'").get().st;
  T('Z04 tarefa da fila roda o mesmo passo de antes (número de teste → fim) e solta a trava', r === 1 && st === 'fim' && !w.db.prepare("SELECT k FROM kv WHERE k LIKE 'zjlk:%'").get(), { r, st }); }
{ const w = mundo(); w.db.prepare("INSERT INTO zj VALUES ('5511900000077', '5511900000077', ?, '', ?, '{}')").run(velho, velho); w.db.prepare("INSERT INTO kv VALUES ('zjlk:5511900000077', '1', ?)").run(ag + 60000); const r = await W.zjUmFila(w.env, '5511900000077'); T('Z05 conversa já sendo tratada → não roda 2 vezes', r === 0 && w.db.prepare("SELECT st FROM zj WHERE fone = '5511900000077'").get().st === ''); }
{ const w = mundo({ ZJ_Q: '0', ZJ_POR: '3' }); semeia(w, 6); await W.zjRelogio(w.env); T('Z06 ZJ_Q = 0 → laço antigo, nada na fila', w.env.FILA.lotes.length === 0); }
{ const w = mundo(); w.db.prepare("INSERT INTO zj VALUES ('5511900000077', '5511900000077', ?, '', ?, '{}')").run(velho, velho); let ack = 0; await W.filaConsome({ messages: [{ body: { t: 'zj', fone: '5511900000077' }, ack() { ack++; }, retry() {} }] }, w.env); T('Z07 o leitor da fila entende a tarefa zj', ack === 1 && w.db.prepare("SELECT st FROM zj WHERE fone = '5511900000077'").get().st === 'fim'); }
console.log('teste_fila5: ' + ok + ' certos · ' + er + ' errados');
