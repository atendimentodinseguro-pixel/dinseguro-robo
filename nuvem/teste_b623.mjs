// Teste do B623 (cliente do 0800 191 sem conversa no Zap sai pelo departamento 7; 191 recusou → número padrão). uso: node --no-warnings nuvem/teste_b623.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { bmZapSid, bmZap191, bmCanal, BM_ZAP_191, bmZapPad, zrEnvia };\n';
const tmp = new URL('./.tmp_b623.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x).slice(0, 300) : ''); } };
const KV = new Map(); const kv = { get: async k => KV.has(k) ? KV.get(k) : null, put: async (k, v) => { KV.set(k, v); }, delete: async k => KV.delete(k), list: async () => ({ keys: [] }) };
let canal = 'credsegurobank-whatsapp-558001912261', convZap = null, chamadas = [], recusa191 = false;
globalThis.fetch = async (u, o = {}) => { u = String(u); chamadas.push(u);
  const R = (st, j) => ({ status: st, ok: st >= 200 && st < 300, json: async () => j, text: async () => JSON.stringify(j), clone() { return this; } });
  if (/api\.botmaker\.com\/v2\.0\/chats\/HASH191AAAAAAAAAAAAA/.test(u)) return R(200, { chatId: 'HASH191AAAAAAAAAAAAA', channelId: canal, contactId: '5541999990000' });
  if (/conversations\/chatId\//.test(u)) return R(convZap ? 200 : 404, convZap ? { conversation: convZap } : {});
  if (/\/api\/whatsapp\/message\//.test(u)) { const sid = decodeURIComponent(u.split('/api/whatsapp/message/')[1]); return R(recusa191 && sid === '47fe4c71-6af4-4a20-a106-30ae3bce38c4' ? 400 : 200, { ok: 1 }); }
  return R(404, {}); };
const W = await import(tmp); fs.unlinkSync(tmp);
const env = { BM_TOKEN: 'x', ZR_API_KEY: 'y', dinseguro_zap: kv, KV: kv, ZAP: kv };
T('padrão do 191 é o departamento 7', W.bmZap191(env) === '47fe4c71-6af4-4a20-a106-30ae3bce38c4');
let s = await W.bmZapSid(env, '5541999990000', 'HASH191AAAAAAAAAAAAA'); T('cliente do 191 sem conversa no Zap → departamento 7', s === W.BM_ZAP_191, s);
canal = 'credsegurobank-whatsapp-558006860086'; KV.clear();
s = await W.bmZapSid(env, '5541999990000', 'HASH191AAAAAAAAAAAAA'); T('cliente do 686 sem conversa → número padrão', s === W.bmZapPad(env), s);
canal = 'credsegurobank-whatsapp-558001912261'; KV.clear(); convZap = { _id: 'c1', sessionId: '94edb943-a74a-4bce-9673-07a160148182' };
s = await W.bmZapSid(env, '5541999990000', 'HASH191AAAAAAAAAAAAA'); T('com conversa no Zap → a conversa dele (como antes)', s === '94edb943-a74a-4bce-9673-07a160148182', s);
convZap = null; KV.clear();
s = await W.bmZapSid(Object.assign({}, env, { BM_ZAP_191: '0' }), '5541999990000', 'HASH191AAAAAAAAAAAAA'); T('BM_ZAP_191 = 0 desliga → padrão', s === W.bmZapPad(env), s);
s = await W.bmZapSid(env, '5541999990000', ''); T('sem conversa do Botmaker → padrão', s === W.bmZapPad(env), s);
T('fonte tem a reserva no zrEnvia e no bmParaZap', /B623: o 0800 191 recusou/.test(src) && (src.match(/B623: o 0800 191 recusou/g) || []).length === 2);
console.log('B623:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
