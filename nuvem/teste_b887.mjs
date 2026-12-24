// Teste SEM ENVIO do B887 (plantão do engenheiro 24/12, rodada das 08:53): New Corban sem cota / no limite NÃO é resposta do banco (CLT, FGTS, selfie do C6, troca).
// uso: node --no-warnings nuvem/teste_b887.mjs   (W8SRC=arquivo para testar outra cópia do worker). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { cltInfo, cltFgtsInfo, cltTrata, cltRelogio, CLT_TX, CLT_ET, portUmFila };\nexport const X887 = { c6Cad: typeof c6Cad887 === "function" ? c6Cad887 : null, ate: typeof b887Ate === "function" ? b887Ate : null };\n';
const tmp = os.tmpdir() + '/worker_b887_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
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

for (const liga of [true, false]) { const E = liga ? {} : { B887: '0' }; const q = liga ? 'B887' : 'B887=0';
  { // A: consulta com a COTA esgotada (caso real 24/12 08:53, final 7115)
    const w = mundo({ env: E, ex: { 'presencabank-clt': oferta(3000, 150, 24), 'facta-clt': factaNoMargin, 'c6-clt': fal('bank.credit_policy_denied', 'CPF não elegível') } });
    w.M.cota = true; await entra(w);
    if (liga) {
      T('A01 cota esgotada: 1 tentativa só (a 2ª nem sai, pela marca), nada consultado', w.M.tent === 1 && w.M.sims.length === 0 && w.est().st === 'cons', { t: w.M.tent, st: w.est().st });
      T('A02 marca da cota gravada (~4 min)', w.marca() > Date.now() + 3 * 60000 && w.marca() < Date.now() + 5 * 60000, w.marca() - Date.now());
      const m0 = w.M.msgs.length;
      passa(1); await roda(w);
      T('A03 volta do relógio com a marca viva: espera, sem chamada, sem mensagem, sem "sem crédito"', w.M.tent === 1 && w.M.msgs.length === m0 && tem(w, RE_SEM) === 0 && w.est().st === 'cons' && w.est().rl887 && w.est().rl887.n === 1, { t: w.M.tent, st: w.est().st, r: w.est().rl887, m: w.M.msgs.slice(m0) });
      T('A04 a próxima volta fica para depois da marca', w.est().prox > w.marca() && w.est().prox < w.marca() + 60000, w.est().prox - w.marca());
      T('A05 a linha do registro diz que não é resposta do banco (e não tem palavra de falha)', /B887: o New Corban não aceitou o envio da consulta \(Cota da API/.test(w.hist()) && !/falhou|recusou|não deu|PAROU|não consegui/i.test(w.hist().split('B887:')[1] || ''), w.hist().slice(-300));
      passa(5); await roda(w);
      T('A06 marca vencida e cota ainda fora: 1 sondagem só, marca renovada, cliente segue esperando', w.M.tent === 2 && w.M.sims.length === 0 && w.est().st === 'cons' && tem(w, RE_SEM) === 0 && w.marca() > Date.now() + 3 * 60000, { t: w.M.tent, st: w.est().st });
      w.M.cota = false; passa(6); await roda(w);
      T('A07 cota de volta: os dois bancos são consultados de novo', w.n('presencabank') === 1 && w.n('facta') === 1 && w.est().st === 'cons' && tem(w, RE_SEM) === 0 && Math.abs(w.est().tCons - Date.now()) < 5000, { p: w.n('presencabank'), f: w.n('facta'), st: w.est().st });
      passa(1); await roda(w);
      T('A08 resposta de verdade do banco → oferta ao cliente; nunca saiu "sem crédito"', tem(w, RE_OF) === 1 && tem(w, RE_SEM) === 0 && !w.est().rl887, { m: w.M.msgs.map(x => x.tx.slice(0, 40)), st: w.est().st });
      T('A09 contadores e linha de volta', w.cnt('b887_espera') === 1 && w.cnt('b887_voltou') === 1 && w.cnt('b887_cota') >= 2 && w.cnt('b887_poupou') >= 2 && /B887: o envio ao New Corban passou depois de \d+ min/.test(w.hist()), { e: w.cnt('b887_espera'), v: w.cnt('b887_voltou'), c: w.cnt('b887_cota'), p: w.cnt('b887_poupou') });
      let inf = {}; try { inf = JSON.parse(w.kvd('nc887_cota')); } catch (e) {}
      T('A10 o que o New Corban respondeu na cota fica guardado (status e espera pedida)', inf.st === 429 && /Cota da API/.test(inf.msg) && String(inf.ras) === '900', inf);
      T('A11 contador de chamadas por família e hora', w.cnt('nc887_sim_%') >= 1, w.cnt('nc887_%'));
    } else {
      passa(1); await roda(w); passa(1); await roda(w); passa(1); await roda(w);
      T('A90 [' + q + '] como era: a cota vira "sem crédito" para o cliente (o defeito)', tem(w, RE_SEM) === 1, w.M.msgs.map(x => x.tx.slice(0, 40)));
    }
  }
  { // C: esperando a selfie do C6 e a pergunta ao banco bate no LIMITE (casos 24/12 08:33–08:36)
    const w = mundo({ env: E, ex: { 'presencabank-clt': presLimite, 'facta-clt': factaTempo, 'c6-clt': selfie } });
    await entra(w); passa(1); await roda(w);
    T('C01 [' + q + '] nenhum banco mostrou a margem → C6', w.est().st === 'c6' && w.n('c6') === 1 && !w.M.sims.find(x => x.banco === 'c6').skip, { st: w.est().st, c6: w.n('c6') });
    passa(0.5); await roda(w);
    T('C02 [' + q + '] link da selfie enviado', tem(w, RE_LINK) === 1 && w.est().c6Link, w.M.msgs.map(x => x.tx.slice(0, 40)));
    w.M.lim = true; passa(2.1); await roda(w);
    T('C03 [' + q + '] a pergunta ao C6 (sem gerar link novo) bateu no limite', /^erro:Limite de requisi/.test(String(w.est().ex.c6)), w.est().ex.c6);
    const m0 = w.M.msgs.length;
    passa(1); await roda(w);
    if (liga) {
      T('C04 limite na pergunta da selfie: NÃO vira "C6 não aprovou"; cliente segue esperando', tem(w, RE_SEM) === 0 && w.est().st === 'c6' && w.M.msgs.length === m0, { st: w.est().st, m: w.M.msgs.slice(m0) });
      w.M.lim = false; w.M.ex['c6-clt'] = oferta(5000, 200, 36); passa(2); await roda(w);
      T('C05 limite passou: pergunta de novo, ainda sem gerar link novo', w.M.sims.filter(x => x.banco === 'c6').slice(-1)[0].skip === true && !/^erro:/.test(String(w.est().ex.c6)) && w.est().st === 'c6', w.M.sims.slice(-2));
      passa(1); await roda(w);
      T('C06 selfie feita → oferta; nenhum "sem crédito" no caminho; 1 link só', tem(w, RE_OF) === 1 && tem(w, RE_SEM) === 0 && tem(w, RE_LINK) === 1, w.M.msgs.map(x => x.tx.slice(0, 40)));
    } else T('C90 [' + q + '] como era: limite na pergunta vira "sem crédito" (o defeito)', tem(w, RE_SEM) === 1, w.M.msgs.map(x => x.tx.slice(0, 40)));
  }
  { // D: FGTS com a cota esgotada (casos 24/12 08:40 e 08:48)
    const w = mundo({ env: E, ex: { 'presencabank-clt': presNoMargin, 'facta-clt': factaNoMargin, 'facta-fgts': oferta(800, 0, 1) } });
    await entra(w); passa(1); await roda(w);
    T('D01 [' + q + '] sem margem de verdade → "sem crédito" com a oferta do FGTS (isto não mudou)', tem(w, RE_SEM) === 1 && w.est().st === 'fgts_of', { st: w.est().st });
    w.M.cota = true; await fala(w, 'FGTS');
    T('D02 [' + q + '] quis o FGTS; os envios caíram na cota', w.est().st === 'fgts_aut' && /^erro:/.test(String((w.est().fx || {}).facta)), { st: w.est().st, fx: w.est().fx });
    passa(3.1); await roda(w);
    if (liga) {
      T('D03 cota no FGTS: NÃO manda "sem saldo" nem fecha', w.M.msgs.filter(x => x.tx === TX_FSEM).length === 0 && w.est().st === 'fgts_aut', { st: w.est().st, m: w.M.msgs.slice(-2).map(x => x.tx.slice(0, 50)) });
      w.M.cota = false; passa(6); await roda(w);
      T('D04 cota de volta: FGTS consultado de novo nos dois bancos', w.M.sims.filter(x => x.prod === 'fgts').length === 2 && w.est().st === 'fgts_aut', w.M.sims.filter(x => x.prod === 'fgts'));
      passa(1); await roda(w);
      T('D05 oferta do FGTS sai; nunca saiu "sem saldo"', w.M.msgs.filter(x => x.tx === TX_FSEM).length === 0 && w.est().st !== 'fgts_aut' && w.est().st !== 'fim', { st: w.est().st, m: w.M.msgs.slice(-1).map(x => x.tx.slice(0, 60)) });
    } else T('D90 [' + q + '] como era: cota vira "FGTS sem saldo" e fecha (o defeito)', w.M.msgs.filter(x => x.tx === TX_FSEM).length === 1 && w.est().st === 'fim', { st: w.est().st });
  }
}
{ // E: passou do tempo máximo → agente, sem "sem crédito"
  const w = mundo({ env: { B887_MAX_MIN: '10' }, ex: {} }); w.M.cota = true; await entra(w); passa(1); await roda(w); const m0 = w.M.msgs.length;
  passa(12); await roda(w);
  T('E01 mais de B887_MAX_MIN sem o New Corban aceitar → agente; nada ao cliente', w.est().st === 'agente' && w.M.msgs.length === m0 && tem(w, RE_SEM) === 0 && /B887: \d+ min sem o New Corban aceitar a consulta → agente/.test(w.hist()), { st: w.est().st, h: w.hist().slice(-200) });
}
{ // F: cadência da pergunta da selfie do C6 pela quantidade de clientes esperando
  const w = mundo({}); w.db.exec('CREATE TABLE IF NOT EXISTS clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
  const poe = n => { w.db.exec('DELETE FROM clt'); for (let i = 0; i < n; i++) w.db.prepare("INSERT INTO clt (fone, st, t, v) VALUES (?1, 'c6', 1, '{}')").run('55119' + String(10000000 + i)); passa(2); };
  poe(3); T('F01 3 esperando → 2 min (como antes)', await W.X887.c6Cad(w.env) === 2);
  poe(10); T('F02 10 esperando → 2 min', await W.X887.c6Cad(w.env) === 2);
  poe(30); T('F03 30 esperando → 6 min', await W.X887.c6Cad(w.env) === 6);
  poe(80); T('F04 80 esperando → 10 min (teto)', await W.X887.c6Cad(w.env) === 10);
  T('F05 B887_CAD = 0 → 2 min', await W.X887.c6Cad(Object.assign({}, w.env, { B887_CAD: '0' })) === 2);
  T('F06 B887 = 0 → 2 min', await W.X887.c6Cad(Object.assign({}, w.env, { B887: '0' })) === 2);
}
{ // G: leitura do FGTS
  const envio = m => ({ status: 'failed', error: { code: 'envio', message: m } }); globalThis.__b887off = true; T('G00 com a chave desligada a leitura é a antiga', W.cltFgtsInfo(envio(TX_COTA)).semSaldo === true); globalThis.__b887off = false;
  T('G01 envio recusado pela cota não é "sem saldo"', W.cltFgtsInfo(envio(TX_COTA)).semSaldo === false);
  T('G02 envio recusado pelo limite não é "sem saldo"', W.cltFgtsInfo(envio(TX_LIM)).semSaldo === false);
  T('G03 resposta do banco sem saldo continua "sem saldo"', W.cltFgtsInfo(fal('bank.fgts_no_balance', 'Cliente sem saldo disponível')).semSaldo === true);
}
{ // H: troca que voltou por limite/cota espera a vez e não gasta chamada
  const w = mundo({}); const CPF = '11144477735'; const poe = j => w.db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').run('portjob:' + CPF, JSON.stringify(Object.assign({ cpf: CPF, estado: 'digitado' }, j)), Date.now() + 864e5);
  poe({ rl: 2, rlAte887: Date.now() + 5 * 60000 }); let h0 = w.M.http; let r = await W.portUmFila(w.env, CPF);
  T('H01 antes da hora marcada: não roda e não chama ninguém', r === 0 && w.M.http === h0 && w.cnt('b887_port') === 1 && JSON.parse(w.kvd('portjob:' + CPF)).estado === 'digitado', { r, h: w.M.http - h0 });
  T('H02 a trava da tarefa é solta', !w.kvd('portlk:' + CPF));
  poe({ rl: 1, rlAte887: Date.now() - 1000 }); w.db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('nc_cota887', ?1, ?2)").run(String(Date.now() + 120000), Date.now() + 864e5); h0 = w.M.http; r = await W.portUmFila(w.env, CPF);
  T('H03 hora chegou, mas a cota está marcada como esgotada: espera sem gastar chamada', r === 0 && w.M.http === h0 && w.cnt('b887_port') === 2, { r, h: w.M.http - h0, c: w.cnt('b887_port') });
  const w2 = mundo({ env: { B887: '0' } }); w2.db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').run('portjob:' + CPF, JSON.stringify({ cpf: CPF, estado: 'erro', rl: 2, rlAte887: Date.now() + 5 * 60000 }), Date.now() + 864e5);
  T('H04 B887 = 0: a espera não existe (estado fora da fila devolve 0 como sempre)', await W.portUmFila(w2.env, CPF) === 0);
}
{ // I: troca recusada pela COTA volta para a fila com espera crescente e marca a cota (molde do teste_b595)
  let s2 = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { portUmFila };\n';
  s2 = s2.replace('async function portJobs(', "async function portJobs(D, L) { const j = L[0]; j.estado = 'erro'; j.erro = 'nenhum banco deu oferta'; j.recusas = [{ banco: 'FACTA', motivo: globalThis.MOTIVO9 }]; await D.jobPoe(j); if (D.semOfertaDepois) await D.semOfertaDepois(j); return 1; }\nasync function portJobsVelho(");
  const tmp2 = os.tmpdir() + '/worker_b887_teste_i_' + process.pid + '.mjs'; fs.writeFileSync(tmp2, s2); const W2 = await import(tmp2); try { fs.unlinkSync(tmp2); } catch (e) {}
  const roda2 = async (env0, rl, motivo) => { globalThis.MOTIVO9 = motivo; const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT); CREATE TABLE log (t INTEGER, cat TEXT, linha TEXT)');
    const env = Object.assign({ NC_TOKEN: 'x', PORT_SEMOF_AG: '0', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, env0);
    globalThis.fetch = async () => new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
    db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, 0)').run('portjob:00000000191', JSON.stringify(Object.assign({ cpf: '00000000191', estado: 'extrato', t0: Date.now(), fone: '5511900000077' }, rl ? { rl } : {})));
    let jogou = ''; try { await W2.portUmFila(env, '00000000191'); } catch (e) { jogou = String(e.message); }
    const j = JSON.parse(db.prepare("SELECT v FROM kv WHERE k = 'portjob:00000000191'").get().v); const mk = db.prepare("SELECT v FROM kv WHERE k = 'nc_cota887'").get();
    return { j, jogou, dep: db.prepare("SELECT k FROM kv WHERE k LIKE 'aumdep:%'").all().length, marca: mk ? +mk.v : 0 }; };
  let r = await roda2({}, 0, TX_COTA);
  T('I01 só "Cota da API" (sem a palavra limite): a troca NÃO é condenada — volta para a fila', r.j.estado === 'extrato' && r.j.rl === 1 && r.jogou === 'limite do banco' && r.dep === 0, r);
  T('I02 1ª volta: espera de 2 min e a cota fica marcada', Math.abs(r.j.rlAte887 - Date.now() - 2 * 60000) < 5000 && r.marca > Date.now() + 3 * 60000, { e: r.j.rlAte887 - Date.now(), m: r.marca - Date.now() });
  r = await roda2({}, 2, TX_LIM);
  T('I03 3ª volta por limite: espera de 8 min, sem marcar a cota', r.j.rl === 3 && Math.abs(r.j.rlAte887 - Date.now() - 8 * 60000) < 5000 && !r.marca, { rl: r.j.rl, e: r.j.rlAte887 - Date.now(), m: r.marca });
  r = await roda2({}, 5, TX_LIM);
  T('I04 da 4ª em diante: 10 min (teto)', r.j.rl === 6 && Math.abs(r.j.rlAte887 - Date.now() - 10 * 60000) < 5000, { rl: r.j.rl, e: r.j.rlAte887 - Date.now() });
  r = await roda2({}, 8, TX_COTA);
  T('I05 9ª vez: desiste como antes (aumento depois)', r.j.estado === 'erro' && r.dep === 1, r);
  r = await roda2({ B887: '0' }, 0, TX_COTA);
  T('I06 B887 = 0: como era — a cota condena a troca na 1ª vez', r.j.estado === 'erro' && r.dep === 1 && !r.j.rlAte887, r);
  r = await roda2({ B887: '0' }, 0, TX_LIM);
  T('I07 B887 = 0: limite volta para a fila sem espera marcada (como era)', r.j.estado === 'extrato' && r.j.rl === 1 && !r.j.rlAte887, r);
}
console.log('teste_b887: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
