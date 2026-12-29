// Teste da B1218 (29/12/2026): cliente com o caso em andamento escreve depois de 12 h → a nuvem não recomeça com boas-vindas e oferta; o agente responde.
// uso: node --no-warnings nuvem/teste_b1218.mjs   (WORKER=<arquivo> testa outra cópia). Código REAL, mundo de mentira da B866, dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.WORKER || process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { trata, fcReConfere, f1Roda, bot5Marca, bot5Varre, f2Assina };\nexport const TEM18 = typeof anda1218 === "function";\n';
const n1 = src.length; src = src.replace('async function f1Roda(env, x) { const t0 = Date.now();', 'async function f1Roda(env, x) { if (globalThis.__F1) return globalThis.__F1(env, x); const t0 = Date.now();'); if (src.length === n1) throw new Error('não achei o começo da f1Roda');
src = src.replace(/async function fcFicha\(cpf, post\) \{/, 'async function fcFicha(cpf, post) { if (globalThis.__FC !== undefined) return globalThis.__FC; ');
const tmp = '/tmp/worker_b1218_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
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


const st18 = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => st18(f, Math.min(+ms || 0, 5), ...a);   // sem as esperas de verdade
if (!W.TEM18) { T('a versão não tem a B1218', false); console.log('teste_b1218: 0 certos · 1 errados'); process.exit(1); }
const H = 60, D = 24 * 60, TRAVA = '🧑‍💻 AGENTE NUVEM 10:26 — LIGAÇÃO DAS 10H NÃO SAIU: ela está esperando.\n⛔ NUVEM: não digitar as trocas, nem por falta de resposta, até a Stefany decidir a conta. NÃO fechar.';
let N = 0; async function manda(txt, notas, x = {}) { limpa(); const F = '55119000098' + String(10 + (++N)); const w = mundo(x.env); const ag = Date.now(); let f1 = 0; globalThis.__F1 = async () => { f1++; return true; }; globalThis.__FC = null;
  await w.env.KV.put('est:' + F, JSON.stringify(Object.assign({ conv: CONV, acolheu: ag - 30 * 3600000, ordem: ag - 30 * 3600000 }, x.est ? x.est(ag) : {})));
  w.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(F, 'gente', ag - 20 * 3600000, JSON.stringify({ st: 'gente', fone: F, fEnvio: F, sid: SID, conv: CONV, cpf: CPF, lib: '1.000,00', tSim: ag - 20 * 3600000 }));   // já é cliente da nuvem
  if (x.ret) w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('ret959:' + F.slice(-8), JSON.stringify(Object.assign({ fone: F, conv: CONV, nome: 'Teste', t: ag + 3600000, tn: ag - 3600000, id: 'a', m: 'dizer como ficou a ligação', st: 'espera' }, x.ret(ag, F))), ag + 9e8);
  if (x.h) w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('b1218h:' + new Date(ag).toISOString().slice(0, 13), String(x.h), ag + 9e8);
  G.msgs = [...(notas || []).map(([t, min, au]) => m(au || 'comentario', t, iso(ag, min))), m('usuario', txt, iso(ag, 0))]; await W.trata(w.env, ev(F, txt, x.ev));
  const fila = String(w.KVM.get('fila') || '') + String((w.db.prepare("SELECT v FROM kv WHERE k = 'fila@d1' OR k = 'fila'").get() || {}).v || '');
  return { bv: boasVindas(), env: G.enviadas.length, cont: w.cnt('b1218_segurou'), fila: fila.slice(0, 900), f1, est: JSON.parse(w.KVM.get('est:' + F) || '{}'), reg: w.reg('f2').filter(l => /B1218/.test(l)), F, w: { env: w.env, cnt: w.cnt, toJSON: () => 0 } }; }
const segurou = r => r.bv === 0 && r.env === 0 && r.f1 === 0 && r.cont === 1, comoAntes = r => r.bv === 1 && r.cont === 0;
let r = await manda('Até agora não ligou', [[TRAVA, 14 * H]]); T('o caso de 29/12: nada automático e o agente é chamado com a nota', segurou(r) && /escreveu com o caso em andamento \(nota das \d\d:\d\d: ⛔ NUVEM: não digitar as trocas/.test(r.fila) && /siga de onde parou/.test(r.fila), r);
T('fica escrito no registro', r.reg.length === 1 && /caso em andamento/.test(r.reg[0]), r.reg);
{ const ag = Date.now(); G.enviadas = []; await W.trata(r.w.env, ev(r.F, 'Estou esperando')); T('a segunda mensagem também vai para o agente, sem boas-vindas', boasVindas() === 0 && r.w.cnt('b1218_segurou') === 1, G.enviadas); }
r = await manda('Bom dia, e a minha proposta?', [], { ret: () => ({}) }); T('retorno combinado para daqui a 1 h: segura', segurou(r) && /retorno combinado para/.test(r.fila) && /dizer como ficou a ligação/.test(r.fila), r);
r = await manda('Bom dia', [], { ret: ag => ({ t: ag - 90 * MIN }) }); T('retorno que venceu há 1 h 30: ainda segura', segurou(r), r);
r = await manda('Bom dia', [], { ret: ag => ({ t: ag - 3 * 3600000 }) }); T('retorno vencido há 3 h, sem nota: como antes', comoAntes(r), r);
r = await manda('Bom dia', [], { ret: () => ({ st: 'feito' }) }); T('retorno já feito, sem nota: como antes', comoAntes(r), r);
r = await manda('Bom dia', [], { ret: (ag, F) => ({ fone: F.slice(0, 2) + '21' + F.slice(4) }) }); T('retorno de outro telefone com o mesmo final: não vale', comoAntes(r), r);
r = await manda('Oi', [['🧑‍💻 AGENTE NUVEM 09:00 — X\nRETORNO COMBINADO: 30/12 às 10h — ver a margem', 3 * H]]); T('nota com retorno marcado', segurou(r), r);
r = await manda('Oi', [['STEFANY: PENDENTE — decidir a conta\n🧑‍💻 AGENTE NUVEM 09:00 — X', 3 * H]]); T('nota com pendência da Stefany', segurou(r), r);
r = await manda('Oi', [['🛠️ ENGENHEIRO 10:50 — X\n⛔ NUVEM: não mandar link', 3 * H]]); T('nota do engenheiro com trava', segurou(r), r);
r = await manda('Oi', [[TRAVA, 20 * H], ['🧑‍💻 AGENTE NUVEM 11:00 — SEM ENVIO: vale a nota anterior.', 18 * H]]); T('a trava está na nota de antes: vale', segurou(r), r);
r = await manda('Oi', [[TRAVA, 30 * H], ['🧑‍💻 AGENTE NUVEM 11:00 — A', 20 * H], ['🧑‍💻 AGENTE NUVEM 12:00 — B', 19 * H], ['🧑‍💻 AGENTE NUVEM 13:00 — C', 18 * H]]); T('três notas depois da trava, sem trava: como antes', comoAntes(r), r);
r = await manda('Oi', [[TRAVA, 49 * H]]); T('nota de mais de 48 h: como antes', comoAntes(r), r);
r = await manda('Oi', [['☁️ NUVEM 10:21 — oferta enviada. Não responder por cima.\n⛔ NUVEM: não digitar', 3 * H]]); T('nota da própria nuvem não conta', comoAntes(r), r);
r = await manda('Oi', [['⛔ NUVEM: não digitar AGENTE NUVEM', 3 * H, 'usuario']]); T('texto do cliente não conta como nota', comoAntes(r), r);
r = await manda('Oi', []); T('conversa sem nota: como antes', comoAntes(r), r);
r = await manda('Oi', [['🧑‍💻 AGENTE NUVEM 09:00 — RESPONDIDO: tirei a dúvida da parcela.', 3 * H]]); T('nota sem trava nenhuma: como antes', comoAntes(r), r);
r = await manda('Ok obrigado', [[TRAVA, 3 * H]]); T('ok com o caso em andamento: nada sai', r.env === 0 && r.bv === 0 && r.f1 === 0, r);
r = await manda('111.444.777-35', [[TRAVA, 3 * H]]); T('mandou o CPF: segue o caminho de sempre', r.cont === 0, r);
r = await manda('Oi', [[TRAVA, 3 * H]], { est: ag => ({ acolheu: ag - 3 * 3600000, ordem: 0 }) }); T('boas-vindas de 3 h atrás: não é recomeço, nada muda aqui', r.cont === 0 && r.bv === 0, r);
r = await manda('Oi', [[TRAVA, 3 * H]], { h: 30 }); T('passou de 30 na hora: como antes', comoAntes(r), r);
r = await manda('Oi', [[TRAVA, 3 * H]], { env: { B1218: '0' } }); T('B1218 = 0: como antes', comoAntes(r), r);
console.log('teste_b1218: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
