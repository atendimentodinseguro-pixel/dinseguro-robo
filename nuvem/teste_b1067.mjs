// Teste SEM ENVIO da B1067, B1068 e B1069 (engenheiro 27/12, falhas 4704, 4702/4703 e 4701). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1067.mjs (W8SRC=outra cópia)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const arq = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b1067-')), 'w.mjs');
fs.writeFileSync(tmp, fs.readFileSync(arq, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { mfrust700, quali1001, fcReConfere, f2Poe, f2Db };\n'); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 700)); } };
let fo = '', nF = 0; const V = '0123456789abcdef01234567', D = '73955cbc-353c-4b8a-85dd-c5b3c6972751', CPF = '11144477735', H = 3600000;
const iso = h => new Date(Date.now() - h * H).toISOString(), hBR = h => new Date(Date.now() - (h + 3) * H).toISOString().slice(0, 19).replace('T', ' ');
const nota = (h, x, autor = 'comentario') => ({ _id: 'n' + h, autor, createdAt: iso(h), mensagem: { type: 'text', mensagem: x } });
const prop = (num, stage, parc) => ({ id: +num, stage, customer: { name: 'FULANO TESTE' }, benefit: { registration_number: '1234567890' }, proposal: { bank: { name: 'FACTA' }, product: { name: 'Margem Livre (Novo)' }, released_amount: 30000, installment_amount: parc }, bank_reference: { proposal_number: num }, dates: { created_at: hBR(6) } });
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
async function mundo(o) { fo = '55119000' + String(10670 + ++nF); for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');   /* um telefone por mundo: a trava de texto repetido fica na memória */
  const mapa = new Map([['cpf_f_' + fo.slice(-11), CPF]]), S = { env: [], cham: [] }, env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'n', AG_CHAVE: 'c'.repeat(20), AG_URL: 'https://api.anthropic.com/v1/x/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return mapa.get(k) ?? null; }, async put(k, v) { mapa.set(k, v); }, async delete(k) { mapa.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch(L) { for (const x of L) await x.run(); return []; } } }, o.env || {});
  const J = (x, s = 200) => new Response(JSON.stringify(x), { status: s, headers: { 'content-type': 'application/json' } }), conv = { _id: V, chatId: fo, isFechado: false, sessionId: D };
  globalThis.fetch = async (u, op) => { const url = String(u), m = (op && op.method) || 'GET', b = String((op && op.body) || ''); if (/api\.anthropic\.com/.test(url)) { S.cham.push(b); return J({ ok: true }); } if (/\/proposals/.test(url)) return J({ data: o.props || [] }); if (m === 'POST') { S.env.push(url + ' ' + b); return J({ ok: true }); } if (/\/messages/.test(url)) return o.msQuebra ? J({}, 500) : J({ messages: o.ms || [] }); if (/chatId\//.test(url)) return J({ conversation: conv, conversations: [conv] }); return J({}); };
  const n = k => { try { return Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0); } catch (e) { return 0; } };
  return { env, db, S, n, ag: () => mapa.has('pede_claude'), cliente: () => S.env.some(x => /toda usada/.test(x)), marca: () => !!db.prepare("SELECT 1 FROM kv WHERE k LIKE 'mfrust:%'").get(), reg: () => JSON.stringify([...mapa]) }; }
const EX = { ok: true, bloq: 1, nb: '1234567890', disp: 687.44, consig: 687.44, usada: 0, ativos: 0, ctr: [], emitT: Date.now() }, CHEIO = { ...EX, disp: 100, usada: 587.44, ativos: 1, ctr: [{ parcela: 587.44, sit: 'Ativo' }] };
const NOTA = '🧑‍💻 AGENTE NUVEM 14:26 — CASO.\n⛔ NUVEM: não digitar nada\n⛔ NUVEM: não mandar link nem toque da 125000001 e da QUA0003000001. NÃO fechar.';
const vai = async (ex, o) => { const M = await mundo(o); M.r = await W.mfrust700(M.env, { fone: fo, fEnvio: fo, sid: D, conv: V }, ex); return M; };
const P1 = prop('125000001', 'awaiting_formalization', 767.49);
let M = await vai(EX, { props: [P1], ms: [nota(1, NOTA)] }); T('caso real: nada ao cliente, sem marca', !M.cliente() && !M.marca() && M.r === '' && M.n('b1067_nota') === 1, [M.r, M.S, M.reg()]);
M = await vai(EX, { props: [P1], ms: [nota(1, NOTA)], env: { B1067: '0' } }); T('desligada: manda (era assim)', M.cliente() && M.marca(), [M.r, M.S]);
M = await vai(EX, { props: [P1], ms: [] }); T('extrato sem empréstimo e sem nota: agente, nada ao cliente', !M.cliente() && !M.marca() && /B1067/.test(M.r) && M.n('b1067_livre') === 1 && M.ag(), [M.r, M.S, M.reg()]);
M = await vai(CHEIO, { props: [P1], ms: [] }); T('margem ocupada de verdade: explica como antes', M.cliente() && M.marca(), [M.r, M.S]);
M = await vai(CHEIO, { props: [P1], ms: [nota(1, NOTA)] }); T('margem ocupada, proposta descartada em nota: não fala', !M.cliente() && M.r === '', [M.r]);
M = await vai(CHEIO, { props: [prop('125000001', 'in_progress', 767.49)], ms: [nota(1, NOTA)] }); T('proposta ASSINADA com nota: explica como antes', M.cliente(), [M.r]);
M = await vai(CHEIO, { props: [P1], ms: [nota(1, NOTA.replace('125000001', '125000009'))] }); T('nota de outra proposta: explica', M.cliente(), [M.r]);
M = await vai(CHEIO, { props: [P1, prop('125000002', 'awaiting_formalization', 700)], ms: [nota(1, NOTA)] }); T('outra proposta sem nota: explica pela outra', M.cliente() && /125000002/.test(M.reg()), [M.r]);
M = await vai(CHEIO, { props: [P1], msQuebra: 1 }); T('leitura das notas falhou: como era', M.cliente(), [M.r]);
M = await vai({ ...EX, disp: 0, consig: 0 }, { props: [P1], ms: [] }); T('disponível zero: como era', M.cliente(), [M.r]);
M = await vai({ ...EX, disp: 800 }, { props: [P1], ms: [] }); T('a parcela cabe: nada', !M.cliente() && M.r === '' && !M.ag(), [M.r]);
// B1068
const q = (c, e) => W.quali1001(c, e), N = 'Fulana Beltrana de Tal (CPF 11144477735)';
T('caso real: nome e CPF antes do verbo', q('ROBO: ' + N + ': conferir no Qualibank se as QUA0003000001 a QUA0003000006 foram assinadas'));
T('desligada: não pega (era assim)', !q('ROBO: ' + N + ': conferir no Qualibank as QUA0003000001', { B1068: '0' }));
T('sem nome: pega', q('ROBO: conferir no Quali a QUA0003000001'));
T('IN100 com nome: segue como antes', !q('ROBO: ' + N + ': IN100 no Qualibank do benefício 1234567890'));
T('anexar com nome: segue como antes', !q('ROBO: ' + N + ': anexar no Quali o documento na QUA0003000001'));
T('C6 com nome: segue como antes', !q('ROBO: ' + N + ': conferir no C6 a 980000001'));
// B1069
const prom = async (fimH, o = {}) => { const M = await mundo({ ms: [], ...o }), ag = Date.now(); if (fimH !== null) await W.f2Poe(M.env, { fone: fo, st: 'fim', tSt: ag - fimH * H }); M.db.prepare('INSERT INTO kv VALUES (?,?,?)').run('fcre_p' + fo, JSON.stringify({ t: ag - 9 * 60000, conv: V, nome: 'T' }), ag + H); await W.fcReConfere(M.env); return M; };
const ch = M => /PROMESSA DO VALOR sem resposta/.test(M.reg());
M = await prom(1); T('fim antigo: chama o agente', ch(M) && M.n('b1069_fim') === 1, M.reg());
M = await prom(1, { env: { B1069: '0' } }); T('desligada: calado (era assim)', !ch(M), M.reg());
M = await prom(0.05); T('fim depois da promessa: não chama', !ch(M), M.reg());
M = await prom(null); T('sem pedido: chama como antes', ch(M), M.reg());
M = await prom(1, { ms: [nota(0.05, 'No momento não há margem disponível', 'atendente')] }); T('já respondido: não chama', !ch(M), M.reg());
console.log('teste_b1067: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
