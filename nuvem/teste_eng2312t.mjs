// Teste AUM_NUMDUV + B829_FP (c) (engenheiro 23/12, falha 3921). Mundo de mentira copiado do teste_aum.
// Zap, New Corban e D1 são de mentira. uso: node --no-warnings nuvem/teste_eng2312t.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { semmVivo, aumOfereceP, aumBonus, AUM_BONUS_TX, AUM_TX_AMBOS, aumCalc, aumOfereceSem, aumTrata, aumPoe, b829Fp, desac829, aumRelogio, aumLe, aumAgenda, aumPzOf, aumAtivo, cltAtivo, ncEhAum, AUM_TX, AUM_SIM, AUM_NAO, AUM_ET_LINK, AUM_ET_D };\n';
const tmp = '/tmp/worker_eng2312t_teste.mjs'; fs.writeFileSync(tmp, src);
const W = await import(tmp);
let ok = 0, er = 0; const T = (nome, cond, info) => { if (cond) { ok++; } else { er++; console.log('ERRO:', nome, info === undefined ? '' : JSON.stringify(info).slice(0, 500)); } };

const FONE = '5531900000002';
const ofertaQ = { status: 'completed', result: { simulations: [{ status: 'success', eligibility: 'enabled_eligible', offer_token: 'tokQ', released_amount: 1850.71, installment: 42, term: 108, table_id: 617, table_name: '000617 Novo Aumento 108x 1,85%', rate: 1.85 }] } };
const ofertaF = { status: 'completed', result: { simulations: [{ status: 'success', eligibility: 'enabled_eligible', offer_token: 'tokFI', released_amount: 1900, installment: 42, term: 108, table_id: 71714, table_name: 'INSS NOVO ILETRADO SB', rate: 1.85 }, { status: 'success', eligibility: 'enabled_eligible', offer_token: 'tokF1', released_amount: 1853, installment: 42, term: 108, table_id: 72397, table_name: 'Inss Novo Smart 1 - (De 1.500,00 a 5.000,00) SB', rate: 1.85 }, { status: 'success', eligibility: 'enabled_eligible', offer_token: 'tokF90', released_amount: 1747.74, installment: 42, term: 108, table_id: 72419, table_name: 'Inss Novo Smart 1 - (De 1.500,00 a 5.000,00) 90 DIAS SB', rate: 1.85 }] } };
const ofertaFsoIletrado = { status: 'completed', result: { simulations: [{ status: 'success', eligibility: 'enabled_eligible', offer_token: 'tokFI', released_amount: 1900, installment: 42, term: 108, table_id: 71714, table_name: 'INSS NOVO ILETRADO SB', rate: 1.85 }] } };
const semOferta = { status: 'completed', result: { simulations: [{ status: 'rejected', rejection_reason: 'Sem margem de aumento' }] } };
function mundo(opt = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');
  const M = { msgs: [], etq: [], enc: 0, sims: [], digs: [], notas: 0, sim: opt.sim || ofertaQ, op: opt.op || { status: 'completed', bank_external_id: 'QUA0001', proposal_id: 77, result: { formalization_link: 'https://signer.exemplo/abc' } }, stage: opt.stage || 'awaiting_formalization' };
  const kv = new Map();
  const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', AG_URL: '', TESTE_FONES: '5500000000000', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, opt.env || {});
  let nId = 0;
  globalThis.fetch = async (u, init = {}) => { u = String(u); const m = (init.method || 'GET').toUpperCase(); let body = null; try { body = init.body ? JSON.parse(init.body) : null; } catch (e) {}
    const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (/\/api\/v2\/conversations\/chatId\//.test(u)) return R({ conversation: { _id: 'c'.repeat(24), sessionId: 'sess', etiquetas: [], stageId: '' } });
    if (/\/api\/v2\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: [] });
    if (/\/api\/whatsapp\/message\//.test(u)) { if (body) M.msgs.push(String(body.message || '').replace(/⁣/g, '').trim()); return R({ ok: 1 }); }
    if (/\/api\/vincular_etiquetas/.test(u)) { M.etq.push(...(body.labels_to_add || [])); return R({ ok: 1 }); }
    if (/\/api\/conversa\/encerrar/.test(u)) { M.enc++; return R({ ok: 1 }); }
    if (/\/comment$/.test(u)) { M.notas++; return R({ ok: 1 }); }
    const s = /\/integrations\/([a-z0-9]+)\/simulate-margin/.exec(u); if (s && m === 'POST') { const id = s[1] + '-' + (++nId); M.sims.push({ banco: s[1], body }); return R({ data: { execution_id: id, status: 'pending' } }, 202); }
    if (/\/integrations\/executions\//.test(u)) return R({ data: (opt.seq && opt.seq.length) ? opt.seq.shift() : M.sim });
    const d = /\/integrations\/([a-z0-9]+)\/send-margin/.exec(u); if (d && m === 'POST') { M.digs.push({ banco: d[1], body }); return R({ data: { operation_id: 'op1' } }); }
    if (/\/integrations\/operations\//.test(u)) return R({ data: M.op });
    if (/\/proposals\?search=/.test(u)) return R({ data: [{ stage: M.stage, bank_reference: { proposal_number: 'QUA0001' }, proposal: { table_name: '000617 Novo Aumento 108x 1,85%' } }] });
    return R({});
  };
  const x = { fone: FONE, fEnvio: FONE, sid: 'sess', conv: 'c'.repeat(24), nome: 'Maria Teste', cpf: '12345678909', teste: 0, L: async () => {}, E: {}, ag: Date.now() };
  const f = Object.assign({ nome: 'MARIA DA SILVA', nascimento: '10/05/1958', beneficio: '1234567890', ddb: '01/02/2010', valorBeneficio: 1621, idade: 68, especie: '41', margem: 0, conta: { banco: '104', agencia: '1234', conta: '123456', tipo: 'CORRENTE', completa: 1, corrente: 1 }, cadastro: { cep: '30110000', endereco: 'RUA A', numero: '10', bairro: 'CENTRO', cidade: 'BELO HORIZONTE', uf: 'MG', genero: 'F' } }, opt.f || {});
  const est = () => { try { const r = db.prepare('SELECT v FROM aum').get(); return r ? JSON.parse(r.v) : null; } catch (e) { return null; } };
  const volta = min => { db.prepare("UPDATE aum SET t = t - ?1, v = json_set(v, '$.tLink', json_extract(v, '$.tLink') - ?1, '$.tOf', json_extract(v, '$.tOf') - ?1)").run(min * 60000); };
  return { M, env, db, x, f, est, volta };
}
const base = x => Object.assign({ fone: FONE, fEnvio: FONE, sid: 'sess', conv: 'c'.repeat(24), nm: 'Jose', cpf: '11144477735', esp: '41', idade: 60, st: 'oferta', origem: 'sem', banco: 'QUALIBANK', libOf: '1.850,71', parcOf: '42,00', parc: 42, t: Date.now(), ficha: { nome: 'JOSE TESTE', nascimento: '01/01/1966', beneficio: '1234567890', renda: 1621 }, conta: null }, x || {});
const cena = async (falas, x, e) => { const w = mundo({ env: e || {} }); await W.aumLe(w.env, FONE); await W.aumPoe(w.env, base(x)); const r = []; for (const f of falas) r.push(await W.aumTrata(w.env, FONE, f, {})); w.r = r; w.A = await W.aumLe(w.env, FONE); w.ace = w.M.msgs.some(m => /Já estou preparando a sua pré-proposta/.test(m)); return w; };
const OUTRO = 'Mais eu queria. Fazer a portabilidade do empréstimo, que tenho no C6'; let c;
c = await cena([OUTRO, '1']); T('N1 pedido diferente e depois "1" → não digita, agente trata', !c.ace && c.A.st === 'oferta' && c.r[1] === true && !c.M.digs.length, { a: c.A, m: c.M.msgs });
c = await cena([OUTRO, 'Sim']); T('N2 "Sim" depois de outro assunto continua aceite', c.ace, c.A);
c = await cena(['1']); T('N3 "1" direto na oferta continua aceite', c.ace, c.A);
c = await cena([OUTRO, '1'], {}, { AUM_NUMDUV: '0' }); T('N4 chave 0 → como antes', c.ace, c.A);
c = await cena(['1'], { outro: { t: Date.now() - 31 * 60000, x: OUTRO } }); T('N5 passados 30 min → volta a valer', c.ace, c.A);
c = await cena([OUTRO, '2']); T('N6 "2" continua não', !c.ace && c.A.st === 'nao', c.A);
c = await cena([OUTRO, '1'], { origem: 'com' }); T('N7 cliente com simulação normal: também não digita', c.r[0] === false && !c.ace && c.A.st === 'oferta', c.A);
c = await cena(['ok', '1']); T('N8 cortesia não conta como pedido diferente', c.ace, c.A);
const d = (t, n) => W.desac829(W.b829Fp({}, t, n || 0), n || 0); const g = r => !!(r && r.g === 2);
T('F1 "só vale se você confirmar pelo celular" não acusa', !g(d('Se chegar um link do aumento, ele só vale se você confirmar pelo celular. Qual você prefere?')));
T('F2 "só vale se esse dinheiro ajudar muito" continua acusando', g(d('então só vale se esse dinheiro ajudar muito agora.')));
T('F3 frase boa junto com frase ruim continua acusando', g(d('Ele só vale se você confirmar. Mas não compensa fazer.')));
T('F4 "só vale se você precisar" continua acusando', g(d('só vale se você precisar muito')));
console.log('teste_eng2312t: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
