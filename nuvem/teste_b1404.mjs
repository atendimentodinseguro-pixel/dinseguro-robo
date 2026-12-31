// B1404: OFERTA <n> do agente com escolha já registrada → a opção nova que é troca segue pelo caminho da TROCA. SEM ENVIO, dados inventados, molde do teste_b644. uso: node --no-warnings nuvem/teste_b1404.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { agFaz, troca644, f2Pago, f2Poe, f2Pega };\n';
fs.writeFileSync('/tmp/worker_b1404_teste.mjs', src); const W = await import('/tmp/worker_b1404_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
function mk(envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'x', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(x => x.run())) } }, envX || {});
  const sent = []; globalThis.fetch = async (url, o) => { const u = String(url); if (/whatsapp\/message|comment/.test(u)) { try { sent.push(JSON.parse(o.body)); } catch (e) {} } return new Response('{}', { status: 200 }); };
  const pj = cpf => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get('portjob:' + cpf); return r ? JSON.parse(r.v) : null; };
  return { db, env, sent, pj }; }
const CPF = '01437772897';
const P0 = (fone, extra) => Object.assign({ st: 'vig', fone, fEnvio: fone, sid: 'dep1', conv: 'c' + fone.slice(-4), nome: 'Gerson', nm: 'Gerson', cpf: CPF, banco: 'FACTA', proposta: '111', oferta: { itens: [{ tipo: 'margem', valor: 14100, parcela: 320.54, prazo: 108, banco: 'FACTA', n: 1 }, { tipo: 'port', valor: 1100, parcela: 132.3, prazo: 108, origem: 'do Itaú', contrato: '3027241177', n: 2 }] } }, extra || {});
const poe = async (env, P) => { await W.f2Poe(env, P); };
const IT = [{ tipo: 'margem', valor: 1300, parcela: 31.34, prazo: 108, banco: 'C6', n: 1 }, { tipo: 'port', valor: 100, parcela: 45.94, prazo: 108, origem: 'do Mercantil', contrato: '900000451', n: 2 }, { tipo: 'aumento', valor: 900, parcela: 20, n: 3 }];
let k = 0; async function cena(cmd, quer, o = {}) { const F = '55479000014' + (10 + ++k), M = mk(o.env); await poe(M.env, P0(F, { oferta: { itens: JSON.parse(JSON.stringify(o.itens || IT)), quer } })); if (o.job) M.db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, 0)').run('portjob:' + CPF, JSON.stringify(o.job)); await W.agFaz(M.env, F, 'c0001', cmd); const c = M.db.prepare("SELECT SUM(n) AS n FROM cnt WHERE k = 'b1404_mais'").get(), P = await W.f2Pega(M.env, F); return { j: M.pj(CPF), n: Number((c && c.n) || 0), quer: P.oferta.quer, prop: P.proposta, st: P.st }; }
let r = await cena('OFERTA 2', [1]); T('caso real: tinha escolhido 1, OFERTA 2 → a troca entra com o contrato da oferta', r.j && r.j.estado === 'extrato' && (r.j.so || []).join() === '900000451' && r.n === 1, r); T('a escolha fica 1 e 2, e o empréstimo novo não muda', r.quer.join() === '1,2' && r.prop === '111' && r.st === 'vig', r);
r = await cena('OFERTA 1 e 2', [1]); T('OFERTA 1 e 2 → só a troca é nova', r.j && (r.j.so || []).join() === '900000451' && r.n === 1, r);
r = await cena('OFERTA 1', [1]); T('nada de novo → não faz nada', !r.j && !r.n && r.quer.join() === '1', r);
r = await cena('OFERTA 3', [1]); T('opção nova que não é troca → como antes', !r.j && !r.n && r.quer.join() === '1', r);
r = await cena('OFERTA TUDO', [1]); T('troca + aumento novos → como antes', !r.j && !r.n, r);
r = await cena('OFERTA 2', [1], { itens: [IT[0], Object.assign({}, IT[1], { contrato: '' })] }); T('troca sem o número do contrato → como antes', !r.j && !r.n, r);
r = await cena('OFERTA 2', [1], { job: { cpf: CPF, estado: 'digitando', so: ['900000451'], ops: [] } }); T('troca já andando → não repete', r.j.estado === 'digitando' && !r.n, r);
r = await cena('OFERTA 2', [1], { env: { B1404: '0' } }); T('B1404 = 0 → o defeito aparece', !r.j && !r.n && r.quer.join() === '1', r);
console.log('teste_b1404: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
