// Teste B669 radar do desbloqueio: etiqueta 01 R depois de 12 h na fase e retirada quando sai da fase. uso: node --no-warnings nuvem/teste_b669.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { radVarre, RAD_DIAS };\n';
fs.writeFileSync('/tmp/worker_b669_teste.mjs', src); const W = await import('/tmp/worker_b669_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const RealDate = Date; let agora = new RealDate('2026-12-18T08:30:00-03:00').getTime(); globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');
const env = { ZR_API_KEY: 'k', NC_TOKEN: 'n', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: {} }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } }, KV: { async get() { return null; }, async put() {}, async delete() {} } };
let ch = []; globalThis.fetch = async (u, o) => { u = String(u); const b = (o && o.body) ? String(o.body) : ''; ch.push(u.replace(/^https?:\/\/[^/]+/, '') + ' ' + b.slice(0, 160)); if (/\/proposals\/123/.test(u)) return new Response(JSON.stringify({ data: { stage: 'in_progress', customer: { phones: [{ area_code: '11', number: '988887777' }] }, bank_reference: { proposal_number: '125000001' } } }), { status: 200 }); return new Response('{"ok":true,"success":true}', { status: 200 }); };
const put = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k,v,exp) VALUES (?,?,?)').run(k, v, agora + 30 * 864e5);
put('evo_123', 'desbloqueio|' + (agora - 2 * 3600000));
await W.radVarre(env); T('2 h na fase → sem etiqueta', !ch.some(x => /vincular_etiquetas/.test(x)), ch);
agora += 11 * 3600000; ch = []; await W.radVarre(env); const e1 = ch.filter(x => /vincular_etiquetas/.test(x)); T('13 h na fase → etiqueta 01 R', e1.length === 1 && /6b258f3c86ecb9dca7de46a6/.test(e1[0]) && /5511988887777/.test(e1[0]), ch);
agora += 20 * 60000; ch = []; await W.radVarre(env); T('não repete a etiqueta', !ch.some(x => /vincular_etiquetas/.test(x)), ch);
db.prepare("DELETE FROM kv WHERE k='evo_123'").run(); put('evo_123', 'averbado|' + agora); agora += 20 * 60000; ch = []; await W.radVarre(env); const e2 = ch.filter(x => /vincular_etiquetas/.test(x)); T('saiu da fase → etiqueta retirada', e2.length === 1 && /labels_to_remove":\["6b258f3c86ecb9dca7de46a6/.test(e2[0]), ch);
T('RAD_DIAS padrão 10', W.RAD_DIAS({}) === 10);
console.log('B669:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
