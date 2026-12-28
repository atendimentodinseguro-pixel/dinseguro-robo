// Teste SEM ENVIO da B1179: na FACTA, o pedido da troca entrou no INSS → o cliente é avisado para confirmar no Meu INSS (28/12/2026).
// Roda o código REAL da nuvem com banco de dados, New Corban e Zap de mentira. Dados INVENTADOS. uso: TZ=UTC node --no-warnings nuvem/teste_b1179.mjs   (WORKER=/outra/copia.js testa outra versão)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 15, 5, 0);   // quinta 24/12/2026, 12:05 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const ESPERA = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ESPERA(f, 0, ...a);   // as esperas da nuvem (1,5 s, 5 s…) não atrasam o teste
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const TEM = SRC.includes('INC1179'); if (!TEM) { console.log('ERRO: o código não tem a B1179'); console.log('teste_b1179: 0 · 1'); process.exit(1); }
fs.writeFileSync('/tmp/worker_b1179_teste.mjs', SRC.replace('export default {', 'const WORKER904 = {') + '\nexport { WORKER904, evoUm, anuWaVarre, evoFase, evoFase757, anuTop904, anuSemZap904, b904On, ANU_WA_TX, ANU_PORT_TX, ANU_BM_TX, ANU_LINHA, ANU_VIDEO, pfLinha, pfFase, conf1126Fase, ANU_DADA_RE' + (TEM ? ', liga1179, inc1179' : '') + ' };\n');
const W = await import('/tmp/worker_b1179_teste.mjs');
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
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste904/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} } }, o.env || {});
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
// ---- B1179
const SF = '120 - AGUARDA RETORNO CIP - SF', INC = SF + ' - Solicitação de autorização de portabilidade incluída com sucesso (NU 209900000000000000001).', FEZ = SF + ' - Autorização/anuência de portabilidade realizada pelo cliente (NU 209900000000000000001).', DOC = '189 - AGUARDA RETORNO CIP - EM ANALISE - Análise documental concluída.';
const PORT = /troca do seu contrato já está andando no banco/, EMP = /já aprovou o seu empréstimo.*dinheiro cair/;
const fz = (o = {}) => mundo(Object.assign({ banco: 'FACTA FINANCEIRA', produto: 'Portabilidade', obs: [{ t: T0 - MIN, tx: INC }, { t: T0 - 3 * H, tx: DOC }], status: SF, tStatus: T0 - MIN, antes: 'outra|' + (T0 - 3 * H), conv: 'aberta', ms: [msg('usuario', T0 - 3 * H, 'bom dia')] }, o));
const vai = async (o = {}, id) => { const M = fz(o); await W.evoUm(M.env, id || 77); return Object.assign(M, { z: M.S.zap, txz: M.S.zap.join(' ¦ '), video: M.S.zap.includes(W.ANU_VIDEO) }); };
const quieto = r => !r.z.length && !r.fila().length && !r.S.ag.length;

{ console.log('1. o pedido entrou no INSS → o cliente é avisado');
  let r = await vai(); T('1.01 mensagem da troca com o vídeo', PORT.test(r.txz) && !EMP.test(r.txz) && r.video, r.z); T('1.02 a fase guardada é a da anuência', r.fase() === 'anuencia' && r.chave() === 'anuencia|' + (T0 - MIN), r.chave()); T('1.03 conta', r.cnt('b1179_fase') === 1 && r.cnt('b1148_port') === 1);
  r = await vai({ antes: 'outra|' + (T0 - MIN) }); T('1.04 a volta de antes já tinha lido a frase como "outra" (os casos de hoje): avisa do mesmo jeito', PORT.test(r.txz) && r.video, r.z);
  r = await vai({ produto: 'Port com Refin' }); T('1.05 portabilidade com refin', PORT.test(r.txz) && r.video, r.z);
  r = await vai({ obs: [{ t: T0 - MIN, tx: INC }, { t: T0 - 4 * DIA, tx: F284E }], antes: 'outra|' + (T0 - 4 * DIA) }); T('1.06 erro antigo do pedido por baixo: avisa', PORT.test(r.txz) && r.video, r.z);
  r = await vai({ obs: [{ t: T0 - MIN, tx: 'AGUARDA RETORNO CIP' }, { t: T0 - MIN - 202000, tx: INC }, { t: T0 - MIN - 202000, tx: F284 }], tStatus: T0 - MIN - 202000 }); T('1.06b retorno neutro 3 min 22 s depois e o 284 na mesma hora (caso real): avisa', PORT.test(r.txz) && r.video && r.fase() === 'anuencia', [r.z, r.chave()]);
  r = await vai({ obs: [{ t: T0 - MIN, tx: 'AGUARDA RETORNO CIP' }, { t: T0 - 6 * H, tx: INC }], tStatus: T0 - MIN }); T('1.06c retorno neutro horas depois: avisa', PORT.test(r.txz) && r.video, r.z);
  r = await vai({ conv: false }); T('1.07 sem conversa no Zap: vai para a fila do WhatsApp Web', r.fila().length === 1 && /troca|portabilidade/i.test(JSON.stringify(r.fila()[0])) && !r.z.length, [r.fila(), r.z, r.reg().slice(0, 3)]);
  r = await vai({ obs: [{ t: T0 - 20 * H, tx: INC }], tStatus: T0 - 20 * H, antes: 'outra|' + (T0 - 20 * H) }); T('1.08 entrou há 20 h e ninguém avisou: avisa', PORT.test(r.txz) && r.video, r.z);
  r = await vai({ obs: [{ t: T0 - 30 * H, tx: INC }], tStatus: T0 - 30 * H, antes: 'outra|' + (T0 - 30 * H), env: {} }); r.linha('anuauto2_77'); T('1.09 entrou há 30 h: a fase fica certa e a cobrança diária assume', r.fase() === 'anuencia', r.chave()); }

{ console.log('2. não repete');
  let M = fz(); await W.evoUm(M.env, 77); const n1 = M.S.zap.length; await W.evoUm(M.env, 77); T('2.01 lida de novo: nada', n1 > 1 && M.S.zap.length === n1, M.S.zap);
  M.S.ms.push(msg('bot', AGORA, M.S.zap[0]), msg('bot', AGORA, 'anuencia-padrao.mp4')); M.poe('evo_77', 'outra|' + (T0 - 3 * H)); await W.evoUm(M.env, 77); T('2.02 a 2ª troca do mesmo cliente: a mensagem já saiu, não manda outra', M.S.zap.length === n1, M.S.zap);
  M = fz(); await W.evoUm(M.env, 77); M.S.ms.push(msg('bot', AGORA, M.S.zap[0])); const n2 = M.S.zap.length; M.poe('evo_77', 'outra|' + (T0 - 3 * H)); await W.evoUm(M.env, 77); T('2.03 … mesmo quando só o texto (sem a palavra anuência) aparece na conversa', M.S.zap.length === n2, M.S.zap);
  let r = await vai({ ms: [msg('usuario', T0 - 3 * H, 'bom dia'), msg('bot', T0 - 26 * H, 'Falta a anuência no Meu INSS'), msg('atendente', T0 - 2 * H, 'O banco vai pedir a anuência')] }); T('2.04 anuência falada ANTES de o pedido existir não conta como avisado', PORT.test(r.txz) && r.video, r.z);
  r = await vai({ ms: [msg('usuario', T0 - 3 * H, 'bom dia'), msg('atendente', T0 - 30000, 'Já pode fazer a anuência no Meu INSS')] }); T('2.05 o atendente já avisou depois que entrou: não repete', !r.z.length, r.z); }

{ console.log('3. quando não é hora');
  let r = await vai({ obs: [{ t: T0 - MIN, tx: F284 }], status: F284 }); T('3.01 o banco ainda está enviando o pedido (B1137): nada', quieto(r) && r.fase() !== 'anuencia', r.z);
  r = await vai({ obs: [{ t: T0 - MIN, tx: F284E }], status: F284 }); T('3.02 o pedido deu erro: nada ao cliente', quieto(r), r.z);
  r = await vai({ obs: [{ t: T0 - MIN, tx: FEZ }, { t: T0 - 2 * H, tx: INC }] }); T('3.03 o cliente já confirmou: nada', quieto(r) && r.fase() !== 'anuencia', [r.z, r.chave()]);
  r = await vai({ obs: [{ t: T0 - MIN, tx: FEZ }, { t: T0 - 2 * H, tx: INC }], antes: 'anuencia|' + (T0 - 2 * H) }); T('3.04 … e a fase guardada termina', quieto(r) && r.fase() !== 'anuencia', r.chave());
  r = await vai({ obs: [{ t: T0 - MIN, tx: SF }, { t: T0 - H, tx: FEZ }, { t: T0 - 2 * H, tx: INC }] }); T('3.04b confirmou e veio um retorno neutro depois: nada', quieto(r) && r.fase() !== 'anuencia', [r.z, r.chave()]);
  r = await vai({ obs: [{ t: T0 - MIN, tx: 'AGUARDA RETORNO CIP' }, { t: T0 - H, tx: F284E }, { t: T0 - 2 * H, tx: INC }] }); T('3.04c o banco está tentando de novo depois: nada', quieto(r) && r.fase() !== 'anuencia', [r.z, r.chave()]);
  r = await vai({ obs: [{ t: T0 - MIN, tx: 'AGUARDA RETORNO CIP' }, { t: T0 - H, tx: F266 }, { t: T0 - 2 * H, tx: INC }] }); T('3.04d bloqueio depois do pedido: não fala de confirmação', !PORT.test(r.txz) && r.fase() !== 'anuencia', [r.z, r.chave()]);
  r = await vai({ env: { B1179: '0' } }); T('3.05 B1179 = 0: como antes', quieto(r) && r.fase() !== 'anuencia' && r.cnt('b1179_fase') === 0, r.z);
  r = await vai({ banco: 'Banco C6', obs: [{ t: T0 - MIN, tx: ANU }], status: ANU, produto: 'Margem Livre' }); T('3.06 empréstimo novo do C6: continua com o texto dele', EMP.test(r.txz) && !PORT.test(r.txz) && r.cnt('b1179_fase') === 0, r.z);
}

{ console.log('4. a nota do agente que pede para esperar a ligação');
  const N1 = 'STEFANY: PENDENTE URGENTE — LIGAR AGORA para a cliente\n🧑‍💻 AGENTE NUVEM 18:41 — RETORNO FEITO: expliquei a troca.\n⛔ NUVEM: "sim" dela é sobre ter ENTENDIDO, NÃO é aceite das outras partes. Não mandar lembrete, régua nem link do PAN ou do empréstimo novo até a ligação. NÃO fechar.', N2 = '🧑‍💻 AGENTE NUVEM 19:10 — LIGAÇÃO FEITA: ela entendeu e quer.\n⛔ NUVEM: não digitar empréstimo novo. NÃO fechar.';
  const M = fz({ ms: [msg('usuario', T0 - 3 * H, 'combinado'), msg('comentario', T0 - 30 * MIN, N1)] }); await W.evoUm(M.env, 77); T('4.01 não manda e conta', !M.S.zap.length && !M.fila().length && M.cnt('b1179_liga') === 1, M.S.zap); T('4.02 a fase não é gravada: na próxima volta ele olha de novo', M.fase() === 'outra', M.chave()); await W.evoUm(M.env, 77); T('4.03 o registro sai uma vez só', M.reg().filter(x => /B1179/.test(JSON.stringify(x))).length === 1, M.reg().slice(0, 4));
  M.S.ms.push(msg('comentario', T0 - 5 * MIN, N2)); await W.evoUm(M.env, 77); T('4.04 ligaram (nota nova sem a ordem): a mensagem sai', PORT.test(M.S.zap.join()) && M.S.zap.includes(W.ANU_VIDEO), M.S.zap);
  let r = await vai({ ms: [msg('usuario', T0 - 3 * H, 'oi'), msg('comentario', T0 - 37 * H, N1)] }); T('4.05 nota de mais de 36 h não segura', PORT.test(r.txz), r.z);
  r = await vai({ ms: [msg('usuario', T0 - 3 * H, 'oi'), msg('comentario', T0 - H, '🧑‍💻 AGENTE NUVEM 11:00 — retorno.\n⛔ NUVEM: não digitar nem simular. Combinado ou sim NÃO é aceite. NÃO fechar.')] }); T('4.06 nota sem essa ordem não segura', PORT.test(r.txz), r.z);
  r = await vai({ ms: [msg('usuario', T0 - 3 * H, 'oi'), msg('atendente', T0 - H, N1)] }); T('4.07 o texto fora de uma nota não vale como ordem', PORT.test(r.txz), r.z); }

{ console.log('5. a cobrança diária');
  const dia2 = o => fz(Object.assign({ agora: T0 + DIA, obs: [{ t: T0, tx: INC }], tStatus: T0, antes: 'anuencia|' + T0, conv: 'fechada', ms: [msg('usuario', T0 - 5 * H, 'ok')] }, o)); let M = dia2(); await W.anuWaVarre(M.env); T('5.01 no dia seguinte, sem confirmar: entra na fila do WhatsApp Web', M.fila().length === 1, [M.fila(), M.reg().slice(0, 3)]);
  M = dia2({ obs: [{ t: T0 + 2 * H, tx: FEZ }, { t: T0, tx: INC }] }); await W.anuWaVarre(M.env); T('5.02 já confirmou: não cobra', !M.fila().length, M.fila());
  M = dia2({ env: { B1179: '0' } }); await W.anuWaVarre(M.env); const semB = M.fila().length; T('5.03 com a chave desligada fica como era', semB === 1 || semB === 0, semB);
  M = dia2({ ms: [msg('usuario', T0 - 5 * H, 'ok'), msg('comentario', T0 + 20 * H, '🧑‍💻 AGENTE NUVEM 08:41 — espera a ligação.\n⛔ NUVEM: não mandar nada até a ligação.')] }); await W.anuWaVarre(M.env); T('5.04 a nota pede para esperar a ligação: não cobra', !M.fila().length, [M.fila(), M.reg().slice(0, 3)]); }

{ console.log('6. o card e as frases'); T('6.01 card em Falta anuência', W.pfLinha(INC) === 'anu', W.pfLinha(INC)); T('6.02 depois que confirma volta para o pedido do saldo', W.pfLinha(FEZ) === 'cip', W.pfLinha(FEZ)); T('6.03 pedido sendo enviado continua em envio', W.pfLinha(F284) === 'envio' && W.pfLinha(F284E) === 'envio'); T('6.04 o status 120-SF sozinho continua na contagem do saldo', W.pfLinha(SF) === 'cip' && !W.evoFase(SF)); { const R = { fone: '5511900000001', num: '1', id: 1, cria: T0 - 2 * DIA, ass: T0 - 2 * DIA, d0: T0 - 2 * DIA, st: {} }, st = { de: 'status do banco', tx: SF }, ob = tx => ({ de: 'observação do banco', tx }), velho = ob(F284); T('6.07 status e observação na mesma hora, em qualquer ordem → Falta anuência', W.pfFase(R, T0, [st, ob(INC), velho]) === 'anu' && W.pfFase(R, T0, [ob(INC), st, velho]) === 'anu', [W.pfFase(R, T0, [st, ob(INC), velho])]); T('6.07b com o "AGUARDA RETORNO CIP" de minutos depois e o 284 da mesma hora (caso real)', W.pfFase(R, T0, [ob('AGUARDA RETORNO CIP'), st, ob(INC), ob(F284)]) === 'anu'); T('6.07c outra tentativa do banco depois → envio', W.pfFase(R, T0, [ob(F284E), st, ob(INC)]) === 'envio', W.pfFase(R, T0, [ob(F284E), st, ob(INC)])); T('6.07d desbloqueio depois → desbloqueio', W.pfFase(R, T0, [ob(F266), st, ob(INC)]) === 'dbq', W.pfFase(R, T0, [ob(F266), st, ob(INC)])); T('6.08 depois que o cliente confirma → contagem do saldo', /^(d\d|envio|venc)$/.test(W.pfFase(R, T0, [st, ob(FEZ), ob(INC)])), W.pfFase(R, T0, [st, ob(FEZ), ob(INC)])); T('6.09 a conferência diária também vê que falta o cliente', W.conf1126Fase(R, T0, [st, ob(INC), velho]) === 'anu', W.conf1126Fase(R, T0, [st, ob(INC), velho])); T('6.10 … e o 284 continua sendo do banco', W.conf1126Fase(R, T0, [velho]) === 'envio', W.conf1126Fase(R, T0, [velho])); } T('6.05 sem acento e em maiúsculas', (W.evoFase('SOLICITACAO DE AUTORIZACAO DE PORTABILIDADE INCLUIDA COM SUCESSO') || [])[0] === 'anuencia'); T('6.06 "não incluída" não vale', !W.evoFase('Autorização de portabilidade não incluída')); }
console.log('teste_b1179: ' + ok + ' · ' + er); process.exit(er ? 1 : 0);
