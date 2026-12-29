// Teste SEM ENVIO da B1291: quem pediu cancelamento segue recebendo a contagem dos 90 dias e o "chegou o dia" pelo WhatsApp Web (Stefany 28/12/2026 08:14).
// uso: TZ=UTC node --no-warnings nuvem/teste_b1291.mjs (W8SRC=outra cópia). Função real da nuvem, banco de mentira, telefones inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = fs.readFileSync(path.resolve(process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js')), 'utf8'), arq = '/tmp/worker_b1291_' + process.pid + '.mjs';
fs.writeFileSync(arq, SRC.replace('export default {', 'const WORKER1291 = {') + '\nexport { wa962, passa1291, mk962, D91_ZAP_TX, DESB_WA_TX, PRE90_TX };\n'); const W = await import(arq); fs.unlinkSync(arq);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const A = '5511900001291', B = '5511900009999', ag = Date.now();
const mundo = (env = {}, st = 'aberto') => { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))'); db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run(W.mk962(A), JSON.stringify({ st, fone: A }), ag + 864e5);
  return { db, env: Object.assign({ DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async all() { return { results: db.prepare(sql).all(...a) }; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } }; return q; } } }, env) }; };
const x = (h, fone = A, texto = 'oi') => ({ h, fone, texto, t: ag }), passa = async (L, e, st) => { const M = mundo(e, st); return (await W.wa962(M.env, L)).map(y => y.h).join(); };
const DIA = x('DESBWA_1_2026-12-31', A, W.D91_ZAP_TX('Maria', 100, 1)), COB = x('DESBWA_1_2027-01-02', A, W.DESB_WA_TX('Maria', 'C6', 1)), PRE = x('PRE90_1_2026-12-29', A, W.PRE90_TX(2, 'Maria', 100, '04/01', 6));
T('1 a contagem e o "chegou o dia" passam', (await passa([PRE, DIA, x('D91X_1')])) === 'PRE90_1_2026-12-29,DESBWA_1_2026-12-31,D91X_1', await passa([PRE, DIA, x('D91X_1')]));
T('2 o resto do automático dele continua retido', (await passa([x('NASSWA_1'), x('ANUWA_1'), x('FUPMWA_1'), x('RAD_1'), x('RPT_1'), COB, x('EXC1287_1')])) === '', await passa([x('NASSWA_1'), COB]));
T('3 outro cliente, aviso da Stefany e pedido do agente seguem como eram', (await passa([x('NASSWA_2', B), x('AVN_1'), x('AGWA_1')])) === 'NASSWA_2,AVN_1,AGWA_1');
T('4 cancelamento encerrado: nada fica retido', (await passa([x('NASSWA_1')], {}, 'fim')) === 'NASSWA_1');
T('5 B1291 = 0: como era', (await passa([PRE, DIA, x('AGWA_1')], { B1291: '0' })) === 'AGWA_1');
T('6 item sem texto ou sem código não derruba a fila', W.passa1291({}, { h: 'DESBWA_9' }) === false && W.passa1291({}, null) === false);
console.log('teste_b1291: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
