// Teste SEM ENVIO da B1021 (engenheiro 27/12, falhas 4341 e 4553): régua de troca do C6 reprovada na esteira para quando a troca já foi refeita.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1021.mjs (W8SRC=outra cópia). Mundo de mentira igual ao teste_b818; dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1021_teste.mjs', SRC.replace('export default {', 'const WORKER818 = {') + '\nexport { rptRoda, h818, rep818 };\n');
const W = await import('/tmp/worker_b1021_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };

const SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', FONE = '5511900000818', CPF = '00000000191';
const LIMITE = 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.';
// ---------- mundo de mentira ----------
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 };   // B822: cada cenário começa sem pausa de leitura do New Corban
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ B936: '0' /* aqui se mede cada aviso; a lista única tem o teste_b936 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], pedidos: [], conv: o.conv === undefined ? { _id: 'conv818', isFechado: false, departamento: { _id: SID, nome: 'Atendimento' } } : o.conv, msgs: o.msgs || [], props: o.props || [], falha: o.falha || {}, obs: o.obs || {}, vazio: o.vazio || {} };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) {
      if (/\/api\/v2\/conversations\/chatId\//.test(u)) return S.conv ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/api\/v2\/conversations\/[^/]+\/messages/.test(u)) return R({ messages: S.msgs });
      if (/\/api\/whatsapp\/message\//.test(u) && m === 'POST') { const b = JSON.parse(op.body || '{}'); S.envios.push({ sid: decodeURIComponent(u.split('/').pop()), numero: b.number, texto: String(b.message || '') }); return R({ ok: true }); }
      return R({});
    }
    if (/newcorban/.test(u)) {
      let mm; if ((mm = u.match(/\/proposals\/(\d+)\/observations/))) return R({ data: (S.obs[mm[1]] || []).map(text => ({ text })) });
      if ((mm = u.match(/\/proposals\/(\d+)$/))) { if (S.falha[mm[1]]) return S.falha[mm[1]] === 429 ? R({ message: LIMITE }, 429) : R({}, S.falha[mm[1]]); if (S.vazio[mm[1]]) return R({}); const p = S.props.find(x => +x.id === +mm[1]); return p ? R({ data: p }) : R({}, 404); }
      if (/\/proposals\?search=/.test(u)) { if (S.falha.busca) return R({}, S.falha.busca); return R({ data: S.props, meta: {} }); }
      return R({ data: [], meta: {} });
    }
    return R({});
  };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || ''; const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 30 * 864e5);
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]').join('\n'); } catch (e) { return String(KVM.get('log:f2') || ''); } };   // o registro (log) da nuvem fica no KV, uma linha por item
  const falhas = () => { try { return db.prepare('SELECT linha FROM falhas').all().map(x => x.linha); } catch (e) { return []; } };
  const leu = id => S.pedidos.filter(p => new RegExp('/proposals/' + id + '$').test(p)).length;
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  poe('batida_viva', String(AGORA));   // computador ligado: os avisos à Stefany caem na fila do WhatsApp Web (itens AVN_), dá para contar
  return { db, env, S, kv, poe, cnt, reg, falhas, leu, fila };
}
const msg = (autor, min, tx) => ({ autor, createdAt: new DataReal(AGORA - min * 60000).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const prop = (id, desc, extra = {}) => Object.assign({ id, stage: extra.stage === undefined ? 'in_progress' : extra.stage, customer: { cpf: CPF, name: 'CLIENTE TESTE DA SILVA', phones: [{ area_code: '11', number: '900000818' }] }, proposal: { product: { id: 10 }, bank: { id: 626, name: 'Banco C6' }, released_amount: 0 }, bank_reference: { bank_status: extra.st || 'ANDAMENTO', bank_status_description: desc, proposal_number: '9' + id }, contracts: [{ origin_bank_code: 149, origin_bank_name: 'Facta' }], dates: { created_at: '2026-12-20 00:30:00' } });
const regua = (o = {}) => Object.assign({ id: 1001, refin: 1002, troco: 3021.27, fone: FONE, nm: 'Cliente', bco: 'Facta', conv: 'conv818', sid: SID, h: '', cria: AGORA - 3 * 3600000, prox: AGORA - 60000, passo: 0, st: { 1001: 'AG SALDO', 1002: 'AGUARDA SLDO PORT' }, ass: AGORA - 3 * 3600000, ret: 0, num: '980000001', c6: 1, stT: 0, par815: 1 }, o);
const vivos = [prop(1001, 'AG SALDO'), prop(1002, 'AGUARDA SLDO PORT')];
const aberta = [msg('usuario', 60, 'bom dia')], fechada = [msg('usuario', 30 * 60, 'oi')];
const RET = ['Proposta Retida pela Núclea. Motivo: 001 - Retenção do Cliente', 'API', 'AG SALDO'];
const FALHA_RE = /PENDENTE|N[ÃA]O lida|n[ãa]o apareceu|n[ãa]o assumiu|falhou|PAROU|precisa do computador|sem resultado|n[ãa]o consegui|n[ãa]o deu|caminho antigo|erro ao|travou|recusou|HTTP [45]\d\d/i;

const P = (id, parc, x = {}) => { const p = prop(id, x.desc || 'AJUSTAR REFIN', x); p.proposal.installment_amount = parc; if (x.prod) p.proposal.product.id = x.prod; if (x.cpf) p.customer.cpf = x.cpf; return p; };
const roda = async (props, e818, o = {}) => { const M = mundo({ msgs: fechada, props, falha: o.falha, env: o.env }); M.poe('c6_esteira', { t: AGORA, p: { '980000001': o.est || { s: 'REP', a: 'REPROVADA', f: '' } } });
  M.poe('rpt:1001', regua({ d0: AGORA - 3 * 86400000, lido: AGORA - 3 * 86400000, ass: AGORA - 3 * 86400000, cria: AGORA - 3 * 86400000, st: { 1001: 'AJUSTAR REFIN', 1002: 'AGUARDA SLDO PORT' }, e818 }));
  await W.rptRoda(M.env); M.R = JSON.parse(M.kv('rpt:1001')); M.mudo = M.S.envios.length === 0 && M.fila().length === 0; return M; };
const velhas = [P(1001, 374.93), P(1002, 374.93, { prod: 9 })], nova = P(1050, 374.93, { desc: 'ANALISE CREDITO' });
let M = await roda([...velhas, nova], 3);
T('A01 refeita: a régua para na 4ª leitura', /já refeita na 91050.*B1021/.test(M.R.fim || ''), M.R);
T('A02 nada ao cliente nem à Stefany, nenhuma falha', M.mudo && M.falhas().length === 0 && !FALHA_RE.test(M.reg()), { f: M.falhas(), r: M.reg() });
T('A03 contador', M.cnt('b1021_refeita') === 1);
M = await roda([...velhas, nova], 213); T('A04 régua já esperando há dias (volta 214): para', /B1021/.test(M.R.fim || ''), M.R);
M = await roda([...velhas, nova], 0); T('B01 1ª leitura: espera, como antes', !M.R.fim && M.R.e818 === 1 && M.mudo, M.R);
const segue = async (nome, props, o) => { const M = await roda(props, 3, o); T(nome, !M.R.fim && M.R.e818 === 4 && M.mudo && M.falhas().some(l => /não consegui confirmar a reprovação/.test(l)), { R: M.R, f: M.falhas() }); };
await segue('B02 sem outra proposta: segue esperando e avisa', velhas);
await segue('B03 outra parcela não conta', [...velhas, P(1050, 574.44)]);
await segue('B04 a nova também reprovada não conta', [...velhas, P(1050, 374.93, { st: 'REPROVADA', stage: null })]);
await segue('B05 proposta mais velha não conta', [...velhas, P(900, 374.93)]);
await segue('B06 outro CPF não conta', [...velhas, P(1050, 374.93, { cpf: '00000000272' })]);
await segue('B07 só o refin (outro produto) não conta', [...velhas, P(1050, 374.93, { prod: 9 })]);
await segue('B08 busca com erro: como era', [...velhas, nova], { falha: { busca: 500 } });
await segue('B09 B1021 = 0: como era', [...velhas, nova], { env: { B1021: '0' } });
M = await roda([...velhas, nova], 3, { est: { s: 'AND', a: 'AG SALDO', f: 'CONCLUÍDO' } }); T('B10 esteira viva: a B1021 não entra', !/B1021/.test(M.R.fim || '') && !M.R.e818, M.R);
console.log('teste_b1021: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
