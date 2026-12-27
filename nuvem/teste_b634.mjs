// Teste do B634 (conversões da Meta por etapa: Lead sem valor, Compra R$ 1 no aceite, 25% da comissão na assinatura, o resto no pago). Dados INVENTADOS. uso: node --no-warnings nuvem/teste_b633.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { capiNovo, capiEtapa, capiEnvia };\n';
const tmp = new URL('./.tmp_b634.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
const FONE = '5511999990001', DIA = 864e5;
const C = { t: 1, novo: { 'C6 BANK': { '1': { n: 'WEB - NORMAL - ACIMA DE 20K', f: [[108, 108, 4, 'B']] } } } };
const KVD = new Map(); let anuncioT = Date.now() - DIA;
const st = (sql, b) => ({
  first: async () => { if (/FROM anuncio/.test(sql)) return { t: anuncioT, v: JSON.stringify({ ctwa_clid: 'clid1', sid: '73955cbc-353c-4b8a-85dd-c5b3c6972751', source_id: 'ad1' }) }; if (/FROM kv WHERE k = 'com_port'/.test(sql)) return { v: JSON.stringify(C) }; const m = /FROM kv WHERE k = \?1/.test(sql); if (m) { const v = KVD.get(b[0]); return v == null ? null : { v }; } return null; },
  run: async () => { if (/INSERT OR REPLACE INTO kv/.test(sql)) KVD.set(b[0], b[1]); else if (/DELETE FROM kv WHERE k = \?1/.test(sql)) KVD.delete(b[0]); return {}; },
  all: async () => ({ results: [] }) });
const DB = { prepare: sql => { const o = st(sql, []); o.bind = (...b) => st(sql, b); return o; } };
const KV = new Map(); const kv = { get: async k => KV.get(k) ?? null, put: async (k, v) => { KV.set(k, v); }, delete: async k => KV.delete(k) };
let EV = [], ETQ = [];
globalThis.fetch = async (u, o = {}) => { const R = (s, j) => ({ ok: s < 300, status: s, json: async () => j, text: async () => JSON.stringify(j) }); u = String(u);
  if (/\/dataset/.test(u)) return R(200, { data: [{ id: '999111' }] }); if (/\/events/.test(u)) { EV.push(JSON.parse(o.body).data[0]); return R(200, { events_received: 1 }); } if (/vincular_etiquetas/.test(u)) { ETQ.push(JSON.parse(o.body).labels_to_add[0]); return R(200, { ok: true }); } return R(200, {}); };
const env = { META_CAPI_TOKEN: 't', DB, dinseguro_zap: kv, KV: kv, ZAP: kv, ZR_API_KEY: 'k', B836: '0', B1046: '0' };   // B836 (o Lead junto da Compra) tem teste próprio (teste_b836); aqui vale o envio de cada evento sozinho · B1046 (a Compra da simulação de R$ 10 mil ou mais) também tem teste próprio (teste_b1046)
const P = { fone: FONE, marg: 600, banco: 'C6', tabela: 'DWeb-ML', lib: '30.000,00', libReal: '30.000,00', prazo: 108, esp: 41 };
const ultimo = () => EV[EV.length - 1] || {};
let r = await W.capiNovo(env, P, 'simulação'); T('simulação → Lead sem valor', /ok/.test(r) && ultimo().event_name === 'LeadSubmitted' && !ultimo().custom_data, { r, e: ultimo() });
r = await W.capiNovo(env, P, 'aceite'); T('aceite → Compra de R$ 1 (etapa aceite)', /ok/.test(r) && ultimo().event_name === 'Purchase' && ultimo().custom_data.value === 1 && ultimo().custom_data.content_name === 'aceite', { r, e: ultimo() });
r = await W.capiEtapa(env, P, 'assinatura'); T('assinatura → Compra de 25% da comissão (4% de 30 mil = 1.200 → 300)', /ok/.test(r) && ultimo().event_name === 'Purchase' && ultimo().custom_data.value === 300 && ultimo().custom_data.content_name === 'assinatura', { r, e: ultimo() });
r = await W.capiEtapa(env, P, 'pago'); T('pago → Compra do resto (900)', /ok/.test(r) && ultimo().custom_data.value === 900 && ultimo().custom_data.content_name === 'pago', { r, e: ultimo() });
const n0 = EV.length; r = await W.capiEtapa(env, P, 'pago'); T('pago de novo → não manda 2 vezes', EV.length === n0, r);
T('etiquetas Meta Lead, Compra, Assinatura e Pago', ETQ.length === 4 && new Set(ETQ).size === 4, ETQ);
// clique antigo: assinatura leva tudo, pago não manda nada
KVD.clear(); KV.clear(); EV = []; anuncioT = Date.now() - 5.5 * DIA; const P2 = Object.assign({}, P, { fone: '5511999990002' });
r = await W.capiEtapa(env, P2, 'assinatura'); T('clique com 5 dias → assinatura continua 25% (300)', ultimo().custom_data && ultimo().custom_data.value === 300, { r, e: ultimo() });
r = await W.capiEtapa(env, P2, 'pago'); T('… e o pago manda o resto (900)', ultimo().custom_data && ultimo().custom_data.value === 900 && EV.length === 2, r);
// sem assinatura registrada: pago manda a comissão inteira
KVD.clear(); KV.clear(); EV = []; anuncioT = Date.now() - DIA; const P3 = Object.assign({}, P, { fone: '5511999990003' });
r = await W.capiEtapa(env, P3, 'pago'); T('pago sem assinatura → comissão inteira', ultimo().custom_data && ultimo().custom_data.value === 1200, { r, e: ultimo() });
// filtros
T('sem margem → nada', /sem margem/.test(await W.capiEtapa(env, Object.assign({}, P, { marg: 0 }), 'assinatura')));
T('aumento/refin/port → nada', /não é empréstimo novo/.test(await W.capiEtapa(env, Object.assign({}, P, { tabela: 'REFIN C6' }), 'assinatura')));
T('banco sem tabela de comissão → nada', /sem comissão/.test(await W.capiEtapa(env, Object.assign({}, P, { banco: 'BMG', fone: '5511999990004' }), 'assinatura')));
T('nome do banco com acento/"Banco" (Banco Presença) → acha a chave', /sem comissão/.test(await W.capiEtapa(env, Object.assign({}, P, { banco: 'Banco Presença', fone: '5511999990005' }), 'assinatura')) === true);
anuncioT = Date.now() - 8 * DIA; EV = []; r = await W.capiEtapa(env, Object.assign({}, P, { fone: '5511999990006' }), 'assinatura'); T('clique com mais de 7 dias → não manda', EV.length === 0 && /7 dias/.test(r), r);
T('META_ETAPAS = 0 desliga', (await W.capiEtapa(Object.assign({}, env, { META_ETAPAS: '0' }), P, 'pago')) === 'desligado');
console.log('B634:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
