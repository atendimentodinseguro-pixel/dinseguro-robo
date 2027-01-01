// Teste SEM ENVIO da B979 (engenheiro da nuvem 26/12, falhas 4364, 4379, 4381 e 4385). uso: node --no-warnings nuvem/teste_b979.mjs  (W8SRC=outra cópia). Dados inventados.
// Zelador: a nota "não mandar oferta/toque" segura o toque; quem só recebeu o pedido do CPF não leva o toque; radar lê "não mandar mais toque, cobrança". O follow-up da manhã está em teste_b979m.mjs.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { nota936, zelUm, f2Trinta, f2Poe, f2Pega, nota979, notaT979, soCpf979, notaRadar978 };\n';
const n1 = src.length; src = src.replace('const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= 21) return 0;', 'const ag = Date.now(), hh = 15; if (hh < 8 || hh >= 21) return 0;'); src = src.replace('async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = horaBR();', 'async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = 15;'); if (src.length === n1) throw new Error('não achei o começo da zelUm');   // o teste roda a qualquer hora: para o zelador são sempre 15h
const tmp = '/tmp/worker_b979_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000; const G = { msgs: [], conv: null, ped: [] };
const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, o) => { const u = String(url); G.ped.push(((o && o.method) || 'GET') + ' ' + u.replace(/^https:\/\/[^/]+/, '').slice(0, 90));
  if (/\/messages/.test(u) && !(o && o.method === 'POST')) return J({ messages: G.msgs });
  if (/conversations\/chatId\//.test(u)) return G.conv ? J({ conversation: G.conv }) : J({}, 404);
  return J({}); };
const F = '5511900005912', CV = 'c'.repeat(24), I01 = '6a43bfc737dcd38f1bb54e56';   // I01 = etiqueta 01 I (sem margem)
function mundo(envX, S0) { const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h)); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE etq (fone TEXT PRIMARY KEY, v TEXT, t INTEGER)');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'y', ZAP_NUVEM: '1', AG_URL: '', ZEL: '1', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  db.prepare('INSERT INTO zel (fone, sid, t, chk, v) VALUES (?,?,?,?,?)').run(F, 'sid1', Date.now() - 20 * MIN, 0, JSON.stringify(S0 || {}));
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?,?,?,?,?,?)').run(F, F, Date.now() - 15 * MIN, '', Date.now(), '{}');   // janela de 24 h aberta (o cliente escreveu em outra conversa)
  const reg = k => { try { return JSON.parse(KVM.get('log:' + k) || '[]').join('\n'); } catch (e) { return ''; } };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const S = () => { try { return JSON.parse(db.prepare('SELECT v FROM zel WHERE fone = ?').get(F).v); } catch (e) { return null; } };
  return { env, db, KVM, reg, cnt, S }; }
const m = (autor, txt, min) => ({ _id: autor.slice(0, 2) + min, autor, createdAt: new Date(Date.now() - min * MIN).toISOString(), mensagem: { type: 'text', mensagem: txt } });
const nota = (txt, min) => m('comentario', txt, min);
const poe = (w, e) => w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?,?,?)').run('enc:' + F, JSON.stringify({ t: Date.now() - e.min * MIN, mot: e.mot }), Date.now() + 7 * 86400000);
const enviou = () => G.ped.some(u => /^POST /.test(u) && !/comment/.test(u));
async function roda({ msgs, env, S0, enc, kv, aum, f2 } = {}) { G.ped = []; G.msgs = msgs; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: [], stageId: G.st === undefined ? '6b0b477be2fe0358135f1ea3' : G.st, createdAt: new Date(Date.now() - 16 * MIN).toISOString(), pushName: 'Teste' };
  const w = mundo(env, S0); if (enc) poe(w, enc); if (kv) w.KVM.set('ext964_' + F, String(Date.now() - kv * MIN)); if (aum) { w.db.exec('CREATE TABLE IF NOT EXISTS aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)'); w.db.prepare('INSERT INTO aum (fone, st, t, v) VALUES (?,?,?,?)').run(F, 'of', Date.now(), '{"st":"of"}'); } if (f2) await W.f2Poe(w.env, Object.assign({ fone: F, sid: 'sid1', conv: CV, fEnvio: F }, f2)); await W.zelUm(w.env, { fone: F, sid: 'sid1', v: JSON.stringify(S0 || {}) });
  return Object.assign(w, { enviou: enviou(), seg: /pedido do extrato → agente chamado/.test(w.reg('zel')), tentouFechar: G.ped.some(u => /conversa\/encerrar/.test(u)), linha: /NÃO fechei: pendência nossa anotada/.test(w.reg('zel')) }); }
const AGN = '🧑‍💻 AGENTE NUVEM 08:28 — ', SIMU = m('bot', 'Novo Crédito Disponível: R$ 4.000,00 em 108x de R$ 90,00. Quer seguir?', 300), M = [SIMU, m('usuario', 'e aí', 200), m('atendente', 'hoje não dá pra liberar valor', 190)];
const N1 = AGN + 'PROMESSA ENCERRADA.\n⛔ NUVEM: "sim" agora é sobre outra coisa, NÃO é aceite; não simular, não digitar e não mandar oferta. Resolveu → encerrar.';

const LK = '6b0b477be2fe0358135f1ea4', SI = '6b0b477be2fe0358135f1ea3';
const AU = 'Pronto! Sua pré-proposta do aumento ficou em R$ 1.867,08. É só abrir o link: https://facta.ly/aaa', EM = 'Sua proposta está pronta: https://facta.ly/bbb', AS = '☁️ NUVEM 18:03 — AUMENTO DE SALÁRIO — ASSINOU a pré-proposta do aumento FACTA nº 1 (R$ 1.867,08). Etiqueta 05 D.';
const U = m('usuario', 'sim', 310), z = async (msgs, st, env) => { G.st = st; const w = await roda({ msgs: msgs.slice().sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)), env }); const card = G.ped.filter(u => /card|crm/i.test(u) && !/^GET/.test(u)).length; return { w, enviou: w.enviou, n: w.cnt('b1030_aum'), lk: /link de proposta na conversa e card/.test(w.reg('zel')), reg: w.reg('zel') }; };
let r = await z([U, m('bot', AU, 300), nota(AS, 280)], SI); T('caso real: o card não volta para Link enviado', !r.lk, r.reg);
r = await z([U, m('bot', AU, 300), nota(AS, 280)], LK); T('card já em Link enviado: conta como andamento, sem toque', r.n === 1 && !r.enviou, r.reg);
r = await z([U, m('bot', AU, 300)], SI); T('aumento sem assinatura: card sobe como antes', r.lk && r.n === 0, r.reg);
r = await z([U, m('bot', EM, 305), m('bot', AU, 300), nota(AS, 280)], SI); T('tem link de outra proposta: como antes', r.lk, r.reg);
r = await z([U, m('bot', AU, 300), nota(AS, 280), m('bot', AU, 200)], SI); T('link do aumento mais novo que a assinatura: como antes', r.lk, r.reg);
r = await z([U, m('bot', AU, 300), nota(AS, 280)], SI, { B1030: '0' }); T('B1030 = 0: como antes', r.lk, r.reg);
/* (a) RESOLVIDO */
async function res(tx, x) { const w = mundo(x); w.db.exec('CREATE TABLE pst (k TEXT PRIMARY KEY, tipo TEXT, org TEXT, ja INTEGER, nome TEXT, fone TEXT, cpf TEXT, banco TEXT, num TEXT, nid TEXT, fase TEXT, tx TEXT, det TEXT, t0 INTEGER, t1 INTEGER, vez INTEGER, sai INTEGER, fim INTEGER, mot TEXT)'); const p = (k, org, fone, min) => w.db.prepare("INSERT INTO pst (k, tipo, org, fone, tx, t0, t1, fim, mot) VALUES (?, 'banco', ?, ?, 'x', 1, ?, 0, '')").run(k, org, fone, Date.now() - min * MIN);
  p('erro', 'erro', F, 60); p('recusa', 'recusa', F, 60); p('novo', 'erro', F, 1); p('doc', 'doc', F, 60); p('outro', 'erro', '5511900001111', 60); const g = w.env.DB.prepare; w.env.DB.prepare = sql => { const q = g(sql), b = q.bind; q.bind = (...a) => b(...(/\?\d/.test(sql) ? a.slice(0, Math.max(...[...sql.matchAll(/\?(\d+)/g)].map(y => +y[1]))) : a)); return q; }; w.env.LISTA = '1'; await W.nota936(w.env, F, CV, [nota(tx, 5)], Date.now()); return { f: w.db.prepare('SELECT k FROM pst WHERE fim > 0 ORDER BY k').all().map(y => y.k).join(), n: w.cnt('b1030_resolv') }; }
const RS = AGN + 'SEM ENVIO\nSTEFANY: RESOLVIDO — cliente avisada\n⛔ NUVEM: não digitar a troca'; let q = await res(RS); T('RESOLVIDO fecha erro e recusa de antes da nota, só deste cliente', q.f === 'erro,recusa' && q.n === 2, q);
q = await res(AGN + 'STEFANY: PENDENTE — decidir a conta'); T('PENDENTE não fecha erro nem recusa', !/erro|recusa/.test(q.f), q); q = await res(AGN + 'nada para ela'); T('nota sem STEFANY: não fecha', q.f === '', q); q = await res(RS, { B1030: '0' }); T('B1030 = 0: como antes', q.f === '', q);
console.log('teste_b1030: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
