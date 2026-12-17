// Teste do B630 (conjunto da Meta pego pela conta do WhatsApp). uso: node --no-warnings nuvem/teste_b630.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { capiDs, CAPI_DS };\n';
const tmp = new URL('./.tmp_b630.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
const KV = new Map(); const kv = { get: async k => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); }, delete: async k => KV.delete(k) };
let modo = 'tem', chamadas = [];
globalThis.fetch = async (u, o = {}) => { chamadas.push((o.method || 'GET') + ' ' + String(u).split('?')[0]); const R = (st, j) => ({ ok: st < 300, status: st, json: async () => j, text: async () => JSON.stringify(j) });
  if (/\/dataset/.test(u)) { if (modo === 'tem') return R(200, { data: [{ id: '999111' }] }); if (modo === 'cria') return (o.method === 'POST') ? R(200, { id: '999222' }) : R(200, { data: [] }); return R(400, { error: { message: 'Invalid', error_subcode: 33 } }); } return R(404, {}); };
const env = { META_CAPI_TOKEN: 't', dinseguro_zap: kv, KV: kv, ZAP: kv };
T('acha o conjunto da conta do WhatsApp', (await W.capiDs(env, '990407517225974')) === '999111');
chamadas = []; T('guarda: 2ª vez não chama a Meta', (await W.capiDs(env, '990407517225974')) === '999111' && chamadas.length === 0, chamadas);
modo = 'cria'; KV.clear(); T('sem conjunto → cria', (await W.capiDs(env, '990407517225974')) === '999222');
modo = 'erro'; KV.clear(); T('erro da Meta → conjunto fixo', (await W.capiDs(env, '990407517225974')) === W.CAPI_DS);
T('META_CAPI_DS força', (await W.capiDs(Object.assign({}, env, { META_CAPI_DS: '42' }), 'x')) === '42');
T('CAPI_DS_WABA = 0 → fixo', (await W.capiDs(Object.assign({}, env, { CAPI_DS_WABA: '0' }), 'x')) === W.CAPI_DS);
console.log('B630:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
