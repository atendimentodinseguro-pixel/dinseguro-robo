// Teste SEM ENVIO da B1148 (texto da anuência da portabilidade no Zap). Dados inventados. uso: TZ=UTC node --no-warnings nuvem/teste_b1148.mjs (W8SRC=outra cópia)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 15, 5, 0);   // quinta 24/12/2026, 12:05 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const ESPERA = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ESPERA(f, 0, ...a);   // as esperas da nuvem (1,5 s, 5 s…) não atrasam o teste
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1148_teste.mjs', SRC.replace('export default {', 'const WORKER904 = {') + '\nexport { WORKER904, evoUm, anuWaVarre, evoFase, evoFase757, anuTop904, anuSemZap904, b904On, ANU_WA_TX, ANU_PORT_TX, ANU_BM_TX, ANU_LINHA, ANU_VIDEO };\n');
const W = await import('/tmp/worker_b1148_teste.mjs');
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
// ---- B1148
const roda = async (produto, tx, o = {}) => { const M = mundo(Object.assign({ obs: [{ t: T0 - MIN, tx }], status: tx, antes: 'outra|' + (T0 - DIA), conv: 'aberta', ms: [msg('usuario', T0 - 3 * H, 'bom dia')], produto }, o)); await W.evoUm(M.env, 77); return { z: M.S.zap, tx: M.S.zap.join(' ¦ '), n: M.cnt('b1148_port'), video: M.S.zap.includes(W.ANU_VIDEO) }; };
const PORT = /troca do seu contrato já está andando no banco/, EMP = /já aprovou o seu empréstimo.*dinheiro cair/, SA = 'AG SALDO + ANUENCIA';
for (const [n, p, tx, port] of [['Port com Refin em AG SALDO + ANUENCIA (caso real)', 'Port com Refin', SA, 1], ['Portabilidade', 'Portabilidade', SA, 1], ['Refin da Port ainda em AG SALDO', 'Refin da Port', SA, 1], ['Refin da Port com o saldo já pago', 'Refin da Port', ANU, 0], ['empréstimo novo', 'Margem Livre', ANU, 0]]) { const r = await roda(p, tx); T(n, r.z.length > 1 && r.video && PORT.test(r.tx) === !!port && EMP.test(r.tx) === !port && r.n === port, r); }
const r0 = await roda('Port com Refin', SA, { env: { B1148: '0' } }); T('B1148 = 0: texto de antes', EMP.test(r0.tx) && !PORT.test(r0.tx), r0);
console.log('teste_b1148: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
