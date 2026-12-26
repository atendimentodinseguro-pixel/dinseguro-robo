// Teste SEM ENVIO da B988 (engenheiro da nuvem 26/12, falha 4423). uso: node --no-warnings nuvem/teste_b988.mjs  (W8SRC=outra cópia). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { zelUm, bot5Varre, bot5Marca, le933, nao933, f2PosResposta, aumToque978 };\n';
const n1 = src.length; src = src.replace('const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= 21) return 0;', 'const ag = Date.now(), hh = 15; if (hh < 8 || hh >= 21) return 0;'); src = src.replace('async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = horaBR();', 'async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = 15;'); if (src.length === n1) throw new Error('não achei o começo da zelUm');   // o teste roda a qualquer hora: para o zelador são sempre 15h
const tmp = '/tmp/worker_b988_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000; const G = { env: [], msgs: [], conv: null, ped: [] };
G.ag = [];
const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, o) => { const u = String(url); if (/api\.anthropic\.com/.test(u)) { G.ag.push(String((o && o.body) || '')); return J({ ok: true }); } if (/whatsapp\/message/.test(u)) G.env.push(String((o && o.body) || '')); G.ped.push(((o && o.method) || 'GET') + ' ' + u.replace(/^https:\/\/[^/]+/, '').slice(0, 90));
  if (/\/messages/.test(u) && !(o && o.method === 'POST')) return J({ messages: (G.por && G.por[(u.match(/conversations\/([0-9a-f]{24})/) || [])[1]]) || G.msgs });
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
const dd = (h, dias) => { const d = new Date(Date.now() + dias * 864e5); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + ' às ' + h + 'h'; };
async function zel(nt, envx) { G.ped = []; G.env = []; G.ag = []; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: ['6a43c01103ff79b4de767ef9'], createdAt: new Date(Date.now() - 6 * H * MIN).toISOString(), pushName: 'Teste' }; G.msgs = [m('bot', 'Novo Crédito Disponível: R$ 4.000,00 em 108x de R$ 90,00. Quer seguir?', 5 * H), m('usuario', 'Ok', 4 * H), m('atendente', 'Combinado! Segunda eu te chamo.', 3 * H + 30), ...(nt ? [nota(nt, 3 * H)] : [])]; const w = mundo(envx); await W.zelUm(w.env, { fone: F, sid: 'sid1', v: '{}' }); return { toque: G.env.some(x => /d[úu]vida sobre a simula|ainda tem interesse/.test(x)), c: w.cnt('b988_toque'), z: w.reg('zel') }; }
const NR = q => '🧑‍💻 AGENTE NUVEM 10:16 — nota\nRETORNO COMBINADO: ' + q + ' — dar a resposta do Daycoval. NÃO fechar.';
let r = await zel(''); T('sem retorno: o toque sai', r.toque && r.c === 0, r);
r = await zel(NR(dd(14, 2))); T('retorno em 2 dias: não sai', !r.toque && r.c === 1 && /toque da simulação NÃO sai: retorno combinado/.test(r.z), r);
r = await zel('🧑‍💻 AGENTE NUVEM 10:16 — nota comum. NÃO fechar.'); T('nota comum: sai', r.toque, r);
r = await zel(NR(dd(14, 2)), { B988: '0' }); T('B988 = 0: sai', r.toque, r); r = await zel(NR(dd(14, 2)), { B987: '0' }); T('B987 = 0: sai', r.toque, r);
const A = '980000844'; async function doc(tx, envx) { const w = mundo(envx); await W.le933(w.env, [nota(tx, 5)]); return await W.nao933(w.env, A); }
for (const x of ['se o robô não anexar hoje, abrir a ' + A + ' no C6', 'Se não anexar hoje, colocar a foto na ' + A, 'caso a nuvem não anexe, abrir a ' + A]) T('condição não proíbe: ' + x, !(await doc(x)));
for (const x of ['⛔ Não anexar na ' + A, '⛔ NUVEM: NÃO anexar documento na ' + A + ' (repetida)', 'a proposta se repetiu e não anexar na ' + A]) T('proibição vale: ' + x, await doc(x));
T('B988 = 0: como era', await doc('se o robô não anexar hoje, abrir a ' + A, { B988: '0' }));
console.log('teste_b988: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
