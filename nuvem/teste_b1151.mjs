// Teste da B1151 (conserto da conferência dos avisos da portabilidade, B1126: conversa de agora, Dia já avisado antes e troca cancelada fora do "prazo vencido").
// uso depois de publicada: TZ=UTC node --no-warnings nuvem/teste_b1151.mjs
// uso antes de publicar:   python3 tools/deploy/gera_b1151.py --ensaio /tmp/worker_b1151.js && W8SRC=/tmp/worker_b1151.js TZ=UTC node --no-warnings nuvem/teste_b1151.mjs
// código REAL da nuvem, banco e internet de mentira; nomes e números inventados
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, h + 3, mi || 0); let AGORA = BR(2026, 12, 28, 11, 2);
const DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } };
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const ARQ = '/tmp/worker_b1151_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1151 = {') + '\nexport { conf1126, conf1126Monta, conf1126Texto, W1151 };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const F = n => '55119000' + String(n).padStart(5, '0'), f8 = n => F(n).slice(-8), CONV = n => ('0'.repeat(24) + n.toString(16)).slice(-24);
const INI = () => Date.UTC(new DR(AGORA - 3 * 3600000).getUTCFullYear(), new DR(AGORA - 3 * 3600000).getUTCMonth(), new DR(AGORA - 3 * 3600000).getUTCDate()) + 3 * 3600000;
// uma troca do C6 como a régua guarda: p = status da portabilidade, r = status do refin (CIP em 23/12 → 28/12 é o 2º dia útil; a régua já marcou o Dia 2)
const rec = (n, p, r, o = {}) => Object.assign({ id: 1000 + n, refin: 5000 + n, num: '98' + (1000 + n), fone: F(n), nm: 'Cliente' + n, bco: 'Banco Antigo', c6: 1, conv: CONV(n), cria: BR(2026, 12, 22, 9), ass: BR(2026, 12, 22, 9, 30), d0: BR(2026, 12, 22, 9, 40), cip: BR(2026, 12, 23, 12), passo: 2, prox: BR(2026, 12, 29, 10), st: { [1000 + n]: p, [5000 + n]: r } }, o);
const vencida = (n, o = {}) => rec(n, 'AG SALDO', 'AGUARDA SLDO PORT', Object.assign({ cip: BR(2026, 12, 14, 12), d0: BR(2026, 12, 14, 9) }, o));
const monta = (recs, P = {}, LT = {}) => W.conf1126Monta(recs, LT, Object.assign({ ini: INI(), wa: {}, fila: {}, zap: {}, ult: {}, nm: {} }, P), AGORA, true);
const msg = (autor, t, tx) => ({ autor, createdAt: new DR(t).toISOString(), mensagem: { mensagem: tx } });
const DIA2 = '📅 *Dia 2 de 5* · o Banco Antigo tem até *30/12* para liberar o seu contrato\n\nCliente, uma dica: se você mesmo pedir a liberação, ela pode sair antes 😉', DIA1 = '📅 *Dia 1 de 5* · o Banco Antigo tem até *30/12* para liberar o seu contrato\n\nBom dia! O banco já te ligou? Se ligar, lembra da frase';
const ESPERA = 'Oi! Recebi sua mensagem 😊 Já te respondo, tá bom?', AGENTE = 'Bom dia! Olhei as suas trocas agora: ainda sem resposta nova dos bancos.';

// ---------- 1) a conferência em si (sem banco)
{ const hoje10 = BR(2026, 12, 28, 10, 1), d24 = BR(2026, 12, 24, 10, 5);
  let r = monta([vencida(9)]);
  T('prazo vencido leva o número da troca', r.venc.length === 1 && JSON.stringify(r.venc[0].ids) === '["1009"]' && r.fases.venc === 1, r.venc);
  r = monta([vencida(9)], { fech: { 1009: 1 } });
  T('troca cancelada ou paga no New Corban sai do prazo vencido e conta como cancelada', r.venc.length === 0 && r.fases.canc === 1 && !r.fases.venc, { venc: r.venc, fases: r.fases });
  r = monta([vencida(9), vencida(9, { id: 2009, refin: 6009, num: '982009', st: { 2009: 'AG SALDO', 6009: 'AGUARDA SLDO PORT' } })], { fech: { 1009: 1 } });
  T('cliente com 2 trocas vencidas e só 1 cancelada continua na lista, com a que sobrou', r.venc.length === 1 && r.venc[0].n === 1 && JSON.stringify(r.venc[0].ids) === '["2009"]', r.venc);
  r = monta([rec(2, 'AG SALDO', 'AGUARDA SLDO PORT')]);
  T('quem fica sem aviso leva o Dia e o passo da régua', r.sem.length === 1 && r.sem[0].dia === 2 && r.sem[0].ps === 2 && r.antes === 0, r.sem);
  const antes = { [f8(2)]: [{ t: d24, cod: 'nuvem_RPT_1002_1_2026-12-24_x', tx: DIA2.slice(0, 60) }] };
  r = monta([rec(2, 'AG SALDO', 'AGUARDA SLDO PORT')], { b1151: true, wa: antes });
  T('Dia 2 entregue pelo WhatsApp Web em 24/12 → não é falta: sai do previsto e conta em "antes"', r.sem.length === 0 && r.antes === 1 && r.prev === 0 && r.ok === 0, { sem: r.sem, antes: r.antes, prev: r.prev });
  r = monta([rec(2, 'AG SALDO', 'AGUARDA SLDO PORT')], { wa: antes });
  T('… com a chave desligada continua como falta (comportamento da B1126)', r.sem.length === 1 && r.antes === 0 && r.prev === 1, { sem: r.sem.length, antes: r.antes });
  r = monta([rec(2, 'AG SALDO', 'AGUARDA SLDO PORT')], { b1151: true, wa: { [f8(2)]: [{ t: d24, cod: 'nuvem_RPT_1002_0_2026-12-24_x', tx: DIA1.slice(0, 60) }] } });
  T('o que saiu antes foi o Dia 1, não o Dia 2 → continua como falta', r.sem.length === 1 && r.antes === 0, { sem: r.sem.length, antes: r.antes });
  r = monta([rec(2, 'AG SALDO', 'AGUARDA SLDO PORT')], { b1151: true, wa: { [f8(2)]: [{ t: d24, cod: 'nuvem_DESBWA_5002_24_x', tx: 'Olá! Seu empréstimo está aprovado' }] } });
  T('cobrança de desbloqueio de outro dia não vale como o Dia', r.sem.length === 1 && r.antes === 0, { sem: r.sem.length });
  r = monta([rec(3, 'AG SALDO', 'AGUARDA SLDO PORT', { passo: 1, prox: BR(2026, 12, 28, 11, 30) })], { b1151: true, wa: { [f8(3)]: [{ t: d24, cod: 'x', tx: DIA2.slice(0, 60) }] } });
  T('régua que ainda NÃO marcou o Dia continua como "ainda não saiu"', r.sem.length === 1 && r.antes === 0 && /o Dia 2 ainda não saiu/.test(r.sem[0].pq), r.sem);
  r = monta([rec(2, 'AG SALDO', 'AGUARDA SLDO PORT')], { b1151: true, antes: { [F(2)]: d24 } });
  T('Dia achado na conversa em dia anterior → "antes"', r.sem.length === 0 && r.antes === 1, { sem: r.sem.length, antes: r.antes });
  r = monta([rec(2, 'AG SALDO', 'AGUARDA SLDO PORT')], { b1151: true, wa: { [f8(2)]: [{ t: hoje10, cod: 'nuvem_RPT_1002_1_2026-12-28_x', tx: DIA2.slice(0, 60) }] } });
  T('Dia entregue HOJE continua contando como recebeu', r.ok === 1 && r.antes === 0 && r.prev === 1, { ok: r.ok, antes: r.antes });
  r = monta([rec(5, 'AGUARDA REFIN', 'AGUARDA DESBLOQ BNF')], { b1151: true, wa: { [f8(5)]: [{ t: d24, cod: 'x', tx: DIA2.slice(0, 60) }] } });
  T('falta desbloqueio não usa a regra do Dia já avisado', r.sem.length === 1 && r.sem[0].k === 'dbq' && r.antes === 0, r.sem);
  r = monta([rec(2, 'AG SALDO', 'AGUARDA SLDO PORT'), rec(4, 'AG SALDO', 'AGUARDA SLDO PORT')], { b1151: true, wa: antes }); let X = W.conf1126Texto(r, 16);
  T('texto: conta fecha (1 previsto, 0 recebeu, 1 não) e a linha do "antes" aparece', /^1 cliente tem aviso previsto para hoje: 0 receberam, 1 não\./.test(X.det) && /Já tinham recebido o aviso deste dia antes \(o banco mudou a data\): 1\./.test(X.det), X.det);
  r = monta([rec(4, 'AG SALDO', 'AGUARDA SLDO PORT')], { b1151: true }); X = W.conf1126Texto(r, 16);
  T('texto: sem ninguém "antes", a linha não aparece', !/Já tinham recebido/.test(X.det), X.det); }

// ---------- 2) a rotina inteira, com banco e internet de mentira
function mundo(o = {}) { const db = new DatabaseSync(':memory:');
  db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER)");
  const KVM = new Map(), S = { envios: [], lidas: [], chat: [], nc: [] };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', B820: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  globalThis.fetch = async (url, op) => { const u = String(url), m = String((op && op.method) || 'GET'), R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let mm;
    if (/zapresponder/.test(u)) { if ((mm = u.match(/conversations\/chatId\/(\d+)/))) { S.chat.push(mm[1]); const c = (o.atual || {})[mm[1]]; return R(c ? { conversation: { _id: c, sessionId: 'dep-1' } } : {}); }
      if ((mm = u.match(/conversations\/([0-9a-f]{24})\/messages/))) { S.lidas.push(mm[1]); return R({ messages: (o.msgs || {})[mm[1]] || [] }); } if (m === 'POST') { S.envios.push(u); return R({ ok: true }); } return R({}); }
    if ((mm = u.match(/newcorban[^?]*\/proposals\/(\d+)$/)) && m === 'GET') { S.nc.push(mm[1]); const st = (o.nc || {})[mm[1]]; return R(st ? { data: { id: +mm[1], stage: st, bank_reference: {}, proposal: {} } } : { data: [], meta: {} }); }
    if (m !== 'GET') S.envios.push(u); return R({ data: [], meta: {} }); };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || '', poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 60 * 864e5);
  for (const R of (o.recs || [])) poe('rpt:' + R.id, R);
  if (!o.calada) poe('b1151_solta', '1');   /* já conferida e solta: vai à Stefany */
  for (const [n, cod, t, tx] of (o.wa || [])) db.prepare('INSERT INTO lt (k, t, f8, fone, tipo, de, tx) VALUES (?, ?, ?, ?, ?, ?, ?)').run('wa|' + f8(n) + '|' + t + '|x', t, f8(n), F(n), 'mensagem', 'WhatsApp Web do robô · ' + cod, tx || 'texto');
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  return { env, S, kv, kvm: KVM, poe, fila, avisos: () => fila().filter(q => /^AVN_/.test(String(q.h))), cnt: k => db.prepare('SELECT n FROM cnt WHERE k = ?').all(k).reduce((a, x) => a + Number(x.n), 0), conf: h => { try { return JSON.parse(kv('conf1126:' + new DR(AGORA - 3 * 3600000).toISOString().slice(0, 10) + ':' + h) || 'null'); } catch (e) { return null; } } }; }
{ const hoje10 = BR(2026, 12, 28, 10, 1), d24 = BR(2026, 12, 24, 10, 5), ontem = BR(2026, 12, 27, 9, 50);
  // 2 = Dia 2 saiu hoje na conversa NOVA · 5 = falta desbloqueio, agente falou hoje na conversa nova · 20 = só resposta automática nas duas conversas · 30 = sem conversa nova; o Dia 2 saiu em 24/12 na conversa antiga · 31 = Dia 2 em 24/12 pelo WhatsApp Web · 9 = "vencida" que está cancelada · 10 = vencida de verdade
  const base = () => ({ recs: [rec(2, 'AG SALDO', 'AGUARDA SLDO PORT'), rec(5, 'AGUARDA REFIN', 'AGUARDA DESBLOQ BNF'), rec(20, 'AG SALDO', 'AGUARDA SLDO PORT'), rec(30, 'AG SALDO', 'AGUARDA SLDO PORT'), rec(31, 'AG SALDO', 'AGUARDA SLDO PORT'), vencida(9), vencida(10)],
    atual: { [F(2)]: CONV(102), [F(5)]: CONV(105), [F(20)]: CONV(120), [F(30)]: CONV(30) }, nc: { 1009: 'canceled', 1010: 'in_progress' }, wa: [[31, 'nuvem_RPT_1031_1_2026-12-24_x', d24, DIA2]],
    msgs: { [CONV(2)]: [msg('atendente', ontem, AGENTE)], [CONV(102)]: [msg('usuario', hoje10 - 60000, 'Bom dia'), msg('bot', hoje10, DIA2)], [CONV(105)]: [msg('atendente', hoje10, AGENTE)], [CONV(20)]: [msg('bot', ontem, ESPERA)], [CONV(120)]: [msg('bot', hoje10, ESPERA), msg('usuario', hoje10, 'Quero saber do meu empréstimo, por favor me respondam logo')],
      [CONV(30)]: [msg('bot', d24, DIA2), msg('atendente', ontem, AGENTE), msg('comentario', hoje10, 'AGENTE NUVEM — SEM ENVIO: nota interna comprida que não é mensagem ao cliente')] } });
  AGORA = BR(2026, 12, 28, 11, 2); let M = mundo(base()); M.poe('batida_viva', String(AGORA)); let r = await W.conf1126(M.env); let J = M.conf(11);
  T('roda e entrega o resumo', r === 1 && J && J.st === 'feito' && J.ent > 0, { r, st: J && J.st, ent: J && J.ent });
  T('conversa NOVA do cliente: o Dia de hoje e a fala do agente são achados', J && !J.sem.some(x => x.fone === F(2)) && !J.sem.some(x => x.fone === F(5)) && J.n.zap === 2, J && { sem: J.sem.map(x => x.fone), zap: J.n.zap });
  T('só resposta automática e fala do cliente: continua sem aviso', J && J.sem.length === 1 && J.sem[0].fone === F(20), J && J.sem.map(x => x.fone));
  T('Dia já entregue em 24/12 (conversa antiga e WhatsApp Web): 2 em "antes", fora da lista', J && J.n.antes === 2 && J.n.prev === 3 && J.n.ok === 2 && J.n.sem === 1, J && J.n);
  T('vencida que está cancelada no New Corban sai; a viva fica', J && J.venc.length === 1 && J.venc[0].fone === F(10) && J.n.venc === 1 && J.fases.canc === 1, J && { venc: J.venc, fases: J.fases });
  T('o New Corban só é lido para quem deu prazo vencido', M.S.nc.sort().join(',') === '1009,1010', M.S.nc);
  T('procura a conversa pelo telefone só de quem ficou sem prova', M.S.chat.includes(F(2)) && M.S.chat.includes(F(5)) && M.S.chat.includes(F(20)) && M.S.chat.includes(F(30)) && !M.S.chat.includes(F(31)) && !M.S.chat.includes(F(9)), M.S.chat);
  let A = M.avisos(); T('resumo: 1 aviso, com a conta certa, a linha do "antes" e só a vencida viva', A.length === 1 && /3 clientes têm aviso previsto para hoje: 2 receberam, 1 não\./.test(A[0].texto) && /Cliente20 \(11\) 90000-0020/.test(A[0].texto) && !/Cliente2 \(/.test(A[0].texto) && /deste dia antes \(o banco mudou a data\): 2\./.test(A[0].texto) && /Prazo vencido, sem aviso programado:\* Cliente10 /.test(A[0].texto) && !/Cliente9 /.test(A[0].texto), A.map(x => x.texto));
  T('nada vai a cliente: nenhuma ordem de cliente na fila e nenhum envio', M.fila().every(q => /^AVN_/.test(String(q.h))) && M.S.envios.length === 0, { fila: M.fila().map(q => q.h), envios: M.S.envios });
  T('a régua de ninguém muda', JSON.stringify(JSON.parse(M.kv('rpt:1002'))) === JSON.stringify(rec(2, 'AG SALDO', 'AGUARDA SLDO PORT')) && JSON.stringify(JSON.parse(M.kv('rpt:1009'))) === JSON.stringify(vencida(9)));
  // chave desligada: tudo como na B1126
  AGORA = BR(2026, 12, 28, 11, 2); M = mundo(Object.assign(base(), { env: { B1151: '0' } })); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); J = M.conf(11);
  T('B1151 = 0: volta ao de antes (lê só a conversa da régua, não consulta o New Corban, nada em "antes")', r === 1 && J && J.n.sem === 5 && J.n.antes === 0 && J.venc.length === 2 && M.S.chat.length === 0 && M.S.nc.length === 0, J && { n: J.n, venc: J.venc.length, chat: M.S.chat.length, nc: M.S.nc.length });
  // New Corban fora do ar: a vencida fica na lista (na dúvida, aponta)
  AGORA = BR(2026, 12, 28, 11, 2); M = mundo(Object.assign(base(), { nc: {} })); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); J = M.conf(11);
  T('New Corban sem resposta para a troca: continua em prazo vencido', J && J.venc.length === 2, J && J.venc);
  // Zap sem a conversa pelo telefone: cai na conversa guardada na régua, como antes
  AGORA = BR(2026, 12, 28, 11, 2); M = mundo(Object.assign(base(), { atual: {}, msgs: { [CONV(2)]: [msg('bot', hoje10, DIA2)] } })); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); J = M.conf(11);
  T('sem conversa achada pelo telefone: usa a guardada na régua', J && !J.sem.some(x => x.fone === F(2)) && M.S.lidas.includes(CONV(2)), J && J.sem.map(x => x.fone));
  // limite: a busca do Dia antigo nas conversas é para no máximo 6 clientes por rodada
  const muitos = [], ms = {}, at = {}; for (let i = 40; i < 48; i++) { muitos.push(rec(i, 'AG SALDO', 'AGUARDA SLDO PORT')); ms[CONV(i)] = [msg('bot', d24, DIA2)]; at[F(i)] = CONV(i); }
  AGORA = BR(2026, 12, 28, 11, 2); M = mundo({ recs: muitos, msgs: ms, atual: at }); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); J = M.conf(11);
  T('8 clientes com o Dia antigo só na conversa: 6 conferidos e tirados, 2 ficam para a rodada seguinte', J && J.n.antes === 6 && J.n.sem === 2, J && J.n);
  // 16h do mesmo dia: roda de novo com as mesmas regras
  AGORA = BR(2026, 12, 28, 16, 0); M = mundo(base()); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); J = M.conf(16);
  T('16h: mesmas regras', r === 1 && J && J.n.sem === 1 && J.n.antes === 2 && J.venc.length === 1, J && J.n); }
// ---------- 3) rodada calada: até alguém conferir com cliente de verdade, nada vai ao WhatsApp da Stefany
{ const base = (o = {}) => Object.assign({ recs: [rec(20, 'AG SALDO', 'AGUARDA SLDO PORT'), vencida(10)], atual: { [F(20)]: CONV(120) }, nc: { 1010: 'in_progress' }, msgs: { [CONV(120)]: [msg('bot', BR(2026, 12, 28, 10, 1), ESPERA)] }, calada: 1 }, o);
  const logs = M => { const v = [...M.kvm.entries()].filter(([k]) => /^log:pf/.test(k)).map(([, x]) => String(x)).join(' '); return v; };
  AGORA = BR(2026, 12, 28, 16, 0); let M = mundo(base()); M.poe('batida_viva', String(AGORA)); let r = await W.conf1126(M.env), J = M.conf(16);
  T('calada: a rodada é feita e guardada, com o texto pronto, e nada vai à Stefany', r === 0 && J && J.st === 'feito' && J.calada === 1 && J.ent === -1 && J.sem.length === 1 && J.venc.length === 1 && /1 cliente tem aviso previsto/.test(J.det) && M.fila().length === 0 && M.S.envios.length === 0, { r, J, fila: M.fila().length });
  T('calada: o registro diz que foi calada', /RODADA CALADA \(B1151\)/.test(logs(M)), logs(M).slice(-300));
  AGORA += 5 * 60000; r = await W.conf1126(M.env); T('calada: na volta seguinte da mesma hora também não manda', r === 0 && M.fila().length === 0 && M.conf(16).ent === -1);
  M.poe('b1151_solta', '1'); AGORA += 5 * 60000; r = await W.conf1126(M.env); T('soltar no meio da hora não manda a rodada que já foi calada', r === 0 && M.fila().length === 0);
  AGORA = BR(2026, 12, 29, 11, 1); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); J = M.conf(11); T('depois de solta, a rodada seguinte vai à Stefany', r === 1 && J && J.calada === 0 && J.ent > 0 && M.avisos().length === 1, { r, ent: J && J.ent });
  AGORA = BR(2026, 12, 28, 16, 0); M = mundo(base({ env: { B1151_SOLTA: '1' } })); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); T('variável B1151_SOLTA = 1 também solta', r === 1 && M.avisos().length === 1 && M.conf(16).calada === 0);
  AGORA = BR(2026, 12, 28, 16, 0); M = mundo(base({ env: { B1151: '0' } })); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); T('B1151 = 0: volta à B1126, que manda', r === 1 && M.avisos().length === 1 && M.conf(16).calada === 0);
  AGORA = BR(2026, 12, 28, 16, 0); M = mundo(base()); M.poe('batida_viva', String(AGORA)); M.poe('conf1126:2026-12-28:16', { t: AGORA - 11 * 60000, st: 'rodando', vez: 1 }); r = await W.conf1126(M.env); T('a 1ª tentativa morreu no meio: a 2ª também sai calada', r === 0 && M.conf(16).st === 'feito' && M.conf(16).calada === 1 && M.fila().length === 0);
  AGORA = BR(2026, 12, 28, 16, 0); M = mundo({ recs: [], calada: 1 }); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); T('dia sem nada: continua sem mandar', r === 0 && M.fila().length === 0); }
console.log(`B1151: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
