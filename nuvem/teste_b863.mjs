// Teste SEM ENVIO do B863 (engenheiro 23/12). uso: node --no-warnings nuvem/teste_b863.mjs  (W8SRC=outra cópia). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { WORKER8, agFechaDesf, portSegNota, aumOfereceP, falhaTxt, FALHA_RE, log, f2Db, agPedido8 };\n';
const nomePed = (/async function (\w+)\([^)]*\) \{(?:(?!\nasync function)[\s\S])*?const nao = async porque/.exec(src) || [])[1];
const tmp = '/tmp/worker_b863_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src.replace('agPedido8', nomePed + ' as agPedido8')); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const FONE = '5511900005555', CPF = '11122233344', CV = 'a'.repeat(24);
function mundo(o = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT); CREATE TABLE zv (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0);');
  const kv = new Map(), ch = []; const env = Object.assign({ ZR_API_KEY: 'x', NC_TOKEN: 'y', SEGREDO_URL: 'seg', PORT_NOTA_MS: '1', AG_URL: '',
    KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, String(v)); }, async delete(k) { kv.delete(k); }, async list() { return { keys: [] }; } },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return q; } } }, o.env || {});
  const J = (j, st = 200) => new Response(JSON.stringify(j), { status: st, headers: { 'content-type': 'application/json' } });
  globalThis.fetch = async (u, i) => { u = String(u); ch.push(u); if (/\/messages/.test(u)) return o.msgsErro ? J({}, 500) : J({ messages: o.msgs || [] });
    if (/chatId\/\d+\?includeClosed=true/.test(u)) return o.fechada ? J({ conversation: o.fechada }) : J({}, 404);
    if (/chatId\//.test(u)) return o.aberta ? J({ conversation: o.aberta }) : J({}, 404);
    if (/simulate-margin/.test(u)) return J(o.sim || { message: 'erro' }, 422);
    if (/\/proposals/.test(u)) return J({ data: o.props || [] }); return J({}); };
  return { env, db, kv, ch, log: k => JSON.parse(kv.get('log:' + k) || '[]').join('\n'), fechou: () => ch.some(u => /conversa\/encerrar/.test(u)) };
}
/* 1. fechamento automático */
const TX = 'Seu extrato mostra a margem toda usada, então o empréstimo novo não dá. A troca eu continuo vendo pra você';
const msgN = tx => [{ _id: '1', autor: 'atendente', type: 'text', mensagem: tx, message: tx, text: tx, content: tx, createdAt: new Date(Date.now() - 5 * 60000).toISOString() }];
async function fecha({ job, oferta, env, tx } = {}) { const m = mundo({ env, msgs: msgN(tx || TX) }); await W.f2Db(m.env); m.db.prepare('INSERT INTO ag VALUES (?,?,?)').run(FONE, Date.now() - 5 * 60000, CV);
  const P = { fone: FONE, cpf: CPF, st: 'gente' }; if (oferta) P.oferta = { quer: [2], tQuer: Date.now() - oferta }; m.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?,?,?,?)').run(FONE, 'gente', Date.now(), JSON.stringify(P));
  if (job) m.db.prepare('INSERT OR REPLACE INTO kv VALUES (?,?,?)').run('portjob:' + CPF, JSON.stringify({ estado: job, t0: Date.now() - 3600000 }), Date.now() + 1e9); await W.agFechaDesf(m.env, Date.now()); return m; }
{ let m = await fecha({ job: 'extrato' }); T('troca viva: não fecha', !m.fechou()); T('troca viva: registro', /B863: .*troca em andamento \(extrato\)/.test(m.log('f2')), m.log('f2')); T('troca viva: sem etiqueta', !m.ch.some(u => /vincular_etiquetas/.test(u)));
  m = await fecha({ oferta: 3600000 }); T('oferta escolhida: não fecha', !m.fechou());
  m = await fecha({}); T('sem negócio: fecha como antes', m.fechou(), m.ch);
  m = await fecha({ job: 'fim' }); T('troca encerrada: fecha', m.fechou());
  m = await fecha({ job: 'extrato', env: { B863: '0' } }); T('B863=0: fecha como antes', m.fechou());
  m = await fecha({ job: 'extrato', tx: 'Não encontrei benefício do INSS ativo no seu CPF' }); T('sem benefício: não muda', m.fechou()); }
/* 2. notas com a conversa fechada */
const nota = [{ _id: '2', autor: 'comentario', type: 'text', mensagem: { type: 'text', mensagem: '🧑‍💻 AGENTE NUVEM 10:00 — ⛔ NUVEM: não digitar a troca antes do sim' }, createdAt: new Date().toISOString() }];
const job = () => ({ fone: FONE, t0: Date.now() - 3600000 });
{ let m = mundo({ msgs: nota, fechada: { _id: CV, chatId: FONE } }); T('fechada: nota segura', /manda não digitar/.test(await W.portSegNota(m.env, job())));
  m = mundo({ msgs: nota, aberta: { _id: CV, chatId: FONE } }); T('aberta: como antes', /manda não digitar/.test(await W.portSegNota(m.env, job()))); T('aberta: não busca fechada', !m.ch.some(u => /includeClosed/.test(u)));
  m = mundo({ msgs: nota, fechada: { _id: CV, chatId: '5511988887777' } }); T('outro telefone não vale', (await W.portSegNota(m.env, job())) === '' && /não consegui ler/.test(m.log('f2')));
  m = mundo({ msgs: [], fechada: { _id: CV, chatId: FONE } }); T('sem ordem: segue sem falha', (await W.portSegNota(m.env, job())) === '' && !/não consegui/.test(m.log('f2')));
  m = mundo({ msgs: nota, fechada: { _id: CV, chatId: FONE }, env: { B863: '0' } }); T('B863=0: não lê fechada', (await W.portSegNota(m.env, job())) === ''); }
/* 3. falhas falsas */
const f = (l, env = {}) => W.FALHA_RE.test(W.falhaTxt(env, l));
const L1 = '1111 AUMENTO: FACTA recusou 108x (Prazo de 108 meses não disponível. Prazos ofertados: 60, 96. · Pr) → simulo de novo em 96x', L2 = '1111 FC_RETENTA: alguém já respondeu o cliente depois da consulta que falhou → a nuvem não consulta de novo', L3 = '1111 AUMENTO: pedido do agente (B676): entra pela conta, mas a simulação do banco não deu oferta → sem margem de sempre · QUALIBANK: simulação recusada: CPF impedido de operar | POLITICA INTERNA - CPF IMPEDIDO DE OPERAR';
for (const [n, l] of [['prazo', L1], ['retenta', L2], ['impedido', L3]]) { T(n + ': não é falha', !f(l)); T(n + ': B863=0 volta', f(l, { B863: '0', B872: '0' })); }   /* B872 (24/12): a recusa do banco por política também deixou de ser falha pela B872; para voltar ao de antes desligam-se as duas */
T('banco sem oferta de verdade segue falha', f('1111 AUMENTO: x: entra pela conta, mas a simulação do banco não deu oferta → sem margem de sempre · FACTA: HTTP 500'));
T('FC_RETENTA erro segue falha', f('1111 FC_RETENTA trata falhou')); T('não ler notas segue falha', f('1111 PORT_NOTA: não consegui ler as notas'));
T('pedido devolvido por passageiro segue falha', f('1111 agente pediu "OFERTA AUMENTO" → a nuvem NÃO fez: o aumento não saiu — a simulação do banco falhou: HTTP 500 — ver log:aum'));
T('pedido devolvido pelo banco não é falha', !f('1111 agente pediu "OFERTA AUMENTO" → a nuvem NÃO fez: o aumento não saiu — sem oferta do banco: QUALIBANK: recusou — ver log:aum'));
/* 4. motivo do aumento */
{ const m = mundo({}); const mo = {}; const P = { fone: FONE, cpf: CPF, idade: 90, esp: '32', ficha: { renda: 3000 } }; const r = await W.aumOfereceP(m.env, P, 0, 't', null, false, mo); T('regra: motivo devolvido', !r && mo.q === 'regra' && !!mo.m, mo);
  const m2 = mundo({}); T('sem o objeto: não quebra', (await W.aumOfereceP(m2.env, P, 0, 't', null, false)) === false); T('sem o objeto: sem erro no log', !/AUMENTO oferta/.test(m2.log('erro')), m2.log('erro')); }
{ const m = mundo({ sim: { message: 'CPF IMPEDIDO DE OPERAR' } }); const mo = {}; const P = { fone: FONE, cpf: CPF, idade: 66, esp: '41', ficha: { renda: 3000, beneficio: '1234567890', nascimento: '01/01/1960', nome: 'MARIA TESTE' } }; const r = await W.aumOfereceP(m.env, P, 0, 't', null, false, mo); T('banco: motivo devolvido', !r && /^(banco|passageiro)$/.test(mo.q), [mo, m.log('erro'), m.log('f2')]); }
console.log(`${ok} certos, ${er} errados`); process.exit(er ? 1 : 0);
