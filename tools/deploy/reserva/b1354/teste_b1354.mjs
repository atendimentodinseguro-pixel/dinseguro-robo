// Teste da B1354 — a conferência dos avisos da portabilidade volta a enxergar a entrega pelo número web depois da B1277 ("… · nuvem_<código> · Atendimento 8"), e mensagem que NÃO SAIU deixa de contar como aviso entregue.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1354.mjs   (W8SRC=/caminho testa outra cópia do worker) · código REAL da nuvem, banco e internet de mentira; nomes e números inventados
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, h + 3, mi || 0); let AGORA = BR(2026, 12, 29, 11, 0);
const DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } };
const SRC = fs.readFileSync(process.env.W8SRC || (fs.existsSync(new URL('./worker.js', import.meta.url).pathname) ? new URL('./worker.js', import.meta.url).pathname : 'nuvem/worker.js'), 'utf8'); const ARQ = '/tmp/worker_b1354_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1151 = {') + '\nexport { conf1126, conf1126Monta, conf1126Texto, f2ConvZapPag, W1151 };\n' + (/const cod1354 = /.test(SRC) ? 'export { cod1354 };\n' : 'const cod1354 = null; export { cod1354 };\n')); const W = await import(ARQ); fs.unlinkSync(ARQ);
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
      if ((mm = u.match(/conversations\/([0-9a-f]{24})\/messages/))) { S.lidas.push(mm[1]); if ((o.falha || []).includes(mm[1])) return R({ erro: 'limite' }, 429); const tudo = ((o.msgs || {})[mm[1]] || []).slice().sort((x, y) => Date.parse(y.createdAt) - Date.parse(x.createdAt)), p0 = +((u.match(/cursor=(\d+)/) || [])[1]) || 0; return R({ messages: tudo.slice(p0, p0 + 10), nextCursor: tudo.length > p0 + 10 ? String(p0 + 10) : null }); } if (m === 'POST') { S.envios.push(u); return R({ ok: true }); } return R({}); }
    if ((mm = u.match(/newcorban[^?]*\/proposals\/(\d+)$/)) && m === 'GET') { S.nc.push(mm[1]); const st = (o.nc || {})[mm[1]]; return R(st ? { data: { id: +mm[1], stage: st, bank_reference: {}, proposal: {} } } : { data: [], meta: {} }); }
    if (m !== 'GET') S.envios.push(u); return R({ data: [], meta: {} }); };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || '', poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 60 * 864e5);
  for (const R of (o.recs || [])) poe('rpt:' + R.id, R);
  if (!o.calada) poe('b1151_solta', '1');   /* já conferida e solta: vai à Stefany */
  for (const [n, cod, t, tx] of (o.wa || [])) db.prepare('INSERT INTO lt (k, t, f8, fone, tipo, de, tx) VALUES (?, ?, ?, ?, ?, ?, ?)').run('wa|' + f8(n) + '|' + t + '|x', t, f8(n), F(n), 'mensagem', /^WhatsApp/.test(cod) ? cod : 'WhatsApp Web do robô · ' + cod, tx || 'texto');
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  return { env, S, kv, kvm: KVM, poe, fila, avisos: () => fila().filter(q => /^AVN_/.test(String(q.h))), cnt: k => db.prepare('SELECT n FROM cnt WHERE k = ?').all(k).reduce((a, x) => a + Number(x.n), 0), conf: h => { try { return JSON.parse(kv('conf1126:' + new DR(AGORA - 3 * 3600000).toISOString().slice(0, 10) + ':' + h) || 'null'); } catch (e) { return null; } } }; }

const HOJE = (h, m) => BR(2026, 12, 29, h, m), DIA1H = '📅 *Dia 1 de 5* · o Banco Antigo tem até *05/01* para liberar o seu contrato\n\nBom dia! O banco já te ligou? Se ligar, lembra da frase: não tenho interesse';
const d1 = (n, o = {}) => rec(n, 'AG SALDO', 'AGUARDA SLDO PORT', Object.assign({ passo: 1, cip: BR(2026, 12, 28, 12), prox: BR(2026, 12, 30, 10) }, o)), dbq = (n, o = {}) => rec(n, 'AGUARDA REFIN', 'AGUARDA DESBLOQ BNF', Object.assign({ passo: 0, cip: 0, prox: HOJE(11, 30) }, o));
const mundo1 = (recs, o = {}) => { const at = {}, ms = {}; for (const R of recs) { const n = R.id - 1000; at[F(n)] = CONV(n); ms[CONV(n)] = ((o.msgs || {})[n]) || []; } return Object.assign({ recs, atual: at }, o, { msgs: ms }); };
const roda = async (recs, o = {}) => { AGORA = o.agora || HOJE(11, 0); const M = mundo(mundo1(recs, o)); M.poe('batida_viva', String(AGORA)); for (const [k, v] of Object.entries(o.kv || {})) M.poe(k, v); await W.conf1126(M.env); const J = M.conf(o.hora || 11) || {}; return { J, n: J.n || {}, M, det: String(J.det || '') }; };
const faixa = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), recebeu = L => Object.fromEntries(L.map(n => [n, [msg('bot', HOJE(10, 5), DIA1H)]]));

const NOVO = (cod, n = 8) => 'WhatsApp Web do robô · nuvem_' + cod + ' · Atendimento ' + n, VELHO = cod => 'WhatsApp Web do robô · nuvem_' + cod, NS = (cod, at) => 'WhatsApp Web do robô — NÃO SAIU (número não está no WhatsApp) · nuvem_' + cod + (at ? ' · Atendimento ' + at : '');
const anu = (n, o = {}) => rec(n, 'AG SALDO + ANUENCIA', 'AGUARDA SLDO PORT', Object.assign({ passo: 0, cip: 0, prox: HOJE(11, 30) }, o)), ONTEM = (h, m) => BR(2026, 12, 28, h, m), TEM = !!W.cod1354;
/* 0 — a leitura do código, sozinha */
if (TEM) { const c = (de, e = {}) => W.cod1354(e, de);
  T('formato novo: pega o código', c(NOVO('RPT_15639006_3_x')) === 'nuvem_RPT_15639006_3_x' && c(NOVO('ANUWA_15601891_2', 11)) === 'nuvem_ANUWA_15601891_2' && c(NOVO('AVN_AG949_1', 12)) === 'nuvem_AVN_AG949_1', [c(NOVO('RPT_15639006_3_x')), c(NOVO('ANUWA_15601891_2', 11))]);
  T('formato antigo: igual a antes', c(VELHO('RPT_1_2')) === 'nuvem_RPT_1_2' && c('WhatsApp Web do robô · RPT_1_2') === 'RPT_1_2' && c('') === '' && c(null) === '' && c('qualquer coisa') === 'qualquer coisa', [c(VELHO('RPT_1_2')), c('WhatsApp Web do robô · RPT_1_2'), c('qualquer coisa')]);
  T('NÃO SAIU: não vale', c(NS('RPT_1_2')) === null && c(NS('RPT_1_2', 8)) === null);
  T('desligada: leitura antiga', c(NOVO('RPT_1_2'), { B1354: '0' }) === 'Atendimento 8' && c(NS('RPT_1_2'), { B1354: '0' }) === 'nuvem_RPT_1_2' && c(VELHO('RPT_1_2'), { B1354: '0' }) === 'nuvem_RPT_1_2');
  T('código no meio, com outro pedaço depois', c('WhatsApp Web do robô · nuvem_DESBWA_15_1 · Atendimento 11 · outra coisa') === 'nuvem_DESBWA_15_1'); }
/* 1 — entrega pelo número web no formato novo vale como prova, sem abrir conversa nenhuma */
{ let x = await roda([d1(1)], { wa: [[1, NOVO('RPT_1001_0_x'), HOJE(10, 5), DIA1H]] }); T('Dia 1 pelo número web (Atendimento 8): recebeu', x.n.prev === 1 && x.n.ok === 1 && x.n.sem === 0 && x.n.lidas === 0, x.n);
  x = await roda([dbq(2)], { wa: [[2, NOVO('DESBWA_1002_1', 11), HOJE(9, 35), 'Bom dia! Falta só o desbloqueio do seu benefício no Meu INSS']] }); T('cobrança do desbloqueio (Atendimento 11): recebeu', x.n.prev === 1 && x.n.ok === 1 && x.n.sem === 0, x.n);
  x = await roda([anu(3)]); T('anuência sem cobrança: apontada como anuência', x.n.sem === 1 && x.J.sem[0].k === 'anu' && /anu[êe]ncia/.test(x.J.sem[0].pq), [x.n, x.J.sem]);
  x = await roda([anu(3)], { wa: [[3, NOVO('ANUWA_1003_2', 12), HOJE(9, 40), 'Bom dia! Falta só a sua confirmação no Meu INSS']] }); T('cobrança da anuência (Atendimento 12): recebeu', x.n.prev === 1 && x.n.ok === 1 && x.n.sem === 0, x.n);
  x = await roda([d1(4), dbq(5), anu(6)], { wa: [4, 5, 6].map(n => [n, NOVO('AVN_AG949_' + n), HOJE(10, 42), 'Bom dia! Olhei as suas trocas agora e sigo acompanhando por aqui']) }); T('mensagem do agente pelo número web vale para as três fases', x.n.prev === 3 && x.n.ok === 3 && x.n.sem === 0, x.n); }
/* 2 — o formato antigo (tela do computador) continua valendo */
{ const x = await roda([d1(1), dbq(2)], { wa: [[1, VELHO('RPT_1001_0_x'), HOJE(10, 5), DIA1H], [2, 'nuvem_DESBWA_1002_1', HOJE(9, 35), 'Falta só o desbloqueio']] }); T('formato antigo: recebeu', x.n.prev === 2 && x.n.ok === 2 && x.n.sem === 0, x.n); }
/* 3 — o que não é aviso desta fase continua não valendo */
{ let x = await roda([d1(1)], { wa: [[1, NOVO('NASSWA_1001_2026-12-29'), HOJE(10, 5), 'Seu link de assinatura continua aqui']] }); T('lembrete de assinatura não é o Dia 1', x.n.sem === 1 && x.n.ok === 0, x.n);
  x = await roda([d1(1)], { wa: [[1, NOVO('DESBWA_1001_1'), HOJE(10, 5), 'Falta só o desbloqueio']] }); T('cobrança do desbloqueio não é o Dia 1', x.n.sem === 1, x.n);
  x = await roda([d1(1)], { wa: [[1, NOVO('RPT_1001_0_x'), ONTEM(10, 5), 'aviso de ontem']] }); T('aviso de ontem não vale para hoje', x.n.sem === 1 && x.n.ok === 0, x.n); }
/* 4 — NÃO SAIU deixa de contar */
{ let x = await roda([d1(1)], { wa: [[1, NS('RPT_1001_0_x', 8), HOJE(10, 5), DIA1H]] }); T('Dia 1 que NÃO SAIU (formato novo): apontado', x.n.sem === 1 && x.n.ok === 0 && /não achei a entrega/.test(x.J.sem[0].pq), [x.n, x.J.sem]);
  x = await roda([d1(1)], { wa: [[1, NS('RPT_1001_0_x'), HOJE(10, 5), DIA1H]] }); T('Dia 1 que NÃO SAIU (formato antigo): apontado', x.n.sem === 1 && x.n.ok === 0, x.n);
  x = await roda([d1(1)], { wa: [[1, NS('RPT_1001_0_x', 8), HOJE(10, 5), DIA1H], [1, NOVO('RPT_1001_0_x', 11), HOJE(10, 7), DIA1H]] }); T('não saiu pelo 8 e saiu pelo 11: recebeu', x.n.ok === 1 && x.n.sem === 0, x.n);
  x = await roda([d1(1)], { wa: [[1, NS('RPT_1001_0_x', 8), ONTEM(10, 5), DIA1H]] }); T('Dia 1 que não saiu ontem não vira "já saiu antes"', x.n.sem === 1 && !x.n.antes, x.n);
  x = await roda([d1(1)], { wa: [[1, NOVO('RPT_1001_0_x'), ONTEM(10, 5), DIA1H]] }); T('Dia 1 entregue ontem: continua valendo como "já saiu antes" (B1151)', x.n.sem === 0 && x.n.antes === 1, x.n); }
/* 5 — a rodada das 11h de 30/12: 19 clientes avisados pelo número web e a conversa oficial só com mensagem de ontem */
{ const R = [...faixa(1, 7).map(n => dbq(n)), ...faixa(8, 11).map(n => anu(n)), ...faixa(12, 19).map(n => d1(n))], cod = n => n <= 7 ? 'DESBWA_' + (1000 + n) + '_1' : n <= 11 ? 'ANUWA_' + (1000 + n) + '_2' : 'RPT_' + (1000 + n) + '_0_x';
  const wa = faixa(1, 19).map(n => [n, NOVO(cod(n)), HOJE(9, 30 + n), n >= 12 ? DIA1H : 'Bom dia! Falta só um passo seu no Meu INSS, eu te ajudo por aqui']), velhas = Object.fromEntries(faixa(1, 19).map(n => [n, [msg('bot', ONTEM(10, 6), 'Bom dia! Mensagem nossa de ontem na conversa oficial, com mais de quarenta letras')]]));
  let x = await roda(R, { wa, msgs: velhas }); T('os 19 receberam: ninguém apontado e nenhuma conversa aberta', x.n.prev === 19 && x.n.ok === 19 && x.n.sem === 0 && x.n.lidas === 0 && !x.n.naoLi, x.n);
  x = await roda(R, { wa, msgs: velhas, env: { B1354: '0' } }); T('B1354 = 0: volta o defeito (19 apontados)', x.n.sem === 19 && x.n.ok === 0, x.n);
  x = await roda(R.concat([d1(20)]), { wa, msgs: velhas }); T('quem de fato ficou sem aviso continua apontado', x.n.prev === 20 && x.n.ok === 19 && x.n.sem === 1 && x.J.sem[0].fone === F(20), [x.n, x.J.sem]); }
console.log('B1354:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
