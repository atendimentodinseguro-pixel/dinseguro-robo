// Teste SEM ENVIO do B809: ordem ao robô para cancelar no C6 a proposta NÃO assinada da troca com a conta errada. CPFs, telefones e números falsos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b809.mjs
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b809_teste.mjs', SRC.replace('export default {', 'const WORKER9 = {') + '\nexport { trocaConta802, cancOrd809, cancRes809, f2AjusteLe };\n'); const W = await import('/tmp/worker_b809_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
const CPF = '00000000191', FONE = '5511900000809'; let avisos = [];
function mk(envX, props, viva = true) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  avisos = []; globalThis.fetch = async (url, o) => { const u = String(url); avisos.push(u.slice(0, 40) + ' ' + String((o && o.body) || '').slice(0, 200)); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); if (/\/proposals\?/.test(u)) return R({ data: props || [], meta: {} }); return R({}); };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || ''; const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), Date.now() + 864e5);
  if (viva) poe('batida_viva', String(Date.now()));
  return { db, env, kv, poe }; }
const ords = kv => { try { return JSON.parse(kv('canc_ord') || '[]'); } catch (e) { return []; } };
const pr = (num, stage, desc) => ({ id: +num, stage, bank_reference: { proposal_number: String(num), bank_status_description: desc || '' }, dates: {}, proposal: { bank: { name: 'Banco C6' } }, payment: { type: 'CONTA_CORRENTE', bank_code: 104, branch: '3576', account: '99999999', account_digit: '9' } });   // B824: a proposta antiga tem OUTRA conta (a errada); a nuvem compara antes de mandar cancelar
const jobVelho = ops => ({ cpf: CPF, t0: Date.now() - 3600000, estado: 'enviado', fone: FONE, foneP: FONE, nome: 'MARIA DO TESTE', so: ['0001'], semC6: 0, ops });
const P0 = x => Object.assign({ fone: FONE, st: 'zelok', cpf: CPF, nome: 'MARIA DO TESTE', nm: 'Maria', conv: 'c809', sid: 's1' }, x || {});
const conta = W.f2AjusteLe('conta=104 3576 000123456-7').conta;

{ const { env, kv } = mk(); const n = await W.cancOrd809(env, ['980000001', '980000002'], 'MARIA DO TESTE', FONE); const L = ords(kv);
  T('A1 grava 1 ordem por proposta, com o nome completo', n === 2 && L.length === 2 && L[0].id === 'cq_980000001' && L[0].nome === 'MARIA DO TESTE' && L[0].f4 === '0809', L);
  T('A2 não repete a ordem da mesma proposta (desde a B853 a ordem que ainda espera conta como pedida: devolve 1, sem criar outra)', (await W.cancOrd809(env, ['980000001'], 'MARIA DO TESTE', FONE)) === 1 && ords(kv).length === 2);
  T('A3 número estranho não vira ordem', (await W.cancOrd809(env, ['abc', '12'], 'MARIA DO TESTE', FONE)) === 0); }
{ const { env, kv } = mk(); T('B1 só o primeiro nome → não manda ordem (fica a tarefa de tela)', (await W.cancOrd809(env, ['980000001'], 'Maria', FONE)) === 0 && !ords(kv).length); }
{ const { env, kv } = mk({}, [], false); T('B2 central do robô parada → não manda ordem', (await W.cancOrd809(env, ['980000001'], 'MARIA DO TESTE', FONE)) === 0 && !ords(kv).length); }
{ // a troca inteira: nada assinado → ordem ao robô e SEM tarefa de tela
  const { env, kv, poe } = mk({}, [pr(980000001, 'awaiting_formalization'), pr(980000002, 'awaiting_formalization')]); poe('portjob:' + CPF, jobVelho([{ banco: 'C6', propostas: ['980000001', '980000002'] }]));
  const r = await W.trocaConta802(env, P0({ ficha: { nome: 'MARIA APARECIDA DO TESTE' } }), FONE, conta, 'teste'); const L = ords(kv); const j = JSON.parse(kv('portjob:' + CPF) || '{}');
  T('C1 troca com a conta errada → 2 ordens ao robô com o nome da ficha', r === 1 && L.length === 2 && L[0].nome === 'MARIA APARECIDA DO TESTE', { r, L });
  T('C2 a troca continua esperando o New Corban mostrar canceladas (B802)', j.estado === 'pede_conta' && (j.espCanc802 || []).length === 2, j);
  T('C3 com ordem ao robô, não chama gente para a tela', !kv('fila:gente') && /if \(c6\.length && !robo809\) await f2Tela\(/.test(SRC)); }
{ const { env, kv, poe } = mk({}, [pr(980000001, 'awaiting_formalization', 'ASSINADO'), pr(980000002, 'in_progress', 'ANALISE')]); poe('portjob:' + CPF, jobVelho([{ banco: 'C6', propostas: ['980000001', '980000002'] }]));
  const r = await W.trocaConta802(env, P0(), FONE, conta, 'teste'); T('D1 proposta ASSINADA → recusa e NENHUMA ordem de cancelar', typeof r === 'string' && /ASSINADA/.test(r) && !ords(kv).length, { r, L: ords(kv) }); }
{ const { env, kv, poe } = mk({ B809: '0' }, [pr(980000001, 'awaiting_formalization')]); poe('portjob:' + CPF, jobVelho([{ banco: 'C6', propostas: ['980000001'] }]));
  const r = await W.trocaConta802(env, P0(), FONE, conta, 'teste'); T('E1 chave B809 = 0 → sem ordem ao robô (volta à tarefa de tela)', r === 1 && !ords(kv).length, { r }); }
{ // resultado do robô
  const { env, kv } = mk(); await W.cancOrd809(env, ['980000001', '980000002'], 'MARIA DO TESTE', FONE); avisos = [];
  let m = await W.cancRes809(env, [{ id: 'cq_980000001', r: 'ok', d: 'cancelada no C6 (motivo 000001)' }]); let L = ords(kv);
  T('F1 deu certo → marca a ordem como feita, sem aviso', m === 1 && L[0].fim > 0 && L[0].r === 'ok' && !L[1].fim && !avisos.length, { L, avisos });
  m = await W.cancRes809(env, [{ id: 'cq_980000002', r: 'erro', d: 'o nome na tela do C6 não é o do cliente da ordem' }]); L = ords(kv);
  T('F2 não deu → marca o erro (a Stefany é avisada para cancelar à mão)', m === 1 && L[1].r === 'erro' && /avisaNtfy\(env, 'Cancelar no C6 à mão'/.test(SRC), L);
  T('F3 resultado repetido não conta 2 vezes', (await W.cancRes809(env, [{ id: 'cq_980000001', r: 'ok', d: 'x' }])) === 0);
  T('F4 resultado de ordem que não existe é ignorado', (await W.cancRes809(env, [{ id: 'cq_999999999', r: 'ok', d: 'x' }])) === 0); }
T('G1 a fila do robô leva só ordem sem resultado e de até 2 h (desde a B853 passa antes pela conferência de ordem viva)', SRC.includes("filter(x => x && !x.fim && Date.now() - (+x.t || 0) < 2 * 3600000) : []; if (C809.length && b853On(env)) C809 = await cancVale853(env, C809); if (C809.length) FL9.canc = C809.map("));
T('G2 o resultado cq_ é separado dos documentos antes do docRes', /await cancRes809\(env, C809\); \} \} catch \(e809\) \{\}.*?try \{ const V = /.test(SRC));
console.log('B809: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
