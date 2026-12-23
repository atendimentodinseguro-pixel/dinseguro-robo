// Teste SEM ENVIO do B797 (cesta: assinou parte da oferta → o agente oferece o resto com força). Dados falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b797.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const src = SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { cesta797Varre, cesta797Resto, cesta797Assinou, cesta797Motivo };\n';
fs.writeFileSync('/tmp/worker_b797_teste.mjs', src); const W = await import('/tmp/worker_b797_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const RealDate = Date; let AGORA = RealDate.parse('2026-12-23T10:00:00-03:00'); class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } }; globalThis.Date = FakeDate; const fixa = iso => { AGORA = RealDate.parse(iso); };
const ofe = (quer, t) => ({ itens: [{ n: 1, tipo: 'port', origem: 'Mercantil', valor: 1900 }, { n: 2, tipo: 'port', origem: 'Mercantil', valor: 600 }, { n: 3, tipo: 'aumento', valor: 3268 }], quer, t: t || RealDate.parse('2026-12-22T20:00:00-03:00'), tQuer: RealDate.parse('2026-12-22T20:06:00-03:00') });
// funções puras
T('P1 resto = o aumento', JSON.stringify(W.cesta797Resto(ofe([1, 2])).map(y => y.n)) === '[3]');
T('P2 sem escolha ainda → sem resto (é outra régua)', W.cesta797Resto(ofe(undefined)).length === 0);
T('P3 escolheu tudo → sem resto', W.cesta797Resto(ofe([1, 2, 3])).length === 0);
const L = st => [{ id: 1, stage: 'awaiting_formalization', bank_reference: { bank_status: st }, dates: { created_at: '2026-12-22 20:30:00' } }];
T('A1 ANDAMENTO = assinou', W.cesta797Assinou(L('ANDAMENTO'), 0));
T('A2 PENDENTE (averbe já) = assinou', W.cesta797Assinou(L('PENDENTE'), 0));
T('A3 PENDENTE FORMALIZACAO = não assinou', !W.cesta797Assinou(L('PENDENTE FORMALIZACAO'), 0));
T('A4 proposta antiga (antes da oferta) não conta', !W.cesta797Assinou(L('ANDAMENTO'), RealDate.parse('2026-12-22T23:00:00-03:00')));
T('A5 in_progress conta', W.cesta797Assinou([{ stage: 'in_progress', bank_reference: {}, dates: {} }], 0));
const mo = W.cesta797Motivo(ofe([1, 2]), W.cesta797Resto(ofe([1, 2])), 1);
T('M1 motivo fala do que assinou, do resto e pede o SIM', /JÁ ASSINOU/.test(mo) && /aumento do INSS a partir de R\$ 3\.268,00/.test(mo) && /SIM/.test(mo) && /tentativa 1 de 3/.test(mo), mo);
// mundo
function mk(envX, P, opt = {}) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(P.fone, 'ofer', 0, JSON.stringify(P));
  const M = { agente: [] };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  globalThis.fetch = async (url, o) => { const u = String(url); const R = j => new Response(JSON.stringify(j), { status: 200, headers: { 'content-type': 'application/json' } });
    if (/\/proposals\?search=/.test(u)) return R({ data: opt.props || L('ANDAMENTO') });
    if (/\/conversations\/chatId\//.test(u)) return R(opt.conv === null ? {} : { conversation: opt.conv || { _id: 'cv1', sessionId: 's', status: 'open' } });
    if (/\/conversations\/.*\/messages/.test(u) && !(o && o.method === 'POST')) return R({ messages: opt.msgs || [{ autor: 'usuario', createdAt: new RealDate(AGORA - 13 * 3600000).toISOString(), mensagem: { type: 'text', mensagem: 'Combinado' } }] });
    if (/anthropic|claude|agente|\/v1\/messages/i.test(u) || (o && o.body && /CESTA \(B797/.test(String(o.body)))) { M.agente.push(String(o && o.body || '')); return R({ ok: 1, content: [{ type: 'text', text: 'ok' }] }); }
    return R({}); };
  return { db, env, M }; }
const P0 = { fone: '5500000000001', cpf: '00000000191', nome: 'Maria Teste', conv: 'cv1', oferta: ofe([1, 2]) };
const chamou = (db) => db.prepare("SELECT n FROM cnt WHERE k = 'b797_cesta'").get();
{ const { env, db } = mk({}, P0); const n = await W.cesta797Varre(env); T('R1 assinou as trocas, falta o aumento, janela aberta → agente chamado (tentativa 1)', n === 1 && chamou(db) && JSON.parse(db.prepare("SELECT v FROM kv WHERE k = 'cesta797_5500000000001'").get().v).n === 1, { n });
  db.prepare("DELETE FROM kv WHERE k = 'cesta797_t'").run(); const n2 = await W.cesta797Varre(env); T('R2 mesmo dia não repete (≥ 20 h)', n2 === 0);
  fixa('2026-12-24T10:00:00-03:00'); db.prepare("DELETE FROM kv WHERE k = 'cesta797_t'").run(); const n3 = await W.cesta797Varre(env); T('R3 no dia seguinte, tentativa 2 (janela ainda aberta no mundo de teste)', n3 === 1 && JSON.parse(db.prepare("SELECT v FROM kv WHERE k = 'cesta797_5500000000001'").get().v).n === 2);
  fixa('2026-12-25T10:00:00-03:00'); db.prepare("DELETE FROM kv WHERE k = 'cesta797_t'").run(); await W.cesta797Varre(env); fixa('2026-12-26T10:00:00-03:00'); db.prepare("DELETE FROM kv WHERE k = 'cesta797_t'").run(); const n5 = await W.cesta797Varre(env); T('R4 no máximo 3 tentativas', n5 === 0 && JSON.parse(db.prepare("SELECT v FROM kv WHERE k = 'cesta797_5500000000001'").get().v).n === 3); fixa('2026-12-23T10:00:00-03:00'); }
{ const { env, db } = mk({}, P0, { props: L('PENDENTE FORMALIZACAO') }); const n = await W.cesta797Varre(env); T('R5 ainda não assinou → não chama (o convite do TUDO já saiu na escolha)', n === 0 && !chamou(db)); }
{ const { env, db } = mk({}, Object.assign({}, P0, { oferta: ofe([1, 2, 3]) })); const n = await W.cesta797Varre(env); T('R6 escolheu tudo → nada a fazer', n === 0); }
{ const { env, db } = mk({}, P0, { msgs: [{ autor: 'usuario', createdAt: new RealDate(AGORA - 30 * 3600000).toISOString(), mensagem: { type: 'text', mensagem: 'ok' } }] }); const n = await W.cesta797Varre(env); T('R7 janela do Zap fechada → não manda (espera o cliente escrever)', n === 0 && !chamou(db) && JSON.parse(db.prepare("SELECT v FROM kv WHERE k = 'cesta797_5500000000001'").get().v).jan > 0); }
{ const { env } = mk({ B797: '0' }, P0); T('R8 chave B797 = 0 desliga', (await W.cesta797Varre(env)) === 0); }
fixa('2026-12-23T20:30:00-03:00'); { const { env } = mk({}, P0); T('R9 depois das 20h não chama', (await W.cesta797Varre(env)) === 0); } fixa('2026-12-23T10:00:00-03:00');
{ const { env } = mk({}, Object.assign({}, P0, { oferta: Object.assign(ofe([1]), { itens: [{ n: 1, tipo: 'port', valor: 1900 }, { n: 2, tipo: 'port', valor: 100 }] }) })); T('R10 o que falta vale menos de R$ 300 → não insiste', (await W.cesta797Varre(env)) === 0); }
{ const { env } = mk({}, Object.assign({}, P0, { oferta: ofe([1, 2], RealDate.parse('2026-12-01T10:00:00-03:00')) })); T('R11 oferta com mais de 15 dias → não insiste', (await W.cesta797Varre(env)) === 0); }
T('C1 contexto do agente leva a instrução da cesta incompleta', /CESTA INCOMPLETA \(B797/.test(SRC));
T('C2 roda no relógio', /try \{ await pre90Varre\(env\); \} catch \(e\) \{\} try \{ await cesta797Varre\(env\); \} catch \(e\) \{\}/.test(SRC));
globalThis.Date = RealDate;
console.log(`B797: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
