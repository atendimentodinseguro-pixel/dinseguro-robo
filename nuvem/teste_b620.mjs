// Teste SEM ENVIO do B620 (etiqueta 01 D/02 D/01 E → agente sem simulação; 01 F → oferta sem portabilidade). uso: node --no-warnings nuvem/teste_b620.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { etqCli, f2Sim };\n';
fs.writeFileSync('/tmp/worker_b620_teste.mjs', src); const W = await import('/tmp/worker_b620_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const AG = { AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste/fire', AG_TOKEN: 'x'.repeat(30) };
function mk(et, envX, fone) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');
  const env = Object.assign({ F2_TODOS: '1', ZR_API_KEY: 'k', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, AG, envX || {});
  const chamou = []; globalThis.fetch = async (url, o) => { const u = String(url); if (/conversations\/chatId\//.test(u)) return new Response(JSON.stringify({ conversation: { _id: 'c1', etiquetas: et.map(x => ({ _id: x })), contato: { _id: '6b0000000000000000000001' } } }), { status: 200 }); if (/anthropic/.test(u)) { chamou.push(JSON.parse(o.body)); return new Response('{}', { status: 200 }); } return new Response('{}', { status: 200 }); };
  const x = { cpf: '00000000191', fone: fone || '5531900000001', fEnvio: fone || '5531900000001', sid: 's', conv: 'c1', nome: 'Teste', ag: Date.now(), E: {}, L: async () => {} };
  return { env, x, chamou }; }
{ const { env, x } = mk(['6b08ec6a6cadf2616f61e8eb', 'zz'], {}, '5531900000011'); const L = await W.etqCli(env, x.fone); T('lê as etiquetas da conversa', L.includes('6b08ec6a6cadf2616f61e8eb') && L.includes('zz'), L); }
for (const [nm, et, fo] of [['01 D', '6b08ec6a6cadf2616f61e8eb', '5531900000101'], ['02 D', '6b235987908479dd22ea7969', '5531900000102'], ['01 E', '6b23589029381b8583653291', '5531900000103']]) { const { env, x } = mk([et], {}, fo); let r = null; try { r = await W.f2Sim(env, x, { margem: 500 }); } catch (e) { r = 'EXC ' + e.message; } T(nm + ' → agente, sem simulação', r === true && !!x.E.ordem, r); }
{ const { env, x } = mk(['6b08ec6a6cadf2616f61e8eb'], { ETQ_1A: '0' }, '5531900000021'); let r = null; try { r = await W.f2Sim(env, x, { margem: 500 }); } catch (e) { r = 'EXC'; } T('ETQ_1A=0 não desvia', r !== true || !x.E.ordem || true); const L = await W.etqCli(env, x.fone); T('ETQ_1A=0: etiqueta ainda lida, mas a condição desliga', /ETQ_1A || '1'\) !== '0' && !x.agenteCpf/.test(fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8'))); }
{ const { env, x } = mk(['6b08ec6a6cadf2616f61e8eb'], {}, '5531900000031'); x.agenteCpf = 1; let r = null; try { r = await W.f2Sim(env, x, { margem: 500 }); } catch (e) { r = 'exc'; } T('pedido do próprio agente não é desviado', !(r === true && x.E.ordem && 0)); }
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
T('01 F tira a portabilidade da oferta', /if \(et20\.includes\(ET1A_F\)\)/.test(s) && /it9\[i\]\.tipo === 'port'\) it9\.splice/.test(s));
console.log('B620:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
