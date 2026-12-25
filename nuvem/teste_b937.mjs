// Teste da B937 (plantão do engenheiro 25/12, rodada das 14:53): a AG_LINK (B536) mandava por cima o link da troca da própria nuvem
// quando o registro da troca tinha nascido há mais de 24 h (cliente que já tinha trocado antes). Dados inventados. Sem envio.
// uso: node --no-warnings nuvem/teste_b937.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs'; import os from 'node:os';
// hora fixa: 11:30 em Brasília
const DR = Date; const T0 = DR.UTC(2026, 11, 23, 14, 30, 0); class DF extends DR { constructor(...a) { if (a.length) super(...a); else super(T0); } static now() { return T0; } } globalThis.Date = DF;
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { agLink, horaBR };\n';
const tmp = os.tmpdir() + '/worker_b937_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src);
const W = await import(tmp);
let ok = 0, er = 0; const T = (nome, cond, info) => { if (cond) { ok++; } else { er++; console.log('ERRO:', nome, info === undefined ? '' : JSON.stringify(info).slice(0, 600)); } };
const FONE = '5588900000001', CPF = '12345678909', LINK = 'https://web.c6consig.com.br/TESTE123';
function mundo(opt = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  if (opt.semPedido !== true) db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(FONE, opt.st || 'zelok', Date.now() - 86400000, JSON.stringify(Object.assign({ st: 'gente', fone: FONE, fEnvio: FONE, sid: 'sess', conv: 'c'.repeat(24), nome: 'Laudicer', nm: 'Laudicer', cpf: CPF, banco: '', lib: '0,00', parc: '0,00', tSim: Date.now() - 3600000 }, opt.P || {})));
  if (opt.job) db.prepare('INSERT INTO kv VALUES (?,?,?)').run('portjob:' + CPF, JSON.stringify(opt.job === 1 ? { estado: 'digitando', t0: Date.now() - 600000 } : opt.job), Date.now() + 864e5);
  const M = { msgs: [], etq: [], notas: 0, nc: 0 }; const kv = new Map();
  const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', AG_URL: '', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, opt.env || {});
  const criada = new Date(Date.now() - (opt.min === undefined ? 15 : opt.min) * 60000 - 3 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
  const prop = (num, link, extra) => Object.assign({ id: 900 + M.nc, stage: 'awaiting_formalization', customer: { cpf: CPF, name: 'MARIA LAUDICER', phones: [] }, proposal: { bank: { name: 'Banco C6' }, product: { name: 'Refin da Port' }, table_name: 'Tx1,850 Normal-Web-RfnP', released_amount: 249.49, installment_amount: 88, term: 108 }, bank_reference: { proposal_number: num, formalization_link: link, bank_status: 'PENDENTE FORMALIZACAO' }, dates: { created_at: criada } }, extra || {});
  const L = opt.props || [prop('980566657', null), prop('980566659', LINK)];
  globalThis.fetch = async (u, init = {}) => { u = String(u); let body = null; try { body = init.body ? JSON.parse(init.body) : null; } catch (e) {}
    const R = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json' } });
    if (/\/proposals\?per_page=100&updated_since=/.test(u)) { M.nc++; M.desde = decodeURIComponent(u.split('updated_since=')[1] || ''); return R({ data: L, meta: { next_cursor: null } }); }
    if (/\/proposals\/\d+/.test(u)) return R({ data: L[L.length - 1] });
    if (/\/api\/v2\/conversations\/chatId\//.test(u)) return R({ conversation: { _id: 'c'.repeat(24), sessionId: 'sess', etiquetas: [], stageId: '' } });
    if (/\/api\/v2\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: (opt.conversa || []).map((t, i) => ({ _id: String(i), createdAt: new Date().toISOString(), mensagem: { mensagem: t }, origem: 'atendente' })) });
    if (/\/api\/whatsapp\/message\//.test(u)) { if (body) M.msgs.push(String(body.message || '').replace(/⁣/g, '').trim()); return R({ ok: 1 }); }
    if (/\/api\/vincular_etiquetas/.test(u)) { M.etq.push(...(body.labels_to_add || [])); return R({ ok: 1 }); }
    if (/\/comment$/.test(u)) { M.notas++; return R({ ok: 1 }); }
    return R({});
  };
  return { env, M, db, kv };
}
const st = (w) => (w.db.prepare('SELECT st FROM f2 WHERE fone = ?').get(FONE) || {}).st;
const BASE = !/B937/.test(src); const DIA = 86400000, MIN = 60000; const N = '980566659', N0 = '980566657';
const J = (o = {}, op = {}) => Object.assign({ estado: 'enviado', t0: T0 - 2 * DIA, tDig: T0 - 15 * MIN, tEnviou: T0 - 1 * MIN, ops: [Object.assign({ banco: 'C6', t: T0 - 16 * MIN, propostas: [N0, N], link: LINK }, op)] }, o);
const roda = async (job, o = {}) => { const w = mundo(Object.assign({ job }, o)); const n = await W.agLink(w.env); const c = () => { const r = w.db.prepare("SELECT SUM(n) AS n FROM cnt WHERE k = 'b937_segurou'").get(); return (r && Number(r.n)) || 0; }; const lg = () => String(w.kv.get('log:f2') || ''); return { w, n, manda: w.M.msgs.filter(m => m.includes(LINK)).length, c, lg }; };
const nada = r => r.n === 0 && r.manda === 0; const manda = r => r.n === 1 && r.manda === 1;
let r = await roda(J());
if (BASE) { T('BASE: o código de antes manda o link por cima (caso real)', manda(r), { n: r.n, m: r.w.M.msgs }); r = await roda(J({ estado: 'digitado', tEnviou: undefined })); T('BASE: idem com a troca ainda por mandar', manda(r)); }
else {
  T('1.01 caso real: registro de 2 dias reusado, link já mandado pela troca → não manda', nada(r), { n: r.n, m: r.w.M.msgs });
  T('1.02 contador e linha', r.c() === 1 && (r.lg().match(/B937: a proposta 980566659 é da troca da própria nuvem \(enviado\)/g) || []).length === 1, { c: r.c(), l: r.lg().slice(0, 300) });
  T('1.03 não marca a proposta como resolvida nem mexe no pedido', !r.w.db.prepare('SELECT v FROM kv WHERE k = ?').get('aglk_' + N) && st(r.w) === 'zelok');
  r.w.db.prepare("DELETE FROM kv WHERE k = 'aglink_t'").run(); r.w.kv.delete('aglink_t'); await W.agLink(r.w.env, 1); T('1.04 volta seguinte: não manda e não repete a linha', r.w.M.msgs.length === 0 && r.c() === 1, r.c());
  for (const e of ['digitando', 'digitado', 'link']) { r = await roda(J({ estado: e, tEnviou: undefined })); T('1.05 troca em "' + e + '" sem marca de envio (ela mesma vai mandar) → não manda', nada(r), r.n); }
  // continua mandando
  r = await roda(J({ estado: 'link', tEnviou: T0 - 3 * DIA })); T('2.01 marca de envio VELHA (a troca não mandaria) → a AG_LINK entrega', manda(r), r.n);
  r = await roda(J({ tEnviou: T0 - 3 * DIA })); T('2.02 "enviado" de antes desta digitação → a AG_LINK entrega', manda(r), r.n);
  r = await roda(J({}, { propostas: ['980000001', '980000002'] })); T('2.03 proposta que NÃO é da troca (o agente digitou) → manda', manda(r), r.n);
  r = await roda(J({}, { erro: 'recusada' })); T('2.04 a operação da troca deu erro → manda', manda(r), r.n);
  for (const e of ['erro', 'fim', 'recusou', 'link_manual', 'sem_link']) { r = await roda(J({ estado: e, tEnviou: undefined })); T('2.05 registro velho em "' + e + '" → como antes (manda)', manda(r), r.n); }
  r = await roda(J({ ops: undefined })); T('2.06 registro velho sem operações → manda', manda(r), r.n);
  r = await roda(null); T('2.07 sem registro de troca → manda', manda(r), r.n);
  r = await roda(J(), { env: { B937: '0' } }); T('2.08 B937 = 0 → como antes (manda)', manda(r) && r.c() === 0, r.n);
  // regra antiga intacta
  r = await roda(J({ t0: T0 - 10 * MIN }, { propostas: [] })); T('3.01 registro com menos de 24 h → não manda, sem linha nova', nada(r) && r.c() === 0, r.n);
  r = await roda(J({ t0: T0 - 10 * MIN, estado: 'erro' })); T('3.02 registro novo com erro → manda', manda(r), r.n);
}
try { fs.unlinkSync(tmp); } catch (e) {}
console.log(`teste_b937${BASE ? ' (cópia de ANTES)' : ''}: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
