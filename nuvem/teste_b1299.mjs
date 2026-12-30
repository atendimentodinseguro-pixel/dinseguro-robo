// Teste SEM ENVIO da B1299 (engenheiro 30/12, falha 5698): com o desbloqueio já pedido na conversa, a régua não diz 'não precisa fazer nada'. Dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1299.mjs   (WORKER=outra cópia). Régua REAL da nuvem, banco e internet de mentira (mundo da teste_b1217).
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, (h || 0) + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 23, 10, 5); const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1299_teste.mjs', SRC.replace('export default {', 'const WORKER893 = {') + '\nexport { rptRoda, rptUtil, pfFase, b893P, b893C, rptDia893, rptDM893, rptEhUtil893, rptAntes893, rptEnvio893, rptBase893 };\nexport const TX17 = typeof anu1217 === "function" ? { RPT_TX, RPT_MARCA, PORT_VIDEO1217, dia1217 } : null;\n');
const W = await import('/tmp/worker_b1299_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

const SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', FONE = '5511900000893', CPF = '00000000191';
// ---------- mundo de mentira ----------
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', B820: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { videos: [], videoRuim: 0, envios: [], pedidos: [], conv: { _id: 'conv893', isFechado: false, departamento: { _id: SID, nome: 'Atendimento' } }, msgs: o.msgs || [], props: o.props || [], obs: o.obs || {}, obsFalha: o.obsFalha || {} };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) {
      if (/\/api\/v2\/conversations\/chatId\//.test(u)) return S.conv ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/api\/v2\/conversations\/[^/]+\/messages/.test(u)) return R({ messages: S.msgs });
      if (/\/api\/whatsapp\/message\//.test(u) && m === 'POST') { const b = JSON.parse(op.body || '{}'); if (b.type === 'video') { S.videos.push(b.url); return S.videoRuim ? R({}, 500) : R({ ok: true }); } S.envios.push({ numero: b.number, texto: String(b.message || '') }); return R({ ok: true }); }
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

if (!W.TX17) { T('a versão não tem a B1217', false); console.log('teste_b1217: 0 certos · 1 errados'); process.exit(1); }
const { PORT_VIDEO1217: VID, RPT_TX } = W.TX17, d23 = (h, mi) => BR(2026, 12, 23, h, mi || 0);
const ESP = (M, a, s) => M.poe('c6_esteira', { t: AGORA, p: { 980000001: { s: s || 'AND', a, f: 'CONCLUÍDO', d: '22/12 11:00' } } });
const lt = (M, tx, t) => M.db.prepare('INSERT INTO lt (k, t, cpf, f8, fone, prop, banco, tipo, de, tx) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run('k' + t + tx.slice(0, 12), t, '', '', '', '980000001', 'FACTA', 'banco', 'New Corban', tx);
/* troca recém-assinada, sem nada enviado ainda */
const cen = (o = {}) => { const c6 = o.c6 !== 0, bn = c6 ? {} : { banco: 'Facta Financeira' }, sp = o.sp || (c6 ? 'AGUARDA REFIN' : 'AGUARDANDO CIP'), sr = o.sr || 'AGUARDANDO SALDO'; const M = mundo({ props: [prop(1001, sp, bn), prop(1002, sr, bn)], obs: o.obs || {}, env: o.env, msgs: o.msgs }); M.poe('rpt:1001', regua(Object.assign({ st: { 1001: sp, 1002: sr }, cria: d23(9), ass: d23(9), d0: 0, lido: 0, cip: 0, cipOk893: 0, c6: c6 ? 1 : 0 }, o.r || {}))); if (o.a) ESP(M, o.a); return M; };
const ini = M => M.cli().filter(x => /portabilidade est[áa] assinada ✅ Agora o banco est[áa] enviando/.test(x)), vid = M => M.cli().filter(x => /portabilidade já começou ✅/.test(x)), dias = M => M.cli().filter(x => /\bDia \d de 5/i.test(x)), d0v = M => M.cli().filter(x => /sua proposta está andando ✅/.test(x));

const dbq = M => M.cli().filter(x => /bloqueado para empréstimo/.test(x));
const PED = 'Luciana, a sua troca foi *aprovada*.\n\nAgora falta *desbloquear o benefício* no aplicativo Meu INSS.', VIDEO = 'Segue o passo a passo para realizar o desbloqueio do seu beneficio para empréstimo consignado.';
const CM = { a: 'AGUARDA REFIN', sr: 'CONSULTA MARGEM' };
{ const M = cen({ ...CM, msgs: [m('atendente', d23(9, 50), PED), m('atendente', d23(9, 51), VIDEO)] }); await M.roda(d23(10, 5)); T('pedimos o desbloqueio há 14 min: não diz que não precisa fazer nada', !M.cli().length && M.cnt('b1299_segura') === 1 && +M.R().d0 > 0 && +M.R().dbqAv === d23(9, 51), [M.cli(), M.R()]);
  await M.roda(d23(15)); await M.roda(BR(2026, 12, 24, 10, 6)); T('nem no dia seguinte, com o C6 em CONSULTA MARGEM', !ini(M).length && !M.R().fim && M.cnt('b1299_segura') === 1, [M.cli(), M.R()]); }
{ const M = cen({ ...CM, msgs: [m('atendente', d23(9, 51), VIDEO)] }); await M.roda(d23(10, 5)); M.S.props.find(p => p.id === 1002).bank_reference.bank_status_description = 'AGUARDA DESBLOQ BNF'; await M.roda(d23(11, 30)); T('o status volta para DESBLOQ no mesmo dia: não pede de novo', !M.cli().length, [M.cli(), M.R()]); await M.roda(BR(2026, 12, 24, 10, 6)); T('no dia útil seguinte: o lembrete de sempre, 1 vez', dbq(M).length === 1, [M.cli(), M.R()]); }
{ const M = cen(CM); await M.roda(d23(10, 5)); T('sem pedido na conversa: a mensagem da assinatura sai como antes', ini(M).length === 1 && !M.cnt('b1299_segura'), M.cli()); }
{ const M = cen({ ...CM, msgs: [m('atendente', d23(8, 30), VIDEO), m('atendente', d23(9, 40), 'Boa notícia: o banco já confirmou o seu *desbloqueio* ✅')] }); await M.roda(d23(10, 5)); T('já desbloqueou: sai como antes', ini(M).length === 1, M.cli()); }
{ const M = cen({ ...CM, msgs: [m('usuario', d23(9, 40), 'como faço para desbloquear o benefício?')] }); await M.roda(d23(10, 5)); T('só o cliente falou de desbloqueio: sai como antes', M.cli().length === 1 && !M.cnt('b1299_segura'), M.cli()); }
{ const M = cen({ ...CM, msgs: [m('comentario', d23(9, 40), 'AGENTE: falta desbloquear o benefício')] }); await M.roda(d23(10, 5)); T('nota interna não conta', M.cli().length === 1 && !M.cnt('b1299_segura'), M.cli()); }
{ const M = cen({ ...CM, msgs: [m('atendente', BR(2026, 12, 18, 9), VIDEO)] }); await M.roda(d23(10, 5)); T('pedido de 5 dias atrás não segura', ini(M).length === 1, M.cli()); }
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO', msgs: [m('atendente', d23(9, 50), VIDEO)] }); await M.roda(d23(10, 5)); T('anuência já feita: o vídeo do prazo sai como antes', vid(M).length === 1 && !M.cnt('b1299_segura'), M.cli()); }
{ const M = cen({ ...CM, env: { B1299: '0' }, msgs: [m('atendente', d23(9, 50), PED)] }); await M.roda(d23(10, 5)); T('B1299 = 0: volta ao de antes', ini(M).length === 1, M.cli()); }
console.log('teste_b1299: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
