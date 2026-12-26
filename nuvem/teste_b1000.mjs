// Teste da B1000 (engenheiro 26/12, falhas 4473 e 4481). uso: node --no-warnings nuvem/teste_b1000.mjs (W8SRC=outra cópia). Código REAL da nuvem, dados inventados.
import fs from 'node:fs'; import { DatabaseSync } from 'node:sqlite';
const H = 3600000, AG = Date.UTC(2026, 11, 26, 12, 5, 0); const DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AG); } static now() { return AG; } };
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'); 
const arq = '/tmp/worker_b1000_' + process.pid + '.mjs'; fs.writeFileSync(arq, SRC.replace('export default {', 'const WORKER974 = {') + '\nexport { agDesp659, clt1000, evoFase, evoFase757, evoUm, f2Fase, f2Outra843, d1x1438' + ' };\n'); const W = await import(arq); fs.unlinkSync(arq);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const nc = t => new DR(t - 3 * H).toISOString().slice(0, 19).replace('T', ' '), iso = t => new DR(t).toISOString();
const FONE = '5511970009740', CPF = '52998224725', CONV = 'cccccccccccccccccccc9740', SID = '00001000-aaaa-4bbb-8ccc-100000000000';
const HW = '215 - AGUARDA AVERBACAO - ASSINATURA DIGITAL OK - Retorno Dataprev: HW - MARGEM CONSIGNÁVEL EXCEDIDA PARA O MUTUÁRIO DENTRO DO PRAZO DO CONTRATO | AUTORIZADO', CONC = '215 - AGUARDA AVERBACAO - ASSINATURA DIGITAL OK - Retorno Dataprev: IF - BENEFICIO BLOQUEADO NA CONCESSAO | AUTORIZADO';
const prop = (id, num, o = {}) => ({ id, stage: o.stage || 'in_progress', updated_at: nc(AG - H), customer: { cpf: CPF, name: 'MARIA TESTE' }, benefit: { registration_number: '1234567890' }, proposal: { bank: { name: o.banco || 'FACTA' }, product: { id: 1, name: 'Margem Livre' }, released_amount: o.v || 1000 }, bank_reference: { proposal_number: num, bank_status: 'PENDENTE', formalization_link: o.link === undefined ? 'https://facta.ly/teste' : o.link }, dates: { created_at: nc(o.cria || AG - 20 * H), formalization_date: o.ass ? nc(o.ass) : null } });
function mundo(o) { const db = new DatabaseSync(':memory:'); db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT); CREATE TABLE zsid (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER)");
  globalThis.__nc822 = { t: 0, n: 0 }; const S = { ag: [], nota: [], obs: 0 }; const M = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste974/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return M.get(k) ?? null; }, async put(k, v) { M.set(k, String(v)); }, async delete(k) { M.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  globalThis.fetch = async (url, op) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/anthropic/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { if (/chatId/.test(u)) return R({ conversations: [{ _id: CONV, etiquetas: o.etq || [], isFechado: false, sessionId: SID, pushName: 'Maria' }] }); if (/\/messages/.test(u)) return R({ messages: o.ms || [] }); if (/comment/.test(u)) S.nota.push(JSON.stringify(b)); return R({ ok: true }); }
    if (/newcorban/.test(u)) { let m; if ((m = u.match(/\/proposals\/(\d+)\/observations/))) { S.obs++; if (o.obsErro) return R({ message: 'erro' }, 500); return R({ data: ((o.obs || {})[m[1]] || []).map(([t, tx]) => ({ source: 'API', text: tx, created_at: iso(t) })) }); } if ((m = u.match(/\/proposals\/(\d+)$/))) return R({ data: o.props.find(p => String(p.id) === m[1]) }); if (/\/proposals\?/.test(u)) return R({ data: o.props }); }
    return R({}); };
  const cnt = k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n) || 0; const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v; const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv VALUES (?, ?, ?)').run(k, v, AG + 1e9); return { env, S, cnt, kv, poe, db }; }
const chamou = S => S.ag.length;
const msg = (autor, t, tx) => ({ autor, createdAt: iso(t), mensagem: { mensagem: tx } });
const P0 = () => ({ fone: FONE, fEnvio: FONE, conv: CONV, sid: SID, nome: 'Maria', cpf: CPF, st: 'ass', banco: 'FACTA', proposta: '125000001', propNc: 1, lib: '25.220,72', libReal: '23.786,84', tLink: AG - 20 * H, assT: AG - 18 * H, assN: 2 });
const VELHA = [prop(1, '125000001', { ass: AG - 18 * H })];
const roda = async (o, P = P0()) => { const w = mundo(o); await W.f2Fase(w.env, P, { chk: 0 }); return { ...w, P }; };
const OBS = { 1: [[AG - 2 * H, '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO']] }, AGN = (t, x) => msg('comentario', t, '🧑‍💻 AGENTE NUVEM ' + x), DATA = t => msg('bot', t, 'O valor cai na sua conta a partir de *26/01/2027* \u2063');
const base = [msg('usuario', AG - 13 * H, 'oi')], OFF = { B1000: '0' }, K = ['6b2abb8192d0e3594e56d506'];
const f = async (ms, o = {}, P = P0()) => { const r = await roda({ props: VELHA, ms, obs: OBS, ...o }, P); return { n: chamou(r.S), c: r.cnt('b1000_fase'), u: r.P.faseUlt, w: r }; };
{ const r = await f(base); T('sem nada especial: chama', r.n === 1, r.u); }
{ const r = await f([...base, AGN(AG - 12 * H, '20:00 — combinado\nRETORNO COMBINADO: 28/12 às 10h — perguntar do banco')]); T('retorno combinado futuro: não chama', r.n === 0 && /retorno/.test(r.u), r.u); }
{ const r = await f([AGN(AG - 14 * H, '18:00 — combinado\nRETORNO COMBINADO: 28/12 às 10h — perguntar do banco'), ...base]); T('cliente escreveu depois do combinado: chama', r.n === 1, r.u); }
{ const r = await f([...base, AGN(AG - 12 * H, '20:00 — combinado\nRETORNO COMBINADO: 26/12 às 08h — perguntar')]); T('retorno que já passou: chama', r.n === 1, r.u); }
{ const r = await f([...base, AGN(AG - 12 * H, '20:00 — combinado\nRETORNO COMBINADO: 28/12 às 10h — perguntar do banco')], { env: OFF }); T('retorno com B1000 = 0: chama', r.n === 1); }
const tm = (a, t, x) => msg(a, t, x);
const cl = async (ms, env, conv = CONV) => { const w = mundo({ props: [], ms, env }); return W.clt1000(w.env, { conv }, AG); };
T('CLT: atendente há 22 s: espera 1 h dele', await cl([tm('atendente', AG - 22000, 'Me manda o CEP?')]) === AG - 22000 + H);
T('CLT: atendente há 61 min: sai', await cl([tm('atendente', AG - 61 * 60000, 'Me manda o CEP?')]) === 0);
T('CLT: só mensagem da nuvem, nota e cliente: sai', await cl([tm('bot', AG - 60000, 'oi\u2063'), AGN(AG - 60000, 'x'), tm('usuario', AG - 60000, 'x')]) === 0);
T('CLT: B1000 = 0', await cl([tm('atendente', AG - 22000, 'x')], OFF) === 0); T('CLT: sem conversa do Zap', await cl([tm('atendente', AG - 22000, 'x')], {}, 'bm:1') === 0);
{ const w = mundo({ props: [], ms: [tm('atendente', AG - 22000, 'Me manda o CEP?')] }); T('CLT: falha de leitura não segura', await W.clt1000({ ...w.env, ZR_API_KEY: '' }, { conv: 'x' }, AG) === 0); }
console.log(`teste_b1000: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
