// Teste SEM ENVIO do B888 (plantão do engenheiro 24/12): medição das chamadas ao New Corban — leituras por tipo e o que resta da cota. uso: node --no-warnings nuvem/teste_b888.mjs (W8SRC=outra cópia)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { ncReq2 };\n';
const tmp = os.tmpdir() + '/worker_b888_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 600)); } };
const RD = Date.now.bind(Date); let desl = 0; Date.now = () => RD() + desl; const passa = s => { desl += s * 1000; };
function mundo(env0, cab) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const env = Object.assign({ NC_TOKEN: 'y', DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, env0 || {});
  let resta = 9000; globalThis.fetch = async () => new Response(JSON.stringify({ data: {} }), { status: 200, headers: Object.assign({ 'content-type': 'application/json' }, cab === false ? {} : { 'x-ratelimit-limit': '10000', 'x-ratelimit-remaining': String(--resta), 'x-ratelimit-reset': '1798117200' }) });
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k LIKE ?1').get(k); return (r && +r.n) || 0; };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?1').get(k); return r ? JSON.parse(r.v) : null; };
  const kvn = k => db.prepare('SELECT COUNT(*) AS n FROM kv WHERE k LIKE ?1').get(k).n;
  return { env, db, cnt, kv, kvn }; }
const CAM = [['GET', '/proposals?updated_since=2026-12-01T00%3A00%3A00Z&per_page=100&page=2'], ['GET', '/proposals?search=12345678901&search_type=cpf&per_page=30'], ['GET', '/proposals/123456'], ['GET', '/proposals/123456/observations'], ['GET', '/proposals?per_page=5'], ['GET', '/customers?phone=11999990000'], ['GET', '/banks'], ['GET', '/integrations/executions/abc'], ['POST', '/integrations/c6/simulate-clt'], ['POST', '/integrations/facta/proposals'], ['PUT', '/proposals/123456']];
const chama = async w => { for (const [m, c] of CAM) await W.ncReq2(w.env, m, c, m === 'GET' ? undefined : { a: 1 }); };
{ const w = mundo(); passa(120); await chama(w); passa(40); await chama(w); passa(40); await W.ncReq2(w.env, 'GET', '/banks');
  for (const [k, n] of [['gvarre', 2], ['gbusca', 2], ['gficha', 2], ['gobs', 2], ['glista', 2], ['gcli', 2], ['goutro', 3], ['exec', 2], ['sim', 2], ['integ', 2], ['grava', 2]]) T('A ' + k + ' contado', w.cnt('nc887_' + k + '_%') >= n - 1 && w.cnt('nc887_' + k + '_%') <= n, { k, n: w.cnt('nc887_' + k + '_%') });
  T('A12 nenhum "get" genérico com a B888 ligada', w.cnt('nc887_get_%') === 0, w.cnt('nc887_get_%'));
  const r = w.kv('nc887_resta'); T('A13 o que resta da cota fica guardado', r && r.lim === '10000' && +r.rem > 8900 && +r.rem < 9000 && r.reset === '1798117200' && r.st === 200, r);
  T('A14 e também por hora (1 chave)', w.kvn('nc887_resta_%') === 1, w.kvn('nc887_resta_%'));
  const antes = r.rem; await W.ncReq2(w.env, 'GET', '/banks'); T('A15 no máximo 1 gravação por minuto', w.kv('nc887_resta').rem === antes, { antes, depois: w.kv('nc887_resta').rem });
  passa(61); await W.ncReq2(w.env, 'GET', '/banks'); T('A16 depois de 1 min grava de novo', +w.kv('nc887_resta').rem < +antes, w.kv('nc887_resta')); }
{ const w = mundo({ B888: '0' }); passa(120); await chama(w); passa(40); await chama(w); passa(40); await W.ncReq2(w.env, 'GET', '/banks');
  T('B01 B888 = 0: leituras num contador só, como na B887', w.cnt('nc887_get_%') >= 14 && w.cnt('nc887_g_____\\_%') === 0 && w.cnt('nc887_gvarre_%') === 0, { g: w.cnt('nc887_get_%') });
  T('B02 B888 = 0: não guarda o resto da cota', !w.kv('nc887_resta')); }
{ const w = mundo({ B887_CONTA: '0' }); passa(120); await chama(w); passa(40); await chama(w); T('C01 B887_CONTA = 0: nada contado nem guardado', w.cnt('nc887_%') === 0 && !w.kv('nc887_resta'), w.cnt('nc887_%')); }
{ const w = mundo({}, false); passa(120); await chama(w); T('D01 resposta sem os cabeçalhos: não grava nada (e não quebra)', !w.kv('nc887_resta')); }
console.log('teste_b888: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
