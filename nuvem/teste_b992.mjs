// Teste SEM ENVIO da B992 (engenheiro da nuvem 26/12, falhas 4436 e 4438). uso: node --no-warnings nuvem/teste_b992.mjs  (W8SRC=outra cópia). Dados inventados.
// (a) '1' do menu do bot com a consulta do CPF andando não chama o agente; (b) a promessa do valor lê as páginas anteriores. Roda o código REAL (mundo da B982).
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { trata, fcReConfere, f1Roda, bot5Marca, bot5Varre, f2Assina };\n';
const n1 = src.length; src = src.replace('async function f1Roda(env, x) { const t0 = Date.now();', 'async function f1Roda(env, x) { if (globalThis.__F1) return globalThis.__F1(env, x); const t0 = Date.now();'); if (src.length === n1) throw new Error('não achei o começo da f1Roda');
src = src.replace(/async function fcFicha\(cpf, post\) \{/, 'async function fcFicha(cpf, post) { if (globalThis.__FC !== undefined) return globalThis.__FC; ');
const tmp = '/tmp/worker_b992_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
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

const st992 = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => st992(f, Math.min(+ms || 0, 5), ...a);
let N = 0; async function menu(txt, x = {}) { limpa(); const F = '55119000099' + String(10 + (++N)), w = mundo(x.env), ag = Date.now(); const ins = (k, min) => w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k + F, JSON.stringify({ t: ag - min * MIN }), ag + 3600000);
  if (x.re !== undefined) ins('fcre_', x.re); if (x.pr !== undefined) ins('fcre_p', x.pr); await w.env.KV.put('nv1:' + CONV, String(ag - MIN)); let f1 = 0; globalThis.__F1 = async () => { f1++; return true; }; globalThis.__FC = null;
  G.msgs = [m('bot', 'Digite apenas números', iso(ag, 2)), m('usuario', CPF, iso(ag, 1)), m('bot', 'Tire seu extrato agora', iso(ag, 1)), m('usuario', txt, iso(ag, 0))]; await W.trata(w.env, ev(F, txt));
  const tudo = JSON.stringify([...w.KVM]) + JSON.stringify(w.db.prepare('SELECT * FROM kv').all()); return { chamou: /conversa que era do Chrome [^"]*agente da nuvem/.test(tudo), c: w.cnt('b992_menu'), f1, env: G.enviadas.length, reg: w.reg('f2') }; }
let r = await menu('1', { re: 0.2 }); T('caso real: 1 com a consulta andando não chama', !r.chamou && r.c === 1 && r.env === 0, r);
r = await menu('1', { pr: 0.1 }); T('promessa de segundos atrás também', !r.chamou && r.c === 1, r);
r = await menu('1'); T('sem consulta andando: chama como antes', r.chamou && !r.c, r);
r = await menu('1', { re: 9 }); T('consulta velha: chama', r.chamou && !r.c, r);
r = await menu('1', { pr: 4 }); T('promessa de 4 min sem consulta: chama', r.chamou && !r.c, r);
r = await menu('quero 5000', { re: 0.2 }); T('texto de verdade: chama', r.chamou && !r.c, r);
r = await menu(CPF, { re: 0.2 }); T('CPF: consulta', !r.c && r.f1 === 1, r);
r = await menu('1', { re: 0.2, env: { B992: '0' } }); T('B992 = 0: como antes', r.chamou && !r.c, r);
// (b) promessa do valor: 10 mensagens por página
const PG = { p1: [], p2: [], erro: 0 }; const f0 = globalThis.fetch; globalThis.fetch = async (u, o) => /\/messages(\?|$)/.test(String(u)) && !(o && o.method === 'POST') && PG.on ? (/cursor=/.test(String(u)) ? (PG.erro ? new Response('{}', { status: 500 }) : new Response(JSON.stringify({ messages: PG.p2 }), { status: 200 })) : new Response(JSON.stringify({ messages: PG.p1, nextCursor: 'zz' }), { status: 200 })) : f0(u, o);
async function prom(p2, x = {}) { limpa(); const F = '55119000098' + String(10 + (++N)), w = mundo(x.env), ag = Date.now(); w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('fcre_p' + F, JSON.stringify({ t: ag - 9 * MIN, conv: CONV, nome: 'Teste' }), ag + 3600000);
  PG.on = 1; PG.erro = x.erro; PG.p1 = Array.from({ length: 10 }, (_, i) => m('comentario', 'NUVEM (' + i + '/11) extrato', iso(ag, 4))); PG.p2 = p2.map(y => m(y[0], y[1], iso(ag, y[2]))); await W.fcReConfere(w.env); PG.on = 0; return { chamou: w.reg('f2').some(l => /PROMESSA DO VALOR sem resposta/.test(JSON.stringify(l))), c: w.cnt('b992_pag') }; }
const OF = ['bot', 'Dá para garantir agora uma pré-proposta: R$ 1.867,08\u2063', 7];
r = await prom([OF]); T('caso real: oferta na 2ª página → não chama', !r.chamou && r.c === 1, r);
r = await prom([['bot', 'Digite o seu e-mail', 7], ['usuario', 'oi', 6]]); T('só bot e cliente na 2ª página: chama', r.chamou && !r.c, r);
r = await prom([['bot', 'Resposta antiga\u2063', 60]]); T('resposta de antes da promessa: chama', r.chamou, r);
r = await prom([OF], { erro: 1 }); T('2ª página com erro: chama, como era', r.chamou, r);
r = await prom([OF], { env: { B992: '0' } }); T('B992 = 0: como era', r.chamou, r);
console.log('teste_b992: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
