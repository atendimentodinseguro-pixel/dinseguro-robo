// Teste da B1452 (engenheiro 31/12, falha 6598): o refin que o C6 já não pede documento não deixa o card em "Falta documento". Dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1452.mjs (WORKER=outra cópia)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, h + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 23, 15, 0); const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1452_teste.mjs', SRC.replace('export default {', 'const WORKER832 = {') + '\nexport { ltC6, c6AssLt, pfLinha, pfFase, pfCliente, pfRoda, pfMove, nvCard, rptUtil, PF_ST, PF_NOME, PF_URG, PF_ATIVAS, PF_IDS, F2_ST_SIM, F2_ST_ASS, F1_ST_SEM };\n');
const W = await import('/tmp/worker_b1452_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

const cipT = BR(2026, 12, 22, 12, 0);   // pedido do saldo numa terça, 22/12
const R0 = (o = {}) => Object.assign({ id: 100, refin: 101, fone: '5511970008320', nm: 'Fulano', c6: 1, num: '980000001', cria: BR(2026, 12, 21, 9, 0), ass: BR(2026, 12, 21, 9, 0), d0: BR(2026, 12, 21, 10, 0), st: { 100: 'CADASTRO DE PROPOSTA', 101: 'ANALISE CREDITO' }, stT: AGORA - 10 * MIN }, o);
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const fone = i => '55119' + String(70008320 + i);
function mundo(o = {}) { AGORA = o.t || BR(2026, 12, 23, 15, 0); globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { cards: {}, moves: [], cria: [], falha: o.falha || false, pedidos: [] };   // cards: fone → { id, st }
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {} S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    if (/zapresponder/.test(u)) { let mm;
      if ((mm = u.match(/\/conversations\/chatId\/(\d+)/))) { const f = Object.keys(S.cards).find(k => k.slice(-8) === mm[1].slice(-8)); if (!f || S.cards[f].semConv) return R({}, 404); const c = S.cards[f]; return R({ conversations: [{ _id: 'bbbbbbbbbbbbbbbbbbbb' + f.slice(-4), isFechado: !!c.fechada, cardId: c.id || undefined, stageId: c.st || undefined }] }); }
      if ((mm = u.match(/\/crm\/cards\/([0-9a-f]{24})\/move_stage/))) { if (S.falha) return R({ error: 'x' }, 500); const f = Object.keys(S.cards).find(k => S.cards[k].id === mm[1]); S.moves.push({ f: f && f.slice(-4), para: b.targetStageId }); if (f) S.cards[f].st = b.targetStageId; return R({ ok: true }); }
      if (/\/crm\/cards$/.test(u) && m === 'POST') { S.cria.push({ st: b.stageId, titulo: b.title, conv: (b.conversations || [])[0] }); const f = Object.keys(S.cards).find(k => 'bbbbbbbbbbbbbbbbbbbb' + k.slice(-4) === (b.conversations || [])[0]); if (f) { S.cards[f].id = 'cccccccccccccccccccc' + f.slice(-4); S.cards[f].st = b.stageId; } return R({ ok: true }); }
      return R({ ok: true }); }
    return R({ data: [], meta: {} }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 30 * DIA));
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:pf', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const regua = (i, id, o2 = {}) => { const f = fone(i); poe('rpt:' + id, R0(Object.assign({ id, refin: id + 1, fone: f, nm: 'Cliente' + i, num: '98' + id, st: { [id]: 'AG SALDO', [id + 1]: 'AGUARDA SLDO PORT' }, cip: cipT, stT: AGORA - 10 * MIN }, o2))); if (!S.cards[f]) S.cards[f] = { id: 'cccccccccccccccccccc' + f.slice(-4), st: W.F2_ST_ASS }; };
  const linha = (num, minAtras, de, tx) => db.prepare('INSERT INTO lt (k, t, prop, de, tx) VALUES (?, ?, ?, ?, ?)').run('l' + Math.random(), AGORA - minAtras * MIN, String(num), de, tx);
  const est = i => { try { return JSON.parse(kv('pf:' + fone(i)) || 'null'); } catch (e) { return null; } };
  return { env, S, KVM, kv, poe, cnt, reg, regua, linha, est };
}

const num = '980000001', F2 = '980000002', CP = '00000000191';
const cen = async (o = {}) => { const M = mundo(); M.poe('pf_modo', 'liga'); if (o.env) Object.assign(M.env, o.env); const r = Object.assign({ num, c6: 1, cip: 0, nm: 'Fulano', stT: AGORA - 20 * MIN, st: { 1000: 'AGUARDA REFIN', 1001: 'DOCUMENTOS PENDENTES' } }, o.r || {}); M.regua(1, 1000, r); for (const l of (o.lt || [])) M.linha(num, l[0], l[1], l[2]);
  const p = {}; if (o.x !== 0) p[num] = Object.assign({ s: 'AND', a: 'AGUARDA REFIN', f: 'CONCLUÍDO', c: CP, n: 'FULANO DE TAL', d: '' }, o.x || {}); if (o.z !== 0) p[F2] = Object.assign({ s: 'AND', a: 'CONSULTA MARGEM', f: 'CONCLUÍDO', c: CP, n: 'FULANO DE TAL', d: '' }, o.z || {}); if (!o.semE) await M.env.KV.put('c6_esteira', JSON.stringify({ t: AGORA - (o.min || 2) * MIN, p }));
  const q = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || ''; await W.pfRoda(M.env); const pf = db.prepare("SELECT v FROM kv WHERE k LIKE 'pf:%'").get(); return { k: pf ? JSON.parse(pf.v).s : '', st: JSON.parse(q('rpt:1000') || '{}').st }; };
const ve = async (n, o, quer) => { const r = await cen(o); T(n, r.k === quer, r); return r; };
{ const r = await ve('esteira mais nova sem pedir documento → banco analisando', {}, 'analise'); T('a régua não muda', r.st && r.st[1001] === 'DOCUMENTOS PENDENTES', r); }
await ve('portabilidade fora da esteira, mesmo nome → vale o refin', { x: 0 }, 'analise');
await ve('portabilidade fora da esteira, outro nome → como antes', { x: 0, z: { n: 'BELTRANA DE TAL' } }, 'doc');
await ve('CPF diferente → como antes', { z: { c: '00000000272' } }, 'doc');
await ve('esteira ainda pede documento → doc', { z: { a: 'DOCUMENTOS PENDENTES' } }, 'doc');
await ve('pendente na formalização → doc', { z: { f: 'PENDENTE DOC' } }, 'doc');
await ve('esteira mais velha que o status guardado → doc', { min: 40 }, 'doc');
await ve('refin fora da esteira → doc', { z: 0 }, 'doc');
await ve('refin reprovado na esteira → como antes', { z: { s: 'REP', a: 'REPROVADA' } }, 'doc');
await ve('esteira pede desbloqueio → falta desbloqueio', { z: { a: 'AGUARDA DESBLOQ BNF' } }, 'dbq');
await ve('sem esteira → doc', { semE: 1 }, 'doc');
await ve('outro banco → doc', { r: { c6: 0 } }, 'doc');
await ve('B1452 = 0 → como antes', { env: { B1452: '0' } }, 'doc');
// 2ª parte: a linha do tempo da portabilidade ficou com o pedido de documento velho
const DOCL = [[60, 'C6 Autorizador (antes: AND · AGUARDA REFIN · CONCLUÍDO)', 'AND · AGUARDA REFIN · PENDENTE DOCUMENTOS · FULANO DE TAL'], [90, 'New Corban · observação do banco', 'AGUARDA REFIN']], okR = { st: { 1000: 'AGUARDA REFIN', 1001: 'CONSULTA MARGEM' } };
await ve('caso real: linha velha pede documento, esteira não → analisando', { lt: DOCL, r: okR }, 'analise');
await ve('esteira da portabilidade ainda pede → doc', { lt: DOCL, r: okR, x: { f: 'PENDENTE DOCUMENTOS' } }, 'doc');
await ve('portabilidade fora da esteira → como antes', { lt: DOCL, r: okR, x: 0 }, 'doc');
await ve('B1452 = 0 → doc', { lt: DOCL, r: okR, env: { B1452: '0' } }, 'doc');
// B1453: a situação que se repete entra na linha do tempo
const vai = async env9 => { const M = mundo(); Object.assign(M.env, env9 || {}); M.env.DB.batch = async L => { for (const q of L) await q.run(); return []; }; await M.env.KV.put('lt_c6_semente', '1'); for (const f of ['CONCLUÍDO', 'PENDENTE DOCUMENTOS', 'CONCLUÍDO', 'CONCLUÍDO']) { AGORA += 4 * MIN; const P = { [num]: { s: 'AND', a: 'AGUARDA REFIN', f, c: CP, n: 'FULANO DE TAL', d: '' } }; await W.ltC6(M.env, P); await M.env.KV.put('c6_esteira', JSON.stringify({ t: AGORA, p: P })); } return db.prepare('SELECT tx FROM lt WHERE prop = ? ORDER BY t DESC').all(num).map(l => l.tx); };
{ const L = await vai(); T('B1453: a volta entra e é a mais nova; leitura igual não repete', L.length === 3 && /CONCLUÍDO/.test(L[0]) && /PENDENTE/.test(L[1]), L); const Z = await vai({ B1453: '0' }); T('B1453 = 0: como antes', Z.length === 2 && /PENDENTE/.test(Z[0]), Z); }
console.log('teste_b1452: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
