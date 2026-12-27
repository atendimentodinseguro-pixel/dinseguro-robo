// Teste da B1050 (engenheiro 27/12, falhas 4627 e 4630): troca com a conta certa e aumento com a conta errada. Mundo copiado do teste_b824; dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1050.mjs (WORKER=outra cópia)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
let AGORA = Date.UTC(2026, 11, 23, 15, 0, 0);
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1050_teste.mjs', SRC.replace('export default {', 'const WORKER824 = {') + '\nexport { trocaConta802, contaIgual824, aumPoe, aumLe, aum1050 };\n');
const W = await import('/tmp/worker_b1050_teste.mjs');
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

const NA = 'QUA0009999001', AUMENTO = o => Object.assign(prop('970000500', { pg: { bank_code: 389, branch: '0001', account: '111222', account_digit: '3' } }), { bank_reference: { proposal_number: NA, bank_status: 'PENDENTE FORMALIZACAO' } }, o || {});
async function caso(o = {}) { const M = mundo({ env: o.env, props: [prop(N1, o.t || {}), prop(N2, o.t || {}), ...(o.semAum ? [] : [o.aum || AUMENTO()])] }); M.env.AUM = '1';
  await W.aumPoe(M.env, Object.assign({ fone: FONE, fEnvio: FONE, conv: 'aaaaaaaaaaaaaaaaaaaa0824', sid: 'sid', nm: 'Cliente', nome: 'cliente', cpf: CPF, banco: 'QUALIBANK', parc: 108.22, st: 'link', proposta: NA, link: 'https://x.y/z', origem: 'sem', prox: 0 }, o.A || {}));
  const r = await W.trocaConta802(M.env, P0(), FONE, o.conta || MESMA, 'AJUSTAR DADOS conta=1'); const r2 = typeof r === 'string' && /é a MESMA que já/.test(r) ? 0 : r; const A = await W.aumLe(M.env, FONE); return { r, r2, A, n: M.cnt('b1050_aum'), canc: M.ordens().length }; }
const refez = x => x.r2 === 1 && x.n === 1 && x.A.ctRef === 1 && (x.A.propAnt || []).includes(NA) && x.A.proposta !== NA && !x.canc, parou = x => x.r2 === 0 && x.A.st === 'link' && x.A.proposta === NA && !x.A.ctRef && !x.canc;
let x = await caso(); T('caso real: troca certa, aumento errado → refaz só o aumento, sem cancelar', refez(x), x);
T('a conta guardada é a que o agente mandou', String((x.A.contaCli || {}).banco) === MESMA.banco && x.A.contaCli.conta === MESMA.conta, x.A.contaCli);
x = await caso({ aum: AUMENTO({ payment: pay() }) }); T('aumento também já tem a conta certa: não refaz', parou(x) && x.n === 0, x);
x = await caso({ aum: AUMENTO({ payment: undefined }) }); T('sem a conta do aumento no New Corban: não refaz', parou(x), x);
x = await caso({ semAum: 1 }); T('aumento fora da lista: não refaz', parou(x), x);
x = await caso({ aum: AUMENTO({ stage: 'in_progress', dates: { created_at: '2026-12-23 11:38:00', signature_date: '2026-12-23 11:50:00', formalized_at: '2026-12-23 11:50:00', cancellation_date: null }, bank_reference: { proposal_number: NA, bank_status: 'AGUARDANDO AVERBACAO' } }) }); T('aumento assinado: não redigita, devolve o motivo', typeof x.r2 === 'string' && /ASSINADA/.test(x.r2) && x.A.proposta === NA && !x.A.ctRef, x);
x = await caso({ A: { st: 'oferta', proposta: '' } }); T('aumento ainda sem proposta: não mexe', x.r2 === 0 && !x.A.ctRef, x);
x = await caso({ A: { combo: 1 } }); T('aumento em combo: não mexe', parou(x), x);
x = await caso({ A: { cpf: '99999999999' } }); T('aumento de outro CPF: não mexe', parou(x), x);
x = await caso({ env: { B1050: '0' } }); T('B1050 = 0: como antes', parou(x), x);
x = await caso({ conta: OUTRA }); T('conta nova para a troca também: segue o B802, sem passar por aqui', x.n === 0, x);
console.log('teste_b1050: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
