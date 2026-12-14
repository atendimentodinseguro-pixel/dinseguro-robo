// Teste SEM ENVIO do AG_LINK (B533): link da proposta digitada pelo agente direto no New Corban. uso: node --no-warnings nuvem/teste_aglink.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { agLink, horaBR };\n';
const tmp = '/tmp/worker_aglink_teste.mjs'; fs.writeFileSync(tmp, src);
const W = await import(tmp);
let ok = 0, er = 0; const T = (nome, cond, info) => { if (cond) { ok++; } else { er++; console.log('ERRO:', nome, info === undefined ? '' : JSON.stringify(info).slice(0, 600)); } };
const FONE = '5588900000001', CPF = '12345678909', LINK = 'https://web.c6consig.com.br/TESTE123';
function mundo(opt = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
  if (opt.semPedido !== true) db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(FONE, opt.st || 'zelok', Date.now() - 86400000, JSON.stringify(Object.assign({ st: 'gente', fone: FONE, fEnvio: FONE, sid: 'sess', conv: 'c'.repeat(24), nome: 'Laudicer', nm: 'Laudicer', cpf: CPF, banco: '', lib: '0,00', parc: '0,00', tSim: Date.now() - 3600000 }, opt.P || {})));
  if (opt.job) db.prepare('INSERT INTO kv VALUES (?,?,?)').run('portjob:' + CPF, JSON.stringify({ estado: 'digitando', t0: Date.now() - 600000 }), Date.now() + 864e5);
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
if (W.horaBR() < 8 || W.horaBR() >= 21) { console.log('teste_aglink: fora do horário (8h–21h), o AG_LINK não roda — nada a testar agora'); process.exit(0); }
{ const w = mundo(); const n = await W.agLink(w.env); T('L01 refin do agente com link e sem link na conversa → a nuvem manda o link', n === 1 && w.M.msgs.some(m => m.includes(LINK)) && /proposta está pronta/.test(w.M.msgs[0] || '') && !/60 minutos/.test(w.M.msgs[0] || '') && ['link', 'feito'].includes(st(w)), { n, msgs: w.M.msgs, st: st(w) });
  const n2 = await W.agLink(w.env); T('L02 não manda de novo (trava de 2 min e chave da proposta)', n2 === 0 && w.M.msgs.filter(m => m.includes(LINK)).length === 1); }
{ const w = mundo({ conversa: ['Seu link: ' + LINK] }); const n = await W.agLink(w.env); T('L03 link já na conversa → só anota', n === 0 && !w.M.msgs.length && st(w) === 'zelok', { msgs: w.M.msgs }); }
{ const w = mundo({ min: 3 }); const n = await W.agLink(w.env); T('L04 proposta com menos de 8 min → espera', n === 0 && !w.M.msgs.length); }
{ const w = mundo({ job: 1 }); const n = await W.agLink(w.env); T('L05 troca da própria nuvem em andamento → o link é com ela', n === 0 && !w.M.msgs.length); }
{ const w = mundo({ P: { proposta: '980566659', link: LINK } }); const n = await W.agLink(w.env); T('L06 pedido da nuvem já com esse link → nada', n === 0 && !w.M.msgs.length); }
{ const w = mundo({ semPedido: true }); const n = await W.agLink(w.env); T('L07 sem pedido da nuvem para o CPF → não manda', n === 0 && !w.M.msgs.length); }
{ const w = mundo({ env: { AG_LINK: '0' } }); const n = await W.agLink(w.env); { const w = mundo(); await W.agLink(w.env); T('L09 filtro de data no horário de Brasília (-03:00), sem Z', /-03:00$/.test(w.M.desde || '') && !/Z$/.test(w.M.desde || ''), w.M.desde); }
T('L08 AG_LINK = 0 desliga', n === 0 && !w.M.msgs.length && w.M.nc === 0); }
console.log('teste_aglink: ' + ok + ' certos · ' + er + ' errados');
