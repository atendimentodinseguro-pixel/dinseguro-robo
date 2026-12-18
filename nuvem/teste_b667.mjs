// Teste B667 PADRONIZA: etiqueta pelo card e cadastro do contato. uso: node --no-warnings nuvem/teste_b665.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { padVarre };\n';
fs.writeFileSync('/tmp/worker_b667_teste.mjs', src); const W = await import('/tmp/worker_b667_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const RealDate = Date; let agora = new RealDate('2026-12-18T12:00:00-03:00').getTime(); globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); db.exec('CREATE TABLE ag (fone TEXT PRIMARY KEY, conv TEXT, t INTEGER, visto INTEGER)'); db.exec('CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, v TEXT, t INTEGER)');
const env = { ZR_API_KEY: 'k', NC_TOKEN: 'n', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: {} }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } }, KV: { async get() { return null; }, async put() {}, async delete() {} } };
let CONV = {}, chamadas = [], CT = { _id: 'c'.repeat(24), name: 'Joao', additionalFields: [] };
globalThis.fetch = async (u, o) => { u = String(u); const m = (o && o.method) || 'GET'; const b = (o && o.body) ? String(o.body) : ''; chamadas.push(m + ' ' + u.replace(/^https?:\/\/[^/]+/, '') + ' ' + b.slice(0, 200));
  if (/conversations\/chatId\//.test(u)) return new Response(JSON.stringify({ conversation: CONV }), { status: 200 });
  if (/\/v2\/contacts\/c{24}/.test(u) && m === 'GET') return new Response(JSON.stringify({ contact: CT }), { status: 200 });
  if (/\/v2\/contacts\/c{24}/.test(u)) { try { const j = JSON.parse(b); if (j.name) CT.name = j.name; if (j.additionalFields) CT.additionalFields = j.additionalFields; } catch (e) {} return new Response(JSON.stringify({ contact: CT }), { status: 200 }); }
  if (/customers\?phone=/.test(u)) return new Response(JSON.stringify({ data: [{ cpf: '52998224725' }] }), { status: 200 });
  if (/\/proposals\?search=/.test(u)) return new Response(JSON.stringify({ data: [{ customer: { name: 'JOAO ANTONIO DAMASCENO VALE', cpf: '52998224725', birth_date: '1959-05-10' }, benefit: { registration_number: '1234567890', benefit_dispatch_date: '2014-03-02' } }] }), { status: 200 });
  return new Response('{"ok":true}', { status: 200 }); };
const F = '5584987161616'; db.prepare('INSERT INTO ag (fone, conv, t, visto) VALUES (?,?,?,?)').run(F, 'a'.repeat(24), agora - 10 * 60000, 0);
CONV = { _id: 'a'.repeat(24), stageId: '6b0b477be2fe0358135f1ea4', labels: [], contato: CT, departamento_responsavel_atendimento: 'aba62f5d-8fea-44f5-830a-131a49665d5b' };
await W.padVarre(env); const et = chamadas.filter(x => /vincular_etiquetas/.test(x)); T('card Link enviado sem etiqueta → 01 A', et.length === 1 && /6a43c01103ff79b4de767ef9/.test(et[0]), chamadas);
T('cadastro: nome completo no contato', /Joao Antonio Damasceno Vale/.test(CT.name), CT);
T('cadastro: CPF gravado nos campos', JSON.stringify(CT.additionalFields).includes('52998224725'), CT.additionalFields);
chamadas = []; agora += 2 * 60000; await W.padVarre(env); T('2 min depois → não roda de novo', !chamadas.some(x => /vincular_etiquetas/.test(x)), chamadas);
chamadas = []; agora += 40 * 60000; CONV.labels = ['6a43c01103ff79b4de767ef9']; await W.padVarre(env); T('com 01 A → não mexe', !chamadas.some(x => /vincular_etiquetas/.test(x)), chamadas);
chamadas = []; agora += 40 * 60000; CONV.stageId = '6b0b477be2fe0358135f1ea5'; CONV.labels = ['6a43c01103ff79b4de767ef9']; await W.padVarre(env); const e2 = chamadas.filter(x => /vincular_etiquetas/.test(x)); T('card Assinou com 01 A → 01 D e tira 01 A', e2.length === 1 && /6b08ec6a6cadf2616f61e8eb/.test(e2[0]) && /labels_to_remove":\["6a43c01103ff79b4de767ef9/.test(e2[0]), e2);
chamadas = []; agora += 40 * 60000; env.PAD = '0'; CONV.labels = []; CONV.stageId = '6b0b477be2fe0358135f1ea4'; await W.padVarre(env); T('PAD=0', !chamadas.length, chamadas); delete env.PAD;
console.log('B667:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
