// Teste SEM ENVIO da B1005 (engenheiro 26/12, falhas 4508 e 4509): a régua da portabilidade respeita a nota "não mandar régua" e não fala em pedido do saldo com documento pendente no C6. Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1005.mjs [worker]
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, (h || 0) + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 24, 12, 1); const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.argv[2] || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1005_teste.mjs', SRC.replace('export default {', 'const WORKER1005 = {') + '\nexport { rptRoda };\nexport const NR = typeof notaRegua1005 === "function" ? notaRegua1005 : () => false;\n');
const W = await import('/tmp/worker_b1005_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

const SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', FONE = '5511900000893', CPF = '00000000191';
// ---------- mundo de mentira ----------
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ B1217: '0' /* os textos novos da portabilidade (vídeo depois da anuência) estão no teste_b1217; aqui se confere o caminho de antes */, ZR_API_KEY: 'k', NC_TOKEN: 'n', B820: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], pedidos: [], conv: { _id: 'aaaaaaaaaaaaaaaaaaaa0893', isFechado: false, departamento: { _id: SID, nome: 'Atendimento' } }, msgs: o.msgs || [], props: o.props || [], obs: o.obs || {}, obsFalha: o.obsFalha || {} };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) {
      if (/\/api\/v2\/conversations\/chatId\//.test(u)) return S.conv ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/api\/v2\/conversations\/[^/]+\/messages/.test(u)) return R({ messages: S.msgs });
      if (/\/api\/whatsapp\/message\//.test(u) && m === 'POST') { const b = JSON.parse(op.body || '{}'); S.envios.push({ numero: b.number, texto: String(b.message || '') }); return R({ ok: true }); }
      return R({});
    }
    if (/newcorban/.test(u)) {
      let mm; if ((mm = u.match(/\/proposals\/(\d+)\/observations/))) { if (S.obsFalha[mm[1]]) return R({}, 500); return R({ data: (S.obs[mm[1]] || []).map(text => ({ text })) }); }
      if ((mm = u.match(/\/proposals\/(\d+)$/))) { const p = S.props.find(x => +x.id === +mm[1]); return p ? R({ data: p }) : R({}, 404); }
      return R({ data: [], meta: {} });
    }
    return R({});
  };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || ''; const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 60 * 864e5);
  const cnt = k => db.prepare('SELECT n FROM cnt WHERE k = ?').all(k).reduce((a, x) => a + Number(x.n || 0), 0);   // soma de todos os dias
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]').join('\n'); } catch (e) { return String(KVM.get('log:f2') || ''); } };
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  const TUDO = [], AVIS = [];   // a fila do WhatsApp Web esquece o que é velho: o teste junta, volta a volta, tudo o que saiu
  const cli = () => TUDO.slice();   // tudo o que a régua mandou ao cliente (fila do WhatsApp Web + Zap), na ordem
  const avisos = () => AVIS.slice();   // avisos à Stefany
  const agente = () => db.prepare("SELECT n FROM cnt WHERE k LIKE 'agc:%'").all().reduce((a, x) => a + Number(x.n || 0), 0);   // quantas vezes a nuvem chamou o agente
  const motivo = () => { const r = db.prepare("SELECT v FROM kv WHERE k LIKE 'agquem:%' LIMIT 1").get(); try { return r ? JSON.parse(r.v).m : ''; } catch (e) { return ''; } };
  const obsLidas = id => S.pedidos.filter(p => new RegExp('/proposals/' + id + '/observations').test(p)).length;
  const R = id => JSON.parse(kv('rpt:' + (id || 1001)) || '{}');
  const roda = async t => { if (t) AGORA = t; poe('batida_viva', String(AGORA)); db.prepare("DELETE FROM kv WHERE k = 'wa_ord'").run(); S.envios.length = 0; const r = await W.rptRoda(env); for (const q of fila()) { if (/^RPT_/.test(q.h)) TUDO.push(String(q.texto)); else if (/^AVN_/.test(q.h)) AVIS.push(String(q.texto)); } for (const e of S.envios) TUDO.push(e.texto); return r; };
  const nc = id => S.pedidos.filter(p => new RegExp('/proposals/' + id + '$').test(p)).length;   // leituras de status no New Corban
  return { db, env, S, KVM, kv, poe, cnt, reg, fila, cli, avisos, agente, motivo, obsLidas, nc, R, roda };
}
const m = (autor, t, tx) => ({ autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const prop = (id, desc, extra = {}) => Object.assign({ id, stage: 'in_progress', customer: { cpf: CPF, name: 'CLIENTE TESTE DA SILVA', phones: [{ area_code: '11', number: '900000893' }] }, proposal: { product: { id: 10 }, bank: { id: 626, name: extra.banco || 'Banco C6' }, released_amount: 0 }, bank_reference: { bank_status: 'ANDAMENTO', bank_status_description: desc, proposal_number: '9' + id }, contracts: [{ origin_bank_code: 149, origin_bank_name: 'Facta' }], dates: Object.assign({ created_at: '2026-12-15 00:30:00' }, extra.dates || {}) });
const vivos = [prop(1001, 'AG SALDO'), prop(1002, 'AGUARDA SLDO PORT')];
// régua já com o Dia 0 enviado em 22/12 10:00 e o pedido do saldo no mesmo dia (contagem normal: Dia 1 = 23/12)
const regua = (o = {}) => Object.assign({ id: 1001, refin: 1002, troco: 3021.27, fone: FONE, nm: 'Cliente', bco: 'Facta', conv: 'aaaaaaaaaaaaaaaaaaaa0893', sid: SID, h: '', cria: BR(2026, 12, 22, 9, 0), prox: 0, passo: 0, st: { 1001: 'AG SALDO', 1002: 'AGUARDA SLDO PORT' }, ass: BR(2026, 12, 22, 9, 0), ret: 0, num: '980000001', c6: 1, stT: 0, par815: 1, d0: BR(2026, 12, 22, 10, 0), lido: BR(2026, 12, 22, 10, 0), cip: BR(2026, 12, 22, 12, 0), cipOk893: 1 }, o);
// 1) leitura da nota
const N = (tx, num) => W.NR('🧑‍💻 AGENTE NUVEM 18:16 — X\n' + tx, num);
T('nota real', N('⛔ NUVEM/ROBÔ: não mandar régua, não anexar documento, não mandar link, não cobrar, não digitar.'));
T('no meio da lista', N('⛔ NUVEM: não mandar link, não mandar a régua, não cobrar.'));
T('com o número desta', N('⛔ NUVEM: não mandar régua da 980000001.', '980000001'));
T('número de outra → não vale', !N('⛔ NUVEM: não mandar régua da 980000009.', '980000001'));
T('hoje → não vale', !N('⛔ NUVEM: não mandar régua hoje.'));
T('até → não vale', !N('⛔ NUVEM: não mandar régua até o documento entrar.'));
T('só link → não vale', !N('⛔ NUVEM: não mandar link, não cobrar.'));
T('sem ⛔ → não vale', !N('ENGENHEIRO: não mandar régua.'));
// 2) régua inteira: hora do Dia 1 (23/12 10h)
const t1 = BR(2026, 12, 23, 10, 30), CRIA = BR(2026, 12, 22, 9, 0), NOTA = '🧑‍💻 AGENTE NUVEM 09:00 — X\n⛔ NUVEM/ROBÔ: não mandar régua, não cobrar.';
async function dia1(msgs, env, r) { const M = mundo({ props: vivos, msgs, env }); M.poe('rpt:1001', regua(r)); await M.roda(t1); return { cli: M.cli(), fim: M.R().fim || '', n: M.cnt('b1005_nota'), ag: M.agente(), falhas: M.db.prepare('SELECT linha FROM falhas').all(), M }; }
let r = await dia1([]); T('sem nota → Dia 1 sai', r.cli.length === 1 && /Dia 1 de 5/.test(r.cli[0]) && !r.fim, r.cli);
r = await dia1([m('comentario', t1 - H, NOTA)]); T('com nota → nada sai e a régua encerra', !r.cli.length && /B1005/.test(r.fim) && r.n === 1, [r.cli, r.fim]); T('não vira falha nem chama agente', !r.falhas.length && !r.ag, r.falhas);
await r.M.roda(t1 + 26 * H); T('no dia seguinte continua parada', !r.M.cli().length, r.M.cli());
r = await dia1([m('comentario', CRIA - H, NOTA)]); T('nota de antes desta régua → não vale', r.cli.length === 1, r);
r = await dia1([m('comentario', t1 - H, NOTA.replace('🧑‍💻 AGENTE NUVEM', '☁️ NUVEM'))]); T('nota da própria nuvem → não vale', r.cli.length === 1, r.fim);
r = await dia1([m('usuario', CRIA - H, NOTA)]); T('texto do cliente → não vale', !/B1005/.test(r.fim), r.fim);
r = await dia1([m('comentario', t1 - H, NOTA)], { B1005: '0' }); T('B1005 = 0 → como era', r.cli.length === 1, r);
r = await dia1([m('comentario', t1 - H, NOTA)], {}, { conv: 'bbbbbbbbbbbbbbbbbbbb0001' }); T('nota na conversa nova, régua com a antiga → para', !r.cli.length && /B1005/.test(r.fim), r);
// 3) documento pendente no C6
async function cip(f, env) { const M = mundo({ props: [prop(1001, 'ANDAMENTO'), prop(1002, 'PENDENTE X')], env }); M.poe('rpt:1001', regua({ cip: 0, cipOk893: 0, st: { 1001: 'ANDAMENTO', 1002: 'PENDENTE X' } })); const est = x => M.KVM.set('c6_esteira', JSON.stringify({ t: t1, tl: t1, p: { 980000001: { s: 'AND', a: 'AGUARDA REFIN', f: x, d: '22/12' } } })); est(f); await M.roda(t1); const a = M.cli().filter(x => /pedido do saldo/.test(x)).length; est('CONCLUÍDO'); await M.roda(t1 + H); return { a, b: M.cli().filter(x => /pedido do saldo/.test(x)).length, c: M.cnt('b1005_doc') }; }
r = await cip('CONCLUÍDO'); T('documento certo → a mensagem sai, uma vez', r.a === 1 && r.b === 1 && !r.c, r);
r = await cip('AGUARDANDO ENVIO DOC.'); T('documento pendente → espera; entrou → sai', r.a === 0 && r.b === 1 && r.c === 1, r);
r = await cip('AGUARDANDO ENVIO DOC.', { B1005: '0' }); T('B1005 = 0 → como era', r.a === 1, r);
console.log('teste_b1005: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
