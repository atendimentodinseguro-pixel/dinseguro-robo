// Teste do B1223 — bloqueio por TBM (troca do banco do benefício): a tarefa do agente agora é TENTAR o desbloqueio na hora, com o vídeo; o 135 fica para quando o INSS não deixar.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1223.mjs   (WORKER=<arquivo> testa outra cópia). Código REAL da nuvem, banco e internet de mentira, dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 18, 0, 0);   // quarta 23/12/2026, 15:00 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1223_teste.mjs', SRC.replace('export default {', 'const WORKER892 = {') + '\nexport const TX20 = typeof EVO_TBM1223 === "undefined" ? null : EVO_TBM1223;\nexport { WORKER892, evoUm, anuWaVarre, rffRoda, evoFase, evoFase757, desbWaPode757, tbm892, evoTbm892, soAvb892, EVO_TBM892, EVO_FASES, b892On, tbmTem892, tbmMarca892, faseDesde, c6Acao844 };\n');
const W = await import('/tmp/worker_b1223_teste.mjs');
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
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste892/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} } }, o.env || {});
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

await liga({});
if (!W.TX20) { T('a versão não tem a B1223', false); console.log('teste_b1223: 0 certos · 1 errados'); process.exit(1); }
const ACAO = W.TX20[2], DESB = W.EVO_FASES.find(f => f[0] === 'desbloqueio'), r = (h, tx) => ({ t: T0 - h * H, tx });
T('a ordem: desbloqueio agora com o vídeo; o 135 só se o INSS não deixar', /mandar AGORA o desbloqueio padrão com o vídeo \(dsg25a \+ dsg25\)/.test(ACAO) && /INSS não deixou → 135/.test(ACAO) && /60 dias da alteração/.test(ACAO) && /A proposta segue aprovada/.test(ACAO) && !/NÃO mandar desbloqueio/.test(ACAO));
T('o essencial cabe nas primeiras 136 letras', /mandar AGORA o desbloqueio padrão com o vídeo \(dsg25a \+ dsg25\)/.test(ACAO.slice(0, 136)), ACAO.slice(0, 136));
T('o texto não aciona outros gatilhos da nuvem', !/mandar o DESBLOQUEIO padrão/.test(ACAO) && !/c[óo]digo\s*(DES|ANU|ASS|VID)\b/i.test(ACAO) && !/PEDIDO À NUVEM|\bPENDENTE\b|STEFANY:/.test(ACAO) && !/'/.test(ACAO));
const com28 = x => !!x && String(x[2]).startsWith(ACAO) && (x[2] === ACAO || /os 60 dias completam em \d{2}\/\d{2}\/\d{4}|PRAZO TBM: dd\/mm\/aaaa/.test(x[2]));   /* B1228: com a data do bloqueio no retorno do banco, o mesmo texto ganha o dia dos 60 dias */
T('fase tbm, com o texto novo', (x => com28(x) && x[0] === 'tbm')(W.evoTbm892({}, DESB, r(1, TBM), [r(1, TBM)])) && com28(W.evoTbm892({}, null, r(1, BNF), [r(1, BNF), r(4, TBM)])));
T('B1223 = 0: o texto antigo, nos dois caminhos', (x => x && x[0] === 'tbm' && /NÃO mandar desbloqueio/.test(x[2]))(W.evoTbm892({ B1223: '0' }, DESB, r(1, TBM), [r(1, TBM)])) && /NÃO mandar desbloqueio/.test((W.evoTbm892({ B1223: '0' }, null, r(1, BNF), [r(1, BNF), r(4, TBM)]) || [])[2]));
T('bloqueado pelo segurado continua sendo o desbloqueio de sempre', W.evoTbm892({}, DESB, r(1, SEG), [r(1, SEG)]) === null && W.evoTbm892({ B892: '0' }, DESB, r(1, TBM), [r(1, TBM)]) === null);
/* a proposta de verdade, da leitura do banco até o agente */
let M = mundo({ obs: [{ t: T0 - 10 * MIN, tx: TBM }, { t: T0 - 12 * MIN, tx: DADOS }] }); await W.evoUm(M.env, 77);
T('o agente é chamado uma vez, para tentar agora', M.fase() === 'tbm' && M.S.ag.length === 1 && /Ação: TBM \(troca de banco do benefício\): mandar AGORA o desbloqueio padrão com o vídeo \(dsg25a \+ dsg25\)/.test(M.S.ag[0]), String(M.S.ag[0] || '').slice(0, 700));
T('nada vai direto ao cliente, e a cobrança diária continua fora', M.S.zap.length === 0 && M.regua().length === 0 && !!M.linha('tbm892:' + FONE(77)), M.S.zap); T('contadores', M.cnt('b1223_tbm') === 1 && M.cnt('b892_tbm') === 1);
anda(6); await W.evoUm(M.env, 77); T('na volta seguinte não chama de novo', M.S.ag.length === 1 && M.cnt('b1223_tbm') === 1, M.S.ag.length);
M = mundo({ banco: 'Quali Banking', valor: 123456.78, obs: [{ t: T0 - 30 * H, tx: TBM }] }); M.poe('evo_77', 'documento|' + (T0 - 40 * H), 20 * DIA); await W.evoUm(M.env, 77);
T('no pior corte de 400 letras o essencial chega inteiro', M.S.ag.length === 1 && /mandar AGORA o desbloqueio padrão com o vídeo \(dsg25a \+ dsg25\)/.test(M.S.ag[0]), String(M.S.ag[0] || '').slice(0, 520));
/* o que conta como "esse passo já saiu" */
const O135 = msg('atendente', T0 - 20 * H, 'Liga no 135 e pergunta quando esse bloqueio termina, combinado?'), PASSO = msg('atendente', T0 - 20 * H, 'Segue o passo a passo para realizar o desbloqueio do seu beneficio para empréstimo consignado.'), FALA = msg('atendente', T0 - 20 * H, 'Por enquanto o desbloqueio não está liberado pelo INSS.');
const cena = async (ms, env) => { const m = mundo({ obs: [{ t: T0 - 10 * MIN, tx: TBM }], ms, env }); await W.evoUm(m.env, 77); return m.S.ag.length; };
T('só orientou o 135 → chama o agente para tentar', await cena([O135]) === 1); T('só comentou do desbloqueio → chama o agente', await cena([FALA]) === 1); T('o passo a passo já foi nos últimos 3 dias → não chama', await cena([PASSO]) === 0); T('passo a passo de 4 dias atrás → chama', await cena([msg('atendente', T0 - 97 * H, 'Segue o passo a passo para realizar o desbloqueio do seu beneficio para empréstimo consignado.')]) === 1);
T('B1223 = 0: o 135 já dito não chama, como antes', await cena([O135], { B1223: '0' }) === 0 && await cena([PASSO], { B1223: '0' }) === 1);
console.log('teste_b1223: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
