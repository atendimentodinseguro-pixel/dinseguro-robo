// Teste SEM ENVIO da B1027 (engenheiro 27/12, falhas 4561, 4565 e 4567). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1027.mjs [worker]
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const arq = process.argv[2] || new URL('./worker.js', import.meta.url).pathname, tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b1027-')), 'w.mjs');
fs.writeFileSync(tmp, fs.readFileSync(arq, 'utf8').replace('export default {', 'const WORKERT = {') + '\nexport { bot5Varre, bot5Marca, cltTrata, cltAtivo, CLT_ET };\n'); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 700)); } };
const RD = Date; let agora = new RD('2026-12-26T10:00:00-03:00').getTime(); globalThis.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
const MIN = 60000, F = '5511900005912', CV = 'c'.repeat(24), I01 = '6a43bfc737dcd38f1bb54e56'; let G;
const J = (j, s = 200) => new Response(JSON.stringify(j), { status: s });
globalThis.fetch = async (u, o) => { u = String(u); const b = String((o && o.body) || ''); if (/api\.anthropic\.com/.test(u)) { G.ag.push(b); return J({ ok: true }); } if (/whatsapp\/message/.test(u)) { G.env.push(b); return J({ ok: true, success: true }); } if (/\/messages/.test(u) && !(o && o.method === 'POST')) return J({ messages: G.msgs }); if (/chatId\//.test(u)) return J({ conversation: G.conv }); return J({ ok: true }); };
function mundo(x, et) { G = { ag: [], env: [], msgs: [], conv: { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: et, status: 'bot', createdAt: new RD(agora).toISOString() } }; const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE bot5 (fone TEXT PRIMARY KEY, chat TEXT, conv TEXT, sid TEXT, t INTEGER, feito INTEGER)');
  const KVM = new Map(), env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'y', ZAP_NUVEM: '1', CLT_NUVEM: '1', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste1027/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.get(k) ?? null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, DB: { prepare(sql) { let a = []; const q = { bind(...z) { a = z; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } } }, x);
  return { env, db, cnt: k => Number((db.prepare('SELECT SUM(n) n FROM cnt WHERE k = ?').get(k) || {}).n || 0) }; }
const m = (autor, txt, min) => ({ _id: autor + min, autor, createdAt: new RD(agora - min * MIN).toISOString(), mensagem: { type: 'text', mensagem: txt } });
/* (a) tchau */
async function varre(L, x) { const w = mundo(x, [I01]); G.msgs = L; await W.bot5Marca(w.env, F, { conversationId: CV, sessionId: 'sid1', chatId: F }); w.db.prepare('UPDATE bot5 SET t = ?').run(agora - 4 * MIN); await W.bot5Varre(w.env); return { cpf: G.env.filter(b => /CPF/.test(b)).length, ag: G.ag.length, n: w.cnt('b1027_tchau'), tch: w.cnt('b980_tchau') }; }
const BV = m('bot', 'Olá! Bem-vindo de volta 😊', 7);
const BV2 = m('bot', 'Escolha uma opção 😊', 5);
let r = await varre([m('usuario', 'Olá! Posso ter mais informações sobre isso?', 8), BV, m('usuario', 'Ok', 6), BV2]); T('caso real: pergunta e depois Ok → pede o CPF', r.cpf === 1 && r.n === 1, r);
r = await varre([m('usuario', 'Ok', 8), BV]); T('só Ok: nada sai', r.cpf === 0 && r.tch === 1 && r.n === 0, r);
r = await varre([m('usuario', 'Ok 👍🏽', 8), BV, m('usuario', 'Obrigada!', 6), BV2]); T('duas despedidas: nada sai', r.cpf === 0 && r.tch === 1, r);
r = await varre([m('usuario', 'Quanto dá?', 9), m('atendente', 'Hoje não há margem 🙏', 8), m('usuario', 'Ok', 6), m('bot', 'Bem-vindo de volta', 5)]); T('pergunta já respondida por nós: não pede o CPF', r.cpf === 0 && r.n === 0, r);
r = await varre([m('usuario', 'Posso ter mais informações?', 8), BV, m('usuario', 'Ok', 6), BV2], { B1027: '0' }); T('B1027 = 0: como era', r.cpf === 0 && r.tch === 1, r);
/* (b) extrato do INSS no CLT */
const PDF = 'https://s3.exemplo/uploads/x/extrato_emprestimo_consignado_completo_271226.pdf';
async function clt(C, evs, x) { const w = mundo(x, [W.CLT_ET]); w.db.prepare('INSERT INTO clt VALUES (?,?,?,?)').run(F, C.st, agora + 9e6, JSON.stringify(Object.assign({ fone: F, fEnvio: F, sid: 'sid1', conv: CV, nome: 'Maria', nm: 'Maria', cpf: '11144477735', t0: agora - 36e5 }, C))); const R = []; for (const [message, min] of evs) { agora += (min || 0) * MIN; R.push(await W.cltTrata(w.env, { message }, { fone: F, fEnvio: F, sid: 'sid1', conv: CV, nome: 'Maria' })); } const L = w.db.prepare('SELECT st, t, v FROM clt').get(); return { R, st: L.st, t: L.t, ag: G.ag, env: G.env, n: w.cnt('b1027_pdf'), ativo: await W.cltAtivo(w.env, F) }; }
const pdf = [{ type: 'document', mensagem: PDF }], dn = [{ type: 'text', mensagem: '04/06/1939' }, 5];
for (const st of ['noite', 'cons', 'cpf', 'fgts_of']) { r = await clt({ st }, [pdf]); T(st + ': extrato em PDF → agente, sai do automático', r.R[0] === true && r.st === 'agente' && r.t === 0 && r.ag.length === 1 && r.env.length === 0 && !r.ativo && /INSS QUE CAIU NO FLUXO DO CLT/.test(r.ag[0]) && !/NÃO é INSS/.test(r.ag[0]), r); }
r = await clt({ st: 'noite' }, [pdf, dn]); T('data de nascimento depois do PDF → agente, sem texto do CLT', r.ag.length === 2 && r.env.length === 0 && r.st === 'agente', r);
r = await clt({ st: 'noite' }, [pdf, [{ type: 'text', mensagem: 'oi?' }, 1]]); T('fala em menos de 2 min: não chama de novo', r.ag.length === 1 && r.env.length === 0, r);
r = await clt({ st: 'noite' }, [pdf, [{ type: 'text', mensagem: 'obrigada' }, 5]]); T('só agradeceu: ninguém é chamado', r.ag.length === 1 && r.env.length === 0, r);
r = await clt({ st: 'noite', inss: 1 }, [[{ type: 'document', mensagem: 'https://s3.exemplo/arquivo.pdf' }]]); T('veio do INSS: qualquer PDF', r.st === 'agente' && r.ag.length === 1, r);
r = await clt({ st: 'noite' }, [[{ type: 'document', mensagem: 'https://s3.exemplo/holerite.pdf' }]]); T('PDF que não é extrato, cliente do CLT: como era', r.st === 'noite' && r.n === 0, r);
r = await clt({ st: 'of', oferta: { sims: [] }, dig: { v: 1000, banco: 'facta', n: 24, p: 90 }, tOf: agora }, [pdf]); T('com oferta do CLT: como era', r.n === 0, r);
r = await clt({ st: 'noite' }, [pdf], { B1027: '0' }); T('B1027 = 0: como era', r.st === 'noite' && r.n === 0, r);
console.log('teste_b1027: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
