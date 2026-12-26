// Teste SEM ENVIO da B993 (engenheiro 26/12, falha 4445): proposta com anexo proibido na nota fica parada na varredura do documento. Dados inventados; mundo do teste_b845.
// uso: TZ=UTC node --no-warnings nuvem/teste_b993.mjs (W8SRC=outra cópia)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let nMod = 0; const carrega = async src => { const arq = '/tmp/worker_b993_teste_' + (nMod++) + '.mjs'; fs.writeFileSync(arq, src.replace('export default {', 'const WORKER993 = {') + '\nexport { docVarre, docRes, docLe, docPoe, le933 };\n'); return await import(arq); };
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
  const logs = () => { let t = ''; for (const [k, v] of KVM) if (/^log:/.test(k)) t += v; return t; };
  return { env, cnt, kv, fila, poeFila, logs };
}
// ordem de anexar que está com o robô há `min` minutos
const ordem = (min, extra = {}) => Object.assign({ id: NUM, t: AGORA - min * MIN, t0: AGORA - min * MIN, n: 0, tAv: 0, canal: 'Zap', ref: FONE, conv: CONV, nome: 'CLIENTE TESTE', banco: 'Quali', num: NUM, tx: 'anexar no Quali o documento na proposta ' + NUM, arqs: [{ u: 'https://s3.zapresponder.com.br/uploads/teste/a.jpg', mime: 'image/jpeg', c: 'zr' }], rb: 1, rbT: 1, oid: NUM + '_o1', ens: 0 }, extra);
const avisou = M => /ANEXAR DOCUMENTO [^\n]*avisei a Stefany/.test(M.logs());

let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const W = await carrega(SRC), um = M => M.fila().find(x => x.num === NUM), nota = (tx, min) => [{ autor: 'comentario', mensagem: { type: 'text', mensagem: tx }, createdAt: new Date(AGORA - min * MIN).toISOString() }];
const proibe = M => W.le933(M.env, nota('⛔ NUVEM: não anexar documento na ' + NUM + ' (repetida).', 60)), tenta = M => /NOVA TENTATIVA|não fez em/.test(M.logs() + JSON.stringify(M.fila())), chamou = M => /AGENTE chamado/.test(M.logs());
const VELHA = () => ordem(40, { rb: 3, rbD: 'o robô não fez em 8 min', tF: AGORA - 40 * MIN, rbR: 5, n: 2, tAv: AGORA - 90 * MIN });
{ const M = mundo(); await proibe(M); M.poeFila([VELHA()]); const a = JSON.stringify(VELHA()); await W.docVarre(M.env); await W.docVarre(M.env); const it = um(M); T('caso real: proibida não tenta, não avisa e não chama', it && it.rb === 3 && it.rbR === 5 && it.n === 2 && !tenta({ logs: M.logs, fila: () => [] }) && !avisou(M) && !chamou(M), [it, M.logs()]); T('registra 1 vez só', M.cnt('b993_proibida') === 1 && +it.p993 > 0, it); }
{ const M = mundo(); await proibe(M); M.poeFila([ordem(20)]); await W.docVarre(M.env); T('ordem proibida parada há 20 min não vira falha do robô', um(M).rb === 1 && !um(M).rbD, um(M));
  await W.le933(M.env, nota('Pode anexar na ' + NUM, 1)); await W.docVarre(M.env); const it = um(M); T('PODE ANEXAR solta e o prazo do robô recomeça', it.rb === 1 && !it.p993 && it.t === AGORA && !it.rbD, it); }
{ const M = mundo(); M.poeFila([VELHA()]); await W.docVarre(M.env); T('sem proibição: tenta de novo como antes', um(M).rb === 1 && um(M).rbR === 6 && !M.cnt('b993_proibida'), um(M)); }
{ const M = mundo(); await W.le933(M.env, nota('não anexar na QUA0000000846', 60)); M.poeFila([VELHA()]); await W.docVarre(M.env); T('proibição de outra proposta não segura esta', um(M).rbR === 6, um(M)); }
{ const M = mundo({ env: { B993: '0' } }); await proibe(M); M.poeFila([VELHA()]); await W.docVarre(M.env); T('B993 = 0: como antes', um(M).rbR === 6, um(M)); }
{ const M = mundo(); await proibe(M); M.poeFila([ordem(40, { t0: AGORA - 200 * 60 * MIN })]); await W.docVarre(M.env); T('passou do prazo de sempre: sai da fila', !um(M), M.fila()); }
console.log('teste_b993: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
