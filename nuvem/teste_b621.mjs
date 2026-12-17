// Teste SEM ENVIO do B621 (eventos de Lead/Compra do anúncio para a Meta + anúncio no contato). uso: node --no-warnings nuvem/teste_b621.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { capiEnvia, capiAnuncio };\n';
fs.writeFileSync('/tmp/worker_b621_teste.mjs', src); const W = await import('/tmp/worker_b621_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
const F = '5515990000001', SID6 = '73955cbc-353c-4b8a-85dd-c5b3c6972751';
function mk(envX, anun, fone) { const FF = fone || F; const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE anuncio (fone TEXT PRIMARY KEY, t INTEGER, v TEXT)');
  if (anun) db.prepare('INSERT INTO anuncio VALUES (?,?,?)').run(FF, anun.t || Date.now(), JSON.stringify(Object.assign({ sid: SID6, ctwa_clid: 'CLIQUE_TESTE', source_id: '120000000000000001' }, anun.v || {})));
  const env = Object.assign({ META_CAPI_TOKEN: 'tk', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const sent = []; globalThis.fetch = async (url, o) => { const u = String(url); if (/graph\.facebook\.com/.test(u)) { sent.push({ u, b: JSON.parse(o.body) }); return new Response(JSON.stringify({ events_received: 1 }), { status: 200 }); } return new Response('{}', { status: 200 }); };
  return { env, sent }; }
{ const { env, sent } = mk({}, {}); const r = await W.capiEnvia(env, F, 'lead', 2500); const e = sent[0] && sent[0].b.data[0];
  T('lead enviado', r === 'ok' && sent.length === 1, r); T('nome LeadSubmitted', e && e.event_name === 'LeadSubmitted', e); T('business_messaging + whatsapp', e && e.action_source === 'business_messaging' && e.messaging_channel === 'whatsapp'); T('WABA do número 6 + clique', e && e.user_data.whatsapp_business_account_id === '990407517225974' && e.user_data.ctwa_clid === 'CLIQUE_TESTE', e); T('valor em BRL', e && e.custom_data.currency === 'BRL' && e.custom_data.value === 2500); T('vai ao conjunto certo', /\/1905596463904334\/events\?/.test(sent[0].u));
  const r2 = await W.capiEnvia(env, F, 'lead', 2500); T('lead 2ª vez não repete', r2 === 'já enviado' && sent.length === 1, r2);
  const r3 = await W.capiEnvia(env, F, 'compra', 2500); T('compra é outro evento (Purchase)', r3 === 'ok' && sent[1].b.data[0].event_name === 'Purchase'); }
{ const { env, sent } = mk({}, null); T('sem anúncio não manda', (await W.capiEnvia(env, F, 'lead', 2500)) === 'não veio de anúncio' && !sent.length); }
{ const { env, sent } = mk({}, {}); T('abaixo de 100 não manda', /abaixo/.test(await W.capiEnvia(env, F, 'lead', 99)) && !sent.length); }
{ const { env, sent } = mk({}, { t: Date.now() - 8 * 864e5 }); T('clique com mais de 7 dias não manda', /7 dias/.test(await W.capiEnvia(env, F, 'lead', 500)) && !sent.length); }
{ const { env, sent } = mk({ META_CAPI: '0' }, {}); T('META_CAPI=0 desliga', (await W.capiEnvia(env, F, 'lead', 500)) === '' && !sent.length); }
{ const { env, sent } = mk({ META_CAPI_TOKEN: '' }, {}); T('sem token não manda', (await W.capiEnvia(env, F, 'lead', 500)) === '' && !sent.length); }
{ const { env, sent } = mk({}, { v: { sid: 'outro' } }); T('número desconhecido sem WABA não manda', (await W.capiEnvia(env, F, 'lead', 500)) === 'sem WABA do número' && !sent.length); }
{ const { env } = mk({}, {}, '5515990000009'); globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'x' } }), { status: 400 }); const r = await W.capiEnvia(env, '5515990000009', 'lead', 500); globalThis.fetch = async () => new Response(JSON.stringify({ events_received: 1 }), { status: 200 }); const r2 = await W.capiEnvia(env, '5515990000009', 'lead', 500); T('erro da Meta libera nova tentativa', r === 'erro 400' && r2 === 'ok', [r, r2]); }
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
T('ganchos: lead na simulação, compra no aceite e no refin, anúncio no contato', /B621 Lead \*\//.test(s) && /B621 Compra \*\//.test(s) && /B621 Compra \(refin\)/.test(s) && /B621: o ID do anúncio vai para o contato/.test(s));
console.log('B621:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
