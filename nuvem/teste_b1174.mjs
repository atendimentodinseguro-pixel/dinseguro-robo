// Teste da B1174 (conferência dos avisos da portabilidade: o "Dia N" entregue em dia anterior é achado mesmo com mais de 60 mensagens depois dele).
// uso depois de publicada: TZ=UTC node --no-warnings nuvem/teste_b1174.mjs
// uso antes de publicar:   python3 tools/deploy/reserva/b1174/gera_b1174.py --ensaio /tmp/worker_b1174.js && W8SRC=/tmp/worker_b1174.js TZ=UTC node --no-warnings tools/deploy/reserva/b1174/teste_b1174.mjs
// código REAL da nuvem, banco e internet de mentira (o Zap de mentira devolve 10 mensagens por página, da mais nova para a mais velha); nomes e números inventados
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, h + 3, mi || 0); let AGORA = BR(2026, 12, 28, 11, 2);
const DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } };
const SRC = fs.readFileSync(process.env.W8SRC || (fs.existsSync(new URL('./worker.js', import.meta.url).pathname) ? new URL('./worker.js', import.meta.url).pathname : 'nuvem/worker.js'), 'utf8'); const ARQ = '/tmp/worker_b1174_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1151 = {') + '\nexport { conf1126, conf1126Monta, conf1126Texto, f2ConvZapPag, W1151 };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const F = n => '55119000' + String(n).padStart(5, '0'), f8 = n => F(n).slice(-8), CONV = n => ('0'.repeat(24) + n.toString(16)).slice(-24);
const INI = () => Date.UTC(new DR(AGORA - 3 * 3600000).getUTCFullYear(), new DR(AGORA - 3 * 3600000).getUTCMonth(), new DR(AGORA - 3 * 3600000).getUTCDate()) + 3 * 3600000;
// uma troca do C6 como a régua guarda: p = status da portabilidade, r = status do refin (CIP em 23/12 → 28/12 é o 2º dia útil; a régua já marcou o Dia 2)
const rec = (n, p, r, o = {}) => Object.assign({ id: 1000 + n, refin: 5000 + n, num: '98' + (1000 + n), fone: F(n), nm: 'Cliente' + n, bco: 'Banco Antigo', c6: 1, conv: CONV(n), cria: BR(2026, 12, 22, 9), ass: BR(2026, 12, 22, 9, 30), d0: BR(2026, 12, 22, 9, 40), cip: BR(2026, 12, 23, 12), passo: 2, prox: BR(2026, 12, 29, 10), st: { [1000 + n]: p, [5000 + n]: r } }, o);
const vencida = (n, o = {}) => rec(n, 'AG SALDO', 'AGUARDA SLDO PORT', Object.assign({ cip: BR(2026, 12, 14, 12), d0: BR(2026, 12, 14, 9) }, o));
const monta = (recs, P = {}, LT = {}) => W.conf1126Monta(recs, LT, Object.assign({ ini: INI(), wa: {}, fila: {}, zap: {}, ult: {}, nm: {} }, P), AGORA, true);
const msg = (autor, t, tx) => ({ autor, createdAt: new DR(t).toISOString(), mensagem: { mensagem: tx } });
const DIA2 = '📅 *Dia 2 de 5* · o Banco Antigo tem até *30/12* para liberar o seu contrato\n\nCliente, uma dica: se você mesmo pedir a liberação, ela pode sair antes 😉', DIA1 = '📅 *Dia 1 de 5* · o Banco Antigo tem até *30/12* para liberar o seu contrato\n\nBom dia! O banco já te ligou? Se ligar, lembra da frase';
const ESPERA = 'Oi! Recebi sua mensagem 😊 Já te respondo, tá bom?', AGENTE = 'Bom dia! Olhei as suas trocas agora: ainda sem resposta nova dos bancos.';

function mundo(o = {}) { const db = new DatabaseSync(':memory:');
  db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER)");
  const KVM = new Map(), S = { envios: [], lidas: [], chat: [], nc: [] };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', B820: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  globalThis.fetch = async (url, op) => { const u = String(url), m = String((op && op.method) || 'GET'), R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let mm;
    if (/zapresponder/.test(u)) { if ((mm = u.match(/conversations\/chatId\/(\d+)/))) { S.chat.push(mm[1]); const c = (o.atual || {})[mm[1]]; return R(c ? { conversation: { _id: c, sessionId: 'dep-1' } } : {}); }
      if ((mm = u.match(/conversations\/([0-9a-f]{24})\/messages/))) { S.lidas.push(mm[1]); const tudo = ((o.msgs || {})[mm[1]] || []).slice().sort((x, y) => Date.parse(y.createdAt) - Date.parse(x.createdAt)), p0 = +((u.match(/cursor=(\d+)/) || [])[1]) || 0; return R({ messages: tudo.slice(p0, p0 + 10), nextCursor: tudo.length > p0 + 10 ? String(p0 + 10) : null }); } if (m === 'POST') { S.envios.push(u); return R({ ok: true }); } return R({}); }
    if ((mm = u.match(/newcorban[^?]*\/proposals\/(\d+)$/)) && m === 'GET') { S.nc.push(mm[1]); const st = (o.nc || {})[mm[1]]; return R(st ? { data: { id: +mm[1], stage: st, bank_reference: {}, proposal: {} } } : { data: [], meta: {} }); }
    if (m !== 'GET') S.envios.push(u); return R({ data: [], meta: {} }); };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || '', poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 60 * 864e5);
  for (const R of (o.recs || [])) poe('rpt:' + R.id, R);
  if (!o.calada) poe('b1151_solta', '1');   /* já conferida e solta: vai à Stefany */
  for (const [n, cod, t, tx] of (o.wa || [])) db.prepare('INSERT INTO lt (k, t, f8, fone, tipo, de, tx) VALUES (?, ?, ?, ?, ?, ?, ?)').run('wa|' + f8(n) + '|' + t + '|x', t, f8(n), F(n), 'mensagem', 'WhatsApp Web do robô · ' + cod, tx || 'texto');
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  return { env, S, kv, kvm: KVM, poe, fila, avisos: () => fila().filter(q => /^AVN_/.test(String(q.h))), cnt: k => db.prepare('SELECT n FROM cnt WHERE k = ?').all(k).reduce((a, x) => a + Number(x.n), 0), conf: h => { try { return JSON.parse(kv('conf1126:' + new DR(AGORA - 3 * 3600000).toISOString().slice(0, 10) + ':' + h) || 'null'); } catch (e) { return null; } } }; }
{ const d24 = BR(2026, 12, 24, 10, 5); const depois = n => Array.from({ length: n }, (_, i) => msg('comentario', d24 + (i + 1) * 60000, '☁️ NUVEM — nota interna ' + i));
  const caso = (n, dia, k, env) => ({ recs: [rec(n, 'AG SALDO', 'AGUARDA SLDO PORT')], atual: { [F(n)]: CONV(n) }, msgs: { [CONV(n)]: [msg('bot', d24, dia)].concat(depois(k)) }, env: env || {} });
  const roda = async o => { AGORA = BR(2026, 12, 28, 16, 0); const M = mundo(o); M.poe('batida_viva', String(AGORA)); await W.conf1126(M.env); return { J: M.conf(16), M }; };
  let x = await roda(caso(50, DIA2, 20)); T('20 mensagens depois do Dia: acha (como já achava)', x.J && x.J.n.antes === 1 && x.J.n.sem === 0, x.J && x.J.n);
  x = await roda(caso(51, DIA2, 75)); T('75 mensagens depois do Dia (o caso de 28/12): acha, sai da lista e conta em "antes"', x.J && x.J.n.antes === 1 && x.J.n.sem === 0 && x.J.n.prev === 0, x.J && x.J.n);
  T('… e para de ler quando a conversa acaba', x.M.S.lidas.length <= 10, x.M.S.lidas.length);
  x = await roda(caso(52, DIA2, 280)); T('280 mensagens depois: ainda acha', x.J && x.J.n.antes === 1 && x.J.n.sem === 0, x.J && x.J.n);
  x = await roda(caso(53, DIA2, 400)); T('400 mensagens depois: passa do limite, continua apontado (na dúvida, aponta) e a leitura não passa de 31 páginas', x.J && x.J.n.sem === 1 && x.M.S.lidas.length <= 31, { n: x.J && x.J.n, l: x.M.S.lidas.length });
  x = await roda(caso(54, DIA1, 75)); T('o que saiu antes foi o Dia 1 e hoje é o Dia 2: continua apontado', x.J && x.J.n.sem === 1 && x.J.n.antes === 0, x.J && x.J.n);
  x = await roda(caso(55, DIA2, 75, { B1174: '0' })); T('B1174 = 0: volta a parar em 60 mensagens (alarme falso de antes)', x.J && x.J.n.sem === 1 && x.J.n.antes === 0, x.J && x.J.n);
  T('nada vai a cliente em nenhum caso', x.M.S.envios.length === 0 && x.M.fila().every(q => /^AVN_/.test(String(q.h)))); }
{ const ms = Array.from({ length: 90 }, (_, i) => msg('bot', AGORA - (i + 1) * 60000, 'mensagem ' + i)); const M = mundo({ msgs: { [CONV(60)]: ms } }); const a = await W.f2ConvZapPag(M.env, CONV(60), 0), b = await W.f2ConvZapPag(M.env, CONV(60), 0, 30);
  T('as outras leituras da nuvem continuam em 60 mensagens; só com o número novo passa disso', a.length === 60 && b.length === 90, { a: a.length, b: b.length }); }
console.log(`B1174: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
