// Teste SEM ENVIO da B1012 (engenheiro 26/12, falha 4532): resposta ao COMBINADO sem repetir o agente e sem esperar 30 min. Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1012.mjs [worker]
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, (h || 0) + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 24, 12, 1); const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.argv[2] || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1012_teste.mjs', SRC.replace('export default {', 'const WORKER1012 = {') + '\nexport { rptRoda };\nexport const NR = typeof notaRegua1005 === "function" ? notaRegua1005 : () => false;\n');
const W = await import('/tmp/worker_b1012_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

const SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', FONE = '5511900000893', CPF = '00000000191';
// ---------- mundo de mentira ----------
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', B820: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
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

const D0 = BR(2026, 12, 26, 19, 4), CB = BR(2026, 12, 26, 19, 6), T1 = BR(2026, 12, 26, 19, 10);
const comb = M => M.cli().filter(x => /acompanho a sua portabilidade de perto/i.test(x)).length;
async function cena(o = {}) { AGORA = T1;
  const M = mundo({ props: [prop(1001, 'ANDAMENTO'), prop(1002, 'AGUARDA SLDO PORT')], env: Object.assign({ AG_CHAVE: 'chave-de-mentira-do-teste' }, o.env), msgs: [m('nos', D0, 'Responde *COMBINADO* que eu sigo acompanhando'), ...(o.semFala ? [] : [m('usuario', CB, 'Combinado')])] });
  M.db.exec('DROP TABLE IF EXISTS agp; CREATE TABLE agp (id TEXT PRIMARY KEY, t0 INTEGER, t INTEGER, tc INTEGER, n INTEGER, cli TEXT)');
  if (o.tc) M.db.prepare('INSERT INTO agp VALUES (?, ?, ?, ?, 1, ?)').run('sessao01', o.tc, o.tc, o.tc, JSON.stringify([o.fone || FONE]));
  M.poe('rpt:1001', regua({ d0: o.d0 || D0, lido: D0, cip: 0, cipOk893: 0, st: { 1001: 'ANDAMENTO', 1002: 'AGUARDA SLDO PORT' } }));
  M.KVM.set('c6_esteira', JSON.stringify({ t: T1, tl: T1, p: { 980000001: { s: 'AND', a: 'AGUARDA REFIN', f: 'CONCLUÍDO', d: '26/12' } } }));
  await M.roda(T1); return { c: comb(M), n: M.cnt('b1012_agente'), esp: Math.round((+M.R().prox - T1) / MIN), M }; }
const v = x => ({ c: x.c, n: x.n, esp: x.esp });
let r = await cena(); T('sem agente → resposta padrão sai, 1 vez', r.c === 1 && !r.n, v(r)); T('já respondido → volta aos 30 min', r.esp === 30, v(r));
await r.M.roda(T1 + 31 * MIN); T('não repete', comb(r.M) === 1);
r = await cena({ tc: T1 - 2 * MIN }); T('agente chamado depois da fala → não sai', r.c === 0 && r.n === 1, v(r));
await r.M.roda(T1 + 31 * MIN); T('e não sai mais tarde', comb(r.M) === 0);
r = await cena({ tc: CB - MIN }); T('agente chamado ANTES da fala → sai', r.c === 1, v(r));
r = await cena({ tc: T1 - 2 * MIN, fone: '5511900000001' }); T('agente com outro cliente → sai', r.c === 1, v(r));
r = await cena({ semFala: 1 }); T('sem a resposta dele → lê de novo em 5 min', r.esp === 5 && !r.c, v(r));
r = await cena({ semFala: 1, d0: T1 - 3 * H }); T('mais de 2 h do Dia 0 → 30 min', r.esp === 30, v(r));
r = await cena({ tc: T1 - 2 * MIN, env: { B1012: '0' } }); T('B1012 = 0 → como era', r.c === 1 && !r.n, v(r));
r = await cena({ semFala: 1, env: { B1012: '0' } }); T('B1012 = 0 → 30 min', r.esp === 30, v(r));
console.log('teste_b1012: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
