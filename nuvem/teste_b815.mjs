// Teste do B815 — régua da portabilidade: manda pelo Zap com a janela aberta, só depois da assinatura (C6), com o par e o troco certos.
// uso: TZ=UTC node --no-warnings nuvem/teste_b815.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: CPFs, telefones e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b815_teste.mjs', SRC.replace('export default {', 'const WORKER815 = {') + '\nexport { nvConv, zrSidDe, sid815, par815, naoAss815, naoAssSt815, troco815, rptVe, rptRoda, janela640 };\n');
const W = await import('/tmp/worker_b815_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 600)); } };

const SID_A = '11111111-aaaa-4aaa-8aaa-aaaaaaaaaaaa', SID_B = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const FONE = '5511900000815', CPF = '00000000191';
// ---------- mundo de mentira ----------
// Um banco só para todos os cenários (a nuvem cria as tabelas dela uma vez por carga); cada cenário começa com as tabelas vazias.
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ B1217: '0' /* os textos novos da portabilidade (vídeo depois da anuência) estão no teste_b1217; aqui se confere o caminho de antes */, ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], pedidos: [], conv: o.conv || null, msgs: o.msgs || [], props: o.props || [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) {
      if (/\/api\/v2\/conversations\/chatId\//.test(u)) return S.conv && u.endsWith('/' + FONE) ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/api\/v2\/conversations\/[^/]+\/messages/.test(u)) return R({ messages: S.msgs });
      if (/\/api\/whatsapp\/message\//.test(u) && m === 'POST') { const b = JSON.parse(op.body || '{}'); S.envios.push({ sid: decodeURIComponent(u.split('/').pop()), numero: b.number, texto: String(b.message || '') }); return R({ ok: true }); }
      return R({});
    }
    if (/newcorban/.test(u)) {
      let mm; if ((mm = u.match(/\/proposals\/(\d+)\/observations/))) return R({ data: [] });
      if ((mm = u.match(/\/proposals\/(\d+)$/))) { const p = S.props.find(x => +x.id === +mm[1]); return p ? R({ data: p }) : R({}, 404); }
      if (/\/proposals\?search=/.test(u)) return R({ data: S.props.slice().sort((a, b) => b.id - a.id), meta: {} });
      return R({ data: [], meta: {} });
    }
    return R({});
  };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ?').get(k) || {}).v || ''; const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 30 * 864e5);
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = () => String(KVM.get('log:f2') || '');   // o registro (log) da nuvem fica no KV
  return { db, env, S, kv, poe, cnt, reg };
}
const msg = (autor, min, tx) => ({ autor, createdAt: new DataReal(AGORA - min * 60000).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const prop = (id, prodId, stage, st, desc, extra = {}) => Object.assign({ id, stage, customer: { cpf: CPF, name: 'CLIENTE TESTE DA SILVA', phones: [{ area_code: '11', number: '900000815' }] }, proposal: { product: { id: prodId }, bank: { id: 626, name: 'Banco C6' }, released_amount: extra.lib || 0 }, bank_reference: { bank_status: st, bank_status_description: desc, proposal_number: '9' + id }, contracts: [{ origin_bank_code: 149, origin_bank_name: 'Facta' }], dates: { created_at: '2026-12-23 00:30:00' } }, extra.mais || {});
const convSem = { _id: 'conv815', isFechado: false }; const convCom = { _id: 'conv815', isFechado: false, departamento: { _id: SID_B, nome: 'Atendimento' } };

// ---------- 1. o par certo ----------
{ const L = [{ id: 15000064 }, { id: 15000062 }, { id: 15000060 }];
  T('par: a 1ª portabilidade fica com o refin logo depois dela', W.par815(L, 15000059).id === 15000060);
  T('par: a 2ª', W.par815(L, 15000061).id === 15000062);
  T('par: a 3ª', W.par815(L, 15000063).id === 15000064);
  T('par: sem refin perto → nenhum', W.par815([{ id: 15000000 }], 15000059) === null);
  T('par: se só houver refin antes (até 5), usa esse', W.par815([{ id: 15000057 }], 15000059).id === 15000057); }

// ---------- 2. assinou ou não (C6) ----------
{ const b = (st, desc) => ({ bank_reference: { bank_status: st, bank_status_description: desc } });
  T('não assinou: refin PENDENTE FORMALIZACAO / AGUARDA FORM DIG WEB e portabilidade em AGUARDA REFIN', W.naoAss815(b('ANDAMENTO', 'AGUARDA REFIN'), b('PENDENTE FORMALIZACAO', 'AGUARDA FORM DIG WEB')) === true);
  T('não assinou: mesmo com o status curto ainda sem PENDENTE (recém-digitado)', W.naoAss815(b('ANDAMENTO', 'AGUARDA REFIN'), b('ANDAMENTO', 'AGUARDA FORM DIG WEB')) === true);
  T('assinou: refin em ANALISE CREDITO', W.naoAss815(b('ANDAMENTO', 'AGUARDA REFIN'), b('ANDAMENTO', 'ANALISE CREDITO')) === false);
  T('assinou: refin em DOCUMENTOS PENDENTES', W.naoAss815(b('ANDAMENTO', 'AGUARDA REFIN'), b('PENDENTE', 'DOCUMENTOS PENDENTES')) === false);
  T('refin reajustado mais tarde (portabilidade já em AG SALDO) não cala a régua', W.naoAss815(b('ANDAMENTO', 'AG SALDO'), b('PENDENTE FORMALIZACAO', 'AGUARDA FORM DIG WEB')) === false);
  T('sem refin (portabilidade pura) → não é "não assinou"', W.naoAss815(b('ANDAMENTO', 'AGUARDA REFIN'), null) === false);
  T('régua viva: par AGUARDA REFIN | AGUARDA FORM DIG WEB = não assinou', W.naoAssSt815({ id: 1, refin: 2, st: { 1: 'AGUARDA REFIN', 2: 'AGUARDA FORM DIG WEB' } }) === true);
  T('régua viva: par AG SALDO | AGUARDA SLDO PORT = assinou', W.naoAssSt815({ id: 1, refin: 2, st: { 1: 'AG SALDO', 2: 'AGUARDA SLDO PORT' } }) === false);
  T('régua viva: status ainda não lido = não trava', W.naoAssSt815({ id: 1, refin: 2, st: {} }) === false); }

// ---------- 3. conversa sem departamento ----------
{ let M = mundo({ conv: { ...convSem }, msgs: [] });
  M.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'zelok', AGORA, JSON.stringify({ sid: SID_A, conv: 'conv815' }));
  M.db.prepare("INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, '{}')").run(FONE, SID_B, AGORA);
  let c = await W.nvConv(M.env, FONE);
  T('conversa sem departamento → sai com o departamento do pedido desta conversa', c && W.zrSidDe(c) === SID_A, c);
  T('conta que precisou usar o departamento guardado', M.cnt('b815_sid') === 1);
  T('registra (uma vez por dia) os campos que a conversa trouxe, sem nenhum valor', /B815: a conversa do Zap veio sem departamento \(campos: _id,isFechado\)/.test(M.reg()), M.reg());
  M = mundo({ conv: { ...convSem }, msgs: [] });
  M.db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'zelok', AGORA, JSON.stringify({ sid: SID_A, conv: 'OUTRA' }));
  M.db.prepare("INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, '{}')").run(FONE, SID_B, AGORA);
  c = await W.nvConv(M.env, FONE); T('pedido de OUTRA conversa → vale o departamento do último envio ao telefone', W.zrSidDe(c) === SID_B, c);
  M = mundo({ conv: { ...convSem }, msgs: [] });
  M.db.prepare("INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, '{}')").run('551100000815'.replace('1100000815', '11900000815').slice(0, 4) + FONE.slice(5), SID_B, AGORA);
  c = await W.nvConv(M.env, FONE); T('acha o telefone guardado sem o 9', W.zrSidDe(c) === SID_B, c);
  M = mundo({ conv: { ...convSem }, msgs: [] });
  M.db.prepare("INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, '{}')").run(FONE, 'bm:ZKJR2IJB80ABCDEFGH', AGORA);
  c = await W.nvConv(M.env, FONE); T('departamento do antigo Botmaker nunca é usado', W.zrSidDe(c) === '' && M.cnt('b815_sem_sid') === 1, c);
  M = mundo({ conv: { ...convCom }, msgs: [] });
  M.db.prepare("INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, '{}')").run(FONE, SID_A, AGORA);
  c = await W.nvConv(M.env, FONE); T('conversa que já traz o departamento não é mexida', W.zrSidDe(c) === SID_B && c.sid === undefined && M.cnt('b815_sid') === 0, c);
  M = mundo({ conv: { ...convSem }, msgs: [], env: { B815: '0' } });
  M.db.prepare("INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, '{}')").run(FONE, SID_A, AGORA);
  c = await W.nvConv(M.env, FONE); T('B815 = 0 → como antes (sem departamento)', W.zrSidDe(c) === ''); }

// ---------- 4. a régua do C6 só começa depois da assinatura, com o par certo ----------
{ const tres = (stRefin, descRefin, stageRefin) => [prop(1001, 10, 'awaiting_formalization', 'ANDAMENTO', 'AGUARDA REFIN'), prop(1002, 9, stageRefin, stRefin, descRefin, { lib: 3021.27 }), prop(1003, 10, 'awaiting_formalization', 'ANDAMENTO', 'AGUARDA REFIN'), prop(1004, 9, stageRefin, stRefin, descRefin, { lib: 2369.89 }), prop(1005, 10, 'awaiting_formalization', 'ANDAMENTO', 'AGUARDA REFIN'), prop(1006, 9, stageRefin, stRefin, descRefin, { lib: 1759.73 })];
  let M = mundo({ conv: { ...convCom }, msgs: [msg('usuario', 30)], props: tres('ANDAMENTO', 'AGUARDA FORM DIG WEB', 'awaiting_formalization') });
  let n = await W.rptVe(M.env, M.S.props[0], 1);
  T('C6 recém-digitado, refin esperando a assinatura (status curto ainda sem PENDENTE) → a régua NÃO começa', n === 0 && !M.kv('rpt:1001'), M.kv('rpt:1001'));
  T('fica marcado para conferir de novo em 30 min (sem ficar consultando o New Corban a cada volta)', !!M.kv('rptna_1001'));
  M = mundo({ conv: { ...convCom }, msgs: [msg('usuario', 30)], props: tres('ANDAMENTO', 'ANALISE CREDITO', 'in_progress') });
  n = await W.rptVe(M.env, M.S.props[0], 1); let R1 = JSON.parse(M.kv('rpt:1001') || '{}');
  T('assinou → a régua começa', n === 1 && R1.id === 1001, R1);
  T('1ª troca fica com o refin dela (1002) e o troco dela', R1.refin === 1002 && R1.troco === 3021.27, R1);
  n = await W.rptVe(M.env, M.S.props[2], 1); const R3 = JSON.parse(M.kv('rpt:1003') || '{}');
  T('2ª troca fica com o refin dela (1004)', R3.refin === 1004 && R3.troco === 2369.89, R3);
  n = await W.rptVe(M.env, M.S.props[4], 1); const R5 = JSON.parse(M.kv('rpt:1005') || '{}');
  T('3ª troca fica com o refin dela (1006)', R5.refin === 1006 && R5.troco === 1759.73 && R5.par815 === 1, R5);
  T('o aviso da retenção soma o troco das 3 trocas do cliente no mesmo banco', (await W.troco815(M.env, R1)) === 7150.89, await W.troco815(M.env, R1));
  M.poe('rpt:1003', Object.assign({}, R3, { fim: 'proposta 1003 CANCELADA' }));
  T('troca que parou sai da soma', (await W.troco815(M.env, R1)) === 4781, await W.troco815(M.env, R1));
  M.poe('rpt:1005', Object.assign({}, R5, { bco: 'Pine' }));
  T('troca de OUTRO banco de origem não entra na soma', (await W.troco815(M.env, R1)) === 3021.27, await W.troco815(M.env, R1));
  T('B815 = 0 → o troco é só o da própria troca', (await W.troco815({ B815: '0', DB: M.env.DB }, R1)) === 3021.27);
  M = mundo({ conv: { ...convCom }, msgs: [msg('usuario', 30)], props: tres('ANDAMENTO', 'AGUARDA FORM DIG WEB', 'awaiting_formalization'), env: { B815: '0' } });
  n = await W.rptVe(M.env, M.S.props[0], 1); R1 = JSON.parse(M.kv('rpt:1001') || '{}');
  T('B815 = 0 → como antes: começa sem assinar e com o refin de outra troca (o defeito visto)', n === 1 && R1.refin === 1006, R1);
  const facta = Object.assign(prop(2001, 3, 'in_progress', 'ANDAMENTO', 'AGUARDA SALDO'), { proposal: { product: { id: 3 }, bank: { id: 935, name: 'Facta' }, released_amount: 0 } });
  M = mundo({ conv: { ...convCom }, msgs: [msg('usuario', 30)], props: [facta] });
  n = await W.rptVe(M.env, facta, 0); T('portabilidade de outro banco, já em andamento, segue como antes', n === 1 && !!M.kv('rpt:2001')); }

// ---------- 5. régua viva ----------
const regua = (o = {}) => Object.assign({ id: 1001, refin: 1002, troco: 3021.27, fone: FONE, nm: 'Cliente', bco: 'Facta', conv: 'conv815', sid: '', h: '', cria: AGORA - 3 * 3600000, prox: AGORA - 60000, passo: 0, st: { 1001: 'AG SALDO', 1002: 'AGUARDA SLDO PORT' }, ass: AGORA - 3 * 3600000, ret: 0, num: '980000001', c6: 1, stT: AGORA - 60000, par815: 1 }, o);
{ // 5a. não assinada: espera calada
  let M = mundo({ conv: { ...convSem }, msgs: [msg('usuario', 20, 'combinado')] });
  M.db.prepare("INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, '{}')").run(FONE, SID_A, AGORA);
  M.poe('rpt:1001', regua({ st: { 1001: 'AGUARDA REFIN', 1002: 'AGUARDA FORM DIG WEB' } }));
  await W.rptRoda(M.env); let R = JSON.parse(M.kv('rpt:1001'));
  T('C6 sem assinar: nada vai ao cliente pelo Zap', M.S.envios.length === 0, M.S.envios);
  T('C6 sem assinar: nada vai para a fila do WhatsApp Web', !/RPT_/.test(M.kv('wa_ord')), M.kv('wa_ord'));
  T('C6 sem assinar: confere de novo em 30 min e não marca o aviso como enviado', R.prox === AGORA + 30 * 60000 && !R.d0 && R.na815 === AGORA && M.cnt('b815_espera') === 1, R);
  T('C6 sem assinar: o "combinado" antigo do cliente não é respondido pela régua depois', R.lido >= AGORA - 20 * 60000 && !R.comb, R);
  T('fica escrito no registro por que a régua esperou', /RÉGUA DA PORT: C6 980000001 ainda NÃO assinado \(AGUARDA FORM DIG WEB\)/.test(M.reg()), M.reg());
  // 5b. assinada, janela aberta, conversa sem departamento → Zap
  M = mundo({ conv: { ...convSem }, msgs: [msg('usuario', 60, 'bom dia')] });
  M.db.prepare("INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, '{}')").run(FONE, SID_A, AGORA);
  M.poe('rpt:1001', regua()); M.poe('rpt:1003', regua({ id: 1003, refin: 1004, troco: 2369.89, prox: AGORA + 3600000 }));
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('assinada + janela aberta: o aviso sai pelo ZAP, no departamento guardado', M.S.envios.length === 1 && M.S.envios[0].sid === SID_A && M.S.envios[0].numero === FONE, { e: M.S.envios, R, log: M.reg().slice(-400) });
  T('e NÃO vai para o WhatsApp Web', !/RPT_/.test(M.kv('wa_ord')), M.kv('wa_ord'));
  T('o texto fala o troco somado das duas trocas (R$ 5.391,16)', M.S.envios.length === 1 && /deixa de receber \*R\$ 5\.391,16\*/.test(M.S.envios[0].texto), M.S.envios[0] && M.S.envios[0].texto.slice(0, 500));
  T('a régua guarda o departamento e marca o aviso como enviado', R.sid === SID_A && R.d0 === AGORA, R);
  // 5c. assinada, janela FECHADA → WhatsApp Web
  M = mundo({ conv: { ...convSem }, msgs: [msg('usuario', 30 * 60, 'oi')] });
  M.db.prepare("INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, '{}')").run(FONE, SID_A, AGORA);
  M.poe('rpt:1001', regua());
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('janela de 24 h fechada: não tenta o Zap', M.S.envios.length === 0, M.S.envios);
  T('janela fechada: vai para a fila do WhatsApp Web', /RPT_1001_0_/.test(M.kv('wa_ord')) && R.d0 === AGORA, { wa: M.kv('wa_ord'), R });
  T('o registro diz o motivo certo (janela fechada), não "sem conversa"', /sem Zap \(janela de 24 h fechada no Zap \(B815\)\)/.test(M.reg()), M.reg().slice(-300));
  // 5d. B815 = 0: o defeito antigo (janela aberta e mesmo assim WhatsApp Web)
  M = mundo({ conv: { ...convSem }, msgs: [msg('usuario', 60, 'bom dia')], env: { B815: '0' } });
  M.db.prepare("INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, '{}')").run(FONE, SID_A, AGORA);
  M.poe('rpt:1001', regua());
  await W.rptRoda(M.env);
  T('B815 = 0 → como antes: janela aberta e o aviso cai no WhatsApp Web', M.S.envios.length === 0 && /RPT_1001_0_/.test(M.kv('wa_ord')), { e: M.S.envios, wa: M.kv('wa_ord') });
  // 5e. conversa que já traz o departamento continua indo pelo Zap
  M = mundo({ conv: { ...convCom }, msgs: [msg('usuario', 60, 'bom dia')] });
  M.poe('rpt:1001', regua({ sid: SID_B }));
  await W.rptRoda(M.env);
  T('régua que já tinha departamento: segue pelo Zap com a janela aberta', M.S.envios.length === 1 && M.S.envios[0].sid === SID_B, M.S.envios);
  // 5f. par errado se corrige sozinho
  M = mundo({ conv: { ...convCom }, msgs: [msg('usuario', 60, 'bom dia'), msg('atendente', 5, 'já te respondo')], props: [prop(1001, 10, 'in_progress', 'ANDAMENTO', 'AG SALDO'), prop(1002, 9, 'in_progress', 'ANDAMENTO', 'AGUARDA SLDO PORT', { lib: 3021.27 }), prop(1006, 9, 'in_progress', 'ANDAMENTO', 'AGUARDA SLDO PORT', { lib: 1759.73 })] });
  M.poe('rpt:1001', regua({ refin: 1006, troco: 1759.73, st: { 1001: 'AG SALDO', 1006: 'AGUARDA SLDO PORT' }, stT: AGORA - 2 * 3600000, par815: undefined, sid: SID_B }));
  await W.rptRoda(M.env); R = JSON.parse(M.kv('rpt:1001'));
  T('régua viva com o refin de outra troca → corrige o par e o troco', R.refin === 1002 && R.troco === 3021.27 && R.par815 === 1 && R.st['1006'] === undefined, R);
  T('e escreve a correção no registro', /par corrigido — a portabilidade 1001 estava com o refin 1006/.test(M.reg()), M.reg().slice(-300)); }

console.log(`B815: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
