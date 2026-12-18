// Teste do ANZR_CURA (Stefany 18/12 10:14): a nuvem refaz sozinha o anúncio no contato do Zap. Telefones INVENTADOS.
// uso: node --no-warnings nuvem/teste_anzr.mjs
import fs from 'node:fs';
const nomes = ['zrAnuncioContato', 'log', 'avisaNtfy'];
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') +
  '\nexport { anzrCura, anzrFaz, anzrOk, JOBF };\nexport function __stub(n, f) { switch (n) {' + nomes.map(n => `case '${n}': ${n} = f; break;`).join(' ') + '} }\n';
const tmp = new URL('./.tmp_anzr.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
// D1 de mentira: tabelas anuncio e kv
let AN = [], KV = {}, LOGS = [], AVISOS = [], CHAMADAS = [], RESP = {};
const DB = { prepare(sql) { let b = []; const o = {
  bind(...a) { b = a; return o; },
  async all() { if (/FROM anuncio a LEFT JOIN kv/.test(sql)) { const [desde, max, antes, lote] = b; const r = AN.filter(a => a.t > desde).filter(a => { const k = KV['anzr_' + a.fone]; if (!k) return true; const j = JSON.parse(k.v); return !j.ok && (j.n || 0) < max && (j.t || 0) < antes; }).sort((x, y) => y.t - x.t).slice(0, lote).map(a => ({ fone: a.fone, v: a.v, kv: KV['anzr_' + a.fone] ? KV['anzr_' + a.fone].v : null })); return { results: r }; } return { results: [] }; },
  async run() { if (/INSERT OR REPLACE INTO kv/.test(sql)) { KV[b[0]] = { v: b[1], exp: b[2] }; } return { meta: { changes: 1 } }; },
  async first() { return null; } }; return o; } };
const env = { DB, ZR_API_KEY: 'x' };
W.__stub('log', async (e, k, t) => { LOGS.push(k + ': ' + t); }); W.__stub('avisaNtfy', async (e, t, d) => { AVISOS.push(t + ' | ' + d); return true; });
W.__stub('zrAnuncioContato', async (e, fone, ad) => { CHAMADAS.push(fone); const r = RESP[fone]; return typeof r === 'function' ? r() : (r || '200'); });
const ag = Date.now(); const novo = (fone, min, ad = '120200000000000001') => AN.push({ fone, t: ag - min * 60000, v: JSON.stringify({ sid: 's', source_id: ad, ctwa_clid: 'c' }) });

T('anzrOk', W.anzrOk('criado 200') && W.anzrOk('200') && W.anzrOk('já estava') && !W.anzrOk('erro 400') && !W.anzrOk('contato sem anúncio 200') && !W.anzrOk('contato não lido'));
T('job registrado', typeof W.JOBF.anzrCura === 'function');
// 1) 7 clientes antigos sem anotação: lote de 5, os mais novos primeiro
for (let i = 0; i < 7; i++) novo('55319000000' + String(i).padStart(2, '0'), 600 - i * 10);
RESP['5531900000006'] = 'erro 400'; RESP['5531900000005'] = 'já estava';
let n = await W.anzrCura(env);
T('lote de 5', n === 5 && CHAMADAS.length === 5, CHAMADAS);
T('certo vira ok', JSON.parse(KV['anzr_5531900000004'].v).ok === 1);
T('já estava vira ok e loga conferido', JSON.parse(KV['anzr_5531900000005'].v).ok === 1 && LOGS.some(l => /0005 ANZR_CURA.*já estava certo/.test(l)), LOGS);
T('erro anota n=1', JSON.parse(KV['anzr_5531900000006'].v).n === 1 && !JSON.parse(KV['anzr_5531900000006'].v).ok);
// 2) na rodada seguinte: pega os 2 que faltaram; o que falhou espera 20 min
CHAMADAS = []; n = await W.anzrCura(env);
T('2ª rodada: só os 2 que faltavam', n === 2 && CHAMADAS.sort().join() === '5531900000000,5531900000001', CHAMADAS);
CHAMADAS = []; n = await W.anzrCura(env); T('3ª rodada: nada (o que falhou espera 20 min)', n === 0, CHAMADAS);
// 3) depois da espera, dá certo → "corrigido sozinho na 2ª tentativa"
KV['anzr_5531900000006'].v = JSON.stringify({ n: 1, t: ag - 21 * 60000, ult: 'erro 400' }); RESP['5531900000006'] = 'criado 201'; LOGS = [];
n = await W.anzrCura(env); T('corrigido sozinho na 2ª tentativa', n === 1 && JSON.parse(KV['anzr_5531900000006'].v).ok === 1 && LOGS.some(l => /0006 ANZR_CURA.*corrigido sozinho na 2ª tentativa/.test(l)), LOGS);
// 4) falha sempre → avisa a Stefany uma vez na 12ª e para
novo('5531911111111', 5); RESP['5531911111111'] = 'erro 400'; AVISOS = [];
for (let i = 0; i < 15; i++) { if (KV['anzr_5531911111111']) { const j = JSON.parse(KV['anzr_5531911111111'].v); j.t = ag - 21 * 60000; KV['anzr_5531911111111'].v = JSON.stringify(j); } await W.anzrCura(env); }
const j11 = JSON.parse(KV['anzr_5531911111111'].v);
T('para em 12 tentativas', j11.n === 12, j11); T('aviso à Stefany uma vez só', AVISOS.length === 1 && /ANÚNCIO SEM CONTATO NO ZAP/.test(AVISOS[0]), AVISOS);
// 5) clique sem id de anúncio → marca ok sem chamar o Zap
AN.push({ fone: '5531922222222', t: ag - 60000, v: JSON.stringify({ sid: 's' }) }); CHAMADAS = []; await W.anzrCura(env);
T('sem id de anúncio: não chama o Zap e não repete', !CHAMADAS.includes('5531922222222') && JSON.parse(KV['anzr_5531922222222'].v).ok === 1);
// 6) mais de 30 dias fica fora; chave desliga
AN.push({ fone: '5531933333333', t: ag - 31 * 864e5, v: JSON.stringify({ source_id: '1' }) }); CHAMADAS = []; await W.anzrCura(env); T('mais de 30 dias fora', !CHAMADAS.includes('5531933333333'));
novo('5531944444444', 1); CHAMADAS = []; T('ANZR_CURA=0 desliga', (await W.anzrCura({ DB, ZR_API_KEY: 'x', ANZR_CURA: '0' })) === 0 && !CHAMADAS.length);
// 7) 1ª tentativa (anzrFaz) anota o resultado
RESP['5531955555555'] = 'criado 200'; await W.anzrFaz(env, '5531955555555', '1', 0); T('1ª tentativa anotada', JSON.parse(KV['anzr_5531955555555'].v).ok === 1);
RESP['5531966666666'] = 'contato sem anúncio 200'; await W.anzrFaz(env, '5531966666666', '1', 0); T('criado sem anúncio não conta', JSON.parse(KV['anzr_5531966666666'].v).n === 1);
console.log('ANZR_CURA:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
