// Teste SEM ENVIO do B896 (plantão do engenheiro 24/12, rodada das 11:53): erro técnico do C6 (bank_api.http_500 'An internal error has occurred') NÃO é reprovação no CLT.
// uso: node --no-warnings nuvem/teste_b896.mjs   (W8SRC=arquivo para testar outra cópia do worker). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { cltInfo, cltFgtsInfo, cltTrata, cltRelogio, CLT_TX, CLT_ET, portUmFila };\nexport const X896 = { tec: typeof b896Tec === "function" ? b896Tec : null };\nexport const X887 = { c6Cad: typeof c6Cad887 === "function" ? c6Cad887 : null, ate: typeof b887Ate === "function" ? b887Ate : null };\n';
const tmp = os.tmpdir() + '/worker_b896_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 600)); } };
const RD = Date.now.bind(Date); let desl = 0; Date.now = () => RD() + desl; const passa = min => { desl += Math.round(min * 60000); };
const fal = (code, msg, extra) => ({ status: 'failed', error: Object.assign({ code, bank_message: msg }, extra || {}) });
const presLimite = fal('rate.bank', 'Você atingiu o limite de consultas de hoje. Novas consultas voltam amanhã, a partir de 00:00.');
const factaTempo = fal('bank_api.timeout', 'Tempo de resposta do banco excedido');
const factaNoMargin = { status: 'failed', error: { code: 'bank.no_margin', message: 'Cliente não possui margem disponível para esta operação.', context: { employments: [{ metadata: { admission_date: '2021-02-15', available_margin: -99.08, eligible: false } }] } } };
const presNoMargin = { status: 'failed', error: { code: 'bank.no_margin', bank_response: { vinculos: [{ elegivel: true, margem: { valorMargemDisponivel: -99.08, dataAdmissao: '2021-02-15', dataNascimento: '1984-11-07', nome: 'FULANA', sexo: 'F', nomeMae: 'MAE' } }] } } };
const oferta = (v, p, n) => ({ status: 'completed', result: { flag: 'success', simulations: [{ status: 'success', offer_token: 'tok' + v, released_amount: v, installment_amount: p, term: n, table_name: 'CLT NOVO' }] } });
const selfie = { status: 'completed', result: { flag: 'pending_authorization', metadata: { authorization: { client_action: { link: 'https://c6.exemplo/selfie/abc' } } } } };
const TX_COTA = 'Cota da API atingida para esta janela. Aguarde a renovação.', TX_LIM = 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.';
function mundo(opt = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const M = { msgs: [], sims: [], tent: 0, http: 0, cota: false, lim: false, ex: opt.ex || {}, labels: [W.CLT_ET] }; const kv = new Map();
  const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', BM_TOKEN: 'b', CLT_ON: '1', CLT_C6_SONDA: '0', __HORA: 10, __RAPIDO: 1, TESTE_FONES: '5500000000000', AG_URL: '', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, opt.env || {});
  let nId = 0;
  globalThis.fetch = async (u, init = {}) => { u = String(u); M.http++; const m = (init.method || 'GET').toUpperCase(); let body = null; try { body = init.body ? JSON.parse(init.body) : null; } catch (e) {}
    const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (/\/api\/v2\/conversations\/chatId\//.test(u)) return R({ conversation: { _id: 'c'.repeat(24), sessionId: 'sess', etiquetas: M.labels, stageId: '' } });
    if (/\/api\/v2\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: [] });
    if (/\/api\/whatsapp\/message\//.test(u)) { if (body && body.type !== 'image') M.msgs.push({ para: String(body.number || ''), tx: String(body.message || '').replace(/⁣/g, '').trim() }); return R({ ok: 1 }); }
    const s = /\/integrations\/([a-z0-9]+)\/simulate-([a-z]+)/.exec(u); if (s && m === 'POST') { M.tent++; if (M.cota) return R({ message: TX_COTA, retry_after_seconds: 900 }, 429); if (M.lim) return R({ message: TX_LIM, retry_after_seconds: 12 }, 429); const id = s[1] + '-' + s[2] + '-' + (++nId); M.sims.push({ id, banco: s[1], prod: s[2], skip: !!(body || {}).skip_authorization, cpf: String(((body || {}).client || {}).tax_id || '') }); return R({ data: { execution_id: id, status: 'pending' } }, 202); }
    const e = /\/integrations\/executions\/([^/?]+)/.exec(u); if (e) { const id = e[1]; const k = id.replace(/-\d+$/, ''); const v = typeof M.ex[k] === 'function' ? M.ex[k](id) : M.ex[k]; return R({ data: v || { status: 'running' } }); }
    return R({ ok: 1 });
  };
  const ev = (txt, fone) => ({ type: 'message_received', author: { type: 'usuario' }, chatId: fone || '5531900000001', sessionId: 'sess', conversationId: 'c'.repeat(24), contactName: 'Joana Teste', message: { type: 'text', mensagem: txt } });
  const est = fone => { const r = db.prepare('SELECT v FROM clt WHERE fone = ?1').get(fone || '5531900000001'); return r ? JSON.parse(r.v) : null; };
  const marca = () => { const r = db.prepare("SELECT v FROM kv WHERE k = 'nc_cota887'").get(); return r ? +r.v : 0; };
  const kvd = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?1').get(k); return r ? r.v : ''; };
  const n = b => M.sims.filter(x => x.banco === b).length;
  const cnt = k => { try { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k LIKE ?1').get(k); return (r && +r.n) || 0; } catch (e) { return 0; } };
  const hist = () => ((est() || {}).hist || []).map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' | ');
  return { M, env, db, ev, est, marca, kvd, n, cnt, hist };
}
const o = (w, e) => ({ fone: e.chatId, fEnvio: e.chatId, sid: e.sessionId, conv: e.conversationId, nome: e.contactName });
const fala = async (w, txt, fone) => { const e = w.ev(txt, fone); return W.cltTrata(w.env, e, o(w, e)); };
const entra = async (w, fone, cpf) => { await fala(w, 'Oi, quero simular', fone); await fala(w, cpf || '111.444.777-35', fone); };
const tem = (w, re) => w.M.msgs.filter(x => re.test(x.tx)).length;
const RE_SEM = /cr[ée]dito n[ãa]o foi aprovado/i, RE_OF = /Encontramos um valor/i, RE_LINK = /c6\.exemplo\/selfie/;
const TX_FSEM = W.CLT_TX.fgtsSem();
const roda = async w => W.cltRelogio(w.env);

// ---------- B896 ----------
const http500 = { status: 'failed', error: { category: 'bank_unavailable', origin: 'bank', outcome: 'technical', scope: 'bank', code: 'bank_api.http_500', message: 'Erro interno do banco. Tente novamente em instantes.', retryable: false, bank_message: 'An internal error has occurred', bank_response: { type: 'INTERNAL_SERVER_ERROR', status_code: 500, message: 'An internal error has occurred', details: [] } } };
const negado = fal('bank.credit_policy_denied', 'CPF não elegível pelas politicas do banco - PRAUTH4');
const naoAut404 = fal('bank.operation_not_authorized', 'Response status was 404 Not Found');
const tempoC6 = fal('bank_api.timeout', 'Tempo de resposta do banco excedido');
// a n-ésima simulação do C6 recebe a n-ésima resposta da lista (a última se repete)
const seq = (...L) => { const vis = new Map(); return id => { if (!vis.has(id)) vis.set(id, vis.size); return L[Math.min(vis.get(id), L.length - 1)]; }; };
const c6s = w => w.M.sims.filter(x => x.banco === 'c6');
const RE_896 = /B896: o C6 respondeu erro técnico/, RE_896AG = /B896: não consegui resposta do C6/;
const ateLink = async w => { await entra(w); passa(1); await roda(w); passa(0.5); await roda(w); };

for (const liga of [true, false]) { const E = liga ? {} : { B896: '0' }; const q = liga ? 'B896' : 'B896=0';
  { // A: caso real 24/12 11:42 — link da selfie enviado, o cliente responde, a pergunta ao C6 volta com erro interno do banco
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, http500, oferta(5000, 200, 36)) } });
    await ateLink(w);
    T('A01 [' + q + '] C6 decide e o link da selfie saiu', w.est().st === 'c6' && tem(w, RE_LINK) === 1 && c6s(w).length === 1, { st: w.est().st, m: w.M.msgs.map(x => x.tx.slice(0, 30)) });
    passa(2.1); await roda(w);
    T('A02 [' + q + '] pergunta de novo ao C6 sem gerar link', c6s(w).length === 2 && c6s(w)[1].skip === true, c6s(w));
    const m0 = w.M.msgs.length; passa(1); await roda(w);
    if (liga) {
      T('A03 erro interno do banco NÃO vira "sem crédito"; cliente segue no C6', tem(w, RE_SEM) === 0 && w.est().st === 'c6' && w.M.msgs.length === m0, { st: w.est().st, m: w.M.msgs.slice(m0) });
      T('A04 perguntou de novo ao banco, sem link novo, e registrou', c6s(w).length === 3 && c6s(w)[2].skip === true && RE_896.test(w.hist()) && w.est().t896 === 1 && w.cnt('b896_denovo') === 1, { n: c6s(w).length, h: w.hist().slice(-260), c: w.cnt('b896_denovo') });
      T('A05 a linha da nova tentativa não é falha para o engenheiro', !/PENDENTE|N[ÃA]O lida|n[ãa]o apareceu|n[ãa]o assumiu|falhou|PAROU|precisa do computador|sem resultado|n[ãa]o consegui|n[ãa]o deu|caminho antigo|erro ao|travou|recusou|HTTP [45]\d\d/i.test((w.est().hist || []).filter(x => RE_896.test(x)).join(' ')));
      passa(1.1); await roda(w);
      T('A06 banco voltou → oferta; nenhum "sem crédito"; 1 link só', tem(w, RE_OF) === 1 && tem(w, RE_SEM) === 0 && tem(w, RE_LINK) === 1 && w.est().st === 'of', { m: w.M.msgs.map(x => x.tx.slice(0, 40)), st: w.est().st });
    } else T('A90 [' + q + '] como era: erro interno do banco vira "sem crédito" (o defeito)', tem(w, RE_SEM) === 1 && w.est().st === 'fgts_of' && c6s(w).length === 2, { st: w.est().st, m: w.M.msgs.map(x => x.tx.slice(0, 40)) });
  }
  { // B: o banco continua com erro → agente, sem "sem crédito"
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, http500) } });
    await ateLink(w); passa(2.1); await roda(w); const m0 = w.M.msgs.length;
    passa(1); await roda(w);
    if (liga) {
      T('B01 1ª nova tentativa, volta em 1 min', c6s(w).length === 3 && w.est().t896 === 1 && Math.abs(w.est().prox - Date.now() - 60000) < 5000, { n: c6s(w).length, p: w.est().prox - Date.now() });
      passa(1.1); await roda(w);
      T('B02 2ª nova tentativa, volta em 2 min', c6s(w).length === 4 && w.est().t896 === 2 && Math.abs(w.est().prox - Date.now() - 120000) < 5000, { n: c6s(w).length, p: w.est().prox - Date.now() });
      passa(2.1); await roda(w);
      T('B03 3ª nova tentativa, volta em 3 min', c6s(w).length === 5 && w.est().t896 === 3 && w.est().st === 'c6', { n: c6s(w).length, st: w.est().st });
      passa(3.1); await roda(w);
      T('B04 continua com erro → agente; nada ao cliente; nenhuma simulação a mais', w.est().st === 'agente' && w.M.msgs.length === m0 && tem(w, RE_SEM) === 0 && c6s(w).length === 5 && !w.est().t896, { st: w.est().st, m: w.M.msgs.slice(m0), n: c6s(w).length });
      T('B05 registro e contador da desistência; todas sem link novo', RE_896AG.test(w.hist()) && /depois de 3 novas tentativas → agente/.test(w.hist()) && w.cnt('b896_agente') === 1 && w.cnt('b896_denovo') === 3 && c6s(w).slice(1).every(x => x.skip), { h: w.hist().slice(-300) });
      T('B05b o agente foi chamado com a tarefa (sem reprovação; cliente já tem o link)', /CLT: agente chamado: TAREFA DA NUVEM: o C6 respondeu ERRO TÉCNICO/.test(String(await w.env.KV.get('log:f2'))), String(await w.env.KV.get('log:f2')).slice(-400));
      T('B06 a linha da desistência é falha para o engenheiro ver', /n[ãa]o consegui/i.test((w.est().hist || []).filter(x => RE_896AG.test(x)).join(' ')));
      const n0 = c6s(w).length; passa(5); await roda(w);
      T('B07 depois do agente a nuvem não mexe mais sozinha', c6s(w).length === n0 && w.est().st === 'agente' && tem(w, RE_SEM) === 0);
    } else T('B90 [' + q + '] como era: "sem crédito" na 1ª resposta com erro', tem(w, RE_SEM) === 1, w.M.msgs.map(x => x.tx.slice(0, 40)));
  }
  { // C: reprovação de verdade continua igual nos dois modos
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, negado) } });
    await ateLink(w); passa(2.1); await roda(w); passa(1); await roda(w);
    T('C01 [' + q + '] política de crédito do banco → "sem crédito" como sempre', tem(w, RE_SEM) === 1 && w.est().st === 'fgts_of' && !RE_896.test(w.hist()) && c6s(w).length === 2 && /C6 não aprovou \(bank\.credit_policy_denied/.test(w.hist()), { st: w.est().st, h: w.hist().slice(-200) });
  }
  { // D: resposta com código de negócio (404 do banco em código bank.…) não é da B896; com a B915 desligada continua igual (ligada, a B915 espera a selfie — ver teste_b915)
    const w = mundo({ env: Object.assign({ B915: '0' }, E), ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, naoAut404) } });
    await ateLink(w); passa(2.1); await roda(w); passa(1); await roda(w);
    T('D01 [' + q + '] bank.operation_not_authorized (404) → "sem crédito" como sempre', tem(w, RE_SEM) === 1 && !RE_896.test(w.hist()) && c6s(w).length === 2, { st: w.est().st, h: w.hist().slice(-200) });
  }
  { // E: erro técnico já na 1ª simulação (cliente ainda sem link) → nova tentativa COM link
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(http500, selfie, oferta(4000, 180, 36)) } });
    await entra(w); passa(1); await roda(w); passa(0.5); await roda(w);
    if (liga) {
      T('E01 sem link ainda: nova simulação que pode gerar o link; nada de "sem crédito"', c6s(w).length === 2 && c6s(w)[1].skip === false && tem(w, RE_SEM) === 0 && tem(w, RE_LINK) === 0 && w.est().st === 'c6', { s: c6s(w), st: w.est().st });
      passa(1.1); await roda(w);
      T('E02 o link sai uma vez', tem(w, RE_LINK) === 1 && w.est().c6Link && tem(w, RE_SEM) === 0 && !w.est().t896, w.M.msgs.map(x => x.tx.slice(0, 40)));
    } else T('E90 [' + q + '] como era: "sem crédito" sem nunca mandar o link', tem(w, RE_SEM) === 1 && tem(w, RE_LINK) === 0, w.M.msgs.map(x => x.tx.slice(0, 40)));
  }
  { // F: erro técnico ANTIGO (tempo esgotado) que não passa: 2 tentativas antigas e depois agente, não "sem crédito"
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, tempoC6) } });
    await ateLink(w); passa(2.1); await roda(w);
    passa(1); await roda(w); T('F01 [' + q + '] 1ª tentativa antiga', w.est().c6Tent === 1 && w.est().st === 'c6' && tem(w, RE_SEM) === 0, { t: w.est().c6Tent, st: w.est().st });
    passa(1.1); await roda(w); T('F02 [' + q + '] 2ª tentativa antiga', w.est().c6Tent === 2 && w.est().st === 'c6' && tem(w, RE_SEM) === 0, { t: w.est().c6Tent, st: w.est().st });
    const m0 = w.M.msgs.length; passa(1.1); await roda(w);
    if (liga) T('F03 não passou → agente (antes: "sem crédito")', w.est().st === 'agente' && tem(w, RE_SEM) === 0 && w.M.msgs.length === m0 && /depois de 2 novas tentativas → agente/.test(w.hist()) && w.cnt('b896_agente') === 1, { st: w.est().st, h: w.hist().slice(-250) });
    else T('F90 [' + q + '] como era: "sem crédito" depois das 2 tentativas', tem(w, RE_SEM) === 1, w.M.msgs.map(x => x.tx.slice(0, 40)));
  }
}
{ // G: erro técnico avulso no meio da espera da selfie não acumula (a contagem zera quando o banco responde "esperando a selfie")
  const w = mundo({ ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, http500, selfie, http500, selfie, http500, selfie, http500, selfie, oferta(5000, 200, 36)) } });
  await ateLink(w); let ag = 0, zerou = 0;
  for (let i = 0; i < 16 && !tem(w, RE_OF); i++) { passa(2.1); await roda(w); if (w.est().st === 'agente') ag++; if (w.est().st === 'c6' && !w.est().t896) zerou++; }
  T('G01 4 erros avulsos em 20 min: nunca "sem crédito", nunca agente, oferta no fim', tem(w, RE_OF) === 1 && tem(w, RE_SEM) === 0 && ag === 0 && w.cnt('b896_denovo') === 4 && w.cnt('b896_agente') === 0 && tem(w, RE_LINK) === 1, { of: tem(w, RE_OF), sem: tem(w, RE_SEM), ag, d: w.cnt('b896_denovo'), st: w.est().st, h: w.hist().slice(-300) });
  T('G02 a contagem zerou entre um erro e outro', zerou >= 3, zerou);
}
{ // H: B896_N = 1 → uma nova tentativa só
  const w = mundo({ env: { B896_N: '1' }, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, http500) } });
  await ateLink(w); passa(2.1); await roda(w); passa(1); await roda(w);
  T('H01 1ª nova tentativa', c6s(w).length === 3 && w.est().st === 'c6');
  passa(1.1); await roda(w);
  T('H02 B896_N = 1: na 2ª resposta com erro já vai ao agente', w.est().st === 'agente' && c6s(w).length === 3 && tem(w, RE_SEM) === 0 && /depois de 1 novas tentativas/.test(w.hist()), { st: w.est().st, h: w.hist().slice(-200) });
}
{ // I: o que é erro técnico
  const t = (code, msg, extra) => W.X896.tec ? W.X896.tec(fal(code, msg, extra), W.cltInfo(fal(code, msg, extra))) : null;
  T('I01 bank_api.http_500', t('bank_api.http_500', 'An internal error has occurred') === true);
  T('I02 bank_api.http_503', t('bank_api.http_503', 'x') === true);
  T('I03 categoria bank_unavailable', t('bank_api.erro', 'qualquer', { category: 'bank_unavailable' }) === true);
  T('I04 "Erro interno do banco" só na mensagem', t('', '', { message: 'Erro interno do banco. Tente novamente em instantes.' }) === true);
  T('I05 política de crédito NÃO', t('bank.credit_policy_denied', 'CPF não elegível') === false);
  T('I06 código de negócio do banco NÃO, mesmo com categoria técnica', t('bank.operation_not_authorized', 'Response status was 404 Not Found', { category: 'bank_unavailable' }) === false);
  T('I07 bank_api.http_404 NÃO', t('bank_api.http_404', 'Not Found') === false);
  T('I08 limite diário do banco NÃO', t('rate.bank', 'Você atingiu o limite de consultas de hoje.') === false);
  T('I09 CPF fora da Dataprev NÃO', t('bank.cpf_not_in_dataprev', 'CPF não localizado na base da Dataprev.') === false);
  T('I10 esperando a selfie não é erro', W.X896.tec ? W.X896.tec(selfie, W.cltInfo(selfie)) === false : false);
}
console.log('teste_b896: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
