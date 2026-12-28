// Teste SEM ENVIO da B1145 (conta e agência curta do extrato no aumento) e da B1146 (conta nova no aumento que saiu junto com a troca). Dados inventados.
// uso: node --no-warnings nuvem/teste_b1145.mjs (W8SRC=outra cópia)
process.env.TZ = 'UTC';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os';
const H = 3600000, BR = (d, h, m = 0) => Date.UTC(2026, 11, d, h + 3, m); let AGORA = BR(28, 10, 1), VOLTA = 0;
const DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } };
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'), ARQ = os.tmpdir() + '/worker_b1145_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1133 = {') + '\nexport { agFaz, ajConta, trocaConta802, contaExt805, extCache807, aumLe, aumPoe, f2Pega, f2Poe, f2Db };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const F = '5511900001131', CV = 'c'.repeat(24), SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', CPF = '52998224725'; const nc = t => new DR(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
function mundo(o = {}) { AGORA = BR(28, 10, 1) + (++VOLTA) * 60000; globalThis.__nc822 = { t: 0, n: 0 }; const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE IF NOT EXISTS env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const KVM = new Map(), S = { dig: [], para: [], zap: [], ag: [], sims: [] };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', ZAP_NUVEM: '1', CLT_ON: '1', CLT_C6_SONDA: '0', AUM_ON: '1', AUM_FACTA: '1', __HORA: 10, __RAPIDO: 1, TESTE_FONES: '5500000000000', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); }, async list() { return { keys: [] }; } }, FILA: { async send() {}, async sendBatch() {} }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  globalThis.fetch = async (url, op) => { const u = String(url), R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}, mm; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { if (/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: o.aberta || CV, isFechado: false, chatId: F, sessionId: o.sidAb || SID, etiquetas: o.et || [], stageId: '', pushName: 'Teste' }] }); if (/\/messages/.test(u)) return R({ messages: [] }); if (/whatsapp\/message/.test(u)) { S.zap.push(String(b.message || '')); S.para.push(JSON.stringify(b) + u); return R({ ok: true }); } return R({ ok: 1 }); }
    if (/send-margin/.test(u)) { S.dig.push(b); return R({ data: { operation_id: 'op1' } }); }
    if (/integrations\/operations/.test(u)) return R({ data: { status: 'completed', bank_external_id: 'QUA0001', result: { formalization_link: 'https://signer.exemplo/x' } } });
    if ((mm = /\/integrations\/([a-z0-9]+)\/simulate-([a-z]+)/.exec(u))) { S.sims.push(mm[1] + '-' + mm[2]); return R({ data: { execution_id: 'e1', status: 'completed', result: { simulations: o.sims || [] } } }); }
    if (/\/proposals\?/.test(u)) return o.ncErro ? R({}, 500) : R({ data: o.props || [], meta: {} });
    if (/integrations\/executions/.test(u)) return R({ data: { status: 'completed', result: { simulations: o.sims || [] } } });
    return R({}); };
  const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, JSON.stringify(v), AGORA + 60 * 864e5);
  return { env, S, poe, cnt: k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0) }; }
const CNOVA = 'd'.repeat(24), SIDN = '33333333-bbbb-4bbb-8bbb-bbbbbbbbbbbb', SIM = [{ status: 'success', offer_token: 'tk', released_amount: 1838.21, installment: 42, term: 108, table_id: 617, table_name: '000617 Novo Aumento 108x', eligibility: 'enabled_eligible' }];
const NOVA = { banco: '748', agencia: '4321', conta: '777772', tipo_conta: 'CORRENTE' }, VELHA = { banco: '389', agencia: '1', conta: '555557', tipo: 'corrente', completa: 1, corrente: 1 };
const FIC = { nome: 'TESTE DA SILVA', mae: 'MAE TESTE', nascimento: '12/09/1960', beneficio: '1234567890', renda: 1621, ddb: '16/07/2016', cep: '01310100', endereco: 'RUA A', numero: '1', bairro: 'B', cidade: 'SAO PAULO', uf: 'SP', sexo: 'M' };
const aum = (x = {}) => Object.assign({ fone: F, fEnvio: F, sid: SID, conv: CV, nome: 'Teste', nm: 'Teste', cpf: CPF, banco: 'QUALIBANK', parc: 42, parcOf: '42,00', libOf: '1.838,21', esp: '41', idade: 66, ficha: FIC, conta: VELHA, origem: 'ag', st: 'junto', t0: AGORA, tOf: AGORA, tMod: AGORA, prazo: 108 }, x);
const ped = (x = {}) => Object.assign({ st: 'oferta', fone: F, fEnvio: F, sid: SID, conv: CV, nome: 'Teste', cpf: CPF, ficha: FIC, conta: VELHA, tSt: AGORA, oferta: { itens: [{ n: 1, tipo: 'port' }, { n: 2, tipo: 'aumento' }] } }, x);
const monta = async (o = {}) => { const M = mundo(Object.assign({ sims: SIM }, o)); await W.f2Db(M.env); if (o.P !== null) await W.f2Poe(M.env, ped(o.P)); await W.aumPoe(M.env, aum(o.A)); return M; };
const conta = M => { const b = M.S.dig[0]; return b ? (b.bank_account || b.liberation_account || {}).bank_code + '/' + (b.bank_account || b.liberation_account || {}).agency_number : 'nada'; };
const EXT = (x = {}) => Object.assign({ ok: 1, meio: 'Conta Corrente', pagoEm: 'SANTANDER', ag: '24', cc: '0010000017', nb: '1234567890', ctr: [] }, x);
const comExt = (M, r, min = 5) => M.env.KV.put('extr_' + F, JSON.stringify({ id: (AGORA - min * 60000) + ':extrato.pdf', r }));
const comb = M => { const b = M.S.dig[0]; const c = b ? (b.bank_account || b.liberation_account || {}) : {}; return b ? [c.bank_code, c.agency_number, c.account_number, c.account_digit].join('/') : 'nada'; };
// ---- B1145 (a)
T('agência 1 vira 0001', (W.contaExt805(EXT({ ag: '1' })) || {}).agencia === '0001'); T('agência 24 vira 0024', (W.contaExt805(EXT()) || {}).agencia === '0024'); T('agência 0 não vale', W.contaExt805(EXT({ ag: '0' })) === null); T('agência 1234 não muda', (W.contaExt805(EXT({ ag: '1234' })) || {}).agencia === '1234');
// ---- B1145 (b)
{ const roda = async (r, o = {}, min) => { const M = await monta(Object.assign({ P: null }, o)); if (r) await comExt(M, r, min); await W.agFaz(M.env, F, CV, 'AUMENTO'); return M; };
  let M = await roda(EXT()); T('caso real: aumento sai com a conta do extrato', comb(M) === '033/0024/1000001/7' && M.cnt('b1145_extrato') === 1, { c: comb(M) });
  M = await roda(EXT(), { env: { B1145: '0' } }); T('B1145 = 0: conta do sistema', /^389\//.test(comb(M)), comb(M));
  M = await roda(null); T('sem extrato: como era', /^389\//.test(comb(M)), comb(M));
  M = await roda(EXT({ nb: '9999999999' })); T('extrato de outro benefício: não usa', /^389\//.test(comb(M)), comb(M));
  M = await roda(EXT({ meio: 'Cartão Magnético', cc: '' })); T('cartão magnético: como era', /^389\//.test(comb(M)), comb(M));
  M = await roda(EXT(), {}, 40 * 60); T('extrato de mais de 36 h: como era', /^389\//.test(comb(M)), comb(M));
  M = await roda(EXT(), { A: { contaCli: Object.assign({ forca: 1 }, NOVA) } }); T('conta escolhida vale mais', /^748\/4321/.test(comb(M)), comb(M)); }
// ---- B1146
{ const caso = async (o = {}) => { const pr = n => ({ id: +n, stage: o.ass ? 'in_progress' : 'awaiting_formalization', bank_reference: { proposal_number: 'QUA' + n, bank_status_description: o.ass ? 'ANALISE' : '' }, dates: {}, customer: { cpf: CPF }, proposal: { bank: { name: 'Qualibank' } }, payment: { bank_code: 389, branch: '0001', account: '55555', account_digit: '7' } });
    const M = await monta(Object.assign({ props: [pr('1'), pr('2')], P: { st: 'zelok', oferta: null }, A: Object.assign({ st: 'link', combo: 1, proposta: 'QUA1', link: 'https://velho', libReal: '2.387,48', parcReal: '54,55' }, o.a || {}) }, o));
    M.poe('portjob:' + CPF, { cpf: CPF, t0: AGORA, estado: 'enviado', fone: F, foneP: F, nome: 'TESTE', so: ['777'], ops: [Object.assign({ banco: 'QUALIBANK', propostas: ['QUA1', 'QUA2'], contratos: ['AUMENTO', '777'], link: 'https://velho', comAum: 1, aumento: { valor: 2387.48, parcela: 54.55, prazo: 108 } }, o.op || {})] });
    const r = await W.trocaConta802(M.env, await W.f2Pega(M.env, F), F, NOVA, 'x'); const A = await W.aumLe(M.env, F); const j = JSON.parse((await M.env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind('portjob:' + CPF).first()).v); return { M, r, A, j }; };
  let x = await caso(); T('caso real: aumento e troca refeitos juntos', x.r === 1 && x.j.estado === 'pede_conta' && x.j.aumRefaz === 1 && x.j.aumento.valor === 2387.48 && x.A.st === 'combo' && !x.A.proposta && !x.A.link && x.A.contaCli.banco === '748' && x.A.propAnt.includes('QUA1'), { r: x.r, A: x.A, j: x.j });
  x = await caso({ env: { B1146: '0' } }); T('B1146 = 0: só a troca, como era', x.r === 1 && !x.j.aumento && x.A.st === 'link' && x.A.proposta === 'QUA1', x.A);
  x = await caso({ ass: 1 }); T('já assinada: não mexe', typeof x.r === 'string' && x.A.st === 'link' && x.A.proposta === 'QUA1' && x.j.estado === 'enviado', x.r);
  x = await caso({ op: { comMargem: 1 } }); T('combo com empréstimo novo: não mexe no aumento', x.A.st === 'link' && !x.j.aumento, x.A);
  x = await caso({ op: { comAum: 0 }, a: { combo: 0, proposta: 'QUA9' } }); T('aumento com link próprio: não mexe', x.A.st === 'link' && x.A.proposta === 'QUA9' && !x.j.aumento, x.A); }
console.log(`B1145 e B1146: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
