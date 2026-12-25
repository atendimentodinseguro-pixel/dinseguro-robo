// Teste SEM ENVIO da B923 (dados inventados). uso: node --no-warnings nuvem/teste_b923.mjs (W8SRC = outra cópia)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const tmp = '/tmp/worker_b923_' + process.pid + '.mjs'; fs.writeFileSync(tmp, fs.readFileSync(SRC, 'utf8').replace('export default {', 'const W923 = {') + '\nexport { aumTrata, aumDb, desac829, b829Fp, MARCA };\n'); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i || '').slice(0, 500)); } };
const FONE = '5511900009230', CONV = 'a'.repeat(24), ag = Date.now();
const iso = min => new Date(ag - min * 60000).toISOString(); const msg = (autor, t, min) => ({ autor, createdAt: iso(min), mensagem: t, message: t, content: t, tipo: 'text' });
async function roda(msgs, { env = {}, http = 200, tx = 'Sim' } = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h))');
  const kv = new Map(), envios = []; const e = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', SEGREDO_URL: 's', AG_URL: '', KV: { async get(k) { return kv.get(k) ?? null; }, async put(k, v) { kv.set(k, String(v)); }, async delete(k) { kv.delete(k); }, async list() { return { keys: [] }; } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } } }, env);
  globalThis.fetch = async (u, i) => { u = String(u); const J = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/\/api\/v2\/conversations\/a+\/messages/.test(u)) return J({ messages: msgs }, http); if (/\/api\/whatsapp\/message\//.test(u)) { envios.push(String(JSON.parse(i.body).message || '')); return J({}); } return J({}); };
  await W.aumDb(e); const A = { fone: FONE, fEnvio: FONE, sid: 'dep-teste', conv: CONV, cpf: '11122233344', banco: 'QUALIBANK', nm: 'Fulano', origem: 'bonus1', st: 'oferta', tNos: ag - 25 * 60000, tMod: ag, libOf: '2.000,00', parcOf: '50,00' };
  db.prepare('INSERT INTO aum (fone, st, t, v) VALUES (?,?,?,?)').run(FONE, 'oferta', 0, JSON.stringify(A));
  let r; try { r = await W.aumTrata(e, FONE, tx, { sid: 'dep-teste', conv: CONV, fEnvio: FONE }); } catch (x) { r = 'erro ' + x.message; }
  return { r, prep: envios.some(t => /preparando/.test(t)), st: JSON.parse(db.prepare('SELECT v FROM aum').get().v).st, log: String(kv.get('log:f2') || '') }; }
const OF = msg('atendente', '🎁 E tem um bônus pra você. Responde SIM' + W.MARCA, 25), TROCA = msg('atendente', 'Deu certo a troca do Banco X. Posso preparar? É só responder SIM', 2), CLI = msg('usuario', 'Sim', 0);
let m = await roda([OF, TROCA, msg('comentario', 'nota', 1), CLI]); T('SIM à troca do agente não digita o aumento', !m.prep && m.st === 'oferta' && m.r === true && /B923/.test(m.log), m);
m = await roda([CLI, TROCA, OF]); T('ordem das mensagens não importa', !m.prep, m);
m = await roda([OF, TROCA, CLI], { env: { B923: '0' } }); T('B923=0: como antes (reproduz o defeito)', m.prep, m);
m = await roda([OF, CLI]); T('SIM direto à oferta digita', m.prep, m);
m = await roda([OF, msg('atendente', 'A parcela do bônus é 108x. Quer garantir? Responde SIM', 2), CLI]); T('agente falando do bônus: SIM vale', m.prep, m);
m = await roda([msg('atendente', 'Posso consultar?', 60), OF, CLI]); T('mensagem do agente ANTES da oferta não atrapalha', m.prep, m);
m = await roda([OF, TROCA, CLI], { http: 500 }); T('leitura falhou: como antes', m.prep, m);
const f = (t, e = {}) => W.desac829(W.b829Fp(e, t, 0), 0);
const C = 'A parcela do seu contrato já ocupa quase todo o limite. Por isso o empréstimo novo não vai sair: pode desconsiderar aquele link. O caminho agora é a troca. Posso consultar?';
T('correção de margem + retomada não acusa', f(C) === null, f(C)); T('B923=0 acusa', !!f(C, { B923: '0' }));
T('desconsiderar sem motivo acusa', !!f('Pode desconsiderar aquele link. Posso ajudar em algo mais?')); T('sem retomada acusa', !!f('Não vai sair, pode desconsiderar aquele link.'));
T('outra fala grave na mesma mensagem continua acusando', !!f(C + ' Se quiser bloquear, pode bloquear.'));
console.log('teste_b923: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
