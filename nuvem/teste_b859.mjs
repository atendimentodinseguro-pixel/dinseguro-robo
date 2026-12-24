// Teste do B859 — sonda (só leitura, uma vez) da busca de contato na API do Zap.
// uso: TZ=UTC node --no-warnings nuvem/teste_b859.mjs
// Roda o código REAL da nuvem com banco de mentira (node:sqlite) e internet de mentira. Sem cliente real.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 1, 10, 0); let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b859_teste.mjs', SRC.replace('export default {', 'const WORKER859 = {') + '\nexport { sonda859, ROTAS859, JOBF };\n');
const W = await import('/tmp/worker_b859_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1200)); } };
const F1 = '5511970085901', F2 = '5511970085902', F3 = '5511970085903', C1 = '6b2a000000000000000085a1', C2 = '6b2a000000000000000085a2', C3 = '6b2a000000000000000085a3';
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
// o.gaveta: [[fone, id, exp]] · o.conv: telefones com conversa aberta · o.filtra: caminhos que filtram de verdade · o.padraoTem: a lista de sempre contém o id procurado
function mundo(o = {}) { AGORA = T0; globalThis.__sonda859 = 0; globalThis.__nc822 = { t: 0, n: 0 }; db.exec('DELETE FROM kv; DELETE FROM cnt'); const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  (o.gaveta || []).forEach((g, i) => db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('zrcid_' + g[0], g[1], T0 + (100 + i) * 864e5));
  const S = { pedidos: [], metodos: [] }; const padrao = Array.from({ length: 10 }, (_, i) => ({ _id: '6a00000000000000000000' + String(10 + i), name: 'x' })); if (o.padraoTem) padrao[4] = { _id: o.padraoTem, name: 'y' }; if (o.padraoCurto) padrao.length = 5;
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, ''); const m = String((op && op.method) || 'GET'); S.pedidos.push(u); S.metodos.push(m); const R = (j, st) => new Response(JSON.stringify(j), { status: st || 200, headers: { 'content-type': 'application/json' } });
    const mc = /^\/api\/v2\/conversations\/chatId\/(\d+)$/.exec(u); if (mc) return (o.conv || []).includes(mc[1]) ? R({ conversation: { _id: 'c'.repeat(24), contato: 'd'.repeat(24), departamento: 'd' } }) : R({}, 404);
    const filtra = (o.filtra || []).find(p => u === p.u); if (filtra) return R(filtra.j);
    if (/^\/v2\/contacts(\?|$)/.test(u)) return R({ contacts: padrao });   // a lista de sempre: o filtro é ignorado
    return R({ message: 'not found' }, 404); };
  const le = () => { const r = db.prepare("SELECT v FROM kv WHERE k = 'sonda859'").get(); return r ? JSON.parse(r.v) : null; };
  const logs = async () => { try { return JSON.parse((await env.KV.get('log:anuncio')) || '[]').map(x => typeof x === 'string' ? x : JSON.stringify(x)); } catch (e) { return [String(await env.KV.get('log:anuncio'))]; } };
  return { env, S, le, logs }; }

// ───────── A. a sonda acha o caminho que filtra ─────────
const O8 = F3.slice(-8), A3 = F3.slice(0, 4) + F3.slice(5);
let M = mundo({ gaveta: [[F1, C1], [F2, C2], [F3, C3]], conv: [F1, F2], filtra: [{ u: '/v2/contacts?q=' + O8, j: { contacts: [{ _id: C3, name: 'z' }] } }, { u: '/api/v2/conversations/chatId/' + F3 + '?closed=true', j: { conversations: [{ _id: 'e'.repeat(24), contato: C3, isFechado: true }] } }] });
let n = await W.sonda859(M.env); let R = M.le();
T('A01 roda todos os caminhos da lista', n === W.ROTAS859.length && R && R.st === 'pronta' && R.R.length === W.ROTAS859.length, { n, st: R && R.st });
T('A02 escolhe um telefone da gaveta que está SEM conversa aberta (o 3º)', R.semConversa === true && R.olhei === 3 && M.S.pedidos.some(u => u === '/v2/contacts?q=' + O8), { o: R.olhei, s: R.semConversa });
T('A03 os caminhos que devolvem o contato certo ficam em "bons"', R.bons.length === 2 && R.bons.includes('/v2/contacts?q=<8>') && R.bons.includes('/api/v2/conversations/chatId/<f>?closed=true'), R.bons);
const sr = R.R.find(x => x.r === '/v2/contacts?search=<8>'), ph = R.R.find(x => x.r === '/v2/contacts/phone/<f>');
T('A04 o filtro ignorado aparece como "igual à lista de sempre" e sem o contato', sr && sr.h === 200 && sr.n === 10 && sr.a === 0 && sr.i === 1, sr);
T('A05 caminho que não existe fica com o HTTP dele', ph && ph.h === 404 && ph.a === 0, ph);
T('A06 só leitura: nenhum pedido que não seja GET', M.S.metodos.every(m => m === 'GET'), [...new Set(M.S.metodos)]);
const guardado = JSON.stringify(R);
T('A07 o resultado guardado não tem telefone nem o id do contato', !guardado.includes(F3) && !guardado.includes(A3) && !guardado.includes(O8) && !guardado.includes(C3), guardado.slice(0, 300));
T('A08 testa também o telefone sem o 9', M.S.pedidos.includes('/v2/contacts/phone/' + A3) && M.S.pedidos.includes('/api/v2/conversations/chatId/' + A3 + '?closed=true'));
T('A09 deixa uma linha no diário com o resultado', (await M.logs()).some(x => /B859 sonda da busca de contato do Zap: \d+ caminhos testados.*devolveram o contato certo: /.test(x)), await M.logs());
const antes = M.S.pedidos.length; n = await W.sonda859(M.env);
T('A10 roda uma vez só', n === 0 && M.S.pedidos.length === antes);
globalThis.__sonda859 = 0; n = await W.sonda859(M.env);
T('A11 …mesmo depois de a nuvem reiniciar (a marca fica no banco)', n === 0 && M.S.pedidos.length === antes);

// ───────── B. o que pode enganar ─────────
M = mundo({ gaveta: [[F3, C3]], padraoTem: C3 }); n = await W.sonda859(M.env); R = M.le();
T('B01 o contato está por acaso na lista de sempre: filtro ignorado não vira "bom"', R.st === 'pronta' && R.bons.length === 0 && R.R.find(x => x.r === '/v2/contacts?search=<8>').a === 1 && R.R.find(x => x.r === '/v2/contacts?search=<8>').i === 1, R.bons);
T('B02 …e o diário diz que nenhum caminho filtrou', (await M.logs()).some(x => /NENHUM devolveu o contato filtrado/.test(x)), await M.logs());
M = mundo({ gaveta: [[F3, C3]], padraoTem: C3, padraoCurto: 1 }); n = await W.sonda859(M.env); R = M.le();
T('B02a lista de sempre CURTA (5 itens) com o contato: continua não sendo "bom" (é a mesma lista em todos os caminhos)', R.bons.length === 0 && R.R.find(x => x.r === '/v2/contacts?q=<8>').i === 1 && R.R.find(x => x.r === '/v2/contacts?q=<8>').n === 5, R.bons);
M = mundo({ gaveta: [[F3, C3]], filtra: [{ u: '/v2/contacts?term=' + O8, j: { contacts: Array.from({ length: 30 }, (_, i) => ({ _id: i === 7 ? C3 : '6c00000000000000000000' + String(10 + i) })) } }] }); n = await W.sonda859(M.env); R = M.le();
T('B02b lista longa (30 itens) em outra ordem que por acaso tem o contato: não vira "bom"', R.bons.length === 0 && R.R.find(x => x.r === '/v2/contacts?term=<8>').a === 1 && R.R.find(x => x.r === '/v2/contacts?term=<8>').n === 30, R.bons);
M = mundo({ gaveta: [[F1, C1], [F2, C2]], conv: [F1, F2] }); n = await W.sonda859(M.env); R = M.le();
T('B03 todos da gaveta com conversa aberta: testa com o primeiro e avisa que não era conversa fechada', R.st === 'pronta' && R.semConversa === false && n === W.ROTAS859.length, { st: R.st, s: R.semConversa });
M = mundo({}); n = await W.sonda859(M.env); R = M.le();
T('B04 gaveta vazia: não pergunta nada à API', n === 0 && R.st === 'sem telefone com id guardado para testar' && M.S.pedidos.length === 0, R);
M = mundo({ gaveta: [['zzz', C1], [F3, 'não é id']] }); n = await W.sonda859(M.env);
T('B05 marca da gaveta fora do formato não é usada', n === 0 && M.S.pedidos.length === 0);
M = mundo({ gaveta: [[F3, C3]], env: { B859: '0' } }); n = await W.sonda859(M.env);
T('B06 B859 = 0: não roda e não marca nada', n === 0 && M.S.pedidos.length === 0 && M.le() === null);
M = mundo({ gaveta: [[F3, C3]], env: { ZR_API_KEY: '' } }); n = await W.sonda859(M.env);
T('B07 sem a chave da API: não roda', n === 0 && M.S.pedidos.length === 0 && M.le() === null);

// ───────── C. encaixe ─────────
T('C01 está na tabela de rotinas', typeof W.JOBF.sonda859 === 'function');
T('C02 é chamada pelo relógio, e só com a chave ligada', /if \(String\(env\.B859 \|\| '1'\) !== '0'\) ctx\.waitUntil\(jobQ\(env, 'sonda859'\)/.test(SRC));
T('C03 a lista de caminhos não tem caminho que grave (só leitura por GET) e começa pela lista sem filtro', W.ROTAS859[0] === '/v2/contacts' && W.ROTAS859.length >= 40 && W.ROTAS859.every(r => /^\/(api\/)?v2\/(contacts|conversations)/.test(r)));

console.log('B859: ' + ok + ' certos · ' + er + ' errados'); if (er) process.exit(1);
