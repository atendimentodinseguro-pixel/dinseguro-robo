// Teste da B1126 (conferência diária dos avisos da portabilidade, 1º passo: só aponta).
// uso: TZ=UTC node --no-warnings nuvem/teste_b1126.mjs   · código REAL da nuvem, banco e internet de mentira; nomes e números inventados
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, h + 3, mi || 0); let AGORA = BR(2026, 12, 28, 11, 2);
const DR = Date; globalThis.Date = class extends DR { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } };
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const ARQ = '/tmp/worker_b1126_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1126 = {') + '\nexport { conf1126, conf1126Monta, conf1126Texto, conf1126Hora, conf1126Vale, conf1126Fase, pfFase, W1126 };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const F = n => '55119000' + String(n).padStart(5, '0'), f8 = n => F(n).slice(-8), CONV = n => ('0'.repeat(24) + n.toString(16)).slice(-24);
const INI = () => Date.UTC(new DR(AGORA - 3 * 3600000).getUTCFullYear(), new DR(AGORA - 3 * 3600000).getUTCMonth(), new DR(AGORA - 3 * 3600000).getUTCDate()) + 3 * 3600000;
// uma troca do C6 como a régua guarda: p = status da portabilidade, r = status do refin
const rec = (n, p, r, o = {}) => Object.assign({ id: 1000 + n, refin: 5000 + n, num: '98' + (1000 + n), fone: F(n), nm: 'Cliente' + n, bco: 'Banco Antigo', c6: 1, conv: CONV(n), cria: BR(2026, 12, 22, 9), ass: BR(2026, 12, 22, 9, 30), d0: BR(2026, 12, 22, 9, 40), cip: BR(2026, 12, 23, 12), passo: 2, prox: BR(2026, 12, 29, 10), st: { [1000 + n]: p, [5000 + n]: r } }, o);
const wa = (n, cod, t) => ({ t, cod });
const monta = (recs, P = {}, LT = {}) => W.conf1126Monta(recs, LT, Object.assign({ ini: INI(), wa: {}, fila: {}, zap: {}, ult: {}, nm: {} }, P), AGORA, true);

// ---------- 1) a conferência em si (sem banco)
{ const hoje10 = BR(2026, 12, 28, 10, 1), ontem = BR(2026, 12, 27, 9, 50);
  T('fase: AG SALDO com a CIP em 23/12 é o 2º dia útil em 28/12', W.pfFase(rec(1, 'AG SALDO', 'AGUARDA SLDO PORT'), AGORA, [], true) === 'd2', W.pfFase(rec(1, 'AG SALDO', 'AGUARDA SLDO PORT'), AGORA, [], true));
  let r = monta([rec(1, 'AG SALDO', 'AGUARDA SLDO PORT')], { wa: { [f8(1)]: [wa(1, 'nuvem_RPT_1001_2_2026-12-28_abc', hoje10)] } });
  T('Dia entregue pela fila do WhatsApp Web → recebeu', r.prev === 1 && r.ok === 1 && r.sem.length === 0, r);
  r = monta([rec(2, 'AG SALDO', 'AGUARDA SLDO PORT')]);
  T('Dia marcado como enviado e sem entrega → sem aviso, com o porquê', r.prev === 1 && r.ok === 0 && r.sem.length === 1 && r.sem[0].k === 'd2' && /marcou o Dia 2 como enviado, mas não achei a entrega/.test(r.sem[0].pq), r.sem);
  r = monta([rec(2, 'AG SALDO', 'AGUARDA SLDO PORT')], { fila: { [f8(2)]: hoje10 } });
  T('… com a mensagem parada na fila → diz desde que horas', /parada na fila do WhatsApp Web desde 10:01/.test(r.sem[0].pq), r.sem);
  r = monta([rec(3, 'AG SALDO', 'AGUARDA SLDO PORT', { passo: 1, prox: BR(2026, 12, 28, 11, 30) })]);
  T('Dia ainda não mandado → diz a que horas a régua tenta', /o Dia 2 ainda não saiu \(a régua tenta às 11:30\)/.test(r.sem[0].pq), r.sem);
  r = monta([rec(4, 'AGUARDA REFIN', 'AGUARDA DESBLOQ BNF')], { wa: { [f8(4)]: [wa(4, 'nuvem_DESBWA_5004_28_x', hoje10)] } });
  T('falta desbloqueio com a cobrança de hoje → recebeu', r.prev === 1 && r.ok === 1, r);
  r = monta([rec(5, 'AGUARDA REFIN', 'AGUARDA DESBLOQ BNF')], { wa: { [f8(5)]: [wa(5, 'nuvem_NASSWA_5005_28_x', hoje10), wa(5, 'nuvem_DESBWA_5005_27_x', ontem)] } });
  T('falta desbloqueio só com mensagem de "não assinou" hoje → sem aviso; mostra o último', r.ok === 0 && r.sem.length === 1 && r.sem[0].k === 'dbq' && /sem cobrança do desbloqueio hoje/.test(r.sem[0].pq) && r.sem[0].ult === ontem, r.sem);
  r = monta([rec(6, 'AG SALDO + ANUENCIA', 'AGUARDA SLDO PORT')]);
  T('falta anuência sem nada hoje → sem aviso', r.sem.length === 1 && r.sem[0].k === 'anu' && /sem cobrança da anuência hoje/.test(r.sem[0].pq), r.sem);
  r = monta([rec(6, 'AG SALDO + ANUENCIA', 'AGUARDA SLDO PORT')], { wa: { [f8(6)]: [wa(6, 'nuvem_ANUWA_1006_28_x', hoje10)] } });
  T('falta anuência com a cobrança de hoje → recebeu', r.ok === 1, r);
  r = monta([rec(7, 'AG SALDO', 'AGUARDA SLDO PORT', { fim: 'cliente falou de oferta/desistência' })]);
  T('régua encerrada por oferta → conta como parada, não como aviso previsto', r.prev === 0 && r.risco === 1 && r.sem.length === 0, r);
  r = monta([rec(8, 'AG SALDO', 'AGUARDA SLDO PORT', { pz893: BR(2026, 12, 27, 15) })]);
  T('régua em pausa por oferta → conta como parada', r.prev === 0 && r.risco === 1, r);
  r = monta([rec(9, 'AG SALDO', 'AGUARDA SLDO PORT', { cip: BR(2026, 12, 14, 12), d0: BR(2026, 12, 14, 9) })]);
  T('prazo dos 5 dias úteis vencido → lista à parte, com a data', r.prev === 0 && r.venc.length === 1 && new DR(r.venc[0].fimP - 3 * 3600000).toISOString().slice(5, 10) === '12-21', r.venc);
  r = monta([rec(10, 'AG SALDO', 'AGUARDA SLDO PORT')], { nm: { [f8(10)]: 1 } });
  T('cliente da lista de não mexer → só contado', r.prev === 0 && r.naoMexer === 1 && r.sem.length === 0, r);
  r = monta([rec(11, 'AG SALDO', 'AGUARDA SLDO PORT')], { zap: { [F(11)]: hoje10 } });
  T('mensagem nossa de hoje na conversa do Zap → recebeu', r.ok === 1, r);
  r = monta([rec(12, 'AG SALDO', 'AGUARDA SLDO PORT')], { wa: { [f8(12)]: [wa(12, 'nuvem_ANUWA_1012_28_x', hoje10), wa(12, 'nuvem_FUPMWA_1012_28_x', hoje10)] } });
  T('cobrança de outra fase não vale como o aviso do Dia', r.ok === 0 && r.sem.length === 1, r);
  r = monta([rec(13, 'AG SALDO', 'AGUARDA SLDO PORT')], { wa: { [f8(13)]: [wa(13, 'nuvem_AVN_AG949_x', hoje10)] } });
  T('mensagem do agente pela fila do WhatsApp Web vale', r.ok === 1, r);
  r = monta([rec(14, 'AG SALDO', 'AGUARDA SLDO PORT', { fim: 'régua completa (Dia 5)', cip: BR(2026, 12, 21, 12) })], {}, { 981014: [{ de: 'banco New Corban · status do banco', tx: 'AGUARDA DESBLOQ BNF' }] });
  T('régua já terminada e o banco pedindo desbloqueio → sem aviso, com o porquê', r.sem.length === 1 && r.sem[0].k === 'dbq' && /já terminou e não avisa mais/.test(r.sem[0].pq), r);
  r = monta([rec(15, 'AG SALDO', 'AGUARDA SLDO PORT'), rec(15, 'AGUARDA REFIN', 'AGUARDA DESBLOQ BNF', { id: 2015, refin: 6015, num: '982015', st: { 2015: 'AGUARDA REFIN', 6015: 'AGUARDA DESBLOQ BNF' } })], { wa: { [f8(15)]: [wa(15, 'nuvem_RPT_1015_2_x', hoje10)] } });
  T('cliente com 2 trocas conta 1 vez; vale a fase mais urgente', r.cli === 1 && r.prev === 1 && r.ok === 1, r);
  r = monta([rec(16, 'AGUARDA RETORNO CIP', 'AGUARDA FINALIZACAO PORTABILIDADE', { c6: 0, cip: 0, ret: BR(2026, 12, 31, 10) })]);
  T('FACTA com a data que o banco informou (31/12) → 2º dia útil hoje', r.prev === 1 && r.sem.length === 1 && r.sem[0].k === 'd2', r);
  r = monta([rec(21, '261', '52', { c6: 0, cip: 0, ret: BR(2026, 12, 31, 10), num: 'QUA21' })], {}, { QUA21: [{ de: 'banco New Corban · observação do banco', tx: 'Aguardando Retorno da CIP - Anuência Confirmada' }, { de: 'banco New Corban · observação do banco', tx: 'Anuência da Portabilidade - Anuência confirmada pelo beneficiário' }] });
  T('Qualibank com "Anuência Confirmada": não é falta de anuência, é o Dia da contagem', r.prev === 1 && r.sem.length === 1 && r.sem[0].k === 'd2', r);
  r = monta([rec(22, 'ENVIAR PEDIDO DE ANUÊNCIA', 'AGUARDA FINALIZACAO PORTABILIDADE', { c6: 0, cip: 0, ret: 0 })]);
  T('FACTA em "ENVIAR PEDIDO DE ANUÊNCIA": pendência do banco, sem aviso previsto ao cliente', r.prev === 0 && r.sem.length === 0 && r.fases.envio === 1, r);
  r = monta([rec(17, 'AG SALDO', 'AGUARDA SLDO PORT', { pago: AGORA }), rec(18, 'REPROVADA', 'REPROVADA', { fim: 'proposta 1018 REPROVADA' }), rec(19, 'AGUARDA REFIN', 'AGUARDA FORM DIG WEB', { na815: AGORA })]);
  T('paga, reprovada e não assinada não têm aviso previsto', r.prev === 0 && r.sem.length === 0 && r.venc.length === 0, r);
  // sábado: o Dia da CIP não é devido, o desbloqueio é
  AGORA = BR(2026, 12, 26, 11, 2); r = monta([rec(1, 'AG SALDO', 'AGUARDA SLDO PORT'), rec(4, 'AGUARDA REFIN', 'AGUARDA DESBLOQ BNF')]);
  T('sábado: só o desbloqueio tem aviso previsto', r.prev === 1 && r.sem.length === 1 && r.sem[0].k === 'dbq', r); AGORA = BR(2026, 12, 28, 11, 2);
  // texto
  const muitos = []; for (let i = 30; i < 44; i++) muitos.push(rec(i, 'AG SALDO', 'AGUARDA SLDO PORT'));
  r = monta(muitos.concat([rec(9, 'AG SALDO', 'AGUARDA SLDO PORT', { cip: BR(2026, 12, 14, 12), d0: BR(2026, 12, 14, 9) }), rec(7, 'AG SALDO', 'AGUARDA SLDO PORT', { fim: 'cliente falou de oferta/desistência' })])); const X = W.conf1126Texto(r, 11);
  T('texto: título com a hora', X.tit === 'Avisos da portabilidade · conferência das 11h', X.tit);
  T('texto: conta, lista com nome e telefone, o que sobra e os vencidos', /^14 clientes têm aviso previsto para hoje: 0 receberam, 14 não\./.test(X.det) && /1\) Cliente30 \(11\) 90000-0030 · 2º dia útil: /.test(X.det) && /… e mais \d+ \(peça a lista ao Claude\)/.test(X.det) && /Prazo vencido, sem aviso programado:\* Cliente9 \(11\) 90000-0009 \(venceu 21\/12\)/.test(X.det) && /parados por oferta do banco antigo: 1\./.test(X.det), X.det);
  T('texto: cabe no aviso (até 900 letras)', X.det.length <= 900, X.det.length);
  r = monta([rec(1, 'AG SALDO', 'AGUARDA SLDO PORT')], { wa: { [f8(1)]: [wa(1, 'nuvem_RPT_1001_2_x', hoje10)] } }); T('texto: singular', /^1 cliente tem aviso previsto para hoje: 1 recebeu, 0 não\.$/.test(W.conf1126Texto(r, 16).det), W.conf1126Texto(r, 16).det);
  T('resposta automática de espera não conta como aviso', !W.conf1126Vale('Oi! Recebi sua mensagem 😊 Já te respondo, tá bom?') && !W.conf1126Vale('Ok') && W.conf1126Vale('Bom dia! Olhei as suas trocas agora: ainda sem resposta nova dos bancos.')); }

// ---------- 2) a rotina inteira, com banco e internet de mentira
function mundo(o = {}) { const db = new DatabaseSync(':memory:');
  db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER)");
  const KVM = new Map(), S = { envios: [], lidas: [] };
  const env = Object.assign({ ZR_API_KEY: 'k', B1277: '0' /* mede a fila pela tela; a saída pelo Zap está em teste_b1277 */, NC_TOKEN: 'n', B820: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { return { meta: { changes: Number(db.prepare(sql).run(...a).changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  globalThis.fetch = async (url, op) => { const u = String(url), m = String((op && op.method) || 'GET'), R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let mm;
    if (/zapresponder/.test(u)) { if ((mm = u.match(/conversations\/([0-9a-f]{24})\/messages/))) { S.lidas.push(mm[1]); return R({ messages: (o.msgs || {})[mm[1]] || [] }); } if (m === 'POST') { S.envios.push(u); return R({ ok: true }); } return R({}); }
    if (m !== 'GET') S.envios.push(u); return R({ data: [], meta: {} }); };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || '', poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 60 * 864e5);
  for (const R of (o.recs || [])) poe('rpt:' + R.id, R);
  poe('b1151_solta', '1');   /* B1151: a conferência já conferida e solta (a rodada calada tem teste próprio) */
  for (const [n, cod, t] of (o.wa || [])) db.prepare('INSERT INTO lt (k, t, f8, fone, tipo, de, tx) VALUES (?, ?, ?, ?, ?, ?, ?)').run('wa|' + f8(n) + '|' + t + '|x', t, f8(n), F(n), 'mensagem', 'WhatsApp Web do robô · ' + cod, 'texto');
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  return { env, S, kv, poe, fila, avisos: () => fila().filter(q => /^AVN_/.test(String(q.h))), cnt: k => db.prepare('SELECT n FROM cnt WHERE k = ?').all(k).reduce((a, x) => a + Number(x.n), 0), conf: h => { try { return JSON.parse(kv('conf1126:' + new DR(AGORA - 3 * 3600000).toISOString().slice(0, 10) + ':' + h) || 'null'); } catch (e) { return null; } } }; }
{ const hoje10 = BR(2026, 12, 28, 10, 1);
  const base = () => ({ recs: [rec(1, 'AG SALDO', 'AGUARDA SLDO PORT'), rec(2, 'AG SALDO', 'AGUARDA SLDO PORT'), rec(5, 'AGUARDA REFIN', 'AGUARDA DESBLOQ BNF'), rec(11, 'AG SALDO', 'AGUARDA SLDO PORT'), rec(20, 'AG SALDO', 'AGUARDA SLDO PORT')], wa: [[1, 'nuvem_RPT_1001_2_2026-12-28_abc', hoje10]],
    msgs: { [CONV(11)]: [{ autor: 'atendente', createdAt: new DR(hoje10).toISOString(), mensagem: { mensagem: 'Bom dia! Olhei as suas trocas agora: ainda sem resposta nova dos bancos.' } }], [CONV(20)]: [{ autor: 'bot', createdAt: new DR(hoje10).toISOString(), mensagem: { mensagem: 'Oi! Recebi sua mensagem 😊 Já te respondo, tá bom?' } }, { autor: 'usuario', createdAt: new DR(hoje10).toISOString(), mensagem: { mensagem: 'bom dia, alguma novidade da minha portabilidade que assinei?' } }] } });
  AGORA = BR(2026, 12, 28, 11, 2); let M = mundo(base()); M.poe('batida_viva', String(AGORA)); let r = await W.conf1126(M.env); let J = M.conf(11);
  T('11h: faz a conferência e entrega o resumo', r === 1 && J && J.st === 'feito' && J.ent > 0 && J.n.prev === 5 && J.n.ok === 2 && J.n.sem === 3, { r, n: J && J.n, st: J && J.st, ent: J && J.ent });
  T('quem tinha mensagem nossa de hoje no Zap sai da lista; resposta automática e fala do cliente não contam', J && J.n.zap === 1 && !J.sem.some(x => x.fone === F(11)) && J.sem.some(x => x.fone === F(20)), J && J.sem.map(x => x.fone));
  T('só lê a conversa de quem ficou sem prova', new Set(M.S.lidas).size === 4 && !M.S.lidas.includes(CONV(1)), M.S.lidas);   /* B1151: quem tem o Dia marcado e sem prova ganha mais uma leitura da mesma conversa (procura do Dia em dia anterior) */
  let A = M.avisos(); T('1 aviso para a Stefany, com o título e a lista', A.length === 1 && A[0].fone === (SRC.match(/const AV_FONE = '(\d+)'/) || [])[1] && /conferência das 11h/.test(A[0].texto) && /Sem aviso hoje:/.test(A[0].texto) && /Cliente2 \(11\) 90000-0002/.test(A[0].texto), A.map(x => x.texto));
  T('nada vai a cliente: nenhuma ordem de cliente na fila e nenhum envio pelo Zap', M.fila().every(q => /^AVN_/.test(String(q.h))) && M.S.envios.length === 0, { fila: M.fila().map(q => q.h), envios: M.S.envios });
  T('a régua de ninguém muda', JSON.stringify(JSON.parse(M.kv('rpt:1002'))) === JSON.stringify(rec(2, 'AG SALDO', 'AGUARDA SLDO PORT')));
  T('contadores', M.cnt('b1126_roda') === 1 && M.cnt('b1126_sem') === 3 && M.cnt('b1126_aviso') === 1, { roda: M.cnt('b1126_roda'), sem: M.cnt('b1126_sem'), aviso: M.cnt('b1126_aviso') });
  AGORA += 60000; M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); T('1 minuto depois: não faz de novo nem repete o aviso', r === 0 && M.avisos().length === 1 && M.cnt('b1126_roda') === 1, { r, n: M.avisos().length });
  AGORA = BR(2026, 12, 28, 16, 0); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); T('16h: outra conferência, outro aviso', r === 1 && M.conf(16) && M.conf(16).st === 'feito' && M.avisos().length === 2 && /conferência das 16h/.test(M.avisos()[1].texto), { r, n: M.avisos().length });
  AGORA = BR(2026, 12, 28, 10, 30); M = mundo(base()); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); T('fora da hora marcada: nada', r === 0 && !M.conf(11) && !M.conf(10) && M.avisos().length === 0);
  AGORA = BR(2026, 12, 28, 14, 30); r = await W.conf1126(M.env); T('14h30 (passou a janela das 11h): nada', r === 0 && !M.conf(11) && M.avisos().length === 0);
  AGORA = BR(2026, 12, 28, 11, 2); M = mundo(Object.assign(base(), { env: { B1126: '0' } })); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); T('B1126 = 0: desligada', r === 0 && !M.conf(11) && M.avisos().length === 0);
  // computador desligado: a conferência fica feita e o aviso sai quando o robô volta (sem modelo pago)
  AGORA = BR(2026, 12, 28, 11, 2); M = mundo(base()); M.poe('batida_viva', String(AGORA - 3600000)); r = await W.conf1126(M.env); J = M.conf(11);
  T('computador desligado: conferência feita, aviso esperando', r === 0 && J && J.st === 'feito' && J.ent === 0 && M.avisos().length === 0 && M.S.envios.length === 0, { r, J: J && { st: J.st, ent: J.ent } });
  AGORA += 25 * 60000; M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); T('robô voltou 25 min depois: o aviso sai uma vez, sem refazer a conferência', r === 1 && M.avisos().length === 1 && M.cnt('b1126_roda') === 1 && M.conf(11).ent > 0, { r, n: M.avisos().length });
  AGORA = BR(2026, 12, 28, 11, 2); M = mundo(base()); M.poe('batida_viva', String(AGORA - 3600000)); await W.conf1126(M.env); AGORA = BR(2026, 12, 28, 13, 50); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); T('robô voltou perto do fim da janela: ainda entrega', r === 1 && M.avisos().length === 1, { r });
  // dia sem nada previsto
  AGORA = BR(2026, 12, 28, 11, 2); M = mundo({ recs: [rec(17, 'AG SALDO', 'AGUARDA SLDO PORT', { pago: AGORA })] }); M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); J = M.conf(11);
  T('nada previsto e nada vencido: sem mensagem', r === 0 && J && J.st === 'feito' && J.ent === -1 && M.avisos().length === 0, { r, J });
  // a 1ª tentativa morreu no meio: tenta mais uma vez depois de 10 min, e só mais uma
  AGORA = BR(2026, 12, 28, 11, 2); M = mundo(base()); M.poe('batida_viva', String(AGORA)); M.poe('conf1126:2026-12-28:11', { t: AGORA - 60000, st: 'rodando', vez: 1 }); r = await W.conf1126(M.env); T('conferência em andamento há 1 min: não entra outra', r === 0 && M.conf(11).st === 'rodando' && M.avisos().length === 0);
  AGORA += 12 * 60000; M.poe('batida_viva', String(AGORA)); r = await W.conf1126(M.env); T('parada há mais de 10 min: refaz', r === 1 && M.conf(11).st === 'feito' && M.avisos().length === 1, { r, st: M.conf(11).st });
  AGORA = BR(2026, 12, 28, 11, 2); M = mundo(base()); M.poe('batida_viva', String(AGORA)); M.poe('conf1126:2026-12-28:11', { t: AGORA - 30 * 60000, st: 'rodando', vez: 2 }); r = await W.conf1126(M.env); T('já tentou 2 vezes: para', r === 0 && M.conf(11).st === 'rodando' && M.avisos().length === 0);
  // a rotina está na tabela da fila e no relógio
  T('rotina registrada na fila e no relógio', /conf1126: e => conf1126\(e\)/.test(SRC) && /conf1126Hora\(env\) !== null\) ctx\.waitUntil\(jobQ\(env, 'conf1126'\)/.test(SRC)); }
console.log(`B1126: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
