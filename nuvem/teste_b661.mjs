// Teste SEM ENVIO da B661 (Não Me Perturbe fora do perfil: texto padrão + PDF do passo a passo + etiqueta + fechar). uso: node --no-warnings nuvem/teste_b661.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2NpCliente, zrDoc661, NP_PDF, F2_TNP };\n';
fs.writeFileSync('/tmp/worker_b661_teste.mjs', src); const W = await import('/tmp/worker_b661_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 600)); } };
function mk(envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');
  const DB = { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } }, async run() { let c = 0; try { c = db.prepare(sql).run(...a).changes; } catch (e) {} return { success: true, meta: { changes: c } }; } }; return q; }, async batch(l) { return Promise.all(l.map(x => x.run())); }, async exec() {} };
  const KVm = new Map(); const KV = { async get(k, t) { const v = KVm.get(k); return v == null ? null : (t === 'json' ? JSON.parse(v) : v); }, async put(k, v) { KVm.set(k, String(v)); }, async delete(k) { KVm.delete(k); }, async list() { return { keys: [] }; } };
  const env = Object.assign({ ZR_API_KEY: 'k', DB, KV }, envX || {});
  const ops = []; globalThis.fetch = async (url, o) => { let b = {}; try { b = JSON.parse((o && o.body) || '{}'); } catch (e) {} ops.push({ u: String(url), m: (o && o.method) || 'GET', b }); return new Response('{}', { status: 200 }); };
  return { env, ops }; }
const P = () => ({ sid: 'sid1', fEnvio: '5511900000001', fone: '5511900000001', nm: 'Fulano', esp: '32', idade: 50, cliT: Date.now(), banco: 'C6', proposta: '980000001', teste: 1 });
{ const X = mk(); const r = await W.f2NpCliente(X.env, P(), false);
  const iT = X.ops.findIndex(o => o.m === 'POST' && JSON.stringify(o.b).includes('Não Me Perturbe') && JSON.stringify(o.b).includes('naomeperturbe.com.br'));
  const iD = X.ops.findIndex(o => o.b && o.b.type === 'document');
  T('B661 avisou (devolve true)', r === true, r);
  T('B661 manda o texto padrão', iT >= 0, X.ops.map(o => o.u + ' ' + JSON.stringify(o.b).slice(0, 80)));
  T('B661 manda o PDF como documento, DEPOIS do texto', iD > iT && X.ops[iD].b.url === W.NP_PDF && /Passo a passo - Não Me Perturbe\.pdf/.test(X.ops[iD].b.filename), X.ops[iD]);
  T('B661 PDF é o do repositório (jsdelivr, commit fixo)', /cdn\.jsdelivr\.net\/gh\/atendimentodinseguro-pixel\/dinseguro-robo@[0-9a-f]{7}\/midia\/passo-a-passo-nao-me-perturbe\.pdf$/.test(W.NP_PDF));
  T('B661 põe a etiqueta Não Me Pertube', X.ops.some(o => /vincular_etiquetas/.test(o.u) && JSON.stringify(o.b).includes('6b10dff761c9a631fae61b82')), X.ops.map(o => o.u)); }
{ const X = mk({ F2_NPPDF: '0' }); const r = await W.f2NpCliente(X.env, P(), false);
  T('B661 F2_NPPDF = 0 → sem PDF (como antes)', r === true && !X.ops.some(o => o.b && o.b.type === 'document'), X.ops.map(o => o.b && o.b.type)); }
{ const X = mk({ F2_NPCLI: '0' }); const r = await W.f2NpCliente(X.env, P(), false); T('B661 F2_NPCLI = 0 → não manda nada', r === false && X.ops.length === 0, X.ops); }
T('B661 texto padrão sem oferta de ligação nem "a gente faz junto"', !/lig(o|ação|ar)|faz(emos)? junto/i.test(W.F2_TNP('Fulano')), W.F2_TNP('Fulano'));
console.log(`RESULTADO: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
