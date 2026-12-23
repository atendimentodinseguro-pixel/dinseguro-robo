// Teste do B823 — pedido com cliente esperando aguarda a pausa do New Corban (B822) em vez de falhar na hora.
// uso: TZ=UTC node --no-warnings nuvem/teste_b823.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
let AGORA = Date.UTC(2026, 11, 23, 15, 0, 0);
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const esperas = []; const stReal = globalThis.setTimeout; globalThis.setTimeout = (fn, ms, ...r) => { const m = +ms || 0; if (m >= 150) { esperas.push(m); AGORA += m; return stReal(fn, 0, ...r); } return stReal(fn, m, ...r); };   // o relógio de mentira anda junto com a espera
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b823_teste.mjs', SRC.replace('export default {', 'const WORKER823 = {') + '\nexport { ncReq2, ncFrente823 };\n');
const W = await import('/tmp/worker_b823_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 600)); } };
const LIMITE = 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.';
const db = new DatabaseSync(':memory:'); db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))");
function mundo(o = {}) { AGORA = Date.UTC(2026, 11, 23, 15, 0, 0); esperas.length = 0; globalThis.__nc822 = { t: 0, n: 0 }; db.exec('DELETE FROM kv; DELETE FROM cnt');
  const env = Object.assign({ NC_TOKEN: 'n', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { pedidos: [], resp: o.resp || (() => null) };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u + ' @' + (AGORA - Date.UTC(2026, 11, 23, 15, 0, 0)) / 1000); const x = S.resp(m, u, S.pedidos.length); return new Response(JSON.stringify((x && x.j) || { data: [] }), { status: (x && x.s) || 200, headers: { 'content-type': 'application/json' } }); };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  return { env, S, cnt }; }
const tenta = async f => { try { return { ok: await f() }; } catch (e) { return { erro: e }; } };
const limita = (m, u, n) => n === 1 ? { s: 429, j: { message: LIMITE, retry_after_seconds: 16 } } : null;

// 1. rotina de fundo: na pausa falha na hora (B822, igual)
let M = mundo({ resp: limita }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
let r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/2'));
T('rotina de fundo: na pausa falha na hora, sem bater no New Corban e sem esperar', r.erro && r.erro.pausa822 === 1 && M.S.pedidos.length === 1 && esperas.length === 0, { p: M.S.pedidos, esperas });

// 2. com cliente esperando: aguarda a pausa e lê
M = mundo({ resp: limita }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
r = await tenta(() => W.ncFrente823(() => W.ncReq2(M.env, 'GET', '/proposals/2')));
T('cliente esperando: aguarda a pausa acabar e lê de verdade', !r.erro && M.S.pedidos.length === 2 && esperas.length === 1 && esperas[0] >= 16000 && esperas[0] <= 16400, { e: r.erro && r.erro.message, p: M.S.pedidos, esperas });
T('a leitura só saiu depois do tempo que o New Corban pediu', / @16\.3$/.test(M.S.pedidos[1]), M.S.pedidos); T('conta b823_esperou', M.cnt('b823_esperou') === 1, M.cnt('b823_esperou'));
T('depois do trabalho, a marca de cliente esperando some', (globalThis.__nc822.f | 0) === 0 && (globalThis.__nc822.w | 0) === 0, globalThis.__nc822);
r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/3')); T('passada a pausa, rotina de fundo lê normalmente', !r.erro && M.S.pedidos.length === 3, M.S.pedidos);

// 3. o que o trabalho devolve (ou o erro dele) passa igual, e a marca some mesmo com erro
M = mundo(); r = await tenta(() => W.ncFrente823(async () => 'resultado')); T('devolve o resultado do trabalho', r.ok === 'resultado');
r = await tenta(() => W.ncFrente823(async () => { throw new Error('quebrou'); })); T('erro do trabalho passa adiante e a marca some', r.erro && r.erro.message === 'quebrou' && (globalThis.__nc822.f | 0) === 0, globalThis.__nc822);

// 4. dois trabalhos com cliente esperando ao mesmo tempo
M = mundo({ resp: limita }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
const [a, b] = await Promise.all([tenta(() => W.ncFrente823(() => W.ncReq2(M.env, 'GET', '/proposals/2'))), tenta(() => W.ncFrente823(() => W.ncReq2(M.env, 'GET', '/proposals/3')))]);
T('dois pedidos esperando: os dois leem depois da pausa', !a.erro && !b.erro && M.S.pedidos.length === 3, { a: a.erro && a.erro.message, b: b.erro && b.erro.message, p: M.S.pedidos });

// 5. no máximo 6 esperando; o 7º falha na hora
M = mundo({ resp: limita }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
const stAnda = globalThis.setTimeout; const pend = []; globalThis.setTimeout = (fn, ms, ...x) => { if ((+ms || 0) >= 150) { esperas.push(+ms); pend.push(fn); return 0; } return stReal(fn, +ms || 0, ...x); };   // aqui o relógio só anda quando o teste manda
const P7 = [1, 2, 3, 4, 5, 6, 7].map(i => tenta(() => W.ncFrente823(() => W.ncReq2(M.env, 'GET', '/proposals/' + (10 + i))))); await new Promise(z => stReal(z, 20)); const esperando7 = pend.length; AGORA += 17000; pend.splice(0).forEach(f => f()); const R7 = await Promise.all(P7); globalThis.setTimeout = stAnda;
T('6 ficaram esperando ao mesmo tempo', esperando7 === 6, esperando7);
T('no máximo 6 leituras esperando; a 7ª falha na hora', R7.filter(x => !x.erro).length === 6 && R7.filter(x => x.erro && x.erro.pausa822).length === 1, R7.map(x => x.erro ? 'erro' : 'ok'));

// 6. o New Corban limita de novo depois da espera: erro normal (e nova pausa), sem laço
M = mundo({ resp: (m, u, n) => n <= 2 ? { s: 429, j: { message: LIMITE, retry_after_seconds: 5 } } : null }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
r = await tenta(() => W.ncFrente823(() => W.ncReq2(M.env, 'GET', '/proposals/2')));
T('limite de novo depois da espera: devolve o erro (1 tentativa só)', r.erro && r.erro.status === 429 && !r.erro.pausa822 && M.S.pedidos.length === 2 && esperas.length === 1, { p: M.S.pedidos, esperas });

// 7. gravação e /integrations/ continuam sem pausa nem espera
M = mundo({ resp: limita }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
r = await tenta(() => W.ncFrente823(() => W.ncReq2(M.env, 'POST', '/simulations', { a: 1 }))); T('gravação não espera', !r.erro && esperas.length === 0 && M.S.pedidos.length === 2, { esperas, p: M.S.pedidos });

// 8. chave desligada: volta ao B822 puro
M = mundo({ env: { B823: '0' }, resp: limita }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
r = await tenta(() => W.ncFrente823(() => W.ncReq2(M.env, 'GET', '/proposals/2')));
T('B823 = 0 → falha na hora na pausa, como no B822', r.erro && r.erro.pausa822 === 1 && esperas.length === 0 && M.S.pedidos.length === 1, { esperas, p: M.S.pedidos });

// 9. os caminhos com cliente esperando estão marcados
T('pedido do agente (nota do Zap) marcado', /await ncFrente823\(\(\) => agFaz\(env, String\(r\.fone\), conv,/.test(SRC));
T('pedido do agente (Botmaker) marcado', /await ncFrente823\(\(\) => agFaz\(env, fone, 'bm:' \+ h, cmd\)\)/.test(SRC));
T('fila: link do agente, troca e pedido do cliente marcados', /ncFrente823\(\(\) => agLink\(env, 1\)\)/.test(SRC) && /ncFrente823\(\(\) => portUmFila\(env, b\.cpf\)\)/.test(SRC) && /ncFrente823\(\(\) => f2UmFila\(env, b\)\)/.test(SRC));
console.log(`B823: ${ok} ok, ${er} erro(s)`); globalThis.setTimeout = stReal; process.exit(er ? 1 : 0);
