// Teste do B868 — aviso NA HORA à Stefany quando a esteira do C6 fica mais de 30 min sem leitura com o robô vivo.
// uso: TZ=UTC node --no-warnings nuvem/teste_b868.mjs
// Roda o código REAL da nuvem com banco de mentira (node:sqlite) e internet de mentira. Sem cliente real.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const MIN = 60000, H = 3600000; const hora = (h, m = 0, dia = 23) => Date.UTC(2026, 11, dia, h + 3, m, 0);   // hora de Brasília → instante
let AGORA = hora(14);
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b868_teste.mjs', SRC.replace('export default {', 'const WORKER868 = {') + '\nexport { c6eConfere868, c6eTexto868, b868On, av820NaHora };\n');
const W = await import('/tmp/worker_b868_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1000)); } };
const TELA = '/WebAutorizador/Esteira/Processos/Web/CDALTUNI/UI.CDALTUNI.aspx', ESTEIRA = 'utorizador/MenuWeb/Esteira/AprovacaoConsulta/UI.AprovacaoConsultaAnd.aspx';
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
function mundo(o = {}) { AGORA = o.agora || hora(14); db.exec('DELETE FROM kv; DELETE FROM cnt'); const KVM = new Map(); const pedidos = [];
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  globalThis.fetch = async (url, op) => { pedidos.push(String(url)); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); };
  const poeKv = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 7 * 864e5);
  // batida: o robô está vivo e manda o estado das abas; c6e = min desde a última leitura da esteira
  const bate = (c6e, aba, semAb) => { const P = { t: AGORA, pap: ['atendimento', 'followup'], mc: 0, zr: 0 }; if (!semAb) { P.ab = { c6: aba === undefined ? { m: 0, p: TELA, v: '17.91', c: 47, o: 0 } : aba }; P.c6e = c6e; } poeKv('pecas', P); poeKv('batida_viva', String(AGORA)); };
  const lista = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); try { return r ? JSON.parse(r.v) : []; } catch (e) { return []; } };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const logs = async () => { try { return JSON.parse((await env.KV.get('log:aviso')) || '[]').map(x => typeof x === 'string' ? x : JSON.stringify(x)); } catch (e) { return [String(await env.KV.get('log:aviso'))]; } };
  const passa = async (min, c6e, aba) => { AGORA += min * MIN; if (c6e !== null) bate(c6e, aba); return W.c6eConfere868(env); };   // anda o relógio, o robô bate e a nuvem confere
  return { env, KVM, pedidos, poeKv, bate, lista, cnt, logs, passa }; }

// ───────── A. o caso de 23/12: aba parada numa tela de alteração ─────────
let M = mundo(); M.bate(45); let r = await W.c6eConfere868(M.env);
T('A01 1ª conferência com a esteira parada há 45 min: começa a contar, ainda não avisa', r === 'esperando' && M.lista('av_web').length === 0, r);
r = await M.passa(5, 50); T('A02 5 min depois: ainda dentro da tolerância de 10 min', r === 'esperando' && M.lista('av_web').length === 0, r);
r = await M.passa(5, 55); const A = M.lista('av_web');
T('A03 10 min de conferência seguida: AVISA', r === 'avisou' && A.length === 1 && A[0].titulo === 'ESTEIRA DO C6 SEM LEITURA há 55 min', { r, A });
T('A04 o aviso diz onde a aba está e o que fazer', /parada em outra tela \(CDALTUNI\), aberta há 47 min/.test(A[0].detalhe) && /clicar em Voltar/.test(A[0].detalhe) && /assinatura pela esteira, pedido de documento, cancelamento e averbação/.test(A[0].detalhe), A[0]);
const O = M.lista('wa_ord');
T('A05 sai NA HORA pelo WhatsApp Web dela (não espera o resumo da hora, não usa modelo)', O.length === 1 && /Aviso do robô Dinseguro/.test(O[0].texto) && /ESTEIRA DO C6 SEM LEITURA há 55 min/.test(O[0].texto) && M.lista('av820_fila').length === 0 && M.pedidos.length === 0, { O, f: M.lista('av820_fila'), p: M.pedidos });
T('A06 contador e diário', M.cnt('b868_aviso') === 1 && (await M.logs()).some(x => /B868 esteira do C6 sem leitura há 55 min → aviso à Stefany/.test(x)), await M.logs());
r = await M.passa(5, 60); T('A07 continua parada: não repete a cada conferência', r === 'já avisei' && M.lista('av_web').length === 1, r);
// a nuvem confere de 5 em 5 min sem parar: anda o relógio assim (um salto grande seria 'buraco' e recomeçaria a contagem)
const anda = async (M, passos, c6e) => { const R = []; for (let i = 0; i < passos; i++) { c6e += 5; R.push(await M.passa(5, c6e)); } return R; };
let RR = await anda(M, 46, 60); T('A08 …até 3 h 55 depois do aviso: nenhum outro (B870: repete de 4 em 4 h)', RR.every(x => x === 'já avisei') && M.lista('av_web').length === 1, RR.join());
r = await M.passa(5, 295); T('A09 …4 h depois: avisa de novo', r === 'avisou' && M.lista('av_web').length === 2 && /há 295 min/.test(M.lista('av_web')[1].titulo), { r, a: M.lista('av_web') });

// ───────── B. de quanto em quanto a nuvem olha ─────────
M = mundo(); M.bate(45); await W.c6eConfere868(M.env); AGORA += 4 * MIN; M.bate(49); r = await W.c6eConfere868(M.env);
T('B01 olha de 5 em 5 min (antes disso não lê nada)', r === 'cedo', r);

// ───────── C. esteira sendo lida ─────────
M = mundo(); M.bate(3); r = await W.c6eConfere868(M.env); T('C01 esteira lida há 3 min: nada', r === 'lendo' && M.lista('av_web').length === 0, r);
M = mundo(); M.bate(20); r = await W.c6eConfere868(M.env); T('C02 20 min sem leitura: ainda é normal', r === 'lendo', r);
M = mundo(); M.bate(25); r = await W.c6eConfere868(M.env); const r1 = await M.passa(5, 30), r2 = await M.passa(5, 35);
T('C03 parou há 25 min: conta desde já e avisa logo depois de passar dos 30', r === 'esperando' && r1 === 'esperando' && r2 === 'avisou' && /há 35 min/.test(M.lista('av_web')[0].titulo), { r, r1, r2 });
M = mundo(); M.bate(22); r = await W.c6eConfere868(M.env); const s1 = await M.passa(5, 24), s2 = await M.passa(5, 26), s3 = await M.passa(5, 29), s4 = await M.passa(5, 31);
T('C03b contando há 15 min mas a esteira ainda não passou de 30 min sem leitura: NÃO avisa; passou de 30: avisa', r === 'esperando' && s1 === 'esperando' && s2 === 'esperando' && s3 === 'esperando' && s4 === 'avisou', { r, s1, s2, s3, s4 });
M = mundo(); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); await M.passa(5, 55); r = await M.passa(5, 2);
T('C04 depois do aviso a esteira voltou a ser lida: zera', r === 'lendo' && M.lista('av_web').length === 1, r);
const rA = await M.passa(30, 31), rB = await M.passa(5, 36), rC = await M.passa(5, 41);
T('C05 …e uma NOVA parada avisa de novo, sem esperar as 2 h', rA === 'esperando' && rB === 'esperando' && rC === 'avisou' && M.lista('av_web').length === 2, { rA, rB, rC });

// ───────── D. robô parado, noite e manhã ─────────
M = mundo(); M.bate(45); AGORA += 6 * MIN; r = await W.c6eConfere868(M.env);
T('D01 robô sem batida há 6 min (computador parado): não é este aviso', r === 'sem batida' && M.lista('av_web').length === 0, r);
M = mundo({ agora: hora(7, 59) }); M.bate(600); r = await W.c6eConfere868(M.env); T('D02 antes das 8h: não avisa', r === 'fora de hora', r);
M = mundo({ agora: hora(23, 0) }); M.bate(600); r = await W.c6eConfere868(M.env); T('D03 das 23h em diante: não avisa', r === 'fora de hora', r);
M = mundo({ agora: hora(22, 40) }); M.bate(45); r = await W.c6eConfere868(M.env); const rD = await M.passa(5, 50), rE = await M.passa(5, 55);
T('D04 às 22:50 ainda avisa', r === 'esperando' && rE === 'avisou', { r, rD, rE });
M = mundo({ agora: hora(20, 55), env: { PECAS_ATE: '21' } }); M.bate(45); await W.c6eConfere868(M.env); r = await M.passa(5, 50);
T('D05 a janela segue a das peças (PECAS_ATE = 21 → às 21:00 para)', r === 'fora de hora', r);
M = mundo({ agora: hora(22, 30) }); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); await M.passa(5, 55); T('D06 (preparo) avisou às 22:40', M.lista('av_web').length === 1);
AGORA = hora(8, 0, 24); M.bate(600); r = await W.c6eConfere868(M.env); const rF = await M.passa(5, 605);
T('D07 computador ligado de manhã com a esteira velha: a contagem RECOMEÇA (não avisa na partida)', r === 'esperando' && rF === 'esperando' && M.lista('av_web').length <= 1, { r, rF, n: M.lista('av_web').length });
const rG = await M.passa(5, 610);
T('D08 …se 10 min depois de ligar a aba do C6 ainda não leu: avisa', rG === 'avisou', rG);
M = mundo({ agora: hora(8, 0, 24) }); M.poeKv('c6e868_desde', { d: hora(22, 30), u: hora(22, 55) }); M.bate(600); r = await W.c6eConfere868(M.env); const rH = await M.passa(5, 2);
T('D09 …e se a aba leu logo depois de ligar: nenhum aviso', r === 'esperando' && rH === 'lendo' && M.lista('av_web').length === 0, { r, rH });
M = mundo(); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); AGORA += 40 * MIN; M.bate(95); r = await W.c6eConfere868(M.env);
T('D10 buraco de 40 min sem conferência (computador desligado no meio do dia): recomeça a contar', r === 'esperando' && M.lista('av_web').length === 0, r);

// ───────── E. de onde vem o dado ─────────
M = mundo(); M.bate(0, undefined, true); await M.env.KV.put('c6_esteira', JSON.stringify({ p: {}, tl: AGORA - 50 * MIN })); r = await W.c6eConfere868(M.env); const rI = await M.passa(5, null), rJ = await (async () => { AGORA += 5 * MIN; M.bate(0, undefined, true); return W.c6eConfere868(M.env); })();
T('E01 robô antigo (sem o campo c6e): vale a hora da cópia da esteira na nuvem', r === 'esperando' && rJ === 'avisou' && /há 6\d min/.test(M.lista('av_web')[0].titulo) && /não informou onde a aba do C6 está/.test(M.lista('av_web')[0].detalhe), { r, rI, rJ, a: M.lista('av_web') });
M = mundo(); M.bate(-1); r = await W.c6eConfere868(M.env); T('E02 sem leitura nenhuma registrada em lugar nenhum: não inventa', r === 'sem dado', r);
M = mundo(); r = await W.c6eConfere868(M.env); T('E03 sem registro do robô: nada', r === 'sem batida', r);

// ───────── F. chaves ─────────
M = mundo({ env: { B868: '0' } }); M.bate(500); r = await W.c6eConfere868(M.env); T('F01 B868 = 0: desligado', r === '' && M.lista('av_web').length === 0 && W.b868On({ B868: '0' }) === false && W.b868On({}) === true, r);
M = mundo({ env: { B868_MIN: '60' } }); M.bate(45); r = await W.c6eConfere868(M.env); const rK = await M.passa(5, 55), rL = await M.passa(5, 60), rM = await M.passa(5, 65);
T('F02 B868_MIN = 60: 45 min ainda é normal; avisa depois de passar de 60', r === 'lendo' && rK === 'esperando' && rL === 'esperando' && rM === 'avisou', { r, rK, rL, rM });
M = mundo({ env: { B868_MIN: '5' } }); M.bate(5); r = await W.c6eConfere868(M.env); const rN = await M.passa(5, 10), rO = await M.passa(5, 15), rP = await M.passa(5, 20);
T('F03 B868_MIN abaixo de 15 vale 15', r === 'lendo' && rN === 'esperando' && rO === 'esperando' && rP === 'avisou', { r, rN, rO, rP });
M = mundo({ env: { B868_REP: '1' } }); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); await M.passa(5, 55); RR = await anda(M, 11, 55); const rQ = await M.passa(5, 115);
T('F04 B868_REP = 1: repete de hora em hora', RR.every(x => x === 'já avisei') && rQ === 'avisou' && M.lista('av_web').length === 2, { RR: RR.join(), rQ });

// ───────── G. o texto do aviso ─────────
const tx = (aba, min = 40) => W.c6eTexto868({ ab: aba === null ? undefined : { c6: aba } }, min);
T('G01 aba sem sinal: fechada ou travada', /não dá sinal há 12 min: está fechada ou travada. Abrir de novo/.test(tx({ m: 12, p: TELA, c: 80 })[1]));
T('G02 tela de login: diz que o robô não conseguiu entrar e o que destrava (texto do B869)', /está na tela de login e o robô não conseguiu entrar sozinho com os dados salvos\. O que destrava: 1 clique no Entrar dessa aba\./.test(tx({ m: 0, p: '/WebAutorizador/Login/AC.UI.LOGIN.aspx', pw: 1, c: 3 })[1]));
T('G03 na esteira sem ler: recarregar', /está na esteira, mas a grade não está sendo lida/.test(tx({ m: 1, p: ESTEIRA, c: 200 })[1]));
T('G04 na página inicial: recarregar', /está na página inicial do Autorizador e não foi para a esteira/.test(tx({ m: 0, p: '/WebAutorizador', c: 9 })[1]) && /página inicial/.test(tx({ m: 0, c: 9 })[1]));
T('G05 outra tela: diz qual', /parada em outra tela \(CancProp\), aberta há 33 min/.test(tx({ m: 0, p: '/WebAutorizador/MenuWeb/Esteira/CancelamentoProposta/UI.CancProp.aspx', c: 33 })[1]));
T('G06 sem estado das abas: manda olhar', /não informou onde a aba do C6 está/.test(tx(null)[1]) && /não informou/.test(tx({ m: -1 })[1]));
T('G07 o título é dos que saem na hora', W.av820NaHora(tx({ m: 0, p: TELA, c: 1 })[0], '') === true && /^ESTEIRA DO C6 SEM LEITURA há 40 min$/.test(tx({ m: 0, p: TELA, c: 1 })[0]));
T('G08 aviso comum continua indo para o resumo da hora (a regra dos outros não mudou)', W.av820NaHora('Peça parada', 'a aba do Multicorban não responde há 20 min') === false && W.av820NaHora('Robô parado', '') === true);
T('G09 nenhum dado de cliente no texto', !/\d{9,}/.test(tx({ m: 0, p: TELA, c: 1 }).join(' ')));

// ───────── H. encaixe ─────────
const corpo = SRC.slice(SRC.indexOf('async function c6eConfere868('), SRC.indexOf('const PECA_NOME = {'));
T('H01 roda no relógio, junto da conferência das peças', /try \{ await pecasConfere\(env\); \} catch \(e\) \{\} try \{ await c6eConfere868\(env\); \} catch \(e\) \{\}/.test(SRC));
T('H02 só avisa a Stefany: não chama agente, não manda nada a cliente, não mexe em proposta', !/chamaClaude|zrSend|zrManda|f2Tela|ncReq2|bmOrdem|agMensagem/.test(corpo) && /avisaNtfy\(env, TX\[0\], TX\[1\]\)/.test(corpo));

console.log('B868: ' + ok + ' certos · ' + er + ' errados'); if (er) process.exit(1);
