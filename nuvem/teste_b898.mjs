// Teste do B898 — régua da portabilidade: (1) a linha que dorme até a próxima mensagem de Dia é acordada a cada 2 h para a régua olhar o status;
// (2) o saldo voltou → aviso curto ao cliente no mesmo dia (uma vez) e a régua encerra: nenhuma mensagem de Dia depois do saldo.
// uso: TZ=UTC node --no-warnings nuvem/teste_b898.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: CPFs, telefones, nomes e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, (h || 0) + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 24, 12, 1); const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b898_teste.mjs', SRC.replace('export default {', 'const WORKER898 = {') + '\nexport { rptRoda, rptUtil, pfFase, rptVolta898, rptJaVoltou898, b898On, RPT_TX, RPT_MARCA, RPT_ESP898, RPT_VOL898 };\n');
const W = await import('/tmp/worker_b898_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

const SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb', FONE = '5511900000893', CPF = '00000000191';
// ---------- mundo de mentira ----------
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ B1217: '0' /* os textos novos da portabilidade (vídeo depois da anuência) estão no teste_b1217; aqui se confere o caminho de antes */, ZR_API_KEY: 'k', NC_TOKEN: 'n', B820: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], pedidos: [], conv: { _id: 'conv893', isFechado: false, departamento: { _id: SID, nome: 'Atendimento' } }, msgs: o.msgs || [], props: o.props || [], obs: o.obs || {}, obsFalha: o.obsFalha || {} };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) {
      if (/\/api\/v2\/conversations\/chatId\//.test(u)) return S.conv ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/api\/v2\/conversations\/[^/]+\/messages/.test(u)) return R({ messages: S.msgs });
      if (/\/api\/whatsapp\/message\//.test(u) && m === 'POST') { const b = JSON.parse(op.body || '{}'); S.envios.push({ numero: b.number, texto: String(b.message || '') }); return R({ ok: true }); }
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
  const nc = id => S.pedidos.filter(p => new RegExp('/proposals/' + id + '$').test(p)).length;   // leituras de status no New Corban
  return { db, env, S, KVM, kv, poe, cnt, reg, fila, cli, avisos, agente, motivo, obsLidas, nc, R, roda };
}
const m = (autor, t, tx) => ({ autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const prop = (id, desc, extra = {}) => Object.assign({ id, stage: 'in_progress', customer: { cpf: CPF, name: 'CLIENTE TESTE DA SILVA', phones: [{ area_code: '11', number: '900000893' }] }, proposal: { product: { id: 10 }, bank: { id: 626, name: extra.banco || 'Banco C6' }, released_amount: 0 }, bank_reference: { bank_status: 'ANDAMENTO', bank_status_description: desc, proposal_number: '9' + id }, contracts: [{ origin_bank_code: 149, origin_bank_name: 'Facta' }], dates: Object.assign({ created_at: '2026-12-15 00:30:00' }, extra.dates || {}) });
const vivos = [prop(1001, 'AG SALDO'), prop(1002, 'AGUARDA SLDO PORT')];
// régua já com o Dia 0 enviado em 22/12 10:00 e o pedido do saldo no mesmo dia (contagem normal: Dia 1 = 23/12)
const regua = (o = {}) => Object.assign({ id: 1001, refin: 1002, troco: 3021.27, fone: FONE, nm: 'Cliente', bco: 'Facta', conv: 'conv893', sid: SID, h: '', cria: BR(2026, 12, 22, 9, 0), prox: 0, passo: 0, st: { 1001: 'AG SALDO', 1002: 'AGUARDA SLDO PORT' }, ass: BR(2026, 12, 22, 9, 0), ret: 0, num: '980000001', c6: 1, stT: 0, par815: 1, d0: BR(2026, 12, 22, 10, 0), lido: BR(2026, 12, 22, 10, 0), cip: BR(2026, 12, 22, 12, 0), cipOk893: 1 }, o);
const D0_TX = 'Cliente, sua proposta está andando ✅ ... Responde *COMBINADO* que eu sigo acompanhando tudo por aqui.';
const T1001 = BR(2026, 12, 24, 10, 0);   // a mensagem do dia saiu às 10h de 24/12 e a linha dorme até 28/12 10h (Natal + fim de semana)
const DIA3 = BR(2026, 12, 28, 10, 0);
const dorme = (o = {}) => regua(Object.assign({ passo: 2, prox: DIA3, stT: T1001 }, o));
const conversa0 = () => [m('bot', BR(2026, 12, 22, 10, 0), D0_TX)];   // sem fala do cliente: janela de 24 h fechada → fila do WhatsApp Web
const voltou = [prop(1001, 'EM AVERBACAO'), prop(1002, 'AGUARDA AVERB PORT')];
const SV = /liberou o saldo da sua portabilidade/;

// ---------- 0. funções pequenas ----------
T('0 passagens que são "o saldo voltou e seguiu"', [['AG SALDO', 'EM AVERBACAO'], ['AG SALDO + ANUENCIA', 'EM AVERBACAO'], ['AG SALDO', 'PAGO'], ['AG SALDO', 'AGUARDA PAGAMENTO'], ['AGUARDA RETORNO CIP', 'AGUARDA AVERBACAO - AUTORIZADO'], ['AGUARDA RETORNO CIP', 'AVERBADO - AUTORIZADO'], ['AGUARDA RETORNO CIP', 'CONTRATO PAGO - AUTORIZADO'], ['AG. SALDO', 'INTEGRADO'], ['AGUARDA SALDO', 'SALDO DEVEDOR RETORNADO']].every(([a, d]) => W.rptVolta898('port', a, d) === 'ok'), [['AG SALDO', 'EM AVERBACAO'], ['AGUARDA RETORNO CIP', 'AGUARDA AVERBACAO - AUTORIZADO'], ['AGUARDA SALDO', 'SALDO DEVEDOR RETORNADO']].map(([a, d]) => W.rptVolta898('port', a, d)));
T('0 saldo que voltou pedindo ajuste do refin', W.rptVolta898('port', 'AG SALDO', 'AJUSTAR REFIN') === 'aj');
T('0 passagens que NÃO são a volta do saldo', [['AG SALDO + ANUENCIA', 'AG SALDO'], ['AG SALDO', 'AG SALDO'], ['AG SALDO', 'REPROVADA'], ['AG SALDO', 'CANCELADO'], ['AG SALDO', 'ANALISE CREDITO'], ['AG SALDO', 'AGUARDA REFIN'], ['AG SALDO', 'AG SALDO - AGUARDA PAGAMENTO'], ['AGUARDA RETORNO CIP', 'AGUARDA RETORNO CIP - AVERBADO PARCIAL'], ['AGUARDA REFIN', 'EM AVERBACAO'], ['REPRESA ENVIO CIP', 'PAGO'], ['AGUARDA REFIN', 'AJUSTAR REFIN'], ['AG SALDO', 'CONTRATO NAO PAGO'], ['AG SALDO', 'NÃO AVERBADO'], ['AG SALDO', 'AVERBACAO NEGADA'], ['AG SALDO', 'ERRO AVERBACAO'], ['AG SALDO', 'PGTO NÃO CONFIRMADO - AUTORIZADO'], ['AGUARDA RETORNO CIP', 'PORTABILIDADE AGUARDANDO DESBLOQUEIO'], ['261', '52'], ['AG SALDO', ''], ['', 'EM AVERBACAO'], [undefined, 'EM AVERBACAO']].every(([a, d]) => W.rptVolta898('port', a, d) === ''), [['AG SALDO', 'CONTRATO NAO PAGO'], ['AG SALDO', 'AVERBACAO NEGADA'], ['REPRESA ENVIO CIP', 'PAGO']].map(([a, d]) => W.rptVolta898('port', a, d)));
T('0 perna do refin (C6): só AGUARDA SLDO PORT → averbação', W.rptVolta898('refin', 'AGUARDA SLDO PORT', 'AGUARDA AVERB PORT') === 'ok' && W.rptVolta898('refin', 'AGUARDA SLDO PORT', 'AVERBE JA') === 'ok' && W.rptVolta898('refin', 'AGUARDA SLDO PORT', 'AGUARDA DESBLOQ BNF') === '' && W.rptVolta898('refin', 'ANALISE CREDITO', 'AGUARDA AVERB PORT') === '' && W.rptVolta898('refin', 'AGUARDA SLDO PORT', 'REPROVADA') === '' && W.rptVolta898('refin', 'AGUARDA FINALIZACAO PORTABILIDADE', 'AGUARDA AVERBACAO - AUTORIZADO') === '');
T('0 linha que já está depois do saldo', W.rptJaVoltou898({ id: 1, st: { 1: 'EM AVERBACAO' } }) === 'ok' && W.rptJaVoltou898({ id: 1, st: { 1: 'PAGO' } }) === 'ok' && W.rptJaVoltou898({ id: 1, cip: 5, st: { 1: 'AJUSTAR REFIN' } }) === 'aj');
T('0 linha que NÃO está depois do saldo (AJUSTAR REFIN antes da CIP é ajuste de digitação)', ['AG SALDO', 'AGUARDA REFIN', 'REPRESA ENVIO CIP', 'ANALISE CREDITO', 'REPROVADA', '261', ''].every(x => W.rptJaVoltou898({ id: 1, cip: 5, st: { 1: x } }) === '') && W.rptJaVoltou898({ id: 1, st: { 1: 'AJUSTAR REFIN' } }) === '' && W.rptJaVoltou898({ id: 1, st: {} }) === '' && W.rptJaVoltou898({ id: 1 }) === '');
T('0 chaves: B898 = 0 desliga tudo; cada parte tem a sua', W.b898On({}, 'B898_ACORDA') && W.b898On({}, 'B898_SALDO') && !W.b898On({ B898: '0' }, 'B898_ACORDA') && !W.b898On({ B898: '0' }, 'B898_SALDO') && !W.b898On({ B898_ACORDA: '0' }, 'B898_ACORDA') && W.b898On({ B898_ACORDA: '0' }, 'B898_SALDO') && !W.b898On({ B898_AVISO: '0' }, 'B898_AVISO') && W.b898On({ B898_AVISO: '0' }, 'B898_SALDO'));
{ const txs = [W.RPT_TX.sv('Aparecida', 'Novo Banco Continental', 0), W.RPT_TX.sv('Cliente', 'Facta', 1), W.RPT_TX.sv('', '', 0), W.RPT_TX.sv('Cliente', 'Caixa', 1), W.RPT_TX.sv('Cliente', 'Paraná Banco', 1)];
  T('0 texto novo dentro da trava: até 220 letras, sem pergunta, sem "contrato", sem dizer que foi pago', txs.every(t => [...t].length <= 220 && !/\?/.test(t) && !/contrato/i.test(t) && !/\bpag|na (sua )?conta|dinheiro|troco/i.test(t)), txs.map(t => [[...t].length, t]));
  T('0 texto: nome do cliente, banco de origem com o artigo certo e o banco novo', /^Cliente, boa notícia 🙏 A Facta liberou o saldo da sua portabilidade e ela já está na fase final no C6\.\n\nAssim que concluir, eu te aviso aqui\.$/.test(txs[1]) && /^Boa notícia 🙏 O seu banco antigo liberou .* no banco novo\./.test(txs[2]) && /A Caixa liberou/.test(txs[3]) && /O Paraná Banco liberou/.test(txs[4]), txs);
  T('0 a marca reconhece o texto (para não repetir o que já está na conversa)', txs.every(t => W.RPT_MARCA.sv.test(t)) && !W.RPT_MARCA.sv.test(D0_TX) && ![1, 2, 3, 4, 5].some(k => W.RPT_MARCA.sv.test(W.RPT_TX[k]('Cliente', 'Facta'))) && !Object.keys(W.RPT_MARCA).filter(k => k !== 'sv').some(k => W.RPT_MARCA[k].test(txs[1])), txs[1]); }

// ---------- 1. ACORDA: a linha dorme até a próxima mensagem de Dia; a régua olha o status a cada 2 h ----------
{ // 1a. menos de 2 h desde a última leitura: continua dormindo
  let M = mundo({ msgs: conversa0(), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 11, 59));
  T('1a 1h59 depois da última leitura: não acorda (nenhuma leitura no New Corban)', M.nc(1001) === 0 && M.cli().length === 0 && !M.R().ac898, { ped: M.S.pedidos, R: M.R() });
  // 1b. 2 h: acorda, lê o status e volta a dormir até a mensagem do dia
  await M.roda(BR(2026, 12, 24, 12, 1)); let R = M.R();
  T('1b 2h01: acorda e lê o status das duas pernas no New Corban', M.nc(1001) === 1 && M.nc(1002) === 1, M.S.pedidos);
  T('1b nada vai ao cliente, o agente não é chamado e o passo não muda', M.cli().length === 0 && M.agente() === 0 && R.passo === 2 && !R.fim, { R, c: M.cli() });
  T('1b volta a dormir até a mensagem do dia (28/12 10h) e anota a leitura', R.prox === DIA3 && R.stT === AGORA && R.ac898 === AGORA && !R.fw898 && M.cnt('b898_acorda') === 1, R);
  // 1c. um minuto depois: não acorda de novo
  await M.roda(AGORA + MIN); T('1c na volta seguinte não acorda de novo', M.nc(1001) === 1 && M.cnt('b898_acorda') === 1, M.S.pedidos);
  // 1d. 2 h depois da leitura: acorda de novo
  await M.roda(BR(2026, 12, 24, 14, 2)); T('1d 2 h depois acorda de novo', M.nc(1001) === 2 && M.cnt('b898_acorda') === 2 && M.cli().length === 0 && M.R().prox === DIA3, M.R());
  // 1e. mensagens de Dia continuam no dia e na hora delas, com o número certo, uma vez só
  await M.roda(BR(2026, 12, 24, 16, 3)); await M.roda(BR(2026, 12, 24, 18, 4)); T('1e acordar não manda mensagem de Dia fora de hora', M.cli().length === 0 && M.R().passo === 2, M.cli());
  await M.roda(BR(2026, 12, 28, 10, 5)); R = M.R();
  T('1e no dia útil seguinte o Dia 3 sai normalmente, uma vez', M.cli().length === 1 && /Dia 3 de 5/.test(M.cli()[0]) && /até \*30\/12\*/.test(M.cli()[0]) && R.passo === 3 && R.prox === BR(2026, 12, 29, 10, 0), { R, c: M.cli() });
  // 1f. desligado
  M = mundo({ msgs: conversa0(), props: vivos, env: { B898_ACORDA: '0' } }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('1f B898_ACORDA = 0: dorme como antes', M.nc(1001) === 0 && !M.R().ac898 && M.cnt('b898_acorda') === 0, M.R());
  M = mundo({ msgs: conversa0(), props: vivos, env: { B898: '0' } }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('1f B898 = 0: dorme como antes', M.nc(1001) === 0 && !M.R().ac898, M.R());
  // 1g. de noite não acorda; às 8h sim (mesmo em feriado: só leitura)
  M = mundo({ msgs: conversa0(), props: vivos }); M.poe('rpt:1001', dorme({ stT: BR(2026, 12, 24, 18, 0) })); await M.roda(BR(2026, 12, 24, 21, 30));
  T('1g 21h30: não acorda', M.nc(1001) === 0, M.S.pedidos); await M.roda(BR(2026, 12, 25, 7, 59)); T('1g 07h59: não acorda', M.nc(1001) === 0, M.S.pedidos);
  await M.roda(BR(2026, 12, 25, 8, 1)); T('1g 08h01: acorda e lê (nada vai ao cliente)', M.nc(1001) === 1 && M.cli().length === 0 && M.R().prox === DIA3, M.R());
  // 1h. espera curta (até 45 min) segue o relógio dela
  M = mundo({ msgs: conversa0(), props: vivos }); AGORA = BR(2026, 12, 24, 12, 1); M.poe('rpt:1001', dorme({ prox: AGORA + 30 * MIN, stT: T1001 - 3 * H })); await M.roda(AGORA);
  T('1h linha que acorda sozinha em 30 min não é mexida', M.nc(1001) === 0 && !M.R().ac898, M.R());
  // 1i. leitura de status zerada por falha (stT = 0) não vira acordar toda volta: vale a hora em que acordou por último
  M = mundo({ msgs: conversa0(), props: vivos }); M.poe('rpt:1001', dorme({ stT: 0, ac898: BR(2026, 12, 24, 11, 0) })); await M.roda(BR(2026, 12, 24, 12, 1));
  T('1i acordada há 1 h: espera completar as 2 h', M.nc(1001) === 0, M.S.pedidos);
  await M.roda(BR(2026, 12, 24, 13, 1)); T('1i completou 2 h: acorda', M.nc(1001) === 1, M.S.pedidos);
  // 1j. até 6 por volta (B898_LOTE); as outras ficam para a volta seguinte
  { const ps = []; M = mundo({ msgs: conversa0(), props: ps }); for (let i = 0; i < 8; i++) { ps.push(prop(2001 + i, 'AG SALDO'), prop(3001 + i, 'AGUARDA SLDO PORT')); M.poe('rpt:' + (2001 + i), dorme({ id: 2001 + i, refin: 3001 + i, fone: '55119000008' + (10 + i), st: { [2001 + i]: 'AG SALDO', [3001 + i]: 'AGUARDA SLDO PORT' }, num: '98000' + (2001 + i) })); }
    await M.roda(BR(2026, 12, 24, 12, 1)); const n1 = M.cnt('b898_acorda'); await M.roda(AGORA + MIN); const n2 = M.cnt('b898_acorda'); await M.roda(AGORA + MIN);
    T('1j 8 linhas dormindo: 6 na 1ª volta, 2 na 2ª, nenhuma na 3ª', n1 === 6 && n2 === 8 && M.cnt('b898_acorda') === 8 && M.cli().length === 0, { n1, n2, n3: M.cnt('b898_acorda') });
    M = mundo({ msgs: conversa0(), props: ps, env: { B898_LOTE: '3', B898_H: '1' } }); for (let i = 0; i < 4; i++) M.poe('rpt:' + (2001 + i), dorme({ id: 2001 + i, refin: 3001 + i, fone: '55119000008' + (10 + i), st: { [2001 + i]: 'AG SALDO', [3001 + i]: 'AGUARDA SLDO PORT' }, num: '98000' + (2001 + i) }));
    await M.roda(BR(2026, 12, 24, 11, 1)); T('1j chaves B898_H (1 h) e B898_LOTE (3) valem', M.cnt('b898_acorda') === 3, M.cnt('b898_acorda')); } }

// ---------- 2. SALDO: a portabilidade saiu de AG SALDO para averbação → aviso no mesmo dia e fim ----------
{ let M = mundo({ msgs: conversa0(), props: voltou }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); let R = M.R();
  T('2a o cliente recebe UMA mensagem: o aviso do saldo', M.cli().length === 1 && /^Cliente, boa notícia 🙏 A Facta liberou o saldo da sua portabilidade e ela já está na fase final no C6\./.test(M.cli()[0]), M.cli());
  T('2a foi pela fila do WhatsApp Web (janela de 24 h fechada), sem o cabeçalho de Dia', M.fila().filter(x => /^RPT_1001_/.test(x.h)).length === 1 && !/Dia \d de 5/.test(M.cli()[0]), M.fila());
  T('2a o agente NÃO é chamado para dizer a mesma coisa', M.agente() === 0, M.motivo());
  T('2a a régua encerra dizendo o que aconteceu (e o funil continua reconhecendo: começa por "régua completa")', /^régua completa \(o saldo voltou em 24\/12 → cliente avisado; sem mais mensagens de Dia; B898\)$/.test(R.fim || ''), R.fim);
  T('2a a chave do aviso não fica gravada na linha', !('ch898' in R), R);
  T('2a guarda a passagem e conta', R.sv898 === AGORA && R.svK898 === 'ok' && /AG SALDO → EM AVERBACAO/.test(R.svDe898) && M.cnt('b898_saldo') === 1 && /o saldo voltou \(AG SALDO → EM AVERBACAO\) → cliente avisado \(pela fila do WhatsApp Web\) e a régua encerra/.test(M.reg()), { R, reg: M.reg() });
  T('2a a linha do registro não é contada como falha', !/PENDENTE|N[ÃA]O lida|n[ãa]o apareceu|falhou|PAROU|n[ãa]o consegui|n[ãa]o deu|recusou|travou|sem resultado|erro ao/i.test(M.reg()), M.reg());
  T('2a no funil o card vai para "Saldo pago - refin averbando"', W.pfFase(R, AGORA, [{ de: 'New Corban · status do banco', tx: 'EM AVERBACAO' }], true) === 'averb', W.pfFase(R, AGORA, [{ de: 'New Corban · status do banco', tx: 'EM AVERBACAO' }], true));
  await M.roda(BR(2026, 12, 28, 10, 5)); await M.roda(BR(2026, 12, 29, 10, 5)); await M.roda(BR(2026, 12, 30, 10, 5));
  T('2a nenhuma mensagem de Dia depois do saldo (nem "hoje termina o prazo")', M.cli().length === 1, M.cli());
  // 2b. janela de 24 h aberta → pelo Zap
  const tCli = BR(2026, 12, 24, 9, 0); M = mundo({ msgs: conversa0().concat([m('usuario', tCli, 'ok')]), props: voltou }); M.poe('rpt:1001', dorme({ lido: tCli })); await M.roda(BR(2026, 12, 24, 12, 1)); R = M.R();
  T('2b janela aberta: o aviso sai pelo Zap', M.S.envios.length === 1 && SV.test(M.S.envios[0].texto) && M.fila().filter(x => /^RPT_/.test(x.h)).length === 0 && /cliente avisado \(pelo Zap\)/.test(M.reg()) && /cliente avisado/.test(R.fim), { e: M.S.envios, reg: M.reg() });
  // 2c. já está dito na conversa (alguém avisou com o mesmo texto): não repete
  M = mundo({ msgs: conversa0().concat([m('atendente', BR(2026, 12, 24, 11, 0), W.RPT_TX.sv('Cliente', 'Facta', 1))]), props: voltou }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); R = M.R();
  T('2c aviso já está na conversa: não manda de novo e encerra', M.cli().length === 0 && /cliente avisado/.test(R.fim) && /já estava dito na conversa/.test(M.reg()), { c: M.cli(), reg: M.reg() });
  // 2d. B898_AVISO = 0: sem o texto novo; o agente é chamado como antes e a régua encerra
  M = mundo({ msgs: conversa0(), props: voltou, env: { B898_AVISO: '0' } }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); R = M.R();
  T('2d B898_AVISO = 0: nada novo ao cliente, agente chamado como antes', M.cli().length === 0 && M.agente() >= 1 && /o status mudou de "AG SALDO" para "EM AVERBACAO"|o status mudou de "AGUARDA SLDO PORT"/.test(M.motivo()), { c: M.cli(), m: M.motivo(), ag: M.agente() });
  T('2d e a régua encerra sem mensagem de Dia', /^régua completa \(o saldo voltou em 24\/12 → agente chamado para avisar; sem mais mensagens de Dia; B898\)$/.test(R.fim || '') && M.cnt('b898_semaviso') === 0, R.fim);
  // 2e. B898_SALDO = 0: como antes — agente chamado, a linha segue e o "Dia 3" sai mesmo com o saldo de volta
  M = mundo({ msgs: conversa0(), props: voltou, env: { B898_SALDO: '0' } }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); R = M.R();
  T('2e B898_SALDO = 0: como antes (agente chamado, linha viva, nada ao cliente)', !R.fim && !R.sv898 && M.agente() >= 1 && M.cli().length === 0 && R.st[1001] === 'EM AVERBACAO', { R, ag: M.agente() });
  await M.roda(BR(2026, 12, 28, 10, 5)); T('2e e o defeito antigo aparece: "Dia 3" depois do saldo', M.cli().length === 1 && /Dia 3 de 5/.test(M.cli()[0]), M.cli());
  // 2f. B898 = 0: nada muda até a linha acordar sozinha
  M = mundo({ msgs: conversa0(), props: voltou, env: { B898: '0' } }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('2f B898 = 0: no mesmo dia ninguém vê o saldo', M.nc(1001) === 0 && M.cli().length === 0 && M.agente() === 0, M.S.pedidos);
  await M.roda(BR(2026, 12, 28, 10, 5)); T('2f só no dia útil seguinte: agente chamado e "Dia 3" enviado (como antes)', M.agente() >= 1 && M.cli().length === 1 && /Dia 3 de 5/.test(M.cli()[0]) && !M.R().fim, { c: M.cli(), R: M.R() }); }

// ---------- 3. C6: o refin sai de AGUARDA SLDO PORT para averbação antes de a portabilidade mudar ----------
{ let M = mundo({ msgs: conversa0(), props: [prop(1001, 'AG SALDO'), prop(1002, 'AGUARDA AVERB PORT')] }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); let R = M.R();
  T('3a refin do C6 mudou primeiro: aviso ao cliente, sem agente, régua encerra', M.cli().length === 1 && SV.test(M.cli()[0]) && M.agente() === 0 && /cliente avisado/.test(R.fim || '') && /AGUARDA SLDO PORT → AGUARDA AVERB PORT/.test(R.svDe898), { R, c: M.cli() });
  // 3b. outro banco (não C6): a perna do refin não vale como sinal — segue como antes
  M = mundo({ msgs: conversa0(), props: [prop(1001, 'AG SALDO', { banco: 'Banco Facta' }), prop(1002, 'AGUARDA AVERB PORT', { banco: 'Banco Facta' })] }); M.poe('rpt:1001', dorme({ c6: 0 })); await M.roda(BR(2026, 12, 24, 12, 1)); R = M.R();
  T('3b banco que não é o C6: sem aviso pelo refin; agente chamado como antes e a linha segue', M.cli().length === 0 && !R.fim && !R.sv898 && M.agente() === 1 && /\(refin\)/.test(M.motivo()), { R, m: M.motivo() });
  // 3c. FACTA: a portabilidade sai de AGUARDA RETORNO CIP para averbação
  M = mundo({ msgs: conversa0(), props: [prop(1001, 'AGUARDA AVERBACAO - AUTORIZADO', { banco: 'Banco Facta' }), prop(1002, 'AGUARDA FINALIZACAO PORTABILIDADE', { banco: 'Banco Facta' })] }); M.poe('rpt:1001', dorme({ c6: 0, cip: 0, cipOk893: 0, bco: 'Banrisul', st: { 1001: 'AGUARDA RETORNO CIP', 1002: 'AGUARDA FINALIZACAO PORTABILIDADE' } })); await M.roda(BR(2026, 12, 24, 12, 1)); R = M.R();
  T('3c outro banco pela perna da portabilidade: aviso com "no banco novo"', M.cli().length === 1 && /^Cliente, boa notícia 🙏 O Banrisul liberou o saldo da sua portabilidade e ela já está na fase final no banco novo\./.test(M.cli()[0]) && M.agente() === 0 && /cliente avisado/.test(R.fim || ''), { R, c: M.cli() }); }

// ---------- 4. o saldo voltou pedindo AJUSTAR REFIN: nada ao cliente, agente chamado, régua encerra ----------
{ const M = mundo({ msgs: conversa0(), props: [prop(1001, 'AJUSTAR REFIN'), prop(1002, 'AGUARDA SLDO PORT')] }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); const R = M.R();
  T('4 nada vai ao cliente (o valor pode mudar)', M.cli().length === 0, M.cli());
  T('4 o agente é chamado como sempre', M.agente() === 1 && /o status mudou de "AG SALDO" para "AJUSTAR REFIN" \(port\)/.test(M.motivo()), M.motivo());
  T('4 a régua encerra e conta', /^régua completa \(o saldo voltou em 24\/12 e o banco pede ajustar o refin → agente chamado; sem mais mensagens de Dia; B898\)$/.test(R.fim || '') && R.svK898 === 'aj' && M.cnt('b898_ajuste') === 1 && M.cnt('b898_saldo') === 0, R);
  T('4 no funil: "Saldo voltou - ajustar refin"', W.pfFase(R, AGORA, [{ de: 'New Corban · status do banco', tx: 'AJUSTAR REFIN' }], true) === 'ajuste', W.pfFase(R, AGORA, [{ de: 'New Corban · status do banco', tx: 'AJUSTAR REFIN' }], true));
  await M.roda(BR(2026, 12, 28, 10, 5)); T('4 nenhuma mensagem de Dia depois', M.cli().length === 0, M.cli()); }

// ---------- 5. reprovada e paga continuam como antes ----------
{ let M = mundo({ msgs: conversa0(), props: [Object.assign(prop(1001, 'REPROVADA'), { stage: 'refused' }), prop(1002, 'AGUARDA SLDO PORT')] }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); let R = M.R();
  T('5a reprovada no mesmo dia: a régua vê em até 2 h, para e chama o agente para refazer (B817), sem aviso de saldo', /^proposta 1001 REPROVADA/.test(R.fim || '') && !R.sv898 && M.cli().every(t => !SV.test(t)) && M.agente() === 1, { R, c: M.cli(), m: M.motivo() });
  const pago = [Object.assign(prop(1001, 'PAGO'), { stage: 'paid' }), Object.assign(prop(1002, 'PAGO'), { stage: 'paid', proposal: { product: { id: 10 }, bank: { id: 626, name: 'Banco C6' }, released_amount: 3021.27 } })];
  M = mundo({ msgs: conversa0(), props: pago }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); R = M.R();
  T('5b refin pago na mesma leitura: só a comemoração, sem o aviso do saldo', R.fim === 'portabilidade paga' && M.cli().length === 1 && /portabilidade foi concluída/.test(M.cli()[0]) && !SV.test(M.cli()[0]), { R, c: M.cli() });
  // 5c. portabilidade sem refin, paga: comemoração e nenhuma marca de 'saldo voltou' na linha
  M = mundo({ msgs: conversa0(), props: [Object.assign(prop(1001, 'PAGO'), { stage: 'paid' })] }); M.poe('rpt:1001', dorme({ refin: 0, st: { 1001: 'AG SALDO' } })); await M.roda(BR(2026, 12, 24, 12, 1)); R = M.R();
  T('5c portabilidade pura paga: comemoração, sem marcar volta do saldo', R.fim === 'portabilidade paga' && !R.sv898 && M.cli().length === 1 && /portabilidade foi concluída/.test(M.cli()[0]), { R, c: M.cli() }); }

// ---------- 6. linha que já está depois do saldo sem a passagem ter sido vista ----------
{ let M = mundo({ msgs: conversa0(), props: voltou }); M.poe('rpt:1001', regua({ passo: 2, prox: 0, stT: 0, st: { 1001: 'EM AVERBACAO', 1002: 'AGUARDA AVERB PORT' } })); await M.roda(BR(2026, 12, 28, 10, 5)); let R = M.R();
  T('6a já em averbação na hora do Dia 3: nenhuma mensagem de Dia, régua encerra, sem aviso (não se sabe quando voltou)', M.cli().length === 0 && /^régua completa \(a portabilidade já passou do saldo → sem mensagens de Dia; B898\)$/.test(R.fim || '') && M.cnt('b898_jadepois') === 1 && M.agente() === 0, { R, c: M.cli() });
  T('6a o registro não conta como falha', /a portabilidade já passou do saldo \("EM AVERBACAO"\) → a régua encerra sem mandar mensagem de Dia/.test(M.reg()) && !/PAROU|n[ãa]o consegui|falhou/i.test(M.reg()), M.reg());
  M = mundo({ msgs: conversa0(), props: voltou, env: { B898_SALDO: '0' } }); M.poe('rpt:1001', regua({ passo: 2, prox: 0, stT: 0, st: { 1001: 'EM AVERBACAO', 1002: 'AGUARDA AVERB PORT' } })); await M.roda(BR(2026, 12, 28, 10, 5));
  T('6a B898_SALDO = 0: como antes, o "Dia 3" sai', M.cli().length === 1 && /Dia 3 de 5/.test(M.cli()[0]) && !M.R().fim, M.cli());
  // 6b. AJUSTAR REFIN depois da CIP, sem passagem vista: encerra calada; antes da CIP: a régua segue
  M = mundo({ msgs: conversa0(), props: [prop(1001, 'AJUSTAR REFIN'), prop(1002, 'AGUARDA SLDO PORT')] }); M.poe('rpt:1001', regua({ passo: 2, prox: 0, stT: 0, st: { 1001: 'AJUSTAR REFIN', 1002: 'AGUARDA SLDO PORT' } })); await M.roda(BR(2026, 12, 28, 10, 5));
  T('6b AJUSTAR REFIN depois da CIP: sem mensagem de Dia', M.cli().length === 0 && /já passou do saldo/.test(M.R().fim || ''), M.R());
  M = mundo({ msgs: conversa0(), props: [prop(1001, 'AJUSTAR REFIN'), prop(1002, 'AJUSTAR MARGEM')] }); M.poe('rpt:1001', regua({ passo: 2, prox: 0, stT: 0, cip: 0, cipOk893: 0, st: { 1001: 'AJUSTAR REFIN', 1002: 'AJUSTAR MARGEM' } })); await M.roda(BR(2026, 12, 28, 10, 5));
  T('6b AJUSTAR REFIN ANTES da CIP (ajuste de digitação): a régua segue como antes', !M.R().fim && M.cli().length === 1 && /Dia 3 de 5/.test(M.cli()[0]), { R: M.R(), c: M.cli() });
  // 6c. linha normal (esperando o saldo): nada muda
  M = mundo({ msgs: conversa0(), props: vivos }); M.poe('rpt:1001', regua({ passo: 2, prox: 0, stT: 0 })); await M.roda(BR(2026, 12, 28, 10, 5));
  T('6c esperando o saldo: Dia 3 normal', M.cli().length === 1 && /Dia 3 de 5/.test(M.cli()[0]) && !M.R().fim && !M.R().sv898, M.cli()); }

// ---------- 7. o aviso não consegue sair ----------
{ // 7a. sem Zap e sem WhatsApp Web (B766 = 0): tenta de 30 em 30 min; na 6ª, chama o agente e encerra
  let M = mundo({ msgs: conversa0(), props: voltou, env: { B766: '0' } }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 9, 1) + 3 * H); let R = M.R();
  T('7a 1ª tentativa sem sair: não encerra, tenta em 30 min, agente ainda não', !R.fim && !('ch898' in R) && R.svT898 === 1 && R.prox === AGORA + 30 * MIN && M.cli().length === 0 && M.agente() === 0 && /o aviso ao cliente ainda não saiu/.test(M.reg()), { R, reg: M.reg() });
  for (let i = 0; i < 4; i++) await M.roda(AGORA + 31 * MIN); R = M.R();
  T('7a 5 tentativas: ainda esperando, calada', !R.fim && R.svT898 === 5 && M.agente() === 0 && M.cli().length === 0, R);
  await M.roda(AGORA + 31 * MIN); R = M.R();
  T('7a 6ª tentativa: agente chamado para avisar, régua encerra e a falha fica no registro', /agente chamado para avisar/.test(R.fim || '') && M.agente() === 1 && /O SALDO VOLTOU/.test(M.motivo()) && M.cnt('b898_semaviso') === 1 && /não consegui avisar o cliente da volta do saldo/.test(M.reg()), { R, m: M.motivo() });
  // 7b. 20h30 (WhatsApp Web só até as 20h): espera a manhã seguinte
  M = mundo({ msgs: conversa0(), props: voltou }); M.poe('rpt:1001', dorme({ stT: BR(2026, 12, 24, 18, 0) })); await M.roda(BR(2026, 12, 24, 20, 30)); R = M.R();
  T('7b 20h30: visto, mas o aviso não sai de noite', !R.fim && R.sv898 === AGORA && M.cli().length === 0 && R.prox === AGORA + 30 * MIN, R);
  await M.roda(BR(2026, 12, 24, 21, 1)); T('7b 21h: guarda para as 8h', M.cli().length === 0 && M.R().prox === BR(2026, 12, 25, 8, 0) && !M.R().fim, M.R());
  await M.roda(BR(2026, 12, 25, 8, 1)); R = M.R(); T('7b 8h do dia seguinte: o aviso sai e a régua encerra', M.cli().length === 1 && SV.test(M.cli()[0]) && /cliente avisado/.test(R.fim || '') && M.agente() === 0, { R, c: M.cli() }); }

// ---------- 8. cliente com várias trocas ----------
{ const ps = [prop(1001, 'EM AVERBACAO'), prop(1002, 'AGUARDA AVERB PORT'), prop(1003, 'EM AVERBACAO'), prop(1004, 'AGUARDA AVERB PORT')];
  let M = mundo({ msgs: conversa0(), props: ps }); M.poe('rpt:1001', dorme()); M.poe('rpt:1003', dorme({ id: 1003, refin: 1004, num: '980000003', passo: 3, st: { 1003: 'AG SALDO', 1004: 'AGUARDA SLDO PORT' } })); await M.roda(BR(2026, 12, 24, 12, 1));
  T('8a duas trocas do MESMO banco de origem voltam no mesmo dia: 1 aviso só (mesmo com passos diferentes)', M.cli().length === 1 && /cliente avisado/.test(M.R(1001).fim || '') && /cliente avisado/.test(M.R(1003).fim || '') && /já avisado hoje por outra troca do mesmo banco/.test(M.reg()), { c: M.cli(), reg: M.reg() });
  M = mundo({ msgs: conversa0(), props: ps }); M.poe('rpt:1001', dorme()); M.poe('rpt:1003', dorme({ id: 1003, refin: 1004, num: '980000003', bco: 'Banrisul', st: { 1003: 'AG SALDO', 1004: 'AGUARDA SLDO PORT' } })); await M.roda(BR(2026, 12, 24, 12, 1));
  T('8b bancos de origem diferentes: um aviso para cada, com o nome de cada banco', M.cli().length === 2 && M.cli().some(t => /A Facta liberou/.test(t)) && M.cli().some(t => /O Banrisul liberou/.test(t)), M.cli());
  // 8c. uma voltou, a outra não: só a que voltou encerra; a outra segue com as mensagens de Dia
  M = mundo({ msgs: conversa0(), props: [prop(1001, 'EM AVERBACAO'), prop(1002, 'AGUARDA AVERB PORT'), prop(1003, 'AG SALDO'), prop(1004, 'AGUARDA SLDO PORT')] }); M.poe('rpt:1001', dorme()); M.poe('rpt:1003', dorme({ id: 1003, refin: 1004, num: '980000003', bco: 'Banrisul', st: { 1003: 'AG SALDO', 1004: 'AGUARDA SLDO PORT' } })); await M.roda(BR(2026, 12, 24, 12, 1));
  T('8c uma voltou e a outra não: 1 aviso; a outra linha segue viva', M.cli().length === 1 && /A Facta liberou/.test(M.cli()[0]) && !!M.R(1001).fim && !M.R(1003).fim && M.R(1003).prox === DIA3, { a: M.R(1001), b: M.R(1003) });
  await M.roda(BR(2026, 12, 28, 10, 5)); T('8c no dia útil seguinte a outra recebe o Dia 3 do banco dela', M.cli().length === 2 && /Dia 3 de 5/.test(M.cli()[1]) && /Banrisul/.test(M.cli()[1]), M.cli());
  // 8d. o Dia do dia e o aviso do saldo no mesmo dia não se confundem na trava de 1 mensagem por passo
  M = mundo({ msgs: conversa0(), props: [prop(1001, 'AG SALDO'), prop(1002, 'AGUARDA SLDO PORT')] }); M.poe('rpt:1001', regua({ passo: 2, prox: 0, stT: 0 })); await M.roda(BR(2026, 12, 28, 10, 5));
  T('8d de manhã sai o Dia 3', M.cli().length === 1 && /Dia 3 de 5/.test(M.cli()[0]), M.cli()); M.S.props.splice(0, 2, prop(1001, 'EM AVERBACAO'), prop(1002, 'AGUARDA AVERB PORT')); await M.roda(BR(2026, 12, 28, 12, 6));
  T('8d à tarde o saldo volta: o aviso sai no mesmo dia (não é barrado pela trava do Dia) e a régua encerra', M.cli().length === 2 && SV.test(M.cli()[1]) && /cliente avisado/.test(M.R().fim || ''), { c: M.cli(), R: M.R() });
  await M.roda(BR(2026, 12, 29, 10, 5)); T('8d e o Dia 4 não sai', M.cli().length === 2, M.cli()); }

// ---------- 9. visto de noite (linha acordada no horário dela) ----------
{ const M = mundo({ msgs: conversa0(), props: voltou }); M.poe('rpt:1001', regua({ passo: 2, prox: 0, stT: 0 })); await M.roda(BR(2026, 12, 24, 22, 0)); let R = M.R();
  T('9 22h: a passagem é anotada, nada sai, espera as 8h', R.sv898 === AGORA && !R.fim && M.cli().length === 0 && M.agente() === 0 && R.prox === BR(2026, 12, 25, 8, 0), R);
  await M.roda(BR(2026, 12, 25, 8, 1)); R = M.R(); T('9 8h: aviso e fim, com a data em que o saldo voltou', M.cli().length === 1 && SV.test(M.cli()[0]) && /o saldo voltou em 24\/12 → cliente avisado/.test(R.fim || '') && M.agente() === 0, { R, c: M.cli() }); }

// ---------- 10. acordar também serve para o resto da régua ----------
{ // 10a. o cliente respondeu COMBINADO depois da mensagem do dia: a resposta padrão sai em até 2 h (antes, só no dia útil seguinte)
  const tC = BR(2026, 12, 24, 11, 30); let M = mundo({ msgs: conversa0().concat([m('usuario', tC, 'Combinado')]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); let R = M.R();
  T('10a COMBINADO respondido em até 2 h', M.cli().length === 1 && /acompanho a sua portabilidade de perto/.test(M.cli()[0]) && R.lido === tC && R.prox === DIA3 && R.passo === 2 && !R.fim, { R, c: M.cli() });
  // 10b. par do C6 reprovado na esteira com a linha dormindo (régua começou no dia e ainda não tinha a esteira): a régua vê em até 2 h
  M = mundo({ msgs: conversa0(), props: [prop(1001, 'AGUARDA REFIN'), prop(1002, 'ANALISE DOCUMENTAL')] }); M.KVM.set('c6_esteira', JSON.stringify({ t: BR(2026, 12, 24, 12, 0), tl: BR(2026, 12, 24, 12, 0), p: { '980000001': { s: 'REP', a: 'REPROVADA', f: 'CANCELADO', c: CPF, n: 'CLIENTE TESTE', d: '24/12' } } }));
  M.poe('rpt:1001', regua({ passo: 0, cip: 0, cipOk893: 0, d0: BR(2026, 12, 24, 9, 59), lido: BR(2026, 12, 24, 9, 59), cria: BR(2026, 12, 24, 9, 57), ass: BR(2026, 12, 24, 9, 57), prox: DIA3, stT: BR(2026, 12, 24, 9, 59), st: { 1001: 'AGUARDA REFIN', 1002: 'ANALISE DOCUMENTAL' } })); await M.roda(BR(2026, 12, 24, 12, 1)); R = M.R();
  T('10b esteira diz REPROVADA: a régua acorda, não manda nada e passa a conferir o New Corban de 10 em 10 min', !R.fim && R.e818 === 1 && R.prox === AGORA + 10 * MIN && M.cli().length === 0 && /está REPROVADA na esteira do banco/.test(M.reg()), { R, reg: M.reg() });
  M.S.props.splice(0, 1, Object.assign(prop(1001, 'REPROVADA'), { stage: 'refused' })); await M.roda(AGORA + 11 * MIN); R = M.R();
  T('10b New Corban confirma: para e chama o agente para refazer (B817) no mesmo dia', /^proposta 1001 REPROVADA/.test(R.fim || '') && M.agente() === 1 && M.cli().length === 0, { R, m: M.motivo() });
  M = mundo({ msgs: conversa0(), props: [prop(1001, 'AGUARDA REFIN'), prop(1002, 'ANALISE DOCUMENTAL')], env: { B898_ACORDA: '0' } }); M.KVM.set('c6_esteira', JSON.stringify({ t: BR(2026, 12, 24, 12, 0), tl: BR(2026, 12, 24, 12, 0), p: { '980000001': { s: 'REP', a: 'REPROVADA', f: 'CANCELADO', c: CPF, n: 'CLIENTE TESTE', d: '24/12' } } }));
  M.poe('rpt:1001', regua({ passo: 0, cip: 0, cipOk893: 0, d0: BR(2026, 12, 24, 9, 59), lido: BR(2026, 12, 24, 9, 59), prox: DIA3, stT: BR(2026, 12, 24, 9, 59), st: { 1001: 'AGUARDA REFIN', 1002: 'ANALISE DOCUMENTAL' } })); await M.roda(BR(2026, 12, 24, 12, 1));
  T('10b desligado: a linha dorme até 28/12 sem ver a reprovação (como antes)', !M.R().e818 && M.R().prox === DIA3 && M.nc(1001) === 0, M.R());
  // 10c. linha em pausa do B893 (oferta do banco antigo): acordar não tira da pausa nem manda nada
  M = mundo({ msgs: conversa0().concat([m('usuario', BR(2026, 12, 24, 10, 30), 'O banco baixou os juros pra eu ficar')]), props: vivos }); M.poe('rpt:1001', dorme({ lido: BR(2026, 12, 24, 10, 30), pz893: BR(2026, 12, 24, 10, 30), pzT893: BR(2026, 12, 24, 10, 31), prox: BR(2026, 12, 24, 14, 31), stT: BR(2026, 12, 24, 10, 31) })); await M.roda(BR(2026, 12, 24, 12, 40)); R = M.R();
  T('10c pausa por oferta continua pausa (sem resposta nossa): nada ao cliente', !!R.pz893 && !R.fim && M.cli().length === 0 && M.nc(1001) === 1, R); }

// ---------- 11. acordar nunca manda mensagem de Dia fora da hora dela ----------
{ // 11a. pausa do B893 que acabou no sábado: a régua marcou segunda 10h; acordar no sábado e no domingo não manda o Dia atrasado
  const tCli = BR(2026, 12, 17, 15, 0), tResp = BR(2026, 12, 18, 10, 5); const M = mundo({ msgs: [m('bot', BR(2026, 12, 15, 10, 0), D0_TX), m('usuario', tCli, 'vou pensar'), m('atendente', tResp, 'me manda a proposta deles que eu comparo')], props: vivos });
  M.poe('rpt:1001', regua({ d0: BR(2026, 12, 15, 10, 0), cip: BR(2026, 12, 15, 12, 0), cria: BR(2026, 12, 15, 9, 0), ass: BR(2026, 12, 15, 9, 0), lido: tCli, passo: 2, prox: BR(2026, 12, 21, 10, 0), stT: BR(2026, 12, 19, 9, 0) }));
  await M.roda(BR(2026, 12, 19, 11, 30)); let R = M.R();   // sábado
  T('11a sábado: acorda, lê o status e NÃO manda o Dia atrasado', M.nc(1001) === 1 && M.cli().length === 0 && R.prox === BR(2026, 12, 21, 10, 0) && R.passo === 2 && !R.fim, { R, c: M.cli() });
  await M.roda(BR(2026, 12, 20, 15, 0)); T('11a domingo: idem', M.cli().length === 0 && M.R().prox === BR(2026, 12, 21, 10, 0), M.R());
  await M.roda(BR(2026, 12, 21, 10, 0)); R = M.R(); T('11a segunda 10h: o Dia certo sai (Dia 4 do envio de 15/12), uma vez', M.cli().length === 1 && /Dia 4 de 5/.test(M.cli()[0]) && R.passo === 4, { R, c: M.cli() });
  // 11b. linha com Dia vencido guardado pelo relógio (prox no futuro): acordar não adianta a mensagem
  const M2 = mundo({ msgs: conversa0(), props: vivos }); M2.poe('rpt:1001', regua({ passo: 0, prox: DIA3, stT: T1001 })); await M2.roda(BR(2026, 12, 24, 12, 1));
  T('11b Dias 1 e 2 já vencidos, mas a linha só acorda sozinha em 28/12: nada sai agora', M2.cli().length === 0 && M2.R().prox === DIA3 && M2.nc(1001) === 1, { R: M2.R(), c: M2.cli() });
  await M2.roda(BR(2026, 12, 28, 10, 5)); T('11b em 28/12 sai o Dia do dia (3), uma vez', M2.cli().length === 1 && /Dia 3 de 5/.test(M2.cli()[0]), M2.cli()); }

// ---------- 12. leitura que não responde no meio do caminho não adianta mensagem de Dia ----------
{ const tCli = BR(2026, 12, 17, 15, 0), tResp = BR(2026, 12, 18, 10, 5); const M = mundo({ msgs: [m('bot', BR(2026, 12, 15, 10, 0), D0_TX), m('usuario', tCli, 'vou pensar'), m('atendente', tResp, 'me manda a proposta deles que eu comparo')], props: [] });
  M.poe('rpt:1001', regua({ d0: BR(2026, 12, 15, 10, 0), cip: BR(2026, 12, 15, 12, 0), cria: BR(2026, 12, 15, 9, 0), ass: BR(2026, 12, 15, 9, 0), lido: tCli, passo: 2, prox: BR(2026, 12, 21, 10, 0), stT: BR(2026, 12, 19, 9, 0) }));
  await M.roda(BR(2026, 12, 19, 11, 30)); let R = M.R();   // sábado; o New Corban não responde (404 na portabilidade)
  T('12a New Corban sem resposta ao acordar: tenta em 3 min e guarda a hora em que a linha ia acordar sozinha', R.prox === AGORA + 3 * MIN && R.fw898 === BR(2026, 12, 21, 10, 0) && R.stF === 1 && M.cli().length === 0, R);
  M.S.props.push(...vivos); await M.roda(AGORA + 4 * MIN); R = M.R();
  T('12a leitura voltou (ainda sábado): nada de Dia atrasado; a linha volta a dormir até segunda 10h', M.cli().length === 0 && R.prox === BR(2026, 12, 21, 10, 0) && !R.fw898 && R.passo === 2 && !R.stF, { R, c: M.cli() });
  await M.roda(BR(2026, 12, 21, 10, 0)); T('12a segunda 10h: o Dia certo sai, uma vez', M.cli().length === 1 && /Dia 4 de 5/.test(M.cli()[0]), M.cli());
  // 12b. a hora guardada já passou (a espera curta durou até depois dela): volta ao normal
  const M2 = mundo({ msgs: conversa0(), props: vivos }); M2.poe('rpt:1001', regua({ passo: 2, prox: 0, stT: 0, fw898: BR(2026, 12, 28, 10, 0) })); await M2.roda(BR(2026, 12, 28, 10, 5));
  T('12b hora guardada vencida: mensagem de Dia normal e a marca some', M2.cli().length === 1 && /Dia 3 de 5/.test(M2.cli()[0]) && !M2.R().fw898, M2.R()); }

// ---------- 13. o saldo voltou e outra perna pede ação: o agente continua sendo chamado para ela ----------
{ let M = mundo({ msgs: conversa0(), props: [prop(1001, 'EM AVERBACAO'), prop(1002, 'AGUARDA DESBLOQ BNF')] }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); let R = M.R();
  T('13a refin foi para AGUARDA DESBLOQ BNF na mesma leitura: aviso do saldo ao cliente E agente chamado para o desbloqueio', M.cli().length === 1 && SV.test(M.cli()[0]) && M.agente() === 1 && /para "AGUARDA DESBLOQ BNF" \(refin\)/.test(M.motivo()) && /cliente avisado/.test(R.fim || ''), { c: M.cli(), m: M.motivo(), R });
  T('13a e o texto de desbloqueio de ANTES do saldo ("o banco ainda não consegue pedir o saldo") não sai', !M.cli().some(t => /bloqueado para empr/.test(t)), M.cli());
  // 13b. outro banco: a perna do refin anda junto (averbação) → sem agente repetindo o aviso
  M = mundo({ msgs: conversa0(), props: [prop(1001, 'AGUARDA AVERBACAO - AUTORIZADO', { banco: 'Banco Facta' }), prop(1002, 'AGUARDA AVERBACAO - AUTORIZADO', { banco: 'Banco Facta' })] }); M.poe('rpt:1001', dorme({ c6: 0, cip: 0, cipOk893: 0, bco: 'Banrisul', st: { 1001: 'AGUARDA RETORNO CIP', 1002: 'AGUARDA FINALIZACAO PORTABILIDADE' } })); await M.roda(BR(2026, 12, 24, 12, 1));
  T('13b as duas pernas seguiram: 1 aviso, agente não chamado', M.cli().length === 1 && SV.test(M.cli()[0]) && M.agente() === 0, { c: M.cli(), m: M.motivo() }); }

console.log('teste_b898: ' + ok + ' ok, ' + er + ' erro(s)'); if (er) process.exit(1);
