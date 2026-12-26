// Teste SEM ENVIO da B982 (engenheiro da nuvem 26/12, falhas 4394 e 4398). uso: node --no-warnings nuvem/teste_b982.mjs  (W8SRC=outra cópia). Dados inventados.
// 'Blz' logo depois da resposta do atendente não recebe mensagem automática. Roda o código REAL (mundo de mentira da B866).
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { trata, fcReConfere, f1Roda, bot5Marca, bot5Varre, f2Assina };\n';
const n1 = src.length; src = src.replace('async function f1Roda(env, x) { const t0 = Date.now();', 'async function f1Roda(env, x) { if (globalThis.__F1) return globalThis.__F1(env, x); const t0 = Date.now();'); if (src.length === n1) throw new Error('não achei o começo da f1Roda');
src = src.replace(/async function fcFicha\(cpf, post\) \{/, 'async function fcFicha(cpf, post) { if (globalThis.__FC !== undefined) return globalThis.__FC; ');
const tmp = '/tmp/worker_b982_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const dorme = ms => new Promise(r => setTimeout(r, ms)); const MIN = 60000;
const G = { msgs: [], enviadas: [], pedidos: [], etq: 200 };   // internet de mentira (uma só; os cenários que olham para ela rodam um de cada vez)
globalThis.fetch = async (url, o) => { const u = String(url); G.pedidos.push(((o && o.method) || 'GET') + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
  if (/\/messages$/.test(u) && !(o && o.method === 'POST')) return new Response(JSON.stringify({ messages: G.msgs }), { status: 200, headers: { 'content-type': 'application/json' } });
  if (/whatsapp\/message/.test(u)) { let b = String((o && o.body) || ''); G.enviadas.push(b); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); }
  if (/vincular_etiquetas/.test(u)) return new Response(G.etq === 200 ? '{}' : 'erro de teste', { status: G.etq, headers: { 'content-type': 'application/json' } });
  return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); };
function mundo(envX) {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE bot5 (fone TEXT PRIMARY KEY, chat TEXT, conv TEXT, sid TEXT, t INTEGER, feito INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', F1_FONE: '1', ZAP_NUVEM: '1', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]'); } catch (e) { return []; } };
  const guarda = () => { const r = db.prepare("SELECT k, v FROM kv WHERE k LIKE 'fcre\\_%' ESCAPE '\\' AND k NOT LIKE 'fcre\\_p%' ESCAPE '\\'").get(); return r ? Object.assign(JSON.parse(r.v), { k: r.k }) : null; };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  return { env, db, KVM, reg, guarda, cnt }; }
const limpa = () => { G.msgs = []; G.enviadas = []; G.pedidos = []; G.etq = 200; globalThis.__F1 = undefined; globalThis.__FC = undefined; };
const boasVindas = () => G.enviadas.filter(b => /j[áa] estou vendo aqui/.test(b)).length;
const CPF = '11144477735';   // inventado, só com o dígito verificador certo
const SID = '50e4da12-0000-0000-0000-000000000866', CONV = '0123456789abcdef01238660';
const ev = (fone, txt, x) => Object.assign({ type: 'message_received', author: { type: 'usuario' }, chatId: fone, sessionId: SID, conversationId: CONV, contactName: 'Teste', message: { type: 'text', mensagem: txt }, raw_message: { from: fone, content: txt } }, x || {});
const iso = (ag, min) => new Date(ag - min * MIN).toISOString();
const m = (autor, t, quando) => ({ _id: 'm' + Math.random().toString(36).slice(2, 8), autor, createdAt: quando, mensagem: { type: 'text', mensagem: t } });

const st982 = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => st982(f, Math.min(+ms || 0, 5), ...a);   // sem as esperas de verdade
let N = 0; async function manda(txt, ult, x = {}) { limpa(); const F = '55119000098' + String(10 + (++N)); const w = mundo(x.env); const ag = Date.now(); globalThis.__F1 = async () => true; globalThis.__FC = null;
  if (x.est) await w.env.KV.put('est:' + F, JSON.stringify(Object.assign({ conv: 'f'.repeat(24) }, x.est(ag))));
  w.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(F, 'ass', ag - 40 * 3600000, JSON.stringify({ st: 'ass', fone: F, fEnvio: F, sid: SID, conv: CONV, cpf: CPF, lib: '1.000,00', proposta: '1', banco: 'FACTA', tSim: ag - 40 * 3600000 }));   // já fechou antes
  G.msgs = [...(ult ? [m(ult[0], ult[1], iso(ag, ult[2] || 5))] : []), m('usuario', txt, iso(ag, 0))]; await W.trata(w.env, ev(F, txt));
  const fila = String(w.KVM.get('fila') || '') + String((w.db.prepare("SELECT v FROM kv WHERE k = 'fila@d1' OR k = 'fila'").get() || {}).v || '');
  return { env: G.enviadas, cont: w.cnt('b982_blz'), fila, est: JSON.parse(w.KVM.get('est:' + F) || '{}') }; }
const auto = r => r.env.some(b => /j[áa] estou (vendo|olhando) aqui/i.test(b)), AT = 'Está tudo certo, eu te aviso por aqui 💛', velha = ag => ({ ordem: ag - 30 * 3600000 });
let r = await manda('Blz', ['atendente', AT]); T('Blz depois do atendente: nada sai', r.env.length === 0 && r.cont === 1, r);
r = await manda('Blz', ['atendente', AT], { est: velha }); T('Blz em conversa nova de quem voltou: nada sai', r.env.length === 0 && r.cont === 1, r);
r = await manda('ok', ['atendente', 'Posso seguir com a proposta?']); T('ok a uma pergunta: sem automática e o agente é chamado', !auto(r) && r.cont === 1 && /última pergunta/.test(r.fila), r);
r = await manda('Blz', ['atendente', AT], { env: { B982: '0' } }); T('B982 = 0: como era', auto(r) && !r.cont, r);
r = await manda('Blz', ['atendente', AT], { env: { B982: '0' }, est: velha }); T('B982 = 0, quem voltou: como era', auto(r), r);
r = await manda('Quero um empréstimo', ['atendente', AT]); T('outro texto: como era', auto(r) && !r.cont, r);
r = await manda('ok', ['bot', 'Escolha uma opção']); T('última do bot: como era', auto(r) && !r.cont, r);
r = await manda('ok', null); T('sem mensagem nossa: como era', auto(r), r);
r = await manda('ok', ['atendente', AT, 25 * 60]); T('atendente há mais de 24 h: como era', auto(r) && !r.cont, r);
console.log('teste_b982: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
