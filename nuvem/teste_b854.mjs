// Teste do B854 — cadastro do contato (Zap) dividido por produto: uma linha por produto (novo, aumento, portabilidade, refin,
// CLT, FGTS) e o total do que o cliente pode pegar, montados das propostas do CPF no New Corban e da última simulação/oferta.
// uso: TZ=UTC node --no-warnings nuvem/teste_b854.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPFs e números de proposta inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 0, 30, 0);   // quarta 23/12/2026, 21:30 de Brasília
let AGORA = T0; const MIN = 60000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b854_teste.mjs', SRC.replace('export default {', 'const WORKER854 = {') + '\nexport { cadProd854, cadMonta854, cadPoe854, cad854, cadRoda854, b854On, ZR_CT_854, ZR_CT_741, zrCampos741, aumPoe, cltPoe, JOBF };\n');
const W = await import('/tmp/worker_b854_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1200)); } };
const CPF = '01234567890', CONV = '6b2b00000000000000000854', CID = '6b2a00000000000000000854';
let nFone = 0; const novoFone = () => '55119700' + String(85400 + (++nFone));   // um telefone por cenário (a fila tem memória curta por telefone)
// proposta do New Corban de mentira
const P = (num, prod, o = {}) => ({ id: +num - 970000000, stage: o.stage || 'awaiting_formalization', customer: { cpf: o.cpf || CPF, name: 'CLIENTE DO TESTE' },
  proposal: { bank: { id: 626, name: o.banco || 'Banco C6' }, product: typeof prod === 'number' ? { id: prod, name: o.pnome || '' } : { id: 0, name: prod }, covenant: { id: o.conv || 7000 }, table_name: o.tab || 'TABELA', released_amount: o.v == null ? 8504.4 : o.v, financed_amount: o.fin || 0, installment_amount: o.p == null ? 203.21 : o.p, term: o.n == null ? 108 : o.n },
  bank_reference: { proposal_number: num }, dates: { created_at: o.cria || '2026-12-23 10:30:00', cancellation_date: o.canc || null, payment_date: o.pago || null, formalization_date: o.form || null } });
const M = (L, sim) => W.cadMonta854(L, sim || null, T0);

// ───────── A. que produto é ─────────
const prods = [[1, '', 7000, 'novo'], [12, '', 7000, 'aumento'], [2, '', 7000, 'refin'], [2, '', 54451, 'clt'], [2, '', 100000, 'fgts'], [3, '', 7000, 'port'], [10, '', 7000, 'port'], [14, '', 7000, 'port'], [9, '', 7000, 'port'], [15, '', 7000, 'port'], [13, '', 54451, 'clt'], [760, '', 54451, 'clt'], [7, '', 100000, 'fgts'], [5, '', 7000, ''], [4, '', 7000, ''], [6, '', 7000, ''], [0, 'Margem Livre', 7000, 'novo'], [0, 'Crédito do Trabalhador', 54451, 'clt'], [0, 'Portabilidade Múltipla', 7000, 'port'], [0, 'Refin da Port', 7000, 'port'], [0, 'Refinanciamento', 7000, 'refin'], [0, 'FGTS', 100000, 'fgts'], [0, 'Cartão com Saque', 7000, ''], [0, '', 7000, '']];
const errP = prods.filter(([id, nm, cv, quer]) => W.cadProd854(P('980000001', id || nm, { conv: cv, pnome: nm })) !== quer);
T('A01 produto do New Corban → produto do cadastro (' + prods.length + ' casos; cartão fica fora)', errP.length === 0, errP);
T('A02 aumento reconhecido pelo nome da tabela (produto Margem Livre)', W.cadProd854(P('980000001', 1, { tab: 'AUMENTO - INSS 1,85' })) === 'aumento' && W.cadProd854(P('980000001', 1, { tab: 'INSS NORMAL' })) === 'novo');

// ───────── B. as linhas ─────────
let C = M([P('980000001', 1)]);
T('B01 novo esperando assinatura: valor · prazo e parcela · banco e nº · situação com a data', C.novo === 'R$ 8.504,40 · 108x R$ 203,21 · C6 nº 980000001 · esperando assinatura (23/12)', C);
T('B02 um produto só: total = ele, com o que soma na parcela do benefício', C.total === 'pode pegar R$ 8.504,40 (novo) · soma R$ 203,21 na parcela do benefício · 23/12' && Object.keys(C).sort().join() === 'novo,total', C);
C = M([P('980000001', 1, { stage: 'in_progress', form: '2026-12-22 15:00:00' })]); T('B03 assinada: data da assinatura', C.novo === 'R$ 8.504,40 · 108x R$ 203,21 · C6 nº 980000001 · assinada 22/12', C);
C = M([P('980000001', 1, { stage: 'paid', pago: '2026-12-20 09:00:00', banco: 'Banco FACTA' })]); T('B04 paga: data do pagamento; não conta no "pode pegar"', C.novo === 'R$ 8.504,40 · 108x R$ 203,21 · FACTA nº 980000001 · PAGA 20/12' && C.total === 'nada em aberto · já pagos R$ 8.504,40 (novo) · 23/12', C);
C = M([P('980000001', 1, { stage: 'canceled', canc: '2026-12-21 09:00:00' })]); T('B05 cancelada há pouco: aparece com a data e ainda conta como valor que ele pode pegar', C.novo === 'R$ 8.504,40 · 108x R$ 203,21 · C6 nº 980000001 · cancelada 21/12' && /^pode pegar R\$ 8\.504,40 \(novo\)/.test(C.total), C);
C = M([P('980000001', 1, { stage: 'canceled', cria: '2026-08-01 10:00:00', canc: '2026-08-10 09:00:00' })]); T('B06 cancelada há mais de 90 dias: a linha fica, o total não conta', /cancelada 10\/08$/.test(C.novo) && !C.total, C);
C = M([P('980000001', 1, { v: 5000, cria: '2026-12-20 10:00:00' }), P('980000002', 1, { v: 9000, stage: 'canceled', cria: '2026-12-22 10:00:00', canc: '2026-12-22 18:00:00' })]);
T('B07 vale a mais nova que NÃO foi cancelada', /^R\$ 5\.000,00 .* nº 980000001 · esperando assinatura \(20\/12\)$/.test(C.novo), C);
C = M([P('980000001', 1, { v: 5000, stage: 'canceled', cria: '2026-12-20 10:00:00', canc: '2026-12-20 11:00:00' }), P('980000002', 1, { v: 9000, stage: 'canceled', cria: '2026-12-22 10:00:00', canc: '2026-12-22 18:00:00' })]);
T('B08 todas canceladas: a cancelada mais nova', /^R\$ 9\.000,00 .* nº 980000002 · cancelada 22\/12$/.test(C.novo), C);
// simulação
const SIM = { novo: { v: 12000, p: 290.5, n: 96, b: 'facta', t: T0 - 10 * MIN } };
C = M([], SIM); T('B09 só simulação (sem proposta): valor, parcela, banco e a data', C.novo === 'R$ 12.000,00 · 96x R$ 290,50 · FACTA · simulação 23/12' && /^pode pegar R\$ 12\.000,00 \(novo\) · soma R\$ 290,50/.test(C.total), C);
C = M([P('980000001', 1, { cria: '2026-12-20 10:00:00', stage: 'canceled', canc: '2026-12-21 10:00:00' })], SIM);
T('B10 simulação mais nova que a proposta: vale a simulação e a proposta fica como "antes"', C.novo === 'R$ 12.000,00 · 96x R$ 290,50 · FACTA · simulação 23/12 · antes: C6 nº 980000001 cancelada 21/12' && /^pode pegar R\$ 12\.000,00/.test(C.total), C);
C = M([P('980000001', 1, { cria: '2026-12-23 21:25:00' })], SIM); T('B11 proposta mais nova que a simulação: vale a proposta', /nº 980000001 · esperando assinatura/.test(C.novo) && !/simulação/.test(C.novo), C);
C = M([], { novo: { v: '8.504,40', p: '203,21', n: 108, b: 'C6', t: T0 } }); T('B12 valores escritos como texto brasileiro são lidos certo', /^R\$ 8\.504,40 · 108x R\$ 203,21 · C6 · simulação/.test(C.novo), C);
// aumento
C = M([P('980000003', 12, { v: 1200, p: 30, n: 84, banco: 'Banco FACTA' })]); T('B13 aumento: linha própria', C.aumento === 'R$ 1.200,00 · 84x R$ 30,00 · FACTA nº 980000003 · esperando assinatura (23/12)' && !C.novo, C);
C = M([], { aumento: { v: '1.200,00', p: '30,00', n: 84, b: 'FACTA', t: T0 - 5 * MIN } }); T('B14 oferta de aumento sem proposta', C.aumento === 'R$ 1.200,00 · 84x R$ 30,00 · FACTA · oferta 23/12', C);
// portabilidade
C = M([P('980000010', 3, { v: 0, fin: 20000, p: 350, n: 96 }), P('980000011', 9, { v: 3000, p: 350, n: 96 })]);
T('B15 portabilidade com troco: troco do refin da port, parcela no lugar da que já paga, as duas propostas', C.port === 'troco R$ 3.000,00 · parcela R$ 350,00 no lugar da que já paga · C6 nº 980000010/980000011 · esperando assinatura (23/12)', C);
T('B16 a troca entra no total, mas não soma na parcela do benefício', C.total === 'pode pegar R$ 3.000,00 (troca) · troca/refin no lugar das parcelas que já paga · 23/12', C);
C = M([P('980000010', 3, { v: 0, fin: 20000, p: 350, n: 96 })]); T('B17 portabilidade sem refin: sem troco, com o saldo', C.port === 'sem troco (saldo R$ 20.000,00) · parcela R$ 350,00 no lugar da que já paga · C6 nº 980000010 · esperando assinatura (23/12)' && !C.total, C);
C = M([P('980000010', 3, { v: 0, fin: 20000, p: 350, stage: 'in_progress', form: '2026-12-22 10:00:00' }), P('980000011', 9, { v: 3000, p: 350, stage: 'in_progress', form: '2026-12-22 10:00:00' }), P('980000020', 3, { v: 0, fin: 9000, p: 150, cria: '2026-11-01 10:00:00', stage: 'canceled', canc: '2026-11-05 10:00:00' }), P('980000021', 9, { v: 700, p: 150, cria: '2026-11-01 10:00:00', stage: 'canceled', canc: '2026-11-05 10:00:00' })]);
T('B18 duas trocas em datas diferentes: vale a mais nova não cancelada, sem misturar com a antiga', C.port === 'troco R$ 3.000,00 · parcela R$ 350,00 no lugar da que já paga · C6 nº 980000010/980000011 · assinada 22/12', C);
C = M([P('980000010', 3, { v: 0, fin: 20000, p: 350, stage: 'paid', pago: '2026-12-22 10:00:00' }), P('980000011', 9, { v: 3000, p: 350, stage: 'paid', pago: '2026-12-22 10:00:00' })]);
T('B19 troca toda paga: fora do "pode pegar"', /PAGA 22\/12$/.test(C.port) && C.total === 'nada em aberto · já pagos R$ 3.000,00 (troca) · 23/12', C);
C = M([P('980000010', 3, { v: 0, fin: 20000, p: 350, stage: 'paid', pago: '2026-12-22 10:00:00' }), P('980000011', 9, { v: 3000, p: 350, stage: 'in_progress', form: '2026-12-20 10:00:00' })]);
T('B19b saldo da portabilidade pago e o refin (troco) ainda em andamento: o troco continua em aberto', /^pode pegar R\$ 3\.000,00 \(troca\)/.test(C.total), C);
C = M([P('980000010', 14, { v: 0, fin: 20000, p: 350 }), P('980000011', 15, { v: 1000, p: 200 }), P('980000012', 15, { v: 2500, p: 150 })]);
T('B20 portabilidade múltipla: soma os trocos e as parcelas dos refins', /^troco R\$ 3\.500,00 · parcela R\$ 350,00 no lugar da que já paga · C6 nº 980000010\/980000011\/980000012/.test(C.port), C);
// refin puro, CLT, FGTS, cartão
C = M([P('980000030', 2, { v: 2200, p: 410, n: 96 })]); T('B21 refinanciamento puro: linha própria; no total não soma na parcela', C.refin === 'R$ 2.200,00 · 96x R$ 410,00 · C6 nº 980000030 · esperando assinatura (23/12)' && C.total === 'pode pegar R$ 2.200,00 (refin) · troca/refin no lugar das parcelas que já paga · 23/12', C);
C = M([P('980000040', 13, { v: 4000, p: 380, n: 24, conv: 54451, banco: 'Banco FACTA' }), P('980000041', 7, { v: 1500, p: 412.3, n: 5, conv: 100000, banco: 'FACTA' }), P('980000042', 5, { v: 900 })]);
T('B22 CLT e FGTS: linhas próprias (FGTS sem parcela: é antecipação do saque); cartão fica fora', C.clt === 'R$ 4.000,00 · 24x R$ 380,00 · FACTA nº 980000040 · esperando assinatura (23/12)' && C.fgts === 'R$ 1.500,00 · FACTA nº 980000041 · esperando assinatura (23/12)' && Object.keys(C).sort().join() === 'clt,fgts,total', C);
T('B23 a parcela do CLT não entra na soma do benefício', C.total === 'pode pegar R$ 5.500,00 (CLT 4.000,00 + FGTS 1.500,00) · 23/12', C);
// o caso do pedido: novo + aumento + portabilidade com troco
const CASO = [P('980000001', 1), P('980000003', 12, { v: 1200, p: 30, n: 84, banco: 'Banco FACTA' }), P('980000010', 3, { v: 0, fin: 20000, p: 350, n: 96 }), P('980000011', 9, { v: 3000, p: 350, n: 96 })];
C = M(CASO);
T('B24 novo + aumento + troca: três linhas e o total', !!C.novo && !!C.aumento && !!C.port && Object.keys(C).sort().join() === 'aumento,novo,port,total', C);
T('B25 total: soma os três valores; na parcela só novo + aumento; a troca entra no lugar das que já paga', C.total === 'pode pegar R$ 12.704,40 (novo 8.504,40 + aumento 1.200,00 + troca 3.000,00) · soma R$ 233,21 na parcela · troca/refin não somam · 23/12' && C.total.length <= 140, C);
C = M(CASO.concat([P('980000030', 2, { v: 2200, p: 410 }), P('980000040', 13, { v: 4000, p: 380, conv: 54451 }), P('980000041', 7, { v: 1500, conv: 100000 })]));
T('B25b seis produtos: o total cabe no campo com os nomes, sem os valores de cada um', C.total === 'pode pegar R$ 20.404,40 (novo + aumento + troca + refin + CLT + FGTS) · soma R$ 233,21 na parcela · troca/refin não somam · 23/12', C);
C = M([P('980000001', 1), P('980000003', 12, { v: 1200, p: 30, n: 84 })]);
T('B26 dois produtos: o total detalha quanto é de cada um', C.total === 'pode pegar R$ 9.704,40 (novo 8.504,40 + aumento 1.200,00) · soma R$ 233,21 na parcela do benefício · 23/12', C);
C = M([P('980000001', 1, { stage: 'paid', pago: '2026-12-10 10:00:00' }), P('980000003', 12, { v: 1200, p: 30, n: 84 })]);
T('B27 novo já pago + aumento em aberto: o total só tem o aumento', C.total === 'pode pegar R$ 1.200,00 (aumento) · soma R$ 30,00 na parcela do benefício · 23/12', C);
C = M(CASO.concat([P('980000030', 2, { v: 123456.78, p: 9999.99 }), P('980000040', 13, { v: 400000, p: 3800, conv: 54451 }), P('980000041', 7, { v: 150000, p: 0, conv: 100000 })]), { novo: { v: 999999.99, p: 88888.88, n: 108, b: 'Banco Outro Nome Comprido', t: T0 } });
T('B27b nome curto do banco', /· QUALIBANK nº /.test(M([P('980000003', 12, { banco: 'Quali Banking' })]).aumento) && /· DAYCOVAL nº /.test(M([P('980000001', 1, { banco: 'Banco Daycoval S.A.' })]).novo) && /· C6 nº /.test(M([P('980000001', 1, { banco: 'Banco C6' })]).novo) && /· BANCO DESCONHE nº |· DESCONHECIDO D nº |· DESCONHECIDO DO nº /.test(M([P('980000001', 1, { banco: 'Banco Desconhecido do Teste' })]).novo) && /· QUALIBANK · simulação/.test(M([], { novo: { v: 1000, p: 30, n: 84, b: 'qualibank', t: T0 } }).novo), [M([P('980000001', 1, { banco: 'Banco Desconhecido do Teste' })]).novo]);
T('B28 nenhuma linha passa de 140 caracteres, nem com seis produtos e valores grandes', Object.values(C).every(x => x.length <= 140) && Object.keys(C).length === 7, Object.entries(C).map(([k, v]) => k + ':' + v.length));
C = M([P('98000001000000', 14, { v: 0, fin: 123456.78, p: 9999.99, banco: 'Banco Outro Nome Comprido' }), P('98000001100000', 15, { v: 41152.26, p: 3333.33, banco: 'Banco Outro Nome Comprido' }), P('98000001200000', 15, { v: 41152.26, p: 3333.33, banco: 'Banco Outro Nome Comprido' }), P('98000001300000', 15, { v: 41152.26, p: 3333.33, banco: 'Banco Outro Nome Comprido' })]);
T('B28b linha que passaria de 140 é cortada em 140 (o gravador do contato não aceita mais que isso)', C.port.length === 140 && /^troco R\$ 123\.456,78 · parcela R\$ 9\.999,99 no lugar da que já paga · OUTRO NOME COM nº 98000001000000\//.test(C.port), [C.port.length, C.port]);
T('B29 sem proposta e sem simulação: nada a gravar', Object.keys(M([])).length === 0 && Object.keys(M(null)).length === 0 && Object.keys(M([P('980000042', 5)])).length === 0);
C = M([P('980000001', 1, { v: 0, p: 0, n: 0 })]); T('B30 proposta sem valor no New Corban: a linha sai com o banco, o número e a situação; sem total', C.novo === 'C6 nº 980000001 · esperando assinatura (23/12)' && !C.total, C);

// ───────── C. a fila e a gravação no contato ─────────
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of ['kv', 'cnt', 'f2']) db.exec('DELETE FROM ' + t); for (const t of ['aum', 'clt']) { try { db.exec('DELETE FROM ' + t); } catch (e) {} }
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { pedidos: [], puts: [], buscas: [], props: o.props || [P('980000001', 1)], semNc: !!o.semNc, semContato: !!o.semContato, AF: Object.assign({ antigo1: 'fica' }, o.AF || {}) };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u);
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(String(url))) {
      if (/\/conversations\/chatId\//.test(u)) return S.semContato ? R({ conversations: [] }) : R({ conversation: { _id: CONV, contato: CID, departamento: 'd1' } });
      if (u === '/v2/contacts/' + CID && m === 'GET') return R({ contact: { _id: CID, name: 'Cliente', additionalFields: S.AF } });
      if (u === '/v2/contacts/' + CID && m === 'PUT') { const b = JSON.parse(String(op.body || '{}')); S.puts.push(b); if (b.additionalFields) S.AF = b.additionalFields; return R({ ok: true }); }
      return R({ ok: true, messages: [] }); }
    if (/\/proposals\?search=/.test(u)) { S.buscas.push(u); if (S.semNc) return R({ message: 'Limite de requisições em janela curta atingido.' }, 429); if (o.ncVazio) return R({ ok: true }); return R({ data: S.props }); }
    return R({ data: [] }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const J = k => { try { return JSON.parse(kv(k) || 'null'); } catch (e) { return null; } };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const fila = () => db.prepare("SELECT k, v FROM kv WHERE k LIKE 'cadq854:%'").all().map(x => Object.assign({ k: x.k }, JSON.parse(x.v)));
  const poeF2 = (fone, Pp) => db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(fone, Pp.st || 'vig', AGORA, JSON.stringify(Object.assign({ fone }, Pp)));
  return { env, S, kv, J, cnt, reg, fila, poeF2, KVM }; }
const ID = W.ZR_CT_854;

let Wd = mundo(); let F = novoFone(); let r = await W.cadPoe854(Wd.env, F, CPF, null);
T('C01 entra na fila com o CPF e a hora de rodar (90 s depois)', r === 1 && Wd.fila().length === 1 && Wd.fila()[0].k === 'cadq854:' + F && Wd.fila()[0].c === CPF && Wd.fila()[0].t === T0 + 90000 && Wd.fila()[0].n === 0, Wd.fila());
r = await W.cadPoe854(Wd.env, F, CPF, null); T('C02 o mesmo fato de novo em menos de 5 min não mexe na fila', r === 0 && Wd.fila().length === 1, r);
r = await W.cadRoda854(Wd.env); T('C03 antes da hora a fila não roda', r === 0 && Wd.S.buscas.length === 0 && Wd.fila().length === 1, r);
AGORA = T0 + 2 * MIN; r = await W.cadRoda854(Wd.env);
T('C04 na hora: lê as propostas do CPF no New Corban e grava as linhas no contato do Zap', r === 1 && Wd.S.buscas.length === 1 && /search=1234567890&search_type=cpf/.test(Wd.S.buscas[0]) && Wd.S.puts.length === 1 && Wd.S.AF[ID.novo] === 'R$ 8.504,40 · 108x R$ 203,21 · C6 nº 980000001 · esperando assinatura (23/12)' && /^pode pegar R\$ 8\.504,40 \(novo\)/.test(Wd.S.AF[ID.total]), { r, af: Wd.S.AF, b: Wd.S.buscas });
T('C05 os campos que o contato já tinha continuam lá', Wd.S.AF.antigo1 === 'fica' && Object.keys(Wd.S.AF).length === 3, Wd.S.AF);
T('C06 sai da fila, conta e registra (sem telefone inteiro nem CPF no diário)', Wd.fila().length === 0 && Wd.cnt('b854_gravou') === 1 && Wd.reg().some(l => /B854 cadastro por produto no contato do Zap: novo, total \(gravou 2\)/.test(l)) && !Wd.reg().some(l => l.includes(F) || l.includes(CPF)), Wd.reg());
AGORA += 6 * MIN; await W.cadPoe854(Wd.env, F, CPF, null); AGORA += 2 * MIN; r = await W.cadRoda854(Wd.env);
T('C07 nada mudou: não regrava o contato (nem lê o contato de novo)', r === 1 && Wd.S.puts.length === 1 && Wd.S.buscas.length === 2 && Wd.S.pedidos.filter(p => /\/v2\/contacts\//.test(p)).length === 2, Wd.S.pedidos.filter(p => /contacts/.test(p)));
Wd.S.props = [P('980000001', 1, { stage: 'in_progress', form: '2026-12-23 21:35:00' }), P('980000003', 12, { v: 1200, p: 30, n: 84, banco: 'Banco FACTA' }), P('980000099', 1, { cpf: '99999999999', v: 77777, cria: '2026-12-23 21:20:00' })];
AGORA += 6 * MIN; await W.cadPoe854(Wd.env, F, CPF, null); AGORA += 2 * MIN; r = await W.cadRoda854(Wd.env);
T('C08 assinou o novo e apareceu um aumento: as linhas mudam e a do aumento entra', Wd.S.puts.length === 2 && /nº 980000001 · assinada 23\/12$/.test(Wd.S.AF[ID.novo]) && /^R\$ 1\.200,00 · 84x R\$ 30,00 · FACTA nº 980000003/.test(Wd.S.AF[ID.aumento]) && /^pode pegar R\$ 9\.704,40 \(novo 8\.504,40 \+ aumento 1\.200,00\)/.test(Wd.S.AF[ID.total]), Wd.S.AF);
T('C09 proposta de OUTRO CPF que veio na mesma busca não entra', !JSON.stringify(Wd.S.AF).includes('77.777') && !JSON.stringify(Wd.S.AF).includes('980000099'), Wd.S.AF);
// simulação guardada
Wd = mundo({ props: [] }); F = novoFone(); await W.cadPoe854(Wd.env, F, CPF, { novo: { v: 12000, p: 290.5, n: 96, b: 'FACTA', t: T0 } }); AGORA = T0 + 2 * MIN; await W.cadRoda854(Wd.env);
T('C10 simulação enviada (sem proposta): a linha do novo sai com a simulação', Wd.S.AF[ID.novo] === 'R$ 12.000,00 · 96x R$ 290,50 · FACTA · simulação 23/12', Wd.S.AF);
T('C10b a simulação fica guardada para as próximas atualizações', /"v":12000/.test(String(Wd.KVM.get('cads854:' + F) || '')), Wd.KVM.get('cads854:' + F));
AGORA += 6 * MIN; await W.cadPoe854(Wd.env, F, CPF, null); Wd.S.props = [P('980000003', 12, { v: 1200, p: 30, n: 84 })]; AGORA += 2 * MIN; await W.cadRoda854(Wd.env);
T('C11 atualização seguinte, sem simulação nova: a simulação guardada continua na linha do novo e entra no total', Wd.S.AF[ID.novo] === 'R$ 12.000,00 · 96x R$ 290,50 · FACTA · simulação 23/12' && !!Wd.S.AF[ID.aumento] && /^pode pegar R\$ 13\.200,00 \(novo 12\.000,00 \+ aumento 1\.200,00\)/.test(Wd.S.AF[ID.total]), Wd.S.AF);
// sem contato, New Corban fora, sem CPF
Wd = mundo({ semContato: 1, env: { B858: '0' } }); F = novoFone(); await W.cadPoe854(Wd.env, F, CPF, null); AGORA = T0 + 2 * MIN; await W.cadRoda854(Wd.env);   // regra da B854; com a B858 ligada sem contato não lê o New Corban nem repete (teste_b858, bloco D)
T('C12 (B858 = 0) cliente sem contato no Zap: volta para a fila, para daqui a 10 min', Wd.fila().length === 1 && Wd.fila()[0].n === 1 && Wd.fila()[0].t === AGORA + 10 * MIN && Wd.S.puts.length === 0, Wd.fila());
for (let i = 0; i < 4; i++) { AGORA += 11 * MIN; await W.cadRoda854(Wd.env); } T('C13 (B858 = 0) depois de 3 tentativas a fila desiste', Wd.fila().length === 0 && Wd.S.buscas.length === 4, { f: Wd.fila(), b: Wd.S.buscas.length });
Wd = mundo({ semNc: 1 }); F = novoFone(); await W.cadPoe854(Wd.env, F, CPF, null); AGORA = T0 + 2 * MIN; await W.cadRoda854(Wd.env);
T('C14 New Corban sem resposta: não grava nada e tenta de novo depois', Wd.fila().length === 1 && Wd.fila()[0].n === 1 && Wd.S.puts.length === 0 && Wd.S.pedidos.every(p => !/contacts/.test(p)), Wd.fila());
Wd = mundo({ ncVazio: 1 }); F = novoFone(); await W.cadPoe854(Wd.env, F, CPF, null); AGORA = T0 + 2 * MIN; await W.cadRoda854(Wd.env);
T('C14b New Corban responde sem a lista de propostas: não grava e tenta de novo (não confunde com "cliente sem proposta")', Wd.fila().length === 1 && Wd.fila()[0].n === 1 && Wd.S.puts.length === 0, Wd.fila());
Wd = mundo(); F = novoFone(); Wd.poeF2(F, { cpf: CPF }); await W.cadPoe854(Wd.env, F, '', null); AGORA = T0 + 2 * MIN; await W.cadRoda854(Wd.env);
T('C15 pedido sem CPF (funil da portabilidade): a nuvem pega o CPF do pedido do cliente', Wd.S.buscas.length === 1 && /search=1234567890&/.test(Wd.S.buscas[0]) && Wd.S.puts.length === 1, Wd.S.buscas);
Wd = mundo(); F = novoFone(); await W.cadPoe854(Wd.env, F, '', null); AGORA = T0 + 2 * MIN; await W.cadRoda854(Wd.env);
T('C16 sem CPF em lugar nenhum: não consulta nem grava, e sai da fila', Wd.S.buscas.length === 0 && Wd.S.puts.length === 0 && Wd.fila().length === 0, Wd.fila());
// limite por minuto
Wd = mundo(); const F3 = [novoFone(), novoFone(), novoFone()]; for (const f of F3) await W.cadPoe854(Wd.env, f, CPF, null); AGORA = T0 + 2 * MIN; r = await W.cadRoda854(Wd.env);
T('C17 no máximo 2 clientes por minuto', r === 2 && Wd.fila().length === 1 && Wd.S.buscas.length === 2, { r, f: Wd.fila().length });
Wd = mundo(); for (let i = 0; i < 5; i++) await W.cadPoe854(Wd.env, novoFone(), CPF, null); AGORA = T0 + 2 * MIN; r = await W.cadRoda854(Object.assign({}, Wd.env, { B854_MAX: '4' })); T('C18 o limite é ajustável (B854_MAX)', r === 4 && Wd.fila().length === 1, r);
// chave desligada
Wd = mundo({ env: { B854: '0' } }); F = novoFone(); r = await W.cadPoe854(Wd.env, F, CPF, null); const r2 = await W.cadRoda854(Wd.env); const r3 = await W.zrCampos741(Wd.env, F, { novo: 'x', total: 'y' });
T('C19 B854 = 0: não entra na fila, a fila não roda e os campos novos não são gravados', r === 0 && r2 === 0 && Wd.fila().length === 0 && r3 === '' && Wd.S.puts.length === 0, { r, r2, r3 });
Wd = mundo(); F = novoFone(); r = await W.zrCampos741(Wd.env, F, { valor: 'R$ 1,00', novo: 'linha do novo' });
T('C20 os campos de antes (Valor, Parcela, Proposta…) continuam sendo gravados do mesmo jeito, junto com os novos', /^gravou 2/.test(r) && Wd.S.AF[W.ZR_CT_741.valor] === 'R$ 1,00' && Wd.S.AF[ID.novo] === 'linha do novo', { r, af: Wd.S.AF });
T('C21 telefone inválido não entra na fila', (await W.cadPoe854(mundo().env, '123', CPF, null)) === 0);

// ───────── D. quem põe na fila ─────────
Wd = mundo(); F = novoFone(); await W.aumPoe(Wd.env, { fone: F, cpf: CPF, st: 'of', prox: 0, libOf: '1.200,00', parcOf: '30,00', prazo: 84, banco: 'facta', tOf: T0 - MIN });
T('D01 oferta de aumento guardada → fila, com a oferta', Wd.fila().length === 1 && Wd.fila()[0].c === CPF && Wd.fila()[0].s && Wd.fila()[0].s.aumento && Wd.fila()[0].s.aumento.v === 1200 && Wd.fila()[0].s.aumento.p === 30 && Wd.fila()[0].s.aumento.b === 'FACTA', Wd.fila());
AGORA = T0 + 2 * MIN; Wd.S.props = []; await W.cadRoda854(Wd.env); T('D02 …e a linha do aumento sai como oferta', Wd.S.AF[ID.aumento] === 'R$ 1.200,00 · 84x R$ 30,00 · FACTA · oferta 23/12', Wd.S.AF);
Wd = mundo(); F = novoFone(); await W.aumPoe(Wd.env, { fone: F, cpf: CPF, st: 'link', prox: 0, libOf: '1.200,00', parcOf: '30,00', proposta: '980000003', banco: 'FACTA' });
T('D03 aumento já com proposta → fila sem a oferta (vale a proposta do New Corban)', Wd.fila().length === 1 && !Wd.fila()[0].s, Wd.fila());
Wd = mundo(); F = novoFone(); await W.aumPoe(Wd.env, { fone: F, cpf: CPF, st: 'ini', prox: 0 }); await W.aumPoe(Wd.env, { fone: novoFone(), st: 'of', prox: 0, libOf: '1.200,00' });
T('D04 aumento sem oferta nem proposta, ou sem CPF: não entra na fila', Wd.fila().length === 0, Wd.fila());
Wd = mundo(); F = novoFone(); await W.cltPoe(Wd.env, { fone: F, cpf: CPF, st: 'dig', prox: 0, dig: { t: T0 } }); const nC = Wd.fila().length; await W.cltPoe(Wd.env, { fone: novoFone(), cpf: CPF, st: 'ini', prox: 0 });
T('D05 CLT com digitação → fila; CLT ainda sem digitação → não', nC === 1 && Wd.fila().length === 1, Wd.fila());
T('D06 simulação enviada põe o novo na fila com a simulação', /await cadPoe854\(env, P\.fEnvio \|\| P\.fone, P\.cpf, sm741 \? null : \{ novo: \{ v: numL2\(P\.lib\), p: numL2\(P\.parc\), n: \+\(P\.prazo \|\| 108\) \|\| 108, b: String\(P\.banco \|\| 'FACTA'\)\.toUpperCase\(\), t: Date\.now\(\) \} \}\);/.test(SRC));
T('D07 link enviado, assinou e pago põem o cliente na fila', /situacao: 'link enviado ' \+ dt741\(\) \}\); await cadPoe854\(env, P\.fEnvio \|\| P\.fone, P\.cpf\); \} catch/.test(SRC) && /capiEtapa\(env, P, 'assinatura'\); \} catch \(e\) \{\}   \/\* B634 \*\/ try \{ await cadPoe854\(env, P\.fEnvio \|\| P\.fone, P\.cpf\); \}/.test(SRC) && /capiEtapa\(env, P, 'pago'\); \} catch \(e\) \{\}   \/\* B634 \*\/ try \{ await cadPoe854\(env, P\.fEnvio \|\| P\.fone, P\.cpf\); \}/.test(SRC));
T('D08 mudança de fase no funil da portabilidade põe o cliente na fila', /if \(\/\^\(movido ok\|criado ok\|já estava\)\/\.test\(r\)\) \{ try \{ await cadPoe854\(env, f, ''\); \} catch \(e\) \{\}/.test(SRC));
T('D09 a fila roda todo minuto, pela fila de rotinas', typeof W.JOBF.cadRoda854 === 'function' && /if \(typeof cadRoda854 === 'function' && String\(env\.B854 \|\| '1'\) !== '0'\) ctx\.waitUntil\(jobQ\(env, 'cadRoda854'\)\.catch\(\(\) => \{\}\)\);/.test(SRC));
T('D10 chave e campos', W.b854On({}) === true && W.b854On({ B854: '0' }) === false && Object.keys(ID).join() === 'novo,aumento,port,refin,clt,fgts,total' && Object.values(ID).every(x => /^[0-9a-f]{24}$/.test(x)) && new Set(Object.values(ID).concat(Object.values(W.ZR_CT_741))).size === 14);

console.log('B854: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
