// Teste SEM ENVIO do B851: (1) CLT com o Dataprev fora — sonda só na FACTA, a Presença é poupada; (2) reconferência do aumento com a parcela guardada como número.
// uso: node --no-warnings nuvem/teste_b851.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { cltInfo, cltDecide, cltTrata, cltRelogio, CLT_TX, CLT_ET, aumCalc, aumReconfere, aumLe, aumPoe };\n';
const tmp = '/tmp/worker_b851_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 500)); } };
const fal = (code, msg, extra) => ({ status: 'failed', error: Object.assign({ code, bank_message: msg }, extra || {}) });
const factaManut = fal('bank_api.clt_margin_provider_maintenance', 'Virada de competencia do Credito do Trabalhador.');
const presFalha = fal('bank.operation_unavailable', 'Já tivemos uma tentativa de consulta para esse benefício hoje e obtivemos um erro, tente novamente em 10 minutos. Descrição: Falha ao consultar a margem disponível');
const presLimite = fal('rate.bank', 'Você atingiu o limite de consultas de hoje. Novas consultas voltam amanhã, a partir de 00:00.');
const factaNoMargin = { status: 'failed', error: { code: 'bank.no_margin', message: 'Cliente não possui margem disponível para esta operação.', context: { employments: [{ metadata: { admission_date: '2021-02-15', available_margin: -99.08, eligible: false } }] } } };
const presNoMargin = { status: 'failed', error: { code: 'bank.no_margin', bank_response: { vinculos: [{ elegivel: true, margem: { valorMargemDisponivel: -99.08, dataAdmissao: '2021-02-15', dataNascimento: '1984-11-07', nome: 'FULANA', sexo: 'F', nomeMae: 'MAE' } }] } } };
const oferta = (v, p, n) => ({ status: 'completed', result: { flag: 'success', simulations: [{ status: 'success', offer_token: 'tok' + v, released_amount: v, installment_amount: p, term: n, table_name: 'CLT NOVO' }] } });
function mundo(opt = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const M = { msgs: [], sims: [], ex: opt.ex || {}, labels: [W.CLT_ET] }; const kv = new Map();
  const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', BM_TOKEN: 'b', CLT_ON: '1', CLT_C6_SONDA: '0', __HORA: 10, __RAPIDO: 1, TESTE_FONES: '5500000000000', AG_URL: '', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, opt.env || {});
  let nId = 0;
  globalThis.fetch = async (u, init = {}) => { u = String(u); const m = (init.method || 'GET').toUpperCase(); let body = null; try { body = init.body ? JSON.parse(init.body) : null; } catch (e) {}
    const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (/\/api\/v2\/conversations\/chatId\//.test(u)) return R({ conversation: { _id: 'c'.repeat(24), sessionId: 'sess', etiquetas: M.labels, stageId: '' } });
    if (/\/api\/v2\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: [] });
    if (/\/api\/whatsapp\/message\//.test(u)) { if (body && body.type !== 'image') M.msgs.push({ para: String(body.number || ''), tx: String(body.message || '').replace(/⁣/g, '').trim() }); return R({ ok: 1 }); }
    const s = /\/integrations\/([a-z0-9]+)\/simulate-([a-z]+)/.exec(u); if (s && m === 'POST') { const id = s[1] + '-' + s[2] + '-' + (++nId); M.sims.push({ id, banco: s[1], prod: s[2], cpf: String(((body || {}).client || {}).tax_id || '') }); return R({ data: { execution_id: id, status: 'pending' } }, 202); }
    const e = /\/integrations\/executions\/([^/?]+)/.exec(u); if (e) { const id = e[1]; const k = id.replace(/-\d+$/, ''); const v = typeof M.ex[k] === 'function' ? M.ex[k](id) : M.ex[k]; return R({ data: v || { status: 'running' } }); }
    return R({ ok: 1 });
  };
  const ev = (txt, fone) => ({ type: 'message_received', author: { type: 'usuario' }, chatId: fone || '5531900000001', sessionId: 'sess', conversationId: 'c'.repeat(24), contactName: 'Joana Teste', message: { type: 'text', mensagem: txt } });
  const volta = async min => { db.prepare("UPDATE clt SET t = t - ?1, v = json_set(v, '$.tCons', json_extract(v, '$.tCons') - ?1, '$.tCpf', json_extract(v, '$.tCpf') - ?1)").run(min * 60000); db.prepare("UPDATE kv SET v = CAST(CAST(v AS INTEGER) - ?1 AS TEXT) WHERE k = 'clt_dpfora'").run(min * 60000); };   /* o tempo passa também para a marca */
  const est = fone => { const r = db.prepare('SELECT v FROM clt WHERE fone = ?1').get(fone || '5531900000001'); return r ? JSON.parse(r.v) : null; };
  const marca = () => { const r = db.prepare("SELECT v, exp FROM kv WHERE k = 'clt_dpfora'").get(); return r ? { v: +r.v, exp: +r.exp } : null; };
  const n = b => M.sims.filter(x => x.banco === b).length;
  const cnt = k => { try { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?1').get(k); return (r && +r.n) || 0; } catch (e) { return 0; } };
  return { M, env, db, ev, volta, est, marca, n, cnt };
}
const o = (w, e) => ({ fone: e.chatId, fEnvio: e.chatId, sid: e.sessionId, conv: e.conversationId, nome: e.contactName });
const entra = async (w, fone, cpf) => { let e = w.ev('Oi, quero simular', fone); await W.cltTrata(w.env, e, o(w, e)); e = w.ev(cpf || '111.444.777-35', fone); await W.cltTrata(w.env, e, o(w, e)); };
const tem = (w, re, fone) => w.M.msgs.filter(x => re.test(x.tx) && (!fone || x.para.includes(fone.slice(-8)))).length;
const RE_DP = /Dataprev.{0,80}inst[áa]vel/i, RE_SEM = /cr[ée]dito n[ãa]o foi aprovado/i, RE_OF = /Encontramos um valor/i;

/* ---------- (1) CLT ---------- */
{ // A: o dia de 23/12 — Dataprev fora o tempo todo
  const w = mundo({ ex: { 'presencabank-clt': presFalha, 'facta-clt': factaManut } });
  await entra(w);
  T('A01 sem marca: a 1ª consulta vai aos dois bancos (como antes)', w.n('presencabank') === 1 && w.n('facta') === 1 && w.est().st === 'cons' && !w.est().s8 && !w.marca(), { p: w.n('presencabank'), f: w.n('facta'), st: w.est().st });
  await w.volta(1); await W.cltRelogio(w.env);
  T('A02 Dataprev fora → aviso ao cliente 1 vez, espera, 1ª tentativa', tem(w, RE_DP) === 1 && w.est().st === 'noite' && w.est().n789 === 1, { m: w.M.msgs.map(x => x.tx.slice(0, 40)), st: w.est().st });
  T('A03 a marca clt_dpfora foi gravada (vale 20 h)', !!w.marca() && Date.now() - w.marca().v < 60000 && Math.abs(w.marca().exp - w.marca().v - 20 * 3600000) < 1000, w.marca());
  T('A04 a próxima tentativa continua em 30 min (B789 não mudou)', Math.abs(w.est().prox - Date.now() - 30 * 60000) < 90000, w.est().prox - Date.now());
  await w.volta(31); await W.cltRelogio(w.env);
  T('A05 nova tentativa com a marca: SÓ a FACTA é consultada (Presença poupada)', w.n('presencabank') === 1 && w.n('facta') === 2 && w.est().s8 === 1 && w.est().st === 'cons', { p: w.n('presencabank'), f: w.n('facta'), s8: w.est().s8 });
  T('A06 contador b851_sonda', w.cnt('b851_sonda') === 1, w.cnt('b851_sonda'));
  await w.volta(1); await W.cltRelogio(w.env);
  T('A07 FACTA ainda em manutenção → 2ª tentativa, sem repetir o aviso, sem outra consulta', w.est().n789 === 2 && w.est().st === 'noite' && tem(w, RE_DP) === 1 && w.n('presencabank') === 1 && w.n('facta') === 2, { n: w.est().n789, m: tem(w, RE_DP) });
  for (let i = 0; i < 3; i++) { await w.volta(31); await W.cltRelogio(w.env); await w.volta(1); await W.cltRelogio(w.env); }
  T('A08 5 tentativas no dia: Presença consultada 1 vez só (antes: 5)', w.est().n789 === 5 && w.n('presencabank') === 1 && w.n('facta') === 5 && w.cnt('b851_sonda') === 4, { n: w.est().n789, p: w.n('presencabank'), f: w.n('facta') });
  T('A09 depois da 5ª → 6h05 do dia seguinte (B789 não mudou)', w.est().prox - Date.now() > 60000 && new Date(w.est().prox).getHours() === 6, w.est().prox - Date.now());
  T('A10 nenhuma mensagem além do CPF, do "consultando" e do aviso do Dataprev', w.M.msgs.length === 3 && tem(w, RE_SEM) === 0 && tem(w, RE_OF) === 0, w.M.msgs.map(x => x.tx.slice(0, 50)));
  // cliente novo no meio da pane
  await entra(w, '5531900000002', '529.982.247-25');
  T('A11 cliente NOVO com a marca valendo: só a FACTA', w.n('presencabank') === 1 && w.n('facta') === 6 && w.est('5531900000002').s8 === 1, { p: w.n('presencabank'), f: w.n('facta') });
  await w.volta(1); await W.cltRelogio(w.env);
  T('A12 o cliente novo recebe o mesmo aviso do Dataprev e espera (igual a antes)', tem(w, RE_DP, '5531900000002') === 1 && w.est('5531900000002').st === 'noite' && w.est('5531900000002').n789 === 1, { m: w.M.msgs.map(x => x.para.slice(-4) + ' ' + x.tx.slice(0, 30)) });
}
{ // B: o Dataprev volta — a sonda não decide; consulta completa na hora
  const w = mundo({ ex: { 'presencabank-clt': presFalha, 'facta-clt': factaManut } });
  await entra(w); await w.volta(1); await W.cltRelogio(w.env);
  w.M.ex['facta-clt'] = factaNoMargin; w.M.ex['presencabank-clt'] = presNoMargin;
  await w.volta(31); await W.cltRelogio(w.env);
  T('B01 tentativa = sonda só na FACTA', w.n('presencabank') === 1 && w.n('facta') === 2 && w.est().s8 === 1, { p: w.n('presencabank'), f: w.n('facta') });
  const m0 = w.M.msgs.length; await w.volta(1); await W.cltRelogio(w.env);
  T('B02 a FACTA respondeu outra coisa → consulta completa na hora (Presença entra)', w.n('presencabank') === 2 && w.n('facta') === 3 && !w.est().s8 && w.est().st === 'cons', { p: w.n('presencabank'), f: w.n('facta'), st: w.est().st, s8: w.est().s8 });
  T('B03 a sonda NÃO manda nada ao cliente nem decide', w.M.msgs.length === m0 && tem(w, RE_SEM) === 0, w.M.msgs.slice(m0));
  T('B04 a marca saiu e o contador b851_voltou andou', !w.marca() && w.cnt('b851_voltou') === 1, { m: w.marca(), c: w.cnt('b851_voltou') });
  await w.volta(1); await W.cltRelogio(w.env);
  T('B05 a consulta completa decide (sem margem → texto de sempre, 1 vez)', tem(w, RE_SEM) === 1 && w.est().st !== 'cons' && w.est().st !== 'noite', { st: w.est().st, m: w.M.msgs.slice(m0).map(x => x.tx.slice(0, 40)) });
  await entra(w, '5531900000003', '529.982.247-25');
  T('B06 depois que voltou: cliente novo vai aos dois bancos', w.n('presencabank') === 3 && w.n('facta') === 4 && !w.est('5531900000003').s8, { p: w.n('presencabank'), f: w.n('facta') });
}
{ // C: a sonda com OFERTA na FACTA não vira oferta antes da consulta completa (a ordem C6 → FACTA → Presença continua valendo)
  const w = mundo({ ex: { 'presencabank-clt': presFalha, 'facta-clt': factaManut } });
  await entra(w); await w.volta(1); await W.cltRelogio(w.env);
  w.M.ex['facta-clt'] = oferta(5000, 200, 48); w.M.ex['presencabank-clt'] = oferta(3000, 150, 36);
  await w.volta(31); await W.cltRelogio(w.env); await w.volta(1); await W.cltRelogio(w.env);
  T('C01 oferta na sonda → nada ao cliente ainda; consulta completa', tem(w, RE_OF) === 0 && w.n('presencabank') === 2 && w.est().st === 'cons', { of: tem(w, RE_OF), p: w.n('presencabank'), st: w.est().st });
  await w.volta(1); await W.cltRelogio(w.env);
  T('C02 a consulta completa manda a oferta (1 vez)', tem(w, RE_OF) === 1, w.M.msgs.map(x => x.tx.slice(0, 40)));
}
{ // D: FACTA não responde a sonda
  const w = mundo({ ex: { 'presencabank-clt': presFalha, 'facta-clt': factaManut } });
  await entra(w); await w.volta(1); await W.cltRelogio(w.env);
  w.M.ex['facta-clt'] = { status: 'running' }; w.M.ex['presencabank-clt'] = presNoMargin;
  await w.volta(31); await W.cltRelogio(w.env); await w.volta(1); await W.cltRelogio(w.env);
  T('D01 FACTA ainda consultando (menos de 4 min) → espera, sem consulta nova e sem mensagem', w.est().s8 === 1 && w.est().st === 'cons' && w.n('presencabank') === 1 && w.n('facta') === 2 && tem(w, RE_SEM) === 0 && !!w.marca(), { s8: w.est().s8, p: w.n('presencabank'), f: w.n('facta') });
  await w.volta(4); await W.cltRelogio(w.env);
  T('D02 4 min sem resposta → consulta completa (a sonda não decide)', !w.est().s8 && w.n('presencabank') === 2 && w.n('facta') === 3 && tem(w, RE_SEM) === 0, { s8: w.est().s8, p: w.n('presencabank'), f: w.n('facta') });
}
{ // E: chave desligada → tudo como antes
  const w = mundo({ env: { B851: '0' }, ex: { 'presencabank-clt': presFalha, 'facta-clt': factaManut } });
  await entra(w); await w.volta(1); await W.cltRelogio(w.env);
  T('E01 B851 = 0 → não grava a marca', !w.marca() && w.est().n789 === 1, w.marca());
  await w.volta(31); await W.cltRelogio(w.env);
  T('E02 B851 = 0 → a tentativa consulta os dois bancos (como antes)', w.n('presencabank') === 2 && w.n('facta') === 2 && !w.est().s8, { p: w.n('presencabank'), f: w.n('facta') });
}
{ // F: marca velha e marca desligada no meio
  const w = mundo({ ex: { 'presencabank-clt': presFalha, 'facta-clt': factaManut } });
  await entra(w); await w.volta(1); await W.cltRelogio(w.env);
  w.db.prepare("UPDATE kv SET v = ?1 WHERE k = 'clt_dpfora'").run(String(Date.now() - 21 * 3600000));
  await w.volta(31); await W.cltRelogio(w.env);
  T('F01 marca com mais de 20 h não vale → consulta completa', w.n('presencabank') === 2 && !w.est().s8, { p: w.n('presencabank') });
  await w.volta(1); await W.cltRelogio(w.env);   // dataprev de novo → marca nova
  await w.volta(31); await W.cltRelogio(w.env);
  T('F02 marca nova → sonda', w.est().s8 === 1 && w.n('presencabank') === 2, { s8: w.est().s8, p: w.n('presencabank') });
  w.env.B851 = '0'; w.M.ex['facta-clt'] = factaNoMargin; w.M.ex['presencabank-clt'] = presNoMargin;
  await w.volta(1); await W.cltRelogio(w.env);
  T('F03 chave desligada com uma sonda em curso → mesmo assim a sonda não decide: consulta completa', !w.est().s8 && w.n('presencabank') === 3 && tem(w, RE_SEM) === 0, { s8: w.est().s8, p: w.n('presencabank') });
}
{ // G: de manhã (antes das 8h o resultado não sai) — a sonda das 6h05 não manda nada e a consulta completa sai às 8h
  const w = mundo({ ex: { 'presencabank-clt': presFalha, 'facta-clt': factaManut } });
  await entra(w); await w.volta(1); await W.cltRelogio(w.env);
  w.env.__HORA = 7; w.M.ex['facta-clt'] = factaNoMargin; w.M.ex['presencabank-clt'] = presNoMargin;
  w.db.prepare('UPDATE clt SET t = 1').run(); await W.cltRelogio(w.env);
  T('G01 7h com a marca: sonda só na FACTA', w.est().s8 === 1 && w.n('presencabank') === 1 && w.n('facta') === 2, { s8: w.est().s8 });
  const m0 = w.M.msgs.length; w.db.prepare('UPDATE clt SET t = 1').run(); await W.cltRelogio(w.env);
  T('G02 antes das 8h nada é decidido nem enviado', w.M.msgs.length === m0 && w.est().s8 === 1, w.M.msgs.slice(m0));
  w.env.__HORA = 8; w.db.prepare('UPDATE clt SET t = 1').run(); await W.cltRelogio(w.env);
  T('G03 às 8h: a FACTA voltou → consulta completa', !w.est().s8 && w.n('presencabank') === 2 && w.M.msgs.length === m0, { p: w.n('presencabank') });
  await w.volta(1); await W.cltRelogio(w.env);
  T('G04 e o resultado sai (1 vez)', tem(w, RE_SEM) === 1, w.M.msgs.slice(m0).map(x => x.tx.slice(0, 40)));
}
{ // H: Presença no limite diário + FACTA em manutenção (o que se viu das 10h em diante) continua sendo 'Dataprev fora'
  const D = W.cltDecide({ presencabank: W.cltInfo(presLimite), facta: W.cltInfo(factaManut) }, Date.now()); T('H01 limite da Presença + FACTA em manutenção → dataprev', D.acao === 'dataprev', D);
  const D2 = W.cltDecide({ presencabank: W.cltInfo({ status: 'failed', error: { code: 'envio', message: 'sonda B851 (a Presença não foi consultada)' } }), facta: W.cltInfo(factaManut) }, Date.now()); T('H02 sonda (Presença não consultada) + FACTA em manutenção → dataprev', D2.acao === 'dataprev', D2);
  const P = W.cltInfo({ status: 'failed', error: { code: 'envio', message: 'sonda B851 (a Presença não foi consultada)' } }); T('H03 o texto da sonda não parece resposta de banco', !P.dpFora && !P.semDataprev && !P.semVinc && !P.semMargem && !P.semMat && !P.fone && !P.ok && P.term, P);
}
{ // I: consulta completa com resposta de verdade apaga a marca; resposta 'fora' de um banco não apaga
  const w = mundo({ ex: { 'presencabank-clt': presNoMargin, 'facta-clt': factaNoMargin } });
  w.db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('clt_dpfora', ?1, ?2)").run(String(Date.now() - 21 * 3600000), Date.now() + 3600000);   // marca velha: não vale para a sonda
  await entra(w); await w.volta(1); await W.cltRelogio(w.env);
  T('I01 decisão de verdade (sem margem) limpa a marca', !w.marca() && tem(w, RE_SEM) === 1, w.marca());
}
{ const w = mundo({ ex: { 'presencabank-clt': presFalha, 'facta-clt': fal('bank.no_active_employment', 'Cliente não possui vínculo empregatício ativo') } });
  w.db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('clt_dpfora', ?1, ?2)").run(String(Date.now() - 21 * 3600000), Date.now() + 3600000);
  await entra(w); await w.volta(1); await W.cltRelogio(w.env);
  T('I02 decisão sem crédito (sem vínculo na FACTA) com a Presença ainda dizendo "falha ao consultar a margem" → a marca fica', !!w.marca() && w.est().st !== 'noite', { m: w.marca(), st: w.est().st });
}

/* ---------- (2) reconferência do aumento (B589) ---------- */
function mundoA(o = {}) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT); CREATE TABLE agq (k TEXT PRIMARY KEY, t INTEGER, v TEXT)');
  const env = Object.assign({ NC_TOKEN: 'x', KV: { m: new Map(), async get(k) { return this.m.get(k) ?? null; }, async put(k, v) { this.m.set(k, v); }, async delete(k) { this.m.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  globalThis.fetch = async () => new Response(JSON.stringify({}), { status: 200, headers: { 'content-type': 'application/json' } });
  return { env, db }; }
const F = '5511900000077';
const A0 = (parc, mais) => Object.assign({ fone: F, st: 'junto', banco: 'QUALIBANK', cpf: '00000000191', nm: 'Cliente', parc, esp: '42', idade: 63, ficha: { renda: 1985.8, ddb: '14/09/2015' }, conv: 'XXXXXXXXXXXXXXXXXXXXXXX1' }, mais || {});
const calc = base => W.aumCalc({ env: {}, valorBeneficio: 1985.8, base, idade: 63, especie: '42', ddb: '14/09/2015', margem: 0, extrato: 1 });
{ const r = calc(1985.8); T('P00 a conta do aumento com a base do extrato dá parcela com centavos', r.ok && r.parc > 30 && r.parc < 40 && Math.round(r.parc * 100) % 100 !== 0, r);
  { const { env } = mundoA(); await W.aumPoe(env, A0(r.parc)); const x = await W.aumReconfere(env, { fone: F }, { ok: 1, base: 1985.8, disp: 0, id: 'e1' }, 'teste'); const A = await W.aumLe(env, F); T('P01 parcela guardada como NÚMERO igual à do extrato → nada muda, agente não é chamado (era o "aumento refeito" falso)', x === 0 && !A.recalc && A.recId === 'e1', { x, rec: A.recalc }); }
  { const { env } = mundoA({ env: { B851_PARC: '0' } }); await W.aumPoe(env, A0(r.parc)); const x = await W.aumReconfere(env, { fone: F }, { ok: 1, base: 1985.8, disp: 0, id: 'e2' }, 'teste'); T('P02 B851_PARC = 0 → como antes (refaz à toa)', x === 1, x); }
  { const { env } = mundoA(); await W.aumPoe(env, A0(53.2, { ficha: { renda: 3082.97, ddb: '14/09/2015' } })); const r2 = W.aumCalc({ env: {}, valorBeneficio: 3082.97, base: 3082.97, idade: 63, especie: '42', ddb: '14/09/2015', margem: 0, extrato: 1 }); await W.aumPoe(env, A0(r2.parc, { ficha: { renda: 3082.97, ddb: '14/09/2015' } })); const x = await W.aumReconfere(env, { fone: F }, { ok: 1, base: 3082.97, disp: 0, id: 'e3' }, 'teste'); T('P03 parcela com 1 casa (53.2 virava 532) → nada muda', x === 0, { x, p: r2.parc }); }
  { const { env } = mundoA(); const a4 = A0(34.26, { ficha: { renda: 1621, ddb: '14/09/2015' }, esp: '41', idade: 60 }); await W.aumPoe(env, a4); const r4 = W.aumCalc({ env, valorBeneficio: 1621, base: 1211.06, idade: 60, especie: '41', ddb: '14/09/2015', margem: 0, extrato: 1 }); const x = await W.aumReconfere(env, { fone: F }, { ok: 1, base: 1211.06, disp: 0, id: 'e4' }, 'teste'); const A = await W.aumLe(env, F); T('P04 extrato com base DIFERENTE de verdade (cota de pensão) → continua refazendo e chamando o agente', r4.ok && Math.abs(r4.parc - 34.26) > 1 && x === 1 && A.recalc && Math.abs(A.parc - r4.parc) < 0.01, { x, A: A.recalc, r4 }); const h = (A.hist || []).join(' | '); T('P05 o registro mostra a parcela antiga certa (R$ 34,26 e não R$ 3.426,00)', /era parcela R\$ 34,26/.test(h), h.slice(-220)); }
  { const { env } = mundoA(); await W.aumPoe(env, A0(r.parc, { parcReal: String(r.parc.toFixed(2)).replace('.', ','), proposta: 'QUA0000000001', st: 'link' })); const x = await W.aumReconfere(env, { fone: F }, { ok: 1, base: 1985.8, disp: 0, id: 'e5' }, 'teste'); T('P06 com proposta e parcela real em texto brasileiro (34,26) igual → nada (como antes)', x === 0, x); }
  { const { env } = mundoA(); await W.aumPoe(env, A0(42, { ficha: { renda: 1621, ddb: '14/09/2020' }, esp: '21', idade: 46, proposta: 'QUA0000000001', st: 'aguarda' })); const x = await W.aumReconfere(env, { fone: F }, { ok: 1, base: 578.29, disp: 0, id: 'e6' }, 'teste'); const A = await W.aumLe(env, F); T('P07 parcela inteira (42) e cota de pensão → não cabe, avisa (como antes)', x === 1 && A.recalc && A.recalc.ok === 0, { x, A: A.recalc }); }
  { const { env } = mundoA(); await W.aumPoe(env, A0(r.parc + 0.0033)); const x = await W.aumReconfere(env, { fone: F }, { ok: 1, base: 1985.8, disp: 0, id: 'e8' }, 'teste'); T('P09 parcela número com mais de 2 casas → lida como número', x === 0, x); }
  { const { env } = mundoA(); await W.aumPoe(env, A0('34,26')); const A1 = await W.aumLe(env, F); const x = await W.aumReconfere(env, { fone: F }, { ok: 1, base: 1985.8, disp: 0, id: 'e7' }, 'teste'); T('P08 parcela guardada como TEXTO brasileiro continua lida certo', (Math.abs(r.parc - 34.26) <= 1) ? x === 0 : x === 1, { x, p: r.parc, g: A1.parc }); }
}
console.log('teste_b851: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
