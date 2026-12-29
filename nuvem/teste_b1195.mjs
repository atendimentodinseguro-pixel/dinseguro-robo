// Teste da B1195 — a anuência sai na hora em que o banco pede, a qualquer hora (Stefany 29/12/2026 08:18)
//  1) das 21h às 8h a evolução também roda, só para a anuência; pago, desbloqueio, documento, conta e o agente esperam as 8h
//  2) a mensagem da anuência entra na fila do WhatsApp Web a qualquer hora
//  3) a mensagem de desbloqueio da mesma proposta que ainda não saiu deixa a fila
// uso: TZ=UTC node --no-warnings nuvem/teste_b1195.mjs
// Roda o código REAL da nuvem com banco e internet de mentira. Nomes, telefones e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 15, 5, 0);   // quinta 24/12/2026, 12:05 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const ESPERA = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ESPERA(f, 0, ...a);   // as esperas da nuvem (1,5 s, 5 s…) não atrasam o teste
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1195_teste.mjs', SRC.replace('export default {', 'const WORKER1195 = {') + '\nexport { WORKER1195, f2Evolucao, tiraDesb1195, b1195On, waOrd976, evoUm, anuWaVarre, evoFase, evoFase757, anuTop904, anuSemZap904, b904On, ANU_WA_TX, ANU_PORT_TX, ANU_BM_TX, ANU_LINHA, ANU_VIDEO };\n');
const W = await import('/tmp/worker_b1195_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1100)); } };
const MIN = 60000, H = 3600000, DIA = 86400000;

// ───────── os textos do banco (molde real, dados inventados) ─────────
const ANU = 'AGUARDA ANUENCIA';
const REENV = 'Processo sinalizado para reenvio. Será reagendado conforme parâmetros. | DataHoraEnvioInfoContrato:  | DataHoraRespostaConfirmacao:  | Situacao: 18 | Descricao: Pendente de confirmação | MotivoNaoConfirmacao:  | Descrição: ';
const REENV2 = REENV.replace('DataHoraEnvioInfoContrato: ', 'DataHoraEnvioInfoContrato: 24/12/2026 11:59:33');
const CONFIRMA = 'Confirmação de averbação realizada com sucesso. R$ 123,45. Retorno INSS: BZ - Inclusão efetuada com sucesso pendente de confirmação';
const ERRO = 'Erro ao tentar averbação prioritária.';
const AVISO = 'Não é possível acionar a averbadora no momento pois está fora da grade horária configurada. Próximo horário disponível: 24/12/2026 06:00.';
const AVERBE = 'AVERBE JA';
const ESTEIRA = 'AND · AGUARDA ANUENCIA · CONCLUÍDO';
const F224 = '224 - AGUARDANDO ANUÊNCIA', F224B = '224 - AGUARDANDO ANUÊNCIA - Documentos enviados para Dataprev. Aguarda anuência do cliente.', F266 = '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO - Retorno Dataprev: IE - Benefício bloqueado para empréstimo pelo beneficiário';
const DADA = 'CLIENTE CONCEDEU A ANUÊNCIA AO CONTRATO';
const F284 = '284 - ENVIAR PEDIDO DE ANUÊNCIA - PORTABILIDADE', F284A = F284 + ' - SOLICITACAO ACEITA PELA CTC', F284E = F284 + ' - Erro ao realizar a solicitação de autorização de portabilidade: VO - Contrato não encontrado ou não corresponde à IF cedente ou ao beneficiário';
const ERROAUT = 'AGUARDA ANUENCIA - Erro ao realizar a solicitação de autorização de portabilidade: HZ - Não é possível fazer a operação com o empréstimo nesta situação';

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const iso = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
const NUM = id => '9800' + String(10000 + id);
const FONE = id => '55119' + String(70000000 + id);
const CONV = 'aaaaaaaaaaaaaaaaaaaa0904', SID = '0a0a0a0a-0b0b-0c0c-0d0d-0e0e0e0e0904', BMCHAT = 'ABCDEFGHIJ0123456789';
const msg = (autor, t, tx) => ({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
// o.obs = observações do banco [{ t, tx, src }] · o.status/o.tStatus = descrição e data do status na ficha · o.conv = false (nenhuma conversa) | 'fechada' | 'aberta' (padrão: nenhuma)
// o.ms = mensagens da conversa · o.bm = 1 → o cliente tem conversa antiga do Botmaker e a API do Botmaker responde 401 · o.antes = fase guardada antes
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 }; AGORA = o.agora || T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ B1287: '0' /* a linha 'o nosso é do…' está em teste_b1287 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste904/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} } }, o.env || {});
  const tipoConv = o.conv || false;
  const S = { ag: [], zap: [], notas: [], etq: [], bm: [], valor: o.valor || 1500, ids: o.ids || [77], obs: o.obs || [], status: o.status === undefined ? ANU : o.status, tStatus: o.tStatus || (T0 - 2 * DIA - 17 * H), banco: o.banco || 'Banco C6', produto: o.produto || 'Margem Livre', stage: o.stage || 'in_progress', nome: o.nome || 'MARINA TESTE DA SILVA',
    conv: tipoConv ? { _id: CONV, isFechado: tipoConv === 'fechada', chatId: FONE(77), sessionId: SID, pushName: 'Marina' } : null, ms: o.ms || [] };
  const detalhe = id => ({ id, stage: S.stage, customer: { name: S.nome, cpf: '000000009' + String(id).padStart(2, '0'), phones: [{ area_code: '11', number: '9' + String(70000000 + id) }] }, benefit: { benefit_dispatch_date: '2020-05-10' }, proposal: { bank: { name: S.banco }, product: { name: S.produto }, released_amount: S.valor }, dates: { created_at: iso(T0 - 19 * DIA), updated_at: iso(T0 - H) }, bank_reference: { proposal_number: NUM(id), bank_status: 'ANDAMENTO', bank_status_description: S.status, status_date: S.status ? iso(S.tStatus) : '' } });
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/api\.botmaker\.com/.test(u)) { S.bm.push(m + ' ' + u.replace(/^https:\/\/api\.botmaker\.com\/v2\.0/, '').slice(0, 40)); return R({ error: 'unauthorized' }, 401); }
    if (/zapresponder/.test(u)) {
      if (/\/conversations\/chatId\//.test(u)) return S.conv ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: S.ms });
      if (m === 'POST') { if (/vincular_etiquetas/.test(u)) S.etq.push(b); else if (/comment/.test(u)) S.notas.push(String(b.text || b.message || '')); else S.zap.push(String(b.message || b.text || b.url || '')); return R({ ok: true }); }
      return R({}, 404); }
    if (/newcorban/.test(u)) {
      if (/\/proposals\/(\d+)\/observations/.test(u)) { const pp = +((u.match(/per_page=(\d+)/) || [])[1] || 25); return R({ data: S.obs.slice().sort((x, y) => y.t - x.t).slice(0, pp).map(x => ({ text: x.tx, source: x.src || 'API', created_at: new DataReal(x.t).toISOString() })) }); }   // como o New Corban: do mais novo para o mais velho, só a 1ª página
      let mm; if ((mm = u.match(/\/proposals\/(\d+)$/))) return S.ids.includes(+mm[1]) ? R({ data: detalhe(+mm[1]) }) : R({}, 404);
      if (/\/proposals\?per_page=200/.test(u)) return R({ data: S.ids.map(id => { const d = detalhe(id); return { id, stage: d.stage, customer: d.customer, proposal: d.proposal, dates: d.dates, bank_reference: { proposal_number: d.bank_reference.proposal_number } }; }), meta: {} });
      return R({ data: [], meta: {} }); }
    return R({}); };
  const linha = k => db.prepare('SELECT v, exp FROM kv WHERE k = ?').get(k) || null;
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 30 * DIA));
  const cnt = k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = c => { try { return JSON.parse(KVM.get('log:' + (c || 'f2')) || '[]'); } catch (e) { return []; } };
  const fase = id => { const r = linha('evo_' + (id || 77)); return r ? String(r.v).split('|')[0] : ''; };
  const chave = id => { const r = linha('evo_' + (id || 77)); return r ? String(r.v) : ''; };
  const fila = () => { try { return JSON.parse((linha('wa_ord') || { v: '[]' }).v || '[]'); } catch (e) { return []; } };
  const diaH = () => new DataReal(AGORA - 3 * H).toISOString().slice(0, 10);
  const marca = id => linha('anuwa_' + (id || 77) + '_' + diaH()) || linha('anuwa_' + (id || 77) + '_' + diaH() + '_a');   // marca do dia do radar: a de sempre ou a da fase anuência (B905, do plantão)
  const dias = id => { const r = linha('anuwr_' + (id || 77)); return r ? +r.v : 0; };
  const ordensBm = () => { try { return db.prepare('SELECT id, st FROM bm').all(); } catch (e) { return []; } };
  const poeLt = (id, tx, t, de) => db.prepare('INSERT OR REPLACE INTO lt (k, t, cpf, f8, fone, prop, banco, tipo, de, tx) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run('c6|' + NUM(id) + '|' + t, t, '', '', '', NUM(id), 'C6', 'banco', de || 'C6 Autorizador (mudou)', tx);
  if (o.antes) poe('evo_77', o.antes);
  if (o.bm) { poe('bm_tok', 'chave-de-teste'); db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE(77), 'fim', AGORA - 20 * DIA, JSON.stringify({ conv: 'bm:' + BMCHAT, fone: FONE(77) })); }
  return { env, S, KVM, linha, poe, cnt, reg, fase, chave, fila, marca, dias, ordensBm, poeLt, diaH };
}
const anda = min => { AGORA += min * MIN; globalThis.__nc822 = { t: 0, n: 0 }; };
const liga = async env => { await W.WORKER1195.fetch(new Request('https://nuvem.teste/'), env || {}, { waitUntil() {} }); };   // a entrada de verdade da nuvem guarda o ambiente para as funções sem env
await liga({});

// os horários do caso real (24/12): 11:56 confirmação da averbação · 11:57 AGUARDA ANUENCIA + reenvio (mesmo segundo) · 12:03 reenvio de novo · 12:05 a volta da evolução
const tAVERBE = T0 - 2 * DIA - 17 * H;                      // 22/12 18:45 — a data que a ficha do New Corban dá ao status (não acompanha a troca da descrição)
const tCONF = T0 - 9 * MIN, tANU = T0 - 8 * MIN, tRE2 = T0 - 2 * MIN;
const OBS_DIA = () => [{ t: tRE2, tx: REENV2 }, { t: tANU, tx: REENV }, { t: tANU, tx: ANU }, { t: tCONF, tx: CONFIRMA }, { t: T0 - 4 * H, tx: ERRO }, { t: T0 - 13 * H, tx: AVISO }, { t: tAVERBE, tx: AVERBE }];
const OBS_1157 = () => OBS_DIA().filter(x => x.t <= tANU);   // o que existia às 12:00 (antes do reenvio das 12:03)
const ANTES = 'desbloqueio|' + (T0 - 4 * H);                // a fase guardada: desbloqueio (AVERBE JA), mantida pelos retornos neutros


// ───────── o caso do dia: averbou às 6h04, pediu a anuência às 6h35; a mensagem de desbloqueio estava na fila desde as 6h ─────────
const H0 = Date.UTC(2026, 11, 29, 3, 0, 0);   // 29/12 00:00 de Brasília
const hm = (h, m) => H0 + h * H + (m || 0) * MIN;
const OBS = () => [{ t: hm(6, 35), tx: ANU }, { t: hm(6, 13), tx: REENV2 }, { t: hm(6, 4), tx: CONFIRMA }, { t: hm(-1, 48), tx: AVISO }, { t: hm(-34), tx: AVERBE }];
const DB6 = M => ({ h: 'DESBWA_77_' + M.diaH(), fone: FONE(77), nome: 'Marina', texto: 'desbloqueio', t: hm(6) });
const CASO = (o = {}) => { const M = mundo(Object.assign({ obs: OBS(), antes: 'desbloqueio|' + hm(-34), agora: hm(6, 40), tStatus: hm(-34) }, o)); return M; };
const hs = M => M.fila().map(x => x.h.replace(/_\d{4}-\d\d-\d\d$/, ''));
let M, rr;
M = CASO(); M.poe('wa_ord', [DB6(M)], DIA); let env9 = []; M.env.FILA.sendBatch = async L => { env9.push(...L); }; rr = await W.f2Evolucao(M.env);
T('01 às 6h40 a evolução roda e põe a proposta na fila com a marca da madrugada', rr === 1 && env9.length === 1 && env9[0].body.t === 'evo' && env9[0].body.id === 77 && env9[0].body.nt === 1, { rr, env9 });
rr = await W.evoUm(M.env, 77, 1);
T('02 caso real: a anuência entra na fila do WhatsApp Web às 6h40 e a de desbloqueio, que não tinha saído, deixa a fila', rr === 1 && JSON.stringify(hs(M)) === '["ANUWA_77"]' && M.fila()[0].texto === W.ANU_WA_TX('Marina', 'C6', 0) && M.fase() === 'anuencia', { f: M.fila(), c: M.chave() });
T('03 contadores e registro', M.cnt('b1195_hora') === 1 && M.cnt('b1195_tirou') === 1 && M.cnt('b904_wa') === 1 && M.reg().some(l => /tirei da fila do WhatsApp Web a mensagem de desbloqueio/.test(l)), M.reg().slice(-4));
anda(12); rr = await W.evoUm(M.env, 77, 1); T('04 na volta seguinte da madrugada não repete', rr === 0 && M.fila().length === 1 && M.dias() === 1, { rr, f: hs(M) });
AGORA = hm(8, 5); rr = await W.evoUm(M.env, 77); T('05 às 8h05, volta normal: não repete nem chama o agente', rr === 0 && M.fila().length === 1 && M.dias() === 1 && M.S.ag.length === 0, { rr, f: hs(M) });
AGORA = hm(9, 5); await W.anuWaVarre(M.env); T('06 às 9h05 o radar vê a mensagem de hoje e não manda outra', M.fila().filter(x => /^ANUWA_/.test(x.h)).length === 1 && M.dias() === 1, { f: hs(M), d: M.dias() });
// chave desligada: como era
M = CASO({ env: { B1195: '0' } }); M.poe('wa_ord', [DB6(M)], DIA); env9 = []; M.env.FILA.sendBatch = async L => { env9.push(...L); }; rr = await W.f2Evolucao(M.env); const r0 = await W.evoUm(M.env, 77);
T('07 B1195 = 0: a evolução não roda às 6h40, a anuência não entra na fila e o desbloqueio fica', rr === 0 && env9.length === 0 && JSON.stringify(hs(M)) === '["DESBWA_77"]', { rr, r0, f: hs(M) });
// a leitura da esteira do C6 (sem a marca da madrugada) antes das 8h também manda
M = CASO({ agora: hm(7, 46) }); M.poe('wa_ord', [DB6(M)], DIA); rr = await W.evoUm(M.env, 77);
T('08 chamada pela esteira do C6 às 7h46: anuência na fila na hora, sem ordem para o Botmaker', rr === 1 && JSON.stringify(hs(M)) === '["ANUWA_77"]' && M.ordensBm().length === 0, { f: hs(M), o: M.ordensBm() });
for (const [n, h, m] of [['22h30', 22, 30], ['0h05', 24, 5], ['3h', 27, 0], ['5h50', 29, 50]]) { M = CASO({ agora: hm(h - 24, m), obs: [{ t: hm(h - 24, m) - 5 * MIN, tx: ANU }, { t: hm(h - 24, m) - 30 * MIN, tx: CONFIRMA }], antes: 'desbloqueio|' + hm(-60) }); rr = await W.evoUm(M.env, 77, 1);
  T('09 pedido do banco às ' + n + ' → entra na fila na mesma volta', rr === 1 && JSON.stringify(hs(M)) === '["ANUWA_77"]' && M.cnt('b1195_hora') === 1, { f: hs(M), c: M.chave() }); }
// janela aberta no Zap: vai pelo Zap, texto e vídeo, a qualquer hora
{ const t = hm(-1, 10); M = CASO({ agora: t, obs: [{ t: t - 4 * MIN, tx: ANU }], antes: 'aprovado|' + hm(-60), conv: 'aberta', ms: [msg('usuario', t - 5 * H, 'ok, obrigada')] }); rr = await W.evoUm(M.env, 77, 1);
  T('10 23h10 com a janela aberta no Zap: sai pelo Zap (texto e vídeo), nada na fila do WhatsApp Web', rr === 1 && M.S.zap.length >= 2 && M.S.zap.some(x => x.includes(W.ANU_VIDEO)) && M.fila().length === 0, { z: M.S.zap, f: hs(M), r: M.reg().slice(-3) }); }
// portabilidade
{ const t = hm(-1, 20); M = CASO({ agora: t, produto: 'Port com Refin', status: 'AG SALDO + ANUENCIA', tStatus: t - 3 * MIN, obs: [{ t: t - 3 * MIN, tx: 'AG SALDO + ANUENCIA' }], antes: 'aprovado|' + hm(-60) }); rr = await W.evoUm(M.env, 77, 1);
  T('11 portabilidade às 23h20: a mensagem é a da troca', rr === 1 && M.fila().length === 1 && M.fila()[0].texto === W.ANU_PORT_TX('Marina', 0), { f: M.fila(), c: M.chave() }); }
// de madrugada, o resto espera as 8h
for (const [n, tx, f] of [['desbloqueio', AVERBE, 'desbloqueio'], ['documento', 'DOCUMENTOS PENDENTES', 'documento'], ['FACTA bloqueado', F266, 'desbloqueio']]) { M = CASO({ agora: hm(6, 40), status: tx, tStatus: hm(6, 30), obs: [{ t: hm(6, 30), tx }], antes: 'aprovado|' + hm(-60), banco: /FACTA/.test(n) ? 'Facta Financeira' : undefined }); rr = await W.evoUm(M.env, 77, 1);
  T('12 ' + n + ' às 6h40: nada sai e a fase fica por gravar', rr === 0 && M.chave() === 'aprovado|' + hm(-60) && M.fila().length === 0 && M.S.ag.length === 0 && M.ordensBm().length === 0 && M.S.zap.length === 0, { rr, c: M.chave(), f: hs(M), o: M.ordensBm() });
  AGORA = hm(8, 5); globalThis.__nc822 = { t: 0, n: 0 }; rr = await W.evoUm(M.env, 77); T('13 ' + n + ' às 8h05: tratado como novo, como sempre', M.fase() === f && (M.ordensBm().length + M.S.ag.length) >= 1, { c: M.chave(), o: M.ordensBm() }); }
for (const e of [{ stage: 'paid' }, { obs: [{ t: hm(6, 30), tx: 'CONTRATO PAGO' }], status: 'CONTRATO PAGO', banco: 'Facta Financeira' }]) { M = CASO(Object.assign({ agora: hm(6, 40), antes: 'anuencia|' + hm(-60) }, e)); rr = await W.evoUm(M.env, 77, 1);
  T('14 pago de madrugada (' + (e.stage || 'status') + '): nenhum aviso ao cliente às 6h40', rr === 0 && M.fila().length === 0 && M.S.zap.length === 0 && M.linha('pagoav_77') === null, { rr, f: hs(M), z: M.S.zap }); }
// o que sai e o que fica na fila
M = CASO({ agora: hm(12, 5), obs: [{ t: hm(12), tx: ANU }] }); M.poe('wa_ord', [{ ...DB6(M), ok: 1 }, { h: 'DESBWA_770_' + M.diaH(), fone: FONE(77), nome: 'Marina', texto: 'outra proposta', t: hm(11) }, { h: 'DESBWA_55_' + M.diaH(), fone: FONE(55), nome: 'Outro', texto: 'o', t: hm(11) }, { h: 'D91X_77', fone: FONE(77), nome: 'Marina', texto: 'chegou o dia', t: hm(11) }], DIA); await W.evoUm(M.env, 77);
T('15 de dia também: sai só a que não foi mandada e é da mesma proposta', JSON.stringify(hs(M)) === '["DESBWA_77","DESBWA_770","DESBWA_55","ANUWA_77"]' && M.cnt('b1195_tirou') === 1 && M.cnt('b1195_hora') === 0, { f: hs(M) });
M = CASO({ agora: hm(12, 5), obs: [{ t: hm(12), tx: AVERBE }], status: AVERBE, antes: 'aprovado|1' }); M.poe('wa_ord', [DB6(M)], DIA); await W.evoUm(M.env, 77);
T('16 sem pedido de anuência a mensagem de desbloqueio fica', JSON.stringify(hs(M)) === '["DESBWA_77"]' && M.cnt('b1195_tirou') === 0, { f: hs(M) });
// ritmo
for (const [n, h, m, faz, r] of [['madrugada, 4 min depois da última volta', 5, 0, 4, 0], ['madrugada, 6 min depois', 5, 0, 6, 1], ['de dia, 6 min depois', 12, 0, 6, 1]]) { M = CASO({ agora: hm(h, m) }); M.poe('evo_t', String(hm(h, m) - faz * MIN), DIA); M.poe('evo_cand', '[77]', DIA); M.poe('evo_cand_t', String(hm(h, m) - MIN), DIA); env9 = []; M.env.FILA.sendBatch = async L => { env9.push(...L); }; rr = await W.f2Evolucao(M.env);
  T('17 ritmo: ' + n, rr === r && env9.length === r && (!r || (h === 12 ? env9[0].body.nt === undefined : env9[0].body.nt === 1)), { rr, env9 }); }
AGORA = hm(3); T('18 o lembrete dos dias seguintes continua só das 9h às 19h', (await W.anuWaVarre(M.env)) === 0);
T('19 chave: vazio liga, 0 desliga', W.b1195On({}) && W.b1195On(null) && !W.b1195On({ B1195: '0' }));
T('20 número estranho ou banco com erro não derruba', (await W.tiraDesb1195(M.env, 'x7')) === 0 && (await W.tiraDesb1195({}, 77)) === 0 && (await W.tiraDesb1195({ DB: { prepare() { throw new Error('x'); } } }, 77)) === 0);
T('21 a recusa depois da assinatura (B908) não roda de madrugada', /if \(!nt95\) \{ try \{ await posFim908\(env, L, ag\);/.test(SRC));
console.log('teste_b1195: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
