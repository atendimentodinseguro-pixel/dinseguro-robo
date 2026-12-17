// Teste do B635 (conjunto e token por conta do WhatsApp). Dados inventados. uso: node --no-warnings nuvem/teste_b635.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { capiDs, capiEnvia, CAPI_DS };\n';
const tmp = new URL('./.tmp_b635.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
const KV = new Map(); const kv = { get: async k => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); }, delete: async k => KV.delete(k) };
let U = []; globalThis.fetch = async (u, o = {}) => { U.push(String(u)); const R = (s, j) => ({ ok: s < 300, status: s, json: async () => j, text: async () => JSON.stringify(j) }); if (/\/dataset/.test(u)) return R(200, { data: [{ id: '777' }] }); if (/\/events/.test(u)) return R(200, { events_received: 1 }); return R(200, {}); };
const sid191 = '47fe4c71-6af4-4a20-a106-30ae3bce38c4', sid686 = '73955cbc-353c-4b8a-85dd-c5b3c6972751';
const DB = { prepare: sql => { const o = { first: async () => /FROM anuncio/.test(sql) ? { t: Date.now(), v: JSON.stringify({ ctwa_clid: 'c', sid: o.sid }) } : null, run: async () => ({}), all: async () => ({ results: [] }) }; o.bind = () => o; o.sid = DB.sid; return o; } };
const env = { META_CAPI_TOKEN: 'geral', META_TK_1189027640334158: 'tk191', DB, dinseguro_zap: kv, KV: kv, ZAP: kv, META_ETQ: '0' };
T('191 → conjunto fixo do portfólio Matias IV', (await W.capiDs(env, '1189027640334158')) === '4318389331763951');
T('META_DS_<waba> manda', (await W.capiDs(Object.assign({}, env, { META_DS_990407517225974: '555' }), '990407517225974')) === '555');
DB.sid = sid191; U = []; let r = await W.capiEnvia(env, '5511999990001', 'lead', 5000, 0); const ev = U.find(u => /\/events/.test(u)) || '';
T('191 → manda no conjunto 4318… com o token do 191', r === 'ok' && /\/4318389331763951\/events/.test(ev) && /access_token=tk191/.test(ev), { r, ev });
DB.sid = sid686; KV.clear(); U = []; r = await W.capiEnvia(env, '5511999990002', 'lead', 5000, 0); const ev2 = U.find(u => /\/events/.test(u)) || '';
T('686 sem variável → token geral (como antes)', /access_token=geral/.test(ev2), ev2);
console.log('B635:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
