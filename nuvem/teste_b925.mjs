// Teste do B925 (engenheiro 25/12, final 4182). Dados inventados.
// "Aprovado" seco do C6 na digitação é aprovação de crédito, não da proposta.
// uso: TZ=UTC node --no-warnings nuvem/teste_b925.mjs   (mundo de mentira copiado do teste_b892)
// Sem cliente real: nomes, telefones, CPFs e números de proposta inventados; os textos do banco são o molde dele com dados trocados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 18, 0, 0);   // quarta 23/12/2026, 15:00 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL(process.env.WK || './worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b925_teste.mjs', SRC.replace('export default {', 'const WORKER892 = {') + '\nexport { WORKER892, evoUm, anuWaVarre, rffRoda, evoFase, evoFase757, desbWaPode757, tbm892, evoTbm892, soAvb892, EVO_TBM892, EVO_FASES, b892On, tbmTem892, tbmMarca892, faseDesde, c6Acao844 };\n');
const W = await import('/tmp/worker_b925_teste.mjs');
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
const cred = (o = {}) => [{ t: T0 - 8 * MIN, tx: 'Aprovado' }, { t: T0 - 7 * MIN, tx: 'VALIDAR COMISSAO' }, { t: T0 - 9 * MIN, tx: 'Cadastro Finalizado com Sucesso !' }].map(x => Object.assign(x, o));
{ const M = mundo({ obs: cred() }); await W.evoUm(M.env, 77); T('1 crédito aprovado não é fase aprovado', M.fase() !== 'aprovado', M.chave()); T('1 agente não chamado', M.S.ag.length === 0, M.S.ag); T('1 sem etiqueta', M.S.etq.length === 0, M.S.etq); T('1 contador', M.cnt('b925_credito') === 1);
  anda(60); M.S.obs.push({ t: AGORA - MIN, tx: 'AGUARDA FORM DIG WEB' }); await W.evoUm(M.env, 77); T('2 link gerado: segue sem aprovado', M.fase() !== 'aprovado' && M.S.ag.length === 0, M.chave());
  anda(60); M.S.obs.push({ t: AGORA - MIN, tx: 'AGUARDA DESBLOQ ENTR' }); await W.evoUm(M.env, 77); T('3 aprovação de verdade depois é vista', M.fase() === 'aprovado' && M.S.ag.length === 1, { f: M.chave(), ag: M.S.ag.length }); }
{ const M = mundo({ obs: cred(), env: { B925: '0' } }); await W.evoUm(M.env, 77); T('4 desligada = como antes (reproduz o caso)', M.fase() === 'aprovado', M.chave()); anda(60); M.S.obs.push({ t: AGORA - MIN, tx: 'AGUARDA DESBLOQ ENTR' }); const n = M.S.ag.length; await W.evoUm(M.env, 77); T('4b desligada: a aprovação de verdade era engolida', M.S.ag.length === n, M.S.ag.length); }
{ const M = mundo({ banco: 'FACTA', obs: cred() }); await W.evoUm(M.env, 77); T('5 outro banco igual a antes', M.fase() === 'aprovado', M.chave()); }
{ const M = mundo({ obs: [{ t: T0 - 5 * MIN, tx: 'Proposta Aprovada. Averbado' }] }); await W.evoUm(M.env, 77); T('6 texto do C6 que não é só a palavra fica igual', M.fase() === 'aprovado', M.chave()); }
{ const M = mundo({ obs: cred().concat([{ t: T0 - 2 * MIN, tx: 'DOCUMENTOS PENDENTES' }]) }); await W.evoUm(M.env, 77); T('7 documento pendente segue valendo', M.fase() === 'documento', M.chave()); }
{ const M = mundo({ obs: [{ t: T0 - 5 * MIN, tx: 'Aprovado' }] }); let e = ''; try { await W.evoUm(M.env, 77); } catch (x) { e = String(x); } T('8 só o Aprovado: não quebra nem chama', !e && M.S.ag.length === 0 && M.fase() !== 'aprovado', e); }
console.log(ok + ' certos, ' + er + ' errados'); process.exit(er ? 1 : 0);
