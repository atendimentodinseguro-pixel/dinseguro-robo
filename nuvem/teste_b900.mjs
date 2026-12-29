// Teste do B900 — régua da portabilidade: fala comum do cliente que já tem NOTA DO AGENTE depois dela só é marcada como lida
// (a régua não abre outro chamado para a mesma fala). Oferta/desistência, COMBINADO e SIM não mudam.
// uso: TZ=UTC node --no-warnings nuvem/teste_b900.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: CPFs, telefones, nomes e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, (h || 0) + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 24, 12, 1); const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b900_teste.mjs', SRC.replace('export default {', 'const WORKER900 = {') + '\nexport { rptRoda, rptUtil, pfFase };\n');
const W = await import('/tmp/worker_b900_teste.mjs');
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
const T1001 = BR(2026, 12, 24, 10, 0), DIA3 = BR(2026, 12, 28, 10, 0);
const dorme = (o = {}) => regua(Object.assign({ passo: 2, prox: DIA3, stT: T1001, lido: T1001 }, o));
const base = () => [m('bot', BR(2026, 12, 22, 10, 0), D0_TX)];
const NOTA = (t, tx) => m('comentario', t, '🧑‍💻 AGENTE NUVEM ' + new DataReal(t - 3 * H).toISOString().slice(11, 16) + ' — ' + (tx || 'Cliente (CPF final 0191) escreveu; respondi 1 linha. NÃO fechar.'));
const tC = BR(2026, 12, 24, 10, 22), tR = BR(2026, 12, 24, 10, 23), tN = BR(2026, 12, 24, 10, 24);
const chamadosRegua = M => M.db.prepare("SELECT v FROM kv WHERE k LIKE 'agquem:%'").all().filter(r => /o cliente respondeu à régua/.test(String(r.v))).length;

// ---------- 1. fala comum já vista pelo agente (nota dele depois da fala): a régua só marca como lida ----------
{ let M = mundo({ msgs: base().concat([m('usuario', tC, 'Você já me pediu o desbloqueio várias vezes'), m('atendente', tR, 'O senhor tem toda razão, me desculpa.'), NOTA(tN)]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); let R = M.R();
  T('1a o agente NÃO é chamado de novo para a fala que ele já viu', M.agente() === 0 && chamadosRegua(M) === 0, { ag: M.agente(), m: M.motivo() });
  T('1a a fala fica marcada como lida e a linha volta a dormir', R.lido === tC && R.prox === DIA3 && !R.fim && R.passo === 2, R);
  T('1a nada vai ao cliente; fica contado e registrado (sem virar falha)', M.cli().length === 0 && M.cnt('b900_javisto') === 1 && /1 fala\(s\) do cliente já vista\(s\) pelo agente .* só marquei como lida\(s\)/.test(M.reg()) && !/PENDENTE|falhou|PAROU|n[ãa]o consegui|n[ãa]o deu|recusou|travou/i.test(M.reg()), M.reg());
  await M.roda(AGORA + 2 * H + MIN); T('1a na visita seguinte não há nada de novo para ler', M.agente() === 0 && M.cnt('b900_javisto') === 1, M.reg());
  // 1b. três falas seguidas, uma nota depois de todas: nenhuma reabre chamado
  M = mundo({ msgs: base().concat([m('usuario', tC, 'isso eu já passei'), m('usuario', tC + 10000, 'toda vez você fala a mesma coisa'), m('atendente', tR, 'Tem razão.'), m('usuario', tR + 5000, 'e isso se repete já três vezes'), m('atendente', tR + 40000, 'Entendi.'), NOTA(tN + 30000)]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('1b três falas já vistas: nenhum chamado, as três lidas', M.agente() === 0 && M.R().lido === tR + 5000 && /3 fala\(s\) do cliente já vista\(s\)/.test(M.reg()), { R: M.R(), reg: M.reg() });
  // 1d. duas notas do agente (uma antes e outra depois da fala): vale a mais nova
  M = mundo({ msgs: base().concat([NOTA(tC - 60000, 'atendimento de ontem'), m('usuario', tC, 'Alguma novidade?'), m('atendente', tR, 'Ainda não.'), NOTA(tN)]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('1d nota antiga + nota nova depois da fala: não chama', M.agente() === 0 && M.cnt('b900_javisto') === 1, M.motivo());
  // 1c. também vale quando a linha acorda sozinha (no dia da mensagem): sem chamado, e o Dia sai normal
  M = mundo({ msgs: base().concat([m('usuario', tC, 'Irei resolver'), m('atendente', tR, 'Combinado.'), NOTA(tN)]), props: vivos }); M.poe('rpt:1001', regua({ passo: 2, prox: 0, stT: 0, lido: T1001 })); await M.roda(BR(2026, 12, 28, 10, 5));
  T('1c acordando sozinha: sem chamado repetido e o Dia 3 sai', M.agente() === 0 && M.cli().length === 1 && /Dia 3 de 5/.test(M.cli()[0]) && M.R().lido === tC, { c: M.cli(), ag: M.agente() }); }

// ---------- 2. a rede de segurança fica: fala SEM nota do agente depois dela continua chamando ----------
{ // 2a. só a resposta automática ("já te respondo") depois da fala: não é o agente → chama
  let M = mundo({ msgs: base().concat([m('usuario', tC, 'Vocês não vão me responder?'), m('bot', tC + 9000, 'Oi! Recebi sua mensagem 😊 Já te respondo, tá bom?')]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('2a sem nota do agente: o agente é chamado (como antes)', M.agente() === 1 && chamadosRegua(M) === 1 && /Vocês não vão me responder/.test(M.motivo()) && M.cnt('b900_javisto') === 0, { ag: M.agente(), m: M.motivo() });
  // 2b. resposta de atendente sem nota: também chama (só a nota prova que o agente viu)
  M = mundo({ msgs: base().concat([m('usuario', tC, 'E o meu dinheiro?'), m('atendente', tR, 'Já vejo.')]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('2b resposta sem nota: chama', M.agente() === 1 && chamadosRegua(M) === 1, M.motivo());
  // 2c. nota ANTES da fala: a fala é nova → chama
  M = mundo({ msgs: base().concat([NOTA(tC - 60000), m('usuario', tC, 'Alguma novidade?')]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('2c nota anterior à fala: chama', M.agente() === 1 && /Alguma novidade/.test(M.motivo()), M.motivo());
  // 2d. nota da NUVEM (não do agente) depois da fala: não conta → chama
  M = mundo({ msgs: base().concat([m('usuario', tC, 'Alguma novidade?'), m('comentario', tN, '☁️ NUVEM 10:24 — toque do link enviado. Próximo: amanhã 09:00 se não responder.')]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('2d nota da nuvem não é nota do agente: chama', M.agente() === 1 && M.cnt('b900_javisto') === 0, M.motivo());
  // 2e. nota apagada não conta
  M = mundo({ msgs: base().concat([m('usuario', tC, 'Alguma novidade?'), Object.assign(NOTA(tN), { isRemoved: true })]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('2e nota apagada: chama', M.agente() === 1, M.motivo());
  // 2f. duas falas: uma antes da nota (vista), outra depois (nova) → 1 chamado, só para a nova
  M = mundo({ msgs: base().concat([m('usuario', tC, 'primeira pergunta'), m('atendente', tR, 'resposta'), NOTA(tN), m('usuario', tN + 60000, 'segunda pergunta, nova')]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('2f fala depois da nota: 1 chamado, só para a nova', M.agente() === 1 && chamadosRegua(M) === 1 && /segunda pergunta, nova/.test(M.motivo()) && !/primeira pergunta/.test(M.motivo()) && M.cnt('b900_javisto') === 1 && M.R().lido === tN + 60000, { m: M.motivo(), R: M.R() });
  // 2h. nota 5 s depois da fala: o agente estava fechando o assunto anterior, pode não ter visto → chama
  M = mundo({ msgs: base().concat([m('usuario', tC - 60000, 'primeira pergunta'), m('atendente', tC + 3000, 'resposta da primeira'), m('usuario', tC, 'e quando cai o dinheiro?'), NOTA(tC + 5000)]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('2h nota 5 s depois da fala não prova que ele viu: 1 chamado, só para essa fala', M.agente() === 1 && chamadosRegua(M) === 1 && /e quando cai o dinheiro/.test(M.motivo()) && !/primeira pergunta/.test(M.motivo()) && M.cnt('b900_javisto') === 1, { m: M.motivo(), n: M.cnt('b900_javisto') });
  // 2i. a sessão seguinte deixa a nota dela (40 s depois da fala): vista → não chama
  M = mundo({ msgs: base().concat([m('usuario', tC, 'e quando cai o dinheiro?'), NOTA(tC + 5000), m('atendente', tC + 37000, 'Assim que o banco pagar.'), NOTA(tC + 40000)]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('2i a sessão seguinte viu a fala (nota 40 s depois): não chama', M.agente() === 0 && M.cnt('b900_javisto') === 1, M.motivo());
  // 2j. no limite: 14,9 s chama, 15 s não chama
  M = mundo({ msgs: base().concat([m('usuario', tC, 'tem novidade aí?'), NOTA(tC + 14900)]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); const a149 = M.agente();
  M = mundo({ msgs: base().concat([m('usuario', tC, 'tem novidade aí?'), NOTA(tC + 15000)]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('2j limite dos 15 s', a149 === 1 && M.agente() === 0, { a149, a150: M.agente() });
  // 2k. o mesmo print respondido, com 3 trocas do mesmo cliente (caso de 24/12, 18:33–19:34): nenhum chamado
  M = mundo({ msgs: base().concat([m('usuario', tC, 'Não tem nenhum empréstimo consignado para mim confirmar'), m('atendente', tC + 33000, 'O senhor fez certinho.'), NOTA(tC + 40000)]), props: [1001, 1003, 1005].flatMap(i => [prop(i, 'AG SALDO'), prop(i + 1, 'AGUARDA SLDO PORT')]) });
  for (const i of [1001, 1003, 1005]) M.poe('rpt:' + i, dorme({ id: i, refin: i + 1, num: '98000' + i, st: { [i]: 'AG SALDO', [i + 1]: 'AGUARDA SLDO PORT' } })); for (let k = 0; k < 4; k++) await M.roda(BR(2026, 12, 24, 12, 1 + 3 * k));
  T('2k três trocas do mesmo cliente, um print já respondido: nenhum chamado', M.agente() === 0 && M.cnt('b900_javisto') === 3 && [1001, 1003, 1005].every(i => M.R(i).lido === tC), { ag: M.agente(), n: M.cnt('b900_javisto'), m: M.motivo() });
  // 2g. desligado: como antes (chama para cada fala)
  M = mundo({ msgs: base().concat([m('usuario', tC, 'Você já me pediu o desbloqueio várias vezes'), m('atendente', tR, 'Tem razão.'), NOTA(tN)]), props: vivos, env: { B900: '0' } }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('2g B900 = 0: chama como antes', M.agente() === 1 && chamadosRegua(M) === 1 && M.cnt('b900_javisto') === 0, M.motivo()); }

// ---------- 3. o que NÃO muda ----------
{ // 3a. oferta do banco antigo / desistência, mesmo já vista pelo agente: pausa, aviso à Stefany e agente (B893)
  let M = mundo({ msgs: base().concat([m('usuario', tC, 'O banco me ofereceu baixar os juros pra eu ficar'), m('atendente', tR, 'Me manda a proposta deles.'), NOTA(tN)]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1)); let R = M.R();
  T('3a oferta do banco antigo: pausa + aviso + agente, como antes', !!R.pz893 && !R.fim && M.agente() === 1 && /o cliente escreveu "O banco me ofereceu/.test(M.motivo()) && M.avisos().length === 1 && M.cnt('b900_javisto') === 0, { R, m: M.motivo(), a: M.avisos() });
  // 3b. COMBINADO já visto pelo agente: a resposta padrão continua saindo
  M = mundo({ msgs: base().concat([m('usuario', tC, 'Combinado'), NOTA(tN)]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('3b COMBINADO: resposta padrão como antes', M.cli().length === 1 && /acompanho a sua portabilidade de perto/.test(M.cli()[0]) && M.agente() === 0, M.cli());
  // 3c. SIM (dia 2 em diante): explicação padrão como antes
  M = mundo({ msgs: base().concat([m('usuario', tC, 'Sim'), NOTA(tN)]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('3c SIM: explicação padrão como antes', M.cli().length === 1 && /É simples/.test(M.cli()[0]) && M.agente() === 0, M.cli());
  // 3d. agradecimento não chama ninguém (antes e agora)
  M = mundo({ msgs: base().concat([m('usuario', tC, 'ok obrigado')]), props: vivos }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('3d cortesia: ninguém é chamado', M.agente() === 0 && M.cnt('b900_javisto') === 0, M.motivo());
  // 3e. mudança de status continua chamando o agente (não é fala do cliente)
  M = mundo({ msgs: base().concat([m('usuario', tC, 'tudo bem?'), m('atendente', tR, 'Tudo!'), NOTA(tN)]), props: [prop(1001, 'AG SALDO'), prop(1002, 'AGUARDA DESBLOQ BNF')] }); M.poe('rpt:1001', dorme()); await M.roda(BR(2026, 12, 24, 12, 1));
  T('3e status mudou: agente chamado pelo status; a fala já vista não abre outro chamado', M.agente() === 1 && /o status mudou/.test(M.motivo()) && chamadosRegua(M) === 0 && M.cnt('b900_javisto') === 1, M.motivo()); }

console.log('teste_b900: ' + ok + ' ok, ' + er + ' erro(s)'); if (er) process.exit(1);
