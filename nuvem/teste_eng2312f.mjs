// Engenheiro 23/12 (falhas 3843-3845, 3851-3852): RPT_COPIA. SEM ENVIO; dados falsos. uso: TZ=UTC node --no-warnings nuvem/teste_eng2312f.mjs [worker]
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.argv[2] || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_eng2312f_teste.mjs', SRC.replace('export default {', 'const WORKER815 = {') + '\nexport { nvConv, zrSidDe, sid815, par815, naoAss815, naoAssSt815, troco815, rptVe, rptRoda, rptCopia, rptRotulo, RPT_TX, janela640 };\n');
const W = await import('/tmp/worker_eng2312f_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 600)); } };

const SID_A = '11111111-aaaa-4aaa-8aaa-aaaaaaaaaaaa', SID_B = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const FONE = '5511900000815', CPF = '00000000191';
// ---------- mundo de mentira ----------
// Um banco só para todos os cenários (a nuvem cria as tabelas dela uma vez por carga); cada cenário começa com as tabelas vazias.
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], pedidos: [], conv: o.conv || null, msgs: o.msgs || [], props: o.props || [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) {
      if (/\/api\/v2\/conversations\/chatId\//.test(u)) return S.conv && u.endsWith('/' + FONE) ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/api\/v2\/conversations\/[^/]+\/messages/.test(u)) return R({ messages: S.msgs });
      if (/\/api\/whatsapp\/message\//.test(u) && m === 'POST') { const b = JSON.parse(op.body || '{}'); S.envios.push({ sid: decodeURIComponent(u.split('/').pop()), numero: b.number, texto: String(b.message || '') }); return R({ ok: true }); }
      return R({});
    }
    if (/newcorban/.test(u)) {
      let mm; if ((mm = u.match(/\/proposals\/(\d+)\/observations/))) return R({ data: [] });
      if ((mm = u.match(/\/proposals\/(\d+)$/))) { const p = S.props.find(x => +x.id === +mm[1]); return p ? R({ data: p }) : R({}, 404); }
      if (/\/proposals\?search=/.test(u)) return R({ data: S.props.slice().sort((a, b) => b.id - a.id), meta: {} });
      return R({ data: [], meta: {} });
    }
    return R({});
  };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || ''; const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 30 * 864e5);
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = () => String(KVM.get('log:f2') || '');   // o registro (log) da nuvem fica no KV
  return { db, env, S, kv, poe, cnt, reg };
}
const msg = (autor, min, tx) => ({ autor, createdAt: new DataReal(AGORA - min * 60000).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const prop = (id, prodId, stage, st, desc, extra = {}) => Object.assign({ id, stage, customer: { cpf: CPF, name: 'CLIENTE TESTE DA SILVA', phones: [{ area_code: '11', number: '900000815' }] }, proposal: { product: { id: prodId }, bank: { id: 626, name: 'Banco C6' }, released_amount: extra.lib || 0 }, bank_reference: { bank_status: st, bank_status_description: desc, proposal_number: '9' + id }, contracts: [{ origin_bank_code: 149, origin_bank_name: 'Facta' }], dates: { created_at: '2026-12-23 00:30:00' } }, extra.mais || {});
const convSem = { _id: 'conv815', isFechado: false }; const convCom = { _id: 'conv815', isFechado: false, departamento: { _id: SID_B, nome: 'Atendimento' } };


const roda = async (tx, env = {}) => { const M = mundo({ conv: { ...convCom }, msgs: [msg('empresa', 60, 'Bom dia'), msg('usuario', 5, tx)], props: [], env }); M.poe('rpt:77', { id: 77, refin: 78, fone: FONE, nm: 'Teste', bco: 'Facta', conv: 'conv815', sid: SID_B, h: '', cria: AGORA - 864e5, prox: AGORA - 1000, passo: 1, st: {}, stT: AGORA, ass: AGORA - 864e5, ret: 0, num: '977', c6: 0, par815: 1, d0: AGORA - 864e5, lido: AGORA - 40 * 60000 }); await W.rptRoda(M.env); return { R: JSON.parse(M.kv('rpt:77') || '{}'), reg: M.reg(), env: M.S.envios }; };
const parou = x => /oferta\/desist/.test(String(x.R.fim || '')) || !!x.R.pz893;   // B893 (24/12): fala de oferta/desistência agora PAUSA a régua (pz893) em vez de encerrar; aqui interessa só se a fala foi TRATADA como oferta/desistência
const nossa = W.RPT_TX.d0('Teste', 'Facta', 521.1);
let x = await roda(nossa); T('nossa mensagem encaminhada → a régua não para', !parou(x) && x.R.lido === AGORA - 5 * 60000, x); T('e não vira COMBINADO', !x.R.comb, x.R); T('registra', /encaminhou de volta/.test(x.reg), x.reg);
x = await roda(nossa, { RPT_COPIA: '0' }); T('RPT_COPIA = 0 → como antes (para)', parou(x), x.R);
for (const t of ['Proposta 01', 'proposta 2', 'Feito a proposta 03', 'Proposta 1 assinada']) { x = await roda(t); T('rótulo não para: ' + t, !parou(x), x.R); }
for (const t of ['O banco me fez uma proposta', 'proposta melhor de 2000', 'Quero cancelar', 'cancelar a proposta 01', 'desisti da proposta 1', 'Me ofereceram 500 reais', 'não quero mais']) { x = await roda(t); T('continua parando: ' + t, parou(x), x.R); }
x = await roda('Quero cancelar'); T('B893: oferta/desistência pausa (não encerra)', !x.R.fim && !!x.R.pz893, x.R); x = await roda('Quero cancelar', { B893_PAUSA: '0' }); T('B893_PAUSA = 0 → encerra como antes', /oferta\/desist/.test(String(x.R.fim || '')) && !x.R.pz893, x.R);
x = await roda('COMBINADO'); T('COMBINADO continua valendo', !parou(x) && !W.rptCopia({}, 'COMBINADO'), x.R);
console.log('ENG2312F: ' + ok + ' ok, ' + er + ' erro(s)'); process.exit(er ? 1 : 0);
