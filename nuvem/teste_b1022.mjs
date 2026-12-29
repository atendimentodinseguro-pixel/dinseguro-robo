// Teste SEM ENVIO da B1022 (engenheiro da nuvem 27/12, falha 4554). uso: node --no-warnings nuvem/teste_b1022.mjs  (W8SRC=outra cópia). Dados inventados.
// Cliente com retorno combinado e CPF já consultado: a nuvem não pede o CPF nem promete valor; chama o agente.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { trata, bot5Varre, bot5Marca };\n';
const n1 = src.length; src = src.replace('async function f1Roda(env, x) { const t0 = Date.now();', 'async function f1Roda(env, x) { if (globalThis.__F1) return globalThis.__F1(env, x); const t0 = Date.now();'); if (src.length === n1) throw new Error('não achei o começo da f1Roda');
const tmp = '/tmp/worker_b1022_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000; const G = { env: [], msgs: [], conv: null, ped: [] };
G.ag = [];
const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, o) => { const u = String(url); if (/api\.anthropic\.com/.test(u)) { G.ag.push(String((o && o.body) || '')); return J({ ok: true }); } if (/whatsapp\/message/.test(u)) G.env.push(String((o && o.body) || '')); G.ped.push(((o && o.method) || 'GET') + ' ' + u.replace(/^https:\/\/[^/]+/, '').slice(0, 90));
  if (/\/messages/.test(u) && !(o && o.method === 'POST')) return J({ messages: G.msgs });
  if (/conversations\/chatId\//.test(u)) return G.conv ? J({ conversation: G.conv }) : J({}, 404);
  return J({}); };
const F = '5511900005912', CV = 'c'.repeat(24), I01 = '6a43bfc737dcd38f1bb54e56';   // I01 = etiqueta 01 I (sem margem)
function mundo(envX, S0) { const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h)); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE bot5 (fone TEXT PRIMARY KEY, chat TEXT, conv TEXT, sid TEXT, t INTEGER, feito INTEGER); CREATE TABLE etq (fone TEXT PRIMARY KEY, v TEXT, t INTEGER)');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', B1239: '0', /* a B1239 chama o agente em vez de pedir o CPF guardado: tem teste próprio */ NC_TOKEN: 'y', ZAP_NUVEM: '1', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste980/fire', AG_TOKEN: 't'.repeat(24), ZEL: '1', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  db.prepare('INSERT INTO zel (fone, sid, t, chk, v) VALUES (?,?,?,?,?)').run(F, 'sid1', Date.now() - 20 * MIN, 0, JSON.stringify(S0 || {}));
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?,?,?,?,?,?)').run(F, F, Date.now() - 15 * MIN, '', Date.now(), '{}');   // janela de 24 h aberta (o cliente escreveu em outra conversa)
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]').join('\n'); } catch (e) { return ''; } };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const S = () => { try { return JSON.parse(db.prepare('SELECT v FROM zel WHERE fone = ?').get(F).v); } catch (e) { return null; } };
  return { env, db, KVM, reg, cnt, S }; }
const m = (autor, txt, min) => ({ _id: autor.slice(0, 2) + min, autor, createdAt: new Date(Date.now() - min * MIN).toISOString(), mensagem: { type: 'text', mensagem: txt } });
const nota = (txt, min) => m('comentario', txt, min);
const D01 = '6b08ec6a6cadf2616f61e8eb', D08 = '6b229052a75ba3090c070eed', K00 = '6b2abb8192d0e3594e56d506', H = 60;

const CPF = '11144477735', CPF2 = '52998224725';   // inventados, só com o dígito verificador certo
const DIA = 24 * 60 * MIN;
function prep(o) { G.ped = []; G.env = []; G.ag = []; G.f1 = []; globalThis.__F1 = async (e, q) => { G.f1.push(q.cpf); return true; }; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: [], status: 'bot', createdAt: new Date().toISOString() };
  const w = mundo(o.env); if (o.cpf !== '') w.KVM.set('cpf_f_' + F.slice(-11), o.cpf || CPF);
  if (o.ret !== null) w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?,?,?)').run('ret959:' + F.slice(-8), JSON.stringify(Object.assign({ fone: F, t: Date.now() + 18 * DIA, tn: Date.now() - DIA, m: 'nova análise no C6', st: 'espera' }, o.ret || {})), Date.now() + 30 * DIA); return w; }
async function varre(o = {}, w = prep(o)) { G.msgs = o.msgs || [m('usuario', 'Empréstimo consignado', 5), m('bot', 'Olá! Bem-vindo de volta 😊', 4)]; await W.bot5Marca(w.env, F, { conversationId: CV, sessionId: 'sid1', chatId: F }); w.db.prepare('UPDATE bot5 SET t = ?').run(Date.now() - 4 * MIN); await W.bot5Varre(w.env); return { cpf: G.env.filter(b => /CPF/.test(b)).length, ag: G.ag.length, f1: G.f1.length, c: w.cnt('b1022_cpf'), w }; }
async function manda(o = {}, x = {}) { const w = prep(o); w.KVM.set('nv1:' + CV, '1');   // o primeiro atendimento já foi feito (B627)
  G.msgs = [m('usuario', o.txt || CPF, 0)]; await W.trata(w.env, Object.assign({ type: 'message_received', author: { type: 'usuario' }, chatId: F, sessionId: 'sid1', conversationId: CV, contactName: 'Teste', message: { mensagem: o.txt || CPF } }, x)); return { prom: G.env.filter(b => /Em instantes te mando/.test(b)).length, f1: G.f1.length, ag: G.ag.length, c: w.cnt('b1022_valor'), w }; }
// (1) varredura do bot
let r = await varre(); T('A01 retorno combinado: não pede o CPF, chama o agente', r.cpf === 0 && r.ag === 1 && r.c === 1 && /B1022/.test(G.ag[0]), r);
T('A02 o CPF não vai no chamado', !G.ag.join().includes(CPF)); const w1 = r.w; r = await varre({}, w1); T('A03 de novo em seguida: não pede nem repete o chamado', r.cpf === 0 && r.ag === 1, r);
for (const [n, o] of [['A04 sem retorno', { ret: null }], ['A05 retorno já feito', { ret: { st: 'feito' } }], ['A06 retorno vencido', { ret: { t: Date.now() - MIN } }], ['A07 CPF nunca visto', { cpf: '' }], ['A08 B1022 = 0', { env: { B1022: '0' } }]]) { r = await varre(o); T(n + ': pede como antes', r.cpf === 1 && r.ag === 0, r); }
// (2) cliente manda o CPF
r = await manda(); T('B01 mesmo CPF: sem promessa, sem consulta, agente chamado', r.prom === 0 && r.f1 === 0 && r.ag === 1 && r.c === 1, r);
const w2 = r.w; r = await varre({ msgs: [m('usuario', CPF, 5)] }, w2); T('B02 a varredura seguinte não consulta por baixo', r.f1 === 0 && r.ag === 1 && r.cpf === 0, r);
for (const [n, o] of [['B03 sem retorno', { ret: null }], ['B04 outro CPF', { txt: CPF2 }], ['B05 CPF nunca visto', { cpf: '' }], ['B06 retorno vencido', { ret: { t: Date.now() - MIN } }], ['B07 B1022 = 0', { env: { B1022: '0' } }]]) { r = await manda(o); T(n + ': consulta como antes', r.prom === 1 && r.f1 === 1 && r.c === 0, r); }
r = await manda({}, { agenteCpf: 1 }); T('B08 CONSULTAR CPF do agente passa', r.f1 === 1 && r.c === 0, r);
console.log('teste_b1022: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
