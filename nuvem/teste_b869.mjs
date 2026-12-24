// Teste do B869 — texto do aviso "ESTEIRA DO C6 SEM LEITURA" (B868) quando a aba do C6 está na TELA DE LOGIN: diz o que
// aconteceu e o que destrava, sem mandar a Stefany clicar. uso: TZ=UTC node --no-warnings nuvem/teste_b869.mjs
// Roda o código REAL da nuvem com banco de mentira (node:sqlite) e internet de mentira. Sem cliente real.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const MIN = 60000, H = 3600000; const hora = (h, m = 0, dia = 23) => Date.UTC(2026, 11, dia, h + 3, m, 0);   // hora de Brasília → instante
let AGORA = hora(14);
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b869_teste.mjs', SRC.replace('export default {', 'const WORKER869 = {') + '\nexport { c6eConfere868, c6eTexto868, b868On, av820NaHora };\n');
const W = await import('/tmp/worker_b869_teste.mjs');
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

const LOGIN = { m: 0, p: '/WebAutorizador/Login/AC.UI.LOGIN.aspx', pw: 1, c: 3, v: '17.91' };
const NOVO = 'A aba do C6 está na tela de login e o robô não conseguiu entrar sozinho com os dados salvos. O que destrava: 1 clique no Entrar dessa aba.';
const VELHO = 'A aba do C6 está na tela de login. Clicar em Entrar.';
const FIM = ' Enquanto isso a nuvem não vê pelo C6: assinatura pela esteira, pedido de documento, cancelamento e averbação.';
const tx = (aba, n) => n === undefined ? W.c6eTexto868({ ab: { c6: aba } }, 45) : W.c6eTexto868({ ab: { c6: aba } }, 45, n);

// ───────── A. o texto ─────────
let X = tx(LOGIN);
T('A01 tela de login, sem dizer nada (padrão): texto novo, inteiro', X[1] === NOVO + FIM, X);
T('A02 o texto novo não manda ninguém clicar', !/Clicar em Entrar/.test(X[1]) && !/\bClicar\b|\bclique em\b|\bFavor\b|\bEntre\b/.test(X[1]), X);
T('A03 diz que o robô já tentou sozinho e o que destrava', /o robô não conseguiu entrar sozinho com os dados salvos/.test(X[1]) && /O que destrava: 1 clique no Entrar dessa aba\./.test(X[1]), X);
T('A04 o título não muda', X[0] === 'ESTEIRA DO C6 SEM LEITURA há 45 min', X);
X = tx(LOGIN, true); T('A05 ligado (true): texto novo', X[1] === NOVO + FIM, X);
X = tx(LOGIN, false); T('A06 desligado (false): o texto do B868, igual', X[1] === VELHO + FIM && X[0] === 'ESTEIRA DO C6 SEM LEITURA há 45 min', X);
X = tx(LOGIN, 0); T('A07 só o desligado de verdade (false) volta ao texto velho: 0 não é false', X[1] === NOVO + FIM, X);
// os outros casos não mudam com a chave ligada ou desligada
const OUTROS = { 'sem informação': undefined, 'sem sinal (fechada)': { m: 12, p: TELA, c: 80 }, 'sem sinal na tela de login': { m: 12, p: LOGIN.p, pw: 1, c: 80 }, 'na esteira sem ler': { m: 0, p: '/WebA' + ESTEIRA, c: 200 }, 'página inicial': { m: 0, p: '/WebAutorizador/', c: 40 }, 'sem página': { m: 0, c: 40 }, 'outra tela': { m: 0, p: TELA, c: 47 }, 'outra tela sem tempo': { m: 0, p: TELA } };
for (const [nome, aba] of Object.entries(OUTROS)) { const a = tx(aba), b = tx(aba, false), c = tx(aba, true); T('A08 ' + nome + ': igual com a chave ligada e desligada', a[0] === b[0] && a[1] === b[1] && a[1] === c[1] && !/não conseguiu entrar sozinho/.test(a[1]), { a, b }); }
X = tx({ m: 12, p: LOGIN.p, pw: 1, c: 80 }); T('A09 aba sem sinal há 12 min (fechada/travada) continua valendo antes do login', /não dá sinal há 12 min: está fechada ou travada/.test(X[1]) && !/tela de login/.test(X[1]), X);
X = tx({ m: 0, p: TELA, c: 47 }); T('A10 outra tela: o texto do B868, letra por letra', X[1] === 'A aba do C6 está parada em outra tela (CDALTUNI), aberta há 47 min. O robô só sai sozinho, pelo Voltar, se ninguém mexer e não houver nada digitado. Terminar o que está aberto nessa tela ou clicar em Voltar.' + FIM, X);

// ───────── B. a nuvem inteira: mesma hora, mesmo destino, só o texto muda ─────────
const roda = async envExtra => { const M = mundo({ env: envExtra }); M.bate(45, LOGIN); const r0 = await W.c6eConfere868(M.env), r1 = await M.passa(5, 50, LOGIN), r2 = await M.passa(5, 55, LOGIN); return { M, R: [r0, r1, r2].join() }; };
let G = await roda({}); let A = G.M.lista('av_web'), O = G.M.lista('wa_ord');
T('B01 padrão: avisa na mesma hora de antes (10 min de conferência seguida)', G.R === 'esperando,esperando,avisou' && A.length === 1, G.R);
T('B02 padrão: o aviso sai com o texto novo', A.length === 1 && A[0].titulo === 'ESTEIRA DO C6 SEM LEITURA há 55 min' && A[0].detalhe === NOVO + FIM, A);
T('B03 padrão: vai pelo WhatsApp Web dela, na hora, com o texto novo e sem "Clicar em Entrar"', O.length === 1 && /não conseguiu entrar sozinho com os dados salvos/.test(O[0].texto) && !/Clicar em Entrar/.test(O[0].texto) && G.M.lista('av820_fila').length === 0 && G.M.pedidos.length === 0, O);
T('B04 padrão: contador e diário iguais aos do B868', G.M.cnt('b868_aviso') === 1 && (await G.M.logs()).some(x => /B868 esteira do C6 sem leitura há 55 min → aviso à Stefany/.test(x)), await G.M.logs());
G = await roda({ B869: '0' }); A = G.M.lista('av_web'); O = G.M.lista('wa_ord');
T('B05 B869 = 0: avisa na mesma hora, com o texto do B868', G.R === 'esperando,esperando,avisou' && A.length === 1 && A[0].detalhe === VELHO + FIM && O.length === 1 && /Clicar em Entrar\./.test(O[0].texto), { R: G.R, A });
G = await roda({ B869: '1' }); A = G.M.lista('av_web');
T('B06 B869 = 1: texto novo', A.length === 1 && A[0].detalhe === NOVO + FIM, A);
G = await roda({ B868: '0' }); T('B07 B868 = 0 continua desligando o aviso inteiro', G.R === ',,' && G.M.lista('av_web').length === 0 && G.M.lista('wa_ord').length === 0, G.R);
// outra tela, pela nuvem inteira, com a chave ligada e desligada: o mesmo aviso
const roda2 = async envExtra => { const M = mundo({ env: envExtra }); M.bate(45); await W.c6eConfere868(M.env); await M.passa(5, 50); await M.passa(5, 55); return M.lista('av_web'); };
const U1 = await roda2({}), U2 = await roda2({ B869: '0' });
T('B08 outra tela: o aviso é o mesmo com B869 ligado ou desligado', U1.length === 1 && U2.length === 1 && U1[0].titulo === U2[0].titulo && U1[0].detalhe === U2[0].detalhe && /parada em outra tela \(CDALTUNI\)/.test(U1[0].detalhe), { U1, U2 });
// de madrugada continua sem avisar (a janela é a do B868)
{ const M = mundo({ agora: hora(3) }); M.bate(45, LOGIN); const r0 = await W.c6eConfere868(M.env); T('B09 3h da manhã: fora de hora, como no B868', r0 === 'fora de hora' && M.lista('av_web').length === 0, r0); }

console.log('B869: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
