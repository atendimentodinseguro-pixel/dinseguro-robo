// Teste SEM ENVIO do B541: refin da FACTA digitado pela nuvem (API do New Corban). uso: node --no-warnings nuvem/teste_refinfacta.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { refinApiFacta, refinApiPasso, refinPoe, refinTexto, refinEhFacta, refinFactaApiOn, horaBR };\n';
const tmp = '/tmp/worker_refinfacta_teste.mjs'; fs.writeFileSync(tmp, src);
const W = await import(tmp);
let ok = 0, er = 0; const T = (nome, cond, info) => { if (cond) { ok++; } else { er++; console.log('ERRO:', nome, info === undefined ? '' : JSON.stringify(info).slice(0, 700)); } };
const FONE = '5543900000001', CPF = '12345678909', LINK = 'https://facta.ly/TESTE123';
function mundo(opt = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
  db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(FONE, 'ofer', Date.now(), JSON.stringify({ st: 'ofer', fone: FONE, fEnvio: FONE, sid: 'sess', conv: 'c'.repeat(24), nome: 'Maria', nm: 'Maria', cpf: CPF }));
  const M = { msgs: [], sim: [], send: [], tabs: [] }; const kv = new Map();
  const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, opt.env || {});
  const sims = opt.sims || [{ status: 'success', released_amount: 412.5, installment: 111.66, term: 108, table_id: 66389, table_name: 'SMART REFIN', eligibility: 'enabled_eligible', offer_token: 'TOK1' }, { status: 'success', released_amount: 500, installment: 111.66, term: 108, table_id: 70001, table_name: 'REFIN 90 DIAS', eligibility: 'enabled_eligible', offer_token: 'TOK2' }];
  globalThis.fetch = async (u, init = {}) => { u = String(u); let body = null; try { body = init.body ? JSON.parse(init.body) : null; } catch (e) {}
    const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (/\/integrations\/facta\/simulate-refin$/.test(u)) { if (!body.contracts) { M.lista = (M.lista || 0) + 1; return R({ data: { execution_id: 'EX0' } }); } M.sim.push(body); return R({ data: { execution_id: 'EX1' } }); }
    if (/\/integrations\/executions\/EX0$/.test(u)) return R({ data: { status: 'completed', result: { flag: 'pending_contract_selection', simulations: [], metadata: { contracts: [{ contract_number: '72294487', installment_amount: 38.62 }, { contract_number: '89733392', installment_amount: 37 }, { contract_number: '116062955', installment_amount: 36.04 }] } } } });
    if (/\/integrations\/executions\/EX1$/.test(u)) return R({ data: { status: 'completed', result: { simulations: sims } } });
    if (/\/integrations\/facta\/send-refin$/.test(u)) { M.send.push(body); return R({ data: opt.semOp ? {} : { operation_id: 4240 + M.send.length } }); }
    if (/\/integrations\/operations\/424\d$/.test(u)) { const n = u.slice(-1); return R({ data: { status: 'completed', proposal_id: 77, bank_external_id: '12345' + n, result: { formalization_link: LINK + n } } }); }
    if (/\/tables$/.test(u)) { M.tabs.push(body); return R({ data: { id: 1 } }); }
    if (/\/api\/whatsapp\/message\//.test(u)) { if (body) M.msgs.push(String(body.message || '')); return R({ ok: 1 }); }
    return R({});
  };
  return { env, M, db, kv };
}
const ctx = (w, job) => ({ cpf: CPF, fA: { especie: '21', beneficio: '1234567890' }, F: { nome: 'MARIA TESTE', mae: 'MAE TESTE', sexo: 'F', beneficio: '01234567890', ddb: '10/06/2015', cep: '86010000', endereco: 'RUA A', numero: '10', bairro: 'CENTRO', cidade: 'LONDRINA', uf: 'PR', renda: 1800 }, nasc: '1974-01-01', tel: '43900000001', U: { tipo: 'CC', bc: '104', ag: '0379', ct: '81951587', dv: '9', origem: 'conta do FullConsig' }, ben: '1234567890', ct: ['72294487', '89733392', '116062955'], cli0: { name: 'MARIA TESTE', income_amount: 1800 }, sv: () => w.env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('refinjob:' + CPF, JSON.stringify(job), Date.now() + 864e5).run() });
const job0 = () => ({ banco: 'FACTA', api: 1, estado: 'fila', cpf: CPF, fone: FONE, nome: 'Maria', contratos: ['72294487', '89733392', '116062955'], valor: 400, parcela: 111.66, parcelaTot: 111.66, prazo: 108, tabela: '66389' });
const jobLe = w => JSON.parse((w.db.prepare("SELECT v FROM kv WHERE k = 'refinjob:" + CPF + "'").get() || {}).v || 'null');

T('R01 refinEhFacta', W.refinEhFacta({ banco: 'FACTA' }) && !W.refinEhFacta({}) && !W.refinEhFacta({ banco: 'C6 BANK' }));
T('R02 REFIN_FACTA_API = 0 desliga', !W.refinFactaApiOn({ REFIN_FACTA_API: '0' }) && W.refinFactaApiOn({}) && !W.refinFactaApiOn({ REFIN_AUTO: '0' }));
{ const w = mundo({ env: { REFIN_API: '0' } }); await W.refinPoe(w.env, { banco: 'FACTA', cpf: CPF, fone: FONE, contratos: ['1'] }); const j = jobLe(w); T('R03 refinPoe da FACTA vai sempre pela API (mesmo com REFIN_API = 0)', j && j.api === 1 && j.banco === 'FACTA', j); }
{ const w = mundo(); const job = job0(); await W.refinApiFacta(w.env, job, ctx(w, job)); const s = w.M.sim[0] || {}, b = w.M.send[0] || {}; const j = jobLe(w);
  T('R04 B545: um contrato por proposta — lista os contratos e simula cada um pela parcela dele, 108x', w.M.lista === 1 && w.M.sim.length === 3 && s.simulation_basis === 'by_installment_amount' && s.installment_amount === 38.62 && s.term === 108 && (s.contracts || []).length === 1 && s.contracts[0].contract_number === '72294487' && w.M.sim[2].installment_amount === 36.04 && s.client.enrollment === '1234567890' && s.bank_username === '94271_STEFANY', w.M.sim);
  T('R05 tabela 90 DIAS só se não houver outra', b.offer_token === 'TOK1', b.offer_token);
  T('R06 digita no send-refin da FACTA com conta de liberação, benefício e sem dados inventados', b.covenant_group === 'inss' && b.covenant_id === 7000 && b.liberation_account && b.liberation_account.bank_code === '104' && b.benefit && b.benefit.benefit_species === 21 && b.benefit.receive_card === false && b.client.gender === 'F' && b.client.mother_name === 'MAE TESTE' && b.phone.area_code === '43' && /^dins-reffa-/.test(b.idempotency_key), b);
  T('R07 3 propostas digitadas, job espera as 3 operações', j && j.estado === 'api_dig' && (j.ops || []).length === 3 && w.M.send.length === 3 && j.oTroco === 1237.5, j);
  await W.refinApiPasso(w.env, j); const j2 = jobLe(w); const m = w.M.msgs.join('\n');
  T('R08 link pronto → vai ao cliente na hora, a qualquer hora (B544), com o texto da renovação da Facta', [1, 2, 3].every(n => m.includes(LINK + n)) && /3 links/.test(m) && /R\$ 1\.237,50/.test(m) && w.M.msgs.length === 1 && /renovação do seu contrato com o \*Facta\*/.test(m) && !/\*C6\*/.test(m) && j2.estado === 'enviado', { m: m.slice(0, 900), st: j2 && j2.estado }); }
{ const w = mundo({ sims: [{ status: 'rejected', rejection_reason: 'Contrato não elegível' }] }); const job = job0(); const c9 = ctx(w, job); await c9.sv(); await W.refinApiFacta(w.env, job, c9); const j = jobLe(w); T('R09 FACTA recusou → erro "recusado pelo banco" e nada digitado', j && j.estado === 'erro' && /recusado pelo banco: .*Contrato não elegível/.test(j.erro) && !w.M.send.length, j); }
{ const w = mundo({ sims: [{ status: 'success', released_amount: 400, installment: 111.66, term: 108, table_id: 88888, table_name: 'NOVA', eligibility: 'disabled', offer_token: 'T9' }] }); const job = job0(); await W.refinApiFacta(w.env, job, ctx(w, job)); const j = jobLe(w); T('R10 tabela não liberada → cadastra na FACTA (banco 935) e simula de novo', w.M.tabs.length === 1 && w.M.tabs[0].bank_id === 935 && w.M.tabs[0].code === 88888 && j.estado === 'fila' && !w.M.send.length, { tabs: w.M.tabs, j }); }
{ const w = mundo({ semOp: true }); const job = job0(); const c9 = ctx(w, job); await c9.sv(); await W.refinApiFacta(w.env, job, c9); const j = jobLe(w); T('R11 New Corban sem operation_id → erro para conferir', j && j.estado === 'erro' && /não aceitou a digitação/.test(j.erro), j); }
T('R12 texto do C6 continua igual', /\*C6\*/.test(W.refinTexto('Maria', { troco: 100, parcela: 50, prazo: 108 }, null)));
{ const w = mundo({ env: { FACTA_REFIN_1CT: '0' } }); const job = job0(); const c9 = ctx(w, job); await c9.sv(); await W.refinApiFacta(w.env, job, c9); T('R13 FACTA_REFIN_1CT = 0 → uma proposta com todos os contratos', w.M.send.length === 1 && (w.M.sim[0].contracts || []).length === 3 && !w.M.lista, w.M.sim); }
{ const w = mundo(); const job = Object.assign(job0(), { contratos: ['72294487'], parcela: 38.62, parcelaTot: 38.62 }); const c9 = ctx(w, job); c9.ct = ['72294487']; await c9.sv(); await W.refinApiFacta(w.env, job, c9); T('R14 um contrato só → não lista, simula direto', w.M.send.length === 1 && !w.M.lista && w.M.sim[0].installment_amount === 38.62, w.M.sim); }
console.log('teste_refinfacta: ' + ok + ' certos · ' + er + ' errados');
