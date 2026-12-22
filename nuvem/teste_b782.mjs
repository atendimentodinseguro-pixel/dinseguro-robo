// Teste do B782 (a nuvem responde o CLT sem agente). Zap, New Corban e D1 são de mentira.
// uso: node --no-warnings nuvem/teste_clt.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { cltTrataBm, cltInfo, cltDecide, cltFgtsInfo, cltMeses, cltIdade, cltTrata, cltRelogio, cltLe, cltAtivo, CLT_TX, CLT_ET, CLT_ET_I, CLT_ET_N, CLT_ET_R, CLT_ET_A, CLT_ST, agTxt, cltDoInss, inssCltLigado };\n';
const tmp = '/tmp/worker_b782_teste.mjs'; fs.writeFileSync(tmp, src);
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


const AG = w => (w.est().hist || []).filter(x => /agente chamado/.test(String(x))).length;
const EX = { 'presencabank-clt': presNoMargin, 'facta-clt': factaNoMargin, 'facta-fgts': fgtsFactaNaoAut, 'presencabank-fgts': fgtsPresPend };
const fala = async (w, t) => { const e = w.ev(t); return W.cltTrata(w.env, e, o(w, e)); };
{ // A1: pediu o CPF e o cliente perguntou outra coisa → nuvem pede o CPF de novo (2x), sem agente
  const w = mundo({ ex: EX }); await fala(w, 'Oi'); const n0 = w.M.msgs.length;
  await fala(w, 'quanto eu consigo pegar?');
  T('A1 outra coisa no lugar do CPF → nuvem pede o CPF, sem agente', w.M.msgs.length === n0 + 1 && /CPF/.test(w.M.msgs.slice(-1)[0]) && AG(w) === 0, { m: w.M.msgs.slice(n0), ag: AG(w) });
  await fala(w, 'é seguro?'); await fala(w, 'alô');
  T('A1 no máximo 1 resposta, sem agente', w.M.msgs.length === n0 + 1 && AG(w) === 0, { n: w.M.msgs.length - n0, ag: AG(w) });
}
{ // A2: sem crédito + oferta do FGTS, cliente escreve outra coisa → nuvem explica para responder FGTS (1x)
  const w = mundo({ ex: EX }); await fala(w, 'Oi'); await fala(w, '111.444.777-35'); await w.volta(1); await W.cltRelogio(w.env);
  T('A2 etapa da oferta do FGTS', w.est().st === 'fgts_of', w.est().st); const n0 = w.M.msgs.length;
  await fala(w, 'por que não aprovou?'); await fala(w, 'me explica');
  T('A2 nuvem responde 1x "responda FGTS", sem agente', w.M.msgs.length === n0 + 1 && /responder \*FGTS\*/.test(w.M.msgs.slice(-1)[0]) && AG(w) === 0, { m: w.M.msgs.slice(n0), ag: AG(w) });
  await fala(w, 'FGTS'); T('A2 FGTS continua indo para o passo a passo', w.est().st === 'fgts_aut', w.est().st);
  const n1 = w.M.msgs.length; await fala(w, 'não achei onde clica');
  T('A2 dúvida no app → nuvem reenvia o passo a passo, sem agente', w.M.msgs.length === n1 + 1 && /Facta Financeira/.test(w.M.msgs.slice(-1)[0]) && AG(w) === 0, { m: w.M.msgs.slice(n1), ag: AG(w) });
}
{ // A3: consultando → nuvem responde "estou consultando"
  const w = mundo({ ex: { 'presencabank-clt': { status: 'running' }, 'facta-clt': { status: 'running' } } }); await fala(w, 'Oi'); await fala(w, '111.444.777-35');
  T('A3 consultando', w.est().st === 'cons', w.est().st); const n0 = w.M.msgs.length;
  await fala(w, 'e aí, deu?');
  T('A3 nuvem responde que está consultando, sem agente', w.M.msgs.length === n0 + 1 && /consultando/.test(w.M.msgs.slice(-1)[0]) && AG(w) === 0, { m: w.M.msgs.slice(n0), ag: AG(w) });
}
{ // A4: encerrado sem oferta, voltou escrevendo → nuvem reenvia o padrão com o FGTS (1x em 12 h), sem agente
  const w = mundo({ ex: EX }); await fala(w, 'Oi'); await fala(w, '111.444.777-35'); await w.volta(1); await W.cltRelogio(w.env); await w.volta(31); await W.cltRelogio(w.env);
  T('A4 encerrado', w.est().st === 'fim', w.est().st); const n0 = w.M.msgs.length;
  await fala(w, 'oi, tem como ver de novo?');
  T('A4 nuvem reenvia o padrão com a oferta do FGTS, sem agente', w.M.msgs.length === n0 + 1 && /responda FGTS/.test(w.M.msgs.slice(-1)[0]) && w.est().st === 'fgts_of' && AG(w) === 0, { m: w.M.msgs.slice(n0), st: w.est().st, ag: AG(w) });
}
{ // A5: B782 = 0 → antigo (chama o agente)
  const w = mundo({ env: { B782: '0' }, ex: EX }); await fala(w, 'Oi'); await fala(w, 'quanto eu consigo pegar?');
  T('A5 B782=0 → vai para o agente (antigo)', AG(w) === 1, { ag: AG(w), h: w.est().hist });
}
{ // A6: depois de reaberto (oferta do FGTS de novo), CPF novo → consulta nova
  const w = mundo({ ex: EX }); await fala(w, 'Oi'); await fala(w, '111.444.777-35'); await w.volta(1); await W.cltRelogio(w.env); await w.volta(31); await W.cltRelogio(w.env); await fala(w, 'oi, tem como ver de novo?'); const s0 = w.M.sims.length;
  await fala(w, '529.982.247-25');
  T('A6 CPF novo na oferta do FGTS → consulta nova', w.est().st === 'cons' && w.M.sims.length > s0 && w.est().cpf === '52998224725', { st: w.est().st });
}
console.log(`B782: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
