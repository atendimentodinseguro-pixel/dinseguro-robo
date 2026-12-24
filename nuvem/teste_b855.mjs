// Teste do B855 — acerto da B854: registro de aumento ou de CLT regravado sem mudança não põe o cliente de novo na fila do
// cadastro por produto (a fila lia o New Corban sem parar para concluir "nada mudou").
// uso: TZ=UTC node --no-warnings nuvem/teste_b855.mjs
// Roda o código REAL da nuvem com banco de mentira (node:sqlite). Sem cliente real: telefones e CPFs inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 0, 30, 0); let AGORA = T0; const MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b855_teste.mjs', SRC.replace('export default {', 'const WORKER855 = {') + '\nexport { cadPoe854, cadRoda854, aumPoe, cltPoe, cadMonta854, cad854, ZR_CT_854 };\n');
const W = await import('/tmp/worker_b855_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const CPF = '01234567890'; let nF = 0; const novoFone = () => '55119700' + String(85500 + (++nF));
const db = new DatabaseSync(':memory:'); db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { AGORA = T0; for (const t of ['kv', 'cnt', 'f2']) db.exec('DELETE FROM ' + t); for (const t of ['aum', 'clt']) { try { db.exec('DELETE FROM ' + t); } catch (e) {} } const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  globalThis.fetch = async () => new Response(JSON.stringify({ data: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
  const fila = () => db.prepare("SELECT k, v FROM kv WHERE k LIKE 'cadq854:%'").all().map(x => Object.assign({ k: x.k }, JSON.parse(x.v)));
  const esvazia = () => db.exec("DELETE FROM kv WHERE k LIKE 'cadq854:%'"); const marcas = () => db.prepare("SELECT k, v FROM kv WHERE k LIKE 'cade854:%'").all();
  return { env, fila, esvazia, marcas }; }
const AUM = (f, o = {}) => Object.assign({ fone: f, cpf: CPF, st: 'link', prox: 0, libOf: '1.200,00', parcOf: '30,00', proposta: '980000003', banco: 'FACTA' }, o);

let M = mundo(); let F = novoFone(); await W.aumPoe(M.env, AUM(F));
T('A01 aumento com proposta, primeira gravação: entra na fila e a marca do estado fica guardada', M.fila().length === 1 && M.marcas().length === 1 && M.marcas()[0].k === 'cade854:' + F + ':aum' && M.marcas()[0].v === 'aum|link|980000003|1.200,00|30,00', { f: M.fila(), m: M.marcas() });
M.esvazia(); AGORA += 6 * MIN; await W.aumPoe(M.env, AUM(F)); AGORA += 6 * MIN; await W.aumPoe(M.env, AUM(F)); AGORA += 60 * MIN; await W.aumPoe(M.env, AUM(F, { prox: 123, lemb: 2 }));
T('A02 o mesmo registro regravado depois (lembrete, vigia), sem mudar fase, proposta nem oferta: NÃO volta para a fila', M.fila().length === 0, M.fila());
AGORA += 6 * MIN; await W.aumPoe(M.env, AUM(F, { st: 'ass' })); T('A03 mudou a fase (assinou): entra de novo', M.fila().length === 1, M.fila());
M.esvazia(); AGORA += 6 * MIN; await W.aumPoe(M.env, AUM(F, { st: 'ass' })); T('A04 …e regravado igual não entra outra vez', M.fila().length === 0, M.fila());
AGORA += 6 * MIN; await W.aumPoe(M.env, AUM(F, { st: 'ass', proposta: '980000009' })); T('A05 mudou a proposta: entra', M.fila().length === 1, M.fila());
M = mundo(); F = novoFone(); await W.aumPoe(M.env, AUM(F, { st: 'of', proposta: undefined })); const n1 = M.fila().length; M.esvazia(); AGORA += 6 * MIN; await W.aumPoe(M.env, AUM(F, { st: 'of', proposta: undefined, libOf: '1.500,00' }));
T('A06 oferta nova de aumento (valor mudou): entra de novo, com a oferta', n1 === 1 && M.fila().length === 1 && M.fila()[0].s.aumento.v === 1500, M.fila());
M = mundo(); F = novoFone(); await W.cltPoe(M.env, { fone: F, cpf: CPF, st: 'dig', prox: 0, dig: { t: T0 } }); M.esvazia(); AGORA += 6 * MIN; await W.cltPoe(M.env, { fone: F, cpf: CPF, st: 'dig', prox: 5, dig: { t: T0 } }); const n2 = M.fila().length; AGORA += 6 * MIN; await W.cltPoe(M.env, { fone: F, cpf: CPF, st: 'fim', prox: 0, dig: { t: T0 } });
T('A07 CLT: regravado igual não volta para a fila; mudou a fase, volta', n2 === 0 && M.fila().length === 1 && M.marcas().some(x => x.k === 'cade854:' + F + ':clt'), { n2, f: M.fila() });
M = mundo(); F = novoFone(); await W.aumPoe(M.env, AUM(F)); M.esvazia(); AGORA += 6 * MIN; await W.cltPoe(M.env, { fone: F, cpf: CPF, st: 'dig', prox: 0, dig: { t: T0 } });
T('A08 o mesmo telefone no aumento e no CLT: cada um tem a sua marca', M.fila().length === 1 && M.marcas().length === 2, M.marcas());
// os fatos não mudam
M = mundo(); F = novoFone(); await W.cadPoe854(M.env, F, CPF, null); M.esvazia(); AGORA += 6 * MIN; await W.cadPoe854(M.env, F, CPF, null);
T('B01 fato (link, assinou, pago, mudança de fase da troca): sempre entra, sem marca guardada', M.fila().length === 1 && M.marcas().length === 0, M.marcas());
M = mundo(); F = novoFone(); await W.cadPoe854(M.env, F, CPF, { novo: { v: 1000, p: 30, n: 84, b: 'C6', t: T0 } }); M.esvazia(); AGORA += 6 * MIN; await W.cadPoe854(M.env, F, CPF, { novo: { v: 1000, p: 30, n: 84, b: 'C6', t: T0 } });
T('B02 simulação enviada de novo: entra de novo (é fato)', M.fila().length === 1, M.fila());
M = mundo({ env: { B855: '0' } }); F = novoFone(); await W.aumPoe(M.env, AUM(F)); M.esvazia(); AGORA += 6 * MIN; await W.aumPoe(M.env, AUM(F));
T('B03 B855 = 0: como era na B854 (regravação recoloca na fila; sem marca)', M.fila().length === 1 && M.marcas().length === 0, { f: M.fila(), m: M.marcas() });
M = mundo(); F = novoFone(); await W.aumPoe(M.env, AUM(F)); await W.aumPoe(M.env, AUM(F)); T('B04 duas gravações seguidas: uma entrada só', M.fila().length === 1, M.fila());
// ───────── C. linha da portabilidade: situação antes dos números ─────────
const PP = (num, prod, o = {}) => ({ id: 1, stage: o.stage || 'awaiting_formalization', customer: { cpf: CPF }, proposal: { bank: { name: o.banco || 'Quali Banking' }, product: { id: prod, name: '' }, covenant: { id: 7000 }, table_name: 'T', released_amount: o.v || 0, financed_amount: o.fin || 0, installment_amount: o.p || 0, term: 108 }, bank_reference: { proposal_number: num }, dates: { created_at: '2026-12-23 19:45:00' } });
const QUATRO = [PP('QUA0000000001', 14, { fin: 30000, p: 400 }), PP('QUA0000000002', 15, { v: 9000.5, p: 500 }), PP('QUA0000000003', 14, { fin: 20000, p: 300 }), PP('QUA0000000004', 15, { v: 6631.38, p: 393.63 })];
let C = W.cadMonta854(QUATRO, null, T0, { ordem: true });
T('C01 quatro propostas do Quali: a situação aparece inteira (antes era cortada); os números entram inteiros até caber e o resto vira +N', C.port === 'troco R$ 15.631,88 · parcela R$ 893,63 no lugar da que já paga · QUALIBANK · esperando assinatura (23/12) · nº QUA0000000001 +3' && C.port.length <= 140, [C.port.length, C.port]);
C = W.cadMonta854(QUATRO.map((x, i) => Object.assign({}, x, { bank_reference: { proposal_number: '98000000' + i } })), null, T0, { ordem: true });
T('C01b números mais curtos (C6): cabem dois inteiros e o resto vira +2', /· esperando assinatura \(23\/12\) · nº 980000000\/980000001 \+2$/.test(C.port) && C.port.length <= 140, [C.port.length, C.port]);
C = W.cadMonta854([PP('980000000', 3, { fin: 30000, p: 400, banco: 'Banco C6' }), PP('980000001', 9, { v: 900.5, p: 400, banco: 'Banco C6' })], null, T0, { ordem: true });
T('C01c troca comum (2 propostas do C6): tudo cabe, sem +N', C.port === 'troco R$ 900,50 · parcela R$ 400,00 no lugar da que já paga · C6 · esperando assinatura (23/12) · nº 980000000/980000001', [C.port.length, C.port]);
C = W.cadMonta854(QUATRO.slice(0, 2), null, T0, { ordem: true });
T('C02 duas propostas: banco · situação · números, sem corte', C.port === 'troco R$ 9.000,50 · parcela R$ 500,00 no lugar da que já paga · QUALIBANK · esperando assinatura (23/12) · nº QUA0000000001/QUA0000000002', C.port);
C = W.cadMonta854(QUATRO, null, T0);
T('C03 sem a opção (B855 = 0): a ordem de antes', /· QUALIBANK nº QUA0000000001\/QUA0000000002\/QUA0000000003\/QUA0000000004 · espe$/.test(C.port), C.port);
{ const Mx = mundo(); let af = {}; globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); const R = j => new Response(JSON.stringify(j), { status: 200, headers: { 'content-type': 'application/json' } }); if (/chatId/.test(u)) return R({ conversation: { _id: 'c'.repeat(24), contato: 'a'.repeat(24), departamento: 'd' } }); if (/\/v2\/contacts\//.test(u) && m === 'PUT') { af = JSON.parse(op.body).additionalFields; return R({ ok: true }); } if (/\/v2\/contacts\//.test(u)) return R({ contact: { _id: 'a'.repeat(24), additionalFields: af } }); if (/proposals\?search/.test(u)) return R({ data: QUATRO }); return R({ data: [], messages: [] }); };
  const r1 = await W.cad854(Mx.env, novoFone(), CPF, null); T('C04 a gravação no contato usa a ordem nova', /^gravou/.test(r1) && /· QUALIBANK · esperando assinatura \(23\/12\) · nº QUA/.test(af[W.ZR_CT_854.port]), { r1, af });
  af = {}; const r2 = await W.cad854(Object.assign({}, Mx.env, { B855: '0' }), novoFone(), CPF, null); T('C05 com B855 = 0 a gravação usa a ordem de antes', /^gravou/.test(r2) && /· QUALIBANK nº QUA0000000001\//.test(af[W.ZR_CT_854.port]), { r2, af }); }
console.log('B855: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
