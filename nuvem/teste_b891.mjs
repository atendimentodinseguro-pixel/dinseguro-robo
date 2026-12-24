// Teste SEM ENVIO do B891 (plantão do engenheiro 24/12): o que resta da cota do New Corban guardado POR LIMITE (leituras 10.000, /integrations 2.000). Dados falsos. uso: node --no-warnings nuvem/teste_b891.mjs (W8SRC=outra cópia)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { ncReq2 };\n';
const tmp = os.tmpdir() + '/worker_b891_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 600)); } };
const RD = Date.now.bind(Date); let desl = 0; Date.now = () => RD() + desl; const passa = s => { desl += s * 1000; };
function mundo(env0, o = {}) { delete globalThis.__nc888r; const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const env = Object.assign({ NC_TOKEN: 'y', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } } }, env0 || {});
  const R = { g: 9000, i: 1900 }; globalThis.fetch = async (u) => { const integ = /\/integrations\//.test(String(u)); const h = { 'content-type': 'application/json' }; if (!o.semCab) { h['x-ratelimit-limit'] = o.limVazio ? '' : integ ? '2000' : '10000'; h['x-ratelimit-remaining'] = String(integ ? --R.i : --R.g); h['x-ratelimit-reset'] = '1798120800'; } return new Response(JSON.stringify({ data: {} }), { status: 200, headers: h }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?1').get(k); return r ? JSON.parse(r.v) : null; };
  const chaves = p => db.prepare("SELECT k FROM kv WHERE substr(k, 1, ?1) = ?2 ORDER BY k").all(p.length, p).map(x => x.k);
  return { env, kv, chaves }; }
const LER = ['GET', '/proposals/123456/observations?per_page=10'], BUSCA = ['GET', '/proposals?search=12345678901&search_type=cpf&per_page=30'], SIM = ['POST', '/integrations/facta/simulate-portability-refin'], EXEC = ['GET', '/integrations/executions/abc123'];
const ch = async (w, [m, c]) => W.ncReq2(w.env, m, c, m === 'GET' ? undefined : { a: 1 });
{ const w = mundo(); passa(120); await ch(w, LER); await ch(w, SIM);
  const a = w.kv('nc891_resta_10000'), b = w.kv('nc891_resta_2000');
  T('A01 o caso visto: leitura e simulação no mesmo minuto → as DUAS cotas ficam guardadas, cada uma na sua chave', a && b && a.lim === '10000' && +a.rem === 8999 && b.lim === '2000' && +b.rem === 1899, { a, b });
  T('A02 cada uma com o caminho da chamada, sem números e sem a busca', a && b && a.cam === '/proposals/#/observations' && b.cam === '/integrations/facta/simulate-portability-refin', { a, b });
  T('A03 e também por hora (1 chave por limite)', w.chaves('nc891_resta_10000_').length === 1 && w.chaves('nc891_resta_2000_').length === 1, w.chaves('nc891_'));
  T('A04 as chaves da B888 continuam (a última resposta)', w.kv('nc887_resta') && w.kv('nc887_resta').lim === '2000' && w.chaves('nc887_resta_').length === 1, w.chaves('nc887_'));
  await ch(w, LER); await ch(w, SIM); await ch(w, EXEC); T('A05 no máximo 1 gravação por minuto POR LIMITE', +(w.kv('nc891_resta_10000') || {}).rem === 8999 && +(w.kv('nc891_resta_2000') || {}).rem === 1899, [w.kv('nc891_resta_10000'), w.kv('nc891_resta_2000')]);
  passa(61); await ch(w, BUSCA); T('A06 depois de 1 min grava de novo a das leituras; a das simulações só quando houver simulação', +(w.kv('nc891_resta_10000') || {}).rem < 8999 && +(w.kv('nc891_resta_2000') || {}).rem === 1899, [w.kv('nc891_resta_10000'), w.kv('nc891_resta_2000')]);
  T('A07 CPF da busca NÃO fica guardado', (w.kv('nc891_resta_10000') || {}).cam === '/proposals' && !/12345678901/.test(JSON.stringify([w.kv('nc891_resta_10000'), w.kv('nc887_resta')])), w.kv('nc891_resta_10000'));
  await ch(w, EXEC); T('A08 leitura do resultado (/integrations/executions) conta na cota das integrações', +(w.kv('nc891_resta_2000') || {}).rem < 1899 && (w.kv('nc891_resta_2000') || {}).cam === '/integrations/executions/abc#', w.kv('nc891_resta_2000')); }
{ const w = mundo({ B891: '0' }); passa(120); await ch(w, LER); await ch(w, SIM);
  T('B01 B891 = 0: como na B888 (chave única, 1 por minuto no total, sem caminho)', w.chaves('nc891_').length === 0 && w.kv('nc887_resta').lim === '10000' && !('cam' in (w.kv('nc887_resta') || { cam: 1 })), { k: w.chaves('nc8'), v: w.kv('nc887_resta') }); }
{ const w = mundo({ B888: '0' }); passa(120); await ch(w, LER); await ch(w, SIM); T('C01 B888 = 0: nada guardado', w.chaves('nc891_').length === 0 && !w.kv('nc887_resta'), w.chaves('nc8')); }
{ const w = mundo({ B887_CONTA: '0' }); passa(120); await ch(w, LER); await ch(w, SIM); T('C02 B887_CONTA = 0: nada guardado', w.chaves('nc891_').length === 0 && !w.kv('nc887_resta'), w.chaves('nc8')); }
{ const w = mundo({}, { semCab: 1 }); passa(120); await ch(w, LER); await ch(w, SIM); T('D01 resposta sem os cabeçalhos: nada guardado e nada quebra', w.chaves('nc891_').length === 0 && !w.kv('nc887_resta'), w.chaves('nc8')); }
{ const w = mundo({}, { limVazio: 1 }); passa(120); await ch(w, LER); await ch(w, SIM); T('D02 cabeçalho do limite vazio: guarda só na chave antiga, 1 por minuto', w.chaves('nc891_').length === 0 && w.kv('nc887_resta') && +w.kv('nc887_resta').rem === 8999, { k: w.chaves('nc8'), v: w.kv('nc887_resta') }); }
console.log(`B891: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
