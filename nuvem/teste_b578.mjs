// Teste SEM ENVIO do B578: C6 com a proposta antiga ASSINADA com dado errado (conta) → o link da nova não fica seguro. uso: node --no-warnings nuvem/teste_b578.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2C6Hold, c6AssLt, c6AssTx, f2AntNums };\n';
fs.writeFileSync('/tmp/worker_b578_teste.mjs', src); const W = await import('/tmp/worker_b578_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
const AG = Date.now();
function mundo(o) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)');
  for (const [p, tx, de] of (o.lt || [])) db.prepare('INSERT INTO lt VALUES (?,?,?,?,?,?,?,?,?,?)').run('c6|' + p + '|' + Math.random(), AG - 3600e3, '00000000191', '', '', p, 'C6', 'banco', de || 'C6 Autorizador (proposta apareceu na esteira)', tx);
  const M = { avisos: [], posts: 0 };
  const env = { NC_TOKEN: 'x', B847: '0' /* B847 (Stefany 23/12 19:15): com a conta errada na assinada o link novo não sai mais e a Stefany altera à mão — coberto em teste_b847 (E01 a E11). Aqui fica a regra B578, que continua valendo para os outros dados e com a chave B847 desligada */, C6_AJ_SOLTA: o.desliga ? '0' : '1', KV: { async get() { return null; }, async put() {}, async delete() {} },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: { changes: 1 } }; }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } };
  globalThis.fetch = async (u, init = {}) => { u = String(u); const R = (x, st = 200) => new Response(JSON.stringify(x), { status: st, headers: { 'content-type': 'application/json' } }); if (init.method === 'POST') { M.posts++; M.avisos.push(String(init.body || '').slice(0, 300)); return R({ ok: 1 }); }
    if (u.includes('/proposals?')) return R({ data: (o.nc || []).map(([n, st]) => ({ stage: st, customer: { cpf: '00000000191' }, bank_reference: { proposal_number: n } })) }); return R({}); };
  return { env, M }; }
const P0 = (aj) => ({ fone: '5511900000099', nm: 'Cliente', cpf: '00000000191', banco: 'C6', st: 'slink', proposta: '980599946', libReal: '2.749,99', link: 'https://web.c6consig.com.br/novo', ant: [Object.assign({ proposta: '980599731', banco: 'C6', lib: '2.749,99', t: AG - 3600e3, subst: 1 }, aj ? { aj: 'conta' } : {})] });
T('C01 esteira "AGUARDANDO ENVIO DOC." = assinada', W.c6AssTx('PEN · AGUARDA FORM DIG WEB · AGUARDANDO ENVIO DOC. · CLIENTE'));
T('C02 "NÃO INICIADO" / "AGUARDA SELFIE" = não assinada', !W.c6AssTx('PEN · AGUARDA FORM DIG WEB · NÃO INICIADO · X') && !W.c6AssTx('PEN · AGUARDA FORM DIG WEB · AGUARDA SELFIE · X'));
T('C03 AND/INT = assinada; REP/CAN = não', W.c6AssTx('AND · AG DESBLOQ BNF · CONCLUÍDO · X') && W.c6AssTx('INT ·  · CONCLUÍDO · X') && !W.c6AssTx('REP · REPROVADA ·  · X'));
T('C04 f2AntNums ignora a antiga trocada por correção de dado (aj)', W.f2AntNums(P0(1)).length === 0 && W.f2AntNums(P0(0)).join() === '980599731');
{ const w = mundo({ lt: [['980599731', 'PEN · AGUARDA FORM DIG WEB · AGUARDANDO ENVIO DOC. · CLIENTE']], nc: [['980599731', 'awaiting_formalization']] }); const P = P0(1); const r = await W.f2C6Hold(w.env, P); T('C05 caso de 15/12: antiga assinada na esteira (New Corban ainda pendente) com conta errada → link solto + aviso', r === 'solto' && P.c6Solto && P.ajAv, { r, P }); }
{ const w = mundo({ lt: [['980599731', 'PEN · AGUARDA FORM DIG WEB · NÃO INICIADO · CLIENTE']], nc: [['980599731', 'awaiting_formalization']] }); const P = P0(1); const r = await W.f2C6Hold(w.env, P); T('C06 antiga NÃO assinada → continua seguro (esperando cancelar)', r === 'segura' && !P.c6Solto && !P.ajAv, { r }); }
{ const w = mundo({ lt: [], nc: [['980599731', 'in_progress']] }); const P = P0(1); const r = await W.f2C6Hold(w.env, P); T('C07 esteira sem registro, New Corban já assinada (in_progress) → solto', r === 'solto' && P.c6Solto, { r }); }
{ const w = mundo({ lt: [['980599731', 'PEN · AGUARDA FORM DIG WEB · AGUARDANDO ENVIO DOC. · X']], nc: [['980599731', 'awaiting_formalization']] }); const P = P0(0); const r = await W.f2C6Hold(w.env, P); T('C08 troca de VALOR (sem aj) → regra antiga continua (segura)', r === 'segura' && !P.c6Solto, { r }); }
{ const w = mundo({ desliga: 1, lt: [['980599731', 'PEN · AGUARDA FORM DIG WEB · AGUARDANDO ENVIO DOC. · X']], nc: [['980599731', 'awaiting_formalization']] }); const P = P0(1); const r = await W.f2C6Hold(w.env, P); T('C09 C6_AJ_SOLTA = 0 → como antes (segura)', r === 'segura', { r }); }
console.log('teste_b578: ' + ok + ' certos · ' + er + ' errados');
