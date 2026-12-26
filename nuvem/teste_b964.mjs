// Teste SEM ENVIO da B964 (engenheiro da nuvem 26/12, falha 4268). uso: node --no-warnings nuvem/teste_b964.mjs  (W8SRC=outra cópia). Dados inventados.
// Quem só recebeu o pedido do extrato não leva o toque da simulação; o agente é chamado. Roda o código REAL com banco e internet de mentira.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
let src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { zelUm, f2Trinta, f2Poe, f2Pega };\n';
const n1 = src.length; src = src.replace('const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= 21) return 0;', 'const ag = Date.now(), hh = 15; if (hh < 8 || hh >= 21) return 0;'); src = src.replace('async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = horaBR();', 'async function f2Trinta(env, P) { const dt = Date.now() - (+P.tSim || 0); const h = 15;'); if (src.length === n1) throw new Error('não achei o começo da zelUm');   // o teste roda a qualquer hora: para o zelador são sempre 15h
const tmp = '/tmp/worker_b964_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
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
async function roda({ msgs, env, S0, enc, kv, aum, f2 } = {}) { G.ped = []; G.msgs = msgs; G.conv = { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: [], stageId: '6b0b477be2fe0358135f1ea3', createdAt: new Date(Date.now() - 16 * MIN).toISOString(), pushName: 'Teste' };
  const w = mundo(env, S0); if (enc) poe(w, enc); if (kv) w.KVM.set('ext964_' + F, String(Date.now() - kv * MIN)); if (aum) { w.db.exec('CREATE TABLE IF NOT EXISTS aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)'); w.db.prepare('INSERT INTO aum (fone, st, t, v) VALUES (?,?,?,?)').run(F, 'of', Date.now(), '{"st":"of"}'); } if (f2) await W.f2Poe(w.env, Object.assign({ fone: F, sid: 'sid1', conv: CV, fEnvio: F }, f2)); await W.zelUm(w.env, { fone: F, sid: 'sid1', v: JSON.stringify(S0 || {}) });
  return Object.assign(w, { enviou: enviou(), seg: /pedido do extrato → agente chamado/.test(w.reg('zel')), tentouFechar: G.ped.some(u => /conversa\/encerrar/.test(u)), linha: /NÃO fechei: pendência nossa anotada/.test(w.reg('zel')) }); }
const M = [m('usuario', '1', 200), m('atendente', 'Agora é assim: na lupa escreve extrato de empréstimo', 190)];
const PED = m('bot', 'Conferi aqui: hoje a sua margem para empréstimo novo está toda usada 🙏\n\nMas com o *aumento do salário do INSS* pode abrir um espaço novo no seu benefício. Para eu calcular o valor certinho, preciso do seu *extrato de empréstimo*', 250);
const SIM = min => m('bot', 'Novo Crédito Disponível: R$ 4.000,00 em 108x de R$ 90,00. Quer seguir?', min);
const bom = w => !w.enviou && w.seg && w.cnt('b964_ext') === 1, era = w => w.enviou && !w.seg;
let w = await roda({ msgs: M }); T('sem pedido de extrato: toque como sempre', era(w), { p: G.ped, z: w.reg('zel') });
w = await roda({ msgs: M, kv: 260 }); T('só o extrato pedido (marca): toque NÃO sai, agente chamado', bom(w), { p: G.ped, z: w.reg('zel') }); T('toque contado (não chama a cada volta)', +w.S().s1 > 0 && !w.S().prox, w.S());
w = await roda({ msgs: [PED, ...M] }); T('pedido visto só na conversa', bom(w), w.reg('zel'));
w = await roda({ msgs: M, f2: { st: 'fim', cpf: '11144477735', b827: Date.now() - 260 * MIN } }); T('pedido visto só na memória', bom(w), w.reg('zel'));
w = await roda({ msgs: [PED, SIM(210), ...M] }); T('simulação DEPOIS do pedido: toque como sempre', era(w), w.reg('zel'));
w = await roda({ msgs: [SIM(300), PED, ...M] }); T('simulação ANTES do pedido não conta', bom(w), w.reg('zel'));
w = await roda({ msgs: M, kv: 260, f2: { st: 'fim', cpf: '11144477735', tSim: Date.now() - 210 * MIN } }); T('simulação depois, na memória: como sempre', era(w), w.reg('zel'));
w = await roda({ msgs: M, kv: 260, aum: 1 }); T('oferta do aumento já existe: como sempre', era(w), w.reg('zel'));
w = await roda({ msgs: M, kv: 5 * 1440 }); T('pedido de mais de 3 dias: como sempre', era(w), w.reg('zel'));
w = await roda({ msgs: [PED, ...M], kv: 260, env: { B964: '0' } }); T('B964 = 0: como era', era(w), w.reg('zel'));
console.log('teste_b964: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
