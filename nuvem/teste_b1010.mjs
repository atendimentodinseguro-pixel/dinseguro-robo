// Teste da B1010 — o código anterior da ordem do Quali vale enquanto os arquivos são os mesmos. Código REAL, banco e internet de mentira, dados falsos. uso: node --no-warnings nuvem/teste_b1010.mjs [worker]
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.argv[2] || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let nMod = 0; const carrega = async src => { const arq = '/tmp/worker_b1010_teste_' + (nMod++) + '.mjs'; fs.writeFileSync(arq, src.replace('export default {', 'const WORKER845 = {') + '\nexport { docVarre, docRes, docLe, docPoe, velha1010 };\n'); return await import(arq); };
const MIN = 60000, FONE = '5511900000845', CONV = 'aaaaaaaaaaaaaaaaaaaa0845', NUM = 'QUA0000000845', NUM2 = 'QUA0000000846', NC6 = '900000845';
const TELA = 'a tela aberta não é a do contrato ' + NUM + ' — não mexi (tela: contrato aberto; nºs: NOVO QUA0000000111, NOVO QUA0000000222)';

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  globalThis.fetch = async (url) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    // New Corban: a proposta segue PENDENTE (o banco ainda pede o documento)
    if (/newcorban/.test(u)) { const n = (u.match(/search=([A-Z0-9]+)/) || [])[1] || NUM; if (/\/proposals\/\d+/.test(u)) return R({ data: { id: 1, stage: 'in_progress', bank_reference: { proposal_number: n, bank_status: 'PENDENTE', bank_status_description: '88' } } }); return R({ data: [{ id: 1, stage: 'in_progress', bank_reference: { proposal_number: n, bank_status: 'PENDENTE' } }], meta: {} }); }
    return R({ ok: true }); };
  if (o.central !== false) db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('batida_viva', ?, ?)").run(String(AGORA), AGORA + 864e5);
  if (o.viva) for (const [b, min] of Object.entries(o.viva)) db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('doc845_' + b, String(AGORA - min * MIN), AGORA - min * MIN + 3600000);
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v;
  const fila = () => { try { return JSON.parse(kv('doc_pend') || '[]'); } catch (e) { return []; } };
  const poeFila = L => db.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('doc_pend', ?, ?)").run(JSON.stringify(L), AGORA + 7 * 864e5);
  const logs = () => '';
  return { env, cnt, kv, fila, poeFila, logs };
}
const A1 = [{ u: 'https://s3.zapresponder.com.br/uploads/teste/a.jpg', mime: 'image/jpeg', c: 'zr' }], A2 = [{ u: 'https://s3.zapresponder.com.br/uploads/teste/b.jpg', mime: 'image/jpeg', c: 'zr' }];
const ordem = x => Object.assign({ id: NUM, t: AGORA - 30 * MIN, t0: AGORA - 60 * MIN, tF: AGORA - 20 * MIN, n: 1, tAv: AGORA, agF: 1, canal: 'Zap', ref: FONE, conv: CONV, nome: 'TESTE', banco: 'Quali', num: NUM, tx: 'anexar', arqs: A1, rb: 3, rbR: 1, rbT: 1, rbD: 'o robô não fez em 8 min', oid: NUM + '_o1', ens: 0 }, x);
let ok = 0, bad = 0; const T = (n, c, i) => { if (c) ok++; else { bad++; console.log('ERRO: ' + n, JSON.stringify(i)); } };
if (!SRC.includes('velha1010')) { console.log('versão sem a B1010: 1 errado'); process.exit(1); }
const W = await carrega(SRC), V = NUM + '_o1';
{ const M = mundo(); M.poeFila([ordem()]); await W.docVarre(M.env); let i = M.fila()[0]; T('a nova tentativa troca o código e guarda o anterior', i.rb === 1 && i.oid !== V && (i.oidV || []).some(z => z.o === V), i);
  T('o código anterior acha a ordem', W.velha1010(M.env, M.fila(), V)?.num === NUM); T('código desconhecido não acha', !W.velha1010(M.env, M.fila(), NUM + '_zz') && !W.velha1010(M.env, M.fila(), ''));
  T('B1010 = 0: não acha', !W.velha1010({ B1010: '0' }, M.fila(), V)); T('arquivos trocados: não acha', !W.velha1010(M.env, [{ ...i, arqs: A2 }], V)); T('já anexado: não acha', !W.velha1010(M.env, [{ ...i, rb: 2 }], V));
  await W.docRes(M.env, [{ id: V, r: 'erro', d: 'tela' }]); T('erro da ordem velha é ignorado', M.fila()[0].rb === 1, M.fila()[0]);
  await W.docRes(M.env, [{ id: V, r: 'ok', d: 'anexado' }]); T('"anexei" da ordem velha vale', M.fila()[0].rb === 2 && M.cnt('b1010_velha') === 1, M.fila()[0]); }
{ const M = mundo({ env: { B1010: '0' } }); M.poeFila([ordem()]); await W.docVarre(M.env); await W.docRes(M.env, [{ id: V, r: 'ok', d: 'anexado' }]); T('desligada: como era', M.fila()[0].rb === 1, M.fila()[0]); }
{ const M = mundo(); M.poeFila([ordem({ rb: 1, t: AGORA - MIN })]); await W.docRes(M.env, [{ id: V, r: 'ok', d: 'anexado' }]); T('código atual: como sempre', M.fila()[0].rb === 2 && !M.cnt('b1010_velha'), M.fila()[0]); }
{ const M = mundo(), L = []; for (let n = 0; n < 12; n++) L.push({ o: 'x' + n, s: 'a.jpg' }); M.poeFila([ordem({ oidV: L })]); await W.docVarre(M.env); T('guarda no máximo 8 códigos', M.fila()[0].oidV.length === 8, M.fila()[0].oidV); }
console.log('B1010: ' + ok + ' certos · ' + bad + ' errados'); process.exit(bad ? 1 : 0);
