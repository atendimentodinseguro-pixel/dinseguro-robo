// Teste SEM ENVIO da B980 (engenheiro da nuvem 26/12, falhas 4327, 4368, 4369 e 4370). uso: node --no-warnings nuvem/teste_b980.mjs  (W8SRC=outra cópia). Dados inventados.
// Quem já fechou não recebe o pedido do CPF; 00 K e caso encerrado pelo agente não entram no acompanhamento do dia.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { zelUm, bot5Varre, bot5Marca };\n';
const n1 = src.length; src = src.replace('const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= 21) return 0;', 'const ag = Date.now(), hh = 15; if (hh < 8 || hh >= 21) return 0;'); src = src.replace('async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = horaBR();', 'async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = 15;'); if (src.length === n1) throw new Error('não achei o começo da zelUm');   // o teste roda a qualquer hora: para o zelador são sempre 15h
const tmp = '/tmp/worker_b980_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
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
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'y', ZAP_NUVEM: '1', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste980/fire', AG_TOKEN: 't'.repeat(24), ZEL: '1', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  db.prepare('INSERT INTO zel (fone, sid, t, chk, v) VALUES (?,?,?,?,?)').run(F, 'sid1', Date.now() - 20 * MIN, 0, JSON.stringify(S0 || {}));
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?,?,?,?,?,?)').run(F, F, Date.now() - 15 * MIN, '', Date.now(), '{}');   // janela de 24 h aberta (o cliente escreveu em outra conversa)
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]').join('\n'); } catch (e) { return ''; } };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const S = () => { try { return JSON.parse(db.prepare('SELECT v FROM zel WHERE fone = ?').get(F).v); } catch (e) { return null; } };
  return { env, db, KVM, reg, cnt, S }; }
const m = (autor, txt, min) => ({ _id: autor.slice(0, 2) + min, autor, createdAt: new Date(Date.now() - min * MIN).toISOString(), mensagem: { type: 'text', mensagem: txt } });
const nota = (txt, min) => m('comentario', txt, min);
const D01 = '6b08ec6a6cadf2616f61e8eb', D08 = '6b229052a75ba3090c070eed', K00 = '6b2abb8192d0e3594e56d506', H = 60;
// (1) varredura do bot
async function varre(et, txt, env) { G.ped = []; G.env = []; G.ag = []; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: et, status: 'bot', createdAt: new Date().toISOString() }; G.msgs = [m('usuario', txt, 5), m('bot', 'Olá! Bem-vindo de volta 😊', 4)];
  const w = mundo(env); await W.bot5Marca(w.env, F, { conversationId: CV, sessionId: 'sid1', chatId: F }); w.db.prepare('UPDATE bot5 SET t = ?').run(Date.now() - 4 * MIN); await W.bot5Varre(w.env); return { cpf: G.env.filter(b => /CPF/.test(b)).length, ag: G.ag.length, w }; }
let r = await varre([D01], 'Boom dia'); T('01 D: não pede CPF, chama o agente', r.cpf === 0 && r.ag === 1 && r.w.cnt('b980_cpf') === 1, r);
await W.bot5Varre(r.w.env); T('uma vez só por mensagem', G.ag.length === 1);
r = await varre([D08], 'oi'); T('08 D: igual', r.cpf === 0 && r.ag === 1, r);
r = await varre([D01], 'Boom dia', { B980: '0' }); T('B980 = 0: pede como antes', r.cpf === 1 && r.ag === 0, r);
r = await varre([], 'Bom dia'); T('cliente novo: pede', r.cpf === 1 && r.ag === 0, r);
r = await varre([I01], 'Obrigada! 🙏🏽'); T('01 I só agradeceu: nada sai', r.cpf === 0 && r.ag === 0 && r.w.cnt('b980_tchau') === 1, r);
r = await varre([I01], 'Ok, muito obrigado, Deus te abençoe'); T('01 I despedida longa: nada sai', r.cpf === 0 && r.ag === 0, r);
r = await varre([I01], 'Obrigada, e agora tem margem?'); T('01 I com pergunta: pede', r.cpf === 1, r);
r = await varre([I01], '👍'); T('só emoji não é despedida escrita: como antes', r.cpf === 1, r);
r = await varre([], 'Obrigada'); T('sem a 01 I: como antes', r.cpf === 1, r);
// (2) acompanhamento do dia
async function acomp(et, notas, env, depois) { G.ped = []; G.env = []; G.ag = []; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: [D01, ...et], stageId: '6b0b477be2fe0358135f1ea5', createdAt: new Date(Date.now() - 3 * 24 * H * MIN).toISOString(), pushName: 'Teste' };
  G.msgs = [m('usuario', 'ok', 50 * H), m('atendente', 'Está em andamento', 49 * H), ...notas, ...(depois || [])]; const w = mundo(env); await W.zelUm(w.env, { fone: F, sid: 'sid1', v: '{}' }); return { ag: G.ag.filter(x => /ACOMPANHAMENTO DO DIA/.test(x)).length, c: w.cnt('b980_acomp'), z: w.reg('zel') }; }
const N = (t, min = 30 * H) => nota('🧑‍💻 AGENTE NUVEM 09:47 — nota\n' + t, min);
r = await acomp([], []); T('andamento comum: agente chamado', r.ag === 1, r);
r = await acomp([K00], []); T('00 K: agente não chamado', r.ag === 0 && r.c === 1, r);
r = await acomp([], [N('PEDIDO À NUVEM: ENCERRAR propostas canceladas')]); T('nota ENCERRAR: não chamado', r.ag === 0 && r.c === 1, r);
r = await acomp([], [N('⛔ NUVEM/ROBÔ: não cobrar desbloqueio nem anuência e tirar do ACOMPANHAMENTO DO DIA.')]); T('nota tirar do acompanhamento: não chamado', r.ag === 0 && r.c === 1, r);
r = await acomp([], [N('Próximo: o banco andar → avisar. NÃO fechar.')]); T('nota comum: chamado', r.ag === 1, r);
r = await acomp([], [N('PEDIDO À NUVEM: ENCERRAR x', 6 * 24 * H)]); T('nota de 6 dias: chamado', r.ag === 1, r);
r = await acomp([], [N('PEDIDO À NUVEM: ENCERRAR x', 40 * H)], {}, [m('usuario', 'e o meu caso?', 35 * H), m('atendente', 'estou vendo', 34 * H)]); T('cliente escreveu depois da nota: chamado', r.ag === 1, r);
r = await acomp([K00], [], { B980: '0' }); T('B980 = 0: como antes', r.ag === 1, r);
console.log('teste_b980: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
