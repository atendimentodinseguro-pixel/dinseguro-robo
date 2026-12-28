// Teste SEM ENVIO da B1107 e da B1108 (engenheiro 28/12, falha 4788). uso: node --no-warnings nuvem/teste_b1107.mjs (W8SRC=outra cópia). SQLite de verdade em memória, internet de mentira. Dados inventados.
import fs from 'node:fs'; import { DatabaseSync } from 'node:sqlite';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const ARQ = '/tmp/worker_b1107_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER1107 = {') + '\nexport { aumBonus, aumTrata, aumPoe, aumLe, aumRelogio, f2Pega, agRelogio };\nexport const NOVA = typeof le1107 === "function" ? { le1107, pag1108 } : null;\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 700)); } };
const FONE = '5511970008830', CPF = '01234567890', CV = 'a'.repeat(24), MIN = 60000; const db = new DatabaseSync(':memory:');
const limpa = () => { for (const { name } of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite%'").all()) db.exec('DELETE FROM ' + name); };
db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
const DB = { prepare(sql) { let a = []; const q = { bind(...x) { a = x.map(v => v === undefined ? null : v); return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async all() { return { results: db.prepare(sql).all(...a) }; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } }; return q; }, async batch(L) { const r = []; for (const x of L) r.push(await x.run()); return r; } };
let N = 0, MS = [], lidas = 0; const m = (autor, t, x) => ({ _id: 'm' + (++N), autor, createdAt: new Date(t).toISOString(), mensagem: { type: 'text', mensagem: x } });
globalThis.fetch = async (url, o) => { const u = String(url), R = j => new Response(JSON.stringify(j), { status: 200, headers: { 'content-type': 'application/json' } }); if (/\/messages/.test(u) && String((o && o.method) || 'GET') === 'GET') { lidas++; const c = +((u.match(/cursor=(\d+)/) || [])[1] || 0), V = MS.slice().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)); return R({ messages: V.slice(c, c + 10), nextCursor: V.length > c + 10 ? String(c + 10) : null }); } return R({}); };
const env = (e = {}) => Object.assign({ DB, AUM_ON: '1', ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get() { return null; }, async put() {}, async delete() {}, async list() { return { keys: [] }; } } }, e);
const st = () => { const r = db.prepare('SELECT v FROM aum WHERE fone = ?').get(FONE); return r ? JSON.parse(r.v) : null; };
const TX = 'E tem um bônus pra você, Maria: mais *cerca de R$ 1.838,21* (parcela de R$ 42,00). Responde *SIM*';
const A0 = (o = {}) => Object.assign({ fone: FONE, fEnvio: FONE, sid: 's', conv: CV, nome: 'MARIA', nm: 'Maria', cpf: CPF, banco: 'QUALIBANK', st: 'envia', origem: 'bonus1', bonus: 1, ambos: 0, libOf: '1.838,21', val1107: '1.838,21', parcOf: '42,00', prazo: 108, tOf: Date.now() - 24000, prox: Date.now() + 36000 }, o);
await W.aumLe(env(), FONE);
const poe = A => { limpa(); db.prepare('INSERT OR REPLACE INTO aum (fone, st, t, v) VALUES (?,?,?,?)').run(FONE, A.st, A.prox || 0, JSON.stringify(A)); };
if (!W.NOVA) { T('a versão não tem a B1107 nem a B1108', false); }
else {
  const { le1107, pag1108 } = W.NOVA; const D = Date.now();
  poe(A0()); MS = [m('bot', D - 22000, TX), m('usuario', D, 'Sim')]; let r = await le1107(env(), FONE, CV); T('1 bônus na conversa: vira oferta', r && r.st === 'oferta' && st().st === 'oferta' && !st().ant1107 && st().prox > D, r);
  poe(A0()); MS = [m('usuario', D, 'Sim')]; r = await le1107(env(), FONE, CV); T('2 sem o bônus, recente: não vale e espera', r === null && st().st === 'envia', r);
  for (const autor of ['usuario', 'comentario', 'system']) { poe(A0()); MS = [m(autor, D - 9000, TX)]; r = await le1107(env(), FONE, CV); T('3 texto do bônus de ' + autor + ': não vale', r === null, r); }
  poe(A0()); MS = [m('bot', D - 3600000, TX)]; r = await le1107(env(), FONE, CV); T('4 bônus antigo: não vale', r === null, r);
  poe(A0()); MS = [m('bot', D - 9000, TX.replace('1.838,21', '900,00'))]; r = await le1107(env(), FONE, CV); T('5 bônus de outro valor: não vale', r === null, r);
  poe(A0({ tOf: D - 3 * MIN })); MS = []; r = await le1107(env(), FONE, CV); T('6 nunca saiu: registro apagado', r === null && st() === null, st());
  poe(A0({ tOf: D - 3 * MIN, ant1107: { fone: FONE, st: 'nao', prox: 0, cpf: CPF } })); r = await le1107(env(), FONE, CV); T('7 nunca saiu e havia outro: volta o de antes', r === null && st().st === 'nao', st());
  poe(A0({ st: 'link' })); r = await le1107(env(), FONE, CV); T('8 outro estado: não mexe', r.st === 'link', r);
  poe(A0()); MS = [m('usuario', D, 'Sim')]; r = await W.aumTrata(env(), FONE, 'Sim', { sid: 's', conv: CV, fEnvio: FONE }); T('9 SIM sem o bônus na conversa: NÃO digita', r === false && !st().tAce && st().st === 'envia', st());
  poe(A0()); MS = [m('bot', D - 22000, TX), m('usuario', D, 'Sim')]; r = await W.aumTrata(env(), FONE, 'Sim', { sid: 's', conv: CV, fEnvio: FONE }); T('10 caso real: SIM com o bônus na conversa vale', r === true && !!st().tAce, st());
  poe(A0({ tOf: D - 70000, prox: D - 1000 })); MS = [m('bot', D - 68000, TX)]; await W.aumRelogio(env()); T('11 o relógio resolve sozinho', st().st === 'oferta', st());
  /* B1108 */ const ped = m('comentario', D - 60000, 'nota\nPEDIDO À NUVEM: SEGUNDO BANCO'), dez = Array.from({ length: 10 }, (_, i) => m('bot', D - 50000 + i * 1000, 'x' + i)), velho = m('comentario', D - 9 * MIN, 'PEDIDO À NUVEM: DIGITAR'); MS = [velho, ped, ...dez];
  limpa(); lidas = 0; r = await pag1108(env(), CV, dez, D - 10 * MIN, D); T('12 pedido empurrado para a 2ª página: achado', r.some(x => x._id === ped._id), r.length); T('13 pedido com mais de 5 min: não volta', !r.some(x => x._id === velho._id), r.length);
  r = await pag1108(env(), CV, dez, D - 55000, D); T('14 pedido já visto: não volta', !r.some(x => x._id === ped._id), r.length);
  lidas = 0; r = await pag1108(env(), CV, dez.slice(0, 4), 0, D); T('15 página não cheia: nem lê', lidas === 0 && r.length === 4, lidas);
  r = await pag1108(env({ B1108: '0' }), CV, dez, 0, D); T('16 B1108 = 0: como antes', lidas === 0 && r.length === 10, lidas);
  r = await pag1108(env(), CV, dez, 0, D); T('17 nada repetido', new Set(r.map(x => x._id)).size === r.length, r.length);
}
/* pelo caminho inteiro do bônus: simulação do banco de mentira */
{ const P = { fone: FONE, fEnvio: FONE, sid: 's', conv: CV, cpf: CPF, nm: 'Maria', nome: 'MARIA', banco: 'FACTA', lib: '25.252,15', parc: '567,34', idade: 63, esp: '41', ficha: { renda: 1621, ddb: '23/12/2025' } };
  const S2 = SRC.replace(/async function aumBusca\(env, A, pula\) \{/, "async function aumBusca(env, A, pula) { A.libOf = '1.838,21'; A.parcOf = '42,00'; A.prazo = 108; A.banco = 'QUALIBANK'; return { of: {}, falhas: [] };"); const Q = ARQ.replace('.mjs', 'b.mjs'); fs.writeFileSync(Q, S2.replace('export default {', 'const WORKER1107 = {') + '\nexport { aumBonus, aumLe };\n'); const V = await import(Q); fs.unlinkSync(Q);
  await V.aumLe(env(), FONE); let durante = null;
  const faz = async (saiu, e, meio) => { limpa(); durante = null; const r = await V.aumBonus(env(e), P, 1, { manda: async () => { durante = st(); if (meio) meio(); if (saiu === 'corta') throw new Error('cortou'); return saiu; } }); return { r, durante, fim: st() }; };
  let r = await faz(true); T('18 antes de sair já está gravado, sem valer', r.durante && r.durante.st === 'envia', r); T('19 saiu: oferta', r.r === true && r.fim && r.fim.st === 'oferta' && !r.fim.ant1107, r);
  r = await faz('corta'); T('20 tarefa cortada: o registro fica', r.fim && r.fim.st === 'envia', r);
  r = await faz(true, {}, () => db.prepare("UPDATE aum SET st = 'dig', v = json_set(v, '$.st', 'dig')").run()); T('21 respondeu antes: não grava por cima', r.fim && r.fim.st === 'dig', r);
  r = await faz(true, { B1107: '0' }); T('22 B1107 = 0: como antes', !r.durante && r.fim && r.fim.st === 'oferta', r); }
console.log('B1107/B1108: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
