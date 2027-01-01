// Teste SEM ENVIO da B979 (engenheiro da nuvem 26/12, falhas 4364, 4379, 4381 e 4385). uso: node --no-warnings nuvem/teste_b979.mjs  (W8SRC=outra cópia). Dados inventados.
// Zelador: a nota "não mandar oferta/toque" segura o toque; quem só recebeu o pedido do CPF não leva o toque; radar lê "não mandar mais toque, cobrança". O follow-up da manhã está em teste_b979m.mjs.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { zelUm, f2Trinta, f2Poe, f2Pega, nota979, notaT979, soCpf979, notaRadar978, semAcomp980 };\n';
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

const ID = "Consultei aqui com carinho: os bancos com que trabalhamos fazem o empréstimo consignado *até os 76 anos de idade* e, por isso, hoje não consigo.", MOT = "recusou o aumento, só quer portabilidade, e hoje nenhum banco faz", OF = "Novo Crédito Disponível: R$ 4.000,00 em 108x de R$ 90,00. Quer seguir?";

const z = async (x, o = {}) => { const w = await roda(Object.assign({}, o, { msgs: x.slice().sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)) })); return { e: w.enviou, n: w.cnt('b917_toque'), i: w.cnt('b1045_idade'), S: w.S(), r: w.reg('zel') }; };
const base = [SIMU, m('usuario', 'Não quero não', 200), m('atendente', 'Tá certo, Maria, não faço', 190)], E = { enc: { min: 188, mot: MOT } }, OK = m('usuario', 'Ok', 185), dep = m('atendente', 'Obrigada pelo carinho', 180);
let r = await z([...base, OK, dep], E); T('caso real: recusou, encerrou, Ok → não sai', !r.e && r.n === 1 && !r.S.prox && !r.S.s1, r);
r = await z(base, E); T('sem o Ok: já não saía', !r.e && r.n === 1, r);
r = await z([...base, OK, dep]); T('sem encerramento: sai', r.e, r);
r = await z([...base, m('usuario', 'Quanto fica a parcela?', 185), dep], E); T('fala nova de verdade: sai', r.e && r.n === 0, r);
r = await z([...base, m('usuario', 'Sim', 185), dep], E); T('Sim não é cortesia: sai', r.e && r.n === 0, r);
r = await z([...base, OK, m('atendente', OF, 180)], E); T('oferta nova depois do encerramento: sai', r.e && r.n === 0, r);
r = await z([...base, OK, dep], { enc: { min: 188, mot: 'já recebeu a resposta final' } }); T('encerrado sem recusa: como antes', r.e, r);
r = await z([...base, OK, dep], { ...E, env: { B1045: '0' } }); T('B1045 = 0: como antes', r.e, r);
r = await z([SIMU, m('usuario', '04/06/1939', 200), m('atendente', ID, 190)]); T('caso real: retorno por idade → não sai', !r.e && r.i === 1 && !r.S.s1, r);
r = await z([SIMU, m('usuario', '04/06/1939', 200), m('atendente', ID, 190), m('atendente', OF, 185)]); T('oferta depois do retorno por idade: sai', r.e && r.i === 0, r);
r = await z([SIMU, m('usuario', ID, 200), m('atendente', 'combinado então', 190)]); T('texto escrito pelo cliente não conta', r.e, r);
r = await z([SIMU, m('usuario', '04/06/1939', 200), m('atendente', ID, 190)], { env: { B1045: '0' } }); T('idade, B1045 = 0: como antes', r.e, r);
const PED = 'ENGENHEIRO: o ACOMPANHAMENTO DO DIA ainda traz este cliente como "já assinou, cobrar o que falta". Tirar dele, como foi feito na régua (B1005).', ac = async (tx, env = {}, ult = 300) => { const w = mundo(Object.assign({ B773: '0' }, env)); return W.semAcomp980(w.env, F, [m('usuario', 'Obrigado', ult), nota(tx, 200)], Date.now()); };
T('caso real: pedido em ENGENHEIRO vale', !!(await ac(AGN + 'SEM ENVIO\n' + PED))); T('forma antiga segue valendo', !!(await ac(AGN + 'x\n⛔ NUVEM: tirar do ACOMPANHAMENTO DO DIA')));
T('só citar o acompanhamento não tira', !(await ac(AGN + 'ACOMPANHAMENTO DO DIA, SEM ENVIO: cliente em análise'))); T('pedido sobre outra coisa não tira', !(await ac(AGN + 'x\nENGENHEIRO: tirar este cliente da régua da portabilidade')));
T('cliente falou depois: chama', !(await ac(AGN + 'x\n' + PED, {}, 100))); T('nota sem o AGENTE NUVEM não vale', !(await ac(PED))); T('acompanhamento, B1045 = 0', !(await ac(AGN + 'x\n' + PED, { B1045: '0' })));
console.log('zelador: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
