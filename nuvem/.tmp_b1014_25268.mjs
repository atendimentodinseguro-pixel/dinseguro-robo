// Teste SEM ENVIO da B979 (engenheiro da nuvem 26/12, falhas 4364, 4379, 4381 e 4385). uso: node --no-warnings nuvem/teste_b979.mjs  (W8SRC=outra cópia). Dados inventados.
// Zelador: a nota "não mandar oferta/toque" segura o toque; quem só recebeu o pedido do CPF não leva o toque; radar lê "não mandar mais toque, cobrança". O follow-up da manhã está em teste_b979m.mjs.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { mfrustAcha700, portOfertaLe, zelUm, f2Trinta, f2Poe, f2Pega, nota979, notaT979, soCpf979, notaRadar978 };\n';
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

const eq = (tx, k, esp) => T('escolha "' + tx + '" de ' + k, JSON.stringify(W.portOfertaLe(tx, k)) === JSON.stringify(esp), W.portOfertaLe(tx, k));
eq('1e2', 3, [1, 2]); eq('1E2', 3, [1, 2]); eq('1e 3', 3, [1, 3]); eq('1e2e3', 3, [1, 2, 3]); eq('quero 1e2', 3, [1, 2]); eq('1 e 2', 3, [1, 2]); eq('1,2', 3, [1, 2]); eq('2', 3, [2]); eq('1e4', 3, [1, 2, 3]);
eq('1e2?', 3, null); eq('e2x', 3, null); eq('sim1e', 3, null);
const R = '☁️ NUVEM 17:31 — TROCA C6 REPROVADA (B799): o C6 reprovou a troca do(s) contrato(s) 111. A nuvem está REFAZENDO agora fora do C6; o link novo sai sozinho para o cliente.', EX = 'Fulano, pra eu conseguir encaixar todas as suas trocas no banco, preciso do seu *extrato de empréstimos* do INSS. Consegue me mandar?';
let w = await roda({ msgs: M }); T('sem reprovação: o toque sai', w.enviou, w.reg('zel'));
w = await roda({ msgs: [...M, nota(R, 188), m('bot', EX, 180)] }); T('caso real: não sai, agente chamado', !w.enviou && w.cnt('b1014_toque') === 1 && !w.S().prox && w.S().r1014 > 0, w.reg('zel'));
{ const S0 = { r1014: w.S().r1014 }, msgs = G.msgs; const w2 = await roda({ msgs, S0 }); T('2ª volta: segue sem sair e não chama de novo', !w2.enviou && w2.cnt('b1014_toque') === 0, w2.reg('zel')); }
w = await roda({ msgs: [...M, nota(R, 188), m('bot', EX, 180)], env: { B1014: '0' } }); T('B1014 = 0: como era', w.enviou, w.reg('zel'));
w = await roda({ msgs: [...M, nota(R, 188), m('bot', 'Consegui R$ 2.000,00 na sua conta. Quer seguir?', 180)] }); T('oferta nova depois da reprovação: sai', w.enviou, w.reg('zel'));
w = await roda({ msgs: [...M, nota('🧑‍💻 AGENTE NUVEM 17:40 — vi a nota TROCA C6 REPROVADA (B799)', 188)] }); T('citada em nota do agente: não conta', w.enviou, w.reg('zel'));
const EXT = { ok: true, bloq: 1, disp: 543.97, nb: '123' }, hoje = new Date(Date.now() - 4 * 3600000).toISOString().slice(0, 19).replace('T', ' '), pp = (id, stage, v, nb = '123') => ({ id, stage, proposal: { installment_amount: v, product: { name: 'Margem Livre (Novo)' } }, benefit: { registration_number: nb }, dates: { created_at: hoje } }), acha = (P, on = true) => (W.mfrustAcha700(P, EXT, Date.now(), false, on) || []).map(q => q.id).join();
T('caso real: Quali em andamento cabe, FACTA sem assinatura não conta', acha([pp(1, 'awaiting_formalization', 643.96), pp(2, 'in_progress', 71.85)]) === ''); T('B1014 = 0: como era', acha([pp(1, 'awaiting_formalization', 643.96), pp(2, 'in_progress', 71.85)], false) === '1');
T('só a que não cabe: avisa', acha([pp(1, 'awaiting_formalization', 643.96)]) === '1'); T('em andamento que não cabe: avisa', acha([pp(1, 'in_progress', 643.96), pp(2, 'in_progress', 71.85)]) === '1'); T('a que cabe é de outro benefício: avisa', acha([pp(1, 'awaiting_formalization', 643.96), pp(2, 'in_progress', 71.85, '999')]) === '1'); T('a que cabe também não assinou: como era', acha([pp(1, 'awaiting_formalization', 643.96), pp(2, 'awaiting_formalization', 71.85)]) === '1');
console.log('teste_b1014: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
