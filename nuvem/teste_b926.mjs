// Teste SEM ENVIO do B926 (plantão do engenheiro 25/12): (1) pedido AUMENTO do agente com a etiqueta "00 K - Quer cancelar"
// na conversa → a nuvem NÃO digita e devolve o pedido ao agente; (2) link do aumento barrado pela 00 K → o chamado do
// agente diz que foi a etiqueta (antes: "janela fechada ou erro de envio"). Dados inventados.
// uso: node --no-warnings nuvem/teste_b926.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 25, 12, 54, 0);   // 09:54 em Brasília
let AGORA = T0; const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const ST = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ST(f, 0, ...a);   // esperas não atrasam o teste
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ARQ = '/tmp/worker_b926_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER926 = {') + '\nexport { agFaz, aumLe, aumConfere, cancel773, ETQ_K773 };\nexport const cancel926x = typeof cancel926 === "function" ? cancel926 : null;\n');
const W = await import(ARQ); try { fs.unlinkSync(ARQ); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const TEM = !!W.cancel926x;   // a cópia de antes do conserto não tem a função: os casos "novos" têm de ACUSAR nela
const CPF = '01234567890', FONE = '5511970000926', CONV = 'aaaaaaaaaaaaaaaaaaaa0926', NB = '1234567890', SID = '11111111-2222-3333-4444-555555555555';
const K = W.ETQ_K773, OUTRA = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
const SIM_OK = () => ({ simulations: [{ status: 'success', offer_token: 'tok925', table_id: 55, table_name: 'SMART 1 SB', released_amount: 1900.5, installment: 42, term: 108, eligibility: 'enabled_eligible' }] });
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], notas: [], sims: [], digs: [], pedidos: [], corpos: [], etq: o.etq === undefined ? [K] : o.etq, etqCt: o.etqCt || [], zapFora: !!o.zapFora, semConv: !!o.semConv, lidas: 0, op: o.op || null };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {} if (m !== 'GET') S.corpos.push(String((op && op.body) || ''));
    if (/zapresponder/.test(u)) {
      if (m === 'GET' && /\/conversations\/chatId\//.test(u)) { S.lidas++; if (S.zapFora) return R({ erro: 'fora' }, 500); if (S.semConv) return R({}, 404); return R({ conversation: { _id: CONV, isFechado: false, departamento_responsavel_atendimento: SID, etiquetas: S.etq.map(x => ({ _id: x })), contato: { _id: 'cccccccccccccccccccccccc', etiquetas: S.etqCt.map(x => ({ _id: x })) } } }); }
      if (/\/conversation\/[^/]+\/comment/.test(u)) { S.notas.push(String(b.text || '')); return R({ ok: true }); }
      if (m === 'POST') { if (b.message !== undefined || b.number !== undefined) S.envios.push({ para: String(b.number || b.chatId || ''), texto: String(b.message || '') }); return R({ ok: true }); } return R({}, 404); }
    if (/newcorban/.test(u)) { let mm; if ((mm = u.match(/\/integrations\/([a-z0-9]+)\/simulate-margin/))) { S.sims.push({ banco: mm[1], corpo: b }); return R({ data: { execution_id: 'e' + S.sims.length } }); }
      if ((mm = u.match(/\/integrations\/([a-z0-9]+)\/send-margin/))) { S.digs.push({ banco: mm[1], corpo: b }); return R({ data: { operation_id: 'op' + S.digs.length } }); }
      if (/\/integrations\/operations\//.test(u)) return R({ data: S.op ? S.op() : { status: 'running' } });
      if (/\/integrations\/executions\//.test(u)) return R({ data: { status: 'completed', result: SIM_OK() } });
      return R({ data: [], meta: {} }); }
    return R({});
  };
  const linha = k => db.prepare('SELECT v, exp FROM kv WHERE k = ?').get(k) || null;
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:f2', 'log:aum', 'log:erro', 'log:sombra', 'log:fire']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} try { const r = linha(k); if (r) t += JSON.parse(r.v).join('\n') + '\n'; } catch (e) {} } return t; };
  const aum = () => { try { const r = db.prepare('SELECT st, t, v FROM aum WHERE fone = ?').get(FONE); return r ? Object.assign(JSON.parse(r.v), { _st: r.st, _t: r.t }) : null; } catch (e) { return null; } };
  const poeAum = (A = {}) => { const X = Object.assign({ fone: FONE, fEnvio: FONE, sid: SID, conv: CONV, nm: 'Cliente', nome: 'Cliente Teste', cpf: CPF, st: 'oferta', banco: 'FACTA', esp: '21', idade: 64, parc: 42, libOf: '1.900,50', parcOf: '42,00', tOf: AGORA - 2 * MIN, origem: 'ag', ficha: { nome: 'CLIENTE TESTE', nascimento: '10/05/1962', beneficio: NB, ddb: '01/02/2015', renda: 1621, cep: '01001000', endereco: 'PRACA DA SE', numero: '1', bairro: 'SE', cidade: 'SAO PAULO', uf: 'SP' }, conta: { banco: '104', agencia: '0001', conta: '123456', dv: '1', tipo: 'corrente' } }, A); db.prepare('INSERT OR REPLACE INTO aum (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, X.st, X.prox || 0, JSON.stringify(X)); return X; };
  const todos = () => S.corpos.join('\n') + '\n' + S.notas.join('\n');
  return { env, S, KVM, linha, cnt, reg, aum, poeAum, todos };
}
const cache = async (M, v) => { await M.env.KV.put('k773_' + FONE, v); db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('k773_' + FONE, v, AGORA + 2 * MIN); };
const digitou = M => M.S.sims.length > 0 || M.S.digs.length > 0;

// ───── 1. o caso real: o agente pediu AUMENTO, o cliente pediu para cancelar e a 00 K entrou antes de a nuvem ler o pedido ─────
{ const M = mundo(); M.poeAum(); await W.agFaz(M.env, FONE, CONV, 'AUMENTO'); const A = M.aum(); const r = M.reg();
  T('1 com a 00 K na conversa a nuvem NÃO simula nem digita o aumento', !digitou(M), [M.S.sims.length, M.S.digs.length]);
  T('1 o estado do aumento continua "oferta" (nada andou)', A && A.st === 'oferta' && !A.tAce && !A.opId, A && [A.st, A.tAce, A.opId]);
  T('1 nenhuma mensagem ao cliente', M.S.envios.length === 0, M.S.envios);
  T('1 o registro diz o porquê (B926, 00 K)', /B926: pedido AUMENTO do agente com a etiqueta 00 K/.test(r) && /agente pediu "AUMENTO" → a nuvem NÃO fez: o cliente está com a etiqueta 00 K - Quer cancelar/.test(r), r.slice(-600));
  T('1 a devolução ao agente diz o que fazer (tirar a 00 K e pedir de novo)', /tire a 00 K e escreva o pedido AUMENTO de novo/.test(r) || /tire a 00 K e escreva o pedido AUMENTO de novo/.test(M.todos()));
  T('1 contador b926_k = 1', M.cnt('b926_k') === 1, M.cnt('b926_k'));
  T('1 a linha do registro não vira falha (sem as palavras que disparam)', !/PENDENTE|N[ÃA]O lida|n[ãa]o apareceu|falhou|PAROU|sem resultado|n[ãa]o consegui|n[ãa]o deu|erro ao|travou|recusou|HTTP [45]\d\d/i.test(r.split('\n').filter(l => /B926|00 K/.test(l)).join('\n')), r.split('\n').filter(l => /B926|00 K/.test(l)));
  T('1 a etiqueta foi lida na conversa', M.S.lidas >= 1, M.S.lidas); }
// ───── 2. a memória de 2 min dizia "sem etiqueta" (lida antes de o agente pôr) → a leitura é feita NA HORA ─────
{ const M = mundo(); M.poeAum(); await cache(M, '0'); await W.agFaz(M.env, FONE, CONV, 'AUMENTO'); const A = M.aum();
  T('2 memória velha "0" + etiqueta posta agora → não digita', !digitou(M) && A.st === 'oferta', [M.S.sims.length, A.st]);
  T('2 leu o Zap mesmo com a memória', M.S.lidas >= 1, M.S.lidas);
  T('2 a memória passa a dizer que tem a etiqueta (as mensagens seguintes já saem barradas)', TEM ? await W.cancel773(M.env, FONE) === true : false); }
// ───── 3. etiqueta no CONTATO (não na conversa) também vale, como na B773 ─────
{ const M = mundo({ etq: [OUTRA], etqCt: [K] }); M.poeAum(); await W.agFaz(M.env, FONE, CONV, 'AUMENTO');
  T('3 00 K no contato → não digita', !digitou(M) && M.aum().st === 'oferta' && M.cnt('b926_k') === 1, [M.S.sims.length, M.aum().st]); }
// ───── 4. sem a 00 K: tudo como antes (aceita, manda o "já estou preparando" e simula para digitar) ─────
{ const M = mundo({ etq: [OUTRA] }); M.poeAum(); await W.agFaz(M.env, FONE, CONV, 'AUMENTO'); const A = M.aum(); const r = M.reg();
  T('4 sem a etiqueta o pedido segue: registro do B650 e aumento aceito', /B650: pedido do agente → digita o aumento aceito \(estado era oferta\)/.test(r) && A && A.tAce === T0, A && [A.st, A.tAce]);
  T('4 a mensagem do aceite sai para o cliente', M.S.envios.length >= 1 && M.S.envios[0].para === FONE, M.S.envios);
  T('4 a simulação para digitar é pedida ao banco', M.S.sims.length >= 1, M.S.sims.length);
  T('4 nada de B926 no registro nem no contador', !/B926/.test(r) && M.cnt('b926_k') === 0); }
// ───── 5. chaves de desligar e leituras que falham: como antes ─────
{ const M = mundo({ env: { B926: '0' } }); M.poeAum(); await W.agFaz(M.env, FONE, CONV, 'AUMENTO'); const r = M.reg();
  T('5a B926 = 0 com a 00 K → como era (o pedido segue; as mensagens ficam barradas pela B773)', /B650: pedido do agente → digita o aumento aceito/.test(r) && M.aum().tAce === T0 && M.S.envios.length === 0 && M.cnt('b926_k') === 0, [M.aum().st, M.S.envios.length]); }
{ const M = mundo({ env: { B773: '0' } }); M.poeAum(); await W.agFaz(M.env, FONE, CONV, 'AUMENTO');
  T('5b B773 = 0 (etiqueta desligada) → o pedido segue e a mensagem sai', /B650: pedido do agente/.test(M.reg()) && M.S.envios.length >= 1 && M.cnt('b926_k') === 0, M.S.envios.length); }
{ const M = mundo({ zapFora: true }); M.poeAum(); await W.agFaz(M.env, FONE, CONV, 'AUMENTO');
  T('5c Zap fora do ar (não deu para ler a etiqueta) → o pedido segue como antes', /B650: pedido do agente/.test(M.reg()) && M.cnt('b926_k') === 0 && M.aum().tAce === T0, M.aum().st); }
{ const M = mundo({ semConv: true }); M.poeAum(); await W.agFaz(M.env, FONE, CONV, 'AUMENTO');
  T('5d sem conversa aberta no Zap → o pedido segue como antes', /B650: pedido do agente/.test(M.reg()) && M.cnt('b926_k') === 0, M.aum().st); }
{ const M = mundo(); M.poeAum({ sid: 'bm:abc', conv: 'bm:abc' }); await W.agFaz(M.env, FONE, 'bm:abc', 'AUMENTO');
  T('5e conversa do Botmaker (sem etiqueta do Zap) → não lê nada, segue como antes', /B650: pedido do agente/.test(M.reg()) && M.cnt('b926_k') === 0, M.reg().slice(-300)); }
// ───── 6. as outras recusas do pedido continuam na frente (já em digitação / sem aumento na memória) ─────
{ const M = mundo(); M.poeAum({ st: 'link', proposta: '999' }); await W.agFaz(M.env, FONE, CONV, 'AUMENTO'); const r = M.reg();
  T('6a aumento já em "link" → a recusa de sempre, sem B926', /o aumento já está em link/.test(r) && !/B926/.test(r) && M.cnt('b926_k') === 0, r.slice(-300)); }
{ const M = mundo(); await W.agFaz(M.env, FONE, CONV, 'AUMENTO'); const r = M.reg();
  T('6b sem aumento na memória → a recusa de sempre, sem ler etiqueta para isso', /não tenho o aumento desse cliente na memória/.test(r) && !/B926/.test(r), r.slice(-300)); }
// ───── 7. outros pedidos do agente não passam pela guarda ─────
{ const M = mundo(); M.poeAum(); await W.agFaz(M.env, FONE, CONV, 'OFERTA AUMENTO'); T('7 OFERTA AUMENTO com a 00 K: a B926 não entra (só o pedido de DIGITAR)', !/B926/.test(M.reg()) && M.cnt('b926_k') === 0, M.reg().slice(-300)); }
// ───── 8. parte 2: link barrado pela 00 K → o chamado do agente diz que foi a etiqueta ─────
const OPOK = () => ({ status: 'completed', bank_external_id: '777001', proposal_id: 55, result: { flag: 'success', bank_external_id: '777001', formalization_link: 'https://exemplo.invalid/assina/abc' } });
const ADIG = { st: 'dig', opId: 'op1', tDig: T0 - MIN, tAce: T0 - 2 * MIN, libReal: '1.900,50', parcReal: '42,00', prazo: '108', tabela: 'SMART 1 SB', contaOrigem: 'conta do FullConsig' };
{ const M = mundo({ op: OPOK }); const A0 = M.poeAum(ADIG); await W.aumConfere(M.env, Object.assign({}, A0), false); const A = M.aum(); const r = M.reg(); const t = M.todos();
  T('8 link barrado pela 00 K: nenhuma mensagem ao cliente', M.S.envios.length === 0, M.S.envios);
  T('8 o registro continua dizendo LINK NÃO enviado e a proposta fica guardada', /LINK NÃO enviado · FACTA nº 777001/.test(r) && A.proposta === '777001' && A.st === 'link', [A.st, A.proposta]);
  T('8 o agente é chamado com o motivo certo (etiqueta 00 K), não "janela fechada"', /agente chamado: O link do aumento NÃO foi mandado ao cliente: a conversa está com a etiqueta 00 K/.test(r) && !/janela fechada ou erro de envio/.test(r), r.slice(-500));
  T('8 contador b926_mot = 1', M.cnt('b926_mot') === 1, M.cnt('b926_mot')); }
{ const M = mundo({ op: OPOK, env: { B926_MOT: '0' } }); const A0 = M.poeAum(ADIG); await W.aumConfere(M.env, Object.assign({}, A0), false); const r = M.reg();
  T('8b B926_MOT = 0 → o texto antigo', /agente chamado: O link do aumento não saiu para o cliente \(janela fechada ou erro de envio\)/.test(r) && M.cnt('b926_mot') === 0, r.slice(-400)); }
{ const M = mundo({ op: OPOK, etq: [OUTRA] }); const A0 = M.poeAum(ADIG); await W.aumConfere(M.env, Object.assign({}, A0), false); const r = M.reg();
  T('8c sem a 00 K o link sai e ninguém é chamado por isso', M.S.envios.some(e => /exemplo\.invalid\/assina\/abc/.test(e.texto)) && /LINK enviado · FACTA nº 777001/.test(r) && !/O link do aumento/.test(r) && M.cnt('b926_mot') === 0, [M.S.envios.length, r.slice(-300)]); }
// ───── 9. o código: chaves e ordem ─────
T('9 a guarda fica ANTES do registro "digita o aumento aceito" e depois das recusas de sempre', SRC.indexOf("cntMais(env, 'b926_k')") > SRC.indexOf("o cliente já tem proposta no New Corban (") && SRC.indexOf("cntMais(env, 'b926_k')") < SRC.indexOf("'B650: pedido do agente → digita o aumento aceito"));
T('9 chaves de desligar B926 e B926_MOT existem', /String\(env\.B926 \|\| '1'\) !== '0'/.test(SRC) && /String\(env\.B926_MOT \|\| '1'\) !== '0'/.test(SRC));
T('9 a cancel773 (com memória) continua igual para os envios', /async function cancel773\(env, fone, soK\) \{ const f = String\(fone \|\| ''\)\.replace\(\/\\D\/g, ''\); if \(!\/\^55\\d\{10,11\}\$\/\.test\(f\)\) return false; if \(!soK && \(await tem1305\(env, f\)\)\) return true;   \/\* B1305[^*]*\*\/ const k = 'k773_' \+ f; try \{ const c0 = await kvGet1438\(env, k\); if \(c0 === '1' \|\| c0 === '0'\) return c0 === '1'; \}/.test(SRC));
console.log('teste_b926: ' + ok + ' certos, ' + er + ' errados'); process.exit(er ? 1 : 0);
