// Teste do B824 — conta igual não é conta errada: a troca (B802) só manda cancelar e refazer quando a conta informada é
// DIFERENTE da que já está nas propostas; e o cancelamento só sai com o New Corban lido (conta e assinatura).
// uso: TZ=UTC node --no-warnings nuvem/teste_b824.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
let AGORA = Date.UTC(2026, 11, 23, 15, 0, 0);
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b824_teste.mjs', SRC.replace('export default {', 'const WORKER824 = {') + '\nexport { trocaConta802, contaIgual824, f2Ajusta };\n');
const W = await import('/tmp/worker_b824_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const CPF = '01234567890', FONE = '5511970000824', N1 = '980000001', N2 = '980000002';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
const pay = (o = {}) => Object.assign({ type: 'CONTA_CORRENTE', bank_code: 41, branch: '0475', account: '351234567', account_digit: '0', branch_digit: null }, o);
const prop = (num, o = {}) => ({ id: +num - 970000000, stage: o.stage || 'awaiting_formalization', customer: { cpf: CPF, name: 'CLIENTE DO TESTE' }, proposal: { bank: { name: 'Banco C6' } }, bank_reference: { proposal_number: num, bank_status: o.st || 'PENDENTE FORMALIZACAO' }, dates: { created_at: '2026-12-23 11:38:00', cancellation_date: null }, payment: o.semPg ? undefined : pay(o.pg || {}) });
function mundo(o = {}) { AGORA = Date.UTC(2026, 11, 23, 15, 0, 0); globalThis.__nc822 = { t: 0, n: 0 }; db.exec('DELETE FROM kv; DELETE FROM cnt; DELETE FROM f2');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { pedidos: [], listas: 0, props: o.props || [prop(N1), prop(N2)] };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u);
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(String(url))) return R({});
    if (/\/proposals\?search=/.test(u)) { S.listas++; if (o.falhaLista && S.listas >= o.falhaLista) return R({ message: 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.' }, 429); return R({ data: S.props }); }
    let mm; if ((mm = u.match(/\/proposals\/(\d+)$/))) { if (o.falhaDet) return R({ message: 'erro' }, 500); const x = S.props.find(p => String(p.id) === mm[1]); return x ? R({ data: x }) : R({}, 404); }
    return R({ data: [] }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 86400000);
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  poe('portjob:' + CPF, { cpf: CPF, estado: 'enviado', fone: FONE, nome: 'Cliente', ops: [{ banco: 'C6', propostas: [N1, N2] }], so: [], t0: AGORA - 600000 });
  poe('batida_viva', String(AGORA)); poe('doc_central', String(AGORA));
  return { env, S, kv, poe, cnt, job: () => JSON.parse(kv('portjob:' + CPF)), ordens: () => { try { return JSON.parse(kv('canc_ord') || '[]'); } catch (e) { return []; } } }; }
const P0 = () => ({ fone: FONE, fEnvio: FONE, cpf: CPF, nm: 'Cliente', nome: 'CLIENTE DO TESTE', st: 'gente', ficha: { nome: 'CLIENTE DO TESTE' } });
const MESMA = { banco: '041', agencia: '0475', conta: '3512345670', tipo_conta: 'CORRENTE' };   // como vem do pedido do agente: conta e dígito juntos
const OUTRA = { banco: '041', agencia: '0475', conta: '3599999991', tipo_conta: 'CORRENTE' };

// ───── 1. o que é "mesma conta" ─────
T('conta e dígito juntos = conta e dígito separados', W.contaIgual824(MESMA, pay()));
T('zeros à esquerda no banco, na agência e na conta não mudam nada', W.contaIgual824({ banco: '41', agencia: '475', conta: '0003512345670' }, pay()) && W.contaIgual824(MESMA, pay({ bank_code: '041', branch: '475', account: '00351234567' })));
T('dígito X vale 0', W.contaIgual824({ banco: '001', agencia: '1234', conta: '12345X' }, { bank_code: 1, branch: '1234', account: '12345', account_digit: 'X' }) && W.contaIgual824({ banco: '001', agencia: '1234', conta: '123450' }, { bank_code: 1, branch: '1234', account: '12345', account_digit: 'x' }));
T('dígito diferente → outra conta', !W.contaIgual824(MESMA, pay({ account_digit: '9' })));
T('número diferente → outra conta', !W.contaIgual824(OUTRA, pay()));
T('banco diferente → outra conta', !W.contaIgual824(MESMA, pay({ bank_code: 33 })));
T('agência diferente → outra conta', !W.contaIgual824(MESMA, pay({ branch: '3155' })));
T('sem dado de um dos lados → não é igual', !W.contaIgual824(MESMA, {}) && !W.contaIgual824(null, pay()) && !W.contaIgual824({}, pay()) && !W.contaIgual824(MESMA, null));

// ───── 2. troca: conta igual → não cancela nem refaz ─────
let M = mundo(); let r = await W.trocaConta802(M.env, P0(), FONE, MESMA, 'AJUSTAR DADOS conta=…');
T('conta igual: devolve o motivo ao agente (não é conta errada)', typeof r === 'string' && /MESMA/.test(r) && /não cancelei nem redigitei/.test(r) && /links já enviados continuam valendo/.test(r), r);
T('conta igual: nenhuma ordem de cancelamento', M.ordens().length === 0, M.ordens()); T('conta igual: a troca continua como estava (links enviados)', M.job().estado === 'enviado' && M.job().ops[0].propostas.join() === N1 + ',' + N2 && !M.job().espCanc802, M.job());
T('conta igual: conta b824_igual e não conta troca de conta', M.cnt('b824_igual') === 1 && M.cnt('b802_troca_conta') === 0, { i: M.cnt('b824_igual'), t: M.cnt('b802_troca_conta') });

// ───── 3. troca: conta diferente → como antes (cancela as do C6 e refaz) ─────
M = mundo(); r = await W.trocaConta802(M.env, P0(), FONE, OUTRA, 'AJUSTAR DADOS conta=…');
T('conta diferente: segue a regra B802', r === 1 && M.job().estado === 'pede_conta' && M.job().espCanc802.join() === N1 + ',' + N2, { r, j: M.job() });
T('conta diferente: ordem de cancelamento das duas do C6', M.ordens().length === 2 && M.ordens()[0].num === N1 && M.ordens()[1].num === N2, M.ordens());
// uma igual e outra diferente → ainda é conta errada (refaz)
M = mundo({ props: [prop(N1), prop(N2, { pg: { account: '111111111' } })] }); r = await W.trocaConta802(M.env, P0(), FONE, MESMA, 'x');
T('uma proposta com a conta certa e outra com a errada → refaz', r === 1 && M.job().estado === 'pede_conta', { r, j: M.job() });

// ───── 4. troca: sem leitura do New Corban → não cancela nada ─────
M = mundo({ falhaLista: 2 }); r = await W.trocaConta802(M.env, P0(), FONE, OUTRA, 'x');   // a 1ª leitura (assinatura, antiga) passa; a 2ª (conta) leva o limite
T('New Corban no limite na conferência: NÃO cancela e pede para repetir', typeof r === 'string' && /não consegui conferir/.test(r) && /não cancelo nada/.test(r) && M.ordens().length === 0 && M.job().estado === 'enviado', { r, o: M.ordens(), j: M.job().estado }); T('conta b824_semler', M.cnt('b824_semler') === 1);
M = mundo({ props: [prop(N1)] }); r = await W.trocaConta802(M.env, P0(), FONE, OUTRA, 'x');
T('proposta da troca que não aparece no New Corban: NÃO cancela', typeof r === 'string' && /não consegui conferir/.test(r) && M.ordens().length === 0, { r, o: M.ordens() });
M = mundo({ props: [prop(N1), prop(N2, { semPg: 1 })] }); r = await W.trocaConta802(M.env, P0(), FONE, OUTRA, 'x');
T('proposta sem os dados da conta na leitura: NÃO cancela', typeof r === 'string' && /não consegui conferir/.test(r) && M.ordens().length === 0, { r });
// New Corban fora nas DUAS leituras: antes a assinatura passava como "não assinada" e a ordem saía
M = mundo({ falhaLista: 1 }); r = await W.trocaConta802(M.env, P0(), FONE, OUTRA, 'x');
T('New Corban fora do ar desde o começo: NÃO cancela (antes a ordem saía sem conferir a assinatura)', typeof r === 'string' && /não consegui conferir/.test(r) && M.ordens().length === 0 && M.job().estado === 'enviado', { r, o: M.ordens() });

// ───── 5. troca: assinada → nunca cancela ─────
M = mundo({ props: [prop(N1), prop(N2, { stage: 'in_progress', st: 'AGUARDA AVERBACAO' })] }); r = await W.trocaConta802(M.env, P0(), FONE, OUTRA, 'x');
T('proposta já assinada: não cancela, avisa o agente', typeof r === 'string' && /JÁ FOI ASSINADA/.test(r) && M.ordens().length === 0 && M.job().estado === 'enviado', { r });

// ───── 6. chave desligada → como antes ─────
M = mundo({ env: { B824: '0' } }); r = await W.trocaConta802(M.env, P0(), FONE, MESMA, 'x');
T('B824 = 0 → volta ao de antes (refaz mesmo com a conta igual)', r === 1 && M.job().estado === 'pede_conta' && M.ordens().length === 2, { r });

// ───── 7. fora do caso: sem troca digitada → nada muda ─────
M = mundo(); M.poe('portjob:' + CPF, { cpf: CPF, estado: 'extrato', fone: FONE }); r = await W.trocaConta802(M.env, P0(), FONE, MESMA, 'x');
T('troca ainda sem proposta: o B802 não entra (devolve 0)', r === 0 && M.S.listas === 0, { r, l: M.S.listas });

// ───── 8. empréstimo novo: só a conta mudou e é a mesma → não redigita ─────
const PN = () => ({ fone: FONE, fEnvio: FONE, cpf: CPF, nm: 'Cliente', st: 'feito', banco: 'C6', lib: '21.790,35', parc: '491,70', prazo: '108', proposta: N1, propNc: String(+N1 - 970000000), ficha: { nome: 'CLIENTE DO TESTE', numero: '10' }, tipo: 'aceite' });
M = mundo(); db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'feito', AGORA, JSON.stringify(PN()));
r = await W.f2Ajusta(M.env, PN(), { conta: MESMA }, 'agente: AJUSTAR DADOS');
T('empréstimo novo com a mesma conta: não redigita e diz por quê', typeof r === 'string' && /MESMA/.test(r) && /não redigitei/.test(r) && !M.S.pedidos.some(p => /^POST /.test(p) && /newcorban|integrations|simulat/i.test(p)), { r, p: M.S.pedidos.filter(p => /^POST/.test(p)) });
T('empréstimo novo com a mesma conta: o pedido continua com o link (estado não muda)', db.prepare('SELECT st FROM f2 WHERE fone = ?').get(FONE).st === 'feito' && M.cnt('b824_igual_novo') === 1);
M = mundo({ falhaDet: 1 }); db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'feito', AGORA, JSON.stringify(PN()));
r = await W.f2Ajusta(M.env, PN(), { conta: MESMA }, 'agente: AJUSTAR DADOS').catch(e => 'erro: ' + e.message);
T('empréstimo novo sem leitura do New Corban: segue como antes (não usa a regra nova)', !/MESMA/.test(String(r)) && M.cnt('b824_igual_novo') === 0, r);
M = mundo(); db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'feito', AGORA, JSON.stringify(PN()));
r = await W.f2Ajusta(M.env, PN(), { conta: OUTRA }, 'agente: AJUSTAR DADOS').catch(e => 'erro: ' + e.message);
T('empréstimo novo com OUTRA conta: segue a regra de antes (B503)', !/MESMA/.test(String(r)) && M.cnt('b824_igual_novo') === 0, r);
M = mundo(); db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'feito', AGORA, JSON.stringify(PN()));
r = await W.f2Ajusta(M.env, PN(), { conta: MESMA, numero: '55' }, 'agente: AJUSTAR DADOS').catch(e => 'erro: ' + e.message);
T('mesma conta MAIS outro dado (número da casa) → redigita como antes', !/MESMA/.test(String(r)) && M.cnt('b824_igual_novo') === 0, r);

console.log(`B824: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
