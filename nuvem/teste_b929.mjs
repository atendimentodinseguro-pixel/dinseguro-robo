// Teste do B929 — o INSS já respondeu "sem bloqueio": a nuvem não cobra mais o desbloqueio.
//  "Benefício bloqueado para empréstimo: Não" / "Tipo de bloqueio: 0 - Sem bloqueio" tinham as mesmas palavras do bloqueio e viravam
//  fase "desbloqueio": agente chamado à toa, radar cobrando todo dia e, depois, o pedido seguinte (EM AVERBAÇÃO da renovação) sem agente.
// uso: TZ=UTC node --no-warnings nuvem/teste_b929.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPFs e números de proposta inventados; os textos do banco são o molde dele com dados trocados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 18, 0, 0);   // quarta 23/12/2026, 15:00 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const esperaReal = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => esperaReal(f, Math.min(+ms || 0, 3), ...a);   // as pausas da nuvem não precisam ser de verdade no teste
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b929_teste.mjs', SRC.replace('export default {', 'const WORKER929 = {') + '\nexport { WORKER929, evoUm, anuWaVarre, evoFase, livre929, livreTop929, b929On, b814Fase };\n');
const W = await import('/tmp/worker_b929_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1100)); } };
const MIN = 60000, H = 3600000, DIA = 86400000;

// ───────── os textos do banco (molde real, dados inventados) ─────────
const FICHA = bl => 'Número do benefício: 0000000000\nCPF do beneficiário: 000.000.008-77\nData de Nascimento: 01/01/1960\nNome do beneficiário: CLIENTE TESTE\nSituação do Benefício: 0 - ATIVO\nEspécie do Benefício: 41 - Aposentadoria por idade\nBenefício concedido por liminar: Não\nTipo de crédito: 2 - Conta corrente\nPossui representante legal: Não\nPossui entidade de representação (não permite averbação): Não\nBenefício bloqueado para empréstimo: ' + bl + '\nData da última Perícia Médica:\nValor da margem disponível: 0,01';   // 1º retorno: a ficha do INSS
const QTD = (tipo, bl, ini) => (ini || '') + 'Quantidade de empréstimos ativos: 10\nQuantidade de empréstimos suspensos: 0\nData do bloqueio do benefício:\nTipo de bloqueio: ' + tipo + '\nBenefício bloqueado para empréstimo: ' + bl + '\nValor disponível para averbação emprestimo: 0,00';   // 2º retorno, 1 min depois
const NAO1 = FICHA('Não'), NAO2 = QTD('0 - Sem bloqueio', 'Não'), SIM1 = FICHA('Sim'), SIM2 = QTD('1 - Bloqueado pelo segurado', 'Sim', 'Proposta Aprovada com Benefício Bloqueado ou Inelegível para Empréstimo.\n'), INEL = QTD('0 - Sem bloqueio', 'Não', 'Proposta Aprovada com Benefício Bloqueado ou Inelegível para Empréstimo.\n');
const TBM = QTD('2 - Bloqueado por TBM', 'Sim', 'Proposta Aprovada com Benefício Bloqueado ou Inelegível para Empréstimo.\n'), CONC = QTD('3 - Bloqueado na concessão', 'Sim', 'Proposta Aprovada com Benefício Bloqueado ou Inelegível para Empréstimo.\n');
const SALDO = 'AGUARDA SLDO PORT', CORBAN = 'ANALISE CORBAN', AVERBACAO = 'EM AVERBACAO', AVERBE = 'PEN · AVERBE JA · CONCLUÍDO', NREAL = 'Averbação não realizada. Será realizada uma nova tentativa. Código(s) de erro(s) retornado(s) IF - Benefício bloqueado para empréstimo pelo beneficiário', ANU = 'AG SALDO + ANUENCIA';
const BNF = 'AND · AGUARDA DESBLOQ BNF · CONCLUÍDO', MARG = 'AND · CONSULTA MARGEM · CONCLUÍDO', ENTR = 'AND · AGUARDA DESBLOQ ENTR · CONCLUÍDO';

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const iso = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
const NUM = id => '9800' + String(10000 + id);
const FONE = id => '55119' + String(70000000 + id);
const CONV = 'aaaaaaaaaaaaaaaaaaaa0929';
const msg = (autor, t, tx) => ({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
// o.obs = observações do banco [{ t, tx }] · o.status/o.tStatus = status da ficha · o.conv = false → sem conversa aberta no Zap · o.ms = mensagens da conversa
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 }; AGORA = o.agora || T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste929/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} } }, o.env || {});
  const S = { leuObs: 0, ag: [], zap: [], notas: [], etq: [], valor: o.valor || 1500, ids: o.ids || [77], obs: o.obs || [], status: o.status || '', tStatus: o.tStatus || (T0 - 6 * DIA), banco: o.banco || 'Banco C6', produto: o.produto || 'Novo', ddb: o.ddb || '2020-05-10', conv: o.conv === false ? null : { _id: CONV, isFechado: false, chatId: FONE(77), sessionId: 's929', pushName: 'Cliente Teste' }, ms: o.ms || [] };
  const detalhe = id => ({ id, stage: 'in_progress', customer: { name: 'Cliente Teste ' + id, cpf: '000000008' + String(id).padStart(2, '0'), phones: [{ area_code: '11', number: '9' + String(70000000 + id) }] }, benefit: { benefit_dispatch_date: S.ddb }, proposal: { bank: { name: S.banco }, product: { name: S.produto }, released_amount: S.valor }, dates: { created_at: iso(T0 - 3 * DIA), updated_at: iso(T0 - H) }, bank_reference: { proposal_number: NUM(id), bank_status: 'ANDAMENTO', bank_status_description: S.status, status_date: S.status ? iso(S.tStatus) : '' } });
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) {
      if (/\/conversations\/chatId\//.test(u)) return S.conv ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: S.ms });
      if (m === 'POST') { if (/vincular_etiquetas/.test(u)) S.etq.push(b); else if (/comment/.test(u)) S.notas.push(String(b.text || b.message || '')); else S.zap.push(String(b.message || b.text || b.url || '')); return R({ ok: true }); }
      return R({}, 404); }
    if (/newcorban/.test(u)) {
      if (/\/proposals\/(\d+)\/observations/.test(u)) { S.leuObs++; const pp = +((u.match(/per_page=(\d+)/) || [])[1] || 25); return R({ data: S.obs.filter(x => x.t <= AGORA).slice().sort((a, b) => b.t - a.t).slice(0, pp).map(x => ({ text: x.tx, source: x.src || 'API', created_at: new DataReal(x.t).toISOString() })) }); }
      let mm; if ((mm = u.match(/\/proposals\/(\d+)$/))) return S.ids.includes(+mm[1]) ? R({ data: detalhe(+mm[1]) }) : R({}, 404);
      if (/\/proposals\?per_page=200/.test(u)) return R({ data: S.ids.map(id => { const d = detalhe(id); return { id, stage: d.stage, customer: d.customer, proposal: d.proposal, dates: d.dates, bank_reference: { proposal_number: d.bank_reference.proposal_number } }; }), meta: {} });
      return R({ data: [], meta: {} }); }
    return R({}); };
  const linha = k => db.prepare('SELECT v, exp FROM kv WHERE k = ?').get(k) || null;
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 30 * DIA));
  const cnt = k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const evos = () => reg().filter(l => /EVOLUÇÃO .*→ agente chamado/.test(l));
  const fase = id => { const r = linha('evo_' + (id || 77)); return r ? String(r.v).split('|')[0] : ''; };
  const chave = id => { const r = linha('evo_' + (id || 77)); return r ? String(r.v) : ''; };
  const fila = () => { try { return JSON.parse((linha('wa_ord') || { v: '[]' }).v || '[]'); } catch (e) { return []; } };
  const marca = id => { const k = 'anuwa_' + (id || 77) + '_' + new DataReal(AGORA - 3 * H).toISOString().slice(0, 10); return linha(k) || linha(k + '_d') || linha(k + '_a'); };   // B905 (pronta, ainda não publicada): a marca do dia passa a ser por fase (_d desbloqueio, _a anuência)
  const regua = () => db.prepare("SELECT k, v FROM kv WHERE k LIKE 'rff:%'").all().map(x => { try { return JSON.parse(x.v); } catch (e) { return null; } }).filter(Boolean);
  const poeLt = (id, tx, t, de) => db.prepare('INSERT OR REPLACE INTO lt (k, t, cpf, f8, fone, prop, banco, tipo, de, tx) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run('c6|' + NUM(id) + '|' + t, t, '', '', '', NUM(id), 'C6', 'banco', de || 'C6 Autorizador (mudou)', tx);
  const falhas = () => db.prepare('SELECT linha FROM falhas').all().map(x => x.linha);
  return { env, S, KVM, linha, poe, cnt, reg, evos, fase, chave, fila, marca, regua, poeLt, falhas };
}
const anda = min => { AGORA += min * MIN; globalThis.__nc822 = { t: 0, n: 0 }; };
const liga = async env => { await W.WORKER929.fetch(new Request('https://nuvem.teste/'), env || {}, { waitUntil() {} }); };   // a entrada de verdade da nuvem guarda o ambiente (chave B929) para as funções sem env

const fz = tx => (W.evoFase(tx) || [])[0] || null;
const OFF = { env: { B929: '0' } };
const FALA = { conv: true, ms: [msg('usuario', T0 - 2 * H, 'oi, e a minha proposta?')] };   // conversa aberta no Zap: é quando a evolução chama o agente
const pega = (o, faseG, t) => { const m = mundo(Object.assign({ conv: false }, o)); if (faseG) m.poe('evo_77', faseG + '|' + (t || T0 - 5 * DIA), 20 * DIA); return m; };
let M;

// ═════════ A. a classificação do retorno ═════════
await liga({});
T('A01 a resposta do INSS que diz NÃO (os dois retornos) não é fase nenhuma', fz(NAO1) === null && fz(NAO2) === null, [fz(NAO1), fz(NAO2)]);
T('A02 a que diz SIM continua sendo desbloqueio (segurado, TBM e concessão, como hoje)', [SIM1, SIM2, TBM, CONC].every(x => fz(x) === 'desbloqueio'), [SIM1, SIM2, TBM, CONC].map(fz));
T('A03 "Bloqueado ou Inelegível" continua como hoje, mesmo dizendo "0 - Sem bloqueio"', fz(INEL) === 'desbloqueio', fz(INEL));
T('A04 os outros retornos de bloqueio não mudaram', fz(AVERBE) === 'desbloqueio' && fz(NREAL) === 'desbloqueio' && fz('266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO') === 'desbloqueio' && fz(ANU) === 'anuencia' && fz(SALDO) === null);
T('A05 maiúsculas, sem acento e com espaços a mais', fz('BENEFICIO BLOQUEADO PARA EMPRESTIMO :  NAO') === null && fz('Tipo de bloqueio : 0 - Sem bloqueio') === null && W.livre929(null, 'Tipo de bloqueio : 0 - Sem bloqueio') === true && W.livre929(null, 'BENEFICIO BLOQUEADO PARA EMPRESTIMO :  NAO') === true);
T('A06 "Tipo de bloqueio: 10" ou palavra que só começa com "não" não é resposta livre', W.livre929(null, 'Tipo de bloqueio: 05 - outro') === false && W.livre929(null, 'bloqueado para empréstimo: Naotivo') === false);
await liga({ B929: '0' });
T('A07 B929 = 0 (como era): a resposta "não" vira fase de desbloqueio — o defeito', fz(NAO1) === 'desbloqueio' && W.livre929(null, NAO1) === false && W.livreTop929(null, [{ t: 5, tx: NAO1 }], {}) === null);
await liga({});
{ const L = (...a) => a.map(([t, tx]) => ({ t, tx })); const top = (R, d) => { const r = W.livreTop929({}, R, d || {}); return r ? r.t : null; }; const REF = { proposal: { product: { name: 'Refin da Port' } } };
  T('A08 vale o retorno MAIS NOVO que fala de bloqueio, em qualquer ordem da lista', top(L([5, NAO1], [9, SALDO], [3, SIM2])) === 5 && top(L([3, SIM2], [9, SALDO], [5, NAO1])) === 5 && top(L([5, NAO1], [7, SIM1])) === null && top(L([5, NAO1], [7, AVERBE])) === null && top(L([5, NAO1], [7, 'AND · AGUARDA DESBLOQ BNF · CONCLUÍDO'])) === null && top(L([5, NAO1], [7, NREAL])) === null && top(L([9, SALDO], [8, CORBAN])) === null && top([]) === null && top(null) === null);
  T('A09 EM AVERBAÇÃO mais novo: na RENOVAÇÃO DA TROCA é bloqueio de novo (B757); no empréstimo novo não é', top(L([5, NAO1], [7, AVERBACAO]), REF) === null && top(L([5, NAO1], [7, AVERBACAO])) === 5); }

// ═════════ B. a evolução ═════════
M = pega({ obs: [{ t: T0 - 5 * MIN, tx: NAO1 }, { t: T0 - 4 * MIN, tx: NAO2 }, { t: T0 - 2 * DIA, tx: SIM2 }] }, 'desbloqueio'); await W.evoUm(M.env, 77);
T('B01 o caso: a fase guardada "desbloqueio" termina quando o INSS responde "sem bloqueio"', M.fase() === 'outra' && M.cnt('b929_fim') === 1 && M.S.ag.length === 0 && M.reg().some(l => /o INSS respondeu SEM BLOQUEIO \(23\/12 14:56:?\d*\) → a fase de desbloqueio terminou, sem cobrança \(B929\)/.test(l)), { c: M.chave(), n: M.cnt('b929_fim'), r: M.reg(), a: M.S.ag });
anda(6); await W.evoUm(M.env, 77); anda(6); await W.evoUm(M.env, 77);
T('B02 e não se repete nas voltas seguintes', M.cnt('b929_fim') === 1 && M.fase() === 'outra' && M.S.ag.length === 0);
M = pega(Object.assign({ obs: [{ t: T0 - 5 * MIN, tx: NAO1 }, { t: T0 - 4 * MIN, tx: NAO2 }] }, OFF), 'desbloqueio'); await W.evoUm(M.env, 77);
T('B03 B929 = 0 (como era): a fase continua "desbloqueio"', M.fase() === 'desbloqueio' && M.cnt('b929_fim') === 0);
M = pega({ obs: [{ t: T0 - 3 * MIN, tx: SALDO }, { t: T0 - 3 * H, tx: NAO1 }, { t: T0 - 6 * H, tx: SIM2 }] }, 'desbloqueio'); await W.evoUm(M.env, 77);
T('B04 retorno neutro por cima da resposta: termina do mesmo jeito', M.fase() === 'outra' && M.cnt('b929_fim') === 1, M.chave());
M = pega(Object.assign({ obs: [{ t: T0 - 5 * MIN, tx: NAO1 }] }, FALA), ''); await W.evoUm(M.env, 77);
T('B05 proposta que nunca esteve bloqueada: a resposta "não" NÃO chama o agente', M.S.ag.length === 0 && M.fase() === 'outra' && M.cnt('b929_fim') === 0, { a: M.S.ag.map(x => x.slice(0, 120)), c: M.chave() });
M = pega(Object.assign({ obs: [{ t: T0 - 5 * MIN, tx: NAO1 }] }, FALA, OFF), ''); await W.evoUm(M.env, 77);
T('B06 B929 = 0 → o defeito: o agente é chamado para pedir o desbloqueio de quem não está bloqueado', M.S.ag.length === 1 && /DESBLOQUEIO padrão/.test(M.S.ag[0]), M.S.ag.map(x => x.slice(0, 300)));
const REFIN = { produto: 'Refin da Port' };
M = pega(Object.assign({ obs: [{ t: T0 - 30 * H, tx: NAO1 }, { t: T0 - 29 * H, tx: SALDO }, { t: T0 - 9 * DIA, tx: SIM2 }] }, REFIN, FALA), 'desbloqueio'); await W.evoUm(M.env, 77); const f1 = M.fase(); M.S.obs.unshift({ t: AGORA + 3 * MIN, tx: AVERBACAO }); anda(5); await W.evoUm(M.env, 77);
T('B07 renovação da troca: o saldo foi pago e o benefício bloqueou de novo (EM AVERBAÇÃO, B757) → a fase volta e o agente é chamado', f1 === 'outra' && M.fase() === 'desbloqueio' && M.S.ag.length === 1, { f1, c: M.chave(), a: M.S.ag.map(x => x.slice(0, 200)) });
M = pega(Object.assign({ obs: [{ t: T0 - 30 * H, tx: NAO1 }, { t: T0 - 29 * H, tx: SALDO }, { t: T0 - 9 * DIA, tx: SIM2 }] }, REFIN, FALA, OFF), 'desbloqueio'); await W.evoUm(M.env, 77); M.S.obs.unshift({ t: AGORA + 3 * MIN, tx: AVERBACAO }); anda(5); await W.evoUm(M.env, 77);
T('B08 B929 = 0 → o defeito: a fase nunca saiu de "desbloqueio" e o agente NÃO é chamado no segundo bloqueio', M.S.ag.length === 0 && M.fase() === 'desbloqueio');
M = pega({ obs: [{ t: T0 - 5 * MIN, tx: SIM1 }, { t: T0 - 3 * H, tx: NAO1 }] }, 'desbloqueio'); await W.evoUm(M.env, 77);
T('B09 bloqueio MAIS NOVO que a resposta: continua na fase do desbloqueio', M.fase() === 'desbloqueio' && M.cnt('b929_fim') === 0);
M = pega({ obs: [{ t: T0 - 4 * MIN, tx: NAO1 }, { t: T0 - 5 * MIN, tx: SIM2 }] }, 'desbloqueio'); await W.evoUm(M.env, 77);
T('B10 "sim" e, 1 min depois, "não": vale o "não"', M.fase() === 'outra' && M.S.ag.length === 0 && M.cnt('b929_fim') === 1, M.chave());
M = pega(Object.assign({ obs: [{ t: T0 - 4 * MIN, tx: NAO1 }, { t: T0 - 5 * MIN, tx: SIM2 }] }, FALA), ''); await W.evoUm(M.env, 77);
T('B11 o mesmo, sem fase guardada: ninguém é chamado', M.fase() === 'outra' && M.S.ag.length === 0, M.S.ag.map(x => x.slice(0, 150)));
M = pega(Object.assign({ obs: [{ t: T0 - 4 * MIN, tx: SIM2 }, { t: T0 - 5 * MIN, tx: NAO1 }] }, FALA), ''); await W.evoUm(M.env, 77);
T('B12 "não" e, 1 min depois, "sim": vale o "sim" (o agente é chamado como sempre)', M.fase() === 'desbloqueio' && M.S.ag.length === 1);
M = pega({ obs: [{ t: T0 - 5 * MIN, tx: NAO1 }] }, 'anuencia'); await W.evoUm(M.env, 77); const cA = M.fase(); M = pega({ obs: [{ t: T0 - 5 * MIN, tx: NAO1 }] }, 'tbm'); await W.evoUm(M.env, 77);
T('B13 só a fase "desbloqueio" termina: anuência e TBM guardados ficam como estão', cA === 'anuencia' && M.fase() === 'tbm' && M.cnt('b929_fim') === 0, [cA, M.fase()]);
M = pega({ obs: [{ t: T0 - 5 * MIN, tx: SALDO }, { t: T0 - 3 * H, tx: CORBAN }] }, 'desbloqueio'); await W.evoUm(M.env, 77);
T('B14 sem nenhuma resposta sobre bloqueio na lista: a fase guardada continua (B717)', M.fase() === 'desbloqueio' && M.cnt('b929_fim') === 0);
M = pega({ obs: [{ t: T0 - 5 * MIN, tx: ANU }, { t: T0 - 3 * H, tx: NAO1 }] }, 'desbloqueio'); await W.evoUm(M.env, 77);
T('B15 depois do "não" o banco pede a anuência: entra a fase da anuência, como sempre', M.fase() === 'anuencia' && M.cnt('b929_fim') === 0, M.chave());

// ═════════ C. a cobrança diária (radar) ═════════
const horaR = Date.UTC(2026, 11, 23, 14, 0, 0);   // 11:00 de Brasília
const prepR = (o, faseG) => { const m = mundo(Object.assign({ conv: false, agora: horaR }, o)); AGORA = horaR; m.poe('evo_77', (faseG || 'desbloqueio') + '|' + (horaR - 5 * DIA), 20 * DIA); return m; };
const CASO = [{ t: horaR - 20 * H, tx: 'AG SALDO' }, { t: horaR - 47 * H, tx: SALDO }, { t: horaR - 49 * H, tx: CORBAN }, { t: horaR - 50 * H + MIN, tx: NAO2 }, { t: horaR - 50 * H, tx: NAO1 }, { t: horaR - 53 * H, tx: SIM2 }, { t: horaR - 53 * H - MIN, tx: SIM1 }, { t: horaR - 5 * DIA, tx: 'AGUARDA DESBLOQ BNF' }];
M = prepR({ obs: CASO }); await W.anuWaVarre(M.env);
T('C01 o caso real: o INSS respondeu "não" há 2 dias → NADA vai para a fila do WhatsApp Web', M.fila().length === 0 && M.S.zap.length === 0 && M.cnt('b929_radar') === 1, { f: M.fila(), r: M.reg().slice(-2) });
T('C02 marca o dia, registra o motivo com a data e corrige a fase guardada', !!M.marca() && /^situação mudou/.test(String(M.marca().v)) && M.fase() === 'outra' && M.reg().some(l => /NÃO entrou na fila — o INSS já respondeu SEM BLOQUEIO em 21\/12 às 09:01:?\d* → não cobra mais o desbloqueio \(B929\)/.test(l)), { k: M.marca(), c: M.chave(), r: M.reg().slice(-2) });
const li = M.S.leuObs; anda(25 * 60); await W.anuWaVarre(M.env); T('C03 no dia seguinte o radar nem olha mais a proposta', M.S.leuObs === li && M.fila().length === 0 && M.cnt('b929_radar') === 1, [li, M.S.leuObs]);
M = prepR(Object.assign({ obs: CASO }, OFF)); await W.anuWaVarre(M.env);
T('C04 B929 = 0 → o defeito: a cobrança "falta só desbloquear" sai para quem já está liberado', M.fila().length === 1 && /^DESBWA_77_/.test(M.fila()[0].h) && M.fase() === 'desbloqueio', { f: M.fila(), r: M.reg().slice(-2) });
M = prepR({ obs: [{ t: horaR - 3 * H, tx: SIM2 }].concat(CASO) }); await W.anuWaVarre(M.env);
T('C05 bloqueou de novo depois do "não": a cobrança sai', M.fila().length === 1 && M.cnt('b929_radar') === 0 && M.fase() === 'desbloqueio', { f: M.fila(), r: M.reg().slice(-2) });
M = prepR(Object.assign({ obs: [{ t: horaR - 3 * H, tx: AVERBACAO }].concat(CASO) }, REFIN)); await W.anuWaVarre(M.env);
T('C06 renovação da troca com o saldo pago (EM AVERBAÇÃO depois do "não"): a cobrança sai (B757)', M.fila().length === 1 && M.cnt('b929_radar') === 0, { f: M.fila(), r: M.reg().slice(-2) });
M = prepR({ obs: [{ t: horaR - 3 * H, tx: SIM2 }, { t: horaR - 27 * H, tx: SIM2 }] }); await W.anuWaVarre(M.env);
T('C07 quem está bloqueado de verdade continua sendo cobrado, igual a hoje', M.fila().length === 1 && /^DESBWA_77_/.test(M.fila()[0].h));
M = prepR({ obs: [{ t: horaR - 3 * H, tx: ANU }, { t: horaR - 9 * H, tx: NAO1 }] }, 'anuencia'); await W.anuWaVarre(M.env);
T('C08 a cobrança da ANUÊNCIA não muda', M.fila().length === 1 && /^ANUWA_77_/.test(M.fila()[0].h) && M.cnt('b929_radar') === 0, { f: M.fila(), r: M.reg().slice(-2) });
// a evolução só lê as 10 últimas observações; o radar lê 50 e resolve os que já ficaram para trás
{ const muitas = []; for (let k = 0; k < 14; k++) muitas.push({ t: horaR - (k + 1) * H, tx: 'Consulta processada ' + k }); const obs = muitas.concat(CASO.map(x => ({ t: x.t - 20 * H, tx: x.tx }))); M = prepR({ obs }); AGORA = horaR; await W.evoUm(M.env, 77); const a = M.fase(); globalThis.__nc822 = { t: 0, n: 0 }; await W.anuWaVarre(M.env);
  T('C09 resposta "não" fora das 10 últimas observações: a evolução não vê, o radar vê e corrige', a === 'desbloqueio' && M.fase() === 'outra' && M.fila().length === 0 && M.cnt('b929_radar') === 1, { a, c: M.chave(), f: M.fila() }); }

// ═════════ D. o aviso de troca parada (B814) ═════════
{ const ob = L => L.map(([h, tx]) => ({ text: tx, source: 'API', created_at: new DataReal(T0 - h * H).toISOString() }));
  await liga({}); const r1 = W.b814Fase(ob([[2, NAO1], [50, SIM2]])), r2 = W.b814Fase(ob([[2, 'AGUARDA DESBLOQ BNF'], [50, SIM2]])), r3 = W.b814Fase(ob([[2, '266 - BENEFÍCIO BLOQUEADO'], [5, NAO1]]));
  T('D01 "sem bloqueio" no topo não é troca parada no desbloqueio; bloqueio de verdade continua sendo', r1 === null && r2 && r2.fase === 'desbloqueio' && r3 && r3.fase === 'desbloqueio', [r1, r2, r3]);
  await liga({ B929: '0' }); const r4 = W.b814Fase(ob([[2, NAO1], [50, SIM2]])); T('D02 B929 = 0 → o defeito: "DESBLOQUEIO desde…"', r4 && r4.fase === 'desbloqueio', r4); await liga({}); }

// ═════════ E. o resto não muda ═════════
{ const cen = [[['x', 5, SIM2]], [['x', 5, AVERBE]], [['x', 5, ANU]], [['x', 5, SALDO], ['x', 90, SIM2]], [['x', 5, 'CONTRATO AVERBADO']], [['x', 5, 'PENDENTE DOCUMENTOS']], [['x', 5, TBM]], [['x', 5, CONC]], [['x', 5, 'PROPOSTA REPROVADA']]]; const faz = async (e, g) => { const o = []; for (const c of cen) { const m = pega({ conv: true, ms: FALA.ms, env: e, obs: c.map(([, mi, tx]) => ({ t: T0 - mi * MIN, tx })) }, g); await W.evoUm(m.env, 77); o.push([m.chave(), m.S.ag.length, m.fila().length]); } return JSON.stringify(o); };
  for (const g of ['', 'desbloqueio', 'aprovado', 'outra']) { const a = await faz({}, g), b = await faz({ B929: '0' }, g); T('E01 sem a resposta "não" na lista, ligado e desligado dão o mesmo (fase guardada: ' + (g || 'nenhuma') + ')', a === b, { a, b }); } }
T('E02 nenhum erro no caminho', (() => { try { return !W.livreTop929({}, [{ t: 1 }, null, { tx: null }], null); } catch (e) { return false; } })());

console.log(`B929: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
