// Teste SEM ENVIO da B1464 (engenheiro 01/01, falha 6615): C6 assinado na esteira não vira "não assinou" no fechamento das 24 h. Roda o zjPasso inteiro no mundo do teste_b1429. uso: node --no-warnings nuvem/teste_b1464.mjs  (W8SRC=outra cópia). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { WORKER8, zjPasso, zjCli, ass1464 };\n';
const tmp = '/tmp/worker_b1464_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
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
const TC = 24.5, ZJ = /CREATE TABLE IF NOT EXISTS zj \([^"]*?\)(?=")/.exec(src)[0], C = '12345678909';
const pr = (n, banco = 'Banco C6', stage = 'awaiting_formalization') => ({ id: n, stage, customer: { cpf: C }, proposal: { bank: { name: banco } }, bank_reference: { proposal_number: String(n) }, dates: { created_at: new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 19) } });
const ASS = { s: 'AND', a: 'AG SALDO', f: 'CONCLUÍDO' }, NAO = { s: 'AND', a: 'AGUARDA FORM DIG WEB', f: 'NÃO INICIADO' };
async function roda(props, p, env = {}, h = 1) { const at = x => new Date(Date.now() - x * H1).toISOString();
  const m = mundo({ props, msgs: [{ _id: 'u', autor: 'usuario', type: 'text', mensagem: { type: 'text', mensagem: 'Ok' }, createdAt: at(TC) }], aberta: { _id: CV, chatId: FONE, isFechado: false, etiquetas: [], pushName: 'Maria Teste' }, env });
  m.kv.set('c6_esteira', JSON.stringify({ t: Date.now() - h * H1, tl: Date.now() - h * H1, p })); m.db.exec(ZJ); await W.zjCli(m.env, FONE, FONE); m.db.prepare('UPDATE zj SET tCli = ? WHERE fone = ?').run(Date.now() - TC * H1, FONE); m.db.prepare('INSERT INTO f2 VALUES (?, ?, ?, ?)').run(FONE, 'vig', Date.now(), JSON.stringify({ fone: FONE, cpf: C, lib: '100,00' }));
  await W.zjPasso(m.env, m.db.prepare('SELECT * FROM zj WHERE fone = ?').get(FONE), { ag: Date.now(), lim: Date.now() - 24 * H1, tst: [] }); const v = m.db.prepare('SELECT v FROM zj WHERE fone = ?').get(FONE).v; const t = v + m.log('zj'); return { ass: /assinou \(em andamento/.test(t), nao: /n[ãa]o assinou/.test(t), n: +((m.db.prepare("SELECT n FROM cnt WHERE k = 'b1464_ass'").get() || {}).n || 0), t: t.slice(0, 500) }; }
let r = await roda([pr(980000001), pr(980000002)], { 980000001: ASS, 980000002: { s: 'AND', a: 'AGUARDA SLDO PORT', f: 'CONCLUÍDO' } }); T('caso real: as duas concluídas → assinou', r.ass && !r.nao && r.n === 1, r);
r = await roda([pr(980000001), pr(980000002)], { 980000001: ASS, 980000002: NAO }); T('uma sem assinar → como antes', r.nao && !r.ass, r);
r = await roda([pr(980000001), pr(125000001, 'FACTA')], { 980000001: ASS }); T('link da FACTA aberto → como antes', r.nao, r);
r = await roda([pr(980000001)], {}); T('fora da esteira → como antes', r.nao, r);
r = await roda([pr(980000001)], { 980000001: { s: 'AND', a: 'ANALISE CREDITO' } }); T('sem CONCLUÍDO → como antes', r.nao, r);
r = await roda([pr(980000001)], { 980000001: { s: 'REP', a: 'X', f: 'CONCLUÍDO' } }); T('reprovada → como antes', r.nao, r);
r = await roda([pr(980000001)], { 980000001: ASS }, {}, 30); T('esteira velha → como antes', r.nao, r);
r = await roda([pr(980000001)], { 980000001: ASS }, { B1464: '0' }); T('B1464 = 0: o defeito aparece', r.nao && !r.ass, r);
console.log('teste_b1464: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
