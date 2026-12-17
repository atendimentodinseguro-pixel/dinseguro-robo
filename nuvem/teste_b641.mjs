// Teste SEM ENVIO da B641 (dados da consulta no contato do Zap: tenta de novo quando ainda não há contato, cria na 4ª, número migrado também grava). uso: node --no-warnings nuvem/teste_b641.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { zrCpfContato, cpfctVarre, ZR_CPF_CAMPO, ZR_CT_CAMPOS };\n';
fs.writeFileSync('/tmp/worker_b641_teste.mjs', src); const W = await import('/tmp/worker_b641_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 600)); } };
const CPF = '11144477735', CID = 'c'.repeat(24), NOVO = 'd'.repeat(24);
let FONE_N = 0; const novoFone = () => '55119000' + String(++FONE_N).padStart(5, '0');
// st: { temContato: bool (a conversa liga ao contato), contatos: {id: additionalFields} }
function mk(st, envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)');
  const env = Object.assign({ ZR_API_KEY: 'k', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const ops = [];
  globalThis.fetch = async (url, o) => { const u = String(url); const m = (o && o.method) || 'GET'; let b = {}; try { b = JSON.parse((o && o.body) || '{}'); } catch (e) {}
    if (/conversations\/chatId\//.test(u)) return new Response(JSON.stringify({ conversation: { _id: 'e'.repeat(24), pushName: 'Fulano 😊', contato: st.temContato ? { _id: CID } : { name: 'Fulano' } } }), { status: 200 });
    let mm = u.match(/\/v2\/contacts\/([0-9a-f]{24})$/); if (mm && m === 'GET') { const af = st.contatos[mm[1]]; return new Response(JSON.stringify(af ? { contact: { _id: mm[1], additionalFields: af } } : {}), { status: af ? 200 : 404 }); }
    if (mm && m === 'PUT') { ops.push({ m, id: mm[1], b }); st.contatos[mm[1]] = b.additionalFields; return new Response('{}', { status: 200 }); }
    if (/\/v2\/contacts$/.test(u) && m === 'POST') { ops.push({ m: 'POST', b }); st.contatos[NOVO] = {}; return new Response(JSON.stringify({ id: NOVO }), { status: 201 }); }
    return new Response('{}', { status: 200 }); };
  const lf = k => { try { return JSON.parse((db.prepare('SELECT v FROM kv WHERE k = ?').get('log:' + (k || 'f1')) || {}).v || '[]'); } catch (e) { return []; } };
  const fila = () => db.prepare("SELECT k, v FROM kv WHERE k LIKE 'cpfctq:%'").all();
  const atrasa = () => { for (const r of fila()) { const o = JSON.parse(r.v); o.t -= 11 * 60000; db.prepare('UPDATE kv SET v = ? WHERE k = ?').run(JSON.stringify(o), r.k); } };
  return { env, db, ops, lf, fila, atrasa, st }; }
const extra = { ben: '1234567890', marg: 'R$ 500,00 (17/12, consulta)', idade: '67', ddb: '01/02/2010' };
// 1. contato existe: grava os 5 campos sem apagar os antigos
{ const F = novoFone(); const X = mk({ temContato: true, contatos: { [CID]: { info1: 'já tinha' } } }); const r = await W.zrCpfContato(X.env, F, CPF, 'conv1', 'informado', false, extra);
  const af = X.st.contatos[CID]; T('B641 contato existe → ok', r === 'ok', r); T('grava CPF, benefício, margem, idade e DDB', af[W.ZR_CPF_CAMPO] === CPF && af[W.ZR_CT_CAMPOS.ben] === '1234567890' && /500/.test(af[W.ZR_CT_CAMPOS.marg]) && af[W.ZR_CT_CAMPOS.idade] === '67' && af[W.ZR_CT_CAMPOS.ddb] === '01/02/2010', af); T('não apaga campo antigo', af.info1 === 'já tinha', af); }
// 2. sem contato → guarda e tenta de novo; na volta o contato já ligou → grava
{ const F = novoFone(); const X = mk({ temContato: false, contatos: { [CID]: {} } }); const r = await W.zrCpfContato(X.env, F, CPF, 'conv2', 'informado', false, extra);
  T('B641 sem contato → guarda para tentar de novo', /tento de novo/.test(r) && X.fila().length === 1, { r, f: X.fila() }); T('B641 antes de 10 min não tenta', (await W.cpfctVarre(X.env)) === 0 && X.fila().length === 1);
  X.st.temContato = true; X.atrasa(); await W.cpfctVarre(X.env); T('B641 2ª tentativa com o contato ligado → grava e sai da fila', X.st.contatos[CID][W.ZR_CPF_CAMPO] === CPF && X.fila().length === 0, { c: X.st.contatos, L: X.lf() }); T('B641 registra a tentativa', X.lf().some(l => /B641: 1ª tentativa.*ok/.test(l)), X.lf()); }
// 3. continua sem contato → na 4ª tentativa cria o contato (sem emoji no nome) e grava nele
{ const F = novoFone(); const X = mk({ temContato: false, contatos: {} }); await W.zrCpfContato(X.env, F, CPF, 'conv3', 'informado', false, extra);
  for (let i = 0; i < 3; i++) { X.atrasa(); await W.cpfctVarre(X.env); } T('B641 3 tentativas sem contato → não cria ainda', !X.ops.some(o => o.m === 'POST') && X.fila().length === 1, X.ops);
  X.atrasa(); await W.cpfctVarre(X.env); const p = X.ops.find(o => o.m === 'POST'); T('B641 4ª tentativa → cria o contato com nome e telefone', p && p.b.phone === F && /^Fulano$/.test(p.b.name), X.ops); T('B641 grava os dados no contato criado', X.st.contatos[NOVO] && X.st.contatos[NOVO][W.ZR_CPF_CAMPO] === CPF && X.fila().length === 0, X.st.contatos); }
// 4. ZR_CPFCONT_CRIA = 0 → não cria; desiste na 6ª
{ const F = novoFone(); const X = mk({ temContato: false, contatos: {} }, { ZR_CPFCONT_CRIA: '0' }); await W.zrCpfContato(X.env, F, CPF, 'conv4', 'informado', false, extra); for (let i = 0; i < 6; i++) { X.atrasa(); await W.cpfctVarre(X.env); }
  T('B641 ZR_CPFCONT_CRIA = 0 → não cria contato', !X.ops.some(o => o.m === 'POST'), X.ops); T('B641 desiste na 6ª', X.fila().length === 0 && X.lf().some(l => /6ª tentativa/.test(l)), X.lf()); }
// 5. chave geral
{ const F = novoFone(); const X = mk({ temContato: false, contatos: {} }, { ZR_CPFCONT_RE: '0' }); const r = await W.zrCpfContato(X.env, F, CPF, 'conv5', 'informado', false, extra); T('B641 ZR_CPFCONT_RE = 0 → como antes (desiste)', r === 'sem contato' && X.fila().length === 0, r); }
// 6. conversa do Botmaker com o número migrado para o Zap → grava no contato do Zap
{ const F = novoFone(); const X = mk({ temContato: true, contatos: { [CID]: {} } }); const r = await W.zrCpfContato(X.env, F, CPF, 'bm:ABCDEFGHIJ0123456789', 'informado', false, extra); T('B641 número migrado (bm:) → grava no Zap', r === 'ok' && X.st.contatos[CID][W.ZR_CPF_CAMPO] === CPF, r); }
{ const F = novoFone(); const X = mk({ temContato: true, contatos: { [CID]: {} } }, { BM_ZAP_SID: '0' }); const r = await W.zrCpfContato(X.env, F, CPF, 'bm:ABCDEFGHIJ0123456789', 'informado', false, extra); T('B641 Botmaker NÃO migrado → não mexe no Zap', r === '' && !X.ops.length, r); }
console.log('B641:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
