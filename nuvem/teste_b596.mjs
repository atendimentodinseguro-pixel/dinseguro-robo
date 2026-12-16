// Teste SEM ENVIO do B596: renovação recusada pelo banco → a nuvem refaz a troca do mesmo empréstimo e, havendo banco, oferece ao cliente (SIM ou número → caminho do TUDO). Dados fictícios. uso: node --no-warnings nuvem/teste_b596.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { refinRecusaTroca, ofertaUpgradeLe };\n';
fs.writeFileSync('/tmp/worker_b596_teste.mjs', src); const W = await import('/tmp/worker_b596_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
globalThis.fetch = async () => new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
const FONE = '5511900000077', CPF = '00000000191';
function mundo(envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); db.exec('CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
  const env = Object.assign({ DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: { changes: 1 } }; }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const P = { fone: FONE, st: 'ofer', sid: 's1', fEnvio: FONE, cpf: CPF, nome: 'CLIENTE TESTE', nm: 'Cliente', oferta: { itens: [{ n: 1, tipo: 'refin', valor: 400, parcela: 30.97, prazo: 108, banco: 'C6', contrato: '90000000001' }, { n: 2, tipo: 'port', valor: 700, parcela: 63.45, prazo: 108, origem: 'do Pine', contrato: '0000000002' }, { n: 3, tipo: 'aumento', valor: 3000, parcela: 70, prazo: 108, banco: 'QUALIBANK' }], quer: [1, 2, 3], tQuer: Date.now() - 3600000 } };
  db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'ofer', Date.now(), JSON.stringify(P));
  const pega = () => JSON.parse(db.prepare('SELECT v FROM f2 WHERE fone = ?').get(FONE).v);
  return { env, db, pega }; }
const job0 = () => ({ estado: 'erro', erro: 'recusado pelo banco: proposta 1 REPROVADA (Recusado Política Interna - 61)', cpf: CPF, fone: FONE, nome: 'CLIENTE TESTE', contratos: ['90000000001'], t: Date.now() });
const prev = (troco, ct) => async () => ({ ok: true, contratos: [{ contrato: ct || '90000000001', troco, parcela: 30.97, banco: '626', bancoNome: 'BANCO C6 CONSIGNADO S A', bancos: { FACTA: { troco } } }], avisos: [] });

// 1) há banco que troca → oferece, item novo b596, job marcado (não despacha)
{ const M = mundo(); const job = job0(); let sv = 0, txt = ''; const r = await W.refinRecusaTroca(M.env, job, async () => { sv++; }, { previa: prev(1234.56), manda: async t => { txt = t; return true; } });
  const P = M.pega(); const it = P.oferta.itens.find(y => y.b596);
  T('1 ofereceu', r === true, r); T('1 item novo n=4 port', it && it.n === 4 && it.tipo === 'port' && it.valor === 1200 && it.contrato === '90000000001', it);
  T('1 texto', /não aprovou a renovação/.test(txt) && /R\$ 1\.200,00/.test(txt) && /parcela continua a mesma/.test(txt) && /SIM/.test(txt) && !/contrato/i.test(txt), txt);
  T('1 job marcado', job.b596 && job.avisouRecusa && job.despachou && job.avisouCli, job); T('1 upsell', P.oferta.b596 > 0 && P.oferta.upsellT > 0 && P.oferta.upsellResto.join() === '4', P.oferta);
  T('1 SIM → opção 4', JSON.stringify(W.ofertaUpgradeLe('Sim', P.oferta, Date.now())) === '[4]'); T('1 "4" → opção 4', JSON.stringify(W.ofertaUpgradeLe('4', P.oferta, Date.now())) === '[4]'); T('1 "sim quero" → 4', JSON.stringify(W.ofertaUpgradeLe('sim quero', P.oferta, Date.now())) === '[4]');
  T('1 "não" → nada', W.ofertaUpgradeLe('não', P.oferta, Date.now()) === null);
  T('1 segunda vez não repete', (await W.refinRecusaTroca(M.env, job, async () => {}, { previa: prev(1234.56), manda: async () => true })) === false); }
// 2) nenhum banco paga o mínimo → aviso de sempre
{ const M = mundo(); const job = job0(); const r = await W.refinRecusaTroca(M.env, job, async () => {}, { previa: prev(250), manda: async () => { throw new Error('não devia mandar'); } });
  T('2 troco baixo → false', r === false); T('2 sem item novo', M.pega().oferta.itens.length === 3); T('2 não despachou aqui', !job.despachou); }
// 3) prévia não traz o contrato do refin → false
{ const M = mundo(); const r = await W.refinRecusaTroca(M.env, job0(), async () => {}, { previa: prev(900, '77777777'), manda: async () => true }); T('3 outro contrato → false', r === false); }
// 4) chave desligada
{ const M = mundo({ REFIN_RECUSA_TROCA: '0' }); const r = await W.refinRecusaTroca(M.env, job0(), async () => {}, { previa: prev(900), manda: async () => true }); T('4 desligado', r === false); }
// 5) a troca desse empréstimo já é opção → não duplica
{ const M = mundo(); const job = job0(); job.contratos = ['0000000002']; const r = await W.refinRecusaTroca(M.env, job, async () => {}, { previa: prev(900, '0000000002'), manda: async () => true }); T('5 já é opção', r === false); }
// 6) SIM sem B596 continua não sendo upgrade
{ T('6 sim sem b596', W.ofertaUpgradeLe('sim', { itens: [{ n: 1 }, { n: 2 }], quer: [1] }, Date.now()) === null); }
// 7) parcela reduzida (margem negativa) → não promete parcela igual
{ const M = mundo(); let txt = ''; await W.refinRecusaTroca(M.env, job0(), async () => {}, { previa: async () => ({ contratos: [{ contrato: '90000000001', troco: 800, parcela: 20, parcOrig: 30.97, banco: '626' }] }), manda: async t => { txt = t; return true; } }); T('7 sem "parcela continua"', txt && !/parcela continua/.test(txt), txt); }
console.log('B596:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
