// Teste da B1198 — contagem dos 90 dias (Stefany 29/12/2026 08:52): o cliente lê DIAS CORRIDOS, e o "chegou o dia" só sai no dia
// caso real: data 29/12; no domingo 27/12 o banco virou AVERBE JÁ e a cliente recebeu "chegou o dia" dois dias antes
// uso: TZ=UTC node --no-warnings nuvem/teste_b1198.mjs · código REAL da nuvem com banco e internet de mentira; nomes, telefones e CPF inventados
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8'); const ARQ = '/tmp/worker_b1198_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { pre90Varre, PRE90_TX, PRE90_TX1, corr1198, b1198On, texto1116, dia91Vigia, d91Data };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 700)); } };
// ---------- mundo ----------
function mk(envX, props, opt = {}) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const env = Object.assign({ B1199: '0' /* os textos de 29/12 às 9h em diante estão em teste_b1199 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', D91_VARRE: opt.varre ? '1' : '0', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  globalThis.fetch = async (url, o) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/\/proposals\/(\d+)\/observations/.test(u)) { const id = +u.match(/\/proposals\/(\d+)\//)[1]; return R({ data: (props.find(p => p.id === id) || {}).obs || [] }); }
    if (/\/proposals\/(\d+)(\?|$)/.test(u)) { const id = +u.match(/\/proposals\/(\d+)/)[1]; return R({ data: props.find(p => p.id === id) }); }
    if (/\/proposals\?/.test(u)) return R({ data: props, meta: {} });
    if (/\/conversations\/.*\/messages/.test(u)) return R({ messages: [] });
    return R({}); };
  const wa = () => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'wa_ord'").get() || {}).v || '[]'); } catch (e) { return []; } };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || '', limpa = () => { for (const r of db.prepare("SELECT k FROM kv WHERE k IN ('wa_ord','d91scan_t','dia91_t','d91_t')").all()) db.prepare('DELETE FROM kv WHERE k = ?').run(r.k); }, poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), 9e15);
  return { env, wa, kv, limpa, poe, db }; }
const prop = (id, ddb, sd = 'AGUARDA DESBLOQ ENTRANTE') => ({ id, stage: 'awaiting_formalization', is_duplicate: false, customer: { name: 'MARIA DO TESTE', cpf: '00000000191', phones: [{ area_code: 11, number: '900000' + String(id).slice(-3) }] }, benefit: { benefit_dispatch_date: ddb + 'T00:00:00-03:00' }, proposal: { released_amount: 10000, bank: { name: 'Banco C6' } }, bank_reference: { bank_status: 'PENDENTE', bank_status_description: sd, proposal_number: '9' + id }, obs: [{ source: 'API', text: sd, created_at: '2026-12-10T10:00:00-03:00' }] });
const RealDate = Date; let AGORA = RealDate.now(); class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } }; globalThis.Date = FakeDate; const fixa = iso => { AGORA = RealDate.parse(iso); delete globalThis.__nc822; };

const D = s => RealDate.parse(s + 'T00:00:00-03:00'), dias = tx => ((String(tx).match(/(\d+) dias?\b/) || [])[1]) || '';
// 1. o caso real, dia a dia: DDB 29/09 → 29/12 (terça). Começa 5 dias úteis antes; 25/12 é feriado
const REAL = [['2026-12-18', ''], ['2026-12-19', ''], ['2026-12-21', '8'], ['2026-12-22', '7'], ['2026-12-23', '6'], ['2026-12-24', '5'], ['2026-12-25', ''], ['2026-12-26', ''], ['2026-12-27', '']];
T('1.0 a data certa é 29/12', W.d91Data('2026-09-29') === D('2026-12-29'));
for (const [d, q] of REAL) { fixa(d + 'T10:00:00-03:00'); const { env, wa } = mk({}, [prop(501, '2026-09-29')]); await W.pre90Varre(env); const w = wa(); T('1.' + d.slice(8) + ' ' + (q ? 'diz ' + q + ' dias' : 'não sai nada'), q ? w.length === 1 && dias(w[0].texto) === q && /29\/12/.test(w[0].texto) : w.length === 0, w); T('1.' + d.slice(8) + 'b nunca fala em dia útil', !/[uú]te?i[sl]/i.test(JSON.stringify(w)), w); }
fixa('2026-12-28T10:00:00-03:00'); { const { env, wa } = mk({}, [prop(501, '2026-09-29')]); await W.pre90Varre(env); T('1.28 véspera: "amanhã é o dia"', wa().length === 1 && /^Maria, amanhã é o dia!/.test(wa()[0].texto), wa()); }
// 2. o exemplo dela: 5 dias úteis que são 7 dias
fixa('2026-11-10T10:00:00-03:00'); { const { env, wa } = mk({}, [prop(502, '2026-08-18')]); await W.pre90Varre(env); T('2.1 5 dias úteis antes = "faltam só *7 dias*"', wa().length === 1 && /faltam só \*7 dias\*/.test(wa()[0].texto) && /17\/11/.test(wa()[0].texto), wa()); }
// 3. os textos de cada dia
for (const [n, re] of [[5, /faltam só \*9 dias\*/], [4, /Faltam \*9 dias\* para o dia/], [3, /altam \*9 dias\* para o dia/], [2, /! Faltam \*9 dias\* 🙌/]]) { const x = W.PRE90_TX(n, 'Maria', 1000, '29/12', 9); T('3.' + n + ' diz os dias corridos', re.test(x) && !/[uú]te?i[sl]/i.test(x), x); T('3.' + n + 'b sem a conta, o texto de antes', new RegExp(n + ' dias úteis').test(W.PRE90_TX(n, 'Maria', 1000, '29/12')), W.PRE90_TX(n, 'Maria', 1000, '29/12')); }
T('3.6 1 dia no singular', /faltam só \*1 dia\*/.test(W.PRE90_TX(5, 'Maria', 1000, '29/12', 1)));
T('3.7 conta: hoje → data; data passada ou chave desligada = 0', W.corr1198({}, D('2026-12-29'), D('2026-12-21')) === 8 && W.corr1198({}, D('2026-12-21'), D('2026-12-29')) === 0 && W.corr1198({ B1198: '0' }, D('2026-12-29'), D('2026-12-21')) === 0);
// 4. chave desligada
fixa('2026-12-22T10:00:00-03:00'); { const { env, wa } = mk({ B1198: '0' }, [prop(503, '2026-09-29')]); await W.pre90Varre(env); T('4.1 B1198 = 0: o texto de antes', wa().length === 1 && /4 dias úteis/.test(wa()[0].texto), wa()); }
fixa('2026-12-22T10:00:00-03:00'); { const { env, wa } = mk({ B1116: '0' }, [prop(504, '2026-09-29')]); await W.pre90Varre(env); T('4.2 com a contagem antiga (B1116 = 0) também são dias corridos', wa().length === 1 && dias(wa()[0].texto) === '7', wa()); }
// 5. o resumo das 19h dela
const RES = c => W.texto1116({ P: { 1: 'msg' }, M: [Object.assign({ h: 'x', nm: 'Maria', fone: '5511987650000', fal: 4, dt: '29/12', vl: 1000, k: 1, z: 1 }, c ? { c } : {})] }, {});
T('5.1 dias corridos', /faltam 7 dias, 29\/12/.test(RES(7)) && !/[uú]te/.test(RES(7)), RES(7)); T('5.2 um dia', /falta 1 dia, 29\/12/.test(RES(1)), RES(1)); T('5.3 linha guardada antes da mudança', /faltam 4 dias úteis/.test(RES(0)), RES(0));
// 6. o banco virou AVERBE JÁ no domingo, 2 dias antes: nada sai antes do dia, e no dia sai uma vez
{ fixa('2026-12-27T14:30:00-03:00'); const p = prop(601, '2026-09-29', 'AVERBE JA'), M = mk({}, [p], { varre: 1 }); await W.dia91Vigia(M.env); T('6.1 domingo 27/12: nada', M.wa().length === 0 && !/"cedo"/.test(M.kv('d91_601')), [M.wa(), M.kv('d91_601')]);
  fixa('2026-12-28T09:05:00-03:00'); M.limpa(); await W.dia91Vigia(M.env); T('6.2 segunda 28/12: nem lembrete de desbloqueio', M.wa().length === 0, M.wa());
  M.poe('d91_601', { id: '601', fone: '5511900000601', t: D('2026-12-29'), nm: 'Maria', bn: 'C6', vl: 10000 }); fixa('2026-12-29T06:05:00-03:00'); M.limpa(); await W.dia91Vigia(M.env); T('6.3 terça 29/12, 6h: "chegou o dia", com o vídeo', M.wa().length === 1 && /Chegou o dia!/.test(M.wa()[0].texto) && /mp4/.test(M.wa()[0].texto), M.wa()); }
{ fixa('2026-12-27T14:30:00-03:00'); const M = mk({ D91_CEDO: '1' }, [prop(602, '2026-09-29', 'AVERBE JA')], { varre: 1 }); await W.dia91Vigia(M.env); T('6.4 D91_CEDO = 1: o erro antigo aparece (entra dois dias antes)', /"cedo":1/.test(M.kv('d91_602')), M.kv('d91_602')); }
{ fixa('2026-12-28T10:00:00-03:00'); const M = mk({}, [prop(603, '2026-09-29', 'AVERBE JA')]); await W.pre90Varre(M.env); T('6.5 com o banco em AVERBE JÁ a contagem não fala em desbloquear antes do dia', !/desbloque/i.test(JSON.stringify(M.wa())), M.wa()); }
globalThis.Date = RealDate; console.log('teste_b1198: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
