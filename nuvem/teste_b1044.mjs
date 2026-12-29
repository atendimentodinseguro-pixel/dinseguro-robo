// Teste SEM ENVIO da B1044 (regra da Stefany 27/12 09:54, falha 4566). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1044.mjs [worker]
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const arq = process.argv[2] || new URL('./worker.js', import.meta.url).pathname, tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b1044-')), 'w.mjs');
fs.writeFileSync(tmp, fs.readFileSync(arq, 'utf8').replace('export default {', 'const WORKERT = {') + '\nexport { bot5Varre, bot5Marca, cltTrata, cltAtivo, CLT_ET };\n'); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 700)); } };
const RD = Date; let agora = new RD('2026-12-26T10:00:00-03:00').getTime(); globalThis.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
const MIN = 60000, F = '5511900005912', CV = 'c'.repeat(24), I01 = '6a43bfc737dcd38f1bb54e56'; let G;
const J = (j, s = 200) => new Response(JSON.stringify(j), { status: s });
globalThis.fetch = async (u, o) => { u = String(u); const b = String((o && o.body) || ''); if (/api\.anthropic\.com/.test(u)) { G.ag.push(b); return J({ ok: true }); } if (/conversa\/encerrar/.test(u)) { G.fim.push(b); return J({ ok: true }); } if (/newcorban/.test(u)) return G.nc === null ? J({}, 500) : J({ data: G.nc }); if (/comment/.test(u) && o && o.method === 'POST') { G.nota.push(b); return J({ ok: true }); } if (/whatsapp\/message/.test(u)) { G.env.push(b); return J({ ok: true, success: true }); } if (/\/messages/.test(u) && !(o && o.method === 'POST')) return J({ messages: G.msgs }); if (/chatId\//.test(u)) return J({ conversation: G.conv }); return J({ ok: true }); };
function mundo(x, et) { G = { fim: [], nota: [], nc: [], ag: [], env: [], msgs: [], conv: { _id: CV, chatId: F, sessionId: 'sid1', etiquetas: et, status: 'bot', createdAt: new RD(agora).toISOString() } }; const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE bot5 (fone TEXT PRIMARY KEY, chat TEXT, conv TEXT, sid TEXT, t INTEGER, feito INTEGER)');
  const KVM = new Map(), env = Object.assign({ ZR_API_KEY: 'k', B1239: '0', /* a B1239 chama o agente em vez de pedir o CPF guardado: tem teste próprio */ NC_TOKEN: 'y', ZAP_NUVEM: '1', CLT_NUVEM: '1', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste1027/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.get(k) ?? null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, DB: { prepare(sql) { let a = []; const q = { bind(...z) { a = z; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } } }, x);
  return { env, db, cnt: k => Number((db.prepare('SELECT SUM(n) n FROM cnt WHERE k = ?').get(k) || {}).n || 0) }; }
const m = (autor, txt, min) => ({ _id: autor + min, autor, createdAt: new RD(agora - min * MIN).toISOString(), mensagem: { type: 'text', mensagem: txt } });
const CPF = '11144477735', PR = stage => ({ stage, customer: { cpf: CPF }, bank_reference: { proposal_number: '1' }, dates: { created_at: '2026-12-20 10:00:00' } }), BV = m('bot', 'Olá! Bem-vindo de volta 😊 vou te orientar', 7);
async function varre(L, o = {}) { const w = mundo(o.env, [I01, ...(o.et || [])]); G.msgs = L; if ('nc' in o) G.nc = o.nc; if (o.conv) Object.assign(G.conv, o.conv); if (!o.semCpf) await w.env.KV.put('cpf_f_' + F.slice(-11), CPF); if (o.f2) w.db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(F, o.f2.st, 0, JSON.stringify(Object.assign({ fone: F, cpf: CPF }, o.f2))); if (o.ret) w.db.prepare('INSERT INTO kv VALUES (?,?,?)').run('ret959:' + F.slice(-8), JSON.stringify({ t: agora + 864e5, st: 'espera' }), agora + 9e8);
  await W.bot5Marca(w.env, F, { conversationId: CV, sessionId: 'sid1', chatId: F }); w.db.prepare('UPDATE bot5 SET t = ?').run(agora - 4 * MIN); await W.bot5Varre(w.env); return { fim: G.fim.length, env: G.env.length, ag: G.ag.length, nota: G.nota.length, n: w.cnt('b1044_fecha') }; }
const OK = m('usuario', 'Ok', 8), fechou = r => r.fim === 1 && r.env === 0 && r.ag === 0 && r.n === 1, aberta = r => r.fim === 0 && r.n === 0;
let r = await varre([OK, BV]); T('caso real: Ok + saudação → fecha sem mensagem nem agente', fechou(r), r); T('deixa nota', r.nota === 1, r);
r = await varre([m('usuario', 'Obrigada 🙏🏽', 9), BV, m('usuario', 'Tchau', 6), m('bot', 'Escolha uma opção', 5)]); T('duas despedidas: fecha', fechou(r), r);
r = await varre([OK, BV], { nc: [PR('canceled')] }); T('só proposta cancelada: fecha', fechou(r), r);
r = await varre([m('usuario', 'Posso ter mais informações?', 9), BV, m('usuario', 'Ok', 6), m('bot', 'Escolha', 5)]); T('pergunta no meio: não fecha, pede o CPF', aberta(r) && r.env === 1, r);
r = await varre([m('usuario', 'Quanto dá?', 9), m('atendente', 'Hoje não há margem 🙏', 8), m('usuario', 'Ok', 6), m('bot', 'Bem-vindo de volta', 5)]); T('atendente falou: não fecha', aberta(r), r);
r = await varre([m('bot', 'Mensagem da nuvem\u2063', 9), OK, BV]); T('a nuvem falou: não fecha', aberta(r), r);
r = await varre([m('comentario', '🧑‍💻 AGENTE NUVEM 08:00 — ver depois', 9), OK, BV]); T('nota do agente na conversa: não fecha', aberta(r), r);
r = await varre([{ ...OK, mensagem: { type: 'document', mensagem: 'ok' } }, BV]); T('arquivo: não fecha', aberta(r), r);
for (const st of ['awaiting_formalization', 'in_progress']) { r = await varre([OK, BV], { nc: [PR(st)] }); T('proposta ' + st + ': não fecha', aberta(r) && r.env === 0, r); }
r = await varre([OK, BV], { nc: null }); T('New Corban sem resposta: não fecha', aberta(r) && r.env === 0, r);
r = await varre([OK, BV], { semCpf: 1 }); T('CPF não conhecido: não fecha', aberta(r), r);
r = await varre([OK, BV], { ret: 1 }); T('retorno combinado: não fecha', aberta(r), r);
r = await varre([OK, BV], { et: ['6b231bbc060f8820a1bb5d13'] }); T('etiqueta 00 D (documento): não fecha', aberta(r), r);
r = await varre([OK, BV], { et: ['6b08ec6a6cadf2616f61e8eb'] }); T('etiqueta de quem fechou: agente, como hoje', aberta(r) && r.ag === 1, r);
r = await varre([OK, BV], { f2: { st: 'vig', proposta: '125000001', banco: 'FACTA', tSt: 0 } }); T('proposta na nuvem: não fecha', aberta(r), r);
r = await varre([OK, BV], { conv: { _id: 'd'.repeat(24) } }); T('a conversa aberta é outra: não fecha', aberta(r), r);
r = await varre([OK, BV], { env: { B1044: '0' } }); T('B1044 = 0: como era', aberta(r) && r.env === 0 && r.ag === 0, r);
console.log('teste_b1044: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
