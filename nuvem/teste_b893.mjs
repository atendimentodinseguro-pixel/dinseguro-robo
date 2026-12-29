// Teste do B893 — régua da portabilidade: (1) cliente que fala de oferta/desistência PAUSA a régua em vez de encerrar;
// (2) os 5 dias úteis contam do ENVIO À CIP, mesmo quando a régua começou depois dele.
// uso: TZ=UTC node --no-warnings nuvem/teste_b893.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: CPFs, telefones, nomes e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, (h || 0) + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 23, 10, 5); const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b893_teste.mjs', SRC.replace('export default {', 'const WORKER893 = {') + '\nexport { rptRoda, rptUtil, pfFase, b893P, b893C, rptDia893, rptDM893, rptEhUtil893, rptAntes893, rptEnvio893, rptBase893 };\n');
const W = await import('/tmp/worker_b893_teste.mjs');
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
  return { db, env, S, kv, poe, cnt, reg, fila, cli, avisos, agente, motivo, obsLidas, R, roda };
}
const m = (autor, t, tx) => ({ autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const prop = (id, desc, extra = {}) => Object.assign({ id, stage: 'in_progress', customer: { cpf: CPF, name: 'CLIENTE TESTE DA SILVA', phones: [{ area_code: '11', number: '900000893' }] }, proposal: { product: { id: 10 }, bank: { id: 626, name: extra.banco || 'Banco C6' }, released_amount: 0 }, bank_reference: { bank_status: 'ANDAMENTO', bank_status_description: desc, proposal_number: '9' + id }, contracts: [{ origin_bank_code: 149, origin_bank_name: 'Facta' }], dates: Object.assign({ created_at: '2026-12-15 00:30:00' }, extra.dates || {}) });
const vivos = [prop(1001, 'AG SALDO'), prop(1002, 'AGUARDA SLDO PORT')];
// régua já com o Dia 0 enviado em 22/12 10:00 e o pedido do saldo no mesmo dia (contagem normal: Dia 1 = 23/12)
const regua = (o = {}) => Object.assign({ id: 1001, refin: 1002, troco: 3021.27, fone: FONE, nm: 'Cliente', bco: 'Facta', conv: 'conv893', sid: SID, h: '', cria: BR(2026, 12, 22, 9, 0), prox: 0, passo: 0, st: { 1001: 'AG SALDO', 1002: 'AGUARDA SLDO PORT' }, ass: BR(2026, 12, 22, 9, 0), ret: 0, num: '980000001', c6: 1, stT: 0, par815: 1, d0: BR(2026, 12, 22, 10, 0), lido: BR(2026, 12, 22, 10, 0), cip: BR(2026, 12, 22, 12, 0), cipOk893: 1 }, o);
const D0_TX = 'Cliente, sua proposta está andando ✅ ... Responde *COMBINADO* que eu sigo acompanhando tudo por aqui.';
const OFERTA = 'Pode enviar as outras propostas?';

// ---------- 0. funções pequenas ----------
T('0 dia útil para trás: 5 dias úteis antes de 30/12 = 22/12 (pula Natal e fim de semana)', W.rptAntes893(BR(2026, 12, 30, 10, 0), 5) === BR(2026, 12, 22, 10, 0), new DataReal(W.rptAntes893(BR(2026, 12, 30, 10, 0), 5)).toISOString());
T('0 é o inverso do rptUtil', [BR(2026, 12, 28, 10), BR(2026, 12, 29, 10), BR(2026, 12, 30, 10), BR(2026, 12, 31, 10), BR(2027, 1, 4, 10), BR(2026, 12, 18, 10)].every(t => W.rptUtil(W.rptAntes893(t, 5), 5) === t));
T('0 envio à CIP nas observações do New Corban', W.rptEnvio893(['AG SALDO', 'Não existem configurações... ########## Dados de Envio Portabilidade ########## Número Único da Portabilidade: 202612180000000000000 Data/Hora de Envio: 18/12/2026 16:37:48 ######']) === BR(2026, 12, 18, 16, 37), new DataReal(W.rptEnvio893(['Data/Hora de Envio: 18/12/2026 16:37:48'])).toISOString());
T('0 dois envios: vale o último', W.rptEnvio893(['x Data/Hora de Envio: 15/12/2026 10:14:39 y', 'Data/Hora de Envio: 18/12/2026 09:00:00']) === BR(2026, 12, 18, 9, 0));
T('0 sem envio nas observações → 0 (e o retorno do saldo não confunde)', W.rptEnvio893(['AG SALDO', 'Dados de Retorno Portabilidade Data/Hora Retorno: 24/12/2026 07:56:29', '', null]) === 0 && W.rptEnvio893([]) === 0 && W.rptEnvio893(null) === 0);
{ const d0 = BR(2026, 12, 22, 14, 35), cip = BR(2026, 12, 21, 12, 0), ret = BR(2026, 12, 30, 10, 0);
  T('0 base desligada = como antes (o maior entre o envio e o Dia 0)', W.rptBase893({ d0, cip }, false) === d0 && W.rptBase893({ d0 }, false) === d0 && W.rptBase893({ d0, cip: d0 + H }, false) === d0 + H && W.rptBase893({ d0, ret }, false) === d0);
  T('0 base ligada = o envio à CIP, mesmo anterior ao Dia 0', W.rptBase893({ d0, cip }, true) === cip && W.rptBase893({ d0, cip: d0 + H }, true) === d0 + H);
  T('0 base ligada, banco que informa o retorno do saldo: o Dia 5 é essa data', W.rptUtil(W.rptBase893({ d0, ret }, true), 5) === ret);
  T('0 base ligada sem envio nem retorno = Dia 0', W.rptBase893({ d0 }, true) === d0); }
T('0 chaves: B893 = 0 desliga as duas; B893_PAUSA e B893_CIP desligam uma', W.b893P({}) && W.b893C({}) && !W.b893P({ B893: '0' }) && !W.b893C({ B893: '0' }) && !W.b893P({ B893_PAUSA: '0' }) && W.b893C({ B893_PAUSA: '0' }) && W.b893P({ B893_CIP: '0' }) && !W.b893C({ B893_CIP: '0' }));
T('0 dia útil: 24/12 sim; Natal, sábado e domingo não', W.rptEhUtil893(BR(2026, 12, 24, 11)) && !W.rptEhUtil893(BR(2026, 12, 25, 11)) && !W.rptEhUtil893(BR(2026, 12, 26, 23, 30)) && !W.rptEhUtil893(BR(2026, 12, 27, 0, 10)) && W.rptEhUtil893(BR(2026, 12, 28, 0, 10)));
T('0 dia e dd/mm de Brasília', W.rptDia893(BR(2026, 12, 23, 23, 30)) === W.rptDia893(BR(2026, 12, 23, 0, 10)) && W.rptDia893(BR(2026, 12, 24, 0, 10)) > W.rptDia893(BR(2026, 12, 23, 23, 30)) && W.rptDM893(BR(2026, 12, 9, 22, 0)) === '09/12');

// ---------- 1. PAUSA: o cliente escreve a palavra "proposta" ----------
{ const tCli = BR(2026, 12, 22, 15, 23); const conversa = [m('bot', BR(2026, 12, 22, 10, 0), D0_TX), m('usuario', tCli, OFERTA)];
  // 1a. antes (B893_PAUSA = 0): a régua encerrava para sempre
  let M = mundo({ msgs: conversa.slice(), props: vivos, env: { B893_PAUSA: '0' } }); M.poe('rpt:1001', regua()); await M.roda(BR(2026, 12, 23, 10, 5));
  T('1a desligado: a régua encerra como antes', M.R().fim === 'cliente falou de oferta/desistência' && M.cli().length === 0 && M.agente() === 1 && M.avisos().length === 1, { R: M.R(), a: M.avisos() });
  M = mundo({ msgs: conversa.slice(), props: vivos, env: { B893: '0' } }); M.poe('rpt:1001', regua()); await M.roda(BR(2026, 12, 23, 10, 5));
  T('1a B893 = 0: também encerra como antes', M.R().fim === 'cliente falou de oferta/desistência', M.R());
  // 1b. agora: pausa
  M = mundo({ msgs: conversa.slice(), props: vivos }); M.poe('rpt:1001', regua()); await M.roda(BR(2026, 12, 23, 10, 5)); let R = M.R();
  T('1b a régua NÃO encerra', !R.fim, R);
  T('1b fica em pausa: guarda a fala do cliente e a hora em que a pausa começou', R.pz893 === tCli && R.pzT893 === AGORA && R.lido === tCli, R);
  T('1b o agente é chamado e a Stefany é avisada (1 vez), como sempre', M.agente() === 1 && /oferta do banco de origem/.test(M.motivo()) && M.avisos().length === 1 && /cliente falou de oferta\/desistência/.test(M.avisos()[0]), { m: M.motivo(), a: M.avisos() });
  T('1b nada vai ao cliente enquanto dura a pausa (nem o Dia 1, que venceu às 10h)', M.cli().length === 0, M.cli());
  T('1b olha de novo em 30 min e conta a pausa', R.prox === AGORA + 30 * MIN && M.cnt('b893_pausa') === 1 && /PAUSA até a nossa resposta/.test(M.reg()), { R, reg: M.reg() });
  T('1b no funil o card fica em Risco enquanto durar a pausa', W.pfFase(R, AGORA, [], true) === 'risco' && W.pfFase(R, AGORA, []) === 'risco', W.pfFase(R, AGORA, [], true));
  // 1c. 31 min depois, ainda sem resposta nossa: continua em pausa, sem chamar o agente de novo nem avisar de novo
  await M.roda(AGORA + 31 * MIN); R = M.R();
  T('1c sem resposta nossa: continua em pausa, calada', !R.fim && R.pz893 === tCli && M.cli().length === 0 && M.agente() === 1 && M.avisos().length === 1 && R.prox === AGORA + 30 * MIN, { R, ag: M.agente() });
  // 1d. respondemos → a régua segue no mesmo dia, com o dia certo
  M.S.msgs.push(m('atendente', AGORA + 2 * MIN, 'As outras partes estão sendo fechadas, te mando um link por vez.'));
  await M.roda(AGORA + 31 * MIN); R = M.R();
  T('1d respondemos: a pausa acaba', !R.pz893 && !R.pzT893 && !R.fim && M.cnt('b893_segue') === 1 && /pausa encerrada — já respondemos ao cliente/.test(M.reg()), { R, reg: M.reg() });
  T('1d e o Dia 1 sai (1 mensagem só, com a marcação do dia e do prazo)', M.cli().length === 1 && /Dia 1 de 5/.test(M.cli()[0]) && /até \*30\/12\*/.test(M.cli()[0]) && R.passo === 1, M.cli());
  T('1d no funil o card volta para o dia da contagem', W.pfFase(R, AGORA, [], true) === 'd1', W.pfFase(R, AGORA, [], true));
  // 1e. resposta nossa já estava na conversa quando a régua leu: mesmo assim espera 30 min (o agente acabou de ser chamado)
  M = mundo({ msgs: conversa.concat([m('atendente', tCli + 2 * MIN, 'Já te respondo.')]), props: vivos }); M.poe('rpt:1001', regua()); await M.roda(BR(2026, 12, 23, 10, 5)); R = M.R();
  T('1e já respondido: pausa mínima de 30 min, sem mandar junto com o agente', !R.fim && !!R.pz893 && M.cli().length === 0 && R.prox === AGORA + 30 * MIN, R);
  await M.roda(AGORA + 30 * MIN); R = M.R();
  T('1e 30 min depois segue: Dia 1', !R.pz893 && M.cli().length === 1 && /Dia 1 de 5/.test(M.cli()[0]), { R, c: M.cli() });
  // 1f. duas falas de oferta seguidas: 1 pausa, 1 aviso à Stefany; vale a fala mais nova
  const t2 = tCli + 5 * MIN; M = mundo({ msgs: conversa.concat([m('usuario', t2, 'O banco baixou os juros pra eu ficar')]), props: vivos }); M.poe('rpt:1001', regua()); await M.roda(BR(2026, 12, 23, 10, 5)); R = M.R();
  T('1f duas falas: 1 pausa, 1 aviso, e a resposta tem de vir depois da fala mais nova', R.pz893 === t2 && M.cnt('b893_pausa') === 1 && M.avisos().length === 1 && M.agente() === 2, { R, a: M.avisos(), ag: M.agente() });
  M.S.msgs.push(m('atendente', tCli + 2 * MIN, 'resposta entre as duas falas')); await M.roda(AGORA + 31 * MIN);
  T('1f resposta ANTES da fala mais nova não encerra a pausa', !!M.R().pz893 && M.cli().length === 0, M.R());
  // 1g. "COMBINADO" e agradecimento continuam como antes (não pausam)
  M = mundo({ msgs: [m('bot', BR(2026, 12, 22, 10, 0), D0_TX), m('usuario', tCli, 'Combinado'), m('usuario', tCli + MIN, 'ok obrigado')], props: vivos }); M.poe('rpt:1001', regua()); await M.roda(BR(2026, 12, 23, 10, 5)); R = M.R();
  T('1g "combinado" não pausa: resposta do combinado e Dia 1 saem', !R.pz893 && !R.fim && !!R.comb && M.cli().some(x => /acompanho a sua portabilidade de perto/.test(x)) && M.cli().some(x => /Dia 1 de 5/.test(x)), { R, c: M.cli() });
}

// ---------- 2. PAUSA sem resposta nossa: 24 h → agente de novo (1 vez); 48 h → segue assim mesmo ----------
{ const tCli = BR(2026, 12, 15, 15, 0); const conversa = [m('bot', BR(2026, 12, 15, 10, 0), D0_TX), m('usuario', tCli, 'O banco me ofereceu um valor para ficar')];
  const r0 = () => regua({ cria: BR(2026, 12, 15, 9, 0), ass: BR(2026, 12, 15, 9, 0), d0: BR(2026, 12, 15, 10, 0), lido: BR(2026, 12, 15, 10, 0), cip: BR(2026, 12, 15, 12, 0) });
  let M = mundo({ msgs: conversa.slice(), props: vivos }); M.poe('rpt:1001', r0()); const t0 = BR(2026, 12, 16, 10, 0); await M.roda(t0); let R = M.R();
  T('2 quarta 16/12 10h: pausa', R.pz893 === tCli && R.pzT893 === t0 && M.agente() === 1 && M.cli().length === 0, R);
  await M.roda(t0 + 31 * MIN); await M.roda(t0 + 62 * MIN); await M.roda(t0 + 93 * MIN); await M.roda(t0 + 125 * MIN); R = M.R();
  T('2 depois de 2 h sem resposta: passa a olhar de 2 em 2 h', R.prox === AGORA + 120 * MIN && M.agente() === 1 && M.cli().length === 0, R);
  await M.roda(t0 + 23 * H); R = M.R();
  T('2 23 h: ainda só espera', M.agente() === 1 && !R.pzR893 && M.cli().length === 0, R);
  await M.roda(t0 + 25 * H); R = M.R();
  T('2 mais de 24 h sem resposta nossa: chama o agente de novo', M.agente() === 2 && R.pzR893 === AGORA && /há mais de 24 h/.test(M.motivo()) && M.cnt('b893_denovo') === 1 && M.cli().length === 0 && !R.fim && !!R.pz893, { R, m: M.motivo() });
  await M.roda(t0 + 27 * H + MIN); await M.roda(t0 + 30 * H);
  T('2 e só 1 vez (não fica chamando), sem novo aviso à Stefany', M.agente() === 2 && M.cnt('b893_denovo') === 1 && M.avisos().length === 1, { ag: M.agente(), a: M.avisos() });
  await M.roda(t0 + 47 * H); T('2 47 h: ainda em pausa', !!M.R().pz893 && M.cli().length === 0, M.R());
  await M.roda(t0 + 49 * H); R = M.R();   // sexta 18/12 11h
  T('2 48 h sem resposta: a régua segue assim mesmo (nunca mais morre calada)', !R.pz893 && !R.fim && M.cnt('b893_semresp') === 1 && /ninguém respondeu em 48 h/.test(M.reg()), { R, reg: M.reg() });
  T('2 e manda o dia certo (sexta 18/12 = Dia 3 do envio de 15/12), 1 mensagem só', M.cli().length === 1 && /Dia 3 de 5/.test(M.cli()[0]) && /até \*22\/12\*/.test(M.cli()[0]) && R.passo === 3, M.cli());
  // pausa que acaba fora de dia útil: a mensagem de Dia espera o próximo dia útil às 10h
  M = mundo({ msgs: conversa.slice(), props: vivos }); M.poe('rpt:1001', r0()); const t1 = BR(2026, 12, 18, 10, 0); await M.roda(t1);   // sexta
  M.S.msgs.push(m('atendente', t1 + 5 * MIN, 'me manda a proposta deles que eu comparo'));
  await M.roda(BR(2026, 12, 19, 9, 0)); R = M.R();   // sábado
  T('2 pausa que acaba no sábado: não manda mensagem de Dia no fim de semana', !R.pz893 && M.cli().length === 0 && R.prox === BR(2026, 12, 21, 10, 0), { R, c: M.cli() });
  await M.roda(BR(2026, 12, 21, 10, 0)); R = M.R();
  T('2 segunda 21/12 10h: Dia 4 (do envio de 15/12)', M.cli().length === 1 && /Dia 4 de 5/.test(M.cli()[0]), M.cli());
  // de noite a pausa não chama o agente de novo: espera as 8h
  M = mundo({ msgs: conversa.slice(), props: vivos }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 16, 20, 30)); await M.roda(BR(2026, 12, 17, 21, 30)); R = M.R();
  T('2 de noite (21h30) não chama o agente de novo nem manda nada: espera as 8h', M.agente() === 1 && !R.pzR893 && R.prox === BR(2026, 12, 18, 8, 0) && M.cli().length === 0, R);
}

// ---------- 3. CONTAGEM: a troca foi à CIP ANTES de a régua começar ----------
{ const r0 = o => regua(Object.assign({ cria: BR(2026, 12, 22, 14, 30), d0: BR(2026, 12, 22, 14, 35), lido: BR(2026, 12, 22, 14, 35), cip: BR(2026, 12, 21, 12, 0) }, o || {}));   // envio à CIP segunda 21/12; régua começou terça 22/12 14h35
  const conv = [m('bot', BR(2026, 12, 22, 14, 35), D0_TX)];
  // antes
  let M = mundo({ msgs: conv.slice(), props: vivos, env: { B893_CIP: '0' } }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 23, 10, 0));
  T('3 desligado: como antes — quarta 23/12 diz "Dia 1 de 5 · até 30/12" (um dia atrasado)', M.cli().length === 1 && /Dia 1 de 5/.test(M.cli()[0]) && /até \*30\/12\*/.test(M.cli()[0]), M.cli());
  // agora
  M = mundo({ msgs: conv.slice(), props: vivos }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 22, 14, 36)); let R = M.R();
  T('3 no dia do Dia 0 nada mais sai (a 1ª mensagem de Dia vai no dia útil seguinte)', M.cli().length === 0 && R.prox === BR(2026, 12, 23, 10, 0) && R.passo === 0, { R, c: M.cli() });
  await M.roda(BR(2026, 12, 23, 10, 0)); R = M.R();
  T('3 quarta 23/12: "Dia 2 de 5 · até 29/12" (contado do envio de 21/12)', M.cli().length === 1 && /Dia 2 de 5/.test(M.cli()[0]) && /até \*29\/12\*/.test(M.cli()[0]) && R.passo === 2, M.cli());
  await M.roda(BR(2026, 12, 24, 10, 0)); T('3 quinta 24/12: Dia 3', M.cli().length === 2 && /Dia 3 de 5/.test(M.cli()[1]), M.cli());
  await M.roda(BR(2026, 12, 25, 10, 0)); await M.roda(BR(2026, 12, 26, 10, 0)); T('3 Natal e sábado: nada', M.cli().length === 2, M.cli());
  await M.roda(BR(2026, 12, 28, 10, 0)); T('3 segunda 28/12: Dia 4', M.cli().length === 3 && /Dia 4 de 5/.test(M.cli()[2]), M.cli());
  await M.roda(BR(2026, 12, 29, 10, 0)); R = M.R(); T('3 terça 29/12: Dia 5 "hoje termina o prazo"', M.cli().length === 4 && /Dia 5 de 5/.test(M.cli()[3]) && /hoje termina o prazo/.test(M.cli()[3]) && R.passo === 5, M.cli());
  await M.roda(BR(2026, 12, 29, 11, 1)); R = M.R(); T('3 depois do Dia 5 a régua fecha como completa', /régua completa \(Dia 5\)/.test(R.fim || '') && M.cli().length === 4, R);
  T('3 o funil usa a mesma conta (24/12: 3º dia útil; desligado: 2º)', W.pfFase(r0({ passo: 2 }), BR(2026, 12, 24, 11, 0), [], true) === 'd3' && W.pfFase(r0({ passo: 2 }), BR(2026, 12, 24, 11, 0), [], false) === 'd2' && W.pfFase(r0({ passo: 2 }), BR(2026, 12, 24, 11, 0), []) === 'd2', [W.pfFase(r0(), BR(2026, 12, 24, 11, 0), [], true), W.pfFase(r0(), BR(2026, 12, 24, 11, 0), [])]);
  T('3 funil: prazo vencido aparece no dia certo (30/12 já é "vencido"; desligado ainda seria o 5º dia)', W.pfFase(r0(), BR(2026, 12, 30, 11, 0), [], true) === 'venc' && W.pfFase(r0(), BR(2026, 12, 30, 11, 0), []) === 'd5');
  // quem já tinha recebido "Dia 2" pela conta antiga não recebe 2 mensagens no mesmo dia: a linha dorme até o próximo dia útil
  M = mundo({ msgs: conv.slice(), props: vivos }); M.poe('rpt:1001', r0({ passo: 2, prox: BR(2026, 12, 28, 10, 0) })); await M.roda(BR(2026, 12, 24, 14, 0));
  T('3 quem já recebeu o Dia de hoje pela conta antiga não recebe outro hoje', M.cli().length === 0 && M.R().passo === 2, M.cli());
  await M.roda(BR(2026, 12, 28, 10, 0)); T('3 e na segunda 28/12 recebe "Dia 4 de 5 · até 29/12" (o passo nunca volta)', M.cli().length === 1 && /Dia 4 de 5/.test(M.cli()[0]) && /até \*29\/12\*/.test(M.cli()[0]), M.cli());
}

// ---------- 4. régua religada: Dia 0 nunca saiu e o envio à CIP foi dias atrás ----------
{ const r0 = o => regua(Object.assign({ cria: BR(2026, 12, 17, 15, 23), ass: BR(2026, 12, 17, 15, 23), d0: undefined, lido: BR(2026, 12, 24, 11, 0), cip: BR(2026, 12, 18, 16, 37), stT: 0 }, o || {}));
  let M = mundo({ msgs: [m('usuario', BR(2026, 12, 22, 9, 14), 'Sim, mas não estou atendendo')], props: vivos }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 24, 11, 0)); let R = M.R();
  T('4 Dia 0 sai hoje e NENHUMA mensagem de Dia sai junto', M.cli().length === 1 && /Responde \*COMBINADO\*/.test(M.cli()[0]) && R.d0 === AGORA && R.prox === BR(2026, 12, 28, 10, 0), { c: M.cli().map(x => x.slice(0, 60)), R });
  T('4 mensagem antiga do cliente (antes de religar) não é reprocessada', M.agente() === 0 && M.avisos().length === 0, { ag: M.agente(), a: M.avisos() });
  await M.roda(BR(2026, 12, 28, 10, 0)); R = M.R();
  T('4 segunda 28/12: "Dia 5 de 5 · hoje termina o prazo" (envio de 18/12)', M.cli().length === 2 && /Dia 5 de 5/.test(M.cli()[1]) && /hoje termina o prazo/.test(M.cli()[1]), M.cli().map(x => x.slice(0, 80)));
  M = mundo({ msgs: [], props: vivos, env: { B893_CIP: '0' } }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 24, 11, 0)); await M.roda(BR(2026, 12, 28, 10, 0));
  T('4 desligado: como antes — recomeçava do "Dia 1 de 5" em 28/12', M.cli().length === 2 && /Dia 1 de 5/.test(M.cli()[1]), M.cli().map(x => x.slice(0, 80)));
}

// ---------- 5. prazo já vencido: nenhuma mensagem de Dia atrasada ----------
{ const r0 = o => regua(Object.assign({ cria: BR(2026, 12, 23, 9, 0), d0: BR(2026, 12, 23, 10, 0), lido: BR(2026, 12, 23, 10, 0), cip: BR(2026, 12, 15, 10, 14) }, o || {}));   // envio 15/12 → prazo 22/12
  let M = mundo({ msgs: [], props: vivos }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 24, 10, 0)); let R = M.R();
  T('5 prazo venceu em 22/12: nada vai ao cliente ("hoje termina o prazo" seria mentira)', M.cli().length === 0, M.cli());
  T('5 a régua fecha como completa, dizendo o porquê', /^régua completa \(o prazo dos 5 dias úteis venceu em 22\/12/.test(R.fim || '') && M.cnt('b893_venceu') === 1, R);
  T('5 no funil a troca fica em "Prazo vencido - cobrar o banco"', W.pfFase(R, AGORA, [], true) === 'venc', W.pfFase(R, AGORA, [], true));
  M = mundo({ msgs: [], props: vivos, env: { B893_CIP: '0' } }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 24, 10, 0));
  T('5 desligado: como antes (contava do Dia 0: "Dia 1 de 5")', M.cli().length === 1 && /Dia 1 de 5/.test(M.cli()[0]), M.cli());
  // no próprio dia do prazo o Dia 5 sai normalmente
  M = mundo({ msgs: [], props: vivos }); M.poe('rpt:1001', r0({ cip: BR(2026, 12, 17, 10, 0), d0: BR(2026, 12, 22, 10, 0), lido: BR(2026, 12, 22, 10, 0) })); await M.roda(BR(2026, 12, 24, 10, 0));
  T('5 no dia do prazo (24/12, envio de 17/12) o Dia 5 sai', M.cli().length === 1 && /Dia 5 de 5/.test(M.cli()[0]) && !M.R().fim, M.cli());
}

// ---------- 6. C6: o momento exato do envio vem das observações do New Corban ----------
{ const ENVIO = 'Não existem configurações de situação de esteira para o processo, Proposta: 980000001, Situação da Proposta: Andamento, Proposta Aprovada. ########## Dados de Envio Portabilidade ########## Número Único da Portabilidade: 202612180000000000001 Data/Hora de Envio: 18/12/2026 16:37:48 ####';
  const r0 = o => regua(Object.assign({ cria: BR(2026, 12, 22, 9, 0), d0: BR(2026, 12, 22, 10, 0), lido: BR(2026, 12, 22, 10, 0), cip: BR(2026, 12, 21, 12, 0), cipOk893: undefined }, o || {}));   // a esteira dizia 21/12 (data da última movimentação)
  let M = mundo({ msgs: [], props: vivos, obs: { 1001: ['AG SALDO', 'Anuência confirmada', ENVIO, 'AGUARDA REFIN'] } }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 24, 10, 0)); let R = M.R();
  T('6 lê as observações 1 vez e acerta o envio (18/12 16:37)', M.obsLidas(1001) === 1 && R.cip === BR(2026, 12, 18, 16, 37) && R.cipOk893 === 1, R);
  T('6 a mensagem já sai com a conta certa: 24/12 = "Dia 4 de 5 · até 28/12"', M.cli().length === 1 && /Dia 4 de 5/.test(M.cli()[0]) && /até \*28\/12\*/.test(M.cli()[0]), M.cli());
  T('6 o registro explica a correção', /foi à CIP em 18\/12 \(New Corban\) e a régua contava de 21\/12 → contagem corrigida \(B893\)/.test(M.reg()) && M.cnt('b893_cip') === 1, M.reg());
  await M.roda(BR(2026, 12, 28, 10, 0)); T('6 não lê as observações de novo', M.obsLidas(1001) === 1 && /Dia 5 de 5/.test(M.cli()[1] || ''), { n: M.obsLidas(1001), c: M.cli() });
  // mesma data: não mexe e não registra correção
  M = mundo({ msgs: [], props: vivos, obs: { 1001: [ENVIO.replace('18/12/2026 16:37:48', '21/12/2026 10:16:20')] } }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 23, 10, 0)); R = M.R();
  T('6 mesmo dia do que já tinha: sem alarde, conta de 21/12 ("Dia 2 de 5 · até 29/12")', R.cipOk893 === 1 && M.cnt('b893_cip') === 0 && /Dia 2 de 5/.test(M.cli()[0] || '') && /até \*29\/12\*/.test(M.cli()[0] || ''), { R, c: M.cli() });
  // observações sem a data: segue com o que tem e só olha de novo 6 h depois
  M = mundo({ msgs: [], props: vivos, obs: { 1001: ['AG SALDO'] } }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 23, 10, 0)); R = M.R();
  T('6 sem a data nas observações: segue com a data da esteira', !R.cipOk893 && R.cipV893 === AGORA && R.cip === BR(2026, 12, 21, 12, 0) && /Dia 2 de 5/.test(M.cli()[0] || ''), { R, c: M.cli() });
  M.poe('rpt:1001', Object.assign(M.R(), { prox: 0 })); await M.roda(BR(2026, 12, 23, 12, 0)); T('6 2 h depois não lê de novo', M.obsLidas(1001) === 1, M.obsLidas(1001));
  await M.roda(BR(2026, 12, 24, 10, 0)); T('6 no dia seguinte lê de novo (1 leitura)', M.obsLidas(1001) === 2, M.obsLidas(1001));
  // leitura que falha: espera 3 min (até 3 vezes) sem mandar nada com a conta errada; depois segue
  M = mundo({ msgs: [], props: vivos, obsFalha: { 1001: 1 } }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 23, 10, 0)); R = M.R();
  T('6 leitura falhou: nada sai, tenta de novo em 3 min', M.cli().length === 0 && R.cipF893 === 1 && R.prox === AGORA + 3 * MIN && R.passo === 0, R);
  await M.roda(AGORA + 3 * MIN); T('6 2ª falha: ainda espera', M.cli().length === 0 && M.R().cipF893 === 2, M.R());
  await M.roda(AGORA + 3 * MIN); R = M.R(); T('6 3ª falha: segue com a data que tem (a régua não trava por causa disso)', M.cli().length === 1 && /Dia 2 de 5/.test(M.cli()[0]) && !R.cipF893 && R.cipV893 === AGORA && !R.cipOk893, { R, c: M.cli() });
  // orçamento de leituras da volta (B818): a 3ª troca espera a volta seguinte
  M = mundo({ msgs: [], props: vivos.concat([prop(2001, 'AG SALDO'), prop(2002, 'AGUARDA SLDO PORT'), prop(3001, 'AG SALDO'), prop(3002, 'AGUARDA SLDO PORT')]), obs: { 1001: [ENVIO], 2001: [ENVIO], 3001: [ENVIO] }, env: { RPT_ST_LOTE: '2', B777: '0' } });
  const tFresco = BR(2026, 12, 24, 9, 55); for (const [id, f] of [[1001, '5511900000893'], [2001, '5511900000894'], [3001, '5511900000895']]) M.poe('rpt:' + id, r0({ id, refin: id + 1, fone: f, num: '98000' + id, st: { [id]: 'AG SALDO', [id + 1]: 'AGUARDA SLDO PORT' }, stT: tFresco }));
  await M.roda(BR(2026, 12, 24, 10, 0)); const tres = [1001, 2001, 3001].map(id => M.R(id));
  T('6 orçamento de 2 leituras por volta: 2 trocas leem e mandam, a 3ª espera 1 min sem mandar', tres.filter(x => x.cipOk893 === 1 && x.passo === 4).length === 2 && tres.filter(x => !x.cipOk893 && x.passo === 0 && x.prox === AGORA + MIN).length === 1 && M.cli().length === 2, tres.map(x => ({ ok: x.cipOk893, p: x.passo, prox: x.prox - AGORA })));
  // desligado: não lê as observações
  M = mundo({ msgs: [], props: vivos, obs: { 1001: [ENVIO] }, env: { B893_CIP: '0' } }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 23, 10, 0));
  T('6 desligado: não lê as observações e conta como antes', M.obsLidas(1001) === 0 && /Dia 1 de 5/.test(M.cli()[0] || '') && M.R().cip === BR(2026, 12, 21, 12, 0), { c: M.cli(), R: M.R() });
}

// ---------- 7. banco que informa a data de retorno do saldo (FACTA, Quali) ----------
{ const facta = (o = {}) => [prop(1001, '120 - AGUARDA RETORNO CIP - SF', Object.assign({ banco: 'FACTA' }, o)), prop(1002, 'AGUARDA PORTABILIDADE', { banco: 'FACTA' })];
  const r0 = o => regua(Object.assign({ c6: 0, num: '125000001', cip: undefined, cipOk893: undefined, st: { 1001: '120 - AGUARDA RETORNO CIP - SF', 1002: 'AGUARDA PORTABILIDADE' }, cria: BR(2026, 12, 22, 14, 30), d0: BR(2026, 12, 22, 14, 41), lido: BR(2026, 12, 22, 14, 41), ret: Date.UTC(2026, 11, 29, 13, 0, 0) }, o || {}));   // régua começou 22/12; o banco prevê o saldo em 29/12 (envio de 21/12)
  let M = mundo({ msgs: [], props: facta({ dates: { balance_return_date: '2026-12-29' } }) }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 24, 10, 0));
  T('7 retorno previsto 29/12: 24/12 é o "Dia 3 de 5 · até 29/12" (número e prazo batem)', M.cli().length === 1 && /Dia 3 de 5/.test(M.cli()[0]) && /até \*29\/12\*/.test(M.cli()[0]) && M.obsLidas(1001) === 0, M.cli());
  M = mundo({ msgs: [], props: facta({ dates: { balance_return_date: '2026-12-29' } }), env: { B893_CIP: '0' } }); M.poe('rpt:1001', r0()); await M.roda(BR(2026, 12, 24, 10, 0));
  T('7 desligado: como antes — "Dia 2 de 5" com prazo 29/12 (número e prazo não batiam)', M.cli().length === 1 && /Dia 2 de 5/.test(M.cli()[0]) && /até \*29\/12\*/.test(M.cli()[0]), M.cli());
  // a data aparece depois que a régua nasceu (benefício estava bloqueado e a troca foi à CIP no dia seguinte)
  M = mundo({ msgs: [], props: facta({ dates: { balance_return_date: '2026-12-31' } }) }); M.poe('rpt:1001', r0({ ret: 0 })); await M.roda(BR(2026, 12, 24, 10, 0)); let R = M.R();
  T('7 a data de retorno que aparece depois entra na régua', R.ret === Date.UTC(2026, 11, 31, 13, 0, 0), R);
  T('7 e a conta passa a partir dela: 24/12 = "Dia 1 de 5 · até 31/12"', M.cli().length === 1 && /Dia 1 de 5/.test(M.cli()[0]) && /até \*31\/12\*/.test(M.cli()[0]), M.cli());
  M = mundo({ msgs: [], props: facta() }); M.poe('rpt:1001', r0({ ret: 0 })); await M.roda(BR(2026, 12, 24, 10, 0));
  T('7 sem data de retorno e sem envio conhecido: conta do Dia 0, como antes', M.cli().length === 1 && /Dia 2 de 5/.test(M.cli()[0]), M.cli());
}

console.log('B893: ' + ok + ' ok, ' + er + ' erro(s)'); if (er) process.exit(1);
