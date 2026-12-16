// Teste SEM ENVIO do B595: troca recusada por LIMITE DE REQUISIÇÕES que a FILA 2 ainda vai tentar → não põe o 'aumento depois' nem chama o agente; na 8ª vez (ou PORT_RL_AVISO = 0) segue como antes. uso: node --no-warnings nuvem/teste_b595.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
let src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { portUmFila };\n';
src = src.replace('async function portJobs(', "async function portJobs(D, L) { const j = L[0]; j.estado = 'erro'; j.erro = 'nenhum banco deu oferta'; j.recusas = [{ banco: 'FACTA', motivo: globalThis.MOTIVO9 }]; await D.jobPoe(j); if (D.semOfertaDepois) await D.semOfertaDepois(j); return 1; }\nasync function portJobsVelho(");
fs.writeFileSync('/tmp/worker_b595_teste.mjs', src); const W = await import('/tmp/worker_b595_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
function mundo(env0, rl, motivo) { globalThis.MOTIVO9 = motivo; const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT); CREATE TABLE log (t INTEGER, cat TEXT, linha TEXT)');
  const env = Object.assign({ NC_TOKEN: 'x', PORT_SEMOF_AG: '0', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, env0);
  globalThis.fetch = async () => new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, 0)').run('portjob:00000000191', JSON.stringify(Object.assign({ cpf: '00000000191', estado: 'extrato', t0: Date.now(), fone: '5511900000077' }, rl ? { rl } : {})));
  return { env, db }; }
const roda = async (env0, rl, motivo) => { const w = mundo(env0, rl, motivo); try { await W.portUmFila(w.env, '00000000191'); } catch (e) {} return w.db.prepare("SELECT k FROM kv WHERE k LIKE 'aumdep:%'").all().length; };
T('K01 limite de requisições e a fila ainda vai tentar → sem aumento depois', (await roda({}, 0, 'Limite de requisições em janela curta atingido.')) === 0);
T('K02 8ª tentativa (última) → aumento depois como antes', (await roda({}, 8, 'Limite de requisições em janela curta atingido.')) === 1);
T('K03 recusa normal (sem oferta) → aumento depois como antes', (await roda({}, 0, 'sem margem para a troca')) === 1);
T('K04 PORT_RL_AVISO = 0 → volta ao jeito antigo', (await roda({ PORT_RL_AVISO: '0' }, 0, 'Limite de requisições')) === 1);
T('K05 PORT_RL = 0 → volta ao jeito antigo', (await roda({ PORT_RL: '0' }, 0, 'Limite de requisições')) === 1);
console.log('teste_b595: ' + ok + ' certos · ' + er + ' errados');
