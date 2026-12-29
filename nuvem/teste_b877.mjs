// Teste SEM ENVIO do B877 (régua pré-90: o D-1 não diz "amanhã" quando a data não é amanhã). Dados falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b877.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const src = SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { pre90Varre, PRE90_TX, PRE90_TX1 };\n';
fs.writeFileSync('/tmp/worker_b877_teste.mjs', src); const W = await import('/tmp/worker_b877_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
// ---------- texto ----------
const t1 = W.PRE90_TX1('Maria', 24898, '28/12', 1);
T('X1 diz o dia da semana e a data', /^Maria, na \*segunda-feira \(28\/12\)\* é o dia! 🎉/.test(t1), t1);
T('X2 não diz amanhã', !/amanh/i.test(t1), t1);
T('X3 mantém valor, aprovado para liberar e o combinado do horário', /R\$ 24\.898,00/.test(t1) && /já pode ser liberado/.test(t1) && /Qual o melhor horário para você na segunda-feira\? ⏰$/.test(t1), t1);
T('X4 sem nome e sem valor não quebra', /^Na \*terça-feira \(29\/12\)\* é o dia!/.test(W.PRE90_TX1('', 0, '29/12', 2)) && !/R\$/.test(W.PRE90_TX1('', 0, '29/12', 2)));
T('X5 não pede desbloqueio antes do dia nem manda link', !/desbloque|http|assin/i.test(t1));
T('X6 dia da semana inválido → vazio (a régua fica com o texto de antes)', W.PRE90_TX1('Maria', 1, '28/12', 9) === '');
T('X7 mesmo corpo do texto de antes (só troca o "amanhã")', W.PRE90_TX(1, 'Maria', 24898, '28/12').replace('Maria, amanhã é o dia!', 'Maria, na *segunda-feira (28/12)* é o dia!').replace('para você amanhã?', 'para você na segunda-feira?') === t1, [W.PRE90_TX(1, 'Maria', 24898, '28/12'), t1]);
// ---------- mundo ----------
function mk(envX, props) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const env = Object.assign({ B1199: '0' /* textos de antes; o fluxo novo em teste_b1199 */, B1198: '0' /* texto de antes; dias corridos em teste_b1198 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  globalThis.fetch = async (url, o) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/\/proposals\/(\d+)\/observations/.test(u)) { const id = +u.match(/\/proposals\/(\d+)\//)[1]; return R({ data: (props.find(p => p.id === id) || {}).obs || [] }); }
    if (/\/proposals\/(\d+)(\?|$)/.test(u)) { const id = +u.match(/\/proposals\/(\d+)/)[1]; return R({ data: props.find(p => p.id === id) }); }
    if (/\/proposals\?/.test(u)) return R({ data: props, meta: {} });
    if (/\/conversations\/.*\/messages/.test(u)) return R({ messages: [] });
    return R({}); };
  const wa = () => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'wa_ord'").get() || {}).v || '[]'); } catch (e) { return []; } };
  return { env, wa }; }
const prop = (id, ddb) => ({ id, stage: 'awaiting_formalization', is_duplicate: false, customer: { name: 'MARIA DO TESTE', cpf: '00000000191', phones: [{ area_code: 11, number: '900000' + String(id).slice(-3) }] }, benefit: { benefit_dispatch_date: ddb + 'T00:00:00-03:00' }, proposal: { released_amount: 10000, bank: { name: 'Banco C6' } }, bank_reference: { bank_status: 'PENDENTE', bank_status_description: 'AGUARDA DESBLOQ ENTRANTE', proposal_number: '9' + id }, obs: [{ source: 'API', text: 'AGUARDA DESBLOQ ENTRANTE', created_at: '2026-12-10T10:00:00-03:00' }] });
const RealDate = Date; let AGORA = RealDate.now(); class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } }; globalThis.Date = FakeDate; const fixa = iso => { AGORA = RealDate.parse(iso); delete globalThis.__nc822; };
fixa('2026-12-24T10:00:00-03:00');   // quinta, véspera de Natal; DDB 28/09 → dia 28/12 (segunda): D-1 é HOJE, mas não é amanhã
{ const { env, wa } = mk({}, [prop(501, '2026-09-28')]); const n = await W.pre90Varre(env); const w = wa();
  T('R1 véspera de feriado + fim de semana: D-1 sai com "segunda-feira (28/12)"', n === 1 && w.length === 1 && /na \*segunda-feira \(28\/12\)\* é o dia/.test(w[0].texto) && !/amanh/i.test(w[0].texto), w); }
{ const { env, wa } = mk({ B877: '0' }, [prop(502, '2026-09-28')]); const n = await W.pre90Varre(env); const w = wa();
  T('R2 B877 = 0 → o de antes ("amanhã é o dia", o defeito)', n === 1 && /manhã é o dia/.test(w[0].texto), w); }
fixa('2026-12-18T10:00:00-03:00');   // sexta; DDB 21/09 → 21/12 (segunda)
{ const { env, wa } = mk({}, [prop(503, '2026-09-21')]); const n = await W.pre90Varre(env); const w = wa();
  T('R3 sexta-feira: D-1 sai com "segunda-feira (21/12)"', n === 1 && /na \*segunda-feira \(21\/12\)\* é o dia/.test(w[0].texto) && !/amanh/i.test(w[0].texto), w); }
fixa('2026-12-22T10:00:00-03:00');   // terça; DDB 23/09 → 23/12 (quarta) = amanhã de verdade
{ const { env, wa } = mk({}, [prop(504, '2026-09-23')]); const n = await W.pre90Varre(env); const w = wa();
  T('R4 quando é amanhã de verdade, o texto de antes continua ("amanhã é o dia")', n === 1 && /^Maria, amanhã é o dia!/.test(w[0].texto), w); }
{ const { env, wa } = mk({}, [prop(505, '2026-09-30')]); const n = await W.pre90Varre(env); const w = wa();
  T('R5 os outros dias (D-5) não mudam', n === 1 && /faltam só \*5 dias úteis\*/.test(w[0].texto) && /30\/12/.test(w[0].texto), w); }
globalThis.Date = RealDate;
console.log(`B877: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
