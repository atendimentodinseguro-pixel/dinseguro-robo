// Teste do B892 — dois defeitos da evolução da proposta (24/12):
//  A) "averbadora" não é "averbado": o aviso noturno do C6 "Não é possível acionar a averbadora … fora da grade horária"
//     virava fase APROVADO (agente chamado à noite e de novo de manhã; cobrança do desbloqueio pulada; aprovação de verdade engolida);
//  B) bloqueio por TBM (troca do banco de recebimento do benefício) não é desbloqueio do cliente: fase "tbm", tarefa própria
//     para o agente (135 só para saber o prazo), fora da cobrança diária, da régua e do aviso de troca parada.
// uso: TZ=UTC node --no-warnings nuvem/teste_b892.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPFs e números de proposta inventados; os textos do banco são o molde dele com dados trocados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 18, 0, 0);   // quarta 23/12/2026, 15:00 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b892_teste.mjs', SRC.replace('export default {', 'const WORKER892 = {') + '\nexport { WORKER892, evoUm, anuWaVarre, rffRoda, evoFase, evoFase757, desbWaPode757, tbm892, evoTbm892, soAvb892, EVO_TBM892, EVO_FASES, b892On, tbmTem892, tbmMarca892, faseDesde, c6Acao844 };\n');
const W = await import('/tmp/worker_b892_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1100)); } };
const MIN = 60000, H = 3600000, DIA = 86400000;

// ───────── os textos do banco (molde real, dados inventados) ─────────
const TXB = tipo => 'Proposta Aprovada com Benefício Bloqueado ou Inelegível para Empréstimo. Quantidade de empréstimos ativos: 0 Quantidade de empréstimos suspensos: 0 Data do bloqueio do benefício: 03/12/2026 Valor disponível para averbação emprestimo: 0,00 Tipo de bloqueio: ' + tipo + ' Número do benefício: 0000000000 CPF do beneficiário: 000.000.008-77 Situação do Benefício: 0 - ATIVO Benefício concedido por liminar: Não Possui entidade de representação (não permite averbação): Não Benefício bloqueado para empréstimo: Sim Data do Despacho do Benefício - DDB: Valor da margem disponível: 0,00';
const TBM = TXB('2 - Bloqueado por TBM'), SEG = TXB('1 - Bloqueado pelo segurado'), CONC = TXB('3 - Bloqueado na concessão');
const SEMBLOQ = 'Proposta Aprovada. Tipo de bloqueio: 0 - Sem bloqueio Número do benefício: 0000000000 Benefício bloqueado para empréstimo: Não';
const DADOS = 'Número do benefício: 0000000000 CPF do beneficiário: 000.000.008-77 Situação do Benefício: 0 - ATIVO Espécie do Benefício: 21 - Pensão por morte previdenciária Benefício concedido por liminar: Não Possui entidade de representação (não permite averbação): Não Benefício bloqueado para empréstimo: Sim Elegível para empréstimo: Não';
const AVISO = 'Não é possível acionar a averbadora no momento pois está fora da grade horária configurada. Próximo horário disponível: 24/12/2026 07:00.';
const AVISO2 = 'Crítica retornada durante a Solicitação de Autorização Simplificada:  Cod: 000000 - Mensagem: ' + AVISO;
const AVISO3 = 'Solicitação de Autorização de Portabilidade. Código de retorno 000000 - ' + AVISO;
const BNF = 'AND · AGUARDA DESBLOQ BNF · CONCLUÍDO', MARG = 'AND · CONSULTA MARGEM · CONCLUÍDO', ENTR = 'AND · AGUARDA DESBLOQ ENTR · CONCLUÍDO';
const QUALI = 'Benefício bloqueado devido à transferência de benefício';
const PADRAO_DESB = 'Oi! Segue o passo a passo para realizar o desbloqueio do seu benefício no Meu INSS 👇';

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const iso = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
const NUM = id => '9800' + String(10000 + id);
const FONE = id => '55119' + String(70000000 + id);
const CONV = 'aaaaaaaaaaaaaaaaaaaa0892';
const msg = (autor, t, tx) => ({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
// o.obs = observações do banco [{ t, tx }] · o.status/o.tStatus = status da ficha · o.conv = false → sem conversa aberta no Zap · o.ms = mensagens da conversa
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 }; AGORA = o.agora || T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ B1223: '0', /* o texto novo do TBM está em teste_b1223 */ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste892/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} } }, o.env || {});
  const S = { ag: [], zap: [], notas: [], etq: [], valor: o.valor || 1500, ids: o.ids || [77], obs: o.obs || [], status: o.status || '', tStatus: o.tStatus || (T0 - 6 * DIA), banco: o.banco || 'Banco C6', produto: o.produto || 'Novo', ddb: o.ddb || '2020-05-10', conv: o.conv === false ? null : { _id: CONV, isFechado: false, chatId: FONE(77), sessionId: 's892', pushName: 'Cliente Teste' }, ms: o.ms || [] };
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
      if (/\/proposals\/(\d+)\/observations/.test(u)) return R({ data: S.obs.map(x => ({ text: x.tx, source: x.src || 'API', created_at: new DataReal(x.t).toISOString() })) });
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
const liga = async env => { await W.WORKER892.fetch(new Request('https://nuvem.teste/'), env || {}, { waitUntil() {} }); };   // a entrada de verdade da nuvem guarda o ambiente (chave B892) para as funções sem env

// ═════════ A. "averbadora" não é "averbado" (a classificação do retorno) ═════════
await liga({});
const fz = tx => (W.evoFase(tx) || [])[0] || null;
T('A01 o aviso da averbadora fora da grade horária NÃO é fase nenhuma', fz(AVISO) === null, fz(AVISO));
T('A02 as duas variantes ("Crítica retornada…" e "Solicitação de Autorização de Portabilidade…") também não', fz(AVISO2) === null && fz(AVISO3) === null, [fz(AVISO2), fz(AVISO3)]);
T('A03 "averbador" (masculino) e em minúsculas: também não', fz('erro ao consultar o averbador') === null && fz(AVISO.toLowerCase()) === null);
T('A04 AVERBADO / AVERBADA / AVERBADOS continuam aprovado', fz('CONTRATO AVERBADO') === 'aprovado' && fz('Proposta averbada com sucesso') === 'aprovado' && fz('CONTRATOS AVERBADOS') === 'aprovado');
T('A05 aviso da averbadora junto com AVERBADO de verdade: aprovado', fz(AVISO + ' CONTRATO AVERBADO') === 'aprovado');
T('A06 aviso da averbadora junto com outra palavra de aprovação: aprovado (como era)', fz('Proposta aprovada. ' + AVISO) === 'aprovado' && fz('INCONSISTENCIA DATAPREV - AUTORIZADO · ' + AVISO) === 'aprovado');
T('A07 aviso da averbadora junto com benefício bloqueado: vale o desbloqueio', fz('266 - BENEFÍCIO BLOQUEADO · ' + AVISO) === 'desbloqueio');
T('A08 o resto da lista de aprovado não mudou', fz('INCONSISTENCIA DATAPREV - AUTORIZADO') === 'aprovado' && fz('AND · AGUARDA DESBLOQ ENTR · CONCLUÍDO') === 'aprovado' && fz('CLIENTE ENTRANTE') === 'aprovado' && fz('PROPOSTA INTEGRADA') === 'aprovado' && fz('APROVADA') === 'aprovado');
T('A09 reprovada continua não sendo aprovado', fz('PROPOSTA REPROVADA') === null && fz('NÃO APROVADA') === null);
T('A10 as outras fases não mudaram', fz('AGUARDANDO ANUÊNCIA DO CLIENTE') === 'anuencia' && fz('266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO') === 'desbloqueio' && fz('PENDENTE DOCUMENTOS') === 'documento' && fz('TED DEVOLVIDA') === 'conta' && fz('AND · AVERBE JA · CONCLUÍDO') === 'desbloqueio' && fz('Não existem configurações de situação de esteira para o processo, Proposta Aprovada.') === null && fz('Benefício bloqueado durante o processo de concessão') === 'aprovado' && fz('Cliente concedeu a anuência ao contrato') === null);
T('A11 soAvb892 reconhece só o aviso puro', W.soAvb892(AVISO) === true && W.soAvb892(AVISO2) === true && W.soAvb892('CONTRATO AVERBADO') === false && W.soAvb892('266 - BENEFÍCIO BLOQUEADO · ' + AVISO) === false && W.soAvb892('CONSULTA MARGEM') === false && W.soAvb892('') === false);
T('A12 o texto do C6 com TBM continua "desbloqueio" na classificação pura (quem troca para "tbm" é a evolução)', fz(TBM) === 'desbloqueio' && fz(SEG) === 'desbloqueio' && fz(DADOS) === 'desbloqueio');
await liga({ B892: '0' });
T('A13 B892 = 0 (como era): o aviso da averbadora vira APROVADO — o defeito', fz(AVISO) === 'aprovado' && fz(AVISO2) === 'aprovado' && fz(AVISO3) === 'aprovado');
T('A14 B892 = 0: soAvb892 não reconhece nada (a correção fica desligada)', W.soAvb892(AVISO) === false);
await W.WORKER892.queue({ messages: [] }, {}, { waitUntil() {} });
T('A15 a entrada da FILA também guarda o ambiente (volta a valer a chave ligada)', fz(AVISO) === null);
await W.anuWaVarre({ ANU_WA: '0', B892: '0' }); T('A16 o radar guarda o ambiente', fz(AVISO) === 'aprovado');
await W.evoUm(mundo({ obs: [] }).env, 77); T('A17 a evolução guarda o ambiente', fz(AVISO) === null);
T('A18 as três entradas da nuvem guardam o ambiente', /async scheduled\(ev, env, ctx\) \{ ENV892 = env;/.test(SRC) && /async queue\(batch, env, ctx\) \{ ENV892 = env;/.test(SRC) && /async fetch\(req, env, ctx\) \{ ENV892 = env;/.test(SRC));
T('A19 b892On: chave do env recebido vale mais que a guardada', W.b892On({ B892: '0' }) === false && W.b892On({}) === true && W.b892On({ B892: '1' }) === true);
await liga({});

// ═════════ B. tbm892: vale o retorno MAIS NOVO que diz o tipo do bloqueio ═════════
const r = (h, tx) => ({ t: T0 - h * H, tx });
T('B01 "Tipo de bloqueio: 2 - Bloqueado por TBM" → TBM', W.tbm892([r(1, TBM)]) === true);
T('B02 "transferência de benefício" / "transferência do benefício" → TBM', W.tbm892([r(1, QUALI)]) === true && W.tbm892([r(1, 'Bloqueado por transferência do benefício')]) === true && W.tbm892([r(1, 'BLOQUEADO - TRANSFERENCIA DE BENEFICIO')]) === true);
T('B03 retorno mais novo sem tipo (consulta de margem, aviso da averbadora, dados do benefício) não desfaz o TBM', W.tbm892([r(1, MARG), r(2, AVISO), r(3, DADOS), r(20, TBM)]) === true);
T('B04 retorno MAIS NOVO dizendo "1 - Bloqueado pelo segurado" → não é mais TBM', W.tbm892([r(1, SEG), r(20, TBM)]) === false);
T('B05 retorno mais novo "0 - Sem bloqueio" ou "3 - Bloqueado na concessão" → não é TBM', W.tbm892([r(1, SEMBLOQ), r(20, TBM)]) === false && W.tbm892([r(1, CONC), r(20, TBM)]) === false);
T('B06 TBM mais novo que "bloqueado pelo segurado" → TBM', W.tbm892([r(1, TBM), r(20, SEG)]) === true);
T('B07 a ordem da lista não importa (vale a data)', W.tbm892([r(20, SEG), r(1, TBM)]) === true && W.tbm892([r(20, TBM), r(1, SEG)]) === false);
T('B08 sem tipo nenhum, lista vazia, lixo → não', W.tbm892([r(1, DADOS), r(2, SEG.replace(/Tipo de bloqueio: [^N]+/, ''))]) === false && W.tbm892([]) === false && W.tbm892(null) === false && W.tbm892([null, {}, { t: 1 }]) === false);
T('B09 "TBM" só como palavra inteira', W.tbm892([r(1, 'CODIGO XTBMZ 12')]) === false && W.tbm892([r(1, 'bloqueado por tbm')]) === true);

// ═════════ C. evoTbm892: quando a fase vira "tbm" ═════════
const DESB = W.EVO_FASES.find(f => f[0] === 'desbloqueio'), ANU = W.EVO_FASES.find(f => f[0] === 'anuencia');
const et = (f0, top, R, env) => (W.evoTbm892(env || {}, f0, top, R) || [])[0] || null;
T('C01 fase desbloqueio + banco dizendo TBM → tbm', et(DESB, r(1, TBM), [r(1, TBM)]) === 'tbm');
T('C02 fase desbloqueio pelo texto de dados do benefício + TBM de ontem → tbm', et(DESB, r(1, DADOS), [r(1, DADOS), r(20, TBM)]) === 'tbm');
T('C03 sem fase, mas o topo é o "AG DESBLOQ BNF" do C6 e o banco disse TBM → tbm', et(null, r(1, BNF), [r(1, BNF), r(4, TBM)]) === 'tbm' && et(null, r(1, 'AGUARDA DESBLOQ BNF'), [r(4, TBM)]) === 'tbm');
T('C04 sem fase e topo neutro (consulta de margem) → nada (a fase guardada continua)', et(null, r(1, MARG), [r(1, MARG), r(4, TBM)]) === null);
T('C05 "DESBLOQ ENTR" (benefício novo) nunca vira tbm', et(null, r(1, ENTR), [r(1, ENTR), r(4, TBM)]) === null && et(null, r(1, 'AND · AG DESBLOQ BNF ENTR · CONCLUÍDO'), [r(4, TBM)]) === null);
T('C06 outra fase (anuência) com TBM antigo na lista → não mexe', et(ANU, r(1, 'AGUARDANDO ANUÊNCIA'), [r(1, 'AGUARDANDO ANUÊNCIA'), r(30, TBM)]) === null);
T('C07 desbloqueio sem TBM (bloqueado pelo segurado) → não mexe', et(DESB, r(1, SEG), [r(1, SEG)]) === null && et(DESB, r(1, SEG), [r(1, SEG), r(30, TBM)]) === null);
T('C08 B892 = 0 → não mexe', et(DESB, r(1, TBM), [r(1, TBM)], { B892: '0' }) === null);
T('C09 sem topo → nada', W.evoTbm892({}, DESB, null, [r(1, TBM)]) === null);
const ACAO = W.EVO_TBM892[2];
T('C10 a tarefa do TBM: não mandar desbloqueio, 135 só para saber o prazo, não afirmar prazo nosso', /NÃO mandar desbloqueio/.test(ACAO) && /ligar no 135 só para saber quando o bloqueio termina e avisar aqui/.test(ACAO) && /não afirmar prazo nosso/.test(ACAO) && /A proposta segue aprovada/.test(ACAO) && /situação 07/.test(ACAO));
T('C10b o essencial (não mandar + 135 + avisar aqui) cabe nas primeiras 140 letras — o motivo do agente é cortado em 400 (B883)', /NÃO mandar desbloqueio; orientar a ligar no 135 só para saber quando o bloqueio termina e avisar aqui/.test(ACAO.slice(0, 140)), ACAO.slice(0, 140));
T('C11 a tarefa do TBM não manda mandar o padrão nem aciona outros gatilhos da nuvem', !/mandar o DESBLOQUEIO padrão/.test(ACAO) && !/c[óo]digo\s*(DES|ANU|ASS|VID)\b/i.test(ACAO) && !/PEDIDO À NUVEM|\bPENDENTE\b|STEFANY:/.test(ACAO) && !/'/.test(ACAO));

// ═════════ D. a evolução da proposta com TBM (o caso real) ═════════
let M = mundo({ obs: [{ t: T0 - 10 * MIN, tx: TBM }, { t: T0 - 12 * MIN, tx: DADOS }] }); await W.evoUm(M.env, 77);
T('D01 caso real: "Benefício Bloqueado … Tipo de bloqueio: 2 - Bloqueado por TBM" → fase tbm (não desbloqueio)', M.fase() === 'tbm', { f: M.chave(), r: M.reg().slice(-3) });
T('D02 o agente é chamado 1 vez', M.evos().length === 1 && /: tbm \(/.test(M.evos()[0]) && M.S.ag.length === 1, { e: M.evos(), n: M.S.ag.length });
T('D03 com a tarefa do TBM (135 só para saber o prazo), não a do desbloqueio padrão', /Ação: TBM \(troca de banco do benefício\): NÃO mandar desbloqueio; orientar a ligar no 135 só para saber quando o bloqueio termina e avisar aqui/.test(M.S.ag[0] || '') && !/mandar o DESBLOQUEIO padrão/.test(M.S.ag[0] || '') && /STATUS NOVO NO BANCO: C6 nº 980010077/.test(M.S.ag[0] || ''), String(M.S.ag[0] || '').slice(0, 700));
T('D04 sem régua de desbloqueio e sem etiqueta de "aguardando desbloqueio"', M.regua().length === 0 && !M.S.etq.some(b => JSON.stringify(b).includes('6b231bbdd5b055e7100b9092')), { r: M.regua(), e: M.S.etq });
T('D05 nada vai direto ao cliente', M.S.zap.length === 0, M.S.zap);
T('D06 marca do TBM gravada para o telefone (7 dias) e contador', !!M.linha('tbm892:' + FONE(77)) && M.linha('tbm892:' + FONE(77)).exp - AGORA > 6 * DIA && M.cnt('b892_tbm') === 1, M.linha('tbm892:' + FONE(77)));
anda(5); await W.evoUm(M.env, 77); anda(5); await W.evoUm(M.env, 77);
T('D07 nas voltas seguintes: mesma fase, agente não chamado de novo', M.fase() === 'tbm' && M.evos().length === 1 && M.S.ag.length === 1, M.evos());
// o vai e volta de um dia inteiro: consulta de margem, aviso da averbadora à noite, dados do benefício e TBM de manhã
M.poeLt(77, MARG, AGORA + 2 * MIN); anda(5); await W.evoUm(M.env, 77);
T('D08 esteira volta para "consulta de margem": continua tbm, sem chamada', M.fase() === 'tbm' && M.evos().length === 1, M.chave());
M.S.obs.unshift({ t: AGORA + 4 * H, tx: AVISO }); anda(4 * 60 + 5); await W.evoUm(M.env, 77);
T('D09 22h, aviso da averbadora: continua tbm, sem chamada (antes virava "aprovado")', M.fase() === 'tbm' && M.evos().length === 1 && M.S.ag.length === 1, M.chave());
M.poeLt(77, BNF, AGORA + 9 * H); M.S.obs.unshift({ t: AGORA + 9 * H + 30 * 1000, tx: DADOS }); anda(9 * 60 + 2); await W.evoUm(M.env, 77);
T('D10 de manhã, "Benefício bloqueado para empréstimo: Sim" sem o tipo (o TBM é o de ontem): continua tbm, sem chamada', M.fase() === 'tbm' && M.evos().length === 1, M.chave());
M.S.obs.unshift({ t: AGORA + 60 * 1000, tx: TBM }); anda(3); await W.evoUm(M.env, 77);
T('D11 2 min depois o banco repete o TBM: continua tbm, sem chamada — o dia inteiro custou 1 chamada', M.fase() === 'tbm' && M.evos().length === 1 && M.S.ag.length === 1, M.evos());
M = mundo({ banco: 'Quali Banking', valor: 123456.78, obs: [{ t: T0 - 30 * H, tx: TBM }] }); M.poe('evo_77', 'documento|' + (T0 - 40 * H), 20 * DIA); await W.evoUm(M.env, 77);
T('D11b pior caso do corte de 400 letras (banco de nome comprido, valor alto, retorno de ontem): o essencial da tarefa do TBM chega inteiro ao agente', M.S.ag.length === 1 && /de 22\/12\)\. Ação: TBM \(troca de banco do benefício\): NÃO mandar desbloqueio; orientar a ligar no 135 só para saber quando o bloqueio termina e avisar aqui/.test(M.S.ag[0]), String(M.S.ag[0] || '').slice(0, 520));
// B892 = 0: o defeito
M = mundo({ env: { B892: '0' }, obs: [{ t: T0 - 10 * MIN, tx: TBM }] }); await W.evoUm(M.env, 77);
T('D12 B892 = 0 (como era): fase desbloqueio, tarefa "mandar o DESBLOQUEIO padrão", régua criada', M.fase() === 'desbloqueio' && M.S.ag.length === 1 && /mandar o DESBLOQUEIO padrão/.test(M.S.ag[0]) && M.regua().length === 1 && M.regua()[0].fase === 'desbloqueio' && !M.linha('tbm892:' + FONE(77)), { f: M.chave(), a: String(M.S.ag[0] || '').slice(0, 300), r: M.regua() });
// a orientação do 135 já saiu
M = mundo({ obs: [{ t: T0 - 10 * MIN, tx: TBM }], ms: [msg('usuario', T0 - 26 * H, 'e agora?'), msg('atendente', T0 - 2 * H, 'Quem informa a data certa em que esse bloqueio termina é o próprio INSS: é só ligar no *135* e perguntar quando acaba o prazo')] }); await W.evoUm(M.env, 77);
T('D13 mensagem nossa com o 135 nos últimos 3 dias → fase tbm gravada e agente NÃO chamado', M.fase() === 'tbm' && M.S.ag.length === 0 && M.evos().length === 0 && M.reg().some(l => /EVOLUÇÃO tbm: a mensagem desse passo já saiu/.test(l)), M.reg().slice(-3));
M = mundo({ obs: [{ t: T0 - 10 * MIN, tx: TBM }], ms: [msg('usuario', T0 - 2 * H, 'liguei no 135 e nada'), msg('comentario', T0 - 1 * H, 'nota: orientar 135')] }); await W.evoUm(M.env, 77);
T('D14 "135" dito pelo CLIENTE ou só em nota interna não conta como orientação dada → agente chamado', M.S.ag.length === 1, M.reg().slice(-3));
M = mundo({ obs: [{ t: T0 - 10 * MIN, tx: TBM }], ms: [msg('atendente', T0 - 80 * H, 'ligar no 135')] }); await W.evoUm(M.env, 77);
T('D15 orientação de mais de 3 dias atrás não conta', M.S.ag.length === 1);
M = mundo({ obs: [{ t: T0 - 10 * MIN, tx: TBM }], ms: [msg('atendente', T0 - 2 * H, 'A parcela fica em R$ 135,00 por mês'), msg('atendente', T0 - 1 * H, 'O bloqueio é por causa da troca de banco do benefício.')] }); await W.evoUm(M.env, 77);
T('D15b um "135" solto (valor) ou a explicação sem o 135 não contam como orientação dada → agente chamado', M.S.ag.length === 1, M.reg().slice(-2));
for (const fr of ['Ligue para o 135 e pergunte a data', 'É só ligar no 135', 'pode ligar para a Central 135 do INSS', 'pelo telefone 135 eles informam', 'ligando no número 135']) { M = mundo({ obs: [{ t: T0 - 10 * MIN, tx: TBM }], ms: [msg('atendente', T0 - 2 * H, fr)] }); await W.evoUm(M.env, 77); T('D15c orientação já dada ("' + fr + '") → não chama', M.S.ag.length === 0 && M.fase() === 'tbm', M.reg().slice(-2)); }
// o status "AG DESBLOQ BNF" do C6 com o TBM nas observações (o teste da B844)
M = mundo({ obs: [{ t: T0 - 5 * H, tx: 'Proposta assinada' }, { t: T0 - 4 * H, tx: TBM }] }); M.poeLt(77, BNF, T0 - 20 * MIN); await W.evoUm(M.env, 77);
T('D16 topo = "AG DESBLOQ BNF" da esteira e o banco já disse TBM → fase tbm e 1 chamada com a tarefa do TBM', M.fase() === 'tbm' && M.S.ag.length === 1 && /Ação: TBM \(troca de banco/.test(M.S.ag[0]), { f: M.chave(), r: M.reg().slice(-2) });
// o TBM acaba
M = mundo({ obs: [{ t: T0 - 20 * H, tx: TBM }] }); AGORA = T0 - 19 * H; await W.evoUm(M.env, 77); AGORA = T0; M.S.obs.unshift({ t: T0 - 5 * MIN, tx: SEG }); globalThis.__nc822 = { t: 0, n: 0 }; await W.evoUm(M.env, 77);
T('D17 o banco passa a dizer "1 - Bloqueado pelo segurado" → fase desbloqueio e o agente recebe o desbloqueio padrão', M.fase() === 'desbloqueio' && M.S.ag.length === 2 && /mandar o DESBLOQUEIO padrão/.test(M.S.ag[1]) && M.regua().length === 1, { f: M.chave(), n: M.S.ag.length, r: M.regua() });
M = mundo({ obs: [{ t: T0 - 20 * H, tx: TBM }] }); AGORA = T0 - 19 * H; await W.evoUm(M.env, 77); AGORA = T0; M.S.obs.unshift({ t: T0 - 5 * MIN, tx: 'CONTRATO AVERBADO' }, { t: T0 - 6 * MIN, tx: SEMBLOQ }); globalThis.__nc822 = { t: 0, n: 0 }; await W.evoUm(M.env, 77);
T('D18 o bloqueio some e o contrato averba → fase aprovado e retorno de aprovado', M.fase() === 'aprovado' && M.S.ag.length === 2 && /retorno de APROVADO/.test(M.S.ag[1]), { f: M.chave(), n: M.S.ag.length });
// outros bancos e o que não pode mudar
M = mundo({ banco: 'Quali Banking', obs: [{ t: T0 - 10 * MIN, tx: QUALI }] }); await W.evoUm(M.env, 77);
T('D19 outro banco escrevendo "bloqueado devido à transferência de benefício" → tbm', M.fase() === 'tbm' && M.S.ag.length === 1 && /Ação: TBM \(troca de banco/.test(M.S.ag[0]), M.chave());
M = mundo({ obs: [{ t: T0 - 10 * MIN, tx: SEG }] }); await W.evoUm(M.env, 77);
T('D20 bloqueado pelo segurado (o cliente resolve): tudo como sempre — desbloqueio, tarefa padrão, régua', M.fase() === 'desbloqueio' && M.S.ag.length === 1 && /mandar o DESBLOQUEIO padrão/.test(M.S.ag[0]) && M.regua().length === 1 && !M.linha('tbm892:' + FONE(77)) && M.cnt('b892_tbm') === 0, M.chave());
M = mundo({ obs: [{ t: T0 - 10 * MIN, tx: '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO' }], banco: 'FACTA' }); await W.evoUm(M.env, 77);
T('D21 FACTA 266 sem tipo de bloqueio: desbloqueio como sempre', M.fase() === 'desbloqueio' && M.S.ag.length === 1 && /mandar o DESBLOQUEIO padrão/.test(M.S.ag[0]));
{ const a = mundo({ obs: [{ t: T0 - 10 * MIN, tx: CONC }] }); await W.evoUm(a.env, 77); const fa = a.fase(), na = a.S.ag.length; const b = mundo({ env: { B892: '0' }, obs: [{ t: T0 - 10 * MIN, tx: CONC }] }); await W.evoUm(b.env, 77);
  T('D22 "3 - Bloqueado na concessão" (benefício novo): igual com a chave ligada e desligada — este conserto não mexe nisso', fa === b.fase() && na === b.S.ag.length && fa !== 'tbm', { ligada: fa, desligada: b.fase() }); }
M = mundo({ obs: [{ t: T0 - 30 * H, tx: TBM }] }); await W.evoUm(M.env, 77);
T('D23 proposta vista pela 1ª vez com retorno de mais de 24 h: grava a fase tbm e não chama (guarda que já existia)', M.fase() === 'tbm' && M.S.ag.length === 0);
M = mundo({ conv: false, obs: [{ t: T0 - 10 * MIN, tx: TBM }] }); await W.evoUm(M.env, 77);
T('D24 sem conversa aberta no Zap: fase tbm gravada, nada vai ao cliente e nenhuma régua', M.fase() === 'tbm' && M.S.zap.length === 0 && M.regua().length === 0, M.reg().slice(-2));

// ═════════ E. a evolução da proposta com o aviso da averbadora ═════════
M = mundo({ obs: [{ t: T0 - 10 * H, tx: SEG }] }); AGORA = T0 - 9 * H; await W.evoUm(M.env, 77);
T('E01 partida: bloqueado pelo segurado → desbloqueio, 1 chamada', M.fase() === 'desbloqueio' && M.S.ag.length === 1);
AGORA = T0; M.S.obs.unshift({ t: T0 - 5 * MIN, tx: AVISO }); globalThis.__nc822 = { t: 0, n: 0 }; await W.evoUm(M.env, 77);
T('E02 chega o aviso da averbadora: a fase CONTINUA desbloqueio e ninguém é chamado', M.fase() === 'desbloqueio' && M.chave() === 'desbloqueio|' + (T0 - 5 * MIN) && M.S.ag.length === 1 && M.evos().length === 1, { f: M.chave(), e: M.evos() });
T('E03 sem etiqueta de aprovação e contador do aviso neutro', !M.linha('etqj_77') && M.cnt('b892_avb') === 1 && M.cnt('b892_cura') === 0, { c: M.cnt('b892_avb') });
anda(5); await W.evoUm(M.env, 77); T('E04 volta seguinte igual: nada muda, o contador não repete', M.S.ag.length === 1 && M.cnt('b892_avb') === 1);
M.S.obs.unshift({ t: AGORA + 9 * H, tx: SEG }); anda(9 * 60 + 5); await W.evoUm(M.env, 77);
T('E05 de manhã o banco repete o bloqueio: mesma fase, agente NÃO chamado de novo (antes: 3 chamadas no vai e volta)', M.fase() === 'desbloqueio' && M.S.ag.length === 1 && M.evos().length === 1, M.evos());
M.S.obs.unshift({ t: AGORA + 2 * H, tx: 'CONTRATO AVERBADO' }); anda(2 * 60 + 5); await W.evoUm(M.env, 77);
T('E06 a aprovação de verdade muda a fase e chama o agente', M.fase() === 'aprovado' && M.S.ag.length === 2 && /retorno de APROVADO/.test(M.S.ag[1]), M.chave());
// o defeito, com a chave desligada
M = mundo({ env: { B892: '0' }, obs: [{ t: T0 - 10 * H, tx: SEG }] }); AGORA = T0 - 9 * H; await W.evoUm(M.env, 77); AGORA = T0; M.S.obs.unshift({ t: T0 - 5 * MIN, tx: AVISO }); globalThis.__nc822 = { t: 0, n: 0 }; await W.evoUm(M.env, 77);
T('E07 B892 = 0 → o defeito: o aviso vira fase APROVADO e o agente é chamado para "dar o retorno de APROVADO"', M.fase() === 'aprovado' && M.S.ag.length === 2 && /retorno de APROVADO/.test(M.S.ag[1]), { f: M.chave(), n: M.S.ag.length });
M.S.obs.unshift({ t: AGORA + 9 * H, tx: SEG }); anda(9 * 60 + 5); await W.evoUm(M.env, 77);
T('E08 B892 = 0 → de manhã volta para desbloqueio (o vai e volta) e a régua é religada', M.fase() === 'desbloqueio' && M.reg().some(l => /EVOLUÇÃO desbloqueio: a mensagem desse passo já saiu|EVOLUÇÃO .*desbloqueio .*→ agente chamado/.test(l)), M.reg().slice(-3));
for (const [n, av] of [['E09', AVISO2], ['E10', AVISO3]]) { M = mundo({ obs: [{ t: T0 - 10 * H, tx: SEG }] }); AGORA = T0 - 9 * H; await W.evoUm(M.env, 77); AGORA = T0; M.S.obs.unshift({ t: T0 - 5 * MIN, tx: av }); globalThis.__nc822 = { t: 0, n: 0 }; await W.evoUm(M.env, 77); T(n + ' variante do aviso: fase continua desbloqueio, sem chamada', M.fase() === 'desbloqueio' && M.S.ag.length === 1, M.chave()); }
M = mundo({ obs: [{ t: T0 - 5 * MIN, tx: AVISO }] }); await W.evoUm(M.env, 77);
T('E11 proposta vista pela 1ª vez já com o aviso no topo: fase "outra", ninguém chamado', M.fase() === 'outra' && M.S.ag.length === 0, M.chave());

// ───── a fase "aprovado" que já ficou guardada por causa do aviso se corrige sozinha ─────
const tAv = T0 - 10 * H;
M = mundo({ obs: [{ t: tAv, tx: AVISO }, { t: T0 - 20 * H, tx: SEG }] }); M.poe('evo_77', 'aprovado|' + tAv, 20 * DIA); await W.evoUm(M.env, 77);
T('E12 guardado "aprovado|<hora do aviso>" e antes dele o banco pedia desbloqueio → corrige para desbloqueio', M.chave() === 'desbloqueio|' + tAv, M.chave());
T('E13 a correção NÃO chama o agente, conta e deixa registro', M.S.ag.length === 0 && M.evos().length === 0 && M.cnt('b892_cura') === 1 && M.reg().some(l => /B892 a fase "aprovado" guardada vinha do aviso "averbadora fora da grade horária".*corrigida para "desbloqueio", sem chamar o agente/.test(l)), M.reg().slice(-2));
M.S.obs.unshift({ t: AGORA + 2 * H, tx: SEG }); anda(2 * 60 + 5); await W.evoUm(M.env, 77);
T('E14 depois da correção, o bloqueio repetido de manhã não chama ninguém', M.fase() === 'desbloqueio' && M.S.ag.length === 0);
M.S.obs.unshift({ t: AGORA + 2 * H, tx: 'CONTRATO AVERBADO' }); anda(2 * 60 + 5); await W.evoUm(M.env, 77);
T('E15 e a aprovação de verdade NÃO é mais engolida: fase aprovado, agente chamado', M.fase() === 'aprovado' && M.S.ag.length === 1 && /retorno de APROVADO/.test(M.S.ag[0]), M.chave());
{ const m0 = mundo({ env: { B892: '0' }, obs: [{ t: tAv, tx: AVISO }, { t: T0 - 20 * H, tx: SEG }] }); m0.poe('evo_77', 'aprovado|' + tAv, 20 * DIA); await W.evoUm(m0.env, 77); m0.S.obs.unshift({ t: AGORA + 2 * H, tx: 'CONTRATO AVERBADO' }); anda(2 * 60 + 5); await W.evoUm(m0.env, 77);
  T('E16 B892 = 0 → o defeito: a aprovação de verdade chega e NINGUÉM é chamado (a fase já estava "aprovado")', m0.fase() === 'aprovado' && m0.S.ag.length === 0 && m0.cnt('b892_cura') === 0, { f: m0.chave(), n: m0.S.ag.length }); }
M = mundo({ obs: [{ t: tAv, tx: AVISO }, { t: T0 - 20 * H, tx: SEG }] }); M.poeLt(77, MARG, T0 - 9 * H); M.poe('evo_77', 'aprovado|' + (T0 - 9 * H), 20 * DIA); await W.evoUm(M.env, 77);
T('E17 o "aprovado" foi carregado por um retorno neutro depois do aviso (consulta de margem) → corrige também', M.chave() === 'desbloqueio|' + (T0 - 9 * H) && M.S.ag.length === 0 && M.cnt('b892_cura') === 1, M.chave());
M = mundo({ obs: [{ t: tAv, tx: AVISO }, { t: T0 - 12 * H, tx: 'CONTRATO AVERBADO' }] }); M.poe('evo_77', 'aprovado|' + tAv, 20 * DIA); await W.evoUm(M.env, 77);
T('E18 aprovação de verdade ANTES do aviso: o "aprovado" guardado está certo → fica, sem registro de correção', M.chave() === 'aprovado|' + tAv && M.cnt('b892_cura') === 0 && M.S.ag.length === 0 && !M.reg().some(l => /B892 a fase/.test(l)), M.chave());
M = mundo({ obs: [{ t: T0 - 1 * H, tx: 'CONSULTA MARGEM' }, { t: T0 - 10 * H, tx: 'CONTRATO AVERBADO' }, { t: T0 - 20 * H, tx: AVISO }] }); M.poe('evo_77', 'aprovado|' + (T0 - 1 * H), 20 * DIA); await W.evoUm(M.env, 77);
T('E19 aprovação de verdade DEPOIS do aviso: fica aprovado, sem correção', M.fase() === 'aprovado' && M.cnt('b892_cura') === 0 && M.S.ag.length === 0, M.chave());
M = mundo({ obs: [{ t: tAv, tx: AVISO }, { t: T0 - 20 * H, tx: 'CONSULTA MARGEM' }] }); M.poe('evo_77', 'aprovado|' + tAv, 20 * DIA); await W.evoUm(M.env, 77);
T('E20 nada com fase antes do aviso → corrige para "outra"', M.chave() === 'outra|' + tAv && M.cnt('b892_cura') === 1 && M.S.ag.length === 0, M.chave());
M = mundo({ obs: [{ t: tAv, tx: AVISO }, { t: T0 - 20 * H, tx: TBM }] }); M.poe('evo_77', 'aprovado|' + tAv, 20 * DIA); await W.evoUm(M.env, 77);
T('E21 antes do aviso o banco dizia TBM → corrige para "tbm"', M.chave() === 'tbm|' + tAv && M.S.ag.length === 0, M.chave());
M = mundo({ obs: [{ t: T0 - 5 * MIN, tx: 'CONSULTA MARGEM' }, { t: T0 - 10 * H, tx: 'CONTRATO AVERBADO' }] }); M.poe('evo_77', 'aprovado|' + (T0 - 10 * H), 20 * DIA); await W.evoUm(M.env, 77);
T('E22 sem aviso nenhum na história: o "aprovado" guardado continua (a regra do neutro não mudou)', M.chave() === 'aprovado|' + (T0 - 5 * MIN) && M.cnt('b892_cura') === 0, M.chave());
M = mundo({ obs: [{ t: tAv, tx: AVISO }, { t: T0 - 20 * H, tx: SEG }] }); M.poe('evo_77', 'aprovado|coisa', 20 * DIA); await W.evoUm(M.env, 77);
T('E23 chave guardada com hora ilegível: não inventa correção', M.fase() === 'aprovado' && M.cnt('b892_cura') === 0, M.chave());

M = mundo({ obs: [{ t: T0 - 1 * H, tx: 'CONSULTA MARGEM' }, { t: T0 - 50 * H, tx: SEG }] }); M.poe('evo_77', 'aprovado|' + (T0 - 30 * H), 20 * DIA); await W.evoUm(M.env, 77);
T('E24 "aprovado" guardado por um retorno que já saiu da lista (o mais novo com fase até aquela hora NÃO é o aviso): não corrige', M.fase() === 'aprovado' && M.cnt('b892_cura') === 0 && !M.reg().some(l => /B892 a fase/.test(l)), M.chave());
M = mundo({ obs: [{ t: tAv, tx: AVISO }, { t: T0 - 12 * H, tx: 'CONTRATO AVERBADO' }] }); M.poeLt(77, MARG, T0 - 9 * H); M.poe('evo_77', 'aprovado|' + tAv, 20 * DIA); await W.evoUm(M.env, 77);
T('E25 aprovação de verdade antes do aviso e um neutro mais novo no topo: continua aprovado, SEM registro de correção', M.chave() === 'aprovado|' + (T0 - 9 * H) && M.cnt('b892_cura') === 0 && !M.reg().some(l => /B892 a fase/.test(l)) && M.S.ag.length === 0, { c: M.chave(), r: M.reg().slice(-2) });

// ═════════ F. a cobrança diária do desbloqueio (radar) ═════════
const horaR = Date.UTC(2026, 11, 23, 14, 0, 0);   // 11:00 de Brasília
const prepR = (o, faseG) => { const m = mundo(Object.assign({ conv: false, agora: horaR }, o)); AGORA = horaR; m.poe('evo_77', (faseG || 'desbloqueio') + '|' + (horaR - 5 * H), 20 * DIA); return m; };
M = prepR({ obs: [{ t: horaR - 4 * H, tx: TBM }, { t: horaR - 4 * H - 2 * MIN, tx: DADOS }] }); await W.anuWaVarre(M.env);
T('F01 caso real: fase guardada "desbloqueio" e o banco dizendo TBM → NADA vai para a fila do WhatsApp Web', M.fila().length === 0 && M.S.zap.length === 0, { f: M.fila(), r: M.reg().slice(-2) });
T('F02 marca o dia como "situação mudou" e registra o motivo (TBM)', !!M.marca() && /^situação mudou/.test(String(M.marca().v)) && M.reg().some(l => /NÃO entrou na fila — o banco informou bloqueio por TBM/.test(l)), { k: M.marca(), r: M.reg().slice(-2) });
T('F03 sem contador de cobrança e sem aviso LIGAR', !M.linha('desbwr_77') && !M.linha('lig755_77'));
M = prepR({ env: { B892: '0' }, obs: [{ t: horaR - 4 * H, tx: TBM }, { t: horaR - 4 * H - 2 * MIN, tx: DADOS }] }); await W.anuWaVarre(M.env);
T('F04 B892 = 0 → o defeito de 23/12: a cobrança "falta só desbloquear" entra na fila do WhatsApp Web para um TBM', M.fila().length === 1 && /^DESBWA_77_/.test(M.fila()[0].h) && /desbloquear o benefício para empréstimo/.test(M.fila()[0].texto), M.fila());
M = prepR({ obs: [{ t: horaR - 4 * H, tx: SEG }] }); await W.anuWaVarre(M.env);
T('F05 bloqueado pelo segurado: a cobrança sai como sempre', M.fila().length === 1 && /^DESBWA_77_/.test(M.fila()[0].h) && !!M.linha('desbwr_77'), { f: M.fila(), r: M.reg().slice(-2) });
M = prepR({ obs: [{ t: horaR - 1 * H, tx: SEG }, { t: horaR - 30 * H, tx: TBM }] }); await W.anuWaVarre(M.env);
T('F06 o TBM acabou (retorno mais novo: bloqueado pelo segurado) → a cobrança sai', M.fila().length === 1, { f: M.fila(), r: M.reg().slice(-2) });
M = prepR({ obs: [{ t: horaR - 4 * H, tx: TBM }] }, 'tbm'); await W.anuWaVarre(M.env);
T('F07 fase guardada "tbm": o radar nem olha a proposta (sem fila, sem marca do dia)', M.fila().length === 0 && !M.marca(), M.marca());
M = prepR({ banco: 'Quali Banking', obs: [{ t: horaR - 4 * H, tx: QUALI }] }); await W.anuWaVarre(M.env);
T('F08 "transferência de benefício" de outro banco: sem cobrança (já era assim)', M.fila().length === 0);
// o aviso da averbadora na cobrança diária
M = prepR({ obs: [{ t: horaR - 13 * H, tx: AVISO }, { t: horaR - 26 * H, tx: SEG }] }); await W.anuWaVarre(M.env);
T('F09 retorno mais novo = aviso da averbadora da noite: a cobrança do dia SAI (o banco ainda pede o desbloqueio)', M.fila().length === 1 && /^DESBWA_77_/.test(M.fila()[0].h), { f: M.fila(), k: M.marca(), r: M.reg().slice(-2) });
M = prepR({ env: { B892: '0' }, obs: [{ t: horaR - 13 * H, tx: AVISO }, { t: horaR - 26 * H, tx: SEG }] }); await W.anuWaVarre(M.env);
T('F10 B892 = 0 → o defeito: "o banco não pede mais o desbloqueio" e o cliente fica sem a cobrança do dia', M.fila().length === 0 && !!M.marca() && /^situação mudou/.test(String(M.marca().v)) && M.reg().some(l => /o banco não pede mais o desbloqueio .*averbadora/.test(l)), { k: M.marca(), r: M.reg().slice(-2) });
await liga({});
T('F11 a contagem de dias na fase atravessa o aviso (ele não corta mais a sequência)', W.faseDesde([{ t: 300, tx: SEG }, { t: 200, tx: AVISO }, { t: 100, tx: SEG }], 'desbloqueio') === 100);
await liga({ B892: '0' }); T('F12 B892 = 0: o aviso cortava a sequência (o prazo recomeçava toda noite)', W.faseDesde([{ t: 300, tx: SEG }, { t: 200, tx: AVISO }, { t: 100, tx: SEG }], 'desbloqueio') === 300); await liga({});
// pelo Zap (janela aberta, cliente calado há 3 h+): a mesma guarda
{ const ms0 = () => [msg('usuario', horaR - 4 * H, 'ok'), msg('atendente', horaR - 5 * H, 'Oi!')];
  let Z = prepR({ conv: true, ms: ms0(), obs: [{ t: horaR - 6 * H, tx: SEG }] }); await W.anuWaVarre(Z.env);
  T('F15 janela aberta e cliente calado, bloqueado pelo segurado: a cobrança do dia vai pelo Zap', Z.S.zap.some(z => /desbloqueio do benefício para empréstimo|desbloquear o benefício para empréstimo/.test(z)) && Z.fila().length === 0, { z: Z.S.zap, r: Z.reg().slice(-2) });
  Z = prepR({ conv: true, ms: ms0(), obs: [{ t: horaR - 6 * H, tx: TBM }] }); await W.anuWaVarre(Z.env);
  T('F16 a mesma situação com TBM: NADA vai pelo Zap nem para a fila', Z.S.zap.length === 0 && Z.fila().length === 0 && !!Z.marca() && /^situação mudou/.test(String(Z.marca().v)), { z: Z.S.zap, k: Z.marca() }); }
// a função da guarda, direto
const dC6 = { proposal: { bank: { name: 'Banco C6' }, product: { name: 'Novo' } }, benefit: { benefit_dispatch_date: '2020-05-10' } };
T('F13 desbWaPode757: TBM → motivo; segurado → pode; TBM antigo + segurado novo → pode', /TBM/.test(W.desbWaPode757({}, dC6, [{ t: 2, tx: TBM }], T0)) && W.desbWaPode757({}, dC6, [{ t: 2, tx: SEG }], T0) === '' && W.desbWaPode757({}, dC6, [{ t: 9, tx: SEG }, { t: 2, tx: TBM }], T0) === '');
T('F14 desbWaPode757 com B892 = 0: TBM passava (o defeito)', W.desbWaPode757({ B892: '0' }, dC6, [{ t: 2, tx: TBM }], T0) === '');

// ═════════ G. a régua da fase final ═════════
const horaG = Date.UTC(2026, 11, 23, 17, 0, 0);   // 14:00 de Brasília
const prepG = (o = {}) => { const m = mundo({ agora: horaG, env: o.env, ms: [msg('atendente', horaG - 40 * MIN, o.padrao || PADRAO_DESB)] }); m.poe('rff:' + FONE(77), { fone: FONE(77), conv: CONV, sid: 's892', h: '', nm: 'Cliente', fase: o.fase === undefined ? 'desbloqueio' : o.fase, desde: 0, cria: horaG - 45 * MIN, prox: horaG - MIN, passo: 0 }, 4 * DIA); if (o.tbm) m.poe('tbm892:' + FONE(77), String(horaG - 10 * MIN), 7 * DIA); return m; };
M = prepG(); await W.rffRoda(M.env);
T('G01 sem marca de TBM: a régua cobra o desbloqueio depois de 30 min (como sempre)', M.S.zap.length === 1 && /desbloqueio no Meu INSS/.test(M.S.zap[0]), { z: M.S.zap, r: M.reg().slice(-2), g: M.regua() });
M = prepG({ tbm: 1 }); await W.rffRoda(M.env);
T('G02 com a marca de TBM: a régua NÃO cobra e encerra sem alarme', M.S.zap.length === 0 && /bloqueio por TBM \(B892\)/.test(String((M.regua()[0] || {}).fim || '')) && M.falhas().length === 0 && M.reg().some(l => /RÉGUA FASE FINAL desbloqueio: encerrada — bloqueio por TBM/.test(l)), { z: M.S.zap, g: M.regua(), r: M.reg().slice(-2) });
M = prepG({ tbm: 1, env: { B892: '0' } }); await W.rffRoda(M.env);
T('G03 B892 = 0: a marca não vale e a cobrança sai (como era)', M.S.zap.length === 1);
M = prepG({ tbm: 1, fase: '' }); await W.rffRoda(M.env);
T('G04 régua sem fase definida + marca de TBM: também encerra sem cobrar', M.S.zap.length === 0 && /TBM/.test(String((M.regua()[0] || {}).fim || '')));
M = prepG({ tbm: 1, fase: 'anuencia', padrao: 'Oi! Faça a confirmação do empréstimo no Meu INSS 👇' }); await W.rffRoda(M.env);
T('G05 régua de ANUÊNCIA não é tocada pela marca de TBM', M.S.zap.length === 1 && /confirmar o empréstimo|confirma/i.test(M.S.zap[0]) && !/TBM/.test(String((M.regua()[0] || {}).fim || '')), { z: M.S.zap, g: M.regua() });
M = prepG(); M.poe('tbm892:' + FONE(77), String(horaG - 8 * DIA), -DIA); await W.rffRoda(M.env);
T('G06 marca de TBM vencida não vale', M.S.zap.length === 1);
T('G07 tbmTem892 / tbmMarca892', (await (async () => { const m = mundo({}); const a = await W.tbmTem892(m.env, FONE(77)); await W.tbmMarca892(m.env, '11 97000-0077', AGORA); const b = await W.tbmTem892(m.env, FONE(77)); const c = await W.tbmTem892(Object.assign({}, m.env, { B892: '0' }), FONE(77)); await W.tbmMarca892(m.env, '123', AGORA); return a === false && b === true && c === false && !m.linha('tbm892:55123'); })()) === true);

console.log(`B892: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
