// Teste SEM ENVIO da B1261 (engenheiro 29/12, final 1561). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1261.mjs (W8SRC=outra cópia)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const arq = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b1261-')), 'w.mjs');
fs.writeFileSync(tmp, fs.readFileSync(arq, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { mfrust700, quali1001, fcReConfere, f2Poe, f2Db };\n'); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 700)); } };
let fo = '', nF = 0; const V = '0123456789abcdef01234567', D = '73955cbc-353c-4b8a-85dd-c5b3c6972751', CPF = '11144477735', H = 3600000;
const iso = h => new Date(Date.now() - h * H).toISOString(), hBR = h => new Date(Date.now() - (h + 3) * H).toISOString().slice(0, 19).replace('T', ' ');
const nota = (h, x, autor = 'comentario') => ({ _id: 'n' + h, autor, createdAt: iso(h), mensagem: { type: 'text', mensagem: x } });
const prop = (num, stage, parc) => ({ id: +num, stage, customer: { name: 'FULANO TESTE' }, benefit: { registration_number: '1234567890' }, proposal: { bank: { name: 'FACTA' }, product: { name: 'Margem Livre (Novo)' }, released_amount: 30000, installment_amount: parc }, bank_reference: { proposal_number: num }, dates: { created_at: hBR(6) } });
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
async function mundo(o) { fo = '55119000' + String(12610 + ++nF); for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');   /* um telefone por mundo: a trava de texto repetido fica na memória */
  const mapa = new Map([['cpf_f_' + fo.slice(-11), CPF]]), S = { env: [], cham: [] }, env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'n', AG_CHAVE: 'c'.repeat(20), AG_URL: 'https://api.anthropic.com/v1/x/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return mapa.get(k) ?? null; }, async put(k, v) { mapa.set(k, v); }, async delete(k) { mapa.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch(L) { for (const x of L) await x.run(); return []; } } }, o.env || {});
  const J = (x, s = 200) => new Response(JSON.stringify(x), { status: s, headers: { 'content-type': 'application/json' } }), conv = { _id: V, chatId: fo, isFechado: false, sessionId: D };
  globalThis.fetch = async (u, op) => { const url = String(u), m = (op && op.method) || 'GET', b = String((op && op.body) || ''); if (/api\.anthropic\.com/.test(url)) { S.cham.push(b); return J({ ok: true }); } if (/\/proposals/.test(url)) return J({ data: o.props || [] }); if (m === 'POST') { S.env.push(url + ' ' + b); return J({ ok: true }); } if (/\/messages/.test(url)) return o.msQuebra ? J({}, 500) : J({ messages: o.ms || [] }); if (/chatId\//.test(url)) return J({ conversation: conv, conversations: [conv] }); return J({}); };
  const n = k => { try { return Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0); } catch (e) { return 0; } };
  return { env, db, S, n, ag: () => mapa.has('pede_claude'), cliente: () => S.env.some(x => /toda usada/.test(x)), marca: () => !!db.prepare("SELECT 1 FROM kv WHERE k LIKE 'mfrust:%'").get(), reg: () => JSON.stringify([...mapa]) }; }
const EX = { ok: true, bloq: 1, nb: '1234567890', disp: 687.44, consig: 687.44, usada: 0, ativos: 0, ctr: [], emitT: Date.now() }, CHEIO = { ...EX, disp: 100, usada: 587.44, ativos: 1, ctr: [{ parcela: 587.44, sit: 'Ativo' }] };
const vai = async (ex, o) => { const M = await mundo(o); M.r = await W.mfrust700(M.env, { fone: fo, fEnvio: fo, sid: D, conv: V }, ex); return M; };
const c = (parcela, sit = 'Ativo') => ({ parcela, sit }), R = { ...EX, disp: 0.01, consig: 621.72, usada: 621.71, ativos: 2, ctr: [c(240.16), c(241.49)] };
const P = (parc, st = 'in_progress', n = '125000001') => prop(n, st, parc);
let M = await vai(R, { props: [P(140.06)] }); T('caso real: a margem é da nossa → nada ao cliente, sem marca', !M.cliente() && !M.marca() && M.r === '' && M.n('b1261_nossa') === 1, [M.r, M.S]);
M = await vai(R, { props: [P(140.06)], env: { B1261: '0' } }); T('desligada: manda (era assim)', M.cliente() && M.marca() && M.n('b1261_nossa') === 0, [M.r, M.S]);
M = await vai(R, { props: [P(140.06, 'awaiting_formalization')] }); T('sem assinatura: como antes', M.cliente(), M.r);
M = await vai({ ...R, ctr: [c(240.16), c(241.49), c(140.06)] }, { props: [P(140.06)] }); T('contrato de outro com a mesma parcela já na lista: explica', M.cliente(), M.r);
M = await vai({ ...R, usada: 567.35, ctr: [c(133.11), c(90), c(344.24)] }, { props: [P(133.10)] }); T('contrato de outra financeira com parcela quase igual: explica', M.cliente(), M.r);
M = await vai(R, { props: [P(150)] }); T('a conta não fecha: explica', M.cliente(), M.r);
M = await vai({ ...R, ctr: [c(240.16), c(241.49, 'Suspenso')] }, { props: [P(140.06)] }); T('suspenso também ocupa a margem', !M.cliente() && M.n('b1261_nossa') === 1, M.r);
M = await vai({ ...R, usada: undefined }, { props: [P(140.06)] }); T('sem a margem utilizada: como antes', M.cliente(), M.r);
M = await vai(R, { props: [P(140.06), P(300, 'in_progress', '125000002')] }); T('outra assinada que não cabe: explica por ela', M.cliente() && JSON.parse(db.prepare("SELECT v FROM kv WHERE k LIKE 'mfrust:%'").get().v).num === '125000002', M.r);
console.log('teste_b1261: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
