// Teste SEM ENVIO do bloco do AUMENTO DE SALÁRIO do worker.js (oferta B507, SIM, digitação, link, assinatura, "quando cai").
// Zap, New Corban e D1 são de mentira. uso: node --no-warnings nuvem/teste_aum.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { semmVivo, aumOfereceP, aumBonus, AUM_BONUS_TX, AUM_TX_AMBOS, aumCalc, aumOfereceSem, aumTrata, aumRelogio, aumLe, aumAgenda, aumPzOf, aumAtivo, cltAtivo, ncEhAum, AUM_TX, AUM_SIM, AUM_NAO, AUM_ET_LINK, AUM_ET_D };\n';
const tmp = '/tmp/worker_aum_teste.mjs'; fs.writeFileSync(tmp, src);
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
  const env = Object.assign({ B1216_QUALI: '0', /* o aumento no Quali junto com o novo está em teste_b1216 */ ZR_API_KEY: 'x', NC_TOKEN: 'y', AG_URL: '', TESTE_FONES: '5500000000000', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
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

/* ---------- conta (B508) ---------- */
T('A01 mínimo → Qualibank parcela 42,70 (B1294)', (r => r.ok && r.banco === 'QUALIBANK' && r.parc === 42.7)(W.aumCalc({ valorBeneficio: 1621, idade: 66, especie: '41' })), W.aumCalc({ valorBeneficio: 1621, idade: 66, especie: '41' }));
T('A02 invalidez 66 anos → FACTA (B520)', (r => r.ok && r.banco === 'FACTA')(W.aumCalc({ valorBeneficio: 1621, idade: 66, especie: '32', ddb: '01/01/2000' })));
T('A02b invalidez 60 anos → FACTA; 59 anos fora (B520)', W.aumCalc({ valorBeneficio: 1621, idade: 60, especie: '32' }).banco === 'FACTA' && !W.aumCalc({ valorBeneficio: 1621, idade: 59, especie: '32', ddb: '01/01/2000' }).ok);
T('A03 pensão < 45 → FACTA (B520); pensão 45+ → Qualibank', W.aumCalc({ valorBeneficio: 2000, idade: 40, especie: '21' }).banco === 'FACTA' && W.aumCalc({ valorBeneficio: 2000, idade: 50, especie: '21' }).banco === 'QUALIBANK');
T('A03b AUM_FINV = 0 volta ao B508 (invalidez e pensão < 45 fora)', !W.aumCalc({ env: { AUM_FINV: '0' }, valorBeneficio: 1621, idade: 66, especie: '32', ddb: '01/01/2000' }).ok && !W.aumCalc({ env: { AUM_FINV: '0' }, valorBeneficio: 2000, idade: 40, especie: '21' }).ok);
T('B524a Antonio: benefício R$ 2.021,57 com base de cálculo R$ 1.211,06 → conta pelo VALOR (~R$ 34,88), não pelo mínimo', (r => r.ok && Math.abs(r.parc - 34.88) < 0.6)(W.aumCalc({ valorBeneficio: 2021.57, base: 1211.06, idade: 68, especie: '42' })), W.aumCalc({ valorBeneficio: 2021.57, base: 1211.06, idade: 68, especie: '42' }));
T('B524b sem o valor e base abaixo do mínimo → não calcula', !W.aumCalc({ base: 1211.06, idade: 68, especie: '42' }).ok);
T('B524c margem negativa na CONSULTA → pede extrato (não oferece)', (r => !r.ok && r.pedeExtrato === 1)(W.aumCalc({ valorBeneficio: 1621, idade: 66, especie: '41', margem: -10, extrato: false })));
T('B524d negativo no EXTRATO maior que o aumento → não faz', (r => !r.ok && !r.pedeExtrato)(W.aumCalc({ valorBeneficio: 2021.57, idade: 68, especie: '42', margem: -257.12, extrato: true })));
T('B524e negativo no EXTRATO menor que o aumento → parcela = aumento − negativo', (r => r.ok && Math.abs(r.parc - (42.7 - 10)) < 0.01)(W.aumCalc({ valorBeneficio: 1621, idade: 66, especie: '41', margem: -10, extrato: true })), W.aumCalc({ valorBeneficio: 1621, idade: 66, especie: '41', margem: -10, extrato: true }));
T('B524f AUM_NEG = 0 ignora o negativo', W.aumCalc({ env: { AUM_NEG: '0' }, valorBeneficio: 1621, idade: 66, especie: '41', margem: -10 }).ok);
{ const w = mundo({ f: { margem: -50 } }); const okOf = await W.aumOfereceSem(w.env, w.x, w.f); T('B524g sem margem com margem negativa na consulta → pede o extrato, não simula', okOf === true && w.M.sims.length === 0 && w.M.msgs.length === 1 && /extrato de empréstimo/.test(w.M.msgs[0]), w.M.msgs);
  const ok2 = await W.aumOfereceSem(w.env, w.x, w.f); T('B524h não pede o extrato 2x em 7 dias', ok2 === false && w.M.msgs.length === 1); }
T('A04 LOAS fora', !W.aumCalc({ valorBeneficio: 1621, idade: 70, especie: '88' }).ok);
T('A08 78 anos fora do aumento', !W.aumCalc({ valorBeneficio: 1621, idade: 78, especie: '41' }).ok && /idade 78/.test(W.aumCalc({ valorBeneficio: 1621, idade: 78, especie: '41' }).m));
T('A09 74 anos fora, 73 entra', !W.aumCalc({ valorBeneficio: 1621, idade: 74, especie: '41' }).ok && W.aumCalc({ valorBeneficio: 1621, idade: 73, especie: '41' }).ok);
T('A05 SIM / não', W.AUM_SIM.test('SIM') && W.AUM_SIM.test('sim quero') && W.AUM_SIM.test('1') && W.AUM_NAO.test('não') && W.AUM_NAO.test('2') && !W.AUM_SIM.test('sim mas quanto fica a parcela?'));
T('A06 proposta de aumento reconhecida pela tabela', W.ncEhAum({ proposal: { table_name: '000617 Novo Aumento 108x 1,85%' } }) && !W.ncEhAum({ proposal: { table_name: '000631 Novo 108x 1,85%' } }));
T('A06b aumento da FACTA (tabela Smart) reconhecido pelo produto', W.ncEhAum({ proposal: { table_name: 'Inss Novo Smart 1 - (De 1.500,00 a 5.000,00) SB', product: { id: 12, name: 'Aumento Salarial' } } }) && !W.ncEhAum({ proposal: { table_name: 'Inss Novo Smart 1 - (De 1.500,00 a 5.000,00) SB', product: { id: 1, name: 'Margem Livre' } } }));
T('A07 texto B507', /conferi aqui: hoje a sua margem para empréstimo novo está toda usada/.test(W.AUM_TX.oferta('Maria', '1.850,71', '42,00', false)) && /cerca de R\$ 1\.850,71/.test(W.AUM_TX.oferta('Maria', '1.850,71', '42,00', false)) && /responder \*SIM\*/.test(W.AUM_TX.oferta('', '1', '2', false)));

/* ---------- sem margem → oferta → SIM → link → assinou → quando cai ---------- */
{ const w = mundo(); const okOf = await W.aumOfereceSem(w.env, w.x, w.f);
  T('B01 oferta saiu', okOf === true && w.M.msgs.length === 1, w.M.msgs);
  T('B02 oferta com o valor e a parcela do BANCO', /R\$ 1\.850,71/.test(w.M.msgs[0]) && /R\$ 42,00/.test(w.M.msgs[0]), w.M.msgs[0]);
  T('B03 simulou na Quali com margem de aumento e tabela 617', w.M.sims.length === 1 && w.M.sims[0].banco === 'qualibank' && w.M.sims[0].body.margin_type === 'increase' && w.M.sims[0].body.table_id === 617 && w.M.sims[0].body.installment_amount === 42.7, w.M.sims);
  let A = w.est(); T('B04 estado oferta', A && A.st === 'oferta' && A.libOf === '1.850,71', A);
  T('B05 cliente em oferta conta como ativo (zelador não mexe)', await W.cltAtivo(w.env, FONE) === true);
  const r1 = await W.aumTrata(w.env, FONE, 'Sim', {}); A = w.est();
  T('B06 SIM → digitou com a mesma oferta (sem simular de novo)', r1 === true && w.M.digs.length === 1 && w.M.sims.length === 1 && w.M.digs[0].body.offer_token === 'tokQ', { digs: w.M.digs.length, sims: w.M.sims.length });
  T('B07 link enviado e etiqueta 05 A', A.st === 'link' && w.M.msgs.some(m => m.includes('https://signer.exemplo/abc')) && w.M.etq.includes(W.AUM_ET_LINK), { st: A.st, msgs: w.M.msgs, etq: w.M.etq });
  T('B09 aumento no Quali: o cliente manda o documento no link (formalization_type ligado — Stefany 13/12 10:33)', w.M.digs[0].body.bank_options && w.M.digs[0].body.bank_options.formalization_type === true, w.M.digs[0].body.bank_options);
  T('B08 digitação Quali com conta e benefício', w.M.digs[0].banco === 'qualibank' && w.M.digs[0].body.bank_account && w.M.digs[0].body.client.enrollment === '1234567890', w.M.digs[0].body);
  w.M.stage = 'in_progress'; w.volta(11); await W.aumRelogio(w.env); A = w.est();
  T('B09b assinou → etiqueta Aumento_sal_aguarda_desbloq (tag do aumento em andamento)', w.M.etq.includes('6b1ea7722d532a3a48919cf8'), w.M.etq);
  T('B09 assinou → aguarda + etiqueta 05 D + mensagem', A.st === 'aguarda' && w.M.etq.includes(W.AUM_ET_D) && w.M.msgs.some(m => /registrada/.test(m)), { st: A.st, etq: w.M.etq });
  const n0 = w.M.msgs.length; const r2 = await W.aumTrata(w.env, FONE, 'quando cai o dinheiro?', {});
  T('B10 "quando cai" respondido sozinho', r2 === true && w.M.msgs.length === n0 + 1 && /entre janeiro e fevereiro/.test(w.M.msgs[n0]), w.M.msgs.slice(n0));
  const r3 = await W.aumTrata(w.env, FONE, '12345678909', {}); T('B11 CPF novo segue o fluxo normal', r3 === false);
  T('B12 assinado não conta como ativo', await W.aumAtivo(w.env, FONE) === false);
}
/* ---------- sem oferta no banco → sem margem de sempre ---------- */
{ const w = mundo({ sim: semOferta }); const okOf = await W.aumOfereceSem(w.env, w.x, w.f); T('C01 banco sem oferta → não oferece (sem margem de sempre)', okOf === false && w.M.msgs.length === 0 && !w.est(), w.M.msgs); }
{ const w = mundo({ f: { especie: '32', idade: 55 } }); const okOf = await W.aumOfereceSem(w.env, w.x, w.f); T('C02 invalidez abaixo de 60 → não oferece', okOf === false && w.M.sims.length === 0); }
{ const w = mundo({ f: { especie: '32', idade: 66 }, sim: ofertaF }); const okOf = await W.aumOfereceSem(w.env, w.x, w.f);
  T('C04 invalidez 66 → oferta pela FACTA Smart (nunca Quali)', okOf === true && w.M.sims.length === 1 && w.M.sims[0].banco === 'facta' && w.M.sims[0].body.margin_type === 'increase' && /R\$ 1\.853,00/.test(w.M.msgs[0] || ''), { sims: w.M.sims.map(s => s.banco), m: w.M.msgs });
  await W.aumTrata(w.env, FONE, 'sim', {}); const A = w.est();
  T('C05 SIM → digita na FACTA no produto 12 (Aumento Salarial) com a oferta Smart', w.M.digs.length === 1 && w.M.digs[0].banco === 'facta' && w.M.digs[0].body.product_id === 12 && w.M.digs[0].body.offer_token === 'tokF1' && A.st === 'link', { digs: w.M.digs.map(d => [d.banco, d.body.product_id, d.body.offer_token]), st: A.st }); }
{ const w = mundo({ f: { especie: '32', idade: 66 }, sim: ofertaFsoIletrado }); const okOf = await W.aumOfereceSem(w.env, w.x, w.f); T('C06 FACTA sem Smart (só iletrado) → não oferece', okOf === false && w.M.msgs.length === 0); }
{ const w = mundo({ f: { especie: '21', idade: 40, extr: { base: 1621 } }, sim: ofertaF }); const okOf = await W.aumOfereceSem(w.env, w.x, w.f); T('C07 pensão 40 anos → FACTA Smart, nunca Quali', okOf === true && w.M.sims.every(s => s.banco === 'facta'), w.M.sims.map(s => s.banco)); }
{ const w = mundo({ sim: ofertaF }); const okOf = await W.aumOfereceSem(w.env, w.x, w.f); T('C08 aposentado comum → só Quali (nunca FACTA)', w.M.sims.length >= 1 && w.M.sims.every(s => s.banco === 'qualibank'), w.M.sims.map(s => s.banco)); }
{ const w = mundo({ env: { AUM_ON: '0' } }); const okOf = await W.aumOfereceSem(w.env, w.x, w.f); T('C03 AUM_ON = 0 desliga', okOf === false && w.M.sims.length === 0); }
/* ---------- não / outra coisa / lembrete / 24 h ---------- */
{ const w = mundo(); await W.aumOfereceSem(w.env, w.x, w.f); const r = await W.aumTrata(w.env, FONE, 'não', {}); T('D01 não → agradece, encerra', r === true && w.est().st === 'nao' && w.M.enc === 1 && w.M.digs.length === 0); }
{ const w = mundo(); await W.aumOfereceSem(w.env, w.x, w.f); const r = await W.aumTrata(w.env, FONE, 'obrigada', {}); T('D02 cortesia → nada', r === true && w.M.msgs.length === 1 && w.est().st === 'oferta'); }
{ const w = mundo(); await W.aumOfereceSem(w.env, w.x, w.f); const n = w.M.msgs.length; const r = await W.aumTrata(w.env, FONE, 'isso é golpe?', {}); T('D03 outra coisa → agente, sem mensagem da nuvem', r === true && w.M.msgs.length === n && w.est().st === 'oferta'); }
{ const w = mundo(); await W.aumOfereceSem(w.env, w.x, w.f); w.volta(41); const h = new Date(Date.now() - 3 * 3600000).getUTCHours(); await W.aumRelogio(w.env); const A = w.est();
  if (h >= 8 && h < 21) T('D04 lembrete em 40 min (8h–21h)', A.lemb && w.M.msgs.length === 2 && /responder \*SIM\*/.test(w.M.msgs[1]), w.M.msgs); else T('D04 sem lembrete de noite', !A.lemb && w.M.msgs.length === 1, w.M.msgs);
  w.volta(24 * 60); await W.aumRelogio(w.env); T('D05 24 h sem resposta → fim e encerra', w.est().st === 'fim' && w.M.enc === 1, w.est()); }
/* ---------- oferta de novo para quem já tem ---------- */
{ const w = mundo(); await W.aumOfereceSem(w.env, w.x, w.f); const n = w.M.msgs.length; const de2 = await W.aumOfereceSem(w.env, w.x, w.f); T('E01 não oferece duas vezes', de2 === false && w.M.msgs.length === n); }
/* ---------- com margem: pago → agenda ---------- */
{ const w = mundo(); await W.aumAgenda(w.env, { fone: FONE, fEnvio: FONE, sid: 'sess', conv: 'c'.repeat(24), nm: 'Maria', cpf: '12345678909', esp: '41', idade: 68, ficha: { nome: 'MARIA', nascimento: '10/05/1958', beneficio: '1234567890', renda: 1621, ddb: '01/02/2010' }, conta: w.f.conta });
  const A = w.est(); T('F01 pago → oferta agendada para 3 h depois, sem mensagem agora', A && A.st === 'agenda' && w.M.msgs.length === 0 && A.prox - Date.now() > 2.9 * 3600000, A); }
/* ---------- Quali recusou a digitação → agente (B508: sem FACTA) ---------- */
{ const w = mundo({ op: { status: 'failed', error: { message: 'Cliente sem margem' } } }); await W.aumOfereceSem(w.env, w.x, w.f); await W.aumTrata(w.env, FONE, 'sim', {}); const A = w.est(); T('G01 Quali recusou → agente, não tenta FACTA', A.st === 'agente' && w.M.sims.every(s => s.banco === 'qualibank'), { st: A.st, sims: w.M.sims.map(s => s.banco) }); }

/* ---------- BÔNUS do aumento para quem tem margem (B509) ---------- */
{ const Pde = (w, o) => Object.assign({ fone: FONE, fEnvio: FONE, sid: 'sess', conv: 'c'.repeat(24), nome: 'Maria Teste', nm: 'Maria', cpf: '12345678909', banco: 'FACTA', lib: '20.000,00', libMax: '20.000,00', parc: '500,00', esp: '41', idade: 68, ficha: { nome: 'MARIA DA SILVA', nascimento: '10/05/1958', beneficio: '1234567890', ddb: '01/02/2010', renda: 1621 }, conta: w.f.conta }, o || {});
  let w = mundo(); let ok1 = await W.aumBonus(w.env, Pde(w), 1, null); let A = w.est();
  T('H01 bônus 1 (aceitou a simulação, FACTA) → sai o texto do bônus com o valor do banco', ok1 === true && w.M.msgs.length === 1 && /^🎁 \*E tem um bônus pra você, Maria:\*/.test(w.M.msgs[0]) && /cerca de R\$ 1\.850,71/.test(w.M.msgs[0]) && /Responde \*SIM\*/.test(w.M.msgs[0]), w.M.msgs);
  T('H02 bônus 1: estado oferta, SIM = só o aumento', A && A.st === 'oferta' && A.origem === 'bonus1' && A.ambos === 0 && A.bonus === 1, A);
  T('H03 simulou o aumento na Quali tabela 617', w.M.sims.length === 1 && w.M.sims[0].body.margin_type === 'increase' && w.M.sims[0].body.table_id === 617);
  await W.aumTrata(w.env, FONE, 'sim', {}); A = w.est(); T('H04 SIM ao bônus 1 → digita o aumento e manda o link', w.M.digs.length === 1 && A.st === 'link' && w.M.msgs.some(m => /preparando a sua pré-proposta do aumento/.test(m)), { st: A.st, msgs: w.M.msgs.map(m => m.slice(0, 50)) });
  T('H05 outro bônus no mesmo telefone em 7 dias → não sai', (await W.aumBonus(w.env, Pde(w), 3, null)) === false);
  w = mundo(); T('H06 proposta normal na Qualibank → sem bônus', (await W.aumBonus(w.env, Pde(w, { banco: 'QUALIBANK' }), 1, null)) === false && !w.M.msgs.length && !w.M.sims.length);
  w = mundo(); T('H07 invalidez abaixo de 60 → sem bônus', (await W.aumBonus(w.env, Pde(w, { esp: '32', idade: 55 }), 1, null)) === false && !w.M.msgs.length);
  w = mundo(); T('H08 AUM_BONUS = 0 desliga', (await W.aumBonus(Object.assign({}, w.env, { AUM_BONUS: '0' }), Pde(w), 1, null)) === false && !w.M.msgs.length);
  w = mundo(); await W.aumBonus(w.env, Pde(w), 2, null); A = w.est(); T('H09 bônus 2 (recebeu e não fechou) → texto com a simulação normal e "os dois"', /^Maria, sua simulação de \*R\$ 20\.000,00\* continua disponível/.test(w.M.msgs[0] || '') && /garanta os dois/.test(w.M.msgs[0] || '') && A.ambos === 1, w.M.msgs);
  await W.aumTrata(w.env, FONE, 'Sim', {}); T('H10 SIM aos dois → mensagem das duas propostas e o aumento digitado', w.M.msgs.some(m => /suas \*duas\* propostas/.test(m)) && w.M.digs.length === 1, w.M.msgs.map(m => m.slice(0, 60)));
  w = mundo(); await W.aumBonus(w.env, Pde(w, { lib: '20.000,00', libMax: '20.000,00', vPed: 30000 }), 3, null); T('H11 bônus 3 (pediu acima do máximo) → máximo e total com o bônus', /^Hoje o máximo é \*R\$ 20\.000,00\*, mas somando o \*bônus do aumento de salário\* dá para chegar a \*cerca de R\$ 21\.850,71\*/.test(w.M.msgs[0] || ''), w.M.msgs);
  w = mundo(); await W.aumBonus(w.env, Pde(w), 1, null); await W.aumTrata(w.env, FONE, 'qual a taxa?', {}); T('H12 bônus: outra pergunta segue o fluxo normal (não chama o agente do aumento)', w.est().st === 'oferta'); }

/* ---------- sem margem depois da consulta (extrato / flash) → oferta (Stefany 13/12 01:27) ---------- */
{ const w = mundo(); const P = { fone: FONE, fEnvio: FONE, sid: 'sess', conv: 'c'.repeat(24), nm: 'Ezequiel', cpf: '12345678909', esp: '41', idade: 66, ficha: { nome: 'EZEQUIEL', nascimento: '13/09/1960', beneficio: '1234567890', renda: 1621, ddb: '17/09/2025' }, conta: w.f.conta };
  const r = await W.aumOfereceP(w.env, P, 0, 'sem margem pelo extrato'); const A = w.est();
  T('H01 extrato sem margem → oferta B507 com valor do banco', r === true && A && A.st === 'oferta' && A.origem === 'sem' && w.M.msgs.length === 1 && /R\$ 1\.850,71/.test(w.M.msgs[0]) && w.M.enc === 0 && w.M.etq.length === 0, { r, st: A && A.st, msgs: w.M.msgs, etq: w.M.etq });
  const r2 = await W.aumOfereceP(w.env, P, 0, 'sem margem pela consulta flash'); T('H02 não oferece duas vezes', r2 === false && w.M.msgs.length === 1);
  const r3 = await W.aumTrata(w.env, FONE, 'sim', {}); T('H03 SIM depois da oferta do extrato → digita', r3 === true && w.M.digs.length === 1, w.M.digs.length); }
{ const w = mundo({ sim: semOferta }); const P = { fone: FONE, fEnvio: FONE, sid: 'sess', conv: 'c'.repeat(24), nm: 'Ana', cpf: '12345678909', esp: '41', idade: 66, ficha: { nome: 'ANA', nascimento: '13/09/1960', beneficio: '1234567890', renda: 1621 } };
  T('H04 banco sem oferta → devolve false (sem margem de sempre)', await W.aumOfereceP(w.env, P, 0, 'extrato') === false && w.M.msgs.length === 0); }
{ const w = mundo(); const P = { fone: FONE, sid: 'sess', cpf: '12345678909', esp: '32', idade: 50, ficha: { renda: 1621, ddb: '01/01/2020' } };
  T('H05 invalidez → não oferece', await W.aumOfereceP(w.env, P, 0, 'extrato') === false && w.M.sims.length === 0); }

/* ---------- aumento depois da troca que falhou (13/12 07:25) ---------- */
{ const w = mundo(); const x2 = Object.assign({}, w.x, { depois: 1, trocaFalhou: 1 }); const okOf = await W.aumOfereceSem(w.env, x2, w.f);
  T('I01 troca falhou → avisa primeiro e oferece o aumento em seguida', okOf === true && w.M.msgs.length === 2 && /banco não aprovou a troca do seu contrato agora 🙏 Mas tenho outra opção pra você/.test(w.M.msgs[0]) && /aumento do salário do INSS/.test(w.M.msgs[1]), w.M.msgs);
  const w2 = mundo({ env: { AUM_AVISO_TROCA: '0' } }); await W.aumOfereceSem(w2.env, Object.assign({}, w2.x, { depois: 1, trocaFalhou: 1 }), w2.f); T('I02 AUM_AVISO_TROCA = 0 → só a oferta', w2.M.msgs.length === 1);
  const SRCX = fs.readFileSync(SRC, 'utf8');
  T('I03 fila do aumento depois: cliente que escreveu nas últimas 3 h sai na hora, a qualquer hora; os outros só no horário', /const ativo = !!\(\(P && \+P\.cliT && Date\.now\(\) - \+P\.cliT < atvMin \* 60000\) \|\| V\.agora\); if \(!noHor && !ativo\) continue;/.test(SRCX) && /AUM_DEPOIS_ATIVO \|\| 180/.test(SRCX));
  T('I04 troca falhou e não entra no aumento → agente chamado para avisar', /if \(!ok && troca && String\(env\.AUM_DEPOIS_AG \|\| '1'\) !== '0'/.test(SRCX)); }

{ const w = mundo({ env: { AUM_QDOC: '0' } }); await W.aumOfereceSem(w.env, w.x, w.f); await W.aumTrata(w.env, FONE, 'sim', {}); T('B10 AUM_QDOC = 0 → documento anexado por nós (formalization_type desligado)', w.M.digs.length === 1 && w.M.digs[0].body.bank_options.formalization_type === false, w.M.digs[0] && w.M.digs[0].body.bank_options); }

/* ---------- B515 DOC_NOS: cliente não consegue anexar o documento no link do aumento do Quali ---------- */
{ const w = mundo({ stage: 'awaiting_formalization' }); await W.aumOfereceSem(w.env, w.x, w.f); await W.aumTrata(w.env, FONE, 'sim', {}); let A = w.est(); const n0 = w.M.msgs.length, d0 = w.M.digs.length;
  T('DN00 o link do aumento saiu pedindo o documento ao cliente', A.st === 'link' && d0 === 1 && w.M.digs[0].body.bank_options.formalization_type === true);
  const r = await W.aumTrata(w.env, FONE, 'Eu não sei fazer parou na hora de tirar o documento a foto', {}); A = w.est();
  T('DN01 (caso real 3953) "parou na hora de tirar o documento" → redigita com o documento anexado por NÓS', r === true && w.M.digs.length === 2 && w.M.digs[1].body.bank_options.formalization_type === false, { r, digs: w.M.digs.length, bo: w.M.digs[1] && w.M.digs[1].body.bank_options });
  T('DN02 proposta nova (chave diferente da antiga) e a antiga guardada', w.M.digs[1].body.idempotency_key !== w.M.digs[0].body.idempotency_key && /-dn1$/.test(w.M.digs[1].body.idempotency_key) && (A.propAnt || []).includes('QUA0001') && A.docNos === 1, { k: w.M.digs.map(d => d.body.idempotency_key), propAnt: A.propAnt });
  T('DN03 avisa o cliente (só a selfie) e manda o link novo', /não precisa fotografar o documento/.test(w.M.msgs[n0] || '') && /selfie/.test(w.M.msgs[n0] || '') && w.M.msgs.slice(n0 + 1).some(m => m.includes('https://signer.exemplo/abc')) && A.st === 'link', w.M.msgs.slice(n0));
  const r2 = await W.aumTrata(w.env, FONE, 'não consigo mandar o documento', {});
  T('DN04 já é o link com documento por nós → não redigita de novo', w.M.digs.length === 2, w.M.digs.length); }
{ const w = mundo(); await W.aumOfereceSem(w.env, w.x, w.f); await W.aumTrata(w.env, FONE, 'sim', {}); await W.aumTrata(w.env, FONE, 'não consigo tirar a selfie', {});
  T('DN05 problema na SELFIE (sem falar do documento) → não redigita', w.M.digs.length === 1, w.M.digs.length); }
{ const w = mundo({ stage: 'paid' }); await W.aumOfereceSem(w.env, w.x, w.f); await W.aumTrata(w.env, FONE, 'sim', {}); const A0 = w.est(); A0.st = 'link'; w.db.prepare('UPDATE aum SET v = ?1').run(JSON.stringify(A0)); await W.aumTrata(w.env, FONE, 'o documento não foi', {});
  T('DN06 proposta já assinada → não redigita', w.M.digs.length === 1, w.M.digs.length); }
{ const w = mundo({ env: { AUM_DOCNOS: '0' } }); await W.aumOfereceSem(w.env, w.x, w.f); await W.aumTrata(w.env, FONE, 'sim', {}); await W.aumTrata(w.env, FONE, 'não consigo anexar o documento', {});
  T('DN07 AUM_DOCNOS = 0 desliga', w.M.digs.length === 1); }
{ const SRCX = fs.readFileSync(SRC, 'utf8'); T('DN08 pedido do agente "DOCUMENTO POR NÓS" existe', /\^DOCUMENTO\\s\+\(\?:POR\\s\+N\[ÓO\]S\|NOSSO/.test(SRCX) && /aumDocNos\(env, A9, 'pedido do agente'\)/.test(SRCX)); }

/* ---------- B516: sem margem não sai para cliente com negócio em andamento ---------- */
{ const w = mundo(); const v0 = await W.semmVivo(w.env, FONE, '12345678909'); await W.aumOfereceSem(w.env, w.x, w.f); await W.aumTrata(w.env, FONE, 'sim', {}); const v1 = await W.semmVivo(w.env, FONE, '12345678909'); const v2 = await W.semmVivo(Object.assign({}, w.env, { F1_SEMM_VIVO: '0' }), FONE, '12345678909');
  T('SV01 sem nada em andamento → pode mandar o sem margem', v0 === '', v0);
  T('SV02 aumento com link aberto → NÃO manda o sem margem', /aumento em andamento \(link/.test(v1), v1);
  T('SV03 F1_SEMM_VIVO = 0 desliga', v2 === '', v2);
  const SRCX = fs.readFileSync(SRC, 'utf8'); T('SV04 a f1Roda confere antes do sem margem e chama o agente', /const viv9 = await semmVivo\(env, x\.fone, x\.cpf\); if \(viv9\)/.test(SRCX) && /SEM MARGEM NÃO ENVIADO \(B516\)/.test(SRCX)); }
{ const SRCX = fs.readFileSync(SRC, 'utf8'); T('SV05 chamado do agente leva a situação de cada proposta (assinada / esperando assinatura)', /SITUAÇÃO DAS PROPOSTAS DELE AGORA \(New Corban\)/.test(SRCX) && /awaiting_formalization' \? 'ESPERANDO ASSINATURA'/.test(SRCX) && /AG_PROPS/.test(SRCX)); }
/* ---------- B530: banco recusa 108x e diz os prazos ofertados → simula no maior ---------- */
T('PZ01 lê os prazos ofertados', W.aumPzOf('FACTA: Prazo de 108 meses não disponível para esta tabela. Prazos ofertados: 72, 84, 96.') === 96 && W.aumPzOf('sem margem') === 0);
{ const rec = { status: 'failed', error: { bank_message: 'Prazo de 108 meses não disponível para esta tabela. Prazos ofertados: 72, 84, 96.' } }; const of96 = JSON.parse(JSON.stringify(ofertaF)); of96.result.simulations.forEach(x => { x.term = 96; });
  const w = mundo({ f: { especie: '32', idade: 66 }, sim: of96, seq: [rec] }); const okOf = await W.aumOfereceSem(w.env, w.x, w.f);
  T('PZ02 FACTA recusou 108x → simula de novo em 96x e oferece', okOf === true && w.M.sims.length === 2 && w.M.sims[0].body.term === 108 && w.M.sims[1].body.term === 96 && w.est().of.term === 96, { sims: w.M.sims.map(s => s.body.term), okOf }); }
{ const rec = { status: 'completed', result: { simulations: [{ status: 'rejected', rejection_reason: 'Prazo de 108 meses não disponível para esta tabela. Prazos ofertados: 72, 84, 96.' }] } };
  const w = mundo({ f: { especie: '32', idade: 66 }, sim: ofertaF, seq: [rec], env: { AUM_PZ: '0' } }); await W.aumOfereceSem(w.env, w.x, w.f);
  T('PZ03 AUM_PZ = 0 desliga (não refaz)', w.M.sims.length === 1, w.M.sims.length); }
console.log('teste_aum: ' + ok + ' certos · ' + er + ' errados');
process.exit(er ? 1 : 0);
