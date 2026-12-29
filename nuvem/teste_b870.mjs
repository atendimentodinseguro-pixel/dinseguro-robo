// Teste do B870 — aviso "ESTEIRA DO C6 SEM LEITURA" (B868): só pelo WhatsApp Web (batida atrasada não cai no modelo pago)
// e repetição de 4 em 4 h. uso: TZ=UTC node --no-warnings nuvem/teste_b870.mjs
// Roda o código REAL da nuvem com banco de mentira (node:sqlite) e internet de mentira. Sem cliente real.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const MIN = 60000, H = 3600000; const hora = (h, m = 0, dia = 23) => Date.UTC(2026, 11, dia, h + 3, m, 0);   // hora de Brasília → instante
let AGORA = hora(14);
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b870_teste.mjs', SRC.replace('export default {', 'const WORKER870 = {') + '\nexport { c6eConfere868, c6eTexto868, b868On, av820NaHora };\n');
const W = await import('/tmp/worker_b870_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1000)); } };
const TELA = '/WebAutorizador/Esteira/Processos/Web/CDALTUNI/UI.CDALTUNI.aspx', ESTEIRA = 'utorizador/MenuWeb/Esteira/AprovacaoConsulta/UI.AprovacaoConsultaAnd.aspx';
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
function mundo(o = {}) { AGORA = o.agora || hora(14); db.exec('DELETE FROM kv; DELETE FROM cnt'); const KVM = new Map(); const pedidos = [];
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', B1277: '0' /* mede a fila pela tela; a saída pelo Zap está em teste_b1277 */, KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  globalThis.fetch = async (url, op) => { pedidos.push(String(url)); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); };
  const poeKv = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 7 * 864e5);
  // batida: o robô está vivo e manda o estado das abas; c6e = min desde a última leitura da esteira
  const bate = (c6e, aba, semAb) => { const P = { t: AGORA, pap: ['atendimento', 'followup'], mc: 0, zr: 0 }; if (!semAb) { P.ab = { c6: aba === undefined ? { m: 0, p: TELA, v: '17.91', c: 47, o: 0 } : aba }; P.c6e = c6e; } poeKv('pecas', P); poeKv('batida_viva', String(AGORA)); };
  const lista = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); try { return r ? JSON.parse(r.v) : []; } catch (e) { return []; } };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const logs = async () => { try { return JSON.parse((await env.KV.get('log:aviso')) || '[]').map(x => typeof x === 'string' ? x : JSON.stringify(x)); } catch (e) { return [String(await env.KV.get('log:aviso'))]; } };
  const passa = async (min, c6e, aba) => { AGORA += min * MIN; if (c6e !== null) bate(c6e, aba); return W.c6eConfere868(env); };   // anda o relógio, o robô bate e a nuvem confere
  return { env, KVM, pedidos, poeKv, bate, lista, cnt, logs, passa }; }

const SEG = 1000;
const anda = async (M, passos, c6e) => { const R = []; for (let i = 0; i < passos; i++) { c6e += 5; R.push(await M.passa(5, c6e)); } return R; };
// chega na hora de avisar (10 min de conferência seguida com a esteira parada) com a marca de robô vivo com a idade pedida
const naHora = async (envExtra, idadeViva) => { const M = mundo({ env: envExtra }); M.bate(45); const r0 = await W.c6eConfere868(M.env), r1 = await M.passa(5, 50); AGORA += 5 * MIN; M.bate(55);
  if (idadeViva === null) db.prepare("DELETE FROM kv WHERE k = 'batida_viva'").run(); else if (idadeViva !== undefined) M.poeKv('batida_viva', String(AGORA - idadeViva));
  const r2 = await W.c6eConfere868(M.env); return { M, r0, r1, r2 }; };
const marca = M => { const r = db.prepare("SELECT v FROM kv WHERE k = 'c6e868_av'").get(); return r ? String(r.v) : ''; };

// ───────── A. só pelo WhatsApp Web ─────────
let G = await naHora({}, 4 * MIN);
T('A01 hora de avisar com a batida atrasada 4 min: NÃO avisa agora', G.r0 === 'esperando' && G.r1 === 'esperando' && G.r2 === 'sem web', G.r2);
T('A02 …nada saiu: nem WhatsApp Web, nem modelo do Zap, nem resumo da hora', G.M.lista('av_web').length === 0 && G.M.lista('wa_ord').length === 0 && G.M.lista('av820_fila').length === 0 && G.M.pedidos.length === 0, { p: G.M.pedidos });
T('A03 …e não ficou marcado como avisado (nem contou)', !marca(G.M) && G.M.cnt('b868_aviso') === 0, marca(G.M));
let r = await G.M.passa(5, 60); let A = G.M.lista('av_web'), O = G.M.lista('wa_ord');
T('A04 conferência seguinte com o robô batendo em dia: AVISA, pelo WhatsApp Web', r === 'avisou' && A.length === 1 && A[0].titulo === 'ESTEIRA DO C6 SEM LEITURA há 60 min' && O.length === 1 && /Aviso do robô Dinseguro/.test(O[0].texto) && G.M.pedidos.length === 0, { r, A, p: G.M.pedidos });
T('A05 …a contagem dos 10 min não se perdeu (avisou logo na 1ª conferência com o Web de volta)', G.M.cnt('b868_aviso') === 1 && !!marca(G.M));
G = await naHora({}, null); T('A06 sem marca de robô vivo: não avisa agora', G.r2 === 'sem web' && G.M.lista('av_web').length === 0 && G.M.pedidos.length === 0, G.r2);
G = await naHora({}, 120 * SEG); T('A07 batida há 2 min: avisa pelo WhatsApp Web', G.r2 === 'avisou' && G.M.lista('wa_ord').length === 1 && G.M.pedidos.length === 0, G.r2);
G = await naHora({}, 150 * SEG); T('A08 batida há 2 min e meio (limite): avisa', G.r2 === 'avisou' && G.M.lista('wa_ord').length === 1 && G.M.pedidos.length === 0, G.r2);
G = await naHora({}, 151 * SEG); T('A09 batida há 2 min 31 s: espera', G.r2 === 'sem web' && G.M.lista('wa_ord').length === 0 && G.M.pedidos.length === 0, G.r2);
G = await naHora({}, 179 * SEG); T('A10 batida há 2 min 59 s (o Web ainda aceitaria, mas no limite): espera', G.r2 === 'sem web' && G.M.pedidos.length === 0, G.r2);
G = await naHora({}, undefined); T('A11 robô batendo em dia: avisa na mesma hora de antes', G.r0 === 'esperando' && G.r1 === 'esperando' && G.r2 === 'avisou' && G.M.lista('av_web').length === 1 && G.M.pedidos.length === 0, G.r2);
// o defeito que o B870 fecha, provado com a chave desligada
G = await naHora({ B870: '0' }, 4 * MIN);
T('A12 B870 = 0 (como o B868 saiu): com a batida atrasada 4 min o aviso CAI NO MODELO do Zap', G.r2 === 'avisou' && G.M.lista('wa_ord').length === 0 && G.M.pedidos.length === 1 && /api\.zapresponder\.com\.br\/api\/whatsapp\/message\//.test(G.M.pedidos[0]), { r: G.r2, p: G.M.pedidos });
// várias conferências seguidas sem Web: nunca usa o modelo; quando o Web volta, um aviso só
{ const M = mundo(); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); const R = []; let c = 50;
  for (let i = 0; i < 6; i++) { AGORA += 5 * MIN; c += 5; M.bate(c); M.poeKv('batida_viva', String(AGORA - 4 * MIN)); R.push(await W.c6eConfere868(M.env)); }
  T('A13 meia hora de batida atrasada: sempre "sem web", nenhum modelo', R.every(x => x === 'sem web') && M.pedidos.length === 0 && M.lista('av_web').length === 0, R.join());
  const rr = await M.passa(5, c + 5); const r2 = await M.passa(5, c + 10);
  T('A14 Web de volta: um aviso só', rr === 'avisou' && r2 === 'já avisei' && M.lista('av_web').length === 1 && M.pedidos.length === 0, { rr, r2 }); }

// ───────── B. repetição ─────────
{ const M = mundo(); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); const r1 = await M.passa(5, 55);
  const RR = await anda(M, 47, 55); const r2 = await M.passa(5, 295);
  T('B01 padrão: depois do aviso, nenhum outro até 3 h 55', r1 === 'avisou' && RR.every(x => x === 'já avisei') && RR.length === 47, RR.join());
  T('B02 padrão: repete com 4 h', r2 === 'avisou' && M.lista('av_web').length === 2 && /há 295 min/.test(M.lista('av_web')[1].titulo) && M.pedidos.length === 0, { r2, a: M.lista('av_web') }); }
{ const M = mundo({ env: { B870: '0' } }); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); await M.passa(5, 55);
  const RR = await anda(M, 23, 55); const r2 = await M.passa(5, 175);
  T('B03 B870 = 0: repete com 2 h, como o B868 saiu', RR.every(x => x === 'já avisei') && r2 === 'avisou' && M.lista('av_web').length === 2, { RR: RR.join(), r2 }); }
{ const M = mundo({ env: { B868_REP: '1' } }); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); await M.passa(5, 55);
  const RR = await anda(M, 11, 55); const r2 = await M.passa(5, 115);
  T('B04 B868_REP = 1 continua mandando: de hora em hora', RR.every(x => x === 'já avisei') && r2 === 'avisou' && M.lista('av_web').length === 2, { RR: RR.join(), r2 }); }
{ const M = mundo({ env: { B868_REP: '6' } }); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); await M.passa(5, 55);
  const RR = await anda(M, 71, 55); const r2 = await M.passa(5, 415);
  T('B05 B868_REP = 6: de 6 em 6 h', RR.every(x => x === 'já avisei') && r2 === 'avisou' && M.lista('av_web').length === 2, { n: RR.filter(x => x !== 'já avisei').length, r2 }); }
{ const M = mundo({ env: { B868_REP: '2', B870: '0' } }); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); await M.passa(5, 55);
  const RR = await anda(M, 23, 55); const r2 = await M.passa(5, 175);
  T('B06 B868_REP = 2 com B870 desligado: 2 h', RR.every(x => x === 'já avisei') && r2 === 'avisou', { r2 }); }
// na repetição a regra do Web também vale
{ const M = mundo(); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); await M.passa(5, 55); await anda(M, 47, 55);
  AGORA += 5 * MIN; M.bate(295); M.poeKv('batida_viva', String(AGORA - 4 * MIN)); const r1 = await W.c6eConfere868(M.env); const r2 = await M.passa(5, 300);
  T('B07 hora de repetir com a batida atrasada: espera; conferência seguinte: repete pelo Web', r1 === 'sem web' && r2 === 'avisou' && M.lista('av_web').length === 2 && M.pedidos.length === 0, { r1, r2 }); }

// ───────── C. o resto não muda ─────────
{ const M = mundo(); M.bate(3); const r1 = await W.c6eConfere868(M.env); M.poeKv('batida_viva', String(AGORA - 4 * MIN));
  T('C01 esteira sendo lida: "lendo" (não olha o Web à toa)', r1 === 'lendo'); }
{ const M = mundo(); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); await M.passa(5, 55); const r1 = await M.passa(5, 2); const rA = await M.passa(30, 31), rB = await M.passa(5, 36), rC = await M.passa(5, 41);
  T('C02 leitura voltou: zera; nova parada avisa de novo sem esperar as 4 h', r1 === 'lendo' && rA === 'esperando' && rB === 'esperando' && rC === 'avisou' && M.lista('av_web').length === 2, { r1, rA, rB, rC }); }
{ const M = mundo({ agora: hora(3) }); M.bate(600); const r1 = await W.c6eConfere868(M.env); T('C03 madrugada: fora de hora', r1 === 'fora de hora' && M.lista('av_web').length === 0, r1); }
{ const M = mundo(); M.bate(45); AGORA += 6 * MIN; const r1 = await W.c6eConfere868(M.env); T('C04 robô sem batida há 6 min: "sem batida" (é o aviso de robô parado)', r1 === 'sem batida' && M.pedidos.length === 0, r1); }
{ const M = mundo({ env: { B868: '0' } }); M.bate(500); const r1 = await W.c6eConfere868(M.env); T('C05 B868 = 0 continua desligando tudo', r1 === '' && M.lista('av_web').length === 0, r1); }
{ const M = mundo(); M.bate(22); const r0 = await W.c6eConfere868(M.env), s1 = await M.passa(5, 24), s2 = await M.passa(5, 26), s3 = await M.passa(5, 29), s4 = await M.passa(5, 31);
  T('C06 ainda não passou de 30 min: "esperando" (o Web só é olhado na hora de avisar)', r0 === 'esperando' && s1 === 'esperando' && s2 === 'esperando' && s3 === 'esperando' && s4 === 'avisou', { r0, s1, s2, s3, s4 }); }
{ const M = mundo(); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); await M.passa(5, 55); const A = M.lista('av_web');
  T('C07 o texto do aviso é o mesmo', A.length === 1 && /parada em outra tela \(CDALTUNI\), aberta há 47 min/.test(A[0].detalhe) && /Enquanto isso a nuvem não vê pelo C6/.test(A[0].detalhe) && (M.cnt('b868_aviso') === 1) && (await M.logs()).some(x => /B868 esteira do C6 sem leitura há 55 min → aviso à Stefany/.test(x)), A); }

// ───────── D. encaixe ─────────
const corpo = SRC.slice(SRC.indexOf('async function c6eConfere868('), SRC.indexOf('const PECA_NOME = {'));
T('D01 continua só avisando a Stefany: não chama agente, não fala com cliente, não mexe em proposta', !/chamaClaude|zrSend|zrManda|f2Tela|ncReq2|bmOrdem|agMensagem|avisaModelo/.test(corpo) && /avisaNtfy\(env, TX\[0\], TX\[1\]\)/.test(corpo));
T('D02 a conferência do Web vem antes de marcar como avisado', corpo.indexOf("return 'sem web'") > 0 && corpo.indexOf("return 'sem web'") < corpo.indexOf("await kp('c6e868_av', ag)"));

console.log('B870: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
