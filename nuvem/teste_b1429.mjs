// Teste SEM ENVIO da B1429 e da B1430 (engenheiro 31/12): o retorno do sem margem não fecha a conversa NOVA do cliente. Mundo do teste_b1362. uso: node --no-warnings nuvem/teste_b1429.mjs  (W8SRC=outra cópia). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { WORKER8, agFechaDesf, portSegNota, aumOfereceP, falhaTxt, FALHA_RE, log, f2Db, agPedido8 };\n';
const nomePed = (/async function (\w+)\([^)]*\) \{(?:(?!\nasync function)[\s\S])*?const nao = async porque/.exec(src) || [])[1];
const tmp = '/tmp/worker_b1429_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src.replace('agPedido8', nomePed + ' as agPedido8')); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const FONE = '5511900005555', CPF = '11122233344', CV = 'a'.repeat(24), NV = 'b'.repeat(24);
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
const MIN = 60000, TX = 'Isso, Maria, agora ainda não. A sua margem de hoje está toda usada. O que dá pra fazer hoje é deixar o do aumento aprovado. Quer que eu te mande a conta assim que sair?';
const m1 = (id, autor, tx, min) => ({ _id: id, autor, type: 'text', mensagem: tx, message: tx, text: tx, content: tx, createdAt: new Date(Date.now() - min * MIN).toISOString() }), NOTA = s => '🧑‍💻 AGENTE NUVEM 15:22 (sessão agteste) — PERGUNTOU SE SAI AGORA. ' + s;
async function fecha(o = {}) { const m = mundo({ msgs: [m1('1', 'bot', SEM, 5)], ...o }); await W.f2Db(m.env); m.db.prepare('INSERT INTO ag VALUES (?,?,?)').run(FONE, Date.now() - 6 * MIN, CV); await W.agFechaDesf(m.env, Date.now()); return m; }
const SEM = 'Infelizmente, no momento não há margem disponível para liberar seu empréstimo.', nova = { _id: NV, chatId: FONE, isFechado: false }, velha = { _id: CV, chatId: FONE, isFechado: false }, etq = m => m.ch.some(u => /vincular_etiquetas/.test(u));
const perg = min => [m1('9', 'usuario', 'Dá para a minha mãe fazer?', min)];
let m = await fecha({ aberta: nova, novaMs: perg(3) }); T('caso real: pergunta em conversa nova → fica aberta, sem etiqueta', !m.fechou() && !etq(m) && /B1429/.test(m.log('f2')), m.ch);
T('não vira falha', !W.FALHA_RE.test(m.log('f2')), m.log('f2')); T('contador', (m.db.prepare("SELECT n FROM cnt WHERE k = 'b1429_nova'").get() || {}).n === 1);
{ const a = m.ch.length; m.kv.delete('agdesf_t'); m.db.exec("DELETE FROM kv WHERE k = 'agdesf_t'"); await W.agFechaDesf(m.env, Date.now()); T('segunda volta: também não fecha', !m.fechou(), m.ch.slice(a)); }
m = await fecha({ aberta: velha }); T('a mesma conversa aberta: fecha, como era', m.fechou() && etq(m), m.ch);
m = await fecha({}); T('nenhuma conversa aberta: como era', m.fechou());
m = await fecha({ aberta: nova, novaMs: [m1('9', 'bot', 'Olá!', 3)] }); T('conversa nova sem fala do cliente: como era', m.fechou());
m = await fecha({ aberta: nova, novaMs: perg(30) }); T('fala do cliente de antes do retorno: como era', m.fechou());
m = await fecha({ aberta: nova, novaMs: perg(3), novaErro: 1 }); T('leitura falhou: como era', m.fechou());
m = await fecha({ aberta: nova, novaMs: perg(3), env: { B1429: '0' } }); T('B1429 = 0: fecha (o defeito)', m.fechou());
// B1430: régua sem fase
const i3 = src.indexOf("/n[ãa]o cobrar (?:o |a )?(?:desbloqueio|anu[êe]ncia)/i.test(x.tx)"), ini = src.lastIndexOf('if (!q9', i3), fim = src.indexOf(';', src.indexOf('q9 =', i3)) + 1;
const regua = (tx, env = {}, fase = '') => new Function('env', 'R', 'NT9', 'q9', src.slice(ini, fim) + ' return q9;')(env, { cria: 1, fase }, [{ t: 2, tx }], '');
const A = '🧑‍💻 AGENTE NUVEM 09:18 — RETORNO.\n', N = A + '⛔ NUVEM: não mandar o vídeo do login pelo banco nem cobrar o desbloqueio por cima desta pergunta; não digitar outro.';
T('B1430 caso real → não é falha', /anotou/.test(regua(N))); T('B1430 forma antiga segue valendo', /anotou/.test(regua(A + 'não cobrar o desbloqueio')));
T('B1430 pede cobrar → segue falha', regua(A + '⛔ NUVEM: não digitar outro. Cobrar o desbloqueio amanhã') === ''); T('B1430 com fase → segue falha', regua(N, {}, 'desbloqueio') === ''); T('B1430 = 0 desliga', regua(N, { B1430: '0' }) === '');
console.log('teste_b1429: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
