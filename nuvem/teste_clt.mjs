// Teste SEM ENVIO do fluxo CLT + FGTS (bloco CLT do worker.js). Zap, New Corban e D1 são de mentira.
// uso: node --no-warnings nuvem/teste_clt.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { cltTrataBm, cltInfo, cltDecide, cltFgtsInfo, cltMeses, cltIdade, cltTrata, cltRelogio, cltLe, cltAtivo, CLT_TX, CLT_ET, CLT_ET_I, CLT_ET_N, CLT_ET_R, CLT_ET_A, CLT_ST, agTxt, cltDoInss, inssCltLigado };\n';
const tmp = '/tmp/worker_clt_teste.mjs'; fs.writeFileSync(tmp, src);
const W = await import(tmp);
let ok = 0, er = 0; const T = (nome, cond, info) => { if (cond) { ok++; } else { er++; console.log('ERRO:', nome, info === undefined ? '' : JSON.stringify(info).slice(0, 400)); } };
const HOJE = Date.parse('2026-12-12T21:00:00-03:00');

/* ---------- respostas reais de 12/12 (sem dado pessoal além do formato) ---------- */
const factaOffZerada = { status: 'failed', error: { code: 'bank.business_rejected', bank_message: 'Valor de remuneração zerado', bank_response: { dados: [{ dataNascimento: '1966-03-13', nome: 'FULANO', sexo_descricao: 'Masculino', elegivel: '0', valorMargemDisponivel: '.00', dataAdmissao: '2021-04-16', motivoInelegibilidade_descricao: 'Valor de remuneração zerado' }] }, context: { employments: [{ registration_number: '18', metadata: { admission_date: '2021-04-16', available_margin: 0, eligible: false, ineligibility_reason: 'Valor de remuneração zerado' } }] } } };
const presMatInativa = { status: 'failed', error: { code: 'bank.enrollment_not_found', message: 'Matrícula não encontrada ou inativa.', bank_response: { status: 'CONCLUIDO', vinculos: [{ matricula: '18', elegivel: false, margem: null }] } } };
const presPolitica = { status: 'failed', error: { code: 'bank.credit_policy_denied', bank_message: 'Reprovado por política de crédito', bank_response: { errors: ['Reprovado por política de crédito'] } } };
const factaAut1mes = { status: 'failed', error: { code: 'bank.credit_policy_denied', bank_message: 'Operação fora da política de crédito (102).', context: { employments: [{ metadata: { admission_date: '2024-06-04', available_margin: 0, eligible: false, ineligibility_reason: 'Vínculo com data de desligamento' } }, { metadata: { admission_date: '2025-11-10', available_margin: 1024.6, eligible: true } }] } } };
const factaAut2meses = { status: 'failed', error: { code: 'bank.credit_policy_denied', bank_message: 'Operação fora da política de crédito (108).', context: { employments: [{ metadata: { admission_date: '2021-05-17', available_margin: 0, eligible: false, ineligibility_reason: 'Vínculo com data de desligamento' } }, { metadata: { admission_date: '2026-09-25', available_margin: 597.74, eligible: true } }] } } };
const factaNoMargin = { status: 'failed', error: { code: 'bank.no_margin', message: 'Cliente não possui margem disponível para esta operação.', bank_response: { dados: [{ dataNascimento: '1984-11-07', elegivel: '1', valorMargemDisponivel: '-99.08', dataAdmissao: '2021-02-15' }] }, context: { employments: [{ metadata: { admission_date: '2021-02-15', available_margin: -99.08, eligible: false } }] } } };
const presNoMargin = { status: 'failed', error: { code: 'bank.no_margin', bank_response: { vinculos: [{ elegivel: true, margem: { valorMargemDisponivel: -99.08, dataAdmissao: '2021-02-15', dataNascimento: '1984-11-07', nome: 'FULANA', sexo: 'F', nomeMae: 'MAE' } }] } } };
const c6SemDataprev = { status: 'failed', error: { code: 'bank.cpf_not_in_dataprev', message: 'CPF não localizado na base da Dataprev.' } };
const factaPendAut = { status: 'completed', result: { flag: 'pending_authorization', simulations: [], metadata: { authorization: { status: 'pending', client_action: { type: 'sms_sent' } } } } };
const factaFone = { status: 'failed', error: { code: 'bank.client_field_invalid', message: 'O telefone do cliente já está cadastrado para outro CPF na Facta. Informe outro número de telefone.' } };
const oferta = (v, p, n) => ({ status: 'completed', result: { flag: 'success', simulations: [{ status: 'success', offer_token: 'tok' + v, released_amount: v, installment_amount: p, term: n, table_name: 'CLT NOVO' }] } });
const margem6m = { status: 'failed', error: { code: 'bank.credit_policy_denied', bank_message: 'fora da política', context: { employments: [{ metadata: { admission_date: '2026-06-01', available_margin: 400, eligible: true } }] } } };
const c6Rodando = { status: 'running', metadata: { authorization: { status: 'waiting', link: 'https://digi.c6consig.com.br/XYZ', client_action: 'open_link' } } };
const fgtsFactaNaoAut = { status: 'failed', error: { code: 'bank.fgts_institution_not_authorized', message: 'Cliente não autorizou a instituição no app do FGTS.', bank_message: 'Instituição Fiduciária não possui autorização do Trabalhador para Operação Fiduciária. (7)' } };
const fgtsPresPend = { status: 'completed', result: { flag: 'pending_authorization', simulations: [], metadata: { authorization: { status: 'pending', client_action: { type: 'enable_in_app', institutions: ['CDC Sociedade de Crédito'] } } } } };
const fgtsSemSaldo = { status: 'failed', error: { code: 'bank.no_balance', bank_message: 'Cliente não possui saldo disponível para antecipação.' } };

const I = x => W.cltInfo(x);
/* ---------- decisão ---------- */
{ const D = W.cltDecide({ presencabank: I(presMatInativa), facta: I(factaOffZerada) }, HOJE); T('C01 remuneração zerada → sem', D.acao === 'sem', D); }
{ const D = W.cltDecide({ presencabank: I(presPolitica), facta: I(factaAut1mes) }, HOJE); T('C02 caso de 12/12: margem e 13 meses de casa (admissão 10/11/2025), FACTA e Presença recusaram → C6', D.acao === 'c6' && D.meses === 13, D); }
{ const D = W.cltDecide({ presencabank: I(presPolitica), facta: I(factaAut2meses) }, HOJE); T('C03 margem com 2 meses e meio → sem', D.acao === 'sem' && D.meses === 2, D); }
{ const D = W.cltDecide({ presencabank: I(presNoMargin), facta: I(factaNoMargin) }, HOJE); T('C04 margem negativa → sem', D.acao === 'sem', D); }
{ const D = W.cltDecide({ presencabank: I(presPolitica), facta: I(factaFone), c6: I(c6SemDataprev) }, HOJE); T('C05 sem carteira na Dataprev → sem', D.acao === 'sem' && /Dataprev/.test(D.motivo), D); }
{ const D = W.cltDecide({ presencabank: I(presPolitica), facta: I(margem6m) }, HOJE); T('C06 margem e 6 meses de casa, FACTA e Presença recusaram → C6', D.acao === 'c6' && D.meses === 6, D); }
{ const D = W.cltDecide({ presencabank: I(oferta(3000, 150, 36)), facta: I(oferta(5000, 200, 48)) }, HOJE); T('C07 oferta na FACTA e na Presença → FACTA (ordem C6, FACTA, Presença)', D.acao === 'oferta' && D.banco === 'facta', D); }
{ const D = W.cltDecide({ presencabank: I(presPolitica), facta: I(factaFone) }, HOJE); T('C08 ninguém mostrou a margem → C6 decide', D.acao === 'c6', D); }
{ const D = W.cltDecide({ presencabank: I(presNoMargin), facta: I(factaPendAut) }, HOJE); T('C09 Presença sem margem e FACTA esperando autorização → sem (não espera a FACTA)', D.acao === 'sem', D); }
{ const x = I(c6Rodando); T('C10 C6 rodando: lê o link da selfie', x.link === 'https://digi.c6consig.com.br/XYZ' && !x.term, x); }
{ const x = I(factaFone); T('C11 telefone já usado na FACTA reconhecido', x.fone && x.term, x); }
T('C12 meses de casa', W.cltMeses('2025-11-10', HOJE) === 13 && W.cltMeses('2026-09-25', HOJE) === 2 && W.cltMeses('2021-04-16', HOJE) === 67, [W.cltMeses('2025-11-10', HOJE), W.cltMeses('2026-09-25', HOJE), W.cltMeses('2021-04-16', HOJE)]);
T('C13 idade (nascimento de preenchimento não conta)', W.cltIdade('1966-03-13', HOJE) === 60 && W.cltIdade('2000-01-01', HOJE) === null, [W.cltIdade('1966-03-13', HOJE)]);
{ const D = W.cltDecide({ presencabank: { ...I(presPolitica), nasc: '1960-01-01' }, facta: I(margem6m) }, HOJE); T('C14 66 anos com margem → sem (C6 faz até 60)', D.acao === 'sem' && /66 anos/.test(D.motivo), D); }
/* ---------- FGTS ---------- */
{ const f = W.cltFgtsInfo(fgtsFactaNaoAut), p = W.cltFgtsInfo(fgtsPresPend); T('F01 FGTS sem autorização nos dois bancos', f.naoAut && p.naoAut && !f.semSaldo && !p.semSaldo, { f, p }); }
{ const f = W.cltFgtsInfo(fgtsSemSaldo); T('F02 FGTS sem saldo', f.semSaldo && !f.naoAut, f); }
{ const f = W.cltFgtsInfo(oferta(1200, 0, 5)); T('F03 FGTS com oferta', f.ok, f); }
T('F04 mensagem padrão da Stefany (texto exato)', W.CLT_TX.sem().startsWith('Verificamos a possibilidade de liberação, mas neste momento seu crédito não foi aprovado.') && W.CLT_TX.sem().endsWith('Se quiser simular, responda FGTS'));
T('F05 passo a passo com os nomes dos bancos', /Facta Financeira/.test(W.CLT_TX.fgtsPasso()) && /CDC Sociedade de Crédito/.test(W.CLT_TX.fgtsPasso()));

/* ---------- fluxo de ponta a ponta com mundo de mentira ---------- */
function mundo(opt = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');
  const M = { msgs: [], imgs: [], etq: [], cards: [], enc: 0, sims: [], notas: 0, ag: 0, labels: opt.labels || [W.CLT_ET], ex: opt.ex || {}, bmTags: opt.bmTags || ['clt_fila_atendimento'], bmMsgs: [], intents: [], bmGets: 0, sends: [], op: null, sendResp: null };
  const kv = new Map();
  const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', BM_TOKEN: 'b', CLT_ON: '1', CLT_C6_SONDA: '0', __HORA: 10, __RAPIDO: 1, TESTE_FONES: '5500000000000', AG_URL: '', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, opt.env || {});
  let nId = 0;
  globalThis.fetch = async (u, init = {}) => { u = String(u); const m = (init.method || 'GET').toUpperCase(); let body = null; try { body = init.body ? JSON.parse(init.body) : null; } catch (e) {}
    const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (/api\.botmaker\.com/.test(u)) { if (/\/chats-actions\/send-messages/.test(u)) { for (const x of body.messages || []) { if (x.media) M.imgs.push(x.media.url); else M.msgs.push(String(x.text || '').replace(/\u2063/g, '').trim()); } return R({ ok: 1 }); } if (/trigger-intent/.test(u)) { M.intents.push(body.intentIdOrName); return R({ ok: 1 }); } if (/\/messages\?/.test(u)) return R({ items: M.bmMsgs }); if (/\/chats\//.test(u)) { M.bmGets++; return R({ chatId: 'H', tags: M.bmTags, firstName: 'Joana', lastUserMessageDatetime: new Date().toISOString() }); } return R({}); }
    if (/\/api\/v2\/conversations\/chatId\//.test(u)) return R({ conversation: { _id: 'c'.repeat(24), sessionId: 'sess', etiquetas: M.labels, stageId: '' } });
    if (/\/api\/v2\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: [] });
    if (/\/api\/whatsapp\/message\//.test(u)) { if (body && body.type === 'image') M.imgs.push(body.url); else if (body) M.msgs.push(String(body.message || '').replace(/⁣/g, '').trim()); return R({ ok: 1 }); }
    if (/\/api\/vincular_etiquetas/.test(u)) { M.etq.push(...(body.labels_to_add || [])); return R({ ok: 1 }); }
    if (/\/api\/conversa\/encerrar/.test(u)) { M.enc++; return R({ ok: 1 }); }
    if (/\/crm\/cards/.test(u)) { M.cards.push(body && (body.targetStageId || body.stageId)); return R({ ok: 1 }); }
    if (/\/comment$/.test(u)) { M.notas++; return R({ ok: 1 }); }
    const s = /\/integrations\/([a-z0-9]+)\/simulate-([a-z]+)/.exec(u); if (s && m === 'POST') { const id = s[1] + '-' + s[2] + '-' + (++nId); M.sims.push({ id, banco: s[1], prod: s[2], body }); return R({ data: { execution_id: id, status: 'pending' } }, 202); }
    const sd = /\/integrations\/([a-z0-9]+)\/send-([a-z]+)/.exec(u); if (sd && m === 'POST') { M.sends.push({ banco: sd[1], prod: sd[2], body }); return R(M.sendResp || { data: { operation_id: 'op1', status: 'pending' } }, 202); }
    const op = /\/integrations\/operations\/([^/?]+)/.exec(u); if (op) return R({ data: M.op || { status: 'completed', bank_external_id: '987654', result: { flag: 'success', bank_external_id: '987654', formalization_link: 'https://facta.link/abc' } } });
    const e = /\/integrations\/executions\/([^/?]+)/.exec(u); if (e) { const id = e[1]; const k = id.replace(/-\d+$/, ''); const v = typeof M.ex[k] === 'function' ? M.ex[k](id) : M.ex[k]; return R({ data: v || { status: 'running' } }); }
    return R({});
  };
  const ev = (txt, tipo = 'text') => ({ type: 'message_received', author: { type: 'usuario' }, chatId: '5531900000001', sessionId: 'sess', conversationId: 'c'.repeat(24), contactName: 'Joana Teste', message: { type: tipo, mensagem: txt } });
  const volta = async min => { db.prepare("UPDATE clt SET t = t - ?1, v = json_set(v, '$.tCons', json_extract(v, '$.tCons') - ?1, '$.tC6', json_extract(v, '$.tC6') - ?1, '$.tFgtsOf', json_extract(v, '$.tFgtsOf') - ?1, '$.tFgtsAut', json_extract(v, '$.tFgtsAut') - ?1, '$.tCpf', json_extract(v, '$.tCpf') - ?1, '$.tOf', json_extract(v, '$.tOf') - ?1, '$.tToq', json_extract(v, '$.tToq') - ?1, '$.tAgF', json_extract(v, '$.tAgF') - ?1, '$.tq.s1', json_extract(v, '$.tq.s1') - ?1, '$.tq.d8', json_extract(v, '$.tq.d8') - ?1, '$.tPix', json_extract(v, '$.tPix') - ?1, '$.dig.tSim', json_extract(v, '$.dig.tSim') - ?1, '$.dig.tDig', json_extract(v, '$.dig.tDig') - ?1)").run(min * 60000); };
  const est = () => { const r = db.prepare('SELECT v FROM clt').get(); return r ? JSON.parse(r.v) : null; };
  return { M, env, db, ev, volta, est };
}
const o = (w, e) => ({ fone: e.chatId, fEnvio: e.chatId, sid: e.sessionId, conv: e.conversationId, nome: e.contactName });
{ // E1: sem margem → FGTS → autoriza → sem saldo → encerra
  const w = mundo({ ex: { 'presencabank-clt': presNoMargin, 'facta-clt': factaNoMargin, 'facta-fgts': fgtsFactaNaoAut, 'presencabank-fgts': fgtsPresPend } });
  let e = w.ev('Oi, quero simular'); let r = await W.cltTrata(w.env, e, o(w, e));
  T('E1 etiqueta CLT → pede o CPF e segura o fluxo do INSS', r === true && /CPF/.test(w.M.msgs[0] || '') && w.est().st === 'cpf', { r, m: w.M.msgs, st: (w.est() || {}).st });
  e = w.ev('111.444.777-35'); r = await W.cltTrata(w.env, e, o(w, e));
  T('E1 CPF → consulta Presença e FACTA', r === true && w.M.sims.length === 2 && w.M.sims.every(s => s.prod === 'clt') && w.est().st === 'cons', w.M.sims.map(s => s.banco));
  T('E1 Presença vai com covenant_group clt e o celular do cliente', w.M.sims[0].body.covenant_group === 'clt' && w.M.sims[0].body.client.phone === '31900000001' && w.M.sims[0].body.bank_username === '09926971660_Hajb', w.M.sims[0].body);
  await w.volta(1); await W.cltRelogio(w.env);
  T('E1 sem margem → mensagem padrão + 04 I + etapa oferta FGTS', w.M.msgs.some(m => m.startsWith('Verificamos a possibilidade')) && w.M.etq.includes(W.CLT_ET_I) && w.M.cards.includes(W.CLT_ST.fgtsOf) && w.est().st === 'fgts_of', { msgs: w.M.msgs, st: w.est().st, etq: w.M.etq });
  e = w.ev('FGTS'); await W.cltTrata(w.env, e, o(w, e));
  T('E1 respondeu FGTS → imagem + passo a passo + consulta do FGTS', w.M.imgs.length === 1 && /fgts-autorizacao\.jpg$/.test(w.M.imgs[0]) && /Facta Financeira/.test(w.M.msgs.slice(-1)[0]) && w.M.sims.filter(s => s.prod === 'fgts').length === 2 && w.est().st === 'fgts_aut', { st: w.est().st, n: w.M.sims.length });
  await w.volta(3); await W.cltRelogio(w.env);
  T('E1 FGTS ainda sem autorização → continua esperando', w.est().st === 'fgts_aut' && w.M.enc === 0, w.est().st);
  const nMsg = w.M.msgs.length; await w.volta(31); await W.cltRelogio(w.env);
  const h = (new Date().getUTCHours() + 21) % 24; const est1 = w.est();
  T('E1 30 min sem autorizar → cobrança (das 8h às 21h) ou marcada', est1.cob > 0 && (h >= 8 && h < 21 ? w.M.msgs.length === nMsg + 1 && /autorizar no app/.test(w.M.msgs.slice(-1)[0]) : true), { cob: est1.cob, msgs: w.M.msgs.slice(nMsg) });
  w.M.ex['facta-fgts'] = fgtsSemSaldo; await w.volta(4); await W.cltRelogio(w.env); await w.volta(4); await W.cltRelogio(w.env);
  T('E1 autorizou e não tem saldo → mensagem + 04 F + encerra', w.M.enc === 1 && w.M.etq.includes('6b1ddf68716bc8dc3e9ad0fb') && /não tem valor disponível/.test(w.M.msgs.slice(-1)[0]) && w.est().st === 'fim', { st: w.est().st, enc: w.M.enc, m: w.M.msgs.slice(-1) });
}
{ // E2: oferta FGTS → agente
  const w = mundo({ ex: { 'presencabank-clt': presPolitica, 'facta-clt': factaAut2meses, 'facta-fgts': oferta(1500, 0, 5), 'presencabank-fgts': fgtsPresPend } });
  let e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e));
  T('E2 CPF na 1ª mensagem → consulta direto', w.M.sims.length === 2 && /consultando/.test(w.M.msgs[0] || ''), w.M.msgs);
  await w.volta(1); await W.cltRelogio(w.env);
  T('E2 2 meses de casa → sem crédito CLT', w.est().st === 'fgts_of' && /reprovado: 2 m/.test((w.est().dec || {}).motivo || ''), w.est().dec);
  e = w.ev('sim quero'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(3); await W.cltRelogio(w.env);
  T('E2 FGTS com saldo → oferta no modelo CLT (FGTS), etiqueta 04 A, etapa simulação', w.est().st === 'of' && w.M.etq.includes(W.CLT_ET_A) && w.M.cards.includes(W.CLT_ST.sim) && (w.est().oferta || {}).produto === 'fgts' && w.M.msgs.some(m => /Operação: Antecipação do FGTS/.test(m)), w.est().st);
}
{ // E3: C6 → link de selfie → oferta
  let fase = 0; const w = mundo({ ex: { 'presencabank-clt': presPolitica, 'facta-clt': margem6m, 'c6-clt': () => fase ? oferta(8000, 350, 48) : c6Rodando } });
  let e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  T('E3 margem + 6 meses → simulação no C6', w.est().st === 'c6' && w.M.sims.some(s => s.banco === 'c6'), w.est().st);
  await w.volta(1); await W.cltRelogio(w.env);
  T('E3 link da selfie enviado ao cliente', w.M.msgs.some(m => /selfie/.test(m) && /digi\.c6consig/.test(m)) && w.M.cards.includes(W.CLT_ST.c6), w.M.msgs.slice(-1));
  fase = 1; await w.volta(3); await W.cltRelogio(w.env);
  T('E3 selfie feita e C6 aprovou → oferta no modelo CLT com Banco: C6', w.est().st === 'of' && w.est().oferta.banco === 'c6' && w.M.msgs.some(m => /Banco: C6/.test(m)), w.est().oferta);
}
{ // E4: C6 sem selfie em 30 min → FGTS
  const w = mundo({ ex: { 'presencabank-clt': presPolitica, 'facta-clt': margem6m, 'c6-clt': c6Rodando } });
  let e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env); await w.volta(1); await W.cltRelogio(w.env); await w.volta(35); await W.cltRelogio(w.env);
  T('E4 selfie não feita em 30 min → mensagem padrão do FGTS', w.est().st === 'fgts_of' && w.M.msgs.some(m => m.startsWith('Verificamos')), w.est().st);
  await w.volta(31); await W.cltRelogio(w.env);
  T('E4 não respondeu a oferta do FGTS em 30 min → 04 N e encerra', w.est().st === 'fim' && w.M.enc === 1 && w.M.etq.includes(W.CLT_ET_N), { st: w.est().st, enc: w.M.enc });
}
{ // E8: C6 com erro técnico → tenta de novo antes de reprovar
  let n = 0; const malf = { status: 'failed', error: { code: 'system.malformed_response', message: 'Resposta do banco em formato inesperado.' } };
  const w = mundo({ env: { CLT_FACTA_OFF: '0' }, ex: { 'presencabank-clt': presPolitica, 'facta-clt': factaFone, 'c6-clt': () => (++n <= 1 ? malf : oferta(6000, 300, 48)) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000888' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(5); await W.cltRelogio(w.env); await w.volta(1); await W.cltRelogio(w.env);
  T('E8 C6 "formato inesperado" → tenta de novo (não manda a mensagem de reprovado)', w.est().st === 'c6' && w.est().c6Tent === 1 && !w.M.msgs.some(m => m.startsWith('Verificamos')), { st: w.est().st, t: w.est().c6Tent, h: w.est().hist });
  await w.volta(1); await W.cltRelogio(w.env);
  T('E8 2ª tentativa do C6 aprovou → oferta no modelo CLT', w.est().st === 'of', w.est().st);
}
{ // E9: CPF à noite (Dataprev fechado das 22h às 6h) → guarda e consulta às 7h30
  const w = mundo({ env: { __HORA: 23 }, ex: { 'presencabank-clt': presNoMargin, 'facta-clt': factaNoMargin } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000999' }); await W.cltTrata(w.env, e, o(w, e));
  T('E9 CPF às 23h → não consulta, avisa que consulta cedo', w.M.sims.length === 0 && w.est().st === 'noite' && /fechado à noite/.test(w.M.msgs.slice(-1)[0] || ''), { st: w.est().st, m: w.M.msgs });
  const p = w.est().prox; const d = new Date(p - 3 * 3600000);
  T('E9 próxima volta às 7h30', d.getUTCHours() === 7 && d.getUTCMinutes() === 30, new Date(p).toISOString());
  w.env.__HORA = 7; w.db.prepare('UPDATE clt SET t = 1').run(); await W.cltRelogio(w.env);
  T('E9 7h30 → consulta Presença e FACTA', w.M.sims.length === 2 && w.est().st === 'cons', { n: w.M.sims.length, st: w.est().st });
}
{ // E5: sem a etiqueta CLT → não mexe
  const w = mundo({ labels: ['outra'] }); const e = Object.assign(w.ev('Oi'), { chatId: '5531900000555' }); const r = await W.cltTrata(w.env, e, o(w, e));
  T('E5 conversa sem a etiqueta CLT → fluxo do INSS normal', r === false && w.M.msgs.length === 0, r);
}
{ // E6: chave desligada / só teste
  const w = mundo({ env: { CLT_ON: '0' } }); const e = Object.assign(w.ev('Oi'), { chatId: '5531900000556' }); const r = await W.cltTrata(w.env, e, o(w, e));
  T('E6 CLT_ON = 0 desliga', r === false && w.M.msgs.length === 0, r);
  const w2 = mundo({ env: { CLT_ON: '', INSS_CLT_PADRAO: '0' } }); const e2 = Object.assign(w2.ev('Oi'), { chatId: '5531900000557' }); const r2 = await W.cltTrata(w2.env, e2, o(w2, e2));
  T('E6 sem a chave: só número de teste', r2 === false, r2);
}
{ // E7: FACTA esperando autorização com margem → espera antes do C6
  const w = mundo({ ex: { 'presencabank-clt': presPolitica, 'facta-clt': factaPendAut, 'c6-clt': c6Rodando } });
  let e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  T('E7 FACTA pediu autorização e nenhum banco mostrou margem → espera a FACTA', w.est().st === 'cons', w.est().st);
  await w.volta(3); await W.cltRelogio(w.env);
  T('E7 pede a FACTA de novo depois de 2 min', w.M.sims.filter(s => s.banco === 'facta').length === 2, w.M.sims.map(s => s.banco));
  await w.volta(8); await W.cltRelogio(w.env);
  T('E7 10 min sem autorizar → vai para o C6', w.est().st === 'c6', w.est().st);
  T('E7 cliente no fluxo automático conta como ativo (zelador fica fora)', await W.cltAtivo(w.env, '5531900000001'));
}
{ // B1: Botmaker com a tag clt_fila_atendimento
  const w = mundo({ ex: { 'presencabank-clt': presNoMargin, 'facta-clt': factaNoMargin, 'facta-fgts': fgtsFactaNaoAut, 'presencabank-fgts': fgtsPresPend } });
  const h = 'ABCDEFGHIJKLMNOP1234', fo = '5531900000777'; const c = { chat: { chatId: h, contactId: fo }, firstName: 'Joana' };
  let r = await W.cltTrataBm(w.env, c, h, fo, []);
  T('B1 Botmaker: tag sem mensagem nova → entra no fluxo sem mandar pedido de CPF (o bot do Botmaker já pede)', r === true && w.M.msgs.length === 0 && w.est().bm === 1 && w.est().st === 'cpf', { r, m: w.M.msgs });
  r = await W.cltTrataBm(w.env, c, h, fo, [{ from: 'user', creationTime: new Date().toISOString(), content: { text: '111.444.777-35' } }]);
  T('B1 Botmaker: CPF → consulta sem repetir o "consultando" do bot', r === true && w.M.sims.length === 2 && w.est().st === 'cons' && w.M.msgs.length === 0, { n: w.M.sims.length, m: w.M.msgs });
  await w.volta(1); await W.cltRelogio(w.env);
  T('B1 Botmaker: sem margem → mensagem padrão pela API do Botmaker', w.M.msgs.some(m => m.startsWith('Verificamos')) && w.est().st === 'fgts_of', w.M.msgs);
  await W.cltTrataBm(w.env, c, h, fo, [{ from: 'user', creationTime: new Date().toISOString(), content: { text: 'FGTS' } }]);
  T('B1 Botmaker: FGTS → imagem pela API do Botmaker + passo a passo', w.M.imgs.length === 1 && /fgts-autorizacao/.test(w.M.imgs[0]) && w.est().st === 'fgts_aut', { imgs: w.M.imgs, st: w.est().st });
  await w.volta(31); await W.cltRelogio(w.env); await w.volta(31); await W.cltRelogio(w.env);
  T('B1 Botmaker: não autorizou → encerra pela intenção fechar_so', w.est().st === 'fim' && w.M.intents.includes('fechar_so'), { st: w.est().st, it: w.M.intents });
  const w2 = mundo({ bmTags: ['outra_tag'] }); const r2 = await W.cltTrataBm(w2.env, { chat: { chatId: 'ZZZZZZZZZZZZZZZZZZZZ', contactId: '5531900000778' } }, 'ZZZZZZZZZZZZZZZZZZZZ', '5531900000778', []);
  T('B2 Botmaker sem a tag → fluxo normal', r2 === false && w2.M.msgs.length === 0, r2);
}
/* ---------- FASE 2: a nuvem digita sozinha (FACTA) ---------- */
const presOk = presPolitica;
{ // P1: CLT_DIG vazio = só anota → agente como hoje
  const w = mundo({ ex: { 'presencabank-clt': presOk, 'facta-clt': oferta(5000, 200, 48) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000201' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  T('P1 sem CLT_DIG: a nuvem manda a oferta (modelo) e o pedido dos dados', w.est().st === 'of' && /^Encontramos um valor disponível/.test(w.M.msgs.slice(-2)[0]) && /^Para prosseguir com a operação/.test(w.M.msgs.slice(-1)[0]), { st: w.est().st, m: w.M.msgs.slice(-2) });
  e = Object.assign(w.ev('Rua A 10 Centro CEP 30100-000 · Bradesco ag 1234 conta 56789-0 corrente'), { chatId: '5531900000201' }); await W.cltTrata(w.env, e, o(w, e));
  T('P1 sem CLT_DIG: dados → agente digita (a nuvem não digita)', w.est().st === 'agente' && w.M.sends.length === 0, w.est().st);
}
{ // P2: CLT_DIG = 1 → oferta → SIM → PIX → digita → link
  const w = mundo({ env: { CLT_DIG: '1' }, ex: { 'presencabank-clt': presNoMargin, 'facta-clt': oferta(5000, 200, 48) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000202' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  const of = w.M.msgs.slice(-1)[0] || '';
  T('P2 oferta no modelo do concorrente: 2 mensagens, valor, parcela, prazo, banco, 1ª parcela', w.est().st === 'of' && /Operação: Margem Livre\nValor liberado: R\$ 5\.000,00\nValor parcela: R\$ 200,00\nPrazo: 48 meses\n\nBanco: FACTA\n1ª parcela: [A-ZÇ][a-zç]+\nParcelas descontadas direto do contracheque/.test(w.M.msgs.slice(-2)[0]) && /CEP, RUA, nº, BAIRRO/.test(w.M.msgs.slice(-1)[0]) && w.M.etq.includes(W.CLT_ET_A), { st: w.est().st, m: w.M.msgs.slice(-2) });
  T('P2 guardou mãe e sexo que a Presença mandou', w.est().mae === 'MAE' && w.est().sexo === 'F', { mae: w.est().mae, sx: w.est().sexo });
  T('P2 sem SIM: a oferta já pediu os dados', w.est().st === 'of', w.est().st);
  e = Object.assign(w.ev('Bradesco agência 1234 conta 56789-0 corrente'), { chatId: '5531900000202' }); await W.cltTrata(w.env, e, o(w, e));
  const b = (w.M.sends[0] || {}).body || {};
  T('P2 digitou na FACTA: CLT produto 13, convênio 54451, conta do cliente, token da oferta, celular', w.M.sends.length === 1 && w.M.sends[0].banco === 'facta' && w.M.sends[0].prod === 'clt' && b.product_id === 13 && b.covenant_id === 54451 && b.payment.method === 'bank_account' && b.bank_account.bank_code === '237' && b.bank_account.agency_number === '1234' && b.bank_account.account_number === '56789' && b.bank_account.account_digit === '0' && b.bank_account.account_type === 'CC' && b.offer_token === 'tok5000' && b.phone.area_code === '31' && b.phone.number === '900000202' && b.bank_username === '94271_STEFANY' && b.client.mother_name === 'MAE' && b.client.gender === 'FEMININO', b);
  T('P2 link enviado, etapa link, agente acompanha a assinatura', /facta\.link\/abc/.test(w.M.msgs.slice(-1)[0]) && w.M.cards.includes(W.CLT_ST.link) && w.est().st === 'agente' && w.est().dig.prop === '987654', { m: w.M.msgs.slice(-1), st: w.est().st });
  T('P2 sem simulação extra (token novo usado)', w.M.sims.filter(s => s.banco === 'facta').length === 1, w.M.sims.length);
}
{ // P3: responde outra coisa à oferta → agente
  const w = mundo({ env: { CLT_DIG: '1' }, ex: { 'presencabank-clt': presOk, 'facta-clt': oferta(5000, 200, 48) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000203' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  e = Object.assign(w.ev('queria só 2 mil, dá?'), { chatId: '5531900000203' }); await W.cltTrata(w.env, e, o(w, e));
  T('P3 outra resposta à oferta → agente, sem digitar', (w.est().hist || []).some(x => /agente chamado/.test(x)) && w.est().st === 'of' && w.M.sends.length === 0, w.est().st);
}
{ // P4: PIX respondido 11 min depois e valor caiu → não digita, agente
  let n = 0; const w = mundo({ env: { CLT_DIG: '1' }, ex: { 'presencabank-clt': presOk, 'facta-clt': () => (++n <= 1 ? oferta(5000, 200, 48) : oferta(4500, 200, 48)) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000204' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  e = Object.assign(w.ev('quero'), { chatId: '5531900000204' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(11);
  e = Object.assign(w.ev('caixa ag 0123 conta 000123456-7 poupança'), { chatId: '5531900000204' }); await W.cltTrata(w.env, e, o(w, e));
  T('P4 token velho → simula de novo; valor caiu mais de 2% → agente, sem digitar', w.M.sims.filter(s => s.banco === 'facta').length === 2 && w.M.sends.length === 0 && w.est().st === 'agente', { n: w.M.sims.length, st: w.est().st });
}
{ // P5: CPF não é PIX → agente
  const w = mundo({ env: { CLT_DIG: '1' }, ex: { 'presencabank-clt': presOk, 'facta-clt': oferta(5000, 200, 48) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000205' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  e = Object.assign(w.ev('sim'), { chatId: '5531900000205' }); await W.cltTrata(w.env, e, o(w, e));
  e = Object.assign(w.ev('mas eu não tenho conta, pode ser pix?'), { chatId: '5531900000205' }); await W.cltTrata(w.env, e, o(w, e));
  T('P5 resposta sem conta legível → agente', (w.est().hist || []).some(x => /agente chamado/.test(x)) && w.est().st === 'of' && w.M.sends.length === 0, w.est().st);
}
{ // P6: banco recusou a digitação → agente
  const w = mundo({ env: { CLT_DIG: '1' }, ex: { 'presencabank-clt': presOk, 'facta-clt': oferta(5000, 200, 48) } });
  w.M.op = { status: 'failed', error: { code: 'bank.business_rejected', bank_message: 'Conta não pertence ao CPF' } };
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000206' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  e = Object.assign(w.ev('sim'), { chatId: '5531900000206' }); await W.cltTrata(w.env, e, o(w, e)); e = Object.assign(w.ev('Nubank agencia 0001 conta 1234567-8'), { chatId: '5531900000206' }); await W.cltTrata(w.env, e, o(w, e));
  T('P6 banco recusou → agente, sem mandar link', w.M.sends.length === 1 && w.est().st === 'agente' && !w.M.msgs.some(m => /facta\.link/.test(m)), { st: w.est().st });
}
{ // P7: C6 aprovou com CLT_DIG = 1 → agente (a nuvem só digita FACTA)
  const w = mundo({ env: { CLT_DIG: '1' }, ex: { 'presencabank-clt': presPolitica, 'facta-clt': margem6m, 'c6-clt': oferta(8000, 350, 48) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000207' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env); await w.volta(1); await W.cltRelogio(w.env);
  T('P7 oferta do C6 → modelo CLT; dados → agente (a nuvem só digita FACTA)', w.est().st === 'of' && w.est().oferta.banco === 'c6' && w.M.msgs.some(m => /Banco: C6/.test(m)), w.est().st);
  e = Object.assign(w.ev('itau ag 1234 conta 99887-1 corrente, rua B 20 bairro X cep 30200-000'), { chatId: '5531900000207' }); await W.cltTrata(w.env, e, o(w, e));
  T('P7 dados do C6 → agente', w.est().st === 'agente' && w.M.sends.length === 0, w.est().st);
}
{ // P8: CLT_DIG = teste e número fora da lista → só anota
  const w = mundo({ env: { CLT_DIG: 'teste' }, ex: { 'presencabank-clt': presOk, 'facta-clt': oferta(5000, 200, 48) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000208' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  T('P8 CLT_DIG=teste com cliente de verdade → oferta no modelo (dados vão ao agente)', w.est().st === 'of', w.est().st);
}
{ // P9: oferta sem resposta 30 min → agente
  const w = mundo({ env: { CLT_DIG: '1' }, ex: { 'presencabank-clt': presOk, 'facta-clt': oferta(5000, 200, 48) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000209' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  await w.volta(31); await W.cltRelogio(w.env);
  T('P9 30 min sem resposta: ainda espera (toque é com 1 h)', w.est().st === 'of' && !w.M.msgs.some(m => /conseguiu ver a simulação/.test(m)), w.est().st);
  await w.volta(31); await W.cltRelogio(w.env);
  T('P9 1 h sem resposta → toque do INSS novo', w.est().st === 'of' && /onseguiu ver a simulação que te mandei\? 😊 Se quiser, eu já deixo a sua proposta prontinha\. Posso fazer\?/.test(w.M.msgs.slice(-1)[0]), w.M.msgs.slice(-1));
  await w.volta(24 * 60); await W.cltRelogio(w.env);
  T('P9 manhã seguinte → toque "ficou alguma dúvida"', /^Bom dia.*Ficou alguma dúvida sobre a simulação de ontem/.test(w.M.msgs.slice(-1)[0]), w.M.msgs.slice(-1));
  await w.volta(121); await W.cltRelogio(w.env);
  T('P9 +2 h → aviso de encerramento e conversa fechada', w.est().st === 'fim' && /vou encerrar o seu atendimento/.test(w.M.msgs.slice(-1)[0]), { st: w.est().st, m: w.M.msgs.slice(-1) });
}
{ // P10: FGTS na FACTA com CLT_DIG = 1 → produto 7 / convênio 100000
  const w = mundo({ env: { CLT_DIG: '1' }, ex: { 'presencabank-clt': presNoMargin, 'facta-clt': factaNoMargin, 'facta-fgts': oferta(1500, 0, 5), 'presencabank-fgts': fgtsPresPend } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000210' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  e = Object.assign(w.ev('FGTS'), { chatId: '5531900000210' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(3); await W.cltRelogio(w.env);
  T('P10 oferta do FGTS no modelo (sem parcela)', w.est().st === 'of' && /Operação: Antecipação do FGTS\nValor liberado: R\$ 1\.500,00\n\nBanco: FACTA/.test(w.M.msgs.slice(-2)[0]), w.M.msgs.slice(-2));
  e = Object.assign(w.ev('sim'), { chatId: '5531900000210' }); await W.cltTrata(w.env, e, o(w, e)); e = Object.assign(w.ev('itaú agência 4321 conta 98765-4'), { chatId: '5531900000210' }); await W.cltTrata(w.env, e, o(w, e));
  const b = (w.M.sends[0] || {}).body || {};
  T('P10 digitou FGTS: produto 7, convênio 100000, conta Itaú', w.M.sends[0] && w.M.sends[0].prod === 'fgts' && b.product_id === 7 && b.covenant_id === 100000 && b.bank_account.bank_code === '341' && b.bank_account.account_digit === '4', b);
}
{ // P13: foto da conta pelo Zap → agente na hora
  const w = mundo({ env: { CLT_DIG: '1' }, ex: { 'presencabank-clt': presOk, 'facta-clt': oferta(5000, 200, 48) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000213' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  e = Object.assign(w.ev('sim'), { chatId: '5531900000213' }); await W.cltTrata(w.env, e, o(w, e)); e = Object.assign(w.ev('', 'image'), { chatId: '5531900000213' }); await W.cltTrata(w.env, e, o(w, e));
  T('P13 foto da conta (Zap) → agente na hora, sem digitar', w.est().st === 'agente' && w.M.sends.length === 0, w.est().st);
}
{ // R1: fluxo encerrado + CPF novo = consulta nova (teste 13/12 10:47)
  const w = mundo({ ex: { 'presencabank-clt': presNoMargin, 'facta-clt': factaNoMargin } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000221' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  w.db.prepare("UPDATE clt SET st = 'fim', v = json_set(v, '$.st', 'fim', '$.prox', 0)").run(); const s0 = w.M.sims.length;
  e = Object.assign(w.ev('oi'), { chatId: '5531900000221' }); await W.cltTrata(w.env, e, o(w, e));
  T('R1 depois de encerrado, mensagem comum vai ao agente', w.est().st === 'fim' && w.M.sims.length === s0, w.est().st);
  e = Object.assign(w.ev('111.444.777-35'), { chatId: '5531900000221' }); await W.cltTrata(w.env, e, o(w, e));
  T('R1 CPF novo depois de encerrado → consulta de novo', w.est().st === 'cons' && w.M.sims.length > s0 && w.est().cpf === '11144477735', { st: w.est().st, n: w.M.sims.length - s0 });
}
{ // R2: várias mensagens depois de encerrado → 1 chamada do agente em 2 min
  const w = mundo({ ex: { 'presencabank-clt': presNoMargin, 'facta-clt': factaNoMargin } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000222' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  w.db.prepare("UPDATE clt SET st = 'fim', v = json_set(v, '$.st', 'fim', '$.prox', 0)").run(); const nAg = () => (w.est().hist || []).filter(x => /agente chamado/.test(x)).length; const a0 = nAg();
  for (const t of ['oi', 'quero saber do empréstimo', 'alô?']) { e = Object.assign(w.ev(t), { chatId: '5531900000222' }); await W.cltTrata(w.env, e, o(w, e)); }
  T('R2 3 mensagens seguidas depois de encerrado → agente chamado 1 vez', nAg() - a0 === 1, nAg() - a0);
  await w.volta(3); e = Object.assign(w.ev('e aí?'), { chatId: '5531900000222' }); await W.cltTrata(w.env, e, o(w, e));
  T('R2 depois de 2 min chama de novo', nAg() - a0 === 2, nAg() - a0);
}
{ // M1: Presença manda a parcela em 'installment' e a tabela pode vir não habilitada (teste 13/12 11:19)
  const presOf = { status: 'completed', result: { flag: 'success', simulations: [{ status: 'success', offer_token: 'tkP', released_amount: 11143.58, installment: 819.68, term: 36, table_name: '11967 Privado CLT 36x', eligibility: 'available_not_enabled' }, { status: 'success', offer_token: 'tkP2', released_amount: 9572.91, installment: 819.68, term: 24, table_name: '11968 Privado CLT 24x', eligibility: 'available_not_enabled' }] } };
  const w = mundo({ ex: { 'presencabank-clt': presOf, 'facta-clt': factaNoMargin } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000231' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  const of = w.M.msgs.find(m => /^Encontramos um valor/.test(m)) || '';
  T('M1 parcela da Presença (installment) aparece certa', /Valor parcela: R\$ 819,68/.test(of) && /Valor liberado: R\$ 11\.143,58/.test(of) && /Banco: Presença/.test(of), of);
}
{ // M2: 'Oi' depois da oferta → a nuvem reenvia o modelo (sem agente), no máximo 2 vezes
  const w = mundo({ ex: { 'presencabank-clt': presOk, 'facta-clt': oferta(5000, 200, 48) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000232' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  const n0 = w.M.msgs.length; e = Object.assign(w.ev('Oi'), { chatId: '5531900000232' }); await W.cltTrata(w.env, e, o(w, e));
  T('M2 "Oi" depois da oferta → reenviou oferta + dados, sem agente', w.est().st === 'of' && w.M.msgs.length === n0 + 2 && /^Encontramos um valor/.test(w.M.msgs[n0]) && /^Para prosseguir/.test(w.M.msgs[n0 + 1]), { st: w.est().st, n: w.M.msgs.length - n0 });
  e = Object.assign(w.ev('oi'), { chatId: '5531900000232' }); await W.cltTrata(w.env, e, o(w, e)); e = Object.assign(w.ev('olá'), { chatId: '5531900000232' }); await W.cltTrata(w.env, e, o(w, e));
  T('M2 depois de 2 reenvios, o próximo cumprimento vai ao agente', (w.est().hist || []).some(x => /agente chamado/.test(x)) && w.est().st === 'of' && w.M.msgs.length === n0 + 4, { st: w.est().st, n: w.M.msgs.length - n0 });
}
{ // P11: conta em banco que a FACTA não aceita → agente
  const w = mundo({ env: { CLT_DIG: '1' }, ex: { 'presencabank-clt': presOk, 'facta-clt': oferta(5000, 200, 48) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000211' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  e = Object.assign(w.ev('sim'), { chatId: '5531900000211' }); await W.cltTrata(w.env, e, o(w, e)); e = Object.assign(w.ev('mercado pago agencia 0001 conta 12345678-9'), { chatId: '5531900000211' }); await W.cltTrata(w.env, e, o(w, e));
  T('P11 Mercado Pago (FACTA não aceita) → agente, sem digitar', w.est().st === 'agente' && w.M.sends.length === 0, w.est().st);
}
{ // P12: aceitou e mandou a conta na mesma mensagem → digita direto
  const w = mundo({ env: { CLT_DIG: '1' }, ex: { 'presencabank-clt': presOk, 'facta-clt': oferta(5000, 200, 48) } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000212' }); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  e = Object.assign(w.ev('sim, caixa agência 1234 conta 00012345-6'), { chatId: '5531900000212' }); await W.cltTrata(w.env, e, o(w, e));
  const b = (w.M.sends[0] || {}).body || {};
  T('P12 SIM + conta juntos → digita sem pedir a conta de novo (Caixa = poupança)', w.M.sends.length === 1 && b.bank_account.bank_code === '104' && b.bank_account.account_type === 'CP' && b.bank_account.agency_number === '1234' && b.bank_account.account_number === '12345' && b.bank_account.account_digit === '6' && w.M.msgs.every(m => !/Em qual destes bancos/.test(m)), b.bank_account);
}
{ // N1: consulta das 7h30 → resultado só às 8h
  const w = mundo({ env: { __HORA: 23 }, ex: { 'presencabank-clt': presNoMargin, 'facta-clt': factaNoMargin } });
  let e = Object.assign(w.ev('52998224725'), { chatId: '5531900000301' }); await W.cltTrata(w.env, e, o(w, e)); const n0 = w.M.msgs.length;
  w.env.__HORA = 7; w.db.prepare('UPDATE clt SET t = 1').run(); await W.cltRelogio(w.env); w.db.prepare('UPDATE clt SET t = 1').run(); await W.cltRelogio(w.env);
  T('N1 às 7h a consulta sai mas a mensagem espera', w.M.sims.length === 2 && w.M.msgs.length === n0 && w.est().st === 'cons', { m: w.M.msgs.slice(n0), st: w.est().st });
  w.env.__HORA = 8; w.db.prepare('UPDATE clt SET t = 1').run(); await W.cltRelogio(w.env);
  T('N1 às 8h sai o resultado', w.M.msgs.some(m => m.startsWith('Verificamos')) && w.est().st === 'fgts_of', w.est().st);
}
{ // S1: C6 sem selfie — já autorizado com oferta → entra na escolha (C6 primeiro), sem link de selfie
  const w = mundo({ env: { CLT_C6_SONDA: '1' }, ex: { 'presencabank-clt': oferta(11143.58, 819.68, 36), 'facta-clt': factaAut1mes, 'c6-clt': oferta(12000, 500, 48) } });
  let e = w.ev('Oi'); await W.cltTrata(w.env, e, o(w, e)); e = w.ev('111.444.777-35'); await W.cltTrata(w.env, e, o(w, e));
  const c6 = w.M.sims.filter(s => s.banco === 'c6');
  T('S1 a consulta pergunta ao C6 com skip_authorization (sem gerar selfie)', c6.length === 1 && c6[0].body.skip_authorization === true && w.M.sims.length === 3, w.M.sims.map(s => s.banco));
  await w.volta(1); await W.cltRelogio(w.env);
  T('S1 C6 autorizado com oferta → oferta do C6 no modelo', w.est().st === 'of' && /Banco: C6/.test(w.M.msgs.slice(-2)[0] || '') && /12\.000,00/.test(w.M.msgs.slice(-2)[0] || ''), { st: w.est().st, m: w.M.msgs.slice(-2) });
  T('S1 nenhum link de selfie enviado', !w.M.msgs.some(m => /digi\.c6consig/.test(m)), w.M.msgs);
}
{ // S2: C6 sem autorização + Presença aprovou → oferta da Presença, sem selfie (igual a hoje)
  const semAut = { status: 'completed', result: { flag: 'pending_authorization', simulations: [] } };
  const w = mundo({ env: { CLT_C6_SONDA: '1' }, ex: { 'presencabank-clt': oferta(11143.58, 819.68, 36), 'facta-clt': factaAut1mes, 'c6-clt': semAut } });
  let e = w.ev('Oi'); await W.cltTrata(w.env, e, o(w, e)); e = w.ev('111.444.777-35'); await W.cltTrata(w.env, e, o(w, e));
  await w.volta(1); await W.cltRelogio(w.env);
  T('S2 C6 sem autorização → oferta da Presença, sem selfie e sem nova simulação no C6', w.est().st === 'of' && /Banco: Presença/.test(w.M.msgs.slice(-2)[0] || '') && w.M.sims.filter(s => s.banco === 'c6').length === 1 && !w.M.msgs.some(m => /digi\.c6consig/.test(m)), { st: w.est().st, m: w.M.msgs.slice(-2), s: w.M.sims.map(s => s.banco) });
}
{ // S3: C6 sem selfie ainda rodando → espera até 90 s; passou disso, segue sem ele
  const w = mundo({ env: { CLT_C6_SONDA: '1' }, ex: { 'presencabank-clt': oferta(11143.58, 819.68, 36), 'facta-clt': factaAut1mes, 'c6-clt': { status: 'running' } } });
  let e = w.ev('Oi'); await W.cltTrata(w.env, e, o(w, e)); e = w.ev('111.444.777-35'); await W.cltTrata(w.env, e, o(w, e));
  const n0 = w.M.msgs.length; w.db.prepare("UPDATE clt SET t = t - 30000, v = json_set(v, '$.prox', 0, '$.tCons', json_extract(v, '$.tCons') - 30000)").run(); await W.cltRelogio(w.env);
  T('S3 C6 ainda respondendo (30 s) → espera', w.est().st === 'cons' && w.M.msgs.length === n0, w.est().st);
  await w.volta(2); await W.cltRelogio(w.env);
  T('S3 passou de 90 s → oferta da Presença, sem o C6', w.est().st === 'of' && /Banco: Presença/.test(w.M.msgs.slice(-2)[0] || ''), { st: w.est().st, m: w.M.msgs.slice(-2) });
}
{ // S4: CLT_C6_SONDA=0 → não pergunta ao C6 na consulta
  const w = mundo({ env: { CLT_C6_SONDA: '0' }, ex: { 'presencabank-clt': oferta(11143.58, 819.68, 36), 'facta-clt': factaAut1mes } });
  let e = w.ev('Oi'); await W.cltTrata(w.env, e, o(w, e)); e = w.ev('111.444.777-35'); await W.cltTrata(w.env, e, o(w, e));
  T('S4 chave desligada: só Presença e FACTA', w.M.sims.length === 2 && !w.M.sims.some(s => s.banco === 'c6'), w.M.sims.map(s => s.banco));
}
{ // L1: mesmo CPF de novo no mesmo dia (atendimento zerado) → oferta E pedido dos dados saem de novo (trava de repetida não segura o CLT)
  const w = mundo({ ex: { 'presencabank-clt': oferta(11143.58, 819.68, 36), 'facta-clt': factaAut1mes } });
  w.db.prepare('CREATE TABLE IF NOT EXISTS env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))').run();
  for (let k = 0; k < 2; k++) { if (k) w.db.prepare('DELETE FROM clt').run(); let e = w.ev('Oi'); await W.cltTrata(w.env, e, o(w, e)); e = w.ev('111.444.777-35'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env); }
  T('L1 2ª consulta no mesmo dia: o modelo e o pedido dos dados saem 2 vezes', w.M.msgs.filter(m => /^Encontramos um valor/.test(m)).length === 2 && w.M.msgs.filter(m => /^Para prosseguir com a operação/.test(m)).length === 2, w.M.msgs.map(m => m.slice(0, 30)));
}
{ // L2: CLT_LIVRE=0 → volta a trava (o pedido dos dados repetido no mesmo dia não sai)
  const w = mundo({ env: { CLT_LIVRE: '0' }, ex: { 'presencabank-clt': oferta(11143.58, 819.68, 36), 'facta-clt': factaAut1mes } });
  w.db.prepare('CREATE TABLE IF NOT EXISTS env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))').run();
  for (let k = 0; k < 2; k++) { if (k) w.db.prepare('DELETE FROM clt').run(); let e = w.ev('Oi'); await W.cltTrata(w.env, e, o(w, e)); e = w.ev('111.444.777-35'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env); }
  T('L2 chave desligada: o pedido dos dados repetido fica travado', w.M.msgs.filter(m => /^Para prosseguir com a operação/.test(m)).length === 1, w.M.msgs.map(m => m.slice(0, 30)));
}
{ // R3–R6: CPF de novo depois da oferta (teste 13/12 13:47: o bot recomeçou e o CPF foi ao agente)
  const ini = async (env) => { const w = mundo({ env: env || {}, ex: { 'presencabank-clt': oferta(11143.58, 819.68, 36), 'facta-clt': factaAut1mes } }); let e = w.ev('Oi'); await W.cltTrata(w.env, e, o(w, e)); e = w.ev('111.444.777-35'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env); return w; };
  const nOf = w => w.M.msgs.filter(m => /^Encontramos um valor/.test(m)).length, nDad = w => w.M.msgs.filter(m => /^Para prosseguir com a operação/.test(m)).length, nAg = w => (w.est().hist || []).filter(x => /agente chamado/.test(x)).length;
  let w = await ini(); let e = w.ev('Sim\n11144477735'); await W.cltTrata(w.env, e, o(w, e));
  T('R3 mesmo CPF em "of" → reenvia oferta + dados, sem agente', nOf(w) === 2 && nDad(w) === 2 && w.est().st === 'of' && nAg(w) === 0, { st: w.est().st, h: w.est().hist });
  w = await ini(); e = w.ev('quanto fica com juros?'); await W.cltTrata(w.env, e, o(w, e)); e = w.ev('11144477735'); await W.cltTrata(w.env, e, o(w, e));
  T('R4 depois de ir ao agente (sem ter mandado os dados), mesmo CPF → reenvia o modelo e volta a "of"', nOf(w) === 2 && nDad(w) === 2 && w.est().st === 'of', { st: w.est().st });
  w = await ini(); const s0 = w.M.sims.length; e = w.ev('529.982.247-25'); await W.cltTrata(w.env, e, o(w, e));
  T('R5 CPF diferente depois da oferta → consulta nova', w.M.sims.length === s0 + 2 && w.est().st === 'cons' && w.est().cpf === '52998224725', { st: w.est().st, s: w.M.sims.length - s0 });
  w = await ini({ CLT_CPFRE: '0' }); e = w.ev('11144477735'); await W.cltTrata(w.env, e, o(w, e));
  T('R6 chave CLT_CPFRE=0 → como antes (agente)', nOf(w) === 1 && (w.est().hist || []).some(x => /agente chamado/.test(x)), { st: w.est().st });
}
{ // Q1–Q4: toques continuam depois que a dúvida do cliente foi ao agente (Stefany 13/12 17:22 'não está fazendo follow-up de CLT')
  const ini = async (env) => { const w = mundo({ env: env || {}, ex: { 'presencabank-clt': oferta(11143.58, 819.68, 36), 'facta-clt': factaAut1mes } }); let e = w.ev('Oi'); await W.cltTrata(w.env, e, o(w, e)); e = w.ev('111.444.777-35'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env); return w; };
  const nToq = w => w.M.msgs.filter(m => /conseguiu ver a simulação/.test(m)).length;
  let w = await ini(); let e = w.ev('qual a taxa de juros?'); await W.cltTrata(w.env, e, o(w, e));
  T('Q1 dúvida vai ao agente e o cliente continua em "of" (toques ligados)', w.est().st === 'of' && (w.est().hist || []).some(x => /agente chamado/.test(x)) && w.est().prox > Date.now() + 50 * 60000, { st: w.est().st });
  await w.volta(30); await W.cltRelogio(w.env); const a30 = nToq(w);
  await w.volta(35); await W.cltRelogio(w.env);
  T('Q2 1 h depois da última mensagem do cliente → toque de 1 h (não antes)', a30 === 0 && nToq(w) === 1, { a30, n: nToq(w), h: (w.est().hist || []).slice(-2) });
  w = await ini({ CLT_TOQAG: '0' }); e = w.ev('qual a taxa de juros?'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(65); await W.cltRelogio(w.env);
  T('Q3 CLT_TOQAG=0 → como antes: vai para "agente" e não tem toque', w.est().st === 'agente' && nToq(w) === 0, { st: w.est().st, n: nToq(w) });
  w = await ini({ CLT_TOQAG: '0' }); e = w.ev('qual a taxa de juros?'); await W.cltTrata(w.env, e, o(w, e)); w.env.CLT_TOQAG = '1'; await w.volta(5); e = w.ev('e o prazo?'); await W.cltTrata(w.env, e, o(w, e));
  T('Q4 quem já estava em "agente" com a oferta aberta volta para "of" na próxima mensagem', w.est().st === 'of' && w.est().prox > Date.now(), { st: w.est().st });
}
{ // PC: padrão de cadastro vai uma vez no fim do texto ao agente (antes da linha "Sessão:"), em todos os produtos (Stefany 13/12 18:19)
  const t = W.agTxt({}, 'Cliente precisa de gente: X · motivo: digitar\nSessão: ag123');
  T('PC1 texto ao agente leva o padrão (mãe NAO INFORMADO, número 00, bairro do CEP) e "Sessão:" continua por último', /NUNCA peça ao cliente nome da mãe/.test(t) && /Número da casa que não tem → 00/.test(t) && /\nSessão: ag123$/.test(t), t.slice(-120));
  T('PC2 AG_CADPAD=0 desliga', !/PADRÃO DE CADASTRO/.test(W.agTxt({ AG_CADPAD: '0' }, 'Cliente precisa de gente: X')));
  T('PC3 aviso que não é de cliente (falhas) não leva o padrão', !/PADRÃO DE CADASTRO/.test(W.agTxt({}, 'FALHAS NOVAS NA NUVEM: 2')));
}
{ // SV/IC: INSS sem benefício → CLT antes do 07 (Stefany 15/12 20:33–20:39, caso Silvia)
  const factaSemVinc = { status: 'failed', error: { code: 'bank.no_active_employment', message: 'Cliente não possui vínculo empregatício ativo para esta operação.' } };
  const D = W.cltDecide({ presencabank: I(presMatInativa), facta: I(factaSemVinc) }, HOJE);
  T('SV1 FACTA sem vínculo ativo + Presença matrícula inativa → sem (NÃO manda a selfie do C6)', D.acao === 'sem' && /v[íi]nculo/.test(D.motivo), D);
  const D2 = W.cltDecide({ presencabank: I(presPolitica), facta: I(factaFone) }, HOJE);
  T('SV2 sem informação de vínculo continua indo ao C6 (C08 igual)', D2.acao === 'c6', D2);
  const mkX = (fone, cpf) => { const L = []; return { fone, fEnvio: fone, sid: 'sess', conv: 'c'.repeat(24), nome: 'Silvia', cpf, ag: Date.now(), E: {}, L: async t => L.push(t), manda: async () => true, _L: L }; };
  let w = mundo({ labels: [], ex: { 'presencabank-clt': presMatInativa, 'facta-clt': factaSemVinc }, env: { CLT_ON: '', INSS_CLT_PADRAO: '0', INSS_CLT_FONES: '5531900000001' } });
  T('IC0 B602: sem a variável INSS_CLT o INSS→CLT vale para TODOS', W.inssCltLigado({ CLT_ON: '1' }, '5531999999999') && !W.inssCltLigado({ CLT_ON: '1', INSS_CLT: '0' }, '5531999999999'));
  T('IC1 chave: telefone da lista INSS_CLT_FONES liga · outro telefone não', W.inssCltLigado(w.env, '5531900000001') && !W.inssCltLigado(w.env, '5531999999999'));
  let x = mkX('5531999999999', '11144477735'); let r = await W.cltDoInss(w.env, x);
  T('IC2 telefone fora da lista → não entra (segue o 07 normal)', r === false && w.M.sims.length === 0);
  x = mkX('5531900000001', '11144477735'); r = await W.cltDoInss(w.env, x);
  T('IC3 sem benefício do INSS → etiqueta CLT + mensagem de consulta + consulta Presença e FACTA', r === true && w.M.etq.includes(W.CLT_ET) && /consultando nos bancos/.test(w.M.msgs[0] || '') && w.M.sims.filter(s => s.prod === 'clt').length === 2 && w.est().st === 'cons' && w.est().inss === 1, { r, msgs: w.M.msgs, st: (w.est() || {}).st });
  await w.volta(1); await W.cltRelogio(w.env);
  T('IC4 sem vínculo no CLT → retorno padrão do 07 + etiqueta 07 + fecha, sem C6 e sem oferta do FGTS', w.M.msgs.some(m => /não encontrei benefício do INSS/.test(m)) && !w.M.msgs.some(m => m.startsWith('Verificamos a possibilidade')) && w.M.etq.includes('6a43c00537dcd38f1bb56633') && w.M.enc === 1 && w.est().st === 'fim' && !w.M.sims.some(s => s.banco === 'c6'), { msgs: w.M.msgs, etq: w.M.etq, enc: w.M.enc, st: w.est().st });
  w = mundo({ labels: [], ex: { 'presencabank-clt': presMatInativa, 'facta-clt': factaSemVinc }, env: { CLT_ON: '', INSS_CLT: '0', INSS_CLT_FONES: '5531900000001' } });
  r = await W.cltDoInss(w.env, mkX('5531900000001', '11144477735'));
  T('IC5 INSS_CLT=0 desliga', r === false && w.M.sims.length === 0);
  w = mundo({ labels: [], ex: { 'presencabank-clt': presPolitica, 'facta-clt': oferta(5000, 200, 48) }, env: { CLT_ON: '', INSS_CLT_FONES: '5531900000001' } });
  r = await W.cltDoInss(w.env, mkX('5531900000001', '11144477735')); await w.volta(1); await W.cltRelogio(w.env);
  T('IC6 tem CLT → segue o fluxo CLT normal (oferta), sem 07', !w.M.etq.includes('6a43c00537dcd38f1bb56633') && w.M.enc === 0 && /^(of|agente)$/.test(w.est().st), { st: w.est().st, msgs: w.M.msgs.slice(-2) });
  let e = w.ev('qual a taxa?'); r = await W.cltTrata(w.env, e, o(w, e));
  T('IC7 com CLT_ON vazio, a resposta do cliente do INSS→CLT continua no fluxo CLT', r === true, { r });
}
{ // CC: CLT_CORTE (22/12, falha 3623): cortado nos 30 s depois da etiqueta CLT e antes de gravar o estado
  const F = '5531900000001', CPF = '11144477735';
  const mk = () => ({ fone: F, fEnvio: F, sid: 'sess', conv: 'c'.repeat(24), nome: 'Silvia', cpf: CPF, ag: Date.now(), E: {}, L: async () => {}, manda: async () => true });
  const corta = async (env, hora) => { const w = mundo({ labels: [], ex: { 'presencabank-clt': presPolitica, 'facta-clt': oferta(5000, 200, 48) }, env: Object.assign({ __HORA: hora }, env) }); const f0 = globalThis.fetch; let parou = false;
    globalThis.fetch = (u, i) => { if (/vincular_etiquetas/.test(String((u && u.url) || u))) { parou = true; return new Promise(() => {}); } return f0(u, i); };
    W.cltDoInss(w.env, mk()); for (let i = 0; i < 100 && !parou; i++) await new Promise(z => setTimeout(z, 5)); globalThis.fetch = f0; w.M.labels = [W.CLT_ET]; return { w, parou }; };
  let { w, parou } = await corta({}, 5);
  T('CC1 cortado na etiqueta → o estado já está gravado com o CPF', parou && !!w.est() && w.est().cpf === CPF && w.est().inss === 1, { parou, est: w.est() });
  let e = w.ev('Recebo  loas'); await W.cltTrata(w.env, e, o(w, e));
  T('CC2 a mensagem seguinte NÃO pede o CPF de novo', !w.M.msgs.some(m => /CPF\* \(só os números\)/.test(m)), w.M.msgs);
  ({ w } = await corta({}, 10)); let r = await W.cltDoInss(w.env, mk());
  T('CC3 a garantia (B598) entrega de novo → retoma e consulta 1 vez', r === true && w.est().st === 'cons' && !w.est().ini && w.M.sims.filter(s => s.prod === 'clt').length === 2, { r, st: w.est() && w.est().st, sims: w.M.sims.length });
  r = await W.cltDoInss(w.env, mk());
  T('CC4 já consultando → não consulta em dobro', r === true && w.M.sims.filter(s => s.prod === 'clt').length === 2, w.M.sims.length);
  ({ w } = await corta({ CLT_CORTE: '0' }, 10));
  T('CC5 CLT_CORTE = 0 volta ao de antes (nada gravado no corte)', !w.est(), w.est());
}
{ // G1–G5: caso de 17/12 10:18 (margem de R$ 8,01, Presença "idade fora da faixa"; o C6 encerrou com "esperando a selfie" e a nuvem mandou o FGTS no mesmo minuto)
  const facta8 = { status: 'failed', error: { code: 'bank.credit_policy_denied', bank_message: 'Valor maior que o permitido para politica de credito (R$ 9.000,00).', context: { employments: [{ metadata: { admission_date: '2023-07-03', available_margin: 8.01, eligible: true } }] } } };
  const presIdade = { status: 'failed', error: { code: 'bank.client_not_eligible', bank_message: 'CPF não elegível: Idade fora da faixa permitida (20-62 anos)' } };
  const c6EsperaFim = { status: 'completed', result: { flag: 'pending_authorization', simulations: [] }, metadata: { authorization: { status: 'waiting', link: 'https://digi.c6consig.com.br/XYZ', client_action: 'open_link' } } };
  let w = mundo({ ex: { 'presencabank-clt': presPolitica, 'facta-clt': facta8, 'c6-clt': c6Rodando } });
  let e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  T('G1 margem de R$ 8,01 → sem selfie do C6, direto para o FGTS', w.est().st === 'fgts_of' && !w.M.sims.some(s => s.banco === 'c6') && /abaixo da parcela mínima/.test((w.est().dec || {}).motivo || ''), w.est().dec);
  w = mundo({ env: { CLT_MARG_MIN: '0' }, ex: { 'presencabank-clt': presPolitica, 'facta-clt': facta8, 'c6-clt': c6Rodando } });
  e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  T('G2 CLT_MARG_MIN=0 → como antes (vai para o C6)', w.est().st === 'c6', w.est().st);
  w = mundo({ ex: { 'presencabank-clt': presIdade, 'facta-clt': margem6m, 'c6-clt': c6Rodando } });
  e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  T('G3 Presença "idade fora da faixa (20-62)" → também fora do C6, sem selfie', w.est().st === 'fgts_of' && !w.M.sims.some(s => s.banco === 'c6'), w.est().dec);
  w = mundo({ ex: { 'presencabank-clt': presPolitica, 'facta-clt': margem6m, 'c6-clt': c6EsperaFim } });
  e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env); await w.volta(1); await W.cltRelogio(w.env);
  const n0 = w.M.sims.filter(s => s.banco === 'c6').length;
  T('G4 C6 encerra com "esperando a selfie" → link enviado e NADA de FGTS ainda', w.est().st === 'c6' && w.M.msgs.some(m => /digi\.c6consig/.test(m)) && !w.M.msgs.some(m => m.startsWith('Verificamos')), { st: w.est().st, h: (w.est().hist || []).slice(-2) });
  await w.volta(3); await W.cltRelogio(w.env);
  const re = w.M.sims.filter(s => s.banco === 'c6').slice(n0);
  T('G4 pergunta de novo ao C6 sem gerar link (skip_authorization) e não manda o link 2 vezes', re.length >= 1 && re.every(s => s.body.skip_authorization === true) && w.M.msgs.filter(m => /digi\.c6consig/.test(m)).length === 1 && w.est().st === 'c6', { n: re.length, st: w.est().st });
  await w.volta(32); await W.cltRelogio(w.env); await w.volta(1); await W.cltRelogio(w.env);
  T('G4 passou dos 30 min sem selfie → aí sim o FGTS', w.est().st === 'fgts_of' && w.M.msgs.some(m => m.startsWith('Verificamos')), w.est().st);
  w = mundo({ env: { CLT_C6ESPERA: '0' }, ex: { 'presencabank-clt': presPolitica, 'facta-clt': margem6m, 'c6-clt': c6EsperaFim } });
  e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env); await w.volta(1); await W.cltRelogio(w.env);
  T('G5 CLT_C6ESPERA=0 → como antes (FGTS na hora)', w.est().st === 'fgts_of', w.est().st);
}
{ // P1–P3: atendimento parado no agente depois dos dados (Stefany 17/12 12:47: CPF novo só chamava o agente com a oferta antiga)
  const ini = async (env) => { const w = mundo({ env: env || {}, ex: { 'presencabank-clt': oferta(11143.58, 819.68, 36), 'facta-clt': factaAut1mes } }); let e = w.ev('Oi'); await W.cltTrata(w.env, e, o(w, e)); e = w.ev('111.444.777-35'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env); e = w.ev('Banco Itaú agência 1234 conta 56789-0 corrente, CEP 30140-071'); await W.cltTrata(w.env, e, o(w, e)); return w; };
  let w = await ini(); const s0 = w.M.sims.length;
  T('P1 depois dos dados o atendimento fica com o agente', w.est().st === 'agente' && w.est().dadosRec, w.est().st);
  let e = w.ev('529.982.247-25'); await W.cltTrata(w.env, e, o(w, e));
  T('P1 CPF diferente com o atendimento no agente → consulta nova', w.est().st === 'cons' && w.est().cpf === '52998224725' && w.M.sims.length > s0, { st: w.est().st, h: (w.est().hist || []).slice(-1) });
  w = await ini(); const s1 = w.M.sims.length; e = w.ev('111.444.777-35'); await W.cltTrata(w.env, e, o(w, e));
  T('P2 mesmo CPF logo depois dos dados → continua com o agente (digitação em andamento)', w.est().st === 'agente' && w.M.sims.length === s1, w.est().st);
  w = await ini({ CLT_AGPRESO: '0' }); const s2 = w.M.sims.length; e = w.ev('529.982.247-25'); await W.cltTrata(w.env, e, o(w, e));
  T('P3 CLT_AGPRESO=0 → como antes (agente, sem consulta)', w.M.sims.length === s2, w.est().st);
}
{ // M1–M5: Presença 'matrícula não encontrada' + FACTA sem consulta por telefone (Stefany 17/12 14:35: mandou a selfie do C6 mesmo assim)
  const presMat = { status: 'failed', error: { code: 'bank.enrollment_not_found', bank_message: 'Matrícula não encontrada ou inativa.' } };
  const factaSemVinc = { status: 'failed', error: { code: 'bank.no_active_employment', message: 'Cliente não possui vínculo empregatício ativo para esta operação.' } };
  { const D = W.cltDecide({ presencabank: I(presMat), facta: I(factaFone) }, HOJE); T('M1 Presença sem matrícula + FACTA sem consulta → sem (não vai ao C6)', D.acao === 'sem' && /matrícula/.test(D.motivo), D); }
  { const D = W.cltDecide({ presencabank: I(presMat), facta: I(margem6m) }, HOJE); T('M2 Presença sem matrícula mas FACTA achou emprego com margem → segue para o C6', D.acao === 'c6', D); }
  let fase = 0;
  let w = mundo({ ex: { 'presencabank-clt': presMat, 'facta-clt': () => fase++ ? factaSemVinc : factaFone, 'c6-clt': c6Rodando } });
  let e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  const off = w.M.sims.filter(s => s.banco === 'facta').slice(1);
  T('M3 FACTA "telefone já usado" → consulta de novo pela base offline, sem telefone', off.length === 1 && (off[0].body.bank_options || {}).employment_source === 'offline' && !off[0].body.client.phone && w.est().st === 'cons', { n: off.length, st: w.est().st });
  await w.volta(1); await W.cltRelogio(w.env);
  T('M3 offline sem vínculo → FGTS, sem selfie do C6', w.est().st === 'fgts_of' && !w.M.sims.some(s => s.banco === 'c6'), { st: w.est().st, dec: w.est().dec });
  fase = 0; w = mundo({ ex: { 'presencabank-clt': presPolitica, 'facta-clt': () => fase++ ? oferta(5000, 300, 36) : factaFone } });
  e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env); await w.volta(1); await W.cltRelogio(w.env);
  T('M4 offline com oferta → oferta da FACTA', w.est().st === 'of' && w.M.msgs.some(m => /Banco: FACTA/i.test(m)), { st: w.est().st, m: w.M.msgs.slice(-2) });
  w = mundo({ env: { CLT_PRESMAT: '0', CLT_FACTA_OFF: '0' }, ex: { 'presencabank-clt': presMat, 'facta-clt': factaFone, 'c6-clt': c6Rodando } });
  e = w.ev('52998224725'); await W.cltTrata(w.env, e, o(w, e)); await w.volta(1); await W.cltRelogio(w.env);
  T('M5 chaves desligadas → como antes (C6)', w.est().st === 'c6', w.est().st);
}
console.log(`CLT: ${ok} certos · ${er} errados`);
process.exit(er ? 1 : 0);
