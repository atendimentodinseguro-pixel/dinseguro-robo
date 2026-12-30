// Teste SEM ENVIO da B1357 (429 no envio da digitação espera e envia de novo). Código REAL da nuvem; internet de mentira; dados inventados.
import fs from 'node:fs'; import os from 'node:os';
let SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const troca = (a, b) => { if (SRC.split(a).length !== 2) throw new Error('molde: ' + a); SRC = SRC.replace(a, () => b); };
troca('const dorme2 = ms => new Promise(r => setTimeout(r, ms));', 'const dorme2 = async ms => { globalThis.ESP.push(ms); };');
const ARQ = os.tmpdir() + '/w_b1357_' + process.pid + '.mjs'; fs.writeFileSync(ARQ, SRC + '\nexport { envia1357 };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
const L429 = [429, { message: 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.', retry_after_seconds: 4 }], OK = [200, { data: { operation_id: 'op1' } }];
async function roda(resps, x) { globalThis.ESP = []; globalThis.__nc822 = { t: 0, n: 0 }; const env_ = [], fila = resps.slice();
  globalThis.fetch = async (u, o) => { env_.push([String(u), o.body]); const [s, b] = fila.shift() || [500, {}]; return new Response(JSON.stringify(b), { status: s }); };
  let r = null, e = null; try { r = await W.envia1357(Object.assign({ NC_TOKEN: 'x' }, x), 'facta', { idempotency_key: 'k1' }); } catch (z) { e = z; } return { r, e: e && e.message, env: env_, esp: globalThis.ESP }; }
let r = await roda([L429, OK]); T('1 caso real: 429 e depois aceita', r.r && r.r.data.operation_id === 'op1' && r.env.length === 2, r); T('2 mesmo corpo e mesma chave', r.env[0][1] === r.env[1][1] && /k1/.test(r.env[0][1]), r); T('3 espera o tempo pedido', r.esp.length === 1 && r.esp[0] >= 3000 && r.esp[0] <= 5000, r);
r = await roda([OK]); T('4 sem limite: envia 1 vez, sem espera', r.env.length === 1 && !r.esp.length && r.r, r);
r = await roda([L429, L429, L429, OK]); T('5 três 429: desiste com o motivo', r.env.length === 3 && /janela curta/.test(r.e || ''), r);
r = await roda([[429, { message: 'Cota da API atingida para esta janela' }], OK]); T('6 cota: como antes', r.env.length === 1 && /Cota/.test(r.e || ''), r);
for (const s of [500, 502, 422]) { r = await roda([[s, { message: 'erro' }], OK]); T('7 erro ' + s + ': não repete', r.env.length === 1 && r.e, r); }
r = await roda([L429, OK], { B1357: '0' }); T('8 desligada: como antes', r.env.length === 1 && /janela curta/.test(r.e || ''), r);
T('9 os dois envios usam a espera', (SRC.match(/await envia1357\(env, slug, corpo\)/g) || []).length === 2);
console.log('teste_b1357: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
