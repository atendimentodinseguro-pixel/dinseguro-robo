// Teste da B1144 — régua com benefício bloqueado: sem 135, TBM lido antes, dias parados fora do C6. Dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1144.mjs
// Sem cliente real: CPFs, telefones, nomes e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, (h || 0) + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 23, 10, 5); const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1144_teste.mjs', SRC.replace('export default {', 'const WORKER893 = {') + '\nexport { rptRoda, rptUtil, pfFase, b893P, b893C, rptDia893, rptDM893, rptEhUtil893, rptAntes893, rptEnvio893, rptBase893 };\n');
const W = await import('/tmp/worker_b1144_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

const SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', FONE = '5511900000893', CPF = '00000000191';
// ---------- mundo de mentira ----------
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ B1217: '0' /* os textos novos da portabilidade (vídeo depois da anuência) estão no teste_b1217; aqui se confere o caminho de antes */, ZR_API_KEY: 'k', NC_TOKEN: 'n', B820: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], pedidos: [], conv: { _id: 'conv893', isFechado: false, departamento: { _id: SID, nome: 'Atendimento' } }, msgs: o.msgs || [], props: o.props || [], obs: o.obs || {}, obsFalha: o.obsFalha || {} };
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
  return { db, env, S, kv, poe, cnt, reg, fila, cli, avisos, agente, motivo, obsLidas, R, roda };
}
const m = (autor, t, tx) => ({ autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const prop = (id, desc, extra = {}) => Object.assign({ id, stage: 'in_progress', customer: { cpf: CPF, name: 'CLIENTE TESTE DA SILVA', phones: [{ area_code: '11', number: '900000893' }] }, proposal: { product: { id: 10 }, bank: { id: 626, name: extra.banco || 'Banco C6' }, released_amount: 0 }, bank_reference: { bank_status: 'ANDAMENTO', bank_status_description: desc, proposal_number: '9' + id }, contracts: [{ origin_bank_code: 149, origin_bank_name: 'Facta' }], dates: Object.assign({ created_at: '2026-12-15 00:30:00' }, extra.dates || {}) });
const vivos = [prop(1001, 'AG SALDO'), prop(1002, 'AGUARDA SLDO PORT')];
// régua já com o Dia 0 enviado em 22/12 10:00 e o pedido do saldo no mesmo dia (contagem normal: Dia 1 = 23/12)
const regua = (o = {}) => Object.assign({ id: 1001, refin: 1002, troco: 3021.27, fone: FONE, nm: 'Cliente', bco: 'Facta', conv: 'conv893', sid: SID, h: '', cria: BR(2026, 12, 22, 9, 0), prox: 0, passo: 0, st: { 1001: 'AG SALDO', 1002: 'AGUARDA SLDO PORT' }, ass: BR(2026, 12, 22, 9, 0), ret: 0, num: '980000001', c6: 1, stT: 0, par815: 1, d0: BR(2026, 12, 22, 10, 0), lido: BR(2026, 12, 22, 10, 0), cip: BR(2026, 12, 22, 12, 0), cipOk893: 1 }, o);
const SEG = 'Tipo de bloqueio: 1 - Bloqueado pelo segurado', TBM = 'Tipo de bloqueio: 2 - Bloqueado por TBM';
const cen = (o = {}) => { const c6 = o.c6 !== 0, sp = c6 ? 'AGUARDA REFIN' : '264 - PORTABILIDADE AGUARDANDO DESBLOQUEIO', sr = c6 ? 'AGUARDA DESBLOQ BNF' : 'AGUARDANDO SALDO'; const bn = c6 ? {} : { banco: 'Facta Financeira' };
  const M = mundo({ props: [prop(1001, sp, bn), prop(1002, sr, bn)], obs: o.obs || {}, obsFalha: o.falha || {}, env: o.env }); M.poe('rpt:1001', regua(Object.assign({ st: { 1001: sp, 1002: sr } }, c6 ? { cip: 0, cipOk893: 0 } : { c6: 0, cip: 0, cipOk893: 0 }, o.r || {}))); return M; };
const dbq = M => M.cli().filter(x => /bloqueado para empr/i.test(x)), dias = M => M.cli().filter(x => /\bDia \d/i.test(x));
{ const M = cen({ obs: { 1002: [SEG] } }); await M.roda(BR(2026, 12, 23, 10, 5)); T('bloqueio pelo segurado: manda, sem 135', dbq(M).length === 1 && !/135/.test(dbq(M)[0]) && /Meu INSS/.test(dbq(M)[0]), M.cli()); }
{ const M = cen({ obs: { 1002: [TBM] } }); await M.roda(BR(2026, 12, 23, 10, 5)); T('C6 bloqueado sem leitura da esteira: nenhum Dia', dias(M).length === 0, M.cli()); T('TBM: não manda e conta', dbq(M).length === 0 && M.cnt('b1144_tbm') === 1 && !M.R().dbqAv, [M.cli(), M.R(), M.reg()]); AGORA += 40 * MIN; await M.roda(AGORA); T('TBM: segue sem mandar, conta 1 vez', dbq(M).length === 0 && M.cnt('b1144_tbm') === 1); M.S.obs[1002] = [SEG]; AGORA += 40 * MIN; await M.roda(AGORA); T('deixou de ser TBM: manda', dbq(M).length === 1, M.reg()); }
{ const M = cen({ falha: { 1002: 1 } }); await M.roda(BR(2026, 12, 23, 10, 5)); T('leitura falhou: espera', dbq(M).length === 0 && M.R().f44 === 1, M.R()); for (let i = 0; i < 2; i++) { AGORA += 11 * MIN; await M.roda(AGORA); } T('3ª falha: manda', dbq(M).length === 1, [M.R(), M.reg()]); }
{ const M = cen({ obs: { 1002: [TBM] }, env: { B1144: '0' } }); await M.roda(BR(2026, 12, 23, 10, 5)); T('B1144 = 0: manda como antes', dbq(M).length === 1, M.reg()); }
{ const M = cen({ c6: 0, obs: { 1001: [SEG] }, r: { ret: BR(2026, 12, 30, 12, 0) } }); for (const d of [23, 24, 28]) await M.roda(BR(2026, 12, d, 10, 5)); T('fora do C6, parada no desbloqueio: nenhum Dia', dias(M).length === 0 && M.cnt('b1144_para') === 1 && +M.R().passo === 0, [M.cli(), M.R()]); }
{ const M = cen({ c6: 0, obs: { 1001: [SEG] }, r: { ret: BR(2026, 12, 30, 12, 0) }, env: { B1144: '0' } }); await M.roda(BR(2026, 12, 24, 10, 5)); T('B1144 = 0: o Dia saía mesmo bloqueada', dias(M).length === 1, M.cli()); }
{ const M = cen({ c6: 0, obs: { 1001: [SEG] } }); await M.roda(BR(2026, 12, 28, 10, 5)); T('parada', dias(M).length === 0); M.S.props[0] = prop(1001, '262 - AGUARDANDO CIP', { banco: 'Facta Financeira' }); await M.roda(BR(2026, 12, 28, 15, 0)); T('liberou: não manda Dia atrasado na hora', dias(M).length === 0 && !M.R().blq44, [M.cli(), M.R()]); await M.roda(BR(2026, 12, 29, 10, 6)); T('liberou: no dia útil seguinte sai o Dia 1', dias(M).length === 1 && /Dia 1/i.test(dias(M)[0]), [M.cli(), M.R(), M.reg()]); }
console.log('B1144:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
