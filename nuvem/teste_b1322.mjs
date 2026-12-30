// Teste SEM ENVIO da B1322: quem já confirmou que recebeu não é perguntado de novo, e o "1" da pergunta "já caiu?" não vira aceite do valor extra.
// uso: node --no-warnings nuvem/teste_b1322.mjs (W8SRC=outra cópia). Código real, internet de mentira, dados inventados.
process.env.TZ = 'UTC';
import fs from 'node:fs'; import os from 'node:os'; import { DatabaseSync } from 'node:sqlite';
const H = 3600000, DR = Date; let AGORA = DR.UTC(2026, 11, 29, 14); globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } };
const ARQ = os.tmpdir() + '/worker_b1322_' + process.pid + '.mjs'; fs.writeFileSync(ARQ, fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('async function zrEnvia(env, sid, fone, texto, p1117) {', 'async function zrEnvia(env, sid, fone, texto, p1117) { globalThis.__zap.push(String(texto)); return { ok: true, http: 200 };').replace('export default {', 'const W1322 = {') + '\nexport { f2Pos, f2PosResposta };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i || '').slice(0, 500)); } };
let N = 0; const cena = (x = {}, e = {}) => { const db = new DatabaseSync(':memory:'), KVM = new Map(), zap = globalThis.__zap = [], ag = [], fala = []; db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  globalThis.fetch = async (u, o) => { u = String(u); if (/anthropic/.test(u)) ag.push(String(o && o.body)); return new Response(JSON.stringify(/\/messages/.test(u) ? { messages: [] } : { ok: true }), { status: 200, headers: { 'content-type': 'application/json' } }); };
  const env = Object.assign({ ZR_API_KEY: 'k', ZAP_NUVEM: '1', F2_TODOS: '1', KV: { async get(k) { return KVM.get(k) ?? null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...z) { a = z; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (y) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (y) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (y) { return { results: [] }; } } }; return q; } } }, e);
  const F = '55119000' + (13220 + ++N); const P = { st: 'pos', fone: F, fEnvio: F, sid: '33333333-bbbb-4bbb-8bbb-bbbbbbbbbbbb', conv: 'c'.repeat(24), nm: 'Maria', banco: 'QUALIBANK', proposta: 'X1', pos: Object.assign({ t: AGORA - 26 * H, t22: AGORA - 26 * H, fu: 1, fuT: AGORA - 24 * H, sobra: 572.12 }, x) };
  const o = { manda: async t => { fala.push(t); return true; }, gente: async t => { ag.push(t); }, aviso: async () => {} }; return { env, P, zap, ag, fala, pos: () => W.f2Pos(env, P), diz: t => W.f2PosResposta(env, P, t, o) }; };
const EX = { extra: AGORA - 23 * H, extraValor: 25100, adia: AGORA - 22 * H }, perg = M => M.zap.filter(t => /j[áa] caiu na sua conta/.test(t)).length;
let M = cena(EX); await M.pos(); T('já confirmou: não pergunta de novo, segue para a /W40', perg(M) === 0 && M.zap.some(t => /profundamente gratos/i.test(t)) && M.P.pos.w40, [M.zap, M.P.fimToque, M.P.pos]);
M = cena(EX, { B1322: '0' }); await M.pos(); T('B1322 = 0: perguntava de novo', perg(M) === 1, M.zap);
M = cena(); await M.pos(); T('não confirmou: a pergunta sai como sempre', perg(M) === 1, M.zap);
M = cena({ ...EX, adia: AGORA + H }); await M.pos(); T('oferta do extra recente: espera', M.zap.length === 0, M.zap);
const PG = { ...EX, fu: 2, fuT: AGORA - H }; M = cena(PG); await M.diz('1'); T('"1" depois da pergunta: recebi, não é aceite do extra', !M.P.pos.extraResp && M.P.pos.w40 && !M.fala.some(t => /valor extra/.test(t)), M.fala);
M = cena(PG, { B1322: '0' }); await M.diz('1'); T('B1322 = 0: virava aceite', M.fala.some(t => /valor extra/.test(t)), M.fala);
M = cena(PG); await M.diz('2'); T('"2" depois da pergunta: não caiu', /não recebeu/.test(M.P.fimToque || ''), M.P.fimToque);
M = cena(PG); await M.diz('quero o extra'); T('com palavras claras: quer o extra', !!M.P.pos.extraResp, M.fala);
M = cena(EX); await M.diz('1'); T('"1" logo depois da oferta: quer o extra', !!M.P.pos.extraResp, M.fala);
console.log('teste_b1322:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
