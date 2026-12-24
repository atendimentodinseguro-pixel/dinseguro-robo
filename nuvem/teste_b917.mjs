// Teste SEM ENVIO da B917 (engenheiro da nuvem 24/12, falha 4122). uso: node --no-warnings nuvem/teste_b917.mjs  (W8SRC=outra cópia). Dados inventados.
// Caso ENCERRADO por recusa: o toque da simulação (zelador) não sai e os 30 min sem resposta não digitam. Roda o código REAL com banco e internet de mentira.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { zelUm, f2Trinta, f2Poe, f2Pega };\n';
const n1 = src.length; src = src.replace('const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= 21) return 0;', 'const ag = Date.now(), hh = 15; if (hh < 8 || hh >= 21) return 0;'); src = src.replace('async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = horaBR();', 'async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = 15;'); if (src.length === n1) throw new Error('não achei o começo da zelUm');   // o teste roda a qualquer hora: para o zelador são sempre 15h
const tmp = '/tmp/worker_b917_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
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
async function roda({ msgs, env, S0, enc } = {}) { G.ped = []; G.msgs = msgs; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: [], createdAt: new Date(Date.now() - 16 * MIN).toISOString(), pushName: 'Teste' };
  const w = mundo(env, S0); if (enc) poe(w, enc); await W.zelUm(w.env, { fone: F, sid: 'sid1', v: JSON.stringify(S0 || {}) });
  return Object.assign(w, { enviou: enviou(), seg: /toque da simulação NÃO sai/.test(w.reg('zel')), tentouFechar: G.ped.some(u => /conversa\/encerrar/.test(u)), linha: /NÃO fechei: pendência nossa anotada/.test(w.reg('zel')) }); }
const SIM = 'Novo Crédito Disponível: R$ 4.000,00 em 108x de R$ 90,00. Quer seguir?';
const REC = 'cliente recusou 3 vezes, depois dos contornos (não quer mais parcelas)';
const M = [m('bot', SIM, 300), m('usuario', 'Não', 200), m('atendente', 'Tudo certo, obrigado!', 190)];
{ let w = await roda({ msgs: M }); T('A01 sem encerramento: o toque sai como sempre', w.enviou && !w.seg, { p: G.ped, z: w.reg('zel') });
  w = await roda({ msgs: M, enc: { min: 189, mot: REC } }); T('A02 encerrado por recusa depois da última do cliente: toque NÃO sai', !w.enviou && w.seg && w.cnt('b917_toque') === 1, { p: G.ped, z: w.reg('zel') });
  const S1 = w.S(); T('A03 estado sem toque marcado', S1 && !S1.s1 && !S1.prox, S1);
  w = await roda({ msgs: M, enc: { min: 189, mot: REC }, env: { B917: '0' } }); T('A04 B917 = 0: sai como era', w.enviou, G.ped);
  w = await roda({ msgs: M, enc: { min: 230, mot: REC } }); T('A05 cliente escreveu DEPOIS do encerramento: toque sai', w.enviou && !w.seg, G.ped);
  w = await roda({ msgs: M, enc: { min: 189, mot: 'já recebeu a resposta final' } }); T('A06 encerrado sem recusa: toque sai', w.enviou && !w.seg, G.ped); }
async function trinta({ enc, env, resp } = {}) { G.ped = []; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: [] }; G.msgs = [m('bot', SIM, 31)].concat(resp ? [m('usuario', resp, 5)] : []);
  const w = mundo(env); if (enc) poe(w, enc);
  const P = { fone: F, st: 'sim', sid: 'sid1', conv: CV, fEnvio: F, cpf: '11144477735', tSim: Date.now() - 31 * MIN, lib: '4.000,00', parc: '90,00', banco: 'FACTA', oferta: { itens: [{ n: 1, k: 'x' }, { n: 2, k: 'x' }] } };
  await W.f2Poe(w.env, P); const st0 = (w.db.prepare('SELECT st FROM f2').get() || {}).st; try { await W.f2Trinta(w.env, P); } catch (e) { w.erro = String(e); }
  return Object.assign(w, { st0, st: (w.db.prepare('SELECT st FROM f2').get() || {}).st, b769: /B769: OFERTA COMPLETA sem resposta/.test(w.reg('f2')) }); }
{ let w = await trinta(); T('B01 sem encerramento: os 30 min seguem digitando (B769)', w.b769, { st: w.st, l: w.reg('f2'), e: w.erro });
  w = await trinta({ enc: { min: 600, mot: REC } }); T('B02 encerrado por recusa hoje: NÃO digita, vai para o agente', !w.b769 && w.st === 'gente' && w.cnt('b917_dig') === 1, { st: w.st, l: w.reg('f2'), e: w.erro });
  w = await trinta({ enc: { min: 600, mot: REC }, env: { B917: '0' } }); T('B03 B917 = 0: digita como era', w.b769, w.reg('f2'));
  w = await trinta({ enc: { min: 25 * 60, mot: REC } }); T('B04 encerramento de mais de 24 h: digita como sempre', w.b769, w.reg('f2'));
  w = await trinta({ enc: { min: 600, mot: 'já recebeu a resposta final' } }); T('B05 encerrado sem recusa: digita como sempre', w.b769, w.reg('f2')); }
console.log('teste_b917: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
