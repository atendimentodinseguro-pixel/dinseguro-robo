// Teste SEM ENVIO do B802: AJUSTAR DADOS conta= de cliente que só tem TROCA digitada e não assinada. CPFs, telefones e contas falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b802.mjs
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b802_teste.mjs', SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { trocaConta802, portJobs, f2ContaUso, f2AjusteLe };\n'); const W = await import('/tmp/worker_b802_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 600)); } };
const CPF = '00000000191', FONE = '5511900000802';
function mk(envX, props) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  globalThis.fetch = async (url) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); if (/\/proposals\?/.test(u)) return R({ data: props, meta: {} }); return R({}); };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || ''; const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), Date.now() + 864e5);
  const f2 = () => { try { return JSON.parse(db.prepare('SELECT v FROM f2 WHERE fone = ?').get(FONE).v); } catch (e) { return null; } };
  return { db, env, kv, poe, f2 }; }
const pr = (num, stage, desc) => ({ id: +num, stage, bank_reference: { proposal_number: String(num), bank_status_description: desc || '' }, dates: {}, proposal: { bank: { name: 'Banco C6' } }, payment: { type: 'CONTA_CORRENTE', bank_code: 104, branch: '3576', account: '99999999', account_digit: '9' } });   // B824: a proposta antiga tem OUTRA conta (a errada); a nuvem compara antes de mandar cancelar
const jobVelho = (estado, ops) => ({ cpf: CPF, t0: Date.now() - 3600000, estado, fone: FONE, foneP: FONE, nome: 'MARIA DO TESTE', so: ['0001', '0002'], semC6: 0, parte: { k: 1, de: 2 }, ops });
const P0 = () => ({ fone: FONE, st: 'zelok', cpf: CPF, nome: 'MARIA DO TESTE', nm: 'Maria', conv: 'c802', sid: 's1' });
const conta = W.f2AjusteLe('conta=104 3576 000123456-7').conta;
T('C0 o pedido "conta=<banco agência conta>" é lido', !!conta && String(conta.banco) === '104' && String(conta.agencia) === '3576', conta);

{ // 1) troca no C6 enviada, nada assinado → guarda a conta, espera o cancelamento, tarefa de tela
  const { env, kv, poe, f2 } = mk({}, [pr(980000001, 'awaiting_formalization'), pr(980000002, 'awaiting_formalization'), pr(980000003, 'awaiting_formalization'), pr(980000004, 'awaiting_formalization')]);
  poe('portjob:' + CPF, jobVelho('enviado', [{ banco: 'C6', propostas: ['980000001', '980000002'] }, { banco: 'C6', propostas: ['980000003', '980000004'] }]));
  const r = await W.trocaConta802(env, P0(), FONE, conta, 'AJUSTAR DADOS conta=…'); const j = JSON.parse(kv('portjob:' + CPF) || '{}'); const P = f2();
  T('A1 aceitou o pedido', r === 1, r);
  T('A2 conta do cliente guardada e forçada (vale mais que a do sistema)', P && P.contaCli && P.contaCli.forca === 1 && String(P.contaCli.agencia) === '3576', P && P.contaCli);
  T('A3 a conta forçada é a que vai para a digitação', (() => { const u = W.f2ContaUso(Object.assign({}, P, { conta: { banco: '104', agencia: '0001', conta: '999990', completa: 1, corrente: 1 } }), 1); return u && u.ag && String(u.ct + u.dv) === '0001234567' && u.tipo === 'CC'; })(), W.f2ContaUso(P, 1));
  T('A4 job novo esperando o cancelamento das 4 do C6, sem voltar para a conta do sistema', j.estado === 'pede_conta' && j.retrySis === 1 && (j.espCanc802 || []).length === 4 && j.semC6 === 0 && j.refaz === 1 && (j.so || []).length === 2, j);
  T('A5 a ordem de cancelar no Autorizador vai como tarefa de tela (f2Tela), com as propostas do C6', /if \(c6\.length(?: && !robo809)?\) await f2Tela\(env, P, 'CANCELAR AGORA no Autorizador do C6/.test(SRC));
  // motor: ainda não canceladas → continua esperando, não digita
  let dig = 0; const D = { agora: () => Date.now(), jobPoe: async x => poe('portjob:' + CPF, x), log: async () => {}, avisa: async () => {}, contaSis: true, contaCli: async () => P.contaCli, canc802: async (c, nums) => nums.filter(n => n !== 'x') };
  const jj = JSON.parse(kv('portjob:' + CPF)); await W.portJobs(D, [jj]); T('A6 antigas ainda abertas → não digita', jj.estado === 'pede_conta' && (jj.espCanc802 || []).length === 4, jj.estado);
  // canceladas → solta para digitar
  D.canc802 = async () => []; await W.portJobs(D, [jj]); T('A7 antigas canceladas → volta para a fila de digitação (extrato ok)', jj.estado === 'extrato' && jj.extratoOk === 1 && !jj.espCanc802, jj);
}
{ // 2) uma das propostas já foi assinada → não mexe
  const { env, kv, poe, f2 } = mk({}, [pr(980000001, 'in_progress', 'ANALISE CREDITO'), pr(980000002, 'awaiting_formalization')]);
  const velho = jobVelho('enviado', [{ banco: 'C6', propostas: ['980000001', '980000002'] }]); poe('portjob:' + CPF, velho);
  const r = await W.trocaConta802(env, P0(), FONE, conta, 'x'); T('B1 proposta assinada → devolve o motivo e não redigita', typeof r === 'string' && /JÁ FOI ASSINADA/.test(r) && JSON.parse(kv('portjob:' + CPF)).estado === 'enviado' && !f2(), r); }
{ // 3) cliente sem troca digitada → não é este caminho
  const { env } = mk({}, []); const r = await W.trocaConta802(env, P0(), FONE, conta, 'x'); T('C1 sem troca digitada → segue o ajuste de sempre', r === 0, r); }
{ // 4) cliente com empréstimo novo digitado → caminho antigo
  const { env, poe } = mk({}, [pr(980000001, 'awaiting_formalization')]); poe('portjob:' + CPF, jobVelho('enviado', [{ banco: 'C6', propostas: ['980000001'] }]));
  const r = await W.trocaConta802(env, Object.assign(P0(), { proposta: '980000009', lib: '1.000,00', parc: '30,00' }), FONE, conta, 'x'); T('C2 tem empréstimo novo digitado → segue o ajuste de sempre', r === 0, r); }
{ // 5) troca fora do C6 (FACTA): a antiga vence sozinha → redigita já
  const { env, kv, poe } = mk({}, [pr(111, 'awaiting_formalization')]); poe('portjob:' + CPF, jobVelho('enviado', [{ banco: 'FACTA', propostas: ['111'] }]));
  const r = await W.trocaConta802(env, P0(), FONE, conta, 'x'); const j = JSON.parse(kv('portjob:' + CPF)); T('D1 troca só na FACTA → não espera cancelamento', r === 1 && j.estado === 'pede_conta' && !j.espCanc802, j);
  const D = { agora: () => Date.now(), jobPoe: async () => {}, log: async () => {}, avisa: async () => {}, contaSis: true, contaCli: async () => ({ banco: '104' }) }; await W.portJobs(D, [j]); T('D2 e vai direto para a digitação com a conta do cliente', j.estado === 'extrato' && j.extratoOk === 1, j.estado); }
{ // 6) New Corban fora do ar → continua esperando (não digita por engano)
  const { env } = mk({}, []); globalThis.fetch = async () => new Response('x', { status: 500 }); const src = SRC; T('E1 sem resposta do New Corban = ainda espera', /if \(!L\) return nums;/.test(src)); }
{ // 7) chave desligada
  T('F1 chave B802 no comando do agente', /String\(env\.B802 \|\| '1'\) !== '0' && P && P\.cpf\) \{ const d802/.test(SRC)); }
{ // 8) B979 (26/12, falha 4387): o saldo real do pedido anterior segue na troca refeita
  const SR = { '0110000001': 1000.5 }, um = async (envX, t0) => { const { env, kv, poe } = mk(envX, [pr(980000001, 'awaiting_formalization')]); poe('portjob:' + CPF, Object.assign(jobVelho('enviado', [{ banco: 'C6', propostas: ['980000001'] }]), { saldoReal: SR, t0 })); const r = await W.trocaConta802(env, P0(), FONE, conta, 'x'); return [r, JSON.parse(kv('portjob:' + CPF))]; };
  let [r, j] = await um({}, Date.now() - 3600000); T('G1 leva o saldo real', r === 1 && JSON.stringify(j.saldoReal) === JSON.stringify(SR), j);
  [r, j] = await um({}, Date.now() - 8 * 864e5); T('G2 saldo de mais de 7 dias não vai', r === 1 && !j.saldoReal, j); [r, j] = await um({ B979: '0' }, Date.now() - 3600000); T('G3 B979 = 0: como era', r === 1 && !j.saldoReal, j); }
console.log('B802: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
