// Teste do B908 — recusa do banco DEPOIS da assinatura com o pedido da nuvem ENCERRADO (Stefany 24/12 14:53:
// "Se a FACTA cancelou era só passar para outro banco e travou").
//  A) posFim908: na lista que a evolução já baixa, empréstimo novo CANCELADO depois de ASSINADO, com recusa nos retornos do
//     banco e pedido da nuvem em 'fim' com o MESMO número de proposta → f2Cancelada (refaz no próximo banco; senão nota + agente);
//  B) B592: com a proposta cancelada, acha a recusa atrás das linhas "CANCELADO…" e aceita "CANCELADO - POLITICA…";
//  C) f2Evolucao chama a conferência sem mudar a lista de candidatas.
// uso: TZ=UTC node --no-warnings nuvem/teste_b908.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Duas costuras só na CÓPIA de teste, em código que a B908 não muda: a ficha do FullConsig (f2Reficha) e a digitação (f2Digita).
// Sem cliente real: nomes, telefones, CPFs e números de proposta inventados; os textos do banco são o molde dele com dados trocados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const MIN = 60000, H = 3600000, DIA = 86400000;
const T0 = Date.UTC(2026, 11, 24, 15, 30, 0);   // quinta 24/12/2026, 12:30 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const ESPERA = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ESPERA(f, 0, ...a);   // as esperas da nuvem não atrasam o teste
let SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
for (const [c, s] of [['async function f2Reficha(env, P) { ', 'if (globalThis.__reficha908) return globalThis.__reficha908(env, P); '], ['async function f2Digita(env, P, tipo) { ', 'if (globalThis.__digita908) return globalThis.__digita908(env, P, tipo); ']]) { if (SRC.split(c).length !== 2) throw new Error('costura do teste mudou: ' + c); SRC = SRC.replace(c, c + s); }
fs.writeFileSync('/tmp/worker_b908_teste.mjs', SRC.replace('export default {', 'const WORKER908 = {') + '\nexport { WORKER908, posFim908, recusa908, b908On, POLCANC908, F2_POSREC_RE, f2PosAssNc, f2Evolucao, f2Cancelada, f2Pega };\n');
const W = await import('/tmp/worker_b908_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1200)); } };

// ───────── os retornos do banco (molde real da FACTA, dados inventados) ─────────
const ALT1 = "<strong>Alteração de Proposta:</strong>\n- <strong>DATA DE CANCELAMENTO</strong>, de <strong>'Sem Data'</strong> para <strong>'24/12/2026' </strong>.";
const ALT2 = "<strong>Alteração de Proposta:</strong>\n- <strong>DATA DE FORMALIZAÇÃO</strong>, de <strong>'Sem Data'</strong> para <strong>'24/12/2026' </strong>.";
const C29 = '29 - CANCELADO - POLITICA INTERNA', C29B = '29 - CANCELADO - POLITICA INTERNA - POLITICA INTERNA | INCLUSAO PELA WEB', C29C = '29 - CANCELADO - POLITICA INTERNA - POLITICA INTERNA';
const F171 = '171 - FORA DA POLITICA DE CREDITO', F171B = '171 - FORA DA POLITICA DE CREDITO - Fora da Política de Crédito', F171C = F171B + ' | INCLUSAO PELA WEB';
const F56 = '56 - VALIDANDO DOCUMENTOS - Assinatura digital de proposta Informações gerais: Tipo de Formalização: Não Presencial';
const F12 = '12 - AGUARDANDO ASSINATURA DIGITAL - Retenção do contrato 00000000001 - INSS RCC REFIN - Valor: 100.00';
const CCLI = '29 - CANCELADO - SOLICITACAO DO CLIENTE';
// do mais novo para o mais velho, como o New Corban devolve (as duas primeiras não são do banco)
const REAL = [[ALT1, 'Alteracao'], [ALT2, 'Alteracao'], [C29], [C29B], [C29C], [F171B], [F171], [F171C], [F56], ['<strong>Alteração de Proposta:</strong> - <strong>Valor Liberado</strong>', 'Alteracao'], ['Proposta incluída no sistema.', 'sistema'], [F12]];

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT); CREATE TABLE notaq (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, conv TEXT, fone TEXT, tx TEXT, ent INTEGER DEFAULT 0)");
const br = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');   // data como o New Corban escreve (hora de Brasília)
const FONE = '5518990000077', CONV = 'bbbbbbbbbbbbbbbbbbbb0908', SID = '0a0a0a0a-0b0b-0c0c-0d0d-0e0e0e0e0908', CPF = '00000000191', NUM = '777000111';
const TASS = T0 - (2 * H + 17 * MIN), TCAN = T0 - (2 * H + 15 * MIN);   // assinou 10:13 · o banco cancelou 10:15
// item da lista do New Corban (o molde do item real: etapa, datas, cliente, produto, número no banco; sem descrição do status)
const item = (o = {}) => ({ id: o.id || 501, stage: o.stage || 'canceled', customer: { id: 1, name: 'MARIA TESTE DA SILVA', cpf: o.cpf || CPF }, proposal: { bank: { name: o.banco || 'FACTA' }, product: { name: o.produto || 'Margem Livre' }, term: 72, installment_amount: 308.23, released_amount: 10244.59 },
  dates: { created_at: br(o.criada || T0 - 6 * DIA), formalization_date: o.ass === null ? null : br(o.ass || TASS), cancellation_date: o.can === null ? null : br(o.can || TCAN), payment_date: null }, bank_reference: { proposal_number: o.num || NUM, bank_status: o.stage && o.stage !== 'canceled' ? 'ANDAMENTO' : 'CANCELADA' } });
// pedido da nuvem como estava o do caso real: encerrado em 20/12, com a proposta da FACTA, invalidez, carência
const pedido = (o = {}) => Object.assign({ st: 'fim', fone: FONE, fEnvio: FONE, sid: SID, conv: CONV, nome: 'Maria', nm: 'Maria', cpf: CPF, banco: 'FACTA', parc: '308,23', lib: '11.625,18', marg: 308.24, esp: '32', idade: 74, inval: 1, prazo: 72, car: 1, tent: ['FACTA'], cliT: T0 - 6 * DIA, respT: T0 - 6 * DIA + 7 * MIN, tSt: T0 - 4 * DIA, tLink: T0 - 6 * DIA, libReal: '10.962,02', parcReal: '308,23', tabela: 'Tabela Teste 90 DIAS', proposta: NUM, propNc: 501, link: 'https://exemplo.test/assinar', nb: '1234567890', fimToque: 'cliente respondeu' }, o);

function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 }; AGORA = o.agora || T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map(), TTL = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', F2_REFAZ: '1', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste908/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v, op) { KVM.set(k, String(v)); TTL.set(k, (op && op.expirationTtl) || 0); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch(L) { S.filaEvo.push(...L.map(x => x.body && x.body.id)); }, async send() {} } }, o.env || {});
  const S = { ag: [], zap: [], dig: [], reficha: 0, lerObs: 0, lerLista: 0, filaEvo: [], obs: o.obs || { 501: REAL }, obsErro: !!o.obsErro, lista: o.lista || [item()], porCpf: o.porCpf, semFicha: o.semFicha || '' };
  globalThis.__reficha908 = async (e, P) => { S.reficha++; if (S.semFicha) return S.semFicha; P.ficha = { nome: 'MARIA TESTE DA SILVA', nascimento: '23/01/1952', beneficio: P.nb || '1234567890', cep: '01001000', numero: '10' }; P.conta = { banco: '001', agencia: '0001', conta: '000000', tipo: 'corrente', completa: 1, corrente: 1 }; P.fichaOk = 1; return ''; };
  globalThis.__digita908 = async (e, P, tipo) => { const r = db.prepare('SELECT st FROM f2 WHERE fone = ?').get(String(P.fone)); S.dig.push({ tipo, banco: P.banco, parc: P.parc, prazo: P.prazo, car: P.car, posRec: P.posRec, st: r && r.st, canc1: P.canc1, tent: P.tent, cliT: P.cliT, proposta: P.proposta, ficha: !!P.ficha }); return true; };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) {
      if (/\/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: CONV, isFechado: false, chatId: FONE, sessionId: SID, pushName: 'Maria' }] });
      if (/\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: [] });
      if (m === 'POST' && /comment/.test(u)) return R({ error: 'unauthorized' }, 401);   // como hoje: a nota pela API do Zap responde 401 e vai para a fila que o agente publica
      if (m === 'POST') { S.zap.push(String(b.message || b.text || b.url || '')); return R({ ok: true }); }
      return R({}, 404); }
    if (/newcorban/.test(u)) { let mm;
      if ((mm = u.match(/\/proposals\/(\d+)\/observations/))) { S.lerObs++; if (S.obsErro) return R({ message: 'erro' }, 500); const pp = +((u.match(/per_page=(\d+)/) || [])[1] || 25); return R({ data: (S.obs[+mm[1]] || []).slice(0, pp).map(([tx, src], i) => ({ text: tx, source: src || 'API', created_at: new DataReal(TCAN - i * 1000).toISOString() })) }); }
      if ((mm = u.match(/\/proposals\/(\d+)$/))) { const it = S.lista.find(x => x.id === +mm[1]); return it ? R({ data: Object.assign({}, it, { stage: undefined, bank_reference: Object.assign({}, it.bank_reference, { bank_status_description: 'CANCELADO - INCLUSAO PELA WEB', status_date: br(TCAN + 10 * MIN) }) }) }) : R({}, 404); }
      if (/\/proposals\?search=/.test(u)) return R({ data: S.porCpf || S.lista.filter(x => u.includes('search=' + String(+x.customer.cpf))), meta: {} });
      if (/\/proposals\?per_page=200/.test(u)) { S.lerLista++; return R({ data: S.lista, meta: {} }); }
      return R({ data: [], meta: {} }); }
    return R({}); };
  const poePedido = P => db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(String(P.fone), String(P.st), +P.tSt || AGORA, JSON.stringify(P));
  if (o.pedido !== null) for (const P of [].concat(o.pedido || pedido())) poePedido(P);
  if (o.zj !== null) db.prepare('INSERT OR REPLACE INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(o.zjFone || FONE, CONV, o.zj || (AGORA - 11 * MIN), '', AGORA, '{}');
  const f2 = (f = FONE) => { const r = db.prepare('SELECT st, v FROM f2 WHERE fone = ?').get(f); return r ? Object.assign(JSON.parse(r.v), { st: r.st }) : null; };
  const cnt = k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = c => { try { return JSON.parse(KVM.get('log:' + (c || 'f2')) || '[]'); } catch (e) { return []; } };
  const notas = () => db.prepare('SELECT tx FROM notaq ORDER BY id').all().map(x => String(x.tx));
  const marca = k => KVM.has(k) ? KVM.get(k) : ((db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v ?? null);
  const ttl = k => TTL.get(k) || 0;
  return { env, S, KVM, f2, cnt, reg, notas, marca, ttl, poePedido };
}
const quieto = (w, n) => n === 0 && !w.S.dig.length && !w.S.ag.length && !w.S.zap.length && !w.notas().length && w.cnt('b908_fim') === 0;

// ───────── 1. recusa908: a recusa atrás das linhas "CANCELADO…" ─────────
{ const soBanco = REAL.filter(x => !x[1]).map(x => x[0]);
  T('1.01 molde real (3 × "29 - CANCELADO - POLITICA INTERNA" por cima do "171") → recusa', W.recusa908(soBanco) === C29, W.recusa908(soBanco));
  T('1.02 "CANCELADO - INCLUSAO PELA WEB" por cima do "171" → acha o 171', W.recusa908(['29 - CANCELADO - INCLUSAO PELA WEB', F171, F56]) === F171);
  T('1.03 cancelada a pedido do cliente, sem recusa → não é recusa', W.recusa908([CCLI, F56, F12]) === '');
  T('1.04 recusa antiga com retorno bom por cima (reanálise) → não é recusa', W.recusa908([F56, F171]) === '');
  T('1.05 só o "171" → recusa (como antes)', W.recusa908([F171B]) === F171B);
  T('1.06 REPROVADA · RECUSADA · NÃO APROVADO → recusa', ['REP - REPROVADA PELO BANCO', 'Proposta Recusada', 'CRÉDITO NÃO APROVADO'].every(t => W.recusa908([t]) === t));
  T('1.07 com acento e no feminino: "CANCELADA - POLÍTICA DE CRÉDITO" → recusa', W.recusa908(['CANCELADA - POLÍTICA DE CRÉDITO']) === 'CANCELADA - POLÍTICA DE CRÉDITO');
  T('1.08 lista vazia, nula ou que não é lista → não é recusa', W.recusa908([]) === '' && W.recusa908(null) === '' && W.recusa908('171 - FORA DA POLITICA') === '');
  T('1.09 a recusa só depois de 8 linhas de cancelamento → não procura mais longe', W.recusa908(Array(8).fill(CCLI).concat([F171])) === '' && W.recusa908(Array(7).fill(CCLI).concat([F171])) === F171);
  T('1.10 "AGUARDANDO ASSINATURA" por cima → não é recusa', W.recusa908([F12, F171]) === '');
  T('1.11 a chave: ligada por padrão, B908 = 0 desliga', W.b908On({}) && W.b908On(undefined) && W.b908On({ B908: '1' }) && !W.b908On({ B908: '0' })); }

// ───────── 2. o caso real: pedido encerrado, assinou o mesmo link, a FACTA recusou e cancelou ─────────
{ const w = mundo(); const n = await W.posFim908(w.env, w.S.lista, AGORA); const d = w.S.dig[0] || {}; const P = w.f2();
  T('2.01 tratou 1 proposta', n === 1 && w.cnt('b908_fim') === 1, { n, c: w.cnt('b908_fim') });
  T('2.02 a nuvem mandou REFAZER: 1 digitação, do tipo "refeito"', w.S.dig.length === 1 && d.tipo === 'refeito', w.S.dig);
  T('2.03 no PRÓXIMO banco da régua da invalidez com 74 anos: C6', d.banco === 'C6', d);
  T('2.04 mesma parcela, mesmo prazo, mesma carência', d.parc === '308,23' && +d.prazo === 72 && +d.car === 1, d);
  T('2.05 texto do link = "o banco anterior não liberou…" (posRec)', +d.posRec === 1, d);
  T('2.06 a janela de 24 h veio da última mensagem que o Zap avisou (não do cliT velho do pedido)', d.cliT === AGORA - 11 * MIN, d.cliT);
  T('2.07 o pedido saiu de "fim" para "digitando" antes de digitar', d.st === 'digitando' && P && P.st === 'digitando', { d: d.st, p: P && P.st });
  T('2.08 guardou a proposta cancelada e os bancos já tentados', d.canc1 && d.canc1.proposta === NUM && d.canc1.banco === 'FACTA' && /POLITICA/.test(d.canc1.motivo) && [].concat(d.tent).includes('FACTA'), d);
  T('2.09 a proposta velha saiu do pedido (a nova entra na digitação)', d.proposta === undefined && d.ficha === true, d);
  T('2.10 pegou a ficha nova do FullConsig 1 vez', w.S.reficha === 1, w.S.reficha);
  T('2.11 nota na conversa: cancelada e REFAZENDO no C6', w.notas().length === 1 && /CANCELADA — proposta FACTA/.test(w.notas()[0]) && /REFAZENDO no C6/.test(w.notas()[0]) && /POLITICA/.test(w.notas()[0]), w.notas());
  T('2.12 registro com a regra', w.reg().some(l => /RECUSA DEPOIS DA ASSINATURA com o pedido ENCERRADO/.test(l) && /\(B908\)/.test(l)) && w.reg().some(l => /refazendo no C6/.test(l)), w.reg());
  T('2.13 marca de 1 vez por proposta (a mesma da B592), por 30 dias', !!w.marca('posrecnc_' + NUM) && w.ttl('posrecnc_' + NUM) === 30 * 86400 && !w.marca('pf908_' + NUM), [w.marca('posrecnc_' + NUM), w.ttl('posrecnc_' + NUM)]);
  T('2.14 quando a nuvem refaz sozinha, o agente não é chamado', w.S.ag.length === 0, w.S.ag);
  T('2.15 leu as observações do banco 1 vez e nenhuma lista nova', w.S.lerObs === 1 && w.S.lerLista === 0, { o: w.S.lerObs, l: w.S.lerLista });
  T('2.16 nada foi dito ao cliente por esta rotina (o link novo é da digitação)', w.S.zap.length === 0, w.S.zap);
  AGORA += 10 * MIN; const n2 = await W.posFim908(w.env, w.S.lista, AGORA);
  T('2.17 10 min depois, a mesma lista: não repete', n2 === 0 && w.S.dig.length === 1 && w.notas().length === 1 && w.S.lerObs === 1, { n2, dig: w.S.dig.length, obs: w.S.lerObs }); }

// ───────── 3. quando a nuvem não pode refazer sozinha: nota + agente (rotina de sempre) ─────────
{ const w = mundo({ zj: null }); const n = await W.posFim908(w.env, w.S.lista, AGORA); const P = w.f2();
  T('3.01 cliente sem mensagem nas últimas 24 h → não digita', n === 1 && w.S.dig.length === 0 && w.S.reficha === 0, { n, dig: w.S.dig });
  T('3.02 nota: refazer no C6 e o porquê de não ter refeito sozinha', w.notas().length === 1 && /REFAZER em C6/.test(w.notas()[0]) && /janela de 24 h do cliente está fechada/.test(w.notas()[0]), w.notas());
  T('3.03 agente chamado com o motivo', w.S.ag.length === 1 && /CANCELADA — proposta FACTA/.test(w.S.ag[0]) && /REFAZER em C6/.test(w.S.ag[0]), w.S.ag);
  T('3.04 o pedido fica encerrado, marcado como proposta cancelada', P && P.st === 'fim' && P.fimToque === 'proposta canceled no New Corban', P && [P.st, P.fimToque]);
  AGORA += 10 * MIN; const n2 = await W.posFim908(w.env, w.S.lista, AGORA);
  T('3.05 não chama o agente de novo na lista seguinte', n2 === 0 && w.S.ag.length === 1 && w.notas().length === 1, { n2, ag: w.S.ag.length }); }
{ const w = mundo({ zj: T0 - 25 * H }); const n = await W.posFim908(w.env, w.S.lista, AGORA);
  T('3.06 última mensagem do cliente há 25 h → janela fechada: nota + agente, sem digitar', n === 1 && !w.S.dig.length && w.S.ag.length === 1 && /janela de 24 h/.test(w.notas()[0] || ''), { n, notas: w.notas() }); }
{ const w = mundo({ semFicha: 'o FullConsig não devolveu a ficha de novo' }); const n = await W.posFim908(w.env, w.S.lista, AGORA);
  T('3.07 FullConsig sem a ficha → nota com o motivo + agente, sem digitar', n === 1 && !w.S.dig.length && w.S.reficha === 1 && w.S.ag.length === 1 && /FullConsig não devolveu a ficha/.test(w.notas()[0] || ''), { n, notas: w.notas(), ag: w.S.ag.length }); }
{ const velha = item({ id: 502, num: '777000222', stage: 'in_progress', criada: T0 - 9 * DIA, ass: T0 - 8 * DIA, can: null }); const w = mundo({ lista: [item(), velha] }); const n = await W.posFim908(w.env, w.S.lista, AGORA);
  T('3.08 cliente com OUTRA proposta viva mais antiga → não refaz; nota manda conferir + agente', n === 1 && !w.S.dig.length && /TEM outra proposta/.test(w.notas()[0] || '') && w.S.ag.length === 1, { n, notas: w.notas() }); }
{ const w = mundo({ pedido: pedido({ fEnvio: '551833330077' }), zjFone: '551833330077' }); const n = await W.posFim908(w.env, w.S.lista, AGORA);
  T('3.09 a última mensagem pode estar no telefone de envio do pedido', n === 1 && w.S.dig.length === 1 && w.S.dig[0].cliT === AGORA - 11 * MIN, w.S.dig); }
{ const w = mundo({ zjFone: FONE.slice(0, 4) + FONE.slice(5) }); const n = await W.posFim908(w.env, w.S.lista, AGORA);
  T('3.10 …e na outra forma do telefone (sem o 9)', n === 1 && w.S.dig.length === 1, w.S.dig); }
{ const w = mundo({ zj: T0 + 5 * MIN }); const n = await W.posFim908(w.env, w.S.lista, AGORA);
  T('3.11 hora de mensagem no futuro (relógio errado) não vale como janela', n === 1 && !w.S.dig.length, w.S.dig); }
{ const w = mundo({ pedido: pedido({ cliT: T0 - 5 * MIN }), zj: T0 - 30 * H }); const n = await W.posFim908(w.env, w.S.lista, AGORA);
  T('3.12 o pedido já sabe de mensagem mais nova que a do registro do Zap → vale a mais nova (janela aberta)', n === 1 && w.S.dig.length === 1 && w.S.dig[0].cliT === T0 - 5 * MIN, w.S.dig); }

// ───────── 4. o que NÃO é para tratar (fica tudo como era) ─────────
const nada = async (nome, o, quer) => { const w = mundo(o); const antes = JSON.stringify(w.f2()); const n = await W.posFim908(w.env, w.S.lista, AGORA); T(nome, quieto(w, n) && JSON.stringify(w.f2()) === antes && (quer ? quer(w) : true), { n, dig: w.S.dig, ag: w.S.ag, notas: w.notas(), lerObs: w.S.lerObs }); return w; };
await nada('4.01 proposta em andamento (não cancelada)', { lista: [item({ stage: 'in_progress', can: null })] }, w => w.S.lerObs === 0);
await nada('4.01b em andamento, mesmo com data de cancelamento antiga na ficha (proposta reativada)', { lista: [item({ stage: 'in_progress' })] }, w => w.S.lerObs === 0);
await nada('4.02 cancelada SEM assinatura (link que venceu)', { lista: [item({ ass: null })] }, w => w.S.lerObs === 0);
await nada('4.03 cancelada sem data de cancelamento', { lista: [item({ can: null })] }, w => w.S.lerObs === 0);
await nada('4.04 data de cancelamento ANTES da assinatura', { lista: [item({ can: TASS - 5 * MIN })] }, w => w.S.lerObs === 0);
await nada('4.05 assinada há mais de 3 dias', { lista: [item({ ass: T0 - 3 * DIA - H, can: T0 - 2 * H })] }, w => w.S.lerObs === 0);
await nada('4.06 cancelada há mais de 36 h', { lista: [item({ ass: T0 - 38 * H, can: T0 - 37 * H })] }, w => w.S.lerObs === 0);
await nada('4.07 portabilidade', { lista: [item({ produto: 'Portabilidade' })] }, w => w.S.lerObs === 0);
await nada('4.08 port com refin', { lista: [item({ produto: 'Port com Refin' })] }, w => w.S.lerObs === 0);
await nada('4.09 refinanciamento', { lista: [item({ produto: 'Refinanciamento' })] }, w => w.S.lerObs === 0);
await nada('4.10 aumento', { lista: [item({ produto: 'Margem Livre - Aumento Salarial' })] }, w => w.S.lerObs === 0);
await nada('4.11 cliente sem pedido na nuvem', { pedido: null }, w => w.S.lerObs === 0 && !w.marca('pf908_' + NUM));
await nada('4.12 pedido da nuvem em "gente" (é da B592, não daqui)', { pedido: pedido({ st: 'gente' }) }, w => w.S.lerObs === 0);
await nada('4.13 pedido da nuvem em "ass" (é do B565)', { pedido: pedido({ st: 'ass' }) }, w => w.S.lerObs === 0);
await nada('4.14 pedido encerrado de OUTRA proposta, mesmo com o número citado em outro campo', { pedido: pedido({ proposta: '777000999', trocou: 'FACTA cancelou a proposta nº ' + NUM, canc1: { proposta: NUM, banco: 'FACTA' } }) }, w => w.S.lerObs === 0);
await nada('4.15 a rotina de cancelada já tratou esta proposta', { pedido: pedido({ fimToque: 'proposta canceled no New Corban' }) }, w => w.S.lerObs === 0 && /já tratou/.test(String(w.marca('pf908_' + NUM))) && w.ttl('pf908_' + NUM) === 3 * 86400);
await nada('4.16 CPF da proposta diferente do CPF do pedido', { lista: [item({ cpf: '00000000272' })] }, w => w.S.lerObs === 0);
await nada('4.17 cliente já tem proposta MAIS NOVA viva (alguém refez)', { lista: [item(), item({ id: 503, num: '980000333', banco: 'Banco C6', stage: 'awaiting_formalization', criada: T0 - H, ass: null, can: null })] }, w => w.S.lerObs === 0 && /mais nova/.test(String(w.marca('pf908_' + NUM))));
await nada('4.18 cancelada a pedido do cliente (sem recusa nos retornos)', { obs: { 501: [[ALT1, 'Alteracao'], [CCLI], [F56], [F12]] } }, w => w.S.lerObs === 1 && /sem recusa/.test(String(w.marca('pf908_' + NUM))) && w.ttl('pf908_' + NUM) === 2 * 3600 && !w.marca('posrecnc_' + NUM));
await nada('4.19 recusa antiga com retorno bom por cima', { obs: { 501: [[F56], [F171]] } }, w => w.S.lerObs === 1);
await nada('4.20 retornos só de sistema (nenhum do banco)', { obs: { 501: [[ALT1, 'Alteracao'], [ALT2, 'Alteracao']] } }, w => w.S.lerObs === 1);
await nada('4.21 B908 = 0 → não olha nada', { env: { B908: '0' } }, w => w.S.lerObs === 0);
{ const w = mundo(); await w.env.KV.put('posrecnc_' + NUM, String(AGORA)); const n = await W.posFim908(w.env, w.S.lista, AGORA); T('4.23 marca posrecnc_ já existe → não trata de novo', quieto(w, n) && w.S.lerObs === 0, { n, obs: w.S.lerObs }); }
{ const w = mundo({ obsErro: true }); const n = await W.posFim908(w.env, w.S.lista, AGORA); T('4.24 a leitura das observações falhou → nada agora, sem marca', quieto(w, n) && !w.marca('pf908_' + NUM) && !w.marca('posrecnc_' + NUM), { n });
  w.S.obsErro = false; AGORA += 10 * MIN; const n2 = await W.posFim908(w.env, w.S.lista, AGORA); T('4.25 …e na lista seguinte, com a leitura de volta, trata', n2 === 1 && w.S.dig.length === 1, { n2, dig: w.S.dig }); }
{ const w = mundo({ obs: { 501: [[CCLI], [F56]] } }); await W.posFim908(w.env, w.S.lista, AGORA); AGORA += 10 * MIN; await W.posFim908(w.env, w.S.lista, AGORA); T('4.26 sem recusa nos retornos: não lê as observações de novo a cada lista', w.S.lerObs === 1, w.S.lerObs); }
await nada('4.29 data de cancelamento no futuro (mais de 1 h à frente)', { lista: [item({ can: T0 + 2 * H })] }, w => w.S.lerObs === 0);
{ const w = mundo({ pedido: null }); db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run('5511970000999', 'fim', AGORA, JSON.stringify(pedido())); const n = await W.posFim908(w.env, w.S.lista, AGORA); T('4.30 pedido gravado num telefone diferente do que está dentro dele → não mexe', quieto(w, n) && w.S.lerObs === 0, { n }); }
{ const w = mundo({ lista: [] }); T('4.27 lista vazia, nula ou que não é lista → 0', (await W.posFim908(w.env, [], AGORA)) === 0 && (await W.posFim908(w.env, null, AGORA)) === 0 && (await W.posFim908(w.env, { data: [] }, AGORA)) === 0); }
{ const w = mundo({ lista: [null, {}, { stage: 'canceled' }, { stage: 'canceled', proposal: { product: { name: 'Margem Livre' } }, dates: {} }, item()] }); const n = await W.posFim908(w.env, w.S.lista, AGORA); T('4.28 itens tortos na lista não derrubam a rotina e o bom é tratado', n === 1 && w.S.dig.length === 1 && !w.reg('erro').some(l => /B908/.test(l)), { n, erro: w.reg('erro') }); }

// ───────── 5. limites e outros bancos ─────────
{ const fz = i => '55119' + String(70000000 + i); const L = [1, 2, 3].map(i => item({ id: 600 + i, num: '88800' + i + '000', cpf: '0000000' + String(1000 + i * 91).slice(-4) }));
  const w = mundo({ lista: L, obs: { 601: REAL, 602: REAL, 603: REAL }, pedido: [1, 2, 3].map(i => pedido({ fone: fz(i), fEnvio: fz(i), cpf: L[i - 1].customer.cpf, proposta: L[i - 1].bank_reference.proposal_number, propNc: 600 + i })), zj: null });
  for (const i of [1, 2, 3]) db.prepare('INSERT OR REPLACE INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(fz(i), CONV, AGORA - 5 * MIN, '', AGORA, '{}');
  const n = await W.posFim908(w.env, w.S.lista, AGORA); T('5.01 três casos na mesma lista → 2 por vez', n === 2 && w.S.dig.length === 2, { n, dig: w.S.dig.length });
  AGORA += 10 * MIN; const n2 = await W.posFim908(w.env, w.S.lista, AGORA); T('5.02 …e o terceiro na lista seguinte', n2 === 1 && w.S.dig.length === 3, { n2, dig: w.S.dig.length }); }
{ const w = mundo({ lista: [item({ num: 'QUA0001234', banco: 'Banco C6' })], pedido: pedido({ proposta: 'QUA0001234', banco: 'C6', tent: ['C6'], esp: '41', idade: 66, inval: 0, car: 0 }), obs: { 501: [['Proposta Reprovada - política de crédito'], ['Proposta Assinada']] } });
  const n = await W.posFim908(w.env, w.S.lista, AGORA); T('5.03 número de proposta com letras e outro banco: trata e segue a régua (C6 → FACTA)', n === 1 && w.S.dig.length === 1 && w.S.dig[0].banco === 'FACTA', w.S.dig); }
{ const fz = i => '55119' + String(71000000 + i); const ids = [1, 2, 3, 4, 5, 6]; const L = ids.map(i => item({ id: 800 + i, num: '99900' + i + '000', cpf: '0000000' + String(2000 + i * 91).slice(-4) })); const obs = {}; ids.forEach(i => { obs[800 + i] = [[CCLI], [F56]]; });
  const w = mundo({ lista: L, obs, pedido: ids.map(i => pedido({ fone: fz(i), fEnvio: fz(i), cpf: L[i - 1].customer.cpf, proposta: L[i - 1].bank_reference.proposal_number, propNc: 800 + i })) });
  const n = await W.posFim908(w.env, w.S.lista, AGORA); T('5.05 seis canceladas sem recusa na mesma lista → no máximo 4 leituras de observações por vez', n === 0 && w.S.lerObs === 4 && !w.S.dig.length && !w.S.ag.length, { n, obs: w.S.lerObs });
  AGORA += 10 * MIN; await W.posFim908(w.env, w.S.lista, AGORA); T('5.06 …e as outras 2 na lista seguinte, sem reler as 4 já vistas', w.S.lerObs === 6, w.S.lerObs); }
{ const w = mundo({ lista: [item({ ass: T0 - 3 * DIA + H, can: T0 - 35 * H })] }); const n = await W.posFim908(w.env, w.S.lista, AGORA); T('5.04 dentro dos limites (assinada há quase 3 dias, cancelada há 35 h) → trata', n === 1, { n }); }
{ const w = mundo({ lista: [item(), item({ id: 504, num: '777000444', stage: 'canceled', criada: T0 - H, ass: null, can: T0 - 30 * MIN })] }); const n = await W.posFim908(w.env, w.S.lista, AGORA); T('5.07 proposta mais nova do cliente que TAMBÉM está cancelada não segura', n === 1 && w.S.dig.length === 1, { n, dig: w.S.dig.length }); }
{ const w = mundo({ lista: [item(), item({ id: 505, num: '777000555', produto: 'Margem Livre - Aumento Salarial', stage: 'in_progress', criada: T0 - H, ass: T0 - 40 * MIN, can: null })], porCpf: [item()] }); const n = await W.posFim908(w.env, w.S.lista, AGORA); T('5.08 proposta mais nova de AUMENTO não segura', n === 1 && w.S.dig.length === 1, { n, dig: w.S.dig.length }); }

// ───────── 6. B592: a recusa atrás do "CANCELADO…" nos pedidos que ela já olhava ─────────
const b592 = async (o = {}) => { const w = mundo(Object.assign({ pedido: pedido({ st: 'gente', tSt: T0 - 2 * H, cliT: T0 - 20 * MIN, proposta: '', propNc: '' }), lista: [item(o.item || {})] }, o)); const n = await W.f2PosAssNc(w.env); return { w, n }; };
{ const { w } = await b592(); T('6.01 cancelada com "29 - CANCELADO - POLITICA INTERNA" por cima do "171" → agora a B592 trata', w.S.dig.length === 1 && w.S.dig[0].banco === 'C6' && w.reg().some(l => /B592/.test(l)) && !!w.marca('posrecnc_' + NUM), { dig: w.S.dig, reg: w.reg() }); }
{ const { w } = await b592({ env: { B908: '0' } }); T('6.02 B908 = 0 → como antes: o "CANCELADO" por cima esconde a recusa', w.S.dig.length === 0 && !w.S.ag.length && !w.marca('posrecnc_' + NUM), { dig: w.S.dig, ag: w.S.ag }); }
{ const { w } = await b592({ item: { stage: 'in_progress', can: null }, obs: { 501: [[F171B], [F56]] } }); T('6.03 em andamento com o "171" no retorno mais novo → trata, como antes', w.S.dig.length === 1, w.S.dig); }
{ const { w } = await b592({ item: { stage: 'in_progress', can: null }, obs: { 501: [[F171B], [F56]] }, env: { B908: '0' } }); T('6.04 …igual com a chave desligada', w.S.dig.length === 1, w.S.dig); }
{ const { w } = await b592({ item: { stage: 'in_progress', can: null }, obs: { 501: [[C29], [F171]] } }); T('6.05 em andamento (não cancelada) com "CANCELADO" por cima → segue como antes (não trata)', w.S.dig.length === 0 && !w.S.ag.length, w.S.dig); }
{ const { w } = await b592({ obs: { 501: [[CCLI], [F56]] } }); T('6.06 cancelada a pedido do cliente → não trata', w.S.dig.length === 0 && !w.S.ag.length && !w.marca('posrecnc_' + NUM), w.S.dig); }
{ const { w } = await b592({ obs: { 501: [[F56], [F171]] } }); T('6.07 cancelada com retorno bom por cima de recusa antiga → não trata', w.S.dig.length === 0 && !w.S.ag.length, w.S.dig); }
{ const { w } = await b592({ item: { produto: 'Margem Livre - Aumento Salarial' } }); T('6.08 aumento → não trata, como antes', w.S.dig.length === 0 && !w.S.ag.length, w.S.dig); }
{ const { w } = await b592({ obs: { 501: [['29 - CANCELADO - INCLUSAO PELA WEB'], [F171], [F56]] } }); T('6.09 cancelada com "CANCELADO - INCLUSAO PELA WEB" por cima do "171" → acha a recusa atrás e trata', w.S.dig.length === 1 && w.reg().some(l => /B592/.test(l) && /171 - FORA DA POLITICA/.test(l)), { dig: w.S.dig, reg: w.reg() }); }
{ const { w } = await b592({ obs: { 501: [['29 - CANCELADO - INCLUSAO PELA WEB'], [F171], [F56]] }, env: { B908: '0' } }); T('6.10 …e com a chave desligada, como antes: não trata', w.S.dig.length === 0 && !w.S.ag.length, w.S.dig); }

// ───────── 7. a evolução chama a conferência e não muda a lista de candidatas ─────────
const evo = async (o = {}) => { const viva = item({ id: 700, num: '980000700', cpf: '00000000353', banco: 'Banco C6', stage: 'in_progress', ass: T0 - DIA, can: null }); const w = mundo(Object.assign({ lista: [item(), viva] }, o)); const n = await W.f2Evolucao(w.env); const cand = JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'evo_cand'").get() || { v: '[]' }).v); return { w, n, cand }; };
{ const { w, cand } = await evo(); T('7.01 f2Evolucao baixa a lista 1 vez e a conferência trata o caso', w.S.lerLista === 1 && w.S.dig.length === 1 && w.S.dig[0].banco === 'C6', { ler: w.S.lerLista, dig: w.S.dig });
  T('7.02 a lista de candidatas da evolução é a mesma: só a proposta em andamento', JSON.stringify(cand) === '[700]' && JSON.stringify(w.S.filaEvo) === '[700]', { cand, fila: w.S.filaEvo });
  const { w: w0, cand: c0 } = await evo({ env: { B908: '0' } }); T('7.03 B908 = 0 → a evolução roda igual e a conferência não age', JSON.stringify(c0) === '[700]' && JSON.stringify(w0.S.filaEvo) === '[700]' && w0.S.dig.length === 0 && w0.S.lerObs === 0, { c0, dig: w0.S.dig }); }
{ const noite = { agora: Date.UTC(2026, 11, 25, 1, 30, 0), zj: Date.UTC(2026, 11, 25, 1, 0, 0) };
  const { w, n } = await evo(Object.assign({ env: { B1195: '0' } }, noite)); T('7.04 22:30 com a B1195 desligada: a evolução não roda e nada é tratado à noite', n === 0 && w.S.lerLista === 0 && w.S.dig.length === 0 && !w.S.ag.length, { n, ler: w.S.lerLista });
  const { w: w1, n: n1 } = await evo(noite); T('7.04b 22:30 com a B1195: a evolução roda (só para a anuência) e a recusa continua esperando as 8h', n1 === 1 && w1.S.lerLista === 1 && w1.S.dig.length === 0 && !w1.S.ag.length && w1.S.lerObs === 0, { n1, ler: w1.S.lerLista, obs: w1.S.lerObs }); }
{ const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
  T('7.05 no código: a chamada vem depois de gravar a lista e tem a sua própria proteção', /await kp\('evo_cand_t', ag, 86400000\); (?:if \(!nt95\) \{ )?try \{ await posFim908\(env, L, ag\); \} catch \(e908\) \{\}/.test(src));
  T('7.06 no código: chave B908 e contador b908_fim', /env\.B908\) \|\| '1'\) !== '0'/.test(src) && /cntMais\(env, 'b908_fim'\)/.test(src)); }

console.log('teste_b908: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
