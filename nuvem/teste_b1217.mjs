// Teste da B1217 — o vídeo da portabilidade vai depois da anuência, com o prazo em data e o compromisso (Stefany 29/12/2026 10:32). Dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1217.mjs   (WORKER=<arquivo> testa outra cópia). Régua REAL da nuvem, banco e internet de mentira.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, (h || 0) + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 23, 10, 5); const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b1217_teste.mjs', SRC.replace('export default {', 'const WORKER893 = {') + '\nexport { rptRoda, rptUtil, pfFase, b893P, b893C, rptDia893, rptDM893, rptEhUtil893, rptAntes893, rptEnvio893, rptBase893 };\nexport const TX17 = typeof anu1217 === "function" ? { RPT_TX, RPT_MARCA, PORT_VIDEO1217, dia1217 } : null;\n');
const W = await import('/tmp/worker_b1217_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

const SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', FONE = '5511900000893', CPF = '00000000191';
// ---------- mundo de mentira ----------
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', B820: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { videos: [], videoRuim: 0, envios: [], pedidos: [], conv: { _id: 'conv893', isFechado: false, departamento: { _id: SID, nome: 'Atendimento' } }, msgs: o.msgs || [], props: o.props || [], obs: o.obs || {}, obsFalha: o.obsFalha || {} };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) {
      if (/\/api\/v2\/conversations\/chatId\//.test(u)) return S.conv ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/api\/v2\/conversations\/[^/]+\/messages/.test(u)) return R({ messages: S.msgs });
      if (/\/api\/whatsapp\/message\//.test(u) && m === 'POST') { const b = JSON.parse(op.body || '{}'); if (b.type === 'video') { S.videos.push(b.url); return S.videoRuim ? R({}, 500) : R({ ok: true }); } S.envios.push({ numero: b.number, texto: String(b.message || '') }); return R({ ok: true }); }
      return R({});
    }
    if (/newcorban/.test(u)) {
      let mm; if ((mm = u.match(/\/proposals\/(\d+)\/observations/))) { if (S.obsFalha[mm[1]]) return R({}, 500); return R({ data: (S.obs[mm[1]] || []).map(text => ({ text })) }); }
      if ((mm = u.match(/\/proposals\/(\d+)$/))) { const p = S.props.find(x => +x.id === +mm[1]); return p ? R({ data: p }) : R({}, 404); }
      return R({ data: [], meta: {} });
    }
    return R({});
  };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || ''; const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 60 * 864e5);
  const cnt = k => db.prepare('SELECT n FROM cnt WHERE k = ?').all(k).reduce((a, x) => a + Number(x.n || 0), 0);   // soma de todos os dias
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]').join('\n'); } catch (e) { return String(KVM.get('log:f2') || ''); } };
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  const TUDO = [], AVIS = [];   // a fila do WhatsApp Web esquece o que é velho: o teste junta, volta a volta, tudo o que saiu
  const cli = () => TUDO.slice();   // tudo o que a régua mandou ao cliente (fila do WhatsApp Web + Zap), na ordem
  const avisos = () => AVIS.slice();   // avisos à Stefany
  const agente = () => db.prepare("SELECT n FROM cnt WHERE k LIKE 'agc:%'").all().reduce((a, x) => a + Number(x.n || 0), 0);   // quantas vezes a nuvem chamou o agente
  const motivo = () => { const r = db.prepare("SELECT v FROM kv WHERE k LIKE 'agquem:%' LIMIT 1").get(); try { return r ? JSON.parse(r.v).m : ''; } catch (e) { return ''; } };
  const obsLidas = id => S.pedidos.filter(p => new RegExp('/proposals/' + id + '/observations').test(p)).length;
  const R = id => JSON.parse(kv('rpt:' + (id || 1001)) || '{}');
  const roda = async t => { if (t) AGORA = t; poe('batida_viva', String(AGORA)); db.prepare("DELETE FROM kv WHERE k = 'wa_ord'").run(); S.envios.length = 0; const r = await W.rptRoda(env); for (const q of fila()) { if (/^RPT_/.test(q.h)) TUDO.push(String(q.texto)); else if (/^AVN_/.test(q.h)) AVIS.push(String(q.texto)); } for (const e of S.envios) TUDO.push(e.texto); return r; };
  return { db, env, S, kv, poe, cnt, reg, fila, cli, avisos, agente, motivo, obsLidas, R, roda };
}
const m = (autor, t, tx) => ({ autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const prop = (id, desc, extra = {}) => Object.assign({ id, stage: 'in_progress', customer: { cpf: CPF, name: 'CLIENTE TESTE DA SILVA', phones: [{ area_code: '11', number: '900000893' }] }, proposal: { product: { id: 10 }, bank: { id: 626, name: extra.banco || 'Banco C6' }, released_amount: 0 }, bank_reference: { bank_status: 'ANDAMENTO', bank_status_description: desc, proposal_number: '9' + id }, contracts: [{ origin_bank_code: 149, origin_bank_name: 'Facta' }], dates: Object.assign({ created_at: '2026-12-15 00:30:00' }, extra.dates || {}) });
const vivos = [prop(1001, 'AG SALDO'), prop(1002, 'AGUARDA SLDO PORT')];
// régua já com o Dia 0 enviado em 22/12 10:00 e o pedido do saldo no mesmo dia (contagem normal: Dia 1 = 23/12)
const regua = (o = {}) => Object.assign({ id: 1001, refin: 1002, troco: 3021.27, fone: FONE, nm: 'Cliente', bco: 'Facta', conv: 'conv893', sid: SID, h: '', cria: BR(2026, 12, 22, 9, 0), prox: 0, passo: 0, st: { 1001: 'AG SALDO', 1002: 'AGUARDA SLDO PORT' }, ass: BR(2026, 12, 22, 9, 0), ret: 0, num: '980000001', c6: 1, stT: 0, par815: 1, d0: BR(2026, 12, 22, 10, 0), lido: BR(2026, 12, 22, 10, 0), cip: BR(2026, 12, 22, 12, 0), cipOk893: 1 }, o);

if (!W.TX17) { T('a versão não tem a B1217', false); console.log('teste_b1217: 0 certos · 1 errados'); process.exit(1); }
const { PORT_VIDEO1217: VID, RPT_TX } = W.TX17, d23 = (h, mi) => BR(2026, 12, 23, h, mi || 0);
const ESP = (M, a, s) => M.poe('c6_esteira', { t: AGORA, p: { 980000001: { s: s || 'AND', a, f: 'CONCLUÍDO', d: '22/12 11:00' } } });
const lt = (M, tx, t) => M.db.prepare('INSERT INTO lt (k, t, cpf, f8, fone, prop, banco, tipo, de, tx) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run('k' + t + tx.slice(0, 12), t, '', '', '', '980000001', 'FACTA', 'banco', 'New Corban', tx);
/* troca recém-assinada, sem nada enviado ainda */
const cen = (o = {}) => { const c6 = o.c6 !== 0, bn = c6 ? {} : { banco: 'Facta Financeira' }, sp = o.sp || (c6 ? 'AGUARDA REFIN' : 'AGUARDANDO CIP'), sr = o.sr || 'AGUARDANDO SALDO'; const M = mundo({ props: [prop(1001, sp, bn), prop(1002, sr, bn)], obs: o.obs || {}, env: o.env, msgs: o.msgs }); M.poe('rpt:1001', regua(Object.assign({ st: { 1001: sp, 1002: sr }, cria: d23(9), ass: d23(9), d0: 0, lido: 0, cip: 0, cipOk893: 0, c6: c6 ? 1 : 0 }, o.r || {}))); if (o.a) ESP(M, o.a); return M; };
const ini = M => M.cli().filter(x => /portabilidade est[áa] assinada ✅ Agora o banco est[áa] enviando/.test(x)), vid = M => M.cli().filter(x => /portabilidade já começou ✅/.test(x)), dias = M => M.cli().filter(x => /\bDia \d de 5/i.test(x)), d0v = M => M.cli().filter(x => /sua proposta está andando ✅/.test(x));
/* 1 — os textos */
{ const t = RPT_TX.v17('Maria', 'Pine', 3021.27, BR(2027, 1, 6, 10, 0), 0), u = RPT_TX.v17('Maria', 'Pine', 0, BR(2027, 1, 6, 10, 0), 1), i = RPT_TX.ini('Maria', 'Caixa');
  T('a mensagem do vídeo', /^Maria, sua portabilidade já começou ✅ O pedido do saldo já foi para o Pine, que tem até \*quarta-feira, 06\/01\* para responder\./.test(t) && t.includes(VID) && /Nesses dias o Pine pode te ligar/.test(t) && /\*Não aceite\*/.test(t) && /deixa de receber \*R\$ 3\.021,27\*/.test(t) && /"Não tenho interesse\. Quero seguir com a minha portabilidade, pode liberar o meu saldo\."/.test(t) && /Responde \*COMBINADO\* 🤝$/.test(t), t);
  T('para quem já disse combinado: não pede de novo; sem troco: sem valor', !/COMBINADO/.test(u) && /me chama aqui antes de responder/.test(u) && /o seu troco 💰/.test(u) && !/R\$/.test(u), u); T('a da assinatura', /^Maria, sua portabilidade está assinada ✅/.test(i) && /para a Caixa\./.test(i) && /Meu INSS/.test(i) && !/COMBINADO/.test(i), i);
  T('nenhum texto da régua fala em dias úteis', !/dias? [úu]te?is|dia [úu]til/i.test([t, u, i, RPT_TX.cip('A', 'B'), RPT_TX.dbq('A', 'B')].join(' '))); }
/* 2 — C6, do começo ao fim */
{ const M = cen({ a: 'AGUARDA REFIN' }); await M.roda(d23(10, 5)); T('assinou: sai a mensagem curta, sem vídeo', ini(M).length === 1 && !vid(M).length && !d0v(M).length && M.cnt('b1217_ini') === 1 && +M.R().d0 > 0, M.cli());
  ESP(M, 'AG SALDO + ANUENCIA'); for (let i = 0; i < 4; i++) await M.roda(AGORA + 40 * MIN); T('o banco pediu a anuência: nada de vídeo nem de Dia', M.cli().length === 1 && M.cnt('b1217_espera') === 1 && !M.R().v17, [M.cli(), M.R()]);
  await M.roda(BR(2026, 12, 24, 10, 5)); await M.roda(BR(2026, 12, 28, 10, 5)); T('dois dias sem fazer a anuência: a régua espera, viva', M.cli().length === 1 && !M.R().fim, [M.cli(), M.R()]);
  ESP(M, 'AG SALDO'); await M.roda(BR(2026, 12, 28, 15, 0)); T('fez a anuência: sai o vídeo, com o prazo contado de hoje', vid(M).length === 1 && /até \*terça-feira, 05\/01\*/.test(vid(M)[0]) && vid(M)[0].includes(VID) && M.cnt('b1217_video') === 1 && M.R().v17 > 0, [M.cli(), M.R()]);
  await M.roda(BR(2026, 12, 28, 18, 0)); T('no mesmo dia mais nada', M.cli().length === 2, M.cli()); await M.roda(BR(2026, 12, 29, 10, 6)); T('no dia seguinte, a mensagem do Dia 1 com o mesmo prazo', dias(M).length === 1 && /Dia 1 de 5/.test(dias(M)[0]) && /05\/01/.test(dias(M)[0]) && vid(M).length === 1, M.cli()); await M.roda(BR(2026, 12, 30, 10, 6)); T('e o vídeo não repete', vid(M).length === 1 && dias(M).length === 2, M.cli()); }
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO' }); await M.roda(d23(10, 5)); T('anuência feita antes da 1ª mensagem: vai direto a do vídeo', !ini(M).length && vid(M).length === 1 && M.cli().length === 1 && !M.cnt('b1217_ini'), M.cli()); }
{ const M = cen({ a: 'AGUARDA REFIN', sr: 'AGUARDA DESBLOQ BNF', obs: { 1002: ['Tipo de bloqueio: 1 - Bloqueado pelo segurado'] } }); await M.roda(d23(10, 5)); T('bloqueado: só a do desbloqueio', !ini(M).length && !vid(M).length && M.cli().length === 1 && /bloqueado para empréstimo/.test(M.cli()[0]), M.cli()); }
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO', r: { ret: BR(2026, 12, 30, 10, 0) } }); await M.roda(d23(10, 5)); T('o banco informou a data de volta do saldo: vale ela', /até \*quarta-feira, 30\/12\*/.test(vid(M)[0] || ''), M.cli()); }
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO' }); await M.roda(d23(21, 30)); T('à noite não sai', !M.cli().length); await M.roda(BR(2026, 12, 24, 8, 5)); T('às 8h sai', vid(M).length === 1, M.cli()); }
/* 3 — quem já estava na régua, com o compromisso antigo */
const VELHA = 'Cliente, sua proposta está andando ✅ … Posso contar com você? Responde *COMBINADO* que eu sigo acompanhando tudo por aqui.';
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO', msgs: [m('atendente', BR(2026, 12, 22, 10, 0), VELHA)], r: { d0: BR(2026, 12, 22, 10, 0), lido: BR(2026, 12, 22, 10, 0), cip: BR(2026, 12, 22, 12, 0), cipOk893: 1, passo: 0 } }); await M.roda(d23(10, 5)); T('compromisso de ontem: recebe o vídeo, com o prazo do envio à CIP', vid(M).length === 1 && /até \*terça-feira, 29\/12\*|até \*quarta-feira, 30\/12\*/.test(vid(M)[0]) && /Responde \*COMBINADO\*/.test(vid(M)[0]) && !dias(M).length, M.cli()); }
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO', msgs: [m('atendente', d23(8, 30), VELHA)], r: { d0: d23(8, 30), lido: d23(8, 30), cip: d23(9), cipOk893: 1 } }); await M.roda(d23(10, 5)); T('compromisso de hoje cedo: espera 12 h', !M.cli().length && +M.R().prox === d23(20, 30), [M.cli(), M.R()]); }
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO', r: { d0: BR(2026, 12, 22, 10, 0), lido: BR(2026, 12, 22, 10, 0), cip: BR(2026, 12, 22, 12, 0), cipOk893: 1, comb: BR(2026, 12, 22, 11, 0) } }); await M.roda(d23(10, 5)); T('já tinha dito combinado', vid(M).length === 1 && !/COMBINADO/.test(vid(M)[0]), M.cli()); }
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO', r: { d0: BR(2026, 12, 15, 10, 0), lido: BR(2026, 12, 15, 10, 0), cip: BR(2026, 12, 15, 12, 0), cipOk893: 1, passo: 3 } }); await M.roda(d23(10, 5)); T('o prazo já venceu: não manda vídeo com data passada', !vid(M).length && /venceu/.test(M.R().fim || ''), [M.cli(), M.R()]); }
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO', r: { d0: BR(2026, 12, 17, 10, 0), lido: BR(2026, 12, 17, 10, 0), cip: BR(2026, 12, 17, 12, 0), cipOk893: 1, passo: 4 } }); await M.roda(d23(10, 5)); T('no Dia 4 em diante não manda mais o vídeo', !vid(M).length, M.cli()); }
for (const [a9, s9, q] of [['AG SALDO', 'AG SALDO + ANUENCIA', 1], ['AG SALDO + ANUENCIA', 'AG SALDO', 1], ['ANALISE CREDITO', 'AG SALDO + ANUENCIA', 0], ['ANALISE CREDITO', 'AG SALDO', 1]]) { const M = cen({ a: a9, sp: s9, r: { d0: BR(2026, 12, 22, 10, 0), lido: BR(2026, 12, 22, 10, 0), cip: BR(2026, 12, 22, 12, 0), cipOk893: 1 } }); await M.roda(d23(10, 5)); T('esteira ' + a9 + ' e New Corban ' + s9, vid(M).length === q, [M.cli().length, M.R().esp17]); }
{ const M = cen({ a: 'EM AVERBACAO', sp: 'EM AVERBACAO', r: { d0: BR(2026, 12, 22, 10, 0), lido: BR(2026, 12, 22, 10, 0), cip: BR(2026, 12, 22, 12, 0), cipOk893: 1 } }); await M.roda(d23(10, 5)); T('o saldo já voltou: sem vídeo', !vid(M).length && /saldo voltou|já passou do saldo/.test(M.R().fim || ''), [M.cli(), M.R()]); }
/* 4 — FACTA e Quali */
{ const M = cen({ c6: 0 }); lt(M, '120 - AGUARDA RETORNO CIP - SF - Solicitação de autorização de portabilidade incluída com sucesso', d23(9, 30)); await M.roda(d23(10, 5)); T('FACTA, anuência pedida: a curta', ini(M).length === 1 && !vid(M).length, M.cli()); await M.roda(d23(11)); T('FACTA: espera', M.cli().length === 1 && M.R().falta17 > 0, M.R()); lt(M, '120 - AGUARDA RETORNO CIP - SF - Autorização/anuência de portabilidade realizada pelo cliente (NU 1).', d23(11, 30)); await M.roda(d23(12)); T('FACTA, anuência feita: o vídeo no mesmo dia', vid(M).length === 1 && /até \*quinta-feira, 31\/12\*/.test(vid(M)[0]), [M.cli(), M.R()]); }
{ const M = cen({ c6: 0 }); lt(M, 'Anuência da Portabilidade - Aguardando Confirmação - Data limite 30/12', d23(9, 30)); await M.roda(d23(10, 5)); await M.roda(d23(11)); T('Quali: espera', !vid(M).length && ini(M).length === 1); lt(M, 'Aguardando Retorno da CIP - Anuência Confirmada', d23(11, 30)); await M.roda(d23(12)); T('Quali: o vídeo', vid(M).length === 1, M.cli()); }
{ const M = cen({ c6: 0 }); await M.roda(d23(10, 5)); await M.roda(d23(15)); T('sem notícia da anuência: no dia não manda', ini(M).length === 1 && !vid(M).length, M.cli()); await M.roda(BR(2026, 12, 24, 10, 6)); T('sem notícia: 1 dia útil depois manda', vid(M).length === 1, [M.cli(), M.R()]); }
/* 5 — duas trocas do mesmo cliente: um vídeo só no dia */
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO' }); M.S.props.push(prop(1011, 'AG SALDO'), prop(1012, 'AGUARDANDO SALDO')); M.poe('c6_esteira', { t: AGORA, p: { 980000001: { s: 'AND', a: 'AG SALDO', f: 'CONCLUÍDO', d: '22/12 11:00' }, 980000011: { s: 'AND', a: 'AG SALDO', f: 'CONCLUÍDO', d: '22/12 11:00' } } }); M.poe('rpt:1011', regua({ id: 1011, refin: 1012, num: '980000011', st: { 1011: 'AG SALDO', 1012: 'AGUARDANDO SALDO' }, cria: d23(9), ass: d23(9), d0: 0, lido: 0, cip: 0, cipOk893: 0 })); await M.roda(d23(10, 5)); T('duas trocas: um vídeo só', vid(M).length === 1 && M.R(1001).v17 > 0 && M.R(1011).v17 > 0, [M.cli(), M.R(1011)]); }
/* 6 — pelo Zap: texto, vídeo e texto */
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO', msgs: [m('usuario', d23(9, 40), 'oi')] }); M.db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(FONE, FONE, d23(9, 40), '', d23(9, 40), '{}'); await M.roda(d23(10, 5)); const z = M.S.envios.map(e => e.texto); T('Zap: texto, arquivo do vídeo e o compromisso, sem o link solto', M.S.videos.length === 1 && M.S.videos[0] === VID && z.length === 2 && /já começou ✅/.test(z[0]) && /Não aceite/.test(z[1]) && !z.join(' ').includes('http'), [z, M.S.videos, M.fila().map(q => q.texto)]); }
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO', msgs: [m('usuario', d23(9, 40), 'oi')] }); M.S.videoRuim = 1; M.db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(FONE, FONE, d23(9, 40), '', d23(9, 40), '{}'); await M.roda(d23(10, 5)); const z = M.S.envios.map(e => e.texto); T('o Zap não aceitou o arquivo: vai o link', M.S.videos.length === 2 && z.length === 2 && z[1].startsWith(VID) && M.cnt('b1217_link') === 1, [z, M.S.videos]); }
/* 7 — desligada */
{ const M = cen({ a: 'AG SALDO', sp: 'AG SALDO', env: { B1217: '0' } }); await M.roda(d23(10, 5)); await M.roda(BR(2026, 12, 24, 10, 6)); T('B1217 = 0: o Dia 0 antigo e o Dia 1, sem vídeo', d0v(M).length === 1 && !vid(M).length && !ini(M).length && dias(M).length === 1, M.cli()); }
console.log('teste_b1217: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
