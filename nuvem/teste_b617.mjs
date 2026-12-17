// Teste SEM ENVIO do B617 (FullConsig sem resposta na última nova consulta → ficha do Multicorban; sem ficha → agente). uso: node --no-warnings nuvem/teste_b617.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
let src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f1Roda };\n';
src = src.replace('async function mcFicha(env, cpf, modo, diag) {', 'async function mcFicha(env, cpf, modo, diag) { globalThis.__mcN = (globalThis.__mcN || 0) + 1; if (globalThis.__MC !== undefined) return globalThis.__MC; ');
src = src.replace(/async function fcFicha\(cpf, post\) \{/, 'async function fcFicha(cpf, post) { if (globalThis.__FC !== undefined) return globalThis.__FC; ');
fs.writeFileSync('/tmp/worker_b617_teste.mjs', src); const W = await import('/tmp/worker_b617_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const CPF = '00000000191';
const R = { 'Nome Completo': 'TESTE DA SILVA', 'Número Benefício': '1234567890', 'Descrição da Espécie': '41 - APOSENTADORIA POR IDADE', 'Margem disponível': 'R$ 300,00', 'Idade': '70' };
async function cena(fcRe, mc, envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
  const env = Object.assign({ MC_LOGIN: 'x', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  globalThis.fetch = async () => new Response('{}', { status: 200 }); globalThis.__FC = null; globalThis.__MC = mc; globalThis.__mcN = 0;
  const Ls = []; const x = { cpf: CPF, fone: '5531900000001', fEnvio: '5531900000001', sid: 's', conv: '', nome: 'Teste', fonte: 'informado', fcRe, ag: Date.now(), E: {}, L: async s => { Ls.push(String(s)); } };
  try { await W.f1Roda(env, x); } catch (e) { Ls.push('EXC ' + e.message); } return { x, Ls, mcN: globalThis.__mcN }; }
{ const r = await cena(3, R); T('3ª nova consulta falhou → ficha do Multicorban', r.mcN === 1 && !r.x.fcFalhou && r.Ls.some(s => /ficha do Multicorban/.test(s)), r); }
{ const r = await cena(1, R); T('1ª nova consulta → ainda não chama o Multicorban', r.mcN === 0 && r.x.fcFalhou === 1, r); }
{ const r = await cena(3, null); T('Multicorban sem ficha → segue marcado para o agente', r.mcN === 1 && r.x.fcFalhou === 1 && r.Ls.some(s => /→ agente/.test(s)), r); }
{ const r = await cena(3, R, { B617: '0' }); T('B617=0 desliga', r.mcN === 0 && r.x.fcFalhou === 1, r); }
{ const r = await cena(3, R, { MC_FICHA: '0' }); T('MC_FICHA=0 respeitado', r.mcN === 0, r); }
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
T('ordem(): sem ficha → f2Chama (agente), não a fila do Chrome', /B617 = 0 volta ao de antes/.test(s) && /SEM passar pelo Chrome \(B617\)/.test(s));
console.log('B617:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
