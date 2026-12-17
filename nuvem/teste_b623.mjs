// Teste SEM ENVIO do B623 (dados falsos). uso: node --no-warnings nuvem/teste_b623.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { WORKER8, fcReConfere, zrMarca };\n';
fs.writeFileSync('/tmp/worker_b623_teste.mjs', src); const W = await import('/tmp/worker_b623_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 500)); } };
const ag = Date.now(), fo = '5511900000077', cv = '0123456789abcdef01234567';
const M = (autor, mensagem, min) => ({ autor, mensagem: { type: 'text', mensagem }, createdAt: new Date(ag - min * 60000).toISOString() });
function mundo(msgs, envx) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (t INTEGER, cat TEXT, linha TEXT)');
  const env = Object.assign({ ZR_API_KEY: 'x', KV: { m: new Map(), async get(k) { return this.m.get(k) ?? null; }, async put(k, v) { this.m.set(k, v); }, async delete(k) { this.m.delete(k); } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envx || {});
  globalThis.fetch = async u => new Response(/\/messages/.test(String(u)) ? JSON.stringify({ messages: msgs }) : '{}', { status: 200, headers: { 'content-type': 'application/json' } });
  const logs = () => db.prepare('SELECT linha FROM falhas').all().map(x => x.linha).join(' | ') + [...env.KV.m.values()].join(' ') + db.prepare("SELECT v FROM kv WHERE k LIKE 'log:%'").all().map(x => x.v).join(' ');
  return { env, db, logs }; }
const CPF = M('usuario', '00000000191', 3.1), FLUXO = [M('bot', '📄 Por favor, entre no aplicativo Meu INSS e tire seu extrato de empréstimo agora.', 2.5), M('bot', 'Escolha uma opção válida!', 2)];
/* nova consulta (fcre_): evento sem CPF válido de propósito não importa — só vale se a conferência deixou passar */
async function re(msgs, envx) { const w = mundo(msgs, envx); w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('fcre_' + fo, JSON.stringify({ t: ag - 3 * 60000, n: 1, ev: { type: 'x', chatId: fo, conversationId: cv, sessionId: 's' } }), ag + 3600000); const n = await W.fcReConfere(w.env); return { n, barrou: /alguém já respondeu/.test(w.logs()) }; }
async function prom(msgs, envx) { const w = mundo(msgs, envx); w.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('fcre_p' + fo, JSON.stringify({ t: ag - 9 * 60000, conv: cv, nome: 'Teste' }), ag + 3600000); await W.fcReConfere(w.env); return /PROMESSA DO VALOR/.test(w.logs()); }
let r = await re([CPF, ...FLUXO]); T('C1 só o fluxo do bot falou → consulta de novo', r.n === 1 && !r.barrou, r);
r = await re([CPF, M('bot', W.zrMarca('Fiz a simulação: R$ 1.000,00'), 1)]); T('C2 a nuvem respondeu (com marca) → não consulta de novo', r.n === 0 && r.barrou, r);
r = await re([CPF, M('bot', W.zrMarca('Assine aqui: https://exemplo.invalid/a1'), 1)]); T('C3 mensagem da nuvem terminada em link → conta como resposta', r.barrou, r);
r = await re([CPF, ...FLUXO, M('atendente', 'Oi, aqui é da Dinseguro, seu valor é…', 1)]); T('C4 atendente/agente respondeu → não consulta de novo', r.barrou, r);
r = await re([CPF, M('bot', W.zrMarca('Recebi! Já estou vendo quanto o seu benefício libera.'), 2.8), ...FLUXO]); T('C5 só "estou vendo" + fluxo do bot → consulta de novo', r.n === 1 && !r.barrou, r);
r = await re([CPF, ...FLUXO], { FLUXO_BOT: '0' }); T('C6 FLUXO_BOT = 0 volta ao de antes', r.barrou, r);
const F9 = [M('bot', W.zrMarca('Recebi! Em instantes te mando o valor certinho.'), 8.9), M('bot', 'Escolha uma opção válida!', 5)];
T('P1 promessa + só o fluxo do bot → chama o agente', await prom(F9));
T('P2 promessa + simulação da nuvem → não chama', !(await prom([...F9, M('bot', W.zrMarca('Fiz a simulação: R$ 1.000,00'), 3)])));
T('P3 FLUXO_BOT = 0 → não chama (como antes)', !(await prom(F9, { FLUXO_BOT: '0' })));
console.log('teste_b623: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
