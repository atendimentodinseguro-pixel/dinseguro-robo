// Teste do B899 — follow-up da manhã do Zap antes de a janela de 24 h fechar: das 8h15 às 9h35 entram primeiro as conversas
// cujo cliente escreveu pela última vez na manhã da véspera (janela fechando até as 11h de hoje).
// uso: TZ=UTC node --no-warnings nuvem/teste_b899.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const MIN = 60000, H = 3600000;
const BR = (h, m = 0) => Date.UTC(2026, 11, 23, h + 3, m, 0);   // hora de Brasília de 23/12/2026
let AGORA = BR(8, 20);
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b899_teste.mjs', SRC.replace('export default {', 'const WORKER899 = {') + '\nexport { fupmRoda, fupmCedo899, zelTem899, ZEL_TX };\n');
const W = await import('/tmp/worker_b899_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1200)); } };
const DIA = '2026-12-23', LINK = 'https://facta.ly/abc899teste';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT)");
const fone = i => '55119' + String(70008990 + i), conv = i => 'aaaaaaaaaaaaaaaaaaaa' + String(8990 + i);
const SIMUL = 'Simulação pronta! Valor na conta: R$ 5.000,00 em 108x, parcela de R$ 120,00. Posso seguir?';
const S2 = 'Bom dia! 😊 Passando para saber se você ainda tem interesse na simulação que te mandei. Se quiser, já deixo tudo pronto pra você: é só responder *SIM* 🙏';
const m = (autor, t, tx) => ({ autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx || 'oi' } });
// conversas-modelo: o cliente falou pela última vez em tCli (instante); nós mandamos simulação ou link antes
const conversa = (tipo, tCli) => tipo === 'sim' ? [m('usuario', tCli - 12 * MIN, 'quero simular'), m('atendente', tCli - 6 * MIN, SIMUL), m('usuario', tCli, 'vou ver')] : tipo === 'link' ? [m('usuario', tCli - 12 * MIN, 'sim'), m('atendente', tCli - 6 * MIN, 'Pronto! É só confirmar pelo celular 👇\n' + LINK), m('usuario', tCli, 'depois eu faço')] : [m('usuario', tCli - 6 * MIN, 'oi, quero saber de empréstimo'), m('atendente', tCli - 3 * MIN, 'Me manda o seu CPF, por favor?'), m('usuario', tCli, 'depois mando')];
const PROP = { id: 77, stage: 'awaiting_formalization', customer: { cpf: '12345678901', name: 'CLIENTE TESTE' }, proposal: { bank: { name: 'FACTA' } }, bank_reference: { proposal_number: '125000899', formalization_link: LINK, bank_status: 'PENDENTE FORMALIZACAO', bank_status_description: 'PENDENTE FORMALIZACAO' }, dates: { created_at: '2026-12-22 08:00:00' } };
function mundo(o = {}) { AGORA = o.t || BR(8, 20); globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste899/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { if (o.zjQuebra && /FROM zj/.test(sql)) throw new Error('no such table: zj'); try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} } }, o.env || {});
  const S = { zap: [], ag: [], C: {}, prop: o.prop === undefined ? PROP : o.prop, lidas: [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const me = String((op && op.method) || 'GET');
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { let mm;
      if ((mm = u.match(/\/api\/v2\/conversations\/chatId\/(\d+)/))) { const i = Object.keys(S.C).find(k => S.C[k].fone.slice(-8) === mm[1].slice(-8)); return i !== undefined ? R({ conversations: [{ _id: conv(+i), isFechado: false, pushName: 'Cliente ' + i, sessionId: 'sid' + i }] }) : R({}, 404); }
      if ((mm = u.match(/\/api\/v2\/conversations\/([0-9a-f]{24})\/messages/))) { const i = Object.keys(S.C).find(k => conv(+k) === mm[1]); if (i !== undefined) S.lidas.push(+i); return R({ messages: i !== undefined ? (typeof S.C[i].ms === 'function' ? S.C[i].ms() : S.C[i].ms) : [] }); }
      if (me === 'POST') { if (/comment/.test(u)) return R({ ok: true }); if (b.message !== undefined || b.number !== undefined) S.zap.push({ para: String(b.number || b.chatId || ''), texto: String(b.message || ''), t: AGORA }); return R({ ok: true }); }
      return R({}, 404); }
    if (/newcorban/.test(u)) { if (/\/proposals\?search=/.test(u)) return R({ data: S.prop ? [S.prop] : [] }); if (/\/observations/.test(u)) return R({ data: [] }); return R({ data: [], meta: {} }); }
    return R({}); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 24 * H));
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  const res = i => { try { return (JSON.parse(kv('fupm:' + DIA) || '{}').r || {})[fone(i).slice(-8)] || null; } catch (e) { return null; } };
  const reg = () => { let t = ''; for (const k of ['log:zel', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  // cliente de ONTEM: o agente foi chamado ontem; tCli = instante da última mensagem dele; x.zj = false → sem registro do aviso do Zap; x.zel → o zelador acompanha
  const cliente = (i, tipo, tCli, x = {}) => { S.C[i] = { fone: fone(i), ms: x.ms || conversa(tipo, x.tConv || tCli) };
    db.prepare('INSERT OR REPLACE INTO ag (fone, t, conv, visto, livre) VALUES (?, ?, ?, 0, 0)').run(fone(i), Date.UTC(2026, 11, 22, 13, 0, 0) + (x.ordem === undefined ? i : x.ordem) * 1000, x.bm ? 'bm:ABCDEFGHIJKLMNOP' + String(1000 + i) : conv(i));
    if (x.zj !== false) db.prepare('INSERT OR REPLACE INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(x.zjFone || fone(i), fone(i), tCli, '', tCli, '{}');
    if (x.zel) db.prepare('INSERT OR REPLACE INTO zel (fone, sid, t, chk, v) VALUES (?, ?, ?, 0, ?)').run(fone(i), 'sid' + i, tCli, '{}');
    if (x.P) db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(fone(i), x.P.st || 'link', AGORA, JSON.stringify(Object.assign({ fone: fone(i), fEnvio: fone(i), conv: conv(i), sid: 'sid' + i }, x.P))); };
  poe('batida_viva', String(AGORA));
  return { env, S, KVM, kv, poe, cnt, fila, res, reg, cliente };
}
const roda = async (M, quando) => { AGORA = quando || AGORA + 2 * MIN; M.poe('batida_viva', String(AGORA)); return W.fupmRoda(M.env); };
const ONTEM = (h, mi = 0) => BR(h, mi) - 24 * H;   // hora de Brasília da véspera (22/12)
const PL = { st: 'link', cpf: '12345678901', nm: 'Joana', link: LINK, lib: '4.321,00' };
const TXL = 'Bom dia, Joana! 😊 A sua proposta de *R$ 4.321,00* continua pronta, só falta você confirmar pelo celular. É rapidinho 👇\n' + LINK;

// ═════════ A. quem entra antes das 9h35 ═════════
{ const M = mundo(); const C = await W.fupmCedo899(M.env, BR(8, 20), 8 * 60 + 20); T('A01 sem registro nenhum: ninguém entra cedo', C.size === 0);
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(fone(1), fone(1), ONTEM(9, 20), '', 0, '{}');    // falou ontem 9h20 → a janela (com a folga) fecha 8h50
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(fone(2), fone(2), ONTEM(11, 29), '', 0, '{}');   // ontem 11h29 → fecha 10h59: entra
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(fone(3), fone(3), ONTEM(11, 31), '', 0, '{}');   // ontem 11h31 → fecha 11h01: fica para as 9h35
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(fone(4), fone(4), ONTEM(8, 49), '', 0, '{}');    // ontem 8h49 → às 8h20 já passou de 23,5 h: não entra
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(fone(5), fone(5), ONTEM(15, 0), '', 0, '{}');    // ontem à tarde: fica para as 9h35
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(fone(6), fone(6), BR(8, 25), '', 0, '{}');       // acabou de escrever (ou relógio adiantado): a janela dele vai até amanhã, não entra
  const C2 = await W.fupmCedo899(M.env, BR(8, 20), 8 * 60 + 20);
  T('A02 entra cedo só quem tem a janela aberta agora e fechando até as 11h', C2.size === 2 && C2.get(fone(1).slice(-8)) === ONTEM(9, 20) && C2.get(fone(2).slice(-8)) === ONTEM(11, 29) && !C2.has(fone(3).slice(-8)) && !C2.has(fone(4).slice(-8)) && !C2.has(fone(5).slice(-8)) && !C2.has(fone(6).slice(-8)), [...C2]);
  T('A03 a partir das 9h35 ninguém entra "cedo" (vale a rotina normal)', (await W.fupmCedo899(M.env, BR(9, 35), 9 * 60 + 35)).size === 0 && (await W.fupmCedo899(M.env, BR(9, 34), 9 * 60 + 34)).size >= 1);
  T('A04 B899 = 0 desliga', (await W.fupmCedo899(Object.assign({}, M.env, { B899: '0' }), BR(8, 20), 8 * 60 + 20)).size === 0);
  // o mesmo cliente com o telefone nas duas formas: vale a mensagem MAIS NOVA
  db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, ?, ?)').run(fone(1).slice(0, 4) + fone(1).slice(5), fone(1), ONTEM(20, 0), '', 0, '{}');
  const C3 = await W.fupmCedo899(M.env, BR(8, 20), 8 * 60 + 20);
  T('A05 telefone nas duas formas (com e sem o 9): a última mensagem é a mais nova → não entra cedo', !C3.has(fone(1).slice(-8)) && C3.has(fone(2).slice(-8)), [...C3]);
  const Mq = mundo({ zjQuebra: 1 }); T('A06 sem a tabela do aviso do Zap: ninguém entra cedo e nada quebra', (await W.fupmCedo899(Mq.env, BR(8, 20), 8 * 60 + 20)).size === 0 && (await W.fupmCedo899({}, BR(8, 20), 8 * 60 + 20)).size === 0); }

// ═════════ B. o caso: falou ontem de manhã, com link ═════════
{ const M = mundo(); M.cliente(1, 'link', ONTEM(9, 20), { P: PL }); await W.fupmRoda(M.env);
  T('B01 falou ontem às 9h20 e tem link válido → às 8h20 o toque do link sai pelo ZAP (janela ainda aberta)', M.S.zap.length === 1 && M.S.zap[0].texto.replace(/[\s\u2063]+$/, '') === TXL && M.S.zap[0].para === fone(1) && M.fila().length === 0, { z: M.S.zap, f: M.fila(), reg: M.reg() });
  T('B02 resultado do dia, contador e registro', M.res(1) && /^enviado \(link\)/.test(M.res(1).r) && M.cnt('b899_cedo') === 1 && /FOLLOW-UP DA MANHÃ \(B899\): a janela de 24 h fecha às 09:20 → entra antes das 9h35/.test(M.reg()) && /FOLLOW-UP DA MANHÃ enviado \(link, Zap\)/.test(M.reg()), { r: M.res(1), reg: M.reg() });
  T('B03 conferiu o link no New Corban antes de mandar (regra de sempre)', M.S.lidas.length >= 1);
  await roda(M); await roda(M, BR(9, 40)); await roda(M);
  T('B04 nas voltas seguintes e na rotina das 9h35 não repete', M.S.zap.length === 1 && M.fila().length === 0 && M.cnt('b899_cedo') === 1, M.S.zap.length); }
{ const M = mundo({ env: { B899: '0' } }); M.cliente(1, 'link', ONTEM(9, 20), { P: PL }); await W.fupmRoda(M.env);
  T('B05 como era (B899 = 0): às 8h20 nada acontece com a conversa do Zap', M.S.zap.length === 0 && M.S.lidas.length === 0 && !M.res(1));
  await roda(M, BR(9, 40));
  T('B06 como era: às 9h40 a janela já fechou → vai pelo WhatsApp Web, não pelo Zap — o defeito', M.S.zap.length === 0 && M.fila().length === 1 && M.res(1) && /^enviado pelo WhatsApp Web/.test(M.res(1).r), { z: M.S.zap, f: M.fila().length, r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(10, 0)); await W.fupmRoda(M.env);
  T('B07 falou ontem às 10h e tem simulação → o toque da simulação sai pelo Zap às 8h20', M.S.zap.length === 1 && M.S.zap[0].texto.replace(/[\s\u2063]+$/, '') === S2 && M.res(1) && /^enviado \(sim\)/.test(M.res(1).r), { z: M.S.zap, r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'link', ONTEM(15, 0), { P: PL }); await W.fupmRoda(M.env);
  T('B08 falou ontem à TARDE (janela fecha às 15h): não entra cedo — nem lê a conversa', M.S.zap.length === 0 && M.S.lidas.length === 0 && !M.res(1) && M.cnt('b899_cedo') === 0);
  await roda(M, BR(9, 40));
  T('B09 … e às 9h40 recebe pelo Zap, como sempre', M.S.zap.length === 1 && /^enviado \(link\)/.test(M.res(1).r) && M.cnt('b899_cedo') === 0, { z: M.S.zap, r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'link', ONTEM(9, 20), { P: PL, ms: conversa('link', ONTEM(9, 20)).concat([m('atendente', BR(8, 5), 'Bom dia! A sua proposta continua pronta 👇 ' + LINK)]) }); await W.fupmRoda(M.env);
  T('B10 o zelador já falou hoje (8h05) → não manda outro: "já falou hoje"', M.S.zap.length === 0 && M.res(1) && M.res(1).r === 'já falou hoje', M.res(1)); }
{ const M = mundo({ prop: Object.assign({}, PROP, { stage: 'in_progress', bank_reference: Object.assign({}, PROP.bank_reference, { bank_status: 'AGUARDA AVERBACAO', bank_status_description: 'AGUARDA AVERBACAO' }) }) }); M.cliente(1, 'link', ONTEM(9, 20), { P: PL }); await W.fupmRoda(M.env);
  T('B11 link de proposta que já assinou: não manda (a conferência do link vale igual cedo)', M.S.zap.length === 0 && M.fila().length === 0 && M.res(1) && /^link não \(B581\)/.test(M.res(1).r), M.res(1)); }
{ const M = mundo(); M.cliente(1, 'link', ONTEM(9, 20), { P: PL, tConv: ONTEM(9, 20) - 30 * H }); await W.fupmRoda(M.env);
  T('B12 o cliente escreveu ontem por OUTRO número e esta conversa está com a janela fechada → WhatsApp Web (regra de sempre), já às 8h20', M.S.zap.length === 0 && M.fila().length === 1 && /^enviado pelo WhatsApp Web/.test(M.res(1).r), { z: M.S.zap, f: M.fila().length, r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'link', ONTEM(9, 20), { P: PL, zj: false }); await W.fupmRoda(M.env);
  T('B13 sem registro do aviso do Zap para o telefone: fica para as 9h35 (como era)', M.S.zap.length === 0 && M.S.lidas.length === 0 && !M.res(1)); }
{ const M = mundo(); M.cliente(1, 'link', ONTEM(9, 20), { P: PL, zjFone: fone(1).slice(0, 4) + fone(1).slice(5) }); await W.fupmRoda(M.env);
  T('B14 registro do aviso com o telefone SEM o 9: mesmo cliente → entra cedo', M.S.zap.length === 1 && /^enviado \(link\)/.test(M.res(1).r), { z: M.S.zap, r: M.res(1) }); }
{ const M = mundo({ t: BR(8, 10) }); M.cliente(1, 'link', ONTEM(9, 20), { P: PL }); await W.fupmRoda(M.env);
  T('B15 antes das 8h15 a rotina não roda', M.S.zap.length === 0 && M.S.lidas.length === 0); }
{ const M = mundo(); M.cliente(1, 'link', ONTEM(9, 20), { P: PL, bm: 1 }); M.S.C[1].ms = []; await W.fupmRoda(M.env);
  T('B16 conversa do Botmaker continua entrando às 8h15 como antes (sem passar pela regra nova)', M.cnt('b899_cedo') === 0 && !/B899/.test(M.reg()), M.reg()); }

// ═════════ C. a ordem: a janela que fecha primeiro vai na frente ═════════
{ const M = mundo({ env: { FUP_MANHA_N: '1' } });
  M.cliente(1, 'sim', ONTEM(11, 0), { ordem: 1 }); M.cliente(2, 'sim', ONTEM(9, 0), { ordem: 2 }); M.cliente(3, 'sim', ONTEM(10, 0), { ordem: 3 }); M.cliente(4, 'sim', ONTEM(16, 0), { ordem: 0 });
  await W.fupmRoda(M.env);
  T('C01 com 1 conversa por volta, a primeira é a que fecha primeiro (falou ontem às 9h), não a primeira da lista', M.S.zap.length === 1 && M.S.zap[0].para === fone(2), M.S.zap.map(z => z.para.slice(-2)));
  await roda(M); await roda(M);
  T('C02 depois a das 10h e a das 11h; a da tarde espera as 9h35', M.S.zap.length === 3 && M.S.zap[1].para === fone(3) && M.S.zap[2].para === fone(1) && !M.res(4), M.S.zap.map(z => z.para.slice(-2)));
  await roda(M); await roda(M);
  T('C03 acabaram as da manhã: nada mais sai antes das 9h35', M.S.zap.length === 3 && !M.res(4));
  await roda(M, BR(9, 36));
  T('C04 às 9h36 a da tarde recebe', M.S.zap.length === 4 && M.S.zap[3].para === fone(4)); }

// ═════════ D. conversa sem link nem simulação (a que chama o agente) ═════════
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(9, 28)); await W.fupmRoda(M.env);
  T('D01 falou ontem às 9h28, sem link nem simulação, e o zelador NÃO acompanha → o agente é chamado às 8h20, com a janela aberta', M.S.ag.length === 1 && /FOLLOW-UP DA MANHÃ: cliente de ontem/.test(M.S.ag[0]) && M.res(1) && M.res(1).r === 'agente chamado' && M.S.zap.length === 0, { a: M.S.ag, r: M.res(1), reg: M.reg() }); }
{ const M = mundo({ env: { B899: '0' } }); M.cliente(1, 'outra', ONTEM(9, 28)); await W.fupmRoda(M.env); await roda(M, BR(9, 40));
  T('D02 como era (B899 = 0): às 9h40 a janela fechou → "janela fechada", ninguém fala com o cliente — o defeito', M.S.ag.length === 0 && M.S.zap.length === 0 && M.res(1) && M.res(1).r === 'janela fechada', M.res(1)); }
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(10, 30), { zel: 1 }); await W.fupmRoda(M.env);
  T('D03 o zelador acompanha a conversa e a janela só fecha às 10h: às 8h20 o agente ainda NÃO é chamado (a vez é do zelador)', M.S.ag.length === 0 && M.res(1) && /^tentar: o zelador acompanha esta conversa; sem nada até 09:30, o agente é chamado \(B899\)/.test(M.res(1).r) && M.res(1).d899 === ONTEM(10, 30) + 23 * H, M.res(1));
  const l0 = M.S.lidas.length; await roda(M); await roda(M); await roda(M);
  T('D04 enquanto espera o zelador, a conversa não é lida de novo a cada volta', M.S.lidas.length === l0 && M.S.ag.length === 0, { antes: l0, depois: M.S.lidas.length });
  await roda(M, BR(9, 31));
  T('D05 às 9h31 (30 min antes de a janela fechar) nada saiu → o agente é chamado', M.S.ag.length === 1 && M.res(1).r === 'agente chamado', { a: M.S.ag.length, r: M.res(1) });
  T('D05b a conversa conta uma vez só como "entrou cedo"', M.cnt('b899_cedo') === 1 && (M.reg().match(/B899\): a janela de 24 h fecha/g) || []).length === 1, M.reg()); }
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(10, 30), { zel: 1 }); await W.fupmRoda(M.env);
  M.S.C[1].ms = conversa('outra', ONTEM(10, 30)).concat([m('atendente', BR(8, 40), 'Bom dia! Conseguiu separar o seu CPF? 😊')]);
  await roda(M, BR(9, 31));
  T('D06 o zelador (ou alguém) falou nesse meio tempo → às 9h31 é "já falou hoje", sem agente', M.S.ag.length === 0 && M.res(1).r === 'já falou hoje', M.res(1)); }
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(9, 40), { zel: 1 }); await W.fupmRoda(M.env);
  T('D07 o zelador acompanha, mas a janela fecha em menos de 30 min (falou ontem às 9h40, agora 8h50): o agente é chamado já', (await (async () => { const M2 = mundo({ t: BR(8, 50) }); M2.cliente(1, 'outra', ONTEM(9, 40), { zel: 1 }); await W.fupmRoda(M2.env); return M2.S.ag.length === 1 && M2.res(1).r === 'agente chamado'; })()) && M.S.ag.length === 0, M.res(1)); }
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(10, 30), { zel: 1 }); await W.fupmRoda(M.env); await roda(M, BR(9, 36));
  T('D08 chegou 9h35 e a espera pelo zelador ainda não tinha vencido: a rotina normal segue (agente chamado)', M.S.ag.length === 1 && M.res(1).r === 'agente chamado', M.res(1)); }
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(15, 0), { zel: 1 }); await roda(M, BR(9, 40));
  T('D09 depois das 9h35 a regra de esperar o zelador não existe (como era): agente chamado', M.S.ag.length === 1 && M.res(1).r === 'agente chamado'); }
T('D10 pergunta "o zelador acompanha?": sim para o telefone nas duas formas, não para outro', await (async () => { const M = mundo(); db.prepare('INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, 0, 0, ?)').run(fone(1), 's', '{}'); db.prepare('INSERT INTO zel (fone, sid, t, chk, v) VALUES (?, ?, 0, 0, ?)').run(fone(2).slice(0, 4) + fone(2).slice(5), 's', '{}'); return (await W.zelTem899(M.env, fone(1))) && (await W.zelTem899(M.env, fone(2))) && (await W.zelTem899(M.env, fone(1).slice(0, 4) + fone(1).slice(5))) && !(await W.zelTem899(M.env, fone(3))) && !(await W.zelTem899({}, fone(1))); })());

// ═════════ E. o resto não muda ═════════
T('E01 a rotina continua começando às 8h15 e o Zap comum às 9h35', /if \(hm < 8 \* 60 \+ 15 \|\| hm > 12 \* 60 \+ 10\) return 0;/.test(SRC) && /const c899 = !bm && hm < 9 \* 60 \+ 35; if \(c899 && \(!cedo899\.has\(fone\.slice\(-8\)\) \|\| \(R0 && \+R0\.d899 > ag\)\)\) continue;/.test(SRC));
{ const M = mundo({ t: BR(9, 40) }); M.cliente(1, 'link', ONTEM(15, 0), { P: PL }); M.cliente(2, 'sim', ONTEM(16, 0)); M.cliente(3, 'outra', ONTEM(17, 0)); await W.fupmRoda(M.env);
  T('E02 às 9h40, três conversas comuns: link, simulação e agente, como sempre, sem nada da regra nova', M.S.zap.length === 2 && M.S.ag.length === 1 && M.cnt('b899_cedo') === 0 && !/B899/.test(M.reg()), { z: M.S.zap.length, a: M.S.ag.length, reg: M.reg() }); }

console.log(`B899: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
