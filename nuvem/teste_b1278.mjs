// Teste SEM ENVIO da B1278: a régua da portabilidade espera quando a nota diz "nenhuma mensagem automática". Dados inventados, funções reais. uso: TZ=UTC node --no-warnings nuvem/teste_b1278.mjs [worker]
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, (h || 0) + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 24, 12, 1); const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.argv[2] || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1278_teste.mjs', SRC.replace('export default {', 'const WORKER1005 = {') + '\nexport { rptRoda };\nexport const NR = typeof nada1278 === "function" ? nada1278 : () => 0;\n');
const W = await import('/tmp/worker_b1278_teste.mjs');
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
const N = (tx, d = true) => W.NR('🧑‍💻 AGENTE NUVEM 17:20 — X\n' + tx, d);
T('1 nota real', N('⛔ NUVEM: não mandar link\n⛔ NUVEM/ROBÔ: nenhuma mensagem automática para ele agora. NÃO fechar.') === 1);
T('2 com mais texto depois', N('⛔ NUVEM/ROBÔ: nenhuma mensagem automática para ele agora. A das 17:41 saiu mesmo com esta trava. NÃO fechar.') === 1);
T('3 nada automático', N('⛔ NUVEM: nada automático.') === 1);
T('4 só link → não segura', N('⛔ NUVEM: não mandar link.') === -1);
T('5 de um assunto só → não segura', N('⛔ NUVEM: nenhuma mensagem automática do aumento.') === -1);
T('6 da nuvem → segura', N('⛔ NUVEM: nenhuma mensagem automática da nuvem.') === 1);
T('7 hoje: vale no dia, não depois', N('⛔ NUVEM: nenhuma mensagem automática hoje.') === 1 && N('⛔ NUVEM: nenhuma mensagem automática hoje.', false) === -1);
T('8 sem ⛔ → não vale', N('Nenhuma mensagem automática saiu.') === 0);
const t1 = BR(2026, 12, 23, 10, 30), nota = (t, tx, q = '🧑‍💻 AGENTE NUVEM') => m('comentario', t, q + ' 09:00 — X\n' + tx), NADA = '⛔ NUVEM/ROBÔ: nenhuma mensagem automática para ele agora. NÃO fechar.';
async function dia1(msgs, env, r, t = t1, props = vivos) { const M = mundo({ props, msgs, env }); M.poe('rpt:1001', regua(r)); await M.roda(t); return M; }
let M = await dia1([]); T('9 sem nota → Dia 1 sai', M.cli().length === 1, M.cli());
M = await dia1([nota(t1 - H, NADA)]); T('10 com a nota → nada sai, a régua continua viva e volta em 1 h', !M.cli().length && !M.R().fim && !M.R().passo && M.R().prox === t1 + H && M.cnt('b1278_segura') === 1, [M.cli(), M.R()]);
T('11 sem falha e sem chamar o agente', !M.db.prepare('SELECT linha FROM falhas').all().length && !M.agente(), M.db.prepare('SELECT linha FROM falhas').all());
await M.roda(t1 + H + MIN); T('12 uma hora depois: segue parada, conta uma vez', !M.cli().length && M.cnt('b1278_segura') === 1);
M.S.msgs.push(nota(t1 + H + 2 * MIN, '⛔ NUVEM: não mandar link.')); await M.roda(t1 + 2 * H + 5 * MIN); T('13 nota mais nova sem a frase → o Dia 1 sai', M.cli().length === 1 && /Dia 1 de 5/.test(M.cli()[0]), M.cli());
M = await dia1([nota(t1 - H, NADA), nota(t1 - MIN, 'SEM ENVIO, só conferi.')]); T('14 nota mais nova sem ⛔ não solta', !M.cli().length);
M = await dia1([nota(BR(2026, 12, 22, 8, 0), NADA)]); T('15 nota de antes de a régua começar também vale', !M.cli().length);
M = await dia1([nota(t1 - 73 * H, NADA)]); T('16 nota com mais de 3 dias → não segura', M.cli().length === 1);
M = await dia1([nota(t1 - H, NADA, '☁️ NUVEM')]); T('17 nota da própria nuvem → não vale', M.cli().length === 1);
M = await dia1([m('usuario', t1 - H, NADA)]); T('18 texto do cliente → não vale', !M.cnt('b1278_segura'));
M = await dia1([nota(t1 - H, NADA)], { B1278: '0' }); T('19 B1278 = 0 → como era', M.cli().length === 1);
M = await dia1([nota(t1 - H, NADA)], {}, { conv: 'bbbbbbbbbbbbbbbbbbbb0001' }); T('20 nota na conversa nova, régua com a antiga → segura', !M.cli().length);
{ const ini = { d0: 0, lido: 0, cip: 0, cipOk893: 0, ass: t1 - H, cria: t1 - H, st: { 1001: 'AG SALDO + ANUENCIA', 1002: 'AGUARDA SLDO PORT' } }, P = [prop(1001, 'AG SALDO + ANUENCIA'), prop(1002, 'AGUARDA SLDO PORT')]; M = await dia1([], { B1217: '1' }, ini, t1, P); const a = M.cli(); T('21 assinatura (caso real) sem nota → sai', a.length === 1 && /est[áa] assinada/.test(a[0]), a); M = await dia1([nota(t1 - 30 * MIN, NADA)], { B1217: '1' }, ini, t1, P); T('22 assinatura (caso real) com nota → não sai', !M.cli().length && !M.R().d0 && !M.R().fim, [M.cli(), M.R()]); }
{ const c = [m('usuario', t1 - 30 * MIN, 'COMBINADO')]; M = await dia1([nota(t1 - H, NADA), ...c]); T('23 cliente escreveu COMBINADO: a resposta sai, o Dia 1 não', M.cli().length === 1 && /^Combinado/.test(M.cli()[0]), M.cli()); }
console.log('teste_b1278: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
