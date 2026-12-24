// Teste do B862 — proposta velha que nunca andou fica no cadastro como HISTÓRICO ("não assinou", "parada desde"), fora do
// total, em vez de sumir (B860) ou de continuar como "esperando assinatura" (antes).
// uso: TZ=UTC node --no-warnings nuvem/teste_b862.mjs
// Roda o código REAL da nuvem com banco de mentira (node:sqlite) e internet de mentira. Sem cliente real.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 1, 30, 0);   // 23/12/2026 22:30 de Brasília
let AGORA = T0; const H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b862_teste.mjs', SRC.replace('export default {', 'const WORKER862 = {') + '\nexport { cad854, cadMonta854, ZR_CT_854 };\n');
const W = await import('/tmp/worker_b862_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1000)); } };
const CPF = '01234567890', CID = '6b2a00000000000000000862'; let nF = 0; const novoFone = () => '55119700' + String(86200 + (++nF)); const ID = W.ZR_CT_854;
const PP = (num, prod, o = {}) => ({ id: 1, stage: o.stage || 'awaiting_formalization', customer: { cpf: o.cpf || CPF }, proposal: { bank: { name: o.banco || 'FACTA' }, product: { id: prod, name: '' }, covenant: { id: 7000 }, table_name: 'T', released_amount: o.v || 0, financed_amount: 0, installment_amount: o.p || 0, term: o.n == null ? 108 : o.n }, bank_reference: { proposal_number: num }, dates: { created_at: o.cria || '2026-12-22 10:42:00', payment_date: o.pago || '', formalization_date: o.ass || '', cancellation_date: o.canc || '' } });
const data = dias => { const d = new DataReal(T0 - 3 * H - dias * DIA).toISOString(); return d.slice(0, 10) + ' ' + d.slice(11, 19); };
const OP = { ordem: true, valor: true, velha: true, velhaFica: true };

// ───────── A. o montador ─────────
let C = W.cadMonta854([PP('QUA1', 1, { v: 29171.95, p: 691.06, n: 96, banco: 'Quali Banking', cria: data(342) })], {}, T0, OP);
T('A01 novo sem assinatura há 342 dias: a linha fica, como histórico, com o ano na data', /^R\$ 29\.171,95 · 96x R\$ 691,06 · QUALIBANK nº QUA1 · não assinou \(\d\d\/\d\d\/26\)$/.test(C.novo || ''), C);
T('A02 …nunca mais "esperando assinatura"', !/esperando assinatura/.test(C.novo || ''));
T('A03 …e o total não manda pegar esse valor: diz que não há nada em aberto', /^nada em aberto · antigas sem andamento ou canceladas: novo 29\.171,95 · \d\d\/\d\d$/.test(C.total || ''), C.total);
C = W.cadMonta854([PP('1', 1, { v: 29171.95, p: 691.06, cria: data(342) }), PP('2', 12, { v: 1518.71, p: 34.7, cria: data(2) }), PP('3', 10, { v: 0, p: 223.91, banco: 'FACTA', cria: data(2) }), PP('4', 9, { v: 853.11, p: 223.91, banco: 'FACTA', cria: data(2) })], {}, T0, OP);
T('A04 o caso visto no ar: novo velho fica como histórico e o total soma só o aumento e a troca', /não assinou/.test(C.novo) && /^pode pegar R\$ 2\.371,82 \(aumento 1\.518,71 \+ troca 853,11\)/.test(C.total) && !/novo/.test(C.total), C);
T('A05 …e a parcela do total é só a do aumento', /soma R\$ 34,70 na parcela/.test(C.total), C.total);
C = W.cadMonta854([PP('1', 1, { v: 9000, p: 200, cria: data(200) }), PP('2', 1, { v: 4000, p: 90, cria: data(5) })], {}, T0, OP);
T('A06 velha + outra proposta nova do mesmo produto: vale a nova', /^R\$ 4\.000,00 .* esperando assinatura/.test(C.novo) && /^pode pegar R\$ 4\.000,00 \(novo\)/.test(C.total), C);
C = W.cadMonta854([PP('1', 1, { v: 9000, p: 200, cria: data(100) }), PP('2', 1, { v: 3000, p: 70, stage: 'paid', cria: data(250), pago: data(245) })], {}, T0, OP);
T('A07 velha sem assinatura + paga mais antiga: vale a paga (proposta viva vem antes da velha)', /PAGA/.test(C.novo) && /já pagos R\$ 3\.000,00/.test(C.total), C);
C = W.cadMonta854([PP('1', 1, { v: 9000, p: 200, cria: data(100) }), PP('2', 1, { v: 3000, p: 70, stage: 'canceled', cria: data(20), canc: data(19) })], {}, T0, OP);
T('A08 velha sem assinatura + cancelada recente: vale a velha (não cancelada) como histórico', /não assinou/.test(C.novo) && /^R\$ 9\.000,00/.test(C.novo), C);
C = W.cadMonta854([PP('1', 1, { v: 9000, p: 200, stage: 'in_progress', cria: data(200), ass: data(198) })], {}, T0, OP);
const ddmm = dias => { const d = new DataReal(T0 - 3 * H - dias * DIA).toISOString(); return d.slice(8, 10) + '/' + d.slice(5, 7); };
T('A09 assinada e em andamento há 200 dias: "parada desde" a data da ASSINATURA (198 dias), fora do total', C.novo.endsWith('· parada desde ' + ddmm(198)) && ddmm(198) !== ddmm(200) && /^nada em aberto · antigas/.test(C.total), C);
C = W.cadMonta854([PP('1', 1, { v: 9000, p: 200, cria: data(100) })], { novo: { v: 2499.34, p: 56.4, n: 108, b: 'FACTA', t: T0 - 2 * DIA } }, T0, OP);
T('A10 velha + simulação nova: vale a simulação, e a velha aparece em "antes" como não assinada', /^R\$ 2\.499,34 .* simulação \d\d\/\d\d · antes: FACTA nº 1 não assinou/.test(C.novo) && /^pode pegar R\$ 2\.499,34 \(novo\)/.test(C.total), C);
C = W.cadMonta854([PP('10', 10, { v: 0, p: 300, banco: 'Banco C6', cria: data(90) }), PP('11', 9, { v: 2000, p: 300, banco: 'Banco C6', cria: data(90) })], {}, T0, OP);
T('A11 troca sem assinatura há 90 dias: linha da troca como histórico, fora do total', /^troco R\$ 2\.000,00 .* C6 · não assinou \(\d\d\/\d\d\)/.test(C.port || '') && /^nada em aberto · antigas sem andamento ou canceladas: troca 2\.000,00/.test(C.total || ''), C);
C = W.cadMonta854([PP('1', 1, { v: 1000, p: 30, cria: data(59) })], {}, T0, OP);
T('A12 59 dias: ainda é "esperando assinatura" e entra no total', /esperando assinatura/.test(C.novo) && /^pode pegar R\$ 1\.000,00/.test(C.total), C);
C = W.cadMonta854([PP('1', 1, { v: 1000, p: 30, cria: data(61) })], {}, T0, OP);
T('A13 61 dias: já é "não assinou" e sai do total', /não assinou/.test(C.novo) && /^nada em aberto/.test(C.total), C);
C = W.cadMonta854([PP('1', 1, { v: 1000, p: 30, cria: data(61) })], {}, T0, { ordem: true, valor: true, velha: true });
T('A14 sem a opção (B862 = 0): como na B860, a linha velha some', !C.novo && !C.total, C);
C = W.cadMonta854([PP('1', 1, { v: 1000, p: 30, cria: data(61) })], {}, T0, { ordem: true, valor: true, velhaFica: true });
T('A15 com a B860_VELHA desligada: como antes de tudo ("esperando assinatura", no total)', /esperando assinatura/.test(C.novo) && /^pode pegar/.test(C.total), C);
C = W.cadMonta854([PP('1', 1, { v: 3000, p: 70, stage: 'canceled', cria: data(200), canc: data(190) })], {}, T0, OP);
T('A16 só cancelada há mais de 90 dias: a linha continua "cancelada" e o total diz que não há nada em aberto', /cancelada/.test(C.novo) && /^nada em aberto · antigas sem andamento ou canceladas: novo 3\.000,00/.test(C.total), C);
C = W.cadMonta854([PP('1', 1, { v: 3000, p: 70, stage: 'canceled', cria: data(200), canc: data(190) })], {}, T0, { ordem: true, valor: true, velha: true });
T('A17 …e sem a B862 essa linha do total não existe (como era)', /cancelada/.test(C.novo) && !C.total, C);
C = W.cadMonta854([PP('1', 1, { v: 0, p: 0, cria: data(100) })], {}, T0, OP);
T('A18 velha sem valor nenhum: não inventa linha de total', !C.total, C);

// ───────── B. a gravação ─────────
const db = new DatabaseSync(':memory:'); db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 }; for (const t of ['kv', 'cnt', 'f2', 'aum', 'clt']) db.exec('DELETE FROM ' + t); const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { AF: Object.assign({}, o.AF || {}), put: 0, props: o.props || [] };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); const R = (j, st) => new Response(JSON.stringify(j), { status: st || 200, headers: { 'content-type': 'application/json' } });
    if (/^\/api\/v2\/conversations\/chatId\/\d+$/.test(u)) return R({ conversation: { _id: 'c'.repeat(24), contato: CID, departamento: 'd' } }); if (u === '/v2/contacts/' + CID && m === 'PUT') { S.put++; S.AF = JSON.parse(op.body).additionalFields; return R({ ok: true }); } if (u === '/v2/contacts/' + CID) return R({ contact: { _id: CID, additionalFields: S.AF } });
    if (/proposals\?search/.test(u)) return R({ data: S.props }); return R({ data: [], messages: [] }); };
  return { env, S }; }
const VELHA = 'R$ 29.171,95 · 96x R$ 691,06 · QUALIBANK nº QUA1 · esperando assinatura (15/01)', TOTV = 'pode pegar R$ 31.543,77 (novo 29.171,95 + aumento 1.518,71 + troca 853,11) · soma R$ 725,76 na parcela · troca/refin não somam · 23/12';
let F = novoFone(); let M = mundo({ AF: { [ID.novo]: VELHA, [ID.total]: TOTV }, props: [PP('QUA1', 1, { v: 29171.95, p: 691.06, n: 96, banco: 'Quali Banking', cria: data(342) }), PP('2', 12, { v: 1518.71, p: 34.7, cria: data(2) })] }); let r = await W.cad854(M.env, F, CPF, null);
T('B01 contato que já tinha a linha velha escrita: ela é TROCADA pela de histórico', /^gravou/.test(r) && /não assinou \(\d\d\/\d\d\/26\)$/.test(M.S.AF[ID.novo]) && M.S.AF[ID.novo] !== VELHA, { r, af: M.S.AF });
T('B02 …e o total é reescrito sem o valor velho', /^pode pegar R\$ 1\.518,71 \(aumento\)/.test(M.S.AF[ID.total]), M.S.AF[ID.total]);
F = novoFone(); M = mundo({ AF: { [ID.novo]: VELHA, [ID.total]: TOTV }, props: [PP('QUA1', 1, { v: 29171.95, p: 691.06, n: 96, banco: 'Quali Banking', cria: data(342) })] }); r = await W.cad854(M.env, F, CPF, null);
T('B03 cliente só com a proposta velha: o total antigo não fica valendo', /^nada em aberto · antigas sem andamento ou canceladas: novo 29\.171,95/.test(M.S.AF[ID.total]), M.S.AF);
F = novoFone(); M = mundo({ env: { B862: '0' }, AF: { [ID.novo]: VELHA }, props: [PP('QUA1', 1, { v: 29171.95, p: 691.06, n: 96, banco: 'Quali Banking', cria: data(342) }), PP('2', 12, { v: 1518.71, p: 34.7, cria: data(2) })] }); r = await W.cad854(M.env, F, CPF, null);
T('B04 B862 = 0: como na B860 (a linha velha não é reescrita)', M.S.AF[ID.novo] === VELHA && /^pode pegar R\$ 1\.518,71 \(aumento\)/.test(M.S.AF[ID.total]), M.S.AF);
F = novoFone(); M = mundo({ env: { B860_VELHA: '0' }, props: [PP('QUA1', 1, { v: 29171.95, p: 691.06, n: 96, banco: 'Quali Banking', cria: data(342) })] }); r = await W.cad854(M.env, F, CPF, null);
T('B05 B860_VELHA = 0: volta ao de antes de tudo', /esperando assinatura \(\d\d\/\d\d\)$/.test(M.S.AF[ID.novo]) && /^pode pegar R\$ 29\.171,95/.test(M.S.AF[ID.total]), M.S.AF);
T('B06 nenhuma linha passa de 140 caracteres', Object.values(W.cadMonta854([PP('QUA0001607181', 1, { v: 129171.95, p: 2691.06, n: 96, banco: 'Quali Banking', cria: data(342) }), PP('2', 12, { v: 11518.71, p: 234.7, cria: data(100) }), PP('3', 2, { v: 15000, p: 400, cria: data(80) }), PP('4', 13, { v: 14000, p: 380, n: 24, cria: data(70) })], {}, T0, OP)).every(x => x.length <= 140));

console.log('B862: ' + ok + ' certos · ' + er + ' errados'); if (er) process.exit(1);
