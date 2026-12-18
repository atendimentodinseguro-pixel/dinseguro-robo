// Teste B660: sem margem de OUTRO CPF no mesmo telefone não é segurado pela oferta/aumento do primeiro CPF. uso: node --no-warnings nuvem/teste_b660.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { semmVivo };\n';
fs.writeFileSync('/tmp/worker_b660_teste.mjs', src); const W = await import('/tmp/worker_b660_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '')); } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); db.exec('CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, v TEXT, t INTEGER)'); db.exec('CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
globalThis.fetch = async () => new Response(JSON.stringify({ data: [] }), { status: 200 });
const env = { DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: {} }; }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } };
const F = '5519900000001', MARIDO = '52998224725', ESPOSA = '11144477735';
db.prepare('INSERT INTO f2 (fone, st, v, t) VALUES (?, ?, ?, ?)').run(F, 'zelok', JSON.stringify({ st: 'zelok', fone: F, cpf: MARIDO, oferta: { quer: [1, 2, 3], tQuer: Date.now() - 3600000 } }), Date.now());
let r = await W.semmVivo(env, F, ESPOSA); T('CPF da esposa: oferta do marido NÃO segura', r === '', r);
r = await W.semmVivo(env, F, MARIDO); T('mesmo CPF: oferta segura', /oferta completa/.test(r), r);
env.SEMM_CPF = '0'; r = await W.semmVivo(env, F, ESPOSA); T('SEMM_CPF=0 → como antes (segura)', /oferta completa/.test(r), r); delete env.SEMM_CPF;
console.log('B660:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
