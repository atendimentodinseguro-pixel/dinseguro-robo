// Teste SEM ENVIO da B1320 — empréstimo novo no C6: a conta que PAGA o benefício vai separada da conta do CRÉDITO.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1320.mjs [worker] · código REAL da nuvem, com banco e internet de mentira. Nomes, CPF, telefones e contas inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const arq = process.argv[2] || process.env.WORKER || process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b1320-')), 'w.mjs');
const SRC = fs.readFileSync(arq, 'utf8'), TEM = /function pagBen1320\(/.test(SRC);   // o código de antes não tem as funções: o teste roda nele e mostra os erros
fs.writeFileSync(tmp, SRC.replace('export default {', 'const WORKERT = {') + '\nexport { f2Digita, f2ContaUso' + (TEM ? ', inss1320, pagBen1320' : '') + ' };\n'); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 900)); } };
const MERC = { banco: '389', agencia: '0123', conta: '45678-9', tipo: 'conta corrente', completa: true, corrente: true }, CARTAO = { banco: '389', agencia: '0123', conta: '', tipo: 'cartão magnético', completa: false, corrente: false }, SICOOB = { banco: '756', agencia: '3027', conta: '123456-7', tipo_conta: 'CORRENTE' };

// 1. a conta em que o INSS paga
if (TEM) { const i = W.inss1320;
  T('1.1 conta corrente completa do sistema', JSON.stringify(i({ conta: MERC })) === JSON.stringify({ bc: '389', ag: '0123', ct: '45678', dv: '9', tipo: 'CC' }), i({ conta: MERC }));
  T('1.2 Caixa completa vira poupança, como na regra da conta', (i({ conta: Object.assign({}, MERC, { banco: '104' }) }) || {}).tipo === 'CP');
  T('1.3 cartão magnético: banco e agência, com a agência no lugar da conta', JSON.stringify(i({ conta: CARTAO })) === JSON.stringify({ bc: '389', ag: '0123', ct: '0123', dv: '3', tipo: 'CC', cartao: 1 }), i({ conta: CARTAO }));
  T('1.4 sem banco, banco 000 ou 999: não sei', i({}) === null && i({ conta: { banco: '000', agencia: '0123' } }) === null && i({ conta: { banco: '999', agencia: '0123' } }) === null && i(null) === null);
  T('1.5 sem conta completa e com agência 0001 ou vazia: não sei', i({ conta: { banco: '389', agencia: '0001' } }) === null && i({ conta: { banco: '389', agencia: '' } }) === null && i({ conta: { banco: '389', agencia: '0000' } }) === null);
  T('1.6 conta com x no meio não é completa: cai no banco e agência', (i({ conta: Object.assign({}, MERC, { conta: '45xx8-9' }) }) || {}).cartao === 1);
} else T('1 a função da conta do INSS existe (inss1320)', false);

// 2. a conta do benefício que vai ao C6
if (TEM) { const p = W.pagBen1320, C = { account_type: 'CC', bank_code: '756', agency_number: '3027', account_number: '123456', account_digit: '7' }, U = o => Object.assign({ bc: '756', ag: '3027', ct: '123456', dv: '7', tipo: 'CC' }, o);
  const a = p({}, { conta: MERC }, U({ origem: 'conta que o cliente informou no chat' }), C);
  T('2.1 conta do cliente em outro banco: o benefício vai com a conta do INSS', a !== C && JSON.stringify(a) === JSON.stringify({ account_type: 'CC', bank_code: '389', agency_number: '0123', account_number: '45678', account_digit: '9' }), a);
  T('2.2 conta escolhida pela Stefany: também separa', p({}, { conta: MERC }, U({ origem: 'conta escolhida pela Stefany' }), C).bank_code === '389');
  const b = p({}, { conta: CARTAO }, U({ origem: 'conta de outro benefício do cliente (FullConsig)' }), C);
  T('2.3 conta de outro benefício + este benefício em cartão: banco e agência do cartão', b !== C && b.bank_code === '389' && b.agency_number === '0123' && b.account_number === '123' && b.account_digit === '3' && b.account_type === 'CC', b);
  T('2.4 conta do próprio sistema: fica como antes', p({}, { conta: MERC }, U({ origem: 'conta do FullConsig' }), C) === C && p({}, { conta: CARTAO }, U({ origem: 'cartão magnético: agência no lugar da conta' }), C) === C);
  T('2.5 conta aleatória: fica como antes', p({}, { conta: MERC }, U({ aleat: 1, origem: 'conta aleatória: Caixa 104, agência 0001, conta 111113-1' }), C) === C);
  T('2.6 o cliente informou a mesma conta do INSS: fica como antes', p({}, { conta: Object.assign({}, MERC, { banco: '756', agencia: '3027', conta: '123456-7' }) }, U({ origem: 'conta que o cliente informou no chat' }), C) === C);
  T('2.7 mesmo banco, outra conta: separa', p({}, { conta: Object.assign({}, MERC, { banco: '756', agencia: '3027', conta: '999888-1' }) }, U({ origem: 'conta que o cliente informou no chat' }), C).account_number === '999888');
  T('2.8 sem saber o banco do benefício: fica como antes', p({}, {}, U({ origem: 'conta que o cliente informou no chat' }), C) === C && p({}, { conta: { banco: '389', agencia: '0001' } }, U({ origem: 'conta que o cliente informou no chat' }), C) === C);
  T('2.9 B1320 = 0: fica como antes', p({ B1320: '0' }, { conta: MERC }, U({ origem: 'conta que o cliente informou no chat' }), C) === C);
  T('2.10 benefício no BRB: vai com o dígito 0 da agência (B948)', p({}, { conta: Object.assign({}, MERC, { banco: '070' }) }, U({ origem: 'conta que o cliente informou no chat' }), C).agency_digit === '0');
  T('2.11 a conta do crédito não é mexida', JSON.stringify(C) === JSON.stringify({ account_type: 'CC', bank_code: '756', agency_number: '3027', account_number: '123456', account_digit: '7' }));
} else T('2 a função da conta do benefício existe (pagBen1320)', false);

// 3. a digitação inteira, com o New Corban de mentira
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
const F = '5511900001320', CV = 'e'.repeat(24);
function mundo(envX = {}) { db.exec('DELETE FROM kv; DELETE FROM cnt; DELETE FROM f2'); const K = new Map(), S = { envio: [], post: [], logs: [] };
  globalThis.fetch = async (u, op) => { u = String(u); const m = (op && op.method) || 'GET', R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }), corpo = String((op && op.body) || '');
    if (/viacep|brasilapi/i.test(u)) return new Response('', { status: 500 });
    if (m !== 'GET') { S.post.push(u); if (/simulate-margin/.test(u)) return R({ data: { execution_id: 'x1' } }); if (/send-margin/.test(u)) { S.envio.push({ banco: /integrations\/([a-z0-9]+)/.exec(u)[1], b: JSON.parse(corpo) }); return R({ data: { operation_id: 'op1' } }); } return R({ ok: true }); }
    if (/\/integrations\/executions\//.test(u)) return R({ data: { status: 'completed', result: { simulations: [{ status: 'success', eligibility: 'enabled_eligible', offer_token: 'tok', released_amount: 5000, installment: 112.5, installment_amount: 112.5, term: 108, rate: 1.85, table_id: 7001, table_code: '7001', table_name: 'Tkt ate 6k -DWeb-ML' }] } } });
    if (/\/proposals\?/.test(u) || /\/customers/.test(u)) return R({ data: [], meta: {} }); if (/\/messages/.test(u)) return R({ messages: [] }); return R({}, 404); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', F2_BANCOS: '1', B812: '0', F2_REPROV_DIG: '0', F2_EXTGUARDA: '0', KV: { async get(k) { return K.get(k) ?? null; }, async put(k, v) { K.set(k, String(v)); if (/^log/.test(k)) S.logs.push(String(v)); }, async delete(k) { K.delete(k); }, async list() { return { keys: [] }; } }, DB: { prepare(sql) { let a = []; const x = { bind(...y) { a = y; return x; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } } }; return x; }, async batch(L) { for (const x of L) await x.run(); return []; } } }, envX); env.ROBO = env.KV; return { env, S, K }; }
const PD = x => Object.assign({ fone: F, fEnvio: F, conv: CV, sid: CV, nome: 'MARIA DO TESTE', nm: 'Maria', cpf: '00000000191', banco: 'C6', st: 'digitando', esp: '21', idade: 65, lib: '5.000,00', parc: '112,50', prazo: 108, fichaOk: 1, extrLido: 1, ficha: { nome: 'MARIA DO TESTE', nascimento: '01/01/1961', beneficio: '1234567890', mae: 'ANA DO TESTE', renda: 1800, cep: '01001000', numero: '10', endereco: 'RUA DO TESTE', uf: 'SP', cidade: 'SAO PAULO', bairro: 'SE' } }, x);
const cnt = k => (db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0;
async function roda(x, envX) { const M = mundo(envX), P = PD(x); db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(F, 'digitando', 0, JSON.stringify(P)); let erro = ''; try { await W.f2Digita(M.env, P, 'aceite'); } catch (e) { erro = String((e && e.stack) || e).slice(0, 400); } const E = M.S.envio[0] || null; return { P, E: E && E.b, banco: E && E.banco, n: M.S.envio.length, erro, sep: cnt('b1320_sep'), logs: [...M.K.entries()].filter(([k]) => /log/i.test(k)).map(([, v]) => v).join('\n') + '\n' + JSON.stringify(db.prepare("SELECT k, v FROM kv WHERE k LIKE '%log%'").all()) }; }
{ const real = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => real(f, 0, ...a);
  // 3.1 o caso de origem: o benefício é pago no Mercantil (cartão), o cliente pediu o crédito no Sicoob
  let r = await roda({ contaCli: SICOOB, conta: CARTAO });
  T('3.1 a digitação saiu no C6', r.n === 1 && r.banco === 'c6' && !r.erro, [r.n, r.banco, r.erro, r.P.parou]);
  T('3.2 o crédito vai para o Sicoob do cliente', !!r.E && r.E.liberation_account.bank_code === '756' && r.E.liberation_account.agency_number === '3027' && r.E.liberation_account.account_number === '123456' && r.E.liberation_account.account_digit === '7', r.E && r.E.liberation_account);
  T('3.3 a conta do benefício vai com o Mercantil (banco e agência do cartão)', !!r.E && r.E.payment_benefit.bank_code === '389' && r.E.payment_benefit.agency_number === '0123' && r.E.payment_benefit.account_type === 'CC' && !!r.E.payment_benefit.account_number && !!r.E.payment_benefit.account_digit, r.E && r.E.payment_benefit);
  T('3.4 contador e pedido marcados', r.sep === 1 && r.P.ben1320 === 'Mercantil do Brasil' && r.P.bancoConta === 'Sicoob', [r.sep, r.P.ben1320, r.P.bancoConta]);
  T('3.5 o registro da digitação diz os dois bancos', /B1320: conta do benefício no Mercantil do Brasil, crédito no Sicoob/.test(r.logs), r.logs.slice(-600));
  // 3.6 a Stefany escolheu outra conta e o sistema tem a conta corrente completa do benefício
  r = await roda({ contaCli: Object.assign({}, SICOOB, { forca: 1 }), conta: MERC });
  T('3.6 conta escolhida pela Stefany: crédito nela, benefício na conta completa do INSS', !!r.E && r.E.liberation_account.bank_code === '756' && JSON.stringify(r.E.payment_benefit) === JSON.stringify({ account_type: 'CC', bank_code: '389', agency_number: '0123', account_number: '45678', account_digit: '9' }), r.E && [r.E.liberation_account, r.E.payment_benefit, r.P.parou]);
  // 3.7 sem conta do cliente: as duas iguais, como antes
  r = await roda({ conta: MERC });
  T('3.7 conta do sistema: as duas contas iguais, como antes', !!r.E && r.E.liberation_account.bank_code === '389' && JSON.stringify(r.E.payment_benefit) === JSON.stringify(r.E.liberation_account) && r.sep === 0 && !r.P.ben1320, r.E && [r.E.liberation_account, r.E.payment_benefit, r.sep]);
  // 3.8 o cliente informou conta e a nuvem não sabe o banco do benefício: como antes
  r = await roda({ contaCli: SICOOB });
  T('3.8 sem saber o banco do benefício: as duas iguais, como antes', !!r.E && r.E.payment_benefit.bank_code === '756' && JSON.stringify(r.E.payment_benefit) === JSON.stringify(r.E.liberation_account) && r.sep === 0, r.E && [r.E.payment_benefit, r.P.parou]);
  // 3.9 conta aleatória: como antes
  r = await roda({ sobra: 1 });
  T('3.9 conta aleatória: as duas iguais, como antes', !!r.E && r.E.liberation_account.bank_code === '104' && JSON.stringify(r.E.payment_benefit) === JSON.stringify(r.E.liberation_account) && r.sep === 0, r.E ? [r.E.liberation_account, r.E.payment_benefit] : [r.P.parou, r.erro]);
  // 3.10 desligada
  r = await roda({ contaCli: SICOOB, conta: CARTAO }, { B1320: '0' });
  T('3.10 B1320 = 0: a conta do crédito nas duas, como antes', !!r.E && r.E.payment_benefit.bank_code === '756' && JSON.stringify(r.E.payment_benefit) === JSON.stringify(r.E.liberation_account) && r.sep === 0 && !r.P.ben1320, r.E && r.E.payment_benefit);
  // 3.11 outro banco não ganha o campo
  r = await roda({ banco: 'FACTA', contaCli: SICOOB, conta: CARTAO });
  T('3.11 FACTA: sem conta do benefício no corpo, como antes', r.n === 1 && r.banco === 'facta' && !('payment_benefit' in r.E) && r.E.liberation_account.bank_code === '756' && r.sep === 0, r.E ? [r.banco, Object.keys(r.E)] : [r.P.parou, r.erro]);
  globalThis.setTimeout = real; }
console.log('teste_b1320: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
