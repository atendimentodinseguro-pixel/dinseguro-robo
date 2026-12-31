// Teste SEM ENVIO da B1431 (engenheiro 31/12): PENDENTE como status do banco não segura o fechamento das 24 h. Roda o zjPasso inteiro no mundo do teste_b1429. uso: node --no-warnings nuvem/teste_b1431.mjs  (W8SRC=outra cópia). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { WORKER8, zjPasso, zjCli };\n';
const tmp = '/tmp/worker_b1431_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const FONE = '5511900005555', CV = 'a'.repeat(24), NV = 'b'.repeat(24), H1 = 3600000;
function mundo(o = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT); CREATE TABLE zv (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0);');
  const kv = new Map(), ch = []; const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', SEGREDO_URL: 'seg', PORT_NOTA_MS: '1', AG_URL: '',
    KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, String(v)); }, async delete(k) { kv.delete(k); }, async list() { return { keys: [] }; } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } } }, o.env || {});
  const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
  globalThis.fetch = async (u, i) => { u = String(u); ch.push(u); if (o.novaMs && u.includes(NV + '/messages')) return o.novaErro ? J({}, 500) : J({ messages: o.novaMs }); if (/\/messages/.test(u)) return o.msgsErro ? J({}, 500) : J({ messages: o.msgs || [] });
    if (/chatId\/\d+\?includeClosed=true/.test(u)) return o.fechada ? J({ conversation: o.fechada }) : J({}, 404);
    if (/chatId\//.test(u)) return o.aberta ? J({ conversation: o.aberta }) : J({}, 404);
    if (/simulate-margin/.test(u)) return J(o.sim || { message: 'erro' }, 422);
    if (/\/proposals/.test(u)) return J({ data: o.props || [] }); return J({}); };
  return { env, db, kv, ch, log: k => JSON.parse(kv.get('log:' + k) || '[]').join('\n'), fechou: () => ch.some(u => /conversa\/encerrar/.test(u)) };
}
const TC = 24.5, ZJ = /CREATE TABLE IF NOT EXISTS zj \([^"]*?\)(?=")/.exec(src)[0]; async function segurou(nota, env = {}) {
  const at = h => new Date(Date.now() - h * H1).toISOString(), msg = (autor, tx, h) => ({ _id: autor + h, autor, type: 'text', mensagem: { type: 'text', mensagem: tx }, createdAt: at(h) });
  const m = mundo({ msgs: [msg('usuario', 'Prefiro aguardar', TC), msg('comentario', nota, 5)], aberta: { _id: CV, chatId: FONE, isFechado: false, etiquetas: [], pushName: 'Maria Teste' }, env });
  m.db.exec(ZJ); await W.zjCli(m.env, FONE, FONE); m.db.prepare('UPDATE zj SET tCli = ? WHERE fone = ?').run(Date.now() - TC * H1, FONE);
  const r = m.db.prepare('SELECT * FROM zj WHERE fone = ?').get(FONE); await W.zjPasso(m.env, r, { ag: Date.now(), lim: Date.now() - 24 * H1, tst: [] });
  const e = m.db.prepare('SELECT linha FROM falhas').all().map(x => x.linha).join('\n') + m.log('erro'); return { seg: /COM PENDÊNCIA NOSSA/.test(e), st: m.db.prepare('SELECT st FROM zj WHERE fone = ?').get(FONE).st, e };
}
const A = '🧑‍💻 AGENTE NUVEM 09:12 — SEM ENVIO.\n', REAL = A + 'CONFERIDO agora no New Corban: QUA0003600001 (R$ 21.267,14, 108x de R$ 480,37) PENDENTE, último retorno do banco "Margem consignável excedida".';
let r = await segurou(REAL); T('caso real: status do banco → não segura nem avisa', !r.seg && r.st !== '', r);
for (const [n, tx] of [['em PENDENTE ·', 'QUA0003600001 (R$ 10,00) assinada, em PENDENTE · aumento sem assinatura'], ['ainda PENDENTE.', 'QUA0003600001 e QUA0003600002 (R$ 98,00) ainda PENDENTE.'], ['C6 segue em PENDENTE,', 'C6 980000001 segue em PENDENTE, sem o detalhe']]) { r = await segurou(A + tx); T('status do banco: ' + n, !r.seg && r.st !== '', r); }
for (const [n, tx] of [['número e PENDENTE: tarefa', 'QUA0003600001 PENDENTE: anexar a CNH'], ['número, PENDENTE tarefa', 'QUA0003600001 (R$ 10,00) PENDENTE, anexar a CNH'], ['ainda PENDENTE anexar', 'QUA0003600001 ainda PENDENTE anexar a CNH'], ['PENDENTE solto', 'PENDENTE, PRECISA DO COMPUTADOR: anexar a CNH'], ['STEFANY: PENDENTE', 'STEFANY: PENDENTE — anexar a CNH'], ['status e tarefa na mesma nota', 'QUA0003600001 em PENDENTE. PENDENTE: anexar a CNH'], ['status e STEFANY:', REAL + '\nSTEFANY: decidir a conta']]) { r = await segurou(A + tx); T('pendência nossa segue segurando: ' + n, r.seg && r.st === '', r); }
r = await segurou(REAL, { B1431: '0' }); T('B1431 = 0: o defeito de antes', r.seg, r);
console.log('teste_b1431: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
