// Teste SEM ENVIO da B1436 (engenheiro 31/12, falhas 6482, 6495 e 6500): a flash que não entra no Multicorban diz em que passo parou. Mundo do teste_b897.
// uso: node --no-warnings nuvem/teste_b1436.mjs   (W8SRC=arquivo para testar outra cópia do worker). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2FlashNuvem, mcFicha };\n';
const tmp = os.tmpdir() + '/worker_b1436_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
function mundo(resp, extra) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE IF NOT EXISTS falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  const kv = new Map([['mc_tk', 'tok-inventado'], ['mc_ck', 'cookie-inventado-comprido']]); const M = { n: 0, corpo: '' };
  const env = Object.assign({ MC_LOGIN: 'usuario.inventado', MC_SENHA: 'segredoInventado', MC_FLASH: '1', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, extra || {});
  globalThis.fetch = async (u, init = {}) => { u = String(u); if (u.endsWith('/search/consult')) { M.n++; M.corpo = String(init.body || ''); const r = typeof resp === 'function' ? resp() : resp; return new Response(typeof r === 'string' ? r : JSON.stringify(r), { status: 200, headers: { 'content-type': 'application/json' } }); } return new Response('{"ok":1}', { status: 200, headers: { 'content-type': 'application/json' } }); };
  const lista = async k => { try { return JSON.parse((await env.KV.get(k)) || '[]'); } catch (e) { return []; } };
  const cnt = k => { try { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?1').get(k); return (r && +r.n) || 0; } catch (e) { return 0; } };
  const falhas = () => db.prepare('SELECT cat, linha FROM falhas').all();
  return { env, M, lista, cnt, falhas };
}
const P0 = () => ({ fone: '5531900000001', cpf: '11144477735', parc: '100,00', lib: '4.000,00', st: 'digitando' });
async function roda(login, extra) { const w = mundo({ code: 0 }, extra); await w.env.KV.put('mc_ck', ''); await w.env.KV.put('mc_tk', ''); globalThis.fetch = async (u, i = {}) => { u = String(u); if (/validateLogin/.test(u)) return new Response(login, { status: 200 }); if (/search\/form/.test(u)) return new Response('', { status: 302 }); if (/search\/consult/.test(u)) w.M.n++; return new Response('<input name="csrf_token" value="abc">', { status: 200 }); }; const v = await W.f2FlashNuvem(w.env, P0()); return { v, n: w.M.n, l: (w.falhas()[0] || {}).linha || '' }; }
let r = await roda('{"status":false,"msg":"Usuário bloqueado"}'); T('diz o passo e a resposta do login', /não entrou: início 200, login 200, tela 302 · .*bloqueado/.test(r.l), r); T('segue para o Chrome, sem consulta paga', r.v === 'chrome' && r.n === 0, r);
r = await roda('Informe o código de autenticação'); T('pede código', /login 200 pede código/.test(r.l), r);
r = await roda('usuario.inventado segredoInventado'); T('não mostra usuário nem senha', !/usuario\.inventado|segredoInventado/.test(r.l), r);
r = await roda('x', { MC_LOGIN: '' }); T('sem acesso no cofre', /não entrou: sem MC_LOGIN/.test(r.l), r);
r = await roda('x', { B1436: '0' }); T('B1436 = 0: como antes', /http undefined · code undefined · $/.test(r.l), r);
console.log('teste_b1436: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
