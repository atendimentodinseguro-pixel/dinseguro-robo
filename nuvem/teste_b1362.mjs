// Teste SEM ENVIO da B1362 (engenheiro 30/12): nota do agente com NÃO fechar segura o encerramento do sem margem. Mundo do teste_b863. uso: node --no-warnings nuvem/teste_b1362.mjs  (W8SRC=outra cópia). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { WORKER8, agFechaDesf, portSegNota, aumOfereceP, falhaTxt, FALHA_RE, log, f2Db, agPedido8 };\n';
const nomePed = (/async function (\w+)\([^)]*\) \{(?:(?!\nasync function)[\s\S])*?const nao = async porque/.exec(src) || [])[1];
const tmp = '/tmp/worker_b1362_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src.replace('agPedido8', nomePed + ' as agPedido8')); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const FONE = '5511900005555', CPF = '11122233344', CV = 'a'.repeat(24);
function mundo(o = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT); CREATE TABLE zv (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0);');
  const kv = new Map(), ch = []; const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', SEGREDO_URL: 'seg', PORT_NOTA_MS: '1', AG_URL: '',
    KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, String(v)); }, async delete(k) { kv.delete(k); }, async list() { return { keys: [] }; } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } } }, o.env || {});
  const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
  globalThis.fetch = async (u, i) => { u = String(u); ch.push(u); if (/\/messages/.test(u)) return o.msgsErro ? J({}, 500) : J({ messages: o.msgs || [] });
    if (/chatId\/\d+\?includeClosed=true/.test(u)) return o.fechada ? J({ conversation: o.fechada }) : J({}, 404);
    if (/chatId\//.test(u)) return o.aberta ? J({ conversation: o.aberta }) : J({}, 404);
    if (/simulate-margin/.test(u)) return J(o.sim || { message: 'erro' }, 422);
    if (/\/proposals/.test(u)) return J({ data: o.props || [] }); return J({}); };
  return { env, db, kv, ch, log: k => JSON.parse(kv.get('log:' + k) || '[]').join('\n'), fechou: () => ch.some(u => /conversa\/encerrar/.test(u)) };
}
const MIN = 60000, TX = 'Isso, Maria, agora ainda não. A sua margem de hoje está toda usada. O que dá pra fazer hoje é deixar o do aumento aprovado. Quer que eu te mande a conta assim que sair?';
const m1 = (id, autor, tx, min) => ({ _id: id, autor, type: 'text', mensagem: tx, message: tx, text: tx, content: tx, createdAt: new Date(Date.now() - min * MIN).toISOString() }), NOTA = s => '🧑‍💻 AGENTE NUVEM 15:22 (sessão agteste) — PERGUNTOU SE SAI AGORA. ' + s;
async function fecha(notas, env, tx) { const m = mundo({ env, msgs: [m1('1', 'atendente', tx || TX, 5), ...notas] }); await W.f2Db(m.env); m.db.prepare('INSERT INTO ag VALUES (?,?,?)').run(FONE, Date.now() - 5 * MIN, CV); await W.agFechaDesf(m.env, Date.now()); return m; }
let m = await fecha([m1('2', 'comentario', NOTA('NÃO fechar.\nPróximo: mandar a conta'), 4.9)]); T('caso real: nota com NÃO fechar → fica aberta, sem etiqueta', !m.fechou() && !m.ch.some(u => /vincular_etiquetas/.test(u)) && /B1362/.test(m.log('f2')), m.ch);
m = await fecha([m1('2', 'comentario', NOTA('NAO ENCERRAR'), 4.9)]); T('sem acento e "encerrar": fica aberta', !m.fechou());
m = await fecha([]); T('sem nota: fecha, como era', m.fechou(), m.ch); m = await fecha([m1('2', 'comentario', NOTA('Sem margem, encerrei.'), 4.9)]); T('nota sem o NÃO fechar: fecha', m.fechou());
m = await fecha([m1('2', 'comentario', NOTA('NÃO fechar.'), 90)]); T('nota velha, de antes da mensagem: não vale', m.fechou());
m = await fecha([m1('2', 'comentario', NOTA('NÃO fechar.'), 4.9), m1('3', 'comentario', NOTA('SEM MARGEM, pode fechar.'), 3)]); T('vale a nota mais nova', m.fechou());
m = await fecha([m1('2', 'comentario', '☁️ NUVEM 15:22 — NÃO fechar', 4.9)]); T('nota da nuvem não conta', m.fechou());
m = await fecha([m1('2', 'comentario', NOTA('NÃO fechar.'), 4.9)], { B1362: '0' }); T('B1362 = 0: fecha (o defeito)', m.fechou());
console.log('teste_b1362: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
