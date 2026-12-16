// Teste SEM ENVIO do B597: retorno "já existe outra portabilidade em andamento" (CIP) → troca recusada, régua parada, contrato fora das trocas; outras propostas seguem. Dados fictícios. uso: node --no-warnings nuvem/teste_b597.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { portCipDup, cipBloqLe, portCipTira, portDeps, CIP_DUP_RE };\n';
fs.writeFileSync('/tmp/worker_b597_teste.mjs', src); const W = await import('/tmp/worker_b597_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
globalThis.fetch = async () => new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
function mundo(envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); db.exec('CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)'); db.exec('CREATE TABLE cnt (k TEXT PRIMARY KEY, n INTEGER)');
  const env = Object.assign({ DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: { changes: 1 } }; }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  return { env, db, kv: k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; } }; }
const CPF = '00000000191';
const prop = (id, prod) => ({ id, stage: 'in_progress', customer: { cpf: CPF, phones: [{ area_code: '11', number: '900000077' }] }, proposal: { product: { id: prod || 10 }, bank: { name: 'Quali Banking' } }, bank_reference: { proposal_number: 'QUA0000000001' }, contracts: [{ number: '0090000000001', origin_bank_code: 626 }] });
const TX = 'Portabilidade recusada: ja existe outra portabilidade em andamento para o mesmo beneficiario e contrato de origem. Aguarde a conclusao dela antes de enviar esta.';
const R = [{ t: 2, tx: 'Erro ao enviar para CIP' }, { t: 1, tx: TX }];
T('regex texto real', W.CIP_DUP_RE.test(TX)); T('regex não pega aguardando CIP', !W.CIP_DUP_RE.test('Aguardando Retorno da CIP - Pendente Anuência')); T('regex não pega envio CIP', !W.CIP_DUP_RE.test('ENVIO CIP'));
// 1) recusa: marca, para a régua, bloqueia o contrato
{ const M = mundo(); M.db.prepare('INSERT INTO kv VALUES (?,?,?)').run('rpt:111', JSON.stringify({ id: 111, passo: 1 }), Date.now() + 1e9);
  const r = await W.portCipDup(M.env, 111, prop(111), R); T('1 tratou', r === 1, r);
  T('1 régua parada', /CIP/.test(JSON.parse(M.kv('rpt:111')).fim || ''), M.kv('rpt:111'));
  const S = await W.cipBloqLe(M.env, CPF); T('1 contrato bloqueado', S.has('90000000001'), [...S]);
  T('1 segunda vez nada', (await W.portCipDup(M.env, 111, prop(111), R)) === 0);
  // prévia/simulação: contrato fora, os outros ficam
  const D = { cipBloq: cpf => W.cipBloqLe(M.env, cpf) }; const Rr = {}; const f = await W.portCipTira(D, CPF, { contratos: [{ contrato: '90000000001' }, { contrato: '555' }] }, Rr);
  T('1 tira só o bloqueado', f.contratos.length === 1 && f.contratos[0].contrato === '555', f); T('1 aviso', /CIP/.test((Rr.avisos || [])[0] || ''), Rr); }
// 2) sem régua ainda → cria fim (não começa depois)
{ const M = mundo(); await W.portCipDup(M.env, 222, prop(222), R); T('2 rpt fim criado', /CIP/.test(JSON.parse(M.kv('rpt:222') || '{}').fim || '')); }
// 3) proposta que não é portabilidade (aumento) → nada
{ const M = mundo(); T('3 aumento ignora', (await W.portCipDup(M.env, 333, prop(333, 12), R)) === 0); T('3 sem bloqueio', (await W.cipBloqLe(M.env, CPF)).size === 0); }
// 4) sem o texto → nada
{ const M = mundo(); T('4 sem texto', (await W.portCipDup(M.env, 444, prop(444), [{ t: 1, tx: 'Aguardando Envio para CIP' }])) === 0); }
// 5) chave desligada
{ const M = mundo({ PORT_CIP_DUP: '0' }); T('5 desligado', (await W.portCipDup(M.env, 555, prop(555), R)) === 0); }
// 6) portDeps: FACTA na troca comum ligada por padrão (B594b) e gancho do bloqueio
{ const D = W.portDeps({}); T('6 facta on', D.facta === true && D.factaComum === true && D.factaSobra === true && typeof D.cipBloq === 'function' && typeof D.rgCpf === 'function', { f: D.facta, c: D.factaComum, s: D.factaSobra });
  const D0 = W.portDeps({ PORT_FACTA: '0', PORT_FACTA_COMUM: '0', PORT_FACTA_SO_SOBRA: '0' }); T('6 desligáveis', D0.facta === false && D0.factaComum === false && D0.factaSobra === false); }
console.log('B597:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
