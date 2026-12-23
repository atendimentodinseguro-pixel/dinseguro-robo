// Teste SEM ENVIO do B788 (C6 do CLT no usuário novo). uso: node --no-warnings nuvem/teste_b788.mjs
import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const src = SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { cltSimula, CLT_LOGIN };\n';
fs.writeFileSync('/tmp/worker_b788_teste.mjs', src); const W = await import('/tmp/worker_b788_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
let pedido = null;
globalThis.fetch = async (url, o) => { pedido = { url: String(url), body: JSON.parse((o && o.body) || '{}') }; return new Response(JSON.stringify({ data: { execution_id: 'X1' } }), { status: 200, headers: { 'content-type': 'application/json' } }); };
const env = { NC_TOKEN: 't' };
T('L1 login do C6 no CLT = usuário novo', W.CLT_LOGIN.c6 === '09926971660_005279', W.CLT_LOGIN);
T('L2 FACTA e Presença iguais', W.CLT_LOGIN.facta === '94271_STEFANY' && W.CLT_LOGIN.presencabank === '09926971660_Hajb');
let id = await W.cltSimula(env, 'c6', 'clt', { client: { tax_id: '00000000000' } });
T('S1 simulação do C6 vai com o usuário novo', pedido && pedido.body.bank_username === '09926971660_005279', pedido);
id = await W.cltSimula(Object.assign({}, env, { CLT_C6_LOGIN: '02267367688_005279' }), 'c6', 'clt', {});
T('S2 variável CLT_C6_LOGIN volta ao antigo', pedido && pedido.body.bank_username === '02267367688_005279', pedido);
id = await W.cltSimula(Object.assign({}, env, { CLT_C6_LOGIN: '02267367688_005279' }), 'facta', 'clt', {});
T('S3 variável não mexe na FACTA', pedido && pedido.body.bank_username === '94271_STEFANY', pedido);
T('S4 INSS (F2_LOGINS) continua no usuário antigo', /F2_LOGINS = \{ facta: '94271_STEFANY', c6: '02267367688_005279'/.test(SRC));
console.log(`B788: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
