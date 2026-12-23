// Teste do B822 — limite de leituras do New Corban: depois de um "limite" (429) a nuvem pausa as LEITURAS pelo tempo que
// ele pede, e a vigia do vídeo do pós-venda para a volta no primeiro "limite" e continua do mesmo ponto na próxima.
// uso: TZ=UTC node --no-warnings nuvem/teste_b822.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
let AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b822_teste.mjs', SRC.replace('export default {', 'const WORKER822 = {') + '\nexport { ncReq2, f2VideoVigia };\n');
const W = await import('/tmp/worker_b822_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };

const LIMITE = 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.';
const S1 = 1000, MIN = 60000;
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  AGORA = Date.UTC(2026, 11, 23, 14, 0, 0); globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', B842: '0' /* este teste mede só o rodízio do B822; as 'mais novas na frente' do B842 têm teste próprio (teste_b842, parte F) */, KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { pedidos: [], resp: o.resp || (() => null) };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, '').replace(/^\/api\/v\d+/, ''); const m = String((op && op.method) || 'GET');
    const R = (j, s = 200, h = {}) => new Response(JSON.stringify(j), { status: s, headers: Object.assign({ 'content-type': 'application/json' }, h) });
    if (/zapresponder/.test(String(url))) return R({});
    S.pedidos.push(m + ' ' + u); const x = S.resp(m, u, S.pedidos.length); if (x) return R(x.j || {}, x.s || 200, x.h || {});
    return R({ data: [] }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 86400000);
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = k => { let L = []; try { L = JSON.parse(KVM.get('log:' + k) || kv('log:' + k) || '[]'); } catch (e) {} return (Array.isArray(L) ? L : []).map(x => typeof x === 'string' ? x : JSON.stringify(x)); };
  return { env, S, kv, poe, cnt, reg, nc: re => S.pedidos.filter(p => re.test(p)).length };
}
const tenta = async f => { try { return { ok: await f() }; } catch (e) { return { erro: e }; } };

// ───────── A. a pausa nas leituras ─────────
let M = mundo({ resp: (m, u, n) => n === 2 ? { s: 429, j: { message: LIMITE, retry_after_seconds: 16 } } : null });
let r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
T('leitura normal passa', !!r.ok && M.S.pedidos.length === 1, r.erro && r.erro.message);
r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/2'));
T('o "limite" do New Corban chega como erro 429, igual a antes', r.erro && r.erro.status === 429 && !r.erro.pausa822 && /Limite de requisi/.test(r.erro.message), r.erro && r.erro.message); T('conta b822_429', M.cnt('b822_429') === 1, M.cnt('b822_429'));
r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/3'));
T('na pausa a leitura falha na hora, SEM bater no New Corban', r.erro && r.erro.status === 429 && r.erro.pausa822 === 1 && M.S.pedidos.length === 2, { e: r.erro && r.erro.message, p: M.S.pedidos }); T('o erro diz quanto falta', /em pausa por mais 16 s \(B822\)/.test(String(r.erro && r.erro.message)), r.erro && r.erro.message);
r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals?search=1&search_type=cpf'));
T('outra leitura na pausa também não sai', r.erro && r.erro.pausa822 === 1 && M.S.pedidos.length === 2, M.S.pedidos);
r = await tenta(() => W.ncReq2(M.env, 'POST', '/proposals/9/observations', { text: 'x' }));
T('gravação (POST) NÃO entra na pausa', !r.erro && M.S.pedidos.length === 3 && /^POST /.test(M.S.pedidos[2]), { e: r.erro && r.erro.message, p: M.S.pedidos });
r = await tenta(() => W.ncReq2(M.env, 'GET', '/integrations/operations/55'));
T('acompanhamento de operação (/integrations/) NÃO entra na pausa', !r.erro && M.S.pedidos.length === 4, { e: r.erro && r.erro.message, p: M.S.pedidos });
AGORA += 15 * S1; r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/4'));
T('15 s depois (pediu 16): ainda em pausa', r.erro && r.erro.pausa822 === 1 && M.S.pedidos.length === 4, M.S.pedidos);
AGORA += 2 * S1; r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/4'));
T('passado o tempo pedido: volta a ler', !r.erro && M.S.pedidos.length === 5, { e: r.erro && r.erro.message, p: M.S.pedidos }); T('conta as leituras poupadas (3)', M.cnt('b822_poupou') === 3, M.cnt('b822_poupou'));

// tempos: sem valor = 15 s; valor grande = no máximo 30 s; valor pequeno = no mínimo 3 s; cabeçalho Retry-After vale
M = mundo({ resp: (m, u, n) => n === 1 ? { s: 429, j: { message: LIMITE } } : null }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
AGORA += 14 * S1; r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1')); const a14 = r.erro && r.erro.pausa822; AGORA += 2 * S1; r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
T('sem tempo informado: pausa de 15 s', a14 === 1 && !r.erro, { a14, e: r.erro && r.erro.message });
M = mundo({ resp: (m, u, n) => n === 1 ? { s: 429, j: { message: LIMITE, retry_after_seconds: 600 } } : null }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
AGORA += 29 * S1; r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1')); const a29 = r.erro && r.erro.pausa822; AGORA += 2 * S1; r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
T('tempo enorme: a pausa nunca passa de 30 s', a29 === 1 && !r.erro, { a29, e: r.erro && r.erro.message });
M = mundo({ resp: (m, u, n) => n === 1 ? { s: 429, j: { message: LIMITE, retry_after_seconds: 1 } } : null }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
AGORA += 2 * S1; r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1')); const a2 = r.erro && r.erro.pausa822; AGORA += 2 * S1; r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
T('tempo mínimo de 3 s', a2 === 1 && !r.erro, { a2, e: r.erro && r.erro.message });
M = mundo({ resp: (m, u, n) => n === 1 ? { s: 429, j: { message: LIMITE }, h: { 'retry-after': '5' } } : null }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
AGORA += 4 * S1; r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1')); const a4 = r.erro && r.erro.pausa822; AGORA += 2 * S1; r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
T('o cabeçalho Retry-After do New Corban vale', a4 === 1 && !r.erro, { a4, e: r.erro && r.erro.message });
// 429 numa gravação também abre a pausa das leituras (o limite é o mesmo)
M = mundo({ resp: (m, u, n) => n === 1 ? { s: 429, j: { message: LIMITE, retry_after_seconds: 10 } } : null }); r = await tenta(() => W.ncReq2(M.env, 'POST', '/simulations', { a: 1 }));
const r1 = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1'));
T('"limite" numa gravação: o erro sai igual e as leituras pausam', r.erro && r.erro.status === 429 && r1.erro && r1.erro.pausa822 === 1 && M.S.pedidos.length === 1, M.S.pedidos);
// outros erros não abrem pausa
M = mundo({ resp: (m, u, n) => n === 1 ? { s: 500, j: { message: 'erro interno' } } : n === 2 ? { s: 404, j: {} } : null }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1')); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/2')); r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/3'));
T('erro 500 e 404 não abrem pausa', !r.erro && M.S.pedidos.length === 3 && M.cnt('b822_429') === 0, M.S.pedidos);
// chave desligada
M = mundo({ env: { B822: '0' }, resp: (m, u, n) => n === 1 ? { s: 429, j: { message: LIMITE, retry_after_seconds: 16 } } : null }); await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/1')); r = await tenta(() => W.ncReq2(M.env, 'GET', '/proposals/2'));
T('B822 = 0 → sem pausa, como antes', !r.erro && M.S.pedidos.length === 2 && M.cnt('b822_429') === 0, M.S.pedidos);

// ───────── B. vídeo do pós-venda ─────────
const IDS = [101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112];
const prepara = (o = {}) => { const m = mundo(o); m.poe('vid_cand', IDS); m.poe('vid_cand_t', String(AGORA)); m.poe('vid_pos', String(o.pos || 0)); return m; };
const obs = M => M.S.pedidos.filter(p => /\/observations/.test(p)).map(p => +p.match(/proposals\/(\d+)\//)[1]);
// B1. tudo normal: lê as 10 do lote e avança
M = prepara(); await W.f2VideoVigia(M.env);
T('sem limite: lê as 10 do lote', obs(M).join() === IDS.slice(0, 10).join(), obs(M)); T('sem limite: a próxima volta começa na 11ª', M.kv('vid_pos') === '10', M.kv('vid_pos'));
// B2. o New Corban limita na 3ª leitura: para ali e guarda o ponto
M = prepara({ resp: (m, u) => /\/proposals\/103\/observations/.test(u) ? { s: 429, j: { message: LIMITE, retry_after_seconds: 16 } } : null }); await W.f2VideoVigia(M.env);
T('limite na 3ª: bateu só 3 vezes no New Corban', obs(M).join() === '101,102,103', obs(M)); T('guardou o ponto: a próxima volta recomeça na 3ª', M.kv('vid_pos') === '2', M.kv('vid_pos'));
T('uma linha só no registro, sem erro por proposta', M.reg('f2').filter(x => /PÓS-VENDA vídeo: New Corban no limite/.test(x)).length === 1 && M.reg('erro').filter(x => /pós-venda vídeo/.test(x)).length === 0, { f2: M.reg('f2'), erro: M.reg('erro') }); T('conta b822_video', M.cnt('b822_video') === 1, M.cnt('b822_video'));
// B3. a volta seguinte (5 min depois, limite passado) continua do mesmo ponto
M.S.resp = () => null; M.S.pedidos.length = 0; AGORA += 5 * MIN + S1; await W.f2VideoVigia(M.env);
T('volta seguinte: continua da 3ª até completar 10', obs(M).join() === IDS.slice(2, 12).join(), obs(M));
// B4. volta que começa já em pausa (outra rotina levou o limite): não bate nenhuma vez e não perde o lugar
M = prepara({ pos: 4 }); globalThis.__nc822 = { t: AGORA + 10 * S1, n: 0 }; await W.f2VideoVigia(M.env);
T('em pausa: nenhuma leitura sai', obs(M).length === 0, obs(M)); T('em pausa: o lugar fica onde estava', M.kv('vid_pos') === '4', M.kv('vid_pos'));
// B5. chave desligada: como antes (bate nas 10, uma linha de erro por falha, lote pulado)
M = prepara({ env: { B822: '0' }, resp: (m, u) => /\/proposals\/10[3-9]\/observations|\/proposals\/110\/observations/.test(u) ? { s: 429, j: { message: LIMITE } } : null }); await W.f2VideoVigia(M.env);
T('B822 = 0 → bate nas 10 como antes', obs(M).length === 10 && M.reg('erro').filter(x => /pós-venda vídeo \d+/.test(x)).length === 8 && M.kv('vid_pos') === '10', { o: obs(M), e: M.reg('erro').length, p: M.kv('vid_pos') });
// B6. erro que não é limite (500) numa proposta: segue para a próxima, como antes
M = prepara({ resp: (m, u) => /\/proposals\/102\/observations/.test(u) ? { s: 500, j: { message: 'erro interno' } } : null }); await W.f2VideoVigia(M.env);
T('erro comum numa proposta não para a volta', obs(M).length === 10 && M.reg('erro').filter(x => /pós-venda vídeo 102/.test(x)).length === 1, { o: obs(M), e: M.reg('erro') });

console.log(`B822: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
