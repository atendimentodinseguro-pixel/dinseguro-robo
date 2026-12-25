// Teste do B928 — follow-up da manhã:
//  (A) quem já fechou (proposta em andamento, paga ou assinada; no C6 pela esteira do Autorizador) e não tem oferta mais nova fica de fora:
//      nem o toque da simulação (Zap ou WhatsApp Web), nem o agente chamado;
//  (B) contato com a etiqueta 00 T não recebe o toque pelo WhatsApp Web, igual ao Zap (exceção da B749: simulação nova depois da última fala).
// uso: TZ=UTC node --no-warnings nuvem/teste_b928.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const MIN = 60000, H = 3600000;
const BR = (h, m = 0) => Date.UTC(2026, 11, 23, h + 3, m, 0);   // hora de Brasília de 23/12/2026
let AGORA = BR(9, 40);
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b928_teste.mjs', SRC.replace('export default {', 'const WORKER928 = {') + '\nexport { fupmRoda, fechou928, trava928, c6Fechou928, b928On, oferta928, tipo928 };\n');
const W = await import('/tmp/worker_b928_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1400)); } };
const DIA = '2026-12-23', LINK = 'https://facta.ly/abc928teste';
const PAD = (SRC.match(/const BM_ZAP_PADRAO\s*=\s*'([^']+)'/) || [])[1] || '';   // departamento padrão do número que veio do Botmaker
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zsid (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT); CREATE TABLE etq (fone TEXT PRIMARY KEY, v TEXT, t INTEGER); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
const fone = i => '55119' + String(70009280 + i), sem9 = f => f.slice(0, 4) + f.slice(5), conv = i => 'cccccccccccccccccccc' + String(9280 + i);
const SID = i => '0000' + String(1000 + i) + '-aaaa-4bbb-8ccc-' + String(100000000000 + i);   // departamento inventado, no formato do Zap
const SIMUL = 'Simulação pronta! Valor na conta: R$ 5.000,00 em 108x, parcela de R$ 120,00. Posso seguir?';
const S2 = 'Bom dia! 😊 Passando para saber se você ainda tem interesse na simulação que te mandei. Se quiser, já deixo tudo pronto pra você: é só responder *SIM* 🙏';
const m = (autor, t, tx) => ({ autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const conversa = (tipo, tCli) => tipo === 'sim' ? [m('usuario', tCli - 12 * MIN, 'quero simular'), m('atendente', tCli - 6 * MIN, SIMUL), m('usuario', tCli, 'vou ver')] : tipo === 'link' ? [m('usuario', tCli - 12 * MIN, 'sim'), m('atendente', tCli - 6 * MIN, 'Pronto! É só confirmar pelo celular 👇\n' + LINK), m('usuario', tCli, 'depois eu faço')] : [m('usuario', tCli - 6 * MIN, 'oi, quero saber de empréstimo'), m('atendente', tCli - 3 * MIN, 'Me manda o seu CPF, por favor?'), m('usuario', tCli, 'depois mando')];
let NPROP = 0;
// proposta de mentira: criada em `cria` (instante); etapa e banco à escolha
const dNC = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
const prop = (cpf, cria, x = {}) => ({ id: 9280000 + (++NPROP), stage: x.stage || 'in_progress', customer: { cpf: x.cpf || cpf, name: 'CLIENTE TESTE' }, proposal: { bank: { name: x.banco || 'FACTA' }, product: { name: x.prod || 'Margem Livre' } }, bank_reference: { proposal_number: x.num || String(125092800 + NPROP), formalization_link: x.link || '', bank_status: x.bs || 'ANDAMENTO' }, dates: { created_at: dNC(cria), formalization_date: x.ass ? dNC(x.ass) : null, cancellation_date: x.can ? dNC(x.can) : null } });
let VOLTA = 0;
function mundo(o = {}) { AGORA = o.t || BR(9, 40) + (++VOLTA) * 20000;   /* cada mundo 20 s depois do outro (a lista do 'não mexer' fica 15 s na memória) */ globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste928/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { if (o.zsQuebra && /zsid/.test(sql)) throw new Error('no such table: zsid'); try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { if (o.zsQuebra && /zsid/.test(sql)) throw new Error('no such table: zsid'); try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { if (o.zjQuebra && /FROM zj/.test(sql)) throw new Error('no such table: zj'); try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} } }, o.env || {});
  const S = { zap: [], ag: [], C: {}, props: {}, nc: [], ncFora: o.ncFora || 0, lidas: [], busca: [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const me = String((op && op.method) || 'GET');
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { let mm;
      // busca da conversa pelo telefone: só acha conversa ABERTA (como no Zap de verdade); x.semDep → aberta, mas sem departamento
      if ((mm = u.match(/\/api\/v2\/conversations\/chatId\/(\d+)/))) { const i = Object.keys(S.C).find(k => S.C[k].fone.slice(-8) === mm[1].slice(-8)); S.busca.push(mm[1]); if (i === undefined || S.C[i].fechada) return R({}, 404); const c = { _id: S.C[i].convAberta || conv(+i), isFechado: false, pushName: 'Cliente ' + i }; if (!S.C[i].semDep) c.sessionId = S.C[i].sidConv || SID(+i); return R({ conversations: [c] }); }
      if ((mm = u.match(/\/api\/v2\/conversations\/([0-9a-f]{24})\/messages/))) { const i = Object.keys(S.C).find(k => conv(+k) === mm[1]); if (i !== undefined) S.lidas.push(+i); return R({ messages: i !== undefined ? (typeof S.C[i].ms === 'function' ? S.C[i].ms() : S.C[i].ms) : [] }); }
      if (me === 'POST') { if (/comment/.test(u)) return R({ ok: true }); if ((mm = u.match(/\/api\/whatsapp\/message\/([^/?#]*)/))) { const sid = decodeURIComponent(mm[1]); if (!sid) return R({ error: 'Not Found' }, 404);   /* sem departamento no endereço: 404, como no Zap de verdade */ S.zap.push({ sid, para: String(b.number || ''), texto: String(b.message || ''), t: AGORA }); return R({ ok: true }); } return R({ ok: true }); }
      return R({}, 404); }
    if (/newcorban/.test(u)) { let mc; if ((mc = u.match(/\/proposals\?search=(\d*)/))) { S.nc.push(mc[1]); if (S.ncFora > 0) { S.ncFora--; return R({ message: 'erro interno' }, 500); } const kp = Object.keys(S.props).find(k => k.replace(/^0+/, '') === mc[1].replace(/^0+/, '')); return R({ data: kp ? S.props[kp] : [] }); } if (/\/observations/.test(u)) return R({ data: [] }); return R({ data: [], meta: {} }); }
    return R({}); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 24 * H));
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  const lista = () => { try { return JSON.parse(kv('fupm:' + DIA) || '{}'); } catch (e) { return {}; } };
  const res = i => (lista().r || {})[fone(i).slice(-8)] || null;
  const reg = () => { let t = ''; for (const k of ['log:zel', 'log:erro', 'log:sombra']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const zsid = f => { const r = db.prepare('SELECT sid, t FROM zsid WHERE fone = ?').get(f); return r || null; };
  // cliente de ONTEM: o agente foi chamado ontem; tCli = instante da última mensagem dele NA CONVERSA DA LISTA.
  //  x.fechada → a conversa já está encerrada no Zap (a busca pelo telefone não acha) · x.semDep → aberta, sem departamento
  //  x.zjT → última mensagem do cliente no registro da nuvem (se diferente da conversa) · x.zj = false → sem registro
  //  x.zel → o zelador acompanha (guarda o departamento) · x.zsid → departamento do último contato guardado
  //  x.P → pedido na nuvem (padrão: conversa da lista e departamento próprio)
  const cliente = (i, tipo, tCli, x = {}) => { S.C[i] = { fone: fone(i), ms: x.ms || conversa(tipo, tCli), fechada: !!x.fechada, semDep: !!x.semDep, sidConv: x.sidConv };
    db.prepare('INSERT OR REPLACE INTO ag (fone, t, conv, visto, livre) VALUES (?, ?, ?, 0, 0)').run(fone(i), Date.UTC(2026, 11, 22, 13, 0, 0) + (x.ordem === undefined ? i : x.ordem) * 1000, x.bm ? 'bm:ABCDEFGHIJKLMNOP' + String(1000 + i) : conv(i));
    if (x.zj !== false) db.prepare('INSERT OR REPLACE INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(x.zjFone || fone(i), fone(i), x.zjT || tCli, '', x.zjT || tCli, '{}');
    if (x.zel) db.prepare('INSERT OR REPLACE INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, ?)').run(fone(i), x.zel === true ? SID(i) : x.zel, tCli, '{}');
    if (x.zsid) db.prepare('INSERT OR REPLACE INTO zsid (fone, sid, t) VALUES (?, ?, ?)').run(x.zsidFone || fone(i), x.zsid === true ? SID(i) : x.zsid, tCli);
    if (x.P) db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(fone(i), x.P.st || 'sim', AGORA, JSON.stringify(Object.assign({ fone: fone(i), fEnvio: fone(i), conv: conv(i), sid: SID(i) }, x.P))); };
  poe('batida_viva', String(AGORA));
  const esteira = p => KVM.set('c6_esteira', JSON.stringify({ tl: AGORA, p }));
  const etq = (i, v) => db.prepare('INSERT OR REPLACE INTO etq (fone, v, t) VALUES (?, ?, 1)').run(fone(i), JSON.stringify(v));
  return { env, S, KVM, kv, poe, cnt, fila, lista, res, reg, zsid, cliente, esteira, etq };
}
const roda = async (M, quando) => { AGORA = quando || AGORA + 2 * MIN; M.poe('batida_viva', String(AGORA)); return W.fupmRoda(M.env); };
const ONTEM = (h, mi = 0) => BR(h, mi) - 24 * H;   // hora de Brasília da véspera (22/12)
const limpo = t => String(t || '').replace(/[\s\u2063]+$/, '');

const D = 24 * H, C = i => '000111' + String(10000 + i);   // CPF inventado do cliente i
const PED = (i, x = {}) => Object.assign({ st: 'zelok', cpf: C(i), nm: 'Joana', tSim: ONTEM(9, 0) - 2 * D }, x);   // pedido com a simulação de 3 dias atrás
const FECHOU = 'FOLLOW-UP DA MANHÃ: não sai, o cliente já fechou';
// conversa só de andamento: a gente fala do valor da proposta que já existe; nenhuma oferta nova
const ANDA = h => [m('usuario', ONTEM(h - 1, 0), 'e o meu dinheiro?'), m('atendente', ONTEM(h - 1, 30), 'A sua proposta de *R$ 1.838,21* está em andamento no banco, eu te aviso por aqui 🙏'), m('usuario', ONTEM(h, 0), 'obrigada')];

// ═════════ A. o caso: já assinou e recebia "ainda tem interesse na simulação?" ═════════
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1), ms: ANDA(15) });
  M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D, { stage: 'in_progress', ass: ONTEM(10, 5) - D })]; await W.fupmRoda(M.env);
  T('A01 proposta em andamento feita depois da simulação → nenhum toque, nenhum agente, nada no WhatsApp Web', M.S.zap.length === 0 && M.S.ag.length === 0 && M.fila().length === 0, { z: M.S.zap, a: M.S.ag, r: M.res(1), reg: M.reg() });
  T('A02 resultado do dia, contador e registro', M.res(1) && M.res(1).r === 'já assinou (FACTA em andamento, feita em 21/12)' && !M.res(1).k && M.cnt('b928_ass') === 1 && M.reg().includes(FECHOU + ' (FACTA em andamento, feita em 21/12) e não há oferta mais nova (B928)'), { r: M.res(1), reg: M.reg() });
  T('A03 leu as propostas do CPF do pedido, 1 vez', M.S.nc.length === 1 && M.S.nc[0] === C(1).replace(/^0+/, ''), M.S.nc);
  await roda(M); await roda(M);
  T('A04 é resultado final: nas voltas seguintes nada muda nem se lê de novo', M.S.zap.length === 0 && M.S.nc.length === 1 && M.cnt('b928_ass') === 1); }
{ const M = mundo({ env: { B928: '0' } }); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1), ms: ANDA(15) }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D)]; await W.fupmRoda(M.env);
  T('A05 como era (B928 = 0): o toque da simulação sai para quem já assinou — o defeito', M.S.zap.length === 1 && limpo(M.S.zap[0].texto) === S2 && /^enviado \(sim\)/.test(M.res(1).r) && M.S.nc.length === 0 && M.cnt('b928_ass') === 0, { z: M.S.zap, r: M.res(1) }); }
{ const M = mundo({ env: { B928_ASS: '0' } }); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1), ms: ANDA(15) }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D)]; await W.fupmRoda(M.env);
  T('A06 B928_ASS = 0 desliga só esta parte', M.S.zap.length === 1 && M.S.nc.length === 0 && W.b928On(M.env) && !W.b928On(M.env, 'B928_ASS') && W.b928On(M.env, 'B928_T')); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1) }); M.S.props[C(1)] = []; await W.fupmRoda(M.env);
  T('A07 sem proposta nenhuma: o toque sai como sempre', M.S.zap.length === 1 && limpo(M.S.zap[0].texto) === S2 && /^enviado \(sim\)/.test(M.res(1).r) && M.cnt('b928_ass') === 0, { r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1) }); M.S.C[1].ms = ANDA(15); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D, { stage: 'awaiting_formalization', bs: 'PENDENTE FORMALIZACAO' })]; await W.fupmRoda(M.env);
  T('A08 proposta ainda SEM assinar não é "fechou": o toque sai', M.S.zap.length === 1 && M.cnt('b928_ass') === 0, M.res(1)); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1) }); M.S.C[1].ms = ANDA(15); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D, { stage: 'awaiting_formalization', ass: ONTEM(11, 0) - D })]; await W.fupmRoda(M.env);
  T('A09 com data de assinatura vale como fechada, mesmo com a etapa atrasada', M.S.zap.length === 0 && /^já assinou/.test(M.res(1).r), M.res(1)); }
{ const M = mundo(); for (const [i, x] of [[1, { stage: 'canceled', ass: ONTEM(11, 0) - D }], [2, { can: ONTEM(12, 0) }], [3, { bs: 'REPROVADA' }], [4, { bs: 'RECUSADA PELO BANCO' }]]) { M.cliente(i, 'sim', ONTEM(15, i), { P: PED(i), ms: ANDA(15) }); M.S.props[C(i)] = [prop(C(i), ONTEM(10, 0) - D, x)]; } await W.fupmRoda(M.env);
  T('A10 cancelada, reprovada ou recusada não é "fechou": os 4 recebem o toque', M.S.zap.length === 4 && M.cnt('b928_ass') === 0, [1, 2, 3, 4].map(i => M.res(i))); }
{ const M = mundo(); for (const [i, d] of [[1, 46], [2, 44]]) { M.cliente(i, 'sim', ONTEM(15, i), { P: PED(i, { tSim: 0 }), ms: ANDA(15) }); M.S.props[C(i)] = [prop(C(i), AGORA - d * D)]; } await W.fupmRoda(M.env);
  T('A11 só valem propostas dos últimos 45 dias', M.S.zap.length === 1 && M.S.zap[0].para === fone(1) && /^já assinou/.test(M.res(2).r), [M.res(1), M.res(2)]); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1) }); M.S.C[1].ms = ANDA(15); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D, { cpf: C(9) })]; await W.fupmRoda(M.env);
  T('A12 proposta de OUTRO CPF na resposta é ignorada', M.S.zap.length === 1 && M.cnt('b928_ass') === 0, M.res(1)); }

// ═════════ B. C6: o New Corban não marca a assinatura; vale a esteira do Autorizador ═════════
const C6 = (i, num, x = {}) => prop(C(i), ONTEM(10, 0) - D, Object.assign({ banco: 'Banco C6', prod: 'Refin da Port', stage: 'awaiting_formalization', bs: 'ANDAMENTO', num }, x));
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1) }); M.S.C[1].ms = ANDA(15); M.S.props[C(1)] = [C6(1, '980000001')]; M.esteira({ '980000001': { s: 'AND', a: 'AGUARDA SLDO PORT', f: 'CONCLUÍDO', c: C(1) } }); await W.fupmRoda(M.env);
  T('B01 C6 "ANDAMENTO" no New Corban e formalização CONCLUÍDO na esteira → já fechou', M.S.zap.length === 0 && M.res(1).r === 'já assinou (C6 em andamento, AGUARDA SLDO PORT, feita em 21/12)', M.res(1)); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1) }); M.S.C[1].ms = ANDA(15); M.S.props[C(1)] = [C6(1, '980000001', { bs: 'PENDENTE FORMALIZACAO' }), C6(1, '980000002', { prod: 'Port com Refin' })]; M.esteira({ '980000001': { s: 'PEN', a: 'AGUARDA FORM DIG WEB', f: 'NÃO INICIADO', c: C(1) }, '980000002': { s: 'AND', a: 'AGUARDA REFIN', f: 'NÃO INICIADO', c: C(1) } }); await W.fupmRoda(M.env);
  T('B02 C6 com a formalização NÃO INICIADA (par da troca sem assinar): o toque sai', M.S.zap.length === 1 && M.cnt('b928_ass') === 0, M.res(1)); }
{ const M = mundo(); for (const i of [1, 2, 3, 4]) { M.cliente(i, 'sim', ONTEM(15, i), { P: PED(i), ms: ANDA(15) }); M.S.props[C(i)] = [C6(i, '98000000' + i)]; } M.esteira(Object.fromEntries([[1, 'PENDENTE DOCUMENTOS', 'DOCUMENTOS PENDENTES'], [2, 'AGUARDANDO ENVIO DOC.', 'AGUARDA FORM DIG WEB'], [3, 'AGUARDA SELFIE', 'AGUARDA FORM DIG WEB'], [4, '', 'AGUARDA REFIN']].map(([i, f, a]) => ['98000000' + i, { s: 'PEN', a, f, c: C(i) }]))); await W.fupmRoda(M.env);
  T('B03 falta só o documento = já assinou; falta a selfie ou sem formalização = não assinou', /^já assinou/.test(M.res(1).r) && /^já assinou/.test(M.res(2).r) && /^enviado/.test(M.res(3).r) && /^enviado/.test(M.res(4).r) && M.S.zap.length === 2, [1, 2, 3, 4].map(i => M.res(i).r)); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1) }); M.cliente(2, 'sim', ONTEM(15, 1), { P: PED(2) }); M.S.C[1].ms = M.S.C[2].ms = ANDA(15); M.S.props[C(1)] = [C6(1, '980000001', { stage: 'in_progress' })]; M.S.props[C(2)] = [C6(2, '980000002')]; M.esteira({ '980000001': { s: 'REP', a: 'REPROVADA', f: 'CONCLUÍDO', c: C(1) }, '980000002': { s: 'PEN', a: 'AVERBE JA', f: 'CANCELADO', c: C(2) } }); await W.fupmRoda(M.env);
  T('B04 C6 reprovada na esteira (mesmo com o New Corban atrasado) ou formalização cancelada: não é "fechou"', M.S.zap.length === 2 && M.cnt('b928_ass') === 0, [M.res(1), M.res(2)]); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1) }); M.S.C[1].ms = ANDA(15); M.S.props[C(1)] = [C6(1, '980000009')]; await W.fupmRoda(M.env);
  T('B05 C6 fora da esteira (sem leitura): não dá para provar a assinatura → segue como sempre', M.S.zap.length === 1 && M.cnt('b928_ass') === 0, M.res(1));
  T('B06 leitura da esteira: casos soltos', W.c6Fechou928({ s: 'AND', a: 'AG SALDO', f: 'CONCLUÍDO' }) && !W.c6Fechou928({ s: 'CAN', a: 'x', f: 'CONCLUÍDO' }) && !W.c6Fechou928(null) && !W.c6Fechou928({}) && !W.c6Fechou928({ s: 'AND', a: 'REPROVADA', f: 'CONCLUÍDO' }) && W.c6Fechou928({ s: 'PEN', a: 'DOCUMENTOS PENDENTES', f: 'PENDENTE DOCUMENTOS' }) && !W.c6Fechou928({ s: 'PEN', a: 'DOCUMENTOS PENDENTES', f: 'PENDENTE DOC E SELFIE' })); }

// ═════════ C. oferta mais nova que a proposta: o follow-up continua ═════════
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1) }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D)]; await W.fupmRoda(M.env);
  T('C01 a conversa traz uma simulação de ontem, depois da proposta assinada → o toque sai (é sobre a oferta nova)', M.S.zap.length === 1 && /^enviado \(sim\)/.test(M.res(1).r) && M.cnt('b928_oferta') === 1 && M.cnt('b928_ass') === 0, { r: M.res(1), reg: M.reg() }); }
const SOSTATUS = [m('atendente', ONTEM(14, 0), 'A sua proposta de *R$ 1.838,21* já está assinada, 84x de R$ 43,00, e continua andando 🙏'), m('bot', ONTEM(8, 20), S2), m('comentario', ONTEM(14, 5), 'AGENTE: Valor na conta: R$ 9.000,00 em 108x de R$ 200,00'), m('system', ONTEM(14, 6), 'novo crédito de R$ 900,00'), m('usuario', ONTEM(15, 0), 'vi aqui: valor na conta R$ 10,00')];
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1), ms: SOSTATUS }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D)]; await W.fupmRoda(M.env);
  T('C02 retorno de proposta, toque antigo, nota interna, aviso do sistema e fala do cliente NÃO são oferta nova', M.S.zap.length === 0 && /^já assinou/.test(M.res(1).r) && M.cnt('b928_oferta') === 0, { r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1, { tSim: ONTEM(14, 0) }), ms: SOSTATUS }); M.cliente(2, 'sim', ONTEM(15, 1), { P: PED(2, { tSim: ONTEM(14, 0), semMargem: 1 }), ms: SOSTATUS }); M.cliente(3, 'sim', ONTEM(15, 2), { P: PED(3, { tSim: ONTEM(14, 0), semMargem: 1, oferta: { itens: [] } }), ms: SOSTATUS }); for (const i of [1, 2, 3]) M.S.props[C(i)] = [prop(C(i), ONTEM(10, 0) - D)]; await W.fupmRoda(M.env);
  T('C03 simulação do pedido mais nova que a proposta → segue; sem margem sem oferta não conta; sem margem COM oferta conta', /^enviado/.test(M.res(1).r) && /^já assinou/.test(M.res(2).r) && /^enviado/.test(M.res(3).r), [1, 2, 3].map(i => M.res(i).r)); }
{ const M = mundo(); for (const [i, st, t] of [[1, 'oferta', ONTEM(14, 0)], [2, 'oferta', ONTEM(9, 0) - 2 * D], [3, 'fim', ONTEM(14, 0)]]) { M.cliente(i, 'sim', ONTEM(15, i), { P: PED(i), ms: SOSTATUS }); M.S.props[C(i)] = [prop(C(i), ONTEM(10, 0) - D)]; db.prepare('INSERT INTO aum (fone, st, t, v) VALUES (?, ?, 0, ?)').run(fone(i), st, JSON.stringify({ fone: fone(i), st, tOf: t })); } await W.fupmRoda(M.env);
  T('C04 oferta de aumento viva e mais nova → segue; oferta antiga ou aumento encerrado → já fechou', /^enviado/.test(M.res(1).r) && /^já assinou/.test(M.res(2).r) && /^já assinou/.test(M.res(3).r), [1, 2, 3].map(i => M.res(i).r)); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1, { tSim: ONTEM(10, 5) - D }), ms: SOSTATUS }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D)]; await W.fupmRoda(M.env);
  T('C05 simulação gravada até 10 min depois da proposta é a mesma venda → já fechou', M.S.zap.length === 0 && /^já assinou/.test(M.res(1).r), M.res(1)); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1), ms: SOSTATUS }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - 9 * D), prop(C(1), ONTEM(16, 0), { banco: 'Quali Banking' }), prop(C(1), ONTEM(10, 0) - 5 * D)]; await W.fupmRoda(M.env);
  T('C06 várias propostas: vale a mais nova', M.res(1).r === 'já assinou (Quali Banking em andamento, feita em 22/12)', M.res(1)); }

// textos no formato dos de verdade (nomes e valores inventados)
{ const OF = ['Ana, tenho uma ótima notícia pra você! 🎉 Consegui liberar *R$ 700,00* na sua conta *sem aumentar em nada* o desconto do seu benefício 💰\n\n✅ Sua parcela continua a mesma: *R$ 200,00*', '*2️⃣ Troca do seu contrato*\nLiberação *a partir de R$ 600* na sua conta', '*Resumindo, Ana:* 📋\n1️⃣ Empréstimo novo: *a partir de R$ 3.600*', 'Ana, conseguiu ver? 😊 Para garantir a pré-proposta do aumento de cerca de *R$ 1.500,00*, é só responder *SIM*.', 'Que bom, Ana! 🎉 Olhei aqui e ainda sobrou margem no seu benefício: dá pra liberar mais *cerca de R$ 900,00* na mesma conta, com parcela de até *R$ 25,00* 💰', 'Ana, tenho um retorno 🙏 O outro banco também não liberou, e já foi cancelada. Mas ainda posso tentar:\n💰 Na sua conta: *cerca de R$ 1.600*\n📆 *72x de R$ 39,00*. Quando a sua assinatura entrar eu te aviso', '*Opção 1️⃣*\n💰 Valor na conta: *R$ 4.000,00*\n📆 108x de *R$ 98,00*. Se já foi assinada a outra, me avisa', 'Fazendo as 2 juntas você recebe a partir de R$ 1.927. Quer tudo junto? É só responder 3 ✅'];
  const RE = ['A sua proposta de *R$ 1.500,00* já está assinada e continua andando, não precisa fazer mais nada.', 'Agora é o INSS atualizar o seu novo salário pra liberar os R$ 1.500,00. Eu acompanho daqui e te aviso assim que cair na conta 🙏', 'Entendo, Ana 🙏 a troca do seu contrato libera cerca de *R$ 700* antes disso, assim que o banco aprovar, e eu te aviso na hora', 'Ana, ficou assim 😊\n1️⃣ Aumento: *R$ 1.500,00* na sua conta (parcela de R$ 42,00)\nÉ só terminar as assinaturas pelos links', 'Parabéns, Ana! 🎉 Sua proposta foi *APROVADA* pelo banco ✅ o valor de *R$ 1.500,00* em 108x de R$ 42,00', 'O seu empréstimo de *R$ 1.500,00* já foi incluído no INSS hoje. Falta só confirmar pra o banco poder liberar o dinheiro.', 'Passando para saber se você ainda tem interesse na simulação de R$ 1.500,00 em 108x de R$ 42,00', 'O valor da parcela de novembro caiu: R$ 42,00', 'Sem número de valor: dá pra liberar a partir de hoje, valor na conta em 60 minutos', 'A sua conta final 1234 está certa, R$ 10,00 de tarifa não existe'];
  T('C07 textos de oferta são lidos como oferta', OF.every(W.oferta928), OF.filter(x => !W.oferta928(x))); T('C08 textos de retorno da proposta NÃO são oferta', RE.every(x => !W.oferta928(x)), RE.filter(W.oferta928)); }
// falta assinar outra
const SEM = { stage: 'awaiting_formalization', bs: 'PENDENTE FORMALIZACAO' };
{ const M = mundo(); const cen = [[1, [['Margem Livre', -30 * H, null], ['Aumento Salarial', -50 * H, SEM]]], [2, [['Aumento Salarial', -30 * H, null], ['Aumento Salarial', -31 * H, SEM]]], [3, [['Aumento Salarial', -30 * H, null], ['Aumento Salarial', -29 * H, SEM]]], [4, [['Refin da Port', -30 * H, null], ['Port com Refin', -30.1 * H, null], ['Port com Refin', -40 * H, SEM]]], [5, [['Refin da Port', -30 * H, null], ['Refinanciamento', -11 * D, SEM]]], [6, [['Refin da Port', -30 * H, null], ['Refinanciamento', -9 * D, SEM]]], [7, [['Refin da Port', -30 * H, null], ['Refinanciamento', -29 * H, { stage: 'awaiting_formalization', bs: 'REPROVADA' }]]]];
  for (const [i, L] of cen) { M.cliente(i, 'sim', ONTEM(15, i), { P: PED(i, { tSim: ONTEM(9, 0) - 12 * D }), ms: SOSTATUS }); M.S.props[C(i)] = L.map(([prod, dt, x]) => prop(C(i), AGORA + dt, Object.assign({ prod, banco: 'Quali Banking' }, x || {}))); }
  await W.fupmRoda(M.env); const r = i => String((M.res(i) || {}).r);
  T('C09 fechou o novo e falta assinar o AUMENTO (outro tipo) → segue como sempre', /^enviado/.test(r(1)), r(1));
  T('C10 mesma coisa refeita: a que ficou sem assinar é a mais velha do mesmo tipo → já fechou', /^já assinou/.test(r(2)), r(2));
  T('C11 a sem assinar é MAIS NOVA que a fechada → segue', /^enviado/.test(r(3)), r(3));
  T('C12 troca: as duas metades são o mesmo tipo; a troca velha sem assinar não conta', /^já assinou/.test(r(4)), r(4));
  T('C13 sem assinar há mais de 10 dias não conta; há 9 conta', /^já assinou/.test(r(5)) && /^enviado/.test(r(6)), [r(5), r(6)]);
  T('C14 sem assinar mas reprovada não conta', /^já assinou/.test(r(7)), r(7));
  T('C15 contadores: 3 seguiram porque falta assinar outra, 4 ficaram de fora', M.cnt('b928_pend') === 3 && M.cnt('b928_ass') === 4 && M.cnt('b928_oferta') === 0, [M.cnt('b928_pend'), M.cnt('b928_ass')]);
  T('C16 tipos', ['Margem Livre', 'Aumento Salarial', 'Port com Refin', 'Refin da Port', 'Portabilidade', 'Refinanciamento', 'Cartão RMC', ''].map(n => W.tipo928({ proposal: { product: { name: n } } })).join() === 'novo,aumento,troca,troca,troca,refin,cartao,novo'); }

// ═════════ D. agente chamado à toa (conversa sem link nem simulação) ═════════
const VELHA = { tSim: ONTEM(9, 0) - 8 * D };   // simulação de antes da proposta
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(15, 0), { P: PED(1) }); M.S.props[C(1)] = [C6(1, '980000001')]; M.esteira({ '980000001': { s: 'AND', a: 'AG SALDO', f: 'CONCLUÍDO', c: C(1) } }); await W.fupmRoda(M.env);
  T('D01 o caso: troca assinada em andamento → o agente NÃO é chamado', M.S.ag.length === 0 && M.S.zap.length === 0 && /^já assinou \(C6 em andamento, AG SALDO/.test(M.res(1).r), { a: M.S.ag, r: M.res(1) }); }
{ const M = mundo({ env: { B928_ASS: '0' } }); M.cliente(1, 'outra', ONTEM(15, 0), { P: PED(1) }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D)]; await W.fupmRoda(M.env);
  T('D02 como era: o agente é chamado — o defeito', M.S.ag.length === 1 && M.res(1).r === 'agente chamado', M.res(1)); }
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(15, 0), { P: PED(1, VELHA) }); M.cliente(2, 'sim', ONTEM(15, 1), { P: PED(2, VELHA), ms: SOSTATUS }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - 5 * D, { stage: 'paid' })]; M.S.props[C(2)] = [prop(C(2), ONTEM(10, 0) - 5 * D, { stage: 'paid' })]; await W.fupmRoda(M.env);
  T('D03 só proposta PAGA: sem simulação na conversa o agente continua sendo chamado; com "simulação" antiga o toque não sai', M.S.ag.length === 1 && M.res(1).r === 'agente chamado' && M.res(2).r === 'já assinou (FACTA paga, feita em 17/12)' && M.S.zap.length === 0, [M.res(1), M.res(2)]); }
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(15, 0), { P: PED(1, VELHA) }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - 5 * D, { stage: 'paid' }), prop(C(1), ONTEM(10, 0) - 6 * D)]; await W.fupmRoda(M.env);
  T('D04 uma paga e outra em andamento: o agente não é chamado', M.S.ag.length === 0 && /^já assinou \(FACTA em andamento/.test(M.res(1).r), M.res(1)); }
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(15, 0), { P: PED(1) }); M.S.props[C(1)] = []; await W.fupmRoda(M.env);
  T('D05 sem proposta: o agente é chamado como sempre', M.S.ag.length === 1 && M.res(1).r === 'agente chamado'); }

// ═════════ E. CPF e New Corban ═════════
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { ms: SOSTATUS }); db.prepare("INSERT INTO lt (k, t, cpf, f8, fone, prop, banco, tipo, de, tx) VALUES ('a', 5, ?, ?, ?, '1', 'C6', 'banco', 'New Corban', 'x')").run(C(3), fone(1).slice(-8), fone(1)); db.prepare("INSERT INTO lt (k, t, cpf, f8, fone, prop, banco, tipo, de, tx) VALUES ('b', 9, ?, ?, ?, '2', 'C6', 'banco', 'New Corban', 'x')").run(C(1), fone(1).slice(-8), fone(1)); db.prepare("INSERT INTO lt (k, t, cpf, f8, fone, prop, banco, tipo, de, tx) VALUES ('c', 11, '', ?, ?, '2', 'C6', 'mensagem', 'x', 'x')").run(fone(1).slice(-8), fone(1)); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D)]; await W.fupmRoda(M.env);
  T('E01 cliente sem pedido: usa o CPF da última proposta deste telefone na linha do tempo', M.S.nc[0] === C(1).replace(/^0+/, '') && M.S.zap.length === 0 && /^já assinou/.test(M.res(1).r), { nc: M.S.nc, r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0)); await W.fupmRoda(M.env);
  T('E02 sem CPF em lugar nenhum: segue como sempre, sem ler o New Corban', M.S.nc.length === 0 && M.S.zap.length === 1, { nc: M.S.nc, r: M.res(1) }); }
{ const M = mundo({ ncFora: 1 }); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1), ms: SOSTATUS }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D)]; await W.fupmRoda(M.env);
  T('E03 New Corban sem resposta: não manda no escuro, tenta na volta seguinte', M.S.zap.length === 0 && M.res(1).r === 'tentar: New Corban sem resposta (ver se já assinou)' && M.res(1).k === 1 && M.cnt('b928_ncfalha') === 1, M.res(1));
  await roda(M); T('E04 … e na volta seguinte, com resposta, vê que já fechou', /^já assinou/.test(M.res(1).r) && M.S.zap.length === 0, M.res(1)); }
{ const M = mundo({ ncFora: 99 }); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1) }); await W.fupmRoda(M.env); await roda(M); await roda(M); const antes = M.S.zap.length; await roda(M);
  T('E05 New Corban fora o tempo todo: depois de 3 tentativas segue como sempre (o cliente não fica sem nada)', antes === 0 && M.S.zap.length === 1 && /^enviado \(sim\)/.test(M.res(1).r) && M.cnt('b928_ncfalha') === 4, { antes, r: M.res(1), n: M.cnt('b928_ncfalha') }); }

// ═════════ F. janela fechada (WhatsApp Web) ═════════
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(7, 0), { P: PED(1), ms: ANDA(7) }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - 2 * D)]; await W.fupmRoda(M.env);
  T('F01 janela fechada e já fechou: nada vai para a fila do WhatsApp Web', M.fila().length === 0 && /^já assinou/.test(M.res(1).r) && M.cnt('b828_wa') === 0, { f: M.fila(), r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(7, 0), { P: PED(1) }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - 2 * D)]; await W.fupmRoda(M.env);
  T('F02 janela fechada e conversa sem simulação: continua "janela fechada", sem ler o New Corban à toa', M.res(1).r === 'janela fechada' && M.S.nc.length === 0, { r: M.res(1), nc: M.S.nc }); }

// ═════════ G. etiqueta 00 T no WhatsApp Web ═════════
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(7, 0)); M.etq(1, ['T']); M.cliente(2, 'sim', ONTEM(7, 1)); M.etq(2, ['01N', '08A']); await W.fupmRoda(M.env);
  T('G01 contato com 00 T não recebe o toque pelo WhatsApp Web; sem 00 T recebe', M.fila().length === 1 && M.fila()[0].fone === fone(2) && M.res(1).r === 'janela fechada (etiqueta 00 T, já rejeitado ou encerrado)' && /^enviado pelo WhatsApp Web/.test(M.res(2).r), { f: M.fila().map(x => x.fone), r: [M.res(1), M.res(2)] });
  T('G02 contador, registro e teto do dia (o segurado não gasta)', M.cnt('b928_t') === 1 && M.cnt('b828_wa') === 1 && /00 T: BLOQUEADO no follow-up pelo WhatsApp Web \(B928\)/.test(M.reg()) && M.kv('fupmwa_n:' + DIA) === '1', { reg: M.reg(), n: M.kv('fupmwa_n:' + DIA) }); }
{ const M = mundo({ env: { B928_T: '0' } }); M.cliente(1, 'sim', ONTEM(7, 0)); M.etq(1, ['T']); await W.fupmRoda(M.env);
  T('G03 como era (B928_T = 0): vai mesmo com 00 T — o defeito', M.fila().length === 1 && M.cnt('b928_t') === 0); }
{ const M = mundo(); const P1 = (i, x) => PED(i, Object.assign({ st: 'sim', tSim: ONTEM(7, 5) }, x)); M.cliente(1, 'sim', ONTEM(7, 0), { P: P1(1) }); M.cliente(2, 'sim', ONTEM(7, 1), { P: P1(2, { tSim: ONTEM(5, 0) }) }); M.cliente(3, 'sim', ONTEM(7, 2), { P: P1(3, { semMargem: 1 }) }); M.cliente(4, 'sim', ONTEM(7, 3), { P: P1(4, { st: 'fim' }) }); for (const i of [1, 2, 3, 4]) M.etq(i, ['T']); await W.fupmRoda(M.env);
  T('G04 exceção da B749: voltou a falar e tem simulação NOVA depois → vai; simulação velha, sem margem ou pedido encerrado → 00 T segura', M.fila().length === 1 && M.fila()[0].fone === fone(1) && [2, 3, 4].every(i => /00 T/.test(M.res(i).r)), [1, 2, 3, 4].map(i => M.res(i))); }
{ const M = mundo({ env: { ETQ_BLOQ: '0' } }); M.cliente(1, 'sim', ONTEM(7, 0)); M.etq(1, ['T']); await W.fupmRoda(M.env); const M2 = mundo({ env: { ETQ_SOMBRA: '0' } }); M2.cliente(1, 'sim', ONTEM(7, 0)); M2.etq(1, ['T']); await W.fupmRoda(M2.env);
  T('G05 trava das etiquetas desligada (ETQ_BLOQ ou ETQ_SOMBRA = 0) desliga aqui também, igual ao Zap', M2.fila().length === 1 && (await W.trava928(M.env, fone(1), null)) === false); }
{ const M = mundo(); M.cliente(1, 'link', ONTEM(7, 0), { P: PED(1, { st: 'link', link: LINK }) }); M.etq(1, ['T', 'L']); await W.fupmRoda(M.env);
  T('G06 toque do LINK com 00 T e simulação velha: também segura, antes de conferir o link no New Corban', M.fila().length === 0 && /00 T/.test(M.res(1).r) && M.S.nc.length === 0, { r: M.res(1), nc: M.S.nc }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0)); M.etq(1, ['T']); await W.fupmRoda(M.env);
  T('G07 janela ABERTA com 00 T: o Zap já segurava (nada muda ali)', M.S.zap.length === 0 && M.fila().length === 0 && M.cnt('b928_t') === 0 && /^tentar: envio falhou/.test(M.res(1).r), M.res(1)); }

// ═════════ H. o resto não muda ═════════
{ const cen = async e => { const M = mundo({ env: e }); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1) }); M.cliente(2, 'outra', ONTEM(16, 0)); M.cliente(3, 'sim', ONTEM(7, 0)); M.cliente(4, 'sim', ONTEM(18, 0), { P: PED(4, { st: 'pago' }) }); M.cliente(5, 'sim', ONTEM(18, 0), { zel: true }); M.cliente(6, 'link', ONTEM(17, 0), { P: PED(6, { st: 'link', link: LINK, lib: '4.321,00' }) }); M.S.props[C(6)] = [prop(C(6), ONTEM(12, 0), { stage: 'awaiting_formalization', bs: 'PENDENTE FORMALIZACAO', link: LINK })]; await W.fupmRoda(M.env); return { z: M.S.zap.map(x => [x.sid, x.para, limpo(x.texto)]), a: M.S.ag.length, f: M.fila().map(x => [x.fone, x.texto]), r: [1, 2, 3, 4, 5, 6].map(i => (M.res(i) || {}).r) }; };
  const a = await cen({}), b = await cen({ B928: '0' });
  T('H01 seis conversas comuns (sem proposta fechada, sem 00 T): ligado e desligado dão exatamente o mesmo', JSON.stringify(a) === JSON.stringify(b) && a.z.length === 3 && a.a === 1 && a.f.length === 1, { a, b }); }
{ const M = mundo({ t: BR(10, 31) }); M.cliente(1, 'sim', ONTEM(15, 0), { P: PED(1), ms: SOSTATUS }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D)]; M.cliente(2, 'sim', ONTEM(15, 0)); await W.fupmRoda(M.env);
  const rs = (M.reg().match(/FOLLOW-UP DA MANHÃ resumo r1: .*/) || [''])[0]; T('H02 no resumo das 10h30 quem já fechou entra em "encerradas/sem margem/assinadas"', /2 conversas de ontem · 1 receberam o follow-up · 0 com o agente · 0 já falaram com a gente hoje · 0 janela de 24 h fechada · 1 encerradas\/sem margem\/assinadas/.test(rs), rs); }
{ const M = mundo({ t: BR(8, 20) }); M.cliente(1, 'sim', ONTEM(10, 0), { P: PED(1), ms: ANDA(10) }); M.S.props[C(1)] = [prop(C(1), ONTEM(10, 0) - D)]; await W.fupmRoda(M.env);
  T('H03 vale também antes das 9h35 (B899)', /^já assinou/.test(M.res(1).r) && M.S.zap.length === 0 && M.cnt('b899_cedo') === 1, M.res(1)); }

console.log(`B928: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
