// Teste da B1194 — a nuvem guarda as propostas mais NOVAS da esteira do C6 (antes guardava só as 600 primeiras, e a lista vem da mais antiga para a mais nova).
// uso: TZ=UTC node --no-warnings nuvem/teste_b1194.mjs   (W8SRC=/caminho testa outra cópia do worker) · código REAL da nuvem (a porta /c6_esteira inteira), banco e internet de mentira; números e nomes inventados
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, h + 3, mi || 0); let AGORA = BR(2026, 12, 29, 10, 1);
const DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } };
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const ARQ = '/tmp/worker_b1194_' + process.pid + '.mjs';
if (!SRC.includes('esteira1194')) { console.log('sem a B1194 neste worker'); process.exit(1); }
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1194 = {') + '\nexport { W1194, esteira1194, c6Le, c6Vigia };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
function mundo(o = {}) { AGORA = BR(2026, 12, 29, 10, 1); const db = new DatabaseSync(':memory:'); globalThis.__nc822 = { t: 0, n: 0 };
  db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT);");
  const KVM = new Map(), fila = [], envios = []; const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ SEGREDO_URL: 'seg', ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch(L) { L.forEach(x => fila.push(x.body)); }, async send(b) { fila.push(b); } } }, o.env || {});
  globalThis.fetch = async (url, op) => { if (String((op && op.method) || 'GET') === 'POST') envios.push(String(url)); return new Response(JSON.stringify({ data: [], meta: {} }), { status: 200, headers: { 'content-type': 'application/json' } }); };
  KVM.set('lt_c6_semente', '1');
  const M = { env, fila, envios, KVM, est: () => { try { return JSON.parse(KVM.get('c6_esteira') || '{}'); } catch (e) { return {}; } }, lt: prop => db.prepare('SELECT t, de, tx FROM lt WHERE prop = ? ORDER BY t').all(prop), cnt: k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0),
    manda: async p => { const r = await W.W1194.fetch(new Request('https://x/c6_esteira/seg', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ t: AGORA, p }) }), env, { waitUntil() {} }); return { st: r.status, j: await r.json().catch(() => null) }; } }; return M; }
const num = i => String(980740000 + i), linha = (a, s, f) => ({ s: s || 'AND', a: a || 'AGUARDA REFIN', f: f === undefined ? 'CONCLUÍDO' : f, c: '00000000000', n: 'FULANA DE TAL', d: '29/12/2026 09:10' });
const lista = (n, troca = {}) => { const p = {}; for (let i = 1; i <= n; i++) p[num(i)] = troca[i] || linha(); return p; };

// 1. o defeito como estava: 700 propostas, a chave desligada guarda as 600 primeiras e perde as novas
let M = mundo({ env: { B1194: '0' } }); let r = await M.manda(lista(700)); let P = M.est().p || {};
T('B1194 = 0: fica como era, 600 propostas, as mais antigas', r.st === 200 && Object.keys(P).length === 600 && P[num(1)] && P[num(600)] && !P[num(601)] && !P[num(700)], Object.keys(P).slice(-2));
// 2. ligada: as 700 ficam
M = mundo(); r = await M.manda(lista(700)); P = M.est().p || {};
T('700 propostas: ficam todas, a mais nova inclusive', r.st === 200 && r.j && r.j.m === 700 && Object.keys(P).length === 700 && !!P[num(700)] && !!P[num(1)], [r, Object.keys(P).length]);
T('a leitura guardada mantém situação, atividade, formalização, nome e data', JSON.stringify(P[num(700)]) === JSON.stringify(linha()), P[num(700)]);
T('contador da leitura com mais de 600', M.cnt('b1194_mais') === 1, M.cnt('b1194_mais'));
T('a nuvem lê a proposta nova pelo c6Le', !!((await W.c6Le(M.env)) || { p: {} }).p[num(700)]);
// 3. acima do teto novo: ficam as 1.500 mais novas
M = mundo(); await M.manda(lista(1800)); P = M.est().p || {};
T('1.800 propostas: ficam as 1.500 mais novas', Object.keys(P).length === 1500 && !!P[num(1800)] && !!P[num(301)] && !P[num(300)] && !P[num(1)], Object.keys(P).length);
// 4. esteira pequena: igual a antes, sem contador
const a4 = mundo({ env: { B1194: '0' } }), b4 = mundo(); await a4.manda(lista(320)); const pa = JSON.stringify(a4.est().p); const M4 = mundo(); await M4.manda(lista(320));
T('320 propostas: ligada e desligada guardam a mesma coisa', pa === JSON.stringify(M4.est().p) && Object.keys(M4.est().p).length === 320); T('320 propostas: sem contador', M4.cnt('b1194_mais') === 0);
// 5. a proposta nova passa a ser vista: linha do tempo, assinatura e fila da evolução
M = mundo({ env: { B1194: '0' } }); await M.manda(lista(700, { 690: linha('AGUARDA FORM DIG WEB', 'PEN', 'NÃO INICIADO') })); AGORA += 4 * 60000; await M.manda(lista(700, { 690: linha('ANALISE CORBAN') }));
T('antes: a proposta 690 assina e a nuvem não vê (nenhuma linha)', M.lt(num(690)).length === 0, M.lt(num(690)));
M = mundo(); await M.manda(lista(700, { 690: linha('AGUARDA FORM DIG WEB', 'PEN', 'NÃO INICIADO') })); AGORA += 4 * 60000; await M.manda(lista(700, { 690: linha('ANALISE CORBAN') }));
T('agora: a assinatura da proposta 690 entra na linha do tempo', M.lt(num(690)).length === 2 && /ANALISE CORBAN/.test(M.lt(num(690))[1].tx) && /CONCLU/.test(M.lt(num(690))[1].tx) && /antes: PEN/.test(M.lt(num(690))[1].de), M.lt(num(690)));
M = mundo(); await M.manda(lista(600)); AGORA += 4 * 60000; const L5 = lista(700, { 650: linha('AGUARDA ANUENCIA') }); await M.manda(L5);
T('proposta nova já pedindo anuência: a evolução é chamada', M.fila.some(x => x.t === 'evoc6' && x.num === num(650)), M.fila.slice(0, 4)); T('proposta nova sem ação pendente não chama nada', !M.fila.some(x => x.num === num(651)), M.fila.length);
const nf = M.fila.length; AGORA += 4 * 60000; await M.manda(L5); T('leitura igual em seguida não chama de novo', M.fila.length === nf, M.fila.length);
// 6. ordem e lixo: números de tamanhos diferentes, chave que não é proposta, corpo vazio
T('ordem numérica mesmo com 10 dígitos misturados', JSON.stringify(W.esteira1194({}, { 'b9999999999': 1, '9999999999': 1, '1000000001': 1, '980000002': 1, '980000001': 1, 'x': 1 })) === JSON.stringify(['980000001', '980000002', '1000000001', '9999999999']), W.esteira1194({}, { '9999999999': 1, '1000000001': 1, '980000002': 1 }));
T('duas de 10 dígitos fora de ordem saem em ordem', JSON.stringify(W.esteira1194({}, { '9800000002': 1, '9800000001': 1 })) === JSON.stringify(['9800000001', '9800000002']), W.esteira1194({}, { '9800000002': 1, '9800000001': 1 }));
T('acima de 1.500, a de 10 dígitos (mais nova) fica', W.esteira1194({}, Object.assign({ '9800000001': 1 }, lista(1600))).slice(-1)[0] === '9800000001' && W.esteira1194({}, Object.assign({ '9800000001': 1 }, lista(1600))).length === 1500);
T('sem propostas não quebra', W.esteira1194({}, null).length === 0 && W.esteira1194({ B1194: '0' }, undefined).length === 0);
M = mundo(); M.KVM.set('c6_esteira', JSON.stringify({ t: 1, tl: 1, p: { [num(1)]: linha() } })); r = await M.manda({}); T('corpo sem proposta não apaga a leitura que já existe', r.st === 200 && !!(M.est().p || {})[num(1)], M.est());
// 7. nada sai para cliente nesta porta
M = mundo(); await M.manda(lista(900)); T('receber a esteira não manda mensagem nenhuma', M.envios.length === 0, M.envios.slice(0, 3));
console.log('B1194 (esteira do C6: ficam as mais novas): ' + ok + ' ok · ' + er + ' erro'); process.exit(er ? 1 : 0);
