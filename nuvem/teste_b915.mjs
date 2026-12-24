// Teste SEM ENVIO do B915 (plantão do engenheiro 24/12, rodada das 18:53): na espera da selfie do C6, 'bank.operation_not_authorized … 404 Not Found' NÃO é reprovação no CLT.
// uso: node --no-warnings nuvem/teste_b915.mjs   (W8SRC=arquivo para testar outra cópia do worker). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { cltInfo, cltFgtsInfo, cltTrata, cltRelogio, CLT_TX, CLT_ET, portUmFila };\nexport const X915 = { nf: typeof b915Nf === "function" ? b915Nf : null, falha: typeof falhaTxt === "function" ? falhaTxt : null, re: (typeof b915Nf === "function" && typeof FALHA_RE !== "undefined") ? FALHA_RE : null };\nexport const X887 = { c6Cad: typeof c6Cad887 === "function" ? c6Cad887 : null, ate: typeof b887Ate === "function" ? b887Ate : null };\n';
const tmp = os.tmpdir() + '/worker_b915_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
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

// ---------- B915 ----------
const TEM915 = !!W.X915.nf;   // cópia sem a B915 (código de antes): os casos "liga" acusam o defeito
const negado = fal('bank.credit_policy_denied', 'CPF não elegível pelas politicas do banco - PRAUTH4');
const nf404 = { status: 'failed', error: { code: 'bank.operation_not_authorized', message: 'Este login não está habilitado para esta operação no banco. Verifique se o produto está liberado para este login.', bank_message: 'Response status was 404 Not Found' } };
const http500 = { status: 'failed', error: { category: 'bank_unavailable', code: 'bank_api.http_500', message: 'Erro interno do banco. Tente novamente em instantes.', bank_message: 'An internal error has occurred' } };
const seq = (...L) => { const vis = new Map(); return id => { if (!vis.has(id)) vis.set(id, vis.size); return L[Math.min(vis.get(id), L.length - 1)]; }; };
const c6s = w => w.M.sims.filter(x => x.banco === 'c6');
const RE_915 = /B915: na espera da selfie o C6 respondeu/, RE_915AG = /B915: não consegui uma decisão do C6/;
const ateLink = async w => { await entra(w); passa(1); await roda(w); passa(0.5); await roda(w); };
const f2 = async w => String(await w.env.KV.get('log:f2'));

for (const liga of [true, false]) { const E = liga ? {} : { B915: '0' }; const q = liga ? 'B915' : 'B915=0';
  { // A: caso real 24/12 — link enviado, a pergunta "já autorizou?" volta 404; depois o banco volta a responder "esperando a selfie" e o cliente faz a selfie
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, nf404, selfie, oferta(5000, 200, 36)) } });
    await ateLink(w);
    T('A01 [' + q + '] C6 decide e o link da selfie saiu', w.est().st === 'c6' && tem(w, RE_LINK) === 1 && c6s(w).length === 1, { st: w.est().st });
    passa(2.1); await roda(w);
    T('A02 [' + q + '] pergunta de novo ao C6 sem gerar link', c6s(w).length === 2 && c6s(w)[1].skip === true, c6s(w));
    const m0 = w.M.msgs.length; passa(1); await roda(w);
    if (liga) {
      T('A03 o 404 NÃO vira "sem crédito"; cliente segue esperando a selfie; nada ao cliente', tem(w, RE_SEM) === 0 && w.est().st === 'c6' && w.M.msgs.length === m0, { st: w.est().st, m: w.M.msgs.slice(m0) });
      T('A04 registrou 1 vez e não perguntou antes da cadência (2 min)', RE_915.test(w.hist()) && w.est().n915 === 1 && c6s(w).length === 2, { h: w.hist().slice(-260), n: c6s(w).length });
      T('A05 a linha da espera não é falha para o engenheiro', W.X915.re && (await f2(w)).split('","').filter(x => RE_915.test(x)).length === 1 && (await f2(w)).split('","').filter(x => RE_915.test(x)).every(x => !W.X915.re.test(W.X915.falha(w.env, x.replace(/^\d\d:\d\d:\d\d /, '')))), (await f2(w)).slice(-300));
      passa(1.2); await roda(w);
      T('A06 passados os 2 min, pergunta de novo SEM link novo', c6s(w).length === 3 && c6s(w)[2].skip === true && w.cnt('b915_espera') === 1 && w.M.msgs.length === m0, { n: c6s(w).length, c: w.cnt('b915_espera') });
      passa(1); await roda(w);
      T('A07 banco voltou a dizer "esperando a selfie": espera normal, 1 linha só no registro', w.est().st === 'c6' && tem(w, RE_SEM) === 0 && (w.est().hist || []).filter(x => RE_915.test(x)).length === 1, { st: w.est().st });
      passa(2.1); await roda(w); passa(1); await roda(w);
      T('A08 cliente fez a selfie → oferta; nenhum "sem crédito"; 1 link só', tem(w, RE_OF) === 1 && tem(w, RE_SEM) === 0 && tem(w, RE_LINK) === 1 && w.est().st === 'of', { m: w.M.msgs.map(x => x.tx.slice(0, 40)), st: w.est().st });
    } else T('A90 [' + q + '] como era: o 404 vira "sem crédito" (o defeito)', tem(w, RE_SEM) === 1 && w.est().st === 'fgts_of' && c6s(w).length === 2 && /C6 não aprovou \(bank\.operation_not_authorized/.test(w.hist()), { st: w.est().st, m: w.M.msgs.map(x => x.tx.slice(0, 40)) });
  }
  { // B: 404 e depois o cliente NÃO faz a selfie → no fim do prazo, "selfie não feita" como sempre
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, nf404, selfie) } });
    await ateLink(w); passa(2.1); await roda(w); passa(1); await roda(w);
    if (liga) {
      let ag = 0; for (let i = 0; i < 40 && w.est().st === 'c6'; i++) { passa(1.1); await roda(w); if (w.est().st === 'agente') ag++; }
      T('B01 404 avulso e depois silêncio: termina em "selfie não feita no prazo" (mensagem padrão 1 vez), sem agente', w.est().st === 'fgts_of' && tem(w, RE_SEM) === 1 && ag === 0 && /selfie do C6 não feita/.test(w.hist()) && w.cnt('b915_agente') === 0, { st: w.est().st, sem: tem(w, RE_SEM), h: w.hist().slice(-220) });
      T('B02 a mensagem padrão só saiu depois dos 30 min do link', Date.now() - w.est().tC6 >= 30 * 60000, Math.round((Date.now() - w.est().tC6) / 60000));
    } else T('B90 [' + q + '] como era: "sem crédito" ~3 min depois do link', tem(w, RE_SEM) === 1 && Date.now() - w.est().tC6 < 6 * 60000, Math.round((Date.now() - w.est().tC6) / 60000));
  }
  { // C: 404 SEMPRE até o fim do prazo → agente, sem "sem crédito"
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, nf404) } });
    await ateLink(w); passa(2.1); await roda(w); const m0 = w.M.msgs.length; passa(1); await roda(w);
    if (liga) {
      for (let i = 0; i < 45 && w.est().st === 'c6'; i++) { passa(1.1); await roda(w); }
      T('C01 404 até o fim → agente; nada ao cliente', w.est().st === 'agente' && w.M.msgs.length === m0 && tem(w, RE_SEM) === 0, { st: w.est().st, m: w.M.msgs.slice(m0).map(x => x.tx.slice(0, 40)) });
      T('C02 só foi ao agente depois dos 32 min do link', Date.now() - w.est().tC6 >= 32 * 60000 && Date.now() - w.est().tC6 < 36 * 60000, Math.round((Date.now() - w.est().tC6) / 60000));
      T('C03 registro, contador e tarefa do agente', RE_915AG.test(w.hist()) && w.cnt('b915_agente') === 1 && /CLT: agente chamado: TAREFA DA NUVEM: na espera da selfie do CLT o C6 respondeu/.test(await f2(w)), (await f2(w)).slice(-300));
      T('C04 a linha da desistência É falha para o engenheiro ver', W.X915.re && (await f2(w)).split('","').filter(x => RE_915AG.test(x)).length === 1 && (await f2(w)).split('","').filter(x => RE_915AG.test(x)).every(x => W.X915.re.test(W.X915.falha(w.env, x.replace(/^\d\d:\d\d:\d\d /, '')))));
      T('C05 perguntas na cadência (uma a cada 2 min, não uma por minuto) e todas sem link novo', c6s(w).length >= 12 && c6s(w).length <= 18 && c6s(w).slice(1).every(x => x.skip) && w.cnt('b915_espera') === c6s(w).length - 2, { n: c6s(w).length, c: w.cnt('b915_espera') });
      const n0 = c6s(w).length; passa(5); await roda(w);
      T('C06 depois do agente a nuvem não mexe mais sozinha', c6s(w).length === n0 && w.est().st === 'agente' && tem(w, RE_SEM) === 0);
    } else T('C90 [' + q + '] como era: "sem crédito" na 1ª resposta 404', tem(w, RE_SEM) === 1, w.M.msgs.map(x => x.tx.slice(0, 40)));
  }
  { // D: reprovação de verdade continua igual nos dois modos
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, negado) } });
    await ateLink(w); passa(2.1); await roda(w); passa(1); await roda(w);
    T('D01 [' + q + '] política de crédito do banco → "sem crédito" como sempre', tem(w, RE_SEM) === 1 && w.est().st === 'fgts_of' && !RE_915.test(w.hist()) && c6s(w).length === 2 && /C6 não aprovou \(bank\.credit_policy_denied/.test(w.hist()), { st: w.est().st, h: w.hist().slice(-200) });
  }
  { // E: 404 depois reprovação de verdade → "sem crédito" na hora em que o banco decide
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, nf404, negado) } });
    await ateLink(w); passa(2.1); await roda(w); passa(1); await roda(w);
    if (liga) { T('E01 depois do 404 ainda sem resposta ao cliente', tem(w, RE_SEM) === 0 && w.est().st === 'c6'); passa(1.2); await roda(w); passa(1); await roda(w);
      T('E02 banco decidiu (política) → "sem crédito" 1 vez, com o motivo de verdade', tem(w, RE_SEM) === 1 && w.est().st === 'fgts_of' && /C6 não aprovou \(bank\.credit_policy_denied/.test(w.hist()), { st: w.est().st, h: w.hist().slice(-200) }); }
    else T('E90 [' + q + '] como era', tem(w, RE_SEM) === 1 && /operation_not_authorized/.test(w.hist()));
  }
  { // F: 404 na PRIMEIRA simulação do C6 (cliente ainda sem link) fica como era nos dois modos
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(nf404) } });
    await entra(w); passa(1); await roda(w); passa(0.5); await roda(w); passa(1); await roda(w);
    T('F01 [' + q + '] sem link enviado: o 404 segue como era ("sem crédito")', tem(w, RE_SEM) === 1 && tem(w, RE_LINK) === 0 && !RE_915.test(w.hist()), { st: w.est().st, h: w.hist().slice(-200) });
  }
  { // G: erro interno do banco (B896) continua com o caminho dele
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, http500, oferta(5000, 200, 36)) } });
    await ateLink(w); passa(2.1); await roda(w); passa(1); await roda(w);
    T('G01 [' + q + '] http_500 continua na B896', /B896: o C6 respondeu erro técnico/.test(w.hist()) && !RE_915.test(w.hist()) && tem(w, RE_SEM) === 0, w.hist().slice(-200));
  }
}
{ // H: 404, B896 e 404 misturados no meio da espera: nunca "sem crédito", oferta no fim
  const w = mundo({ ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': seq(selfie, nf404, selfie, http500, selfie, nf404, nf404, selfie, oferta(5000, 200, 36)) } });
  await ateLink(w); let ag = 0;
  for (let i = 0; i < 30 && !tem(w, RE_OF); i++) { passa(1.1); await roda(w); if (w.est().st === 'agente') ag++; }
  T('H01 respostas sem decisão misturadas: nunca "sem crédito", nunca agente, oferta no fim, 1 link', tem(w, RE_OF) === 1 && tem(w, RE_SEM) === 0 && ag === 0 && tem(w, RE_LINK) === 1 && w.cnt('b915_agente') === 0, { of: tem(w, RE_OF), sem: tem(w, RE_SEM), ag, st: w.est().st, h: w.hist().slice(-300) });
}
{ // I: o que conta como "404 sem decisão"
  const t = ex => W.X915.nf ? W.X915.nf(W.cltInfo(ex)) : null;
  T('I01 operation_not_authorized + 404 Not Found', t(nf404) === true);
  T('I02 operation_not_authorized sem 404 NÃO', t(fal('bank.operation_not_authorized', 'Produto não liberado para este login')) === false);
  T('I03 política de crédito NÃO', t(negado) === false);
  T('I04 http_500 NÃO (é da B896)', t(http500) === false);
  T('I05 esperando a selfie NÃO', t(selfie) === false);
  T('I06 oferta NÃO', t(oferta(1000, 50, 24)) === false);
  T('I07 outro código com 404 NÃO', t(fal('bank_api.http_404', 'Not Found')) === false);
  T('I08 ainda rodando NÃO', t({ status: 'running' }) === false);
}
console.log('teste_b915: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
