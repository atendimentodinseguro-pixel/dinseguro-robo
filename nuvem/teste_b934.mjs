// Teste do B934 — portabilidade paga não é dinheiro na conta do cliente: o refin da troca continua na cobrança diária do
// desbloqueio e da anuência depois que a portabilidade é paga; "sobra de quem já recebeu" (B756) só quando o que foi pago é a
// MESMA operação (mesmo produto, mesmo benefício e, na troca, a mesma parcela). O refin que ficou com a nota velha de "bloqueado"
// não é cobrado se a portabilidade irmã já teve a anuência confirmada depois dela. A reanálise (B759) espera o refin ser pago.
// uso: TZ=UTC node --no-warnings nuvem/teste_b934.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPF e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 25, 12, 30, 0);   // sexta 25/12/2026, 09:30 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const esperaReal = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => esperaReal(f, Math.min(+ms || 0, 3), ...a);
const CAM = process.env.WORKER || new URL('./worker.js', import.meta.url).pathname;
const SRC = fs.readFileSync(CAM, 'utf8');
const ARQ = '/tmp/worker_b934_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER934 = {') + '\nexport { anuWaVarre, pago756, FALHA_RE };\n');
const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };

const MIN = 60000, H = 3600000, DIA = 86400000;
const t = (d, h, m) => Date.UTC(2026, 11, d, h + 3, m || 0, 0);   // dia de dezembro, hora de Brasília
const iso = x => new DataReal(x - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
const C6 = { id: 626, name: 'Banco C6' }, QUALI = { id: 32910, name: 'Quali Banking' }, FACTA = { id: 935, name: 'FACTA' };
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER)");

// ps = propostas do New Corban: { id, prod, bco, parc, stage, cria, ass, pago, st, obs: [[hora, texto, fonte?]], cli, ben } · fases = { id: 'anuencia' | 'desbloqueio' }
function mundo(ps, fases, env0, marcas) {
  globalThis.__nc822 = { t: 0, n: 0 }; AGORA = T0;
  for (const x of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + x.name + '"');
  const KVM = new Map();
  const env = Object.assign({ B1202: '0' /* aqui se confere a cobrança solta; a de quem tem mais de uma troca está no teste_b1202 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', BM_REPETE: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, env0 || {});
  const S = { ps, obsErro: {}, leuObs: [] };
  const cli = p => p.cli || 1; const num = p => String(980000000 + p.id);
  const item = p => ({ id: p.id, stage: p.stage || 'in_progress', customer: { id: cli(p), name: 'CLIENTE TESTE ' + cli(p), cpf: '0000000' + String(1000 + cli(p)) }, benefit: { registration_number: p.ben || '1000' + cli(p) }, proposal: { bank: p.bco || C6, product: { id: 1, name: p.prod }, installment_amount: p.parc, released_amount: 500 }, dates: { created_at: p.cria ? iso(p.cria) : iso(t(14, 8, 43)), formalization_date: p.ass ? iso(p.ass) : null, payment_date: p.pago ? iso(p.pago) : null }, bank_reference: { proposal_number: num(p), bank_status: 'ANDAMENTO' } });
  const detalhe = p => { const d = item(p); d.customer.phones = [{ area_code: '11', number: '9' + String(70000000 + cli(p)) }]; const u = (p.obs || [])[0]; d.bank_reference.bank_status_description = p.st || (u ? u[1] : ''); d.bank_reference.status_date = u ? iso(u[0]) : null; return d; };
  globalThis.fetch = async (url, op) => { const u = String(url), m = String((op && op.method) || 'GET');
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) { if (/\/api\/v2\/conversations\/chatId\//.test(u)) return R({}, 404); return R(m === 'POST' ? { ok: true } : {}); }
    if (/newcorban/.test(u)) { let mm;
      if ((mm = u.match(/\/proposals\/(\d+)\/observations/))) { S.leuObs.push(+mm[1]); if (S.obsErro[mm[1]]) return R({ message: 'x' }, S.obsErro[mm[1]]); const p = S.ps.find(x => x.id === +mm[1]); return p ? R({ data: (p.obs || []).map(o => ({ text: o[1], source: o[2] || 'API', created_at: new DataReal(o[0]).toISOString() })) }) : R({}, 404); }
      if ((mm = u.match(/\/proposals\/(\d+)$/))) { const p = S.ps.find(x => x.id === +mm[1]); return p ? R({ data: detalhe(p) }) : R({}, 404); }
      if (/\/proposals\?per_page=200/.test(u)) return R({ data: S.ps.map(item), meta: {} });
      return R({ data: [], meta: {} }); }
    return R({}); };
  const linha = k => db.prepare('SELECT v, exp FROM kv WHERE k = ? AND exp > ?').get(k, AGORA) || null; const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, String(v), AGORA + (ttl || 20 * DIA));
  for (const id of Object.keys(fases || {})) poe('evo_' + id, fases[id] + '|' + (T0 - 18 * H)); for (const k of Object.keys(marcas || {})) poe(k, marcas[k]);
  const cnt = k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const falhas = () => db.prepare('SELECT linha FROM falhas').all().map(x => x.linha);
  const fila = () => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'wa_ord'").get() || { v: '[]' }).v || '[]'); } catch (e) { return []; } };
  const saiu = () => fila().map(x => String(x.h).replace(/_\d{4}-\d\d-\d\d$/, '')).join(',');
  const dia = () => new DataReal(AGORA - 3 * H).toISOString().slice(0, 10); const marca = (id, s) => (linha('anuwa_' + id + '_' + dia() + (s || '')) || {}).v || '';
  return { env, S, linha, poe, cnt, reg, falhas, fila, saiu, marca, roda: () => W.anuWaVarre(env) };
}
const anda = min => { AGORA += min * MIN; globalThis.__nc822 = { t: 0, n: 0 }; };
const calado = M => M.falhas().length === 0 && M.reg().filter(l => /B934/.test(l)).every(l => !W.FALHA_RE.test(l));

// o que o banco escreveu, no formato real
const O_PAGA = [[t(24, 13, 40), 'PAGO'], [t(24, 13, 31), 'Confirmação de averbação de portabilidade realizada com sucesso. R$ 165,89. Retorno INSS: BD - Inclusão efetuada com sucesso']];
const O_REFIN_ANU = [[t(24, 15, 4), 'Reagendamento por Grade de Indisponibilidade.Motivo: Manutenção DP'], [t(24, 14, 55), '<strong>Anuência:</strong> aguardando o beneficiário até 29/12/2026 (5 dias corridos desde 24/12/2026 14:50). Status do banco: AGUARDA ANUENCIA.', 'sistema'], [t(24, 14, 50), 'AGUARDA ANUENCIA'], [t(24, 14, 39), 'Processo sinalizado para reenvio. Será reagendado conforme parâmetros. | Situacao: 18 | Descricao: Pendente de confirmação | MotivoNaoConfirmacao: | Descrição:'], [t(24, 14, 33), 'Confirmação de averbação realizada com sucesso. R$ 165,89. Retorno INSS: BZ - Inclusão efetuada com sucesso pendente de confirmação'], [t(24, 13, 40), 'EM AVERBACAO'], [t(24, 13, 33), 'Averbação não realizada. Será realizada uma nova tentativa. Código(s) de erro(s) retornado(s) IE - Benefício bloqueado para empréstimo pelo beneficiário'], [t(24, 9, 50), 'AGUARDA AVERB PORT']];
const O_REFIN_BLOQ = O_REFIN_ANU.slice(5);
const O_C6_PEDE = [[t(24, 17, 2), 'AG SALDO + ANUENCIA'], [t(24, 17, 2), 'Anuência de portabilidade enviada ao cliente em 24/12/2026 17:02:31. Solicitação aprovada. Código de retorno BD - Inclusão efetuada com sucesso'], [t(24, 17, 0), 'ENVIO CIP']];
const O_C6_CONF = [[t(24, 17, 34), '<strong>Anuência confirmada:</strong> Consulta de Autorização de Portabilidade: situação 2 - Confirmada pelo beneficiário. Tratamento: Aprovada.', 'sistema'], [t(24, 17, 33), 'AG SALDO'], [t(24, 17, 32), 'Consulta de Autorização de Portabilidade: situação 2 - Confirmada pelo beneficiário. Tratamento: Aprovada.']].concat(O_C6_PEDE);
const O_Q_PORT_BLOQ = [[t(24, 11, 10), 'Anuência da Portabilidade - Benefício bloqueado pelo beneficiário'], [t(24, 11, 9), 'Aguardando Retorno da CIP - Benefício Bloqueado'], [t(23, 17, 22), 'Aguardando Retorno da CIP - Saldo previsto para 2027-01-04']];
const O_Q_PORT_CONF = [[t(24, 13, 4), 'Aguardando Retorno da CIP - Anuência Confirmada'], [t(24, 13, 4), 'Anuência da Portabilidade - Anuência confirmada pelo beneficiário'], [t(24, 12, 18), 'Anuência da Portabilidade - Aguardando Confirmação - Data limite 29/12/2026']].concat(O_Q_PORT_BLOQ);
const O_Q_REFIN = [[t(24, 10, 0), 'IN100 (Qualibank, consulta de 24/12/2026 09:12): situação do benefício sem situação → Bloqueado pelo beneficiário.'], [t(23, 17, 20), 'Aguardando Portabilidade']];
const port = (id, o) => Object.assign({ id, prod: 'Port com Refin', bco: C6, parc: 165.89, stage: 'awaiting_formalization', obs: O_C6_PEDE }, o); const refin = (id, o) => Object.assign({ id, prod: 'Refin da Port', bco: C6, parc: 165.89, stage: 'awaiting_formalization', obs: O_REFIN_ANU }, o); const novo = (id, o) => Object.assign({ id, prod: 'Margem Livre', bco: C6, parc: 203.21, stage: 'in_progress', obs: [] }, o);

// ---------- 1. o caso real: portabilidade paga ontem, o refin da mesma troca esperando a anuência ----------
{ const M = mundo([port(200, { stage: 'paid', pago: t(24, 13, 40), obs: O_PAGA }), refin(201)], { 201: 'anuencia' }, {}, { anuwr_201: 1 }); await M.roda(); const F = M.fila();
  T('a anuência do refin é cobrada no dia seguinte ao pagamento da portabilidade', M.saiu() === 'ANUWA_201', M.saiu());
  T('com o texto de sempre do 2º dia (continua aprovado, confirmar a autorização no Meu INSS), sem dizer que já pagou', F.length === 1 && /continua \*aprovado\*/.test(F[0].texto) && /confirmar a autoriza[çc][ãa]o no aplicativo Meu INSS/.test(F[0].texto) && !/foi pago|caiu na (sua )?conta|j[áa] recebeu/i.test(F[0].texto), F[0]);
  T('a contagem de dias anda (1 → 2)', (M.linha('anuwr_201') || {}).v === '2', M.linha('anuwr_201'));
  T('não vira "sobra" (sem marca nem registro da B756)', !M.linha('pg756_201') && !M.reg().some(l => /B756/.test(l)), M.reg());
  T('registra 1 vez que a proposta continua viva, sem abrir chamado do engenheiro', M.cnt('b934_viva') === 1 && M.reg().filter(l => /B934 980000201: o que foi pago \(nº 980000200 paga em 24\/12\) não é esta operação/.test(l)).length === 1 && calado(M), M.reg());
  anda(16); await M.roda(); anda(16); await M.roda(); T('no mesmo dia não cobra de novo', M.saiu() === 'ANUWA_201', M.saiu());
  anda(24 * 60); await M.roda(); T('no outro dia cobra o 3º dia, e o registro da B934 não se repete', M.fila().some(x => /ANUWA_201_2026-12-26/.test(x.h)) && (M.linha('anuwr_201') || {}).v === '3' && M.cnt('b934_viva') === 1, M.fila().map(x => x.h)); }
{ const M = mundo([port(200, { stage: 'paid', pago: t(24, 13, 40), obs: O_PAGA }), refin(201)], { 201: 'anuencia' }, { B934: '0' }, { anuwr_201: 1 }); await M.roda();
  T('B934 = 0 → o defeito de antes: nada sai e o refin vira "sobra"', M.fila().length === 0 && !!M.linha('pg756_201') && M.reg().some(l => /B756 980000201: o cliente já recebeu \(nº 980000200 paga em 24\/12\)/.test(l)) && M.cnt('b934_viva') === 0, { f: M.saiu(), r: M.reg() }); }

// ---------- 2. portabilidade paga e o banco pede o DESBLOQUEIO do refin ----------
{ const ps = () => [port(200, { stage: 'paid', pago: t(24, 13, 40), obs: O_PAGA }), refin(201, { obs: O_REFIN_BLOQ })]; let M = mundo(ps(), { 201: 'desbloqueio' }); await M.roda();
  T('o desbloqueio do refin é cobrado depois que a portabilidade foi paga', M.saiu() === 'DESBWA_201' && /desbloque/i.test(M.fila()[0].texto), M.saiu());
  T('sem olhar a portabilidade irmã, que já foi paga', !M.S.leuObs.includes(200) && M.cnt('b934_irma') === 0, M.S.leuObs);
  M = mundo(ps(), { 201: 'desbloqueio' }, { B934: '0' }); await M.roda(); T('B934 = 0 → não cobrava', M.fila().length === 0, M.saiu()); }

// ---------- 3. a sobra de verdade continua fora da cobrança (caso que criou a B756) ----------
{ const velha = o => novo(300, Object.assign({ bco: FACTA, parc: 113.02, ass: Date.UTC(2026, 10, 30, 17, 59), cria: Date.UTC(2026, 10, 30, 17, 47), obs: [[t(24, 8, 0), '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO']] }, o)); const paga = o => novo(301, Object.assign({ bco: FACTA, parc: 113.02, stage: 'paid', pago: t(17, 20, 55), cria: t(16, 13, 30) }, o));
  let M = mundo([velha(), paga()], { 300: 'desbloqueio' }); await M.roda();
  T('empréstimo novo que sobrou, com outro empréstimo novo do mesmo banco já pago → sem cobrança', M.fila().length === 0 && !!M.linha('pg756_300') && M.reg().some(l => /B756 980000300: o cliente já recebeu/.test(l)) && M.cnt('b934_viva') === 0, { f: M.saiu(), r: M.reg() });
  M = mundo([velha(), paga({ parc: 453.46 })], { 300: 'desbloqueio' }); await M.roda(); T('no empréstimo novo a parcela não conta: valor diferente também é sobra (o cliente fechou por outro valor)', M.fila().length === 0, M.saiu());
  M = mundo([velha({ ben: '0001234' }), paga({ ben: '1234' })], { 300: 'desbloqueio' }); await M.roda(); T('mesmo benefício escrito com zeros na frente → continua sobra', M.fila().length === 0, M.saiu());
  M = mundo([velha({ ben: '1234' }), paga({ ben: '9876' })], { 300: 'desbloqueio' }); await M.roda(); T('cliente com 2 benefícios: pago em um, o outro continua sendo cobrado', M.saiu() === 'DESBWA_300', M.saiu());
  M = mundo([velha(), paga({ pago: Date.UTC(2026, 10, 20, 15, 0) })], { 300: 'desbloqueio' }); await M.roda(); T('pago ANTES da assinatura desta → nunca foi sobra: cobra e não gera registro da B934', M.saiu() === 'DESBWA_300' && M.cnt('b934_viva') === 0, { f: M.saiu(), r: M.reg() });
  M = mundo([velha(), paga()], { 300: 'desbloqueio' }, { B756: '0' }); await M.roda(); T('B756 = 0 → cobra tudo, sem registro da B934', M.saiu() === 'DESBWA_300' && M.cnt('b934_viva') === 0, M.saiu()); }

// ---------- 4. trocas vivas com OUTRA operação paga no mesmo banco (refinanciamento, empréstimo novo) ----------
{ const rf = { id: 400, prod: 'Refinanciamento', bco: C6, parc: 165.7, stage: 'paid', cria: t(22, 14, 32), pago: t(24, 17, 20) };
  let M = mundo([rf, port(401, { parc: 507.58, cria: t(22, 14, 58) })], { 401: 'anuencia' }); await M.roda();
  T('refinanciamento pago não tira da cobrança a portabilidade que espera a anuência', M.saiu() === 'ANUWA_401' && /troca do seu contrato/.test(M.fila()[0].texto), M.fila());
  M = mundo([rf, port(401, { parc: 507.58, cria: t(22, 14, 58) })], { 401: 'anuencia' }, { B934: '0' }); await M.roda(); T('B934 = 0 → tirava', M.fila().length === 0, M.saiu());
  M = mundo([rf].concat([507.58, 321.52, 249.91, 97.23, 120.77, 109.97].map((v, i) => port(410 + i, { parc: v, cria: t(22, 14, 58), obs: O_C6_CONF }))), Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => [410 + i, 'anuencia']))); await M.roda();
  T('6 trocas do mesmo cliente com a anuência já confirmada: voltam para o radar e NENHUMA mensagem sai', M.fila().length === 0 && [0, 1, 2, 3, 4, 5].every(i => /^situação mudou/.test(String(M.marca(410 + i, '_a')))) && M.cnt('b934_viva') === 6, { f: M.saiu(), m: [0, 1, 2, 3, 4, 5].map(i => M.marca(410 + i, '_a')) });
  M = mundo([port(420, { stage: 'paid', pago: t(24, 13, 40), obs: O_PAGA }), novo(421, { obs: [[t(24, 16, 0), 'AGUARDA ANUENCIA']] })], { 421: 'anuencia' }); await M.roda(); T('portabilidade paga não tira da cobrança o empréstimo novo do cliente', M.saiu() === 'ANUWA_421', M.saiu());
  M = mundo([refin(430, { stage: 'paid', pago: t(24, 16, 0), obs: O_PAGA }), novo(431, { obs: [[t(24, 16, 30), 'AGUARDA ANUENCIA']] })], { 431: 'anuencia' }); await M.roda(); T('refin de troca pago também não: são duas vendas', M.saiu() === 'ANUWA_431', M.saiu()); }

// ---------- 5. duas trocas do mesmo cliente e a troca digitada de novo ----------
{ let M = mundo([port(500, { stage: 'paid', pago: t(23, 13, 40), obs: O_PAGA }), refin(501, { stage: 'paid', pago: t(24, 16, 0), obs: O_PAGA }), port(502, { parc: 76.22, stage: 'paid', pago: t(24, 13, 40), obs: O_PAGA }), refin(503, { parc: 76.22 })], { 503: 'anuencia' }); await M.roda();
  T('a 1ª troca terminou (refin pago) e a 2ª, de outra parcela, continua sendo cobrada', M.saiu() === 'ANUWA_503', M.saiu());
  M = mundo([refin(510), refin(520, { cria: t(20, 9, 0), stage: 'paid', pago: t(24, 16, 0), obs: O_PAGA })], { 510: 'anuencia' }); await M.roda();
  T('a MESMA troca digitada de novo e já paga → a antiga é sobra, sem cobrança', M.fila().length === 0 && !!M.linha('pg756_510') && M.cnt('b934_viva') === 0, { f: M.saiu(), r: M.reg() });
  M = mundo([refin(510), refin(520, { parc: 165.9, cria: t(20, 9, 0), stage: 'paid', pago: t(24, 16, 0), obs: O_PAGA })], { 510: 'anuencia' }); await M.roda(); T('1 centavo de arredondamento na parcela não muda isso', M.fila().length === 0, M.saiu());
  M = mundo([refin(510), refin(520, { parc: 166.4, cria: t(20, 9, 0), stage: 'paid', pago: t(24, 16, 0), obs: O_PAGA })], { 510: 'anuencia' }); await M.roda(); T('parcela diferente é outro contrato → cobra', M.saiu() === 'ANUWA_510', M.saiu());
  M = mundo([refin(510, { parc: 0 }), refin(520, { parc: 0, cria: t(20, 9, 0), stage: 'paid', pago: t(24, 16, 0), obs: O_PAGA })], { 510: 'anuencia' }); await M.roda(); T('troca sem parcela na lista → na dúvida, cobra', M.saiu() === 'ANUWA_510', M.saiu());
  M = mundo([port(530), port(540, { cria: t(20, 9, 0), stage: 'paid', pago: t(24, 13, 40), obs: O_PAGA })], { 530: 'anuencia' }); await M.roda(); T('a mesma portabilidade digitada de novo e já paga → a antiga é sobra', M.fila().length === 0 && !!M.linha('pg756_530'), M.saiu()); }

// ---------- 6. refin com nota velha de "bloqueado" e a portabilidade irmã já confirmada (Quali) ----------
{ const Q = (oPort, oRefin, extra) => [novo(600, { bco: QUALI, parc: 453.46, stage: 'paid', cria: t(23, 16, 47), pago: t(24, 9, 0) }), port(601, Object.assign({ bco: QUALI, parc: 220, stage: 'in_progress', cria: t(23, 16, 31), ass: t(23, 17, 20), obs: O_Q_PORT_CONF }, oPort)), refin(602, Object.assign({ bco: QUALI, parc: 220, stage: 'in_progress', cria: t(23, 16, 31), ass: t(23, 16, 51), obs: O_Q_REFIN }, oRefin))].concat(extra || []); const FZ = { 601: 'anuencia', 602: 'desbloqueio' };
  let M = mundo(Q(), FZ); await M.roda();
  T('cliente que já desbloqueou e confirmou a anuência NÃO recebe pedido de desbloqueio pela nota velha do refin', M.fila().length === 0 && /^situação mudou/.test(String(M.marca(602, '_d'))) && /^situação mudou/.test(String(M.marca(601, '_a'))), { f: M.saiu(), d: M.marca(602, '_d'), a: M.marca(601, '_a') });
  T('conta e explica no registro com o dia e a hora da confirmação', M.cnt('b934_irma') === 1 && M.reg().some(l => /DESBLOQUEIO nº 980000602: .*a portabilidade desta troca já teve a anuência confirmada em 24\/12 às 13:04 .*\(B934\)/.test(l)) && calado(M), M.reg());
  M = mundo(Q({ obs: O_Q_PORT_BLOQ }), { 602: 'desbloqueio' }); await M.roda(); T('portabilidade irmã ainda bloqueada → o desbloqueio é cobrado', M.saiu() === 'DESBWA_602' && M.S.leuObs.includes(601) && M.cnt('b934_irma') === 0, M.saiu());
  M = mundo(Q({}, { obs: [[t(25, 6, 0), 'IN100 (Qualibank, consulta de 25/12/2026 05:50): situação do benefício Liberado → Bloqueado pelo beneficiário.']].concat(O_Q_REFIN) }), FZ); await M.roda(); T('bloqueio NOVO, depois da anuência confirmada → o desbloqueio é cobrado', M.saiu() === 'DESBWA_602', M.saiu());
  M = mundo(Q({ obs: [[t(24, 18, 0), 'Anuência da Portabilidade - Benefício bloqueado pelo beneficiário']].concat(O_Q_PORT_CONF) }), { 602: 'desbloqueio' }); await M.roda(); T('a própria portabilidade voltou a dizer bloqueado depois da confirmação → vale o retorno mais novo: cobra', M.saiu() === 'DESBWA_602' && M.cnt('b934_irma') === 0, M.saiu());
  M = mundo(Q({ stage: 'paid', pago: t(24, 20, 0) }), { 602: 'desbloqueio' }); await M.roda(); T('portabilidade irmã já paga → é a hora do desbloqueio do refin: cobra', M.saiu() === 'DESBWA_602', M.saiu());
  M = mundo(Q({ parc: 184.54 }), FZ); await M.roda(); T('a portabilidade confirmada é de outra parcela (outra troca) → não segura', M.saiu() === 'DESBWA_602' && M.cnt('b934_irma') === 0, M.saiu());
  M = mundo(Q({ bco: C6 }), FZ); await M.roda(); T('ou de outro banco → não segura', M.saiu() === 'DESBWA_602', M.saiu());
  M = mundo(Q({ cli: 2 }), FZ); await M.roda(); T('ou de outro cliente → não segura', /DESBWA_602/.test(M.saiu()), M.saiu());
  M = mundo([port(590, { bco: QUALI, parc: 220, cria: t(22, 17, 18), obs: [[t(22, 17, 18), 'Aguardando Formalização']] })].concat(Q()), FZ); await M.roda(); T('troca digitada 2 vezes: vale a portabilidade digitada junto com este refin', M.fila().length === 0 && M.cnt('b934_irma') === 1, M.saiu());
  M = mundo(Q().slice(1), FZ); await M.roda(); T('vale também sem nenhuma proposta paga', M.fila().length === 0 && M.cnt('b934_irma') === 1 && M.cnt('b934_viva') === 0, M.saiu());
  M = mundo(Q().slice(1), FZ, { B934: '0' }); await M.roda(); T('B934 = 0 → o de antes: cobrava o desbloqueio de quem já fez', M.saiu() === 'DESBWA_602' && M.cnt('b934_irma') === 0, M.saiu());
  M = mundo(Q(), { 602: 'desbloqueio' }); M.S.obsErro[601] = 429; await M.roda(); T('observações da portabilidade ilegíveis (429) → não manda no escuro: olha de novo em 20 min', M.fila().length === 0 && M.marca(602, '_d') === 'New Corban sem resposta', { f: M.saiu(), d: M.marca(602, '_d') }); T('e foi a leitura da portabilidade que falhou, não a do refin', M.S.leuObs.join(',').startsWith('602,601'), M.S.leuObs);
  M.S.obsErro = {}; anda(21); await M.roda(); T('na volta seguinte, com a leitura boa, conclui que já foi feito', M.fila().length === 0 && /^situação mudou/.test(String(M.marca(602, '_d'))) && M.cnt('b934_irma') === 1, { f: M.saiu(), d: M.marca(602, '_d') });
  M = mundo([port(620, { obs: O_C6_CONF }), refin(621)], { 621: 'anuencia' }); await M.roda(); T('a confirmação da anuência da PORTABILIDADE não vale como a do REFIN: a do refin segue cobrada', M.saiu() === 'ANUWA_621' && M.cnt('b934_irma') === 0, M.saiu());
  M = mundo(Q({}, { obs: O_REFIN_ANU }), { 602: 'anuencia' }); await M.roda(); T('refin na fase da ANUÊNCIA não passa por essa conferência', M.saiu() === 'ANUWA_602' && M.cnt('b934_irma') === 0, M.saiu());
  M = mundo([port(610, { parc: 95.2, obs: [[t(24, 15, 0), 'AGUARDA REFIN']] }), refin(611, { parc: 95.2, obs: [[t(24, 15, 40), 'AGUARDA DESBLOQ BNF'], [t(24, 15, 39), 'Proposta Aprovada com Benefício Bloqueado ou Inelegível para Empréstimo.']] })], { 611: 'desbloqueio' }); await M.roda(); T('C6 antes do envio à CIP ("AGUARDA DESBLOQ BNF"): o desbloqueio segue cobrado', M.saiu() === 'DESBWA_611', M.saiu());
  M = mundo([port(610, { parc: 95.2, obs: O_C6_CONF }), refin(611, { parc: 95.2, obs: [[t(24, 15, 40), 'AGUARDA DESBLOQ BNF']] })], { 611: 'desbloqueio' }); await M.roda(); T('C6 com a portabilidade confirmada ("situação 2 - Confirmada") → não cobra', M.fila().length === 0 && M.cnt('b934_irma') === 1, M.saiu()); }

// ---------- 7. reanálise depois do pago (B759): espera o refin ----------
{ const i = SRC.indexOf('async function rev759Varre(env)'), j = SRC.indexOf('\nconst JOBF = {', i), corpo = SRC.slice(i, j); const hoje = iso(AGORA - 3 * H);
  const cena = async (props, env0) => { const kv = {}, chamou = [], notas = []; const ctx = { kvGet1438: async (e, k) => kv[k] || null, kvPut1438: async (e, k, v) => { kv[k] = v; }, ncReq2: async () => ({ data: props, meta: {} }), cntMais: async () => {}, portDeps: () => ({ kvLe: async () => null }), portPrevia: async () => ({ contratos: [{ contrato: '111', bancoNome: 'BANCO TESTE', parcela: 74.85, bancos: { C6: {} }, troco: 302 }], refin: [], avisos: [], texto: 'oi' }), log: async () => {}, nvConv: async () => ({ _id: 'c1' }), nvNota: async (e, x, tx) => notas.push(tx), zrSidDe: () => 's', brl2: v => (+v).toFixed(2).replace('.', ','), horaBR: () => 10, f2Pega: async () => null, chamaClaude: async (...a) => chamou.push(a) };
    const n = await new Function(...Object.keys(ctx), corpo + '; return rev759Varre;')(...Object.values(ctx))(Object.assign({ REV_OPORT: '1', DB: 1 }, env0)); return { n, chamou, notas, marcou: Object.keys(kv).some(k => /^rev759:/.test(k)) }; };
  const pg = prod => ({ stage: 'paid', proposal: { product: { name: prod } }, dates: { payment_date: hoje }, customer: { cpf: '00000001001', name: 'CLIENTE TESTE', phones: [{ area_code: '11', number: '970000001' }] } });
  for (const nome of ['Port com Refin', 'Portabilidade', 'Portabilidade Múltipla']) { const c = await cena([pg(nome)]); T(nome + ' paga: o agente NÃO é chamado para dar parabéns pelo dinheiro, e a vez do cliente não é gasta', c.n === 0 && !c.chamou.length && !c.notas.length && !c.marcou, c); }
  for (const nome of ['Refin da Port', 'Margem Livre', 'Refinanciamento']) { const c = await cena([pg(nome)]); T(nome + ' pago: a reanálise roda como sempre', c.n === 1 && c.chamou.length === 1 && c.marcou, c); }
  { const c = await cena([pg('Port com Refin'), pg('Refin da Port')]); T('portabilidade e refin pagos: roda 1 vez', c.n === 1 && c.chamou.length === 1, c); }
  { const c = await cena([pg('Port com Refin')], { B934: '0' }); T('B934 = 0 → o de antes (a portabilidade contava)', c.n === 1 && c.chamou.length === 1, c); } }

console.log(`B934: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
