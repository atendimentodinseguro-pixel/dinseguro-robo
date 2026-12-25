// Teste do B927 — follow-up da manhã: quem ficava sem nada depois de 5 tentativas mudas.
//  (1) conversa sem departamento → o do último contato do cliente (tabela zsid, gravada a cada mensagem dele no Zap);
//      sem departamento nenhum → agente chamado na 1ª volta, sem tentar o envio (dava 404, 5 vezes);
//  (2) pedido da época do Botmaker (conv bm:) → lê a conversa do Zap da lista;
//  (3) cliente que já escreveu hoje pelo registro da nuvem (zj) → "já falou hoje", sem ler conversa.
// uso: TZ=UTC node --no-warnings nuvem/teste_b927.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const MIN = 60000, H = 3600000;
const BR = (h, m = 0) => Date.UTC(2026, 11, 23, h + 3, m, 0);   // hora de Brasília de 23/12/2026
let AGORA = BR(9, 40);
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b927_teste.mjs', SRC.replace('export default {', 'const WORKER927 = {') + '\nexport { fupmRoda, trataMiolo, sidGrava927, sidLe927, hoje927, b927On, sidOk927, naoMexeLe };\n');
const W = await import('/tmp/worker_b927_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1400)); } };
const DIA = '2026-12-23', LINK = 'https://facta.ly/abc927teste';
const PAD = (SRC.match(/const BM_ZAP_PADRAO\s*=\s*'([^']+)'/) || [])[1] || '';   // departamento padrão do número que veio do Botmaker
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zsid (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER)");
const fone = i => '55119' + String(70009270 + i), sem9 = f => f.slice(0, 4) + f.slice(5), conv = i => 'bbbbbbbbbbbbbbbbbbbb' + String(9270 + i);
const SID = i => '0000' + String(1000 + i) + '-aaaa-4bbb-8ccc-' + String(100000000000 + i);   // departamento inventado, no formato do Zap
const SIMUL = 'Simulação pronta! Valor na conta: R$ 5.000,00 em 108x, parcela de R$ 120,00. Posso seguir?';
const S2 = 'Bom dia! 😊 Passando para saber se você ainda tem interesse na simulação que te mandei. Se quiser, já deixo tudo pronto pra você: é só responder *SIM* 🙏';
const m = (autor, t, tx) => ({ autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const conversa = (tipo, tCli) => tipo === 'sim' ? [m('usuario', tCli - 12 * MIN, 'quero simular'), m('atendente', tCli - 6 * MIN, SIMUL), m('usuario', tCli, 'vou ver')] : tipo === 'link' ? [m('usuario', tCli - 12 * MIN, 'sim'), m('atendente', tCli - 6 * MIN, 'Pronto! É só confirmar pelo celular 👇\n' + LINK), m('usuario', tCli, 'depois eu faço')] : [m('usuario', tCli - 6 * MIN, 'oi, quero saber de empréstimo'), m('atendente', tCli - 3 * MIN, 'Me manda o seu CPF, por favor?'), m('usuario', tCli, 'depois mando')];
const PROP = { id: 77, stage: 'awaiting_formalization', customer: { cpf: '12345678901', name: 'CLIENTE TESTE' }, proposal: { bank: { name: 'FACTA' } }, bank_reference: { proposal_number: '125000927', formalization_link: LINK, bank_status: 'PENDENTE FORMALIZACAO', bank_status_description: 'PENDENTE FORMALIZACAO' }, dates: { created_at: '2026-12-22 08:00:00' } };
let VOLTA = 0;
function mundo(o = {}) { AGORA = o.t || BR(9, 40) + (++VOLTA) * 20000;   /* cada mundo 20 s depois do outro (a lista do 'não mexer' fica 15 s na memória) */ globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste927/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { if (o.zsQuebra && /zsid/.test(sql)) throw new Error('no such table: zsid'); try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { if (o.zsQuebra && /zsid/.test(sql)) throw new Error('no such table: zsid'); try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { if (o.zjQuebra && /FROM zj/.test(sql)) throw new Error('no such table: zj'); try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} } }, o.env || {});
  const S = { zap: [], ag: [], C: {}, prop: o.prop === undefined ? PROP : o.prop, lidas: [], busca: [] };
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
    if (/newcorban/.test(u)) { if (/\/proposals\?search=/.test(u)) return R({ data: S.prop ? [S.prop] : [] }); if (/\/observations/.test(u)) return R({ data: [] }); return R({ data: [], meta: {} }); }
    return R({}); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 24 * H));
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  const lista = () => { try { return JSON.parse(kv('fupm:' + DIA) || '{}'); } catch (e) { return {}; } };
  const res = i => (lista().r || {})[fone(i).slice(-8)] || null;
  const reg = () => { let t = ''; for (const k of ['log:zel', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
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
  return { env, S, KVM, kv, poe, cnt, fila, lista, res, reg, zsid, cliente };
}
const roda = async (M, quando) => { AGORA = quando || AGORA + 2 * MIN; M.poe('batida_viva', String(AGORA)); return W.fupmRoda(M.env); };
const ONTEM = (h, mi = 0) => BR(h, mi) - 24 * H;   // hora de Brasília da véspera (22/12)
const limpo = t => String(t || '').replace(/[\s\u2063]+$/, '');
const naoMexer = async (M, i) => { M.poe('nao_mexer', i ? { [fone(i).slice(-8)]: AGORA } : {}); await W.naoMexeLe(M.env, true); };   // a entrada da mensagem para logo depois de guardar o departamento (cliente na lista do 'não mexer')
const evento = (i, sid, x = {}) => Object.assign({ type: 'message_received', author: { type: 'usuario' }, chatId: fone(i), sessionId: sid, conversationId: conv(i), message: { mensagem: 'oi' } }, x);

// ═════════ A. o departamento do último contato fica guardado ═════════
T('A00 as funções novas existem e a entrada da mensagem do cliente grava o departamento junto do zelador', typeof W.sidGrava927 === 'function' && typeof W.sidLe927 === 'function' && typeof W.hoje927 === 'function' && /try \{ await zelMarca\(env, fone, String\(ev\.sessionId \|\| ''\)\); \} catch \(e\) \{\} try \{ await sidGrava927\(env, fone, String\(ev\.sessionId \|\| ''\)\); \} catch \(e\) \{\}/.test(SRC) && (SRC.match(/await sidGrava927\(/g) || []).length === 1);
{ const M = mundo(); await naoMexer(M, 1); await W.trataMiolo(M.env, evento(1, SID(1)));
  T('A01 o cliente escreveu no Zap → o departamento da mensagem fica guardado para o telefone (13 dígitos)', M.zsid(fone(1)) && M.zsid(fone(1)).sid === SID(1) && M.zsid(fone(1)).t === AGORA, M.zsid(fone(1)));
  T('A02 a leitura acha pelo telefone nas duas formas (com e sem o 9); telefone sem registro → vazio', (await W.sidLe927(M.env, fone(1))) === SID(1) && (await W.sidLe927(M.env, sem9(fone(1)))) === SID(1) && (await W.sidLe927(M.env, fone(2))) === '');
  AGORA += 5 * MIN; await W.trataMiolo(M.env, evento(1, SID(7)));
  T('A03 escreveu de novo por OUTRO departamento → vale o mais novo (1 linha por telefone)', M.zsid(fone(1)).sid === SID(7) && db.prepare('SELECT count(*) n FROM zsid').get().n === 1 && (await W.sidLe927(M.env, fone(1))) === SID(7), M.zsid(fone(1)));
  AGORA += 5 * MIN; await W.trataMiolo(M.env, evento(1, '')); await W.trataMiolo(M.env, evento(1, 'bm:ABCDEF')); await W.trataMiolo(M.env, evento(1, 'departamento-qualquer'));
  T('A04 mensagem sem departamento, do Botmaker ou com formato estranho não apaga nem troca o guardado', M.zsid(fone(1)).sid === SID(7), M.zsid(fone(1)));
  await W.trataMiolo(M.env, evento(1, SID(8), { author: { type: 'atendente' } })); await W.trataMiolo(M.env, evento(1, SID(8), { type: 'message_sent' }));
  T('A05 só mensagem DO CLIENTE grava (mensagem nossa e outros avisos não)', M.zsid(fone(1)).sid === SID(7)); }
{ const M = mundo(); await naoMexer(M, 2); await W.trataMiolo(M.env, evento(2, SID(2), { chatId: sem9(fone(2)) }));
  T('A06 telefone que chega SEM o 9 é guardado com o 9 (uma forma só)', M.zsid(fone(2)) && M.zsid(fone(2)).sid === SID(2) && !M.zsid(sem9(fone(2))), db.prepare('SELECT fone FROM zsid').all()); }
{ const M = mundo({ env: { B927: '0' } }); await naoMexer(M, 3); await W.trataMiolo(M.env, evento(3, SID(3)));
  T('A07 B927 = 0: nada é guardado nem lido', !M.zsid(fone(3)) && (await W.sidLe927(M.env, fone(3))) === '');
  const M2 = mundo({ env: { B927_SID: '0' } }); await naoMexer(M2, 3); await W.trataMiolo(M2.env, evento(3, SID(3))); db.prepare('INSERT INTO zsid (fone, sid, t) VALUES (?, ?, 1)').run(fone(4), SID(4));
  T('A08 B927_SID = 0: nada é guardado nem lido (as outras partes continuam)', !M2.zsid(fone(3)) && (await W.sidLe927(M2.env, fone(4))) === '' && W.b927On(M2.env) === true && W.b927On(M2.env, 'B927_SID') === false && W.b927On(M2.env, 'B927_AG') === true); }
{ const M = mundo({ zsQuebra: 1 }); await naoMexer(M, 5); let quebrou = 0; try { await W.trataMiolo(M.env, evento(5, SID(5))); } catch (e) { quebrou = 1; }
  T('A09 banco fora do ar na hora de guardar: a entrada da mensagem não quebra; a leitura devolve vazio', !quebrou && (await W.sidLe927(M.env, fone(5))) === '' && (await W.sidGrava927({}, fone(5), SID(5))) === false && (await W.sidLe927({}, fone(5))) === '');
  T('A10 formato do departamento: só o do Zap', W.sidOk927(SID(1)) && W.sidOk927(PAD) && !W.sidOk927('') && !W.sidOk927('bm:XYZ') && !W.sidOk927('sid1') && !W.sidOk927(null));
  const M3 = mundo(); T('A11 telefone curto ou vazio não é guardado', (await W.sidGrava927(M3.env, '1199', SID(1))) === false && (await W.sidGrava927(M3.env, '', SID(1))) === false && (await W.sidGrava927(M3.env, fone(1), SID(1))) === true && db.prepare('SELECT count(*) n FROM zsid').get().n === 1);
  db.prepare('INSERT OR REPLACE INTO zsid (fone, sid, t) VALUES (?, ?, 5)').run(fone(6), 'bm:XYZ');
  T('A12 valor estranho que já esteja na tabela não é devolvido como departamento', (await W.sidLe927(M3.env, fone(6))) === '');
  T('A13 gravação direta com o telefone sem o 9: fica guardado com o 9', (await W.sidGrava927(M3.env, sem9(fone(7)), SID(7))) === true && !!M3.zsid(fone(7)) && M3.zsid(fone(7)).sid === SID(7) && !M3.zsid(sem9(fone(7))));
  await naoMexer(M3, 0); }   // daqui em diante a lista do 'não mexer' está vazia

// ═════════ B. o caso do 404: cliente SEM pedido, conversa já encerrada no Zap ═════════
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1, zsid: true }); await W.fupmRoda(M.env);
  T('B01 departamento guardado → o toque padrão sai pelo Zap, no departamento do último contato', M.S.zap.length === 1 && M.S.zap[0].sid === SID(1) && M.S.zap[0].para === fone(1) && limpo(M.S.zap[0].texto) === S2 && M.S.ag.length === 0 && M.fila().length === 0, { z: M.S.zap, a: M.S.ag, r: M.res(1), reg: M.reg() });
  T('B02 resultado, contador e registro', M.res(1) && /^enviado \(sim\)/.test(M.res(1).r) && M.cnt('b927_sid') === 1 && M.cnt('b927_semsid') === 0 && /FOLLOW-UP DA MANHÃ: conversa sem departamento → uso o do último contato do cliente \(B927\)/.test(M.reg()) && /FOLLOW-UP DA MANHÃ enviado \(sim, Zap\)/.test(M.reg()), { r: M.res(1), reg: M.reg() });
  await roda(M); await roda(M);
  T('B03 nas voltas seguintes não repete', M.S.zap.length === 1 && M.S.ag.length === 0); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1, zsid: true, zsidFone: sem9(fone(1)) }); await W.fupmRoda(M.env);
  T('B04 departamento guardado com o telefone na outra forma (sem o 9): vale igual', M.S.zap.length === 1 && M.S.zap[0].sid === SID(1) && /^enviado \(sim\)/.test(M.res(1).r), { z: M.S.zap, r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1 }); await W.fupmRoda(M.env);
  T('B05 SEM departamento nenhum: a nuvem NÃO tenta o envio e chama o agente na 1ª volta', M.S.zap.length === 0 && M.S.ag.length === 1 && /FOLLOW-UP DA MANHÃ \(simulação\) — a nuvem NÃO mandou o toque padrão: não tem o departamento desta conversa/.test(M.S.ag[0]) && /mande você 1 toque da manhã/.test(M.S.ag[0]) && M.fila().length === 0, { z: M.S.zap, a: M.S.ag, r: M.res(1) });
  T('B06 resultado, contador e registro', M.res(1) && M.res(1).r === 'agente chamado (sem departamento para o envio)' && !M.res(1).k && M.cnt('b927_semsid') === 1 && M.cnt('b927_sid') === 0 && /FOLLOW-UP DA MANHÃ: sem departamento guardado para mandar pelo Zap → agente chamado \(B927\)/.test(M.reg()), { r: M.res(1), reg: M.reg() });
  await roda(M); await roda(M); await roda(M); await roda(M); await roda(M);
  T('B07 é resultado final: 5 voltas depois, 1 chamada só e nenhum envio', M.S.ag.length === 1 && M.S.zap.length === 0 && M.cnt('b927_semsid') === 1 && M.res(1).r === 'agente chamado (sem departamento para o envio)', { a: M.S.ag.length, r: M.res(1) }); }
{ const M = mundo({ env: { B927_AG: '0' } }); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1 }); await W.fupmRoda(M.env);
  T('B08 como era (B927_AG = 0): tenta mandar sem departamento → 404 → "tentar: envio falhou 404"', M.S.zap.length === 0 && M.S.ag.length === 0 && M.res(1) && /^tentar: envio falhou 404/.test(M.res(1).r) && M.res(1).k === 1, M.res(1));
  await roda(M); await roda(M); await roda(M); await roda(M); await roda(M); await roda(M);
  T('B09 como era: 5 tentativas e desiste, sem avisar ninguém — o defeito', M.res(1).k === 5 && M.S.zap.length === 0 && M.S.ag.length === 0, M.res(1)); }
{ const M = mundo({ env: { B927: '0' } }); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1, zsid: true }); await W.fupmRoda(M.env);
  T('B10 B927 = 0: volta tudo ao de antes, mesmo com o departamento guardado', M.S.zap.length === 0 && M.S.ag.length === 0 && /^tentar: envio falhou 404/.test(M.res(1).r) && M.cnt('b927_sid') === 0 && !/B927/.test(M.reg()), { r: M.res(1), reg: M.reg() }); }
{ const M = mundo({ env: { B927_SID: '0' } }); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1, zsid: true }); await W.fupmRoda(M.env);
  T('B11 B927_SID = 0: não lê a tabela, mas o agente é chamado (não volta o 404)', M.S.zap.length === 0 && M.S.ag.length === 1 && M.res(1).r === 'agente chamado (sem departamento para o envio)', { r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { semDep: 1, zsid: true }); await W.fupmRoda(M.env);
  T('B12 conversa ABERTA mas sem departamento (e sem pedido nem zelador): também usa o do último contato', M.S.zap.length === 1 && M.S.zap[0].sid === SID(1) && /^enviado \(sim\)/.test(M.res(1).r), { z: M.S.zap, r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(8, 0), { fechada: 1 }); await W.fupmRoda(M.env);
  T('B13 janela de 24 h FECHADA e sem departamento: segue pelo WhatsApp Web como antes (não é caso de agente)', M.S.zap.length === 0 && M.S.ag.length === 0 && M.fila().length === 1 && /^enviado pelo WhatsApp Web/.test(M.res(1).r) && M.cnt('b927_semsid') === 0, { f: M.fila().length, r: M.res(1), a: M.S.ag }); }
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(15, 0), { fechada: 1 }); await W.fupmRoda(M.env);
  T('B14 conversa sem link nem simulação e sem departamento: o agente é chamado pela regra de sempre, 1 vez só', M.S.ag.length === 1 && /cliente de ontem, ninguém falou com ele hoje/.test(M.S.ag[0]) && M.res(1).r === 'agente chamado' && M.cnt('b927_semsid') === 0, { a: M.S.ag, r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1, zsid: SID(9), P: { st: 'sim', cpf: '12345678901', nm: 'Joana' } }); await W.fupmRoda(M.env);
  T('B15 cliente COM pedido e departamento no pedido: vale o do pedido (a tabela nem é usada)', M.S.zap.length === 1 && M.S.zap[0].sid === SID(1) && M.cnt('b927_sid') === 0 && !/B927/.test(M.reg()), { z: M.S.zap, reg: M.reg() }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1, zel: SID(5), zsid: SID(9) }); await W.fupmRoda(M.env);
  T('B16 o zelador acompanha e tem o departamento: vale o do zelador (regra B599), não o da tabela', M.S.zap.length === 1 && M.S.zap[0].sid === SID(5) && M.cnt('b927_sid') === 0, { z: M.S.zap }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { zsid: SID(9) }); await W.fupmRoda(M.env);
  T('B17 conversa aberta com departamento: vale o da conversa (busca pelo telefone), não o da tabela', M.S.zap.length === 1 && M.S.zap[0].sid === SID(1) && M.cnt('b927_sid') === 0, { z: M.S.zap }); }
{ const M = mundo({ prop: PROP }); M.cliente(1, 'link', ONTEM(15, 0), { fechada: 1, P: { st: 'link', cpf: '12345678901', nm: 'Joana', link: LINK, lib: '4.321,00', sid: '' } }); await W.fupmRoda(M.env);
  T('B18 pedido com LINK válido, mas sem departamento em lugar nenhum: agente chamado dizendo que é o toque do link', M.S.zap.length === 0 && M.S.ag.length === 1 && /FOLLOW-UP DA MANHÃ \(link\) — a nuvem NÃO mandou o toque padrão/.test(M.S.ag[0]) && M.res(1).r === 'agente chamado (sem departamento para o envio)', { a: M.S.ag, r: M.res(1) }); }
{ const M = mundo({ t: BR(8, 20) }); M.cliente(1, 'sim', ONTEM(10, 0), { fechada: 1, zsid: true }); M.cliente(2, 'sim', ONTEM(10, 30), { fechada: 1 }); await W.fupmRoda(M.env);
  T('B19 antes das 9h35 (B899): vale igual — um sai pelo departamento guardado, o outro vai ao agente', M.S.zap.length === 1 && M.S.zap[0].para === fone(1) && M.S.zap[0].sid === SID(1) && M.S.ag.length === 1 && M.res(2).r === 'agente chamado (sem departamento para o envio)' && M.cnt('b899_cedo') === 2, { z: M.S.zap, a: M.S.ag.length, r1: M.res(1), r2: M.res(2) }); }

// ═════════ C. o caso do "não li a conversa": pedido da época do Botmaker ═════════
const PBM = { st: 'zelok', cpf: '12345678901', nm: 'Joana', conv: 'bm:CHATANTIGO0000001', sid: 'bm:CHATANTIGO0000001' };
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1, P: PBM, zsid: true }); await W.fupmRoda(M.env);
  T('C01 pedido com conversa do Botmaker + conversa da lista do Zap → lê a do Zap e manda o toque pelo departamento do último contato', M.S.lidas.includes(1) && M.S.zap.length === 1 && M.S.zap[0].sid === SID(1) && limpo(M.S.zap[0].texto) === S2 && /^enviado \(sim\)/.test(M.res(1).r), { l: M.S.lidas, z: M.S.zap, r: M.res(1), reg: M.reg() });
  T('C02 contador e registro (1 vez)', M.cnt('b927_bm') === 1 && (M.reg().match(/o pedido guarda a conversa do Botmaker → leio a conversa do Zap da lista \(B927\)/g) || []).length === 1, M.reg()); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1, P: PBM }); await W.fupmRoda(M.env);
  T('C03 sem departamento guardado: o envio usa o departamento padrão do número que veio do Botmaker (regra B613 de sempre)', PAD.length > 20 && M.S.lidas.includes(1) && M.S.zap.length === 1 && M.S.zap[0].sid === PAD && /^enviado \(sim\)/.test(M.res(1).r) && M.S.ag.length === 0, { z: M.S.zap, r: M.res(1) }); }
{ const M = mundo({ env: { B927_BM: '0' } }); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1, P: PBM, zsid: true }); await W.fupmRoda(M.env);
  T('C04 como era (B927_BM = 0): tenta ler o Botmaker, não lê nada → "tentar: não li a conversa"', !M.S.lidas.includes(1) && M.S.zap.length === 0 && M.res(1) && M.res(1).r === 'tentar: não li a conversa' && M.res(1).k === 1, { l: M.S.lidas, r: M.res(1) });
  await roda(M); await roda(M); await roda(M); await roda(M); await roda(M);
  T('C05 como era: 5 tentativas e desiste — o defeito', M.res(1).k === 5 && M.S.zap.length === 0 && M.S.ag.length === 0, M.res(1)); }
{ const M = mundo(); M.cliente(1, 'outra', ONTEM(15, 0), { fechada: 1, P: PBM }); await W.fupmRoda(M.env);
  T('C06 a conversa do Zap não tem link nem simulação (a simulação antiga ficou no Botmaker) → agente pela regra de sempre', M.S.lidas.includes(1) && M.S.zap.length === 0 && M.S.ag.length === 1 && M.res(1).r === 'agente chamado', { a: M.S.ag, r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1, P: Object.assign({}, PBM, { st: 'pago' }) }); await W.fupmRoda(M.env);
  T('C07 pedido do Botmaker já assinado/pago: "já assinou", sem ler nada', M.res(1).r === 'já assinou' && M.S.lidas.length === 0 && M.cnt('b927_bm') === 0, M.res(1)); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { bm: 1, P: PBM }); M.S.C[1].ms = []; await W.fupmRoda(M.env);
  T('C08 conversa da LISTA do Botmaker: nada da regra nova (segue como era)', M.cnt('b927_bm') === 0 && !/B927/.test(M.reg()), M.reg()); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { P: { st: 'sim', cpf: '12345678901', nm: 'Joana' } }); await W.fupmRoda(M.env);
  T('C09 pedido com conversa do Zap: nada muda (lê a conversa do pedido, manda pelo departamento do pedido)', M.S.zap.length === 1 && M.S.zap[0].sid === SID(1) && M.cnt('b927_bm') === 0 && !/B927/.test(M.reg()), { z: M.S.zap, reg: M.reg() }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1, P: Object.assign({}, PBM, { sid: SID(6) }), zsid: SID(9) }); await W.fupmRoda(M.env);
  T('C10 pedido com conversa do Botmaker mas departamento do Zap já no pedido: vale o do pedido', M.S.zap.length === 1 && M.S.zap[0].sid === SID(6), M.S.zap); }

// ═════════ D. o cliente já escreveu hoje (registro da nuvem) ═════════
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(6, 30), { fechada: 1, zel: true, zjT: BR(7, 20) }); await W.fupmRoda(M.env);
  T('D01 o caso: conversa da lista com a janela fechada, mas o cliente escreveu HOJE às 7h20 → nada pelo WhatsApp Web, nada pelo Zap', M.fila().length === 0 && M.S.zap.length === 0 && M.S.ag.length === 0 && M.res(1) && M.res(1).r === 'já falou hoje (o cliente escreveu hoje)', { f: M.fila(), r: M.res(1) });
  T('D02 sem ler conversa nem procurar pelo telefone; contador', M.S.lidas.length === 0 && M.S.busca.length === 0 && M.cnt('b927_hoje') === 1 && M.cnt('b828_wa') === 0, { l: M.S.lidas, b: M.S.busca }); }
{ const M = mundo({ env: { B927_HOJE: '0' } }); M.cliente(1, 'sim', ONTEM(6, 30), { fechada: 1, zel: true, zjT: BR(7, 20) }); await W.fupmRoda(M.env);
  T('D03 como era (B927_HOJE = 0): lê a conversa de ontem, acha a janela fechada e manda pelo WhatsApp Web — o defeito', M.fila().length === 1 && /^enviado pelo WhatsApp Web/.test(M.res(1).r) && M.cnt('b927_hoje') === 0, { f: M.fila().length, r: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { zjFone: sem9(fone(1)), zjT: BR(0, 5) }); M.cliente(2, 'sim', ONTEM(15, 0), { zjT: BR(0, 0) - 1000 }); await W.fupmRoda(M.env);
  T('D04 registro com o telefone sem o 9 e mensagem logo depois da meia-noite: conta como hoje; 23h59 de ontem não conta', M.res(1).r === 'já falou hoje (o cliente escreveu hoje)' && /^enviado \(sim\)/.test(M.res(2).r) && M.S.zap.length === 1 && M.S.zap[0].para === fone(2), { r1: M.res(1), r2: M.res(2) }); }
{ const M = mundo({ env: { FUP_MANHA_N: '2' } }); for (let i = 1; i <= 6; i++) M.cliente(i, 'sim', ONTEM(15, 0), { ordem: i, zjT: BR(8, 0) }); M.cliente(7, 'sim', ONTEM(15, 0), { ordem: 7 }); M.cliente(8, 'sim', ONTEM(15, 30), { ordem: 8 }); M.cliente(9, 'sim', ONTEM(16, 0), { ordem: 9 }); await W.fupmRoda(M.env);
  T('D05 quem já escreveu hoje não gasta a vez da volta: com 2 por volta, os 6 saem da fila e os 2 seguintes são atendidos na MESMA volta', [1, 2, 3, 4, 5, 6].every(i => M.res(i) && M.res(i).r === 'já falou hoje (o cliente escreveu hoje)') && M.S.zap.length === 2 && M.S.zap[0].para === fone(7) && M.S.zap[1].para === fone(8) && !M.res(9) && M.cnt('b927_hoje') === 6, { z: M.S.zap.map(z => z.para.slice(-1)), r9: M.res(9), n: M.cnt('b927_hoje') }); }
{ const M = mundo({ zjQuebra: 1 }); M.cliente(1, 'sim', ONTEM(15, 0), { zjT: BR(7, 0) }); await W.fupmRoda(M.env);
  T('D06 registro da nuvem fora do ar: segue a rotina de sempre (lê a conversa), nada quebra', M.S.lidas.includes(1) && M.S.zap.length === 1 && /^enviado \(sim\)/.test(M.res(1).r) && (await W.hoje927({}, AGORA)).size === 0, M.res(1)); }
{ const M = mundo({ t: BR(8, 20) }); M.cliente(1, 'sim', ONTEM(15, 0), { zjT: BR(7, 50) }); M.cliente(2, 'sim', ONTEM(15, 0)); await W.fupmRoda(M.env);
  T('D07 antes das 9h35: quem escreveu hoje já sai da lista às 8h20; o da tarde de ontem continua esperando as 9h35', M.res(1) && M.res(1).r === 'já falou hoje (o cliente escreveu hoje)' && !M.res(2) && M.S.zap.length === 0 && M.S.lidas.length === 0, { r1: M.res(1), r2: M.res(2) }); }
{ const M = mundo({ t: BR(8, 20) }); M.cliente(1, 'outra', ONTEM(10, 0), { zel: true }); await W.fupmRoda(M.env);
  const antes = M.res(1); db.prepare('UPDATE zj SET tCli = ? WHERE fone = ?').run(BR(8, 21), fone(1)); await roda(M, BR(8, 22));
  T('D08 conversa que esperava o zelador (B899) e o cliente escreveu: na volta seguinte vira "já falou hoje", sem chamar o agente', antes && /^tentar: o zelador acompanha/.test(antes.r) && M.res(1).r === 'já falou hoje (o cliente escreveu hoje)' && M.S.ag.length === 0, { antes, depois: M.res(1) }); }
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { zjT: BR(9, 44) }); M.cliente(2, 'sim', ONTEM(15, 0), { zjT: BR(9, 40) + 6 * H }); await W.fupmRoda(M.env);
  T('D09 relógio: mensagem até 5 min "no futuro" conta como hoje; hora absurda no futuro é ignorada', M.res(1).r === 'já falou hoje (o cliente escreveu hoje)' && /^enviado \(sim\)/.test(M.res(2).r), { r1: M.res(1), r2: M.res(2) }); }
{ const M = mundo(); const S9 = await W.hoje927(M.env, BR(9, 40)); db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, 0, ?)').run(fone(1), fone(1), BR(1, 0), '', '{}'); db.prepare('INSERT INTO zj (fone, chat, tCli, st, t, v) VALUES (?, ?, ?, ?, 0, ?)').run(fone(2), fone(2), ONTEM(23, 0), '', '{}');
  const S1 = await W.hoje927(M.env, BR(9, 40));
  T('D10 a lista de quem escreveu hoje: pelos 8 últimos dígitos, só de hoje (hora de Brasília)', S9.size === 0 && S1.size === 1 && S1.has(fone(1).slice(-8)) && !S1.has(fone(2).slice(-8)) && (await W.hoje927(Object.assign({}, M.env, { B927: '0' }), BR(9, 40))).size === 0, [...S1]); }

// ═════════ E. o resto não muda ═════════
const cenario = async (envx) => { const M = mundo({ env: envx }); M.cliente(1, 'link', ONTEM(15, 0), { P: { st: 'link', cpf: '12345678901', nm: 'Joana', link: LINK, lib: '4.321,00' } }); M.cliente(2, 'sim', ONTEM(16, 0)); M.cliente(3, 'outra', ONTEM(17, 0)); M.cliente(4, 'sim', ONTEM(7, 0)); M.cliente(5, 'sim', ONTEM(18, 0), { zel: true }); M.cliente(6, 'sim', ONTEM(18, 0), { P: { st: 'pago', cpf: '12345678901' } }); M.cliente(7, 'sim', ONTEM(19, 0), { ms: conversa('sim', ONTEM(19, 0)).concat([m('atendente', BR(8, 5), 'Bom dia!')]) });
  await W.fupmRoda(M.env); return { zap: M.S.zap.map(z => [z.sid, z.para, limpo(z.texto)]), ag: M.S.ag.length, fila: M.fila().map(x => [x.fone, x.texto]), r: [1, 2, 3, 4, 5, 6, 7].map(i => (M.res(i) || {}).r), reg927: /B927/.test(M.reg()), cnt: ['b927_sid', 'b927_semsid', 'b927_bm', 'b927_hoje'].map(k => M.cnt(k)) }; };
{ const a = await cenario({}), b = await cenario({ B927: '0' });
  T('E01 sete conversas comuns (link, simulação, agente, janela fechada, zelador, pago, já falou hoje): ligado e desligado dão exatamente o mesmo', JSON.stringify([a.zap, a.ag, a.fila, a.r]) === JSON.stringify([b.zap, b.ag, b.fila, b.r]) && a.zap.length === 3 && a.ag === 1 && a.fila.length === 1, { a, b });
  T('E02 … e sem nenhuma marca da regra nova no registro nem nos contadores', !a.reg927 && a.cnt.every(n => n === 0), a); }
{ const M = mundo({ t: BR(10, 31) }); M.cliente(1, 'sim', ONTEM(15, 0), { fechada: 1 }); M.cliente(2, 'sim', ONTEM(15, 0), { zjT: BR(7, 0) }); M.cliente(3, 'sim', ONTEM(15, 0)); await W.fupmRoda(M.env);
  const L = M.lista(), resumo = (M.reg().match(/FOLLOW-UP DA MANHÃ resumo r1: .*/) || [''])[0];
  T('E03 no resumo das 10h30 os resultados novos caem nas colunas certas: 1 com o agente, 1 já falou hoje, 1 recebeu', !!(L.av && L.av.r1) && /3 conversas de ontem · 1 receberam o follow-up · 1 com o agente · 1 já falaram com a gente hoje · 0 janela de 24 h fechada/.test(resumo), resumo); }
T('E04 a rotina continua começando às 8h15, o Zap comum às 9h35, 5 tentativas no máximo', /if \(hm < 8 \* 60 \+ 15 \|\| hm > 12 \* 60 \+ 10\) return 0;/.test(SRC) && /const c899 = !bm && hm < 9 \* 60 \+ 35; if \(c899 && \(!cedo899\.has\(fone\.slice\(-8\)\) \|\| \(R0 && \+R0\.d899 > ag\)\)\) continue;/.test(SRC) && /if \(R0 && \(\+R0\.k \|\| 0\) >= 5\) continue;/.test(SRC));

console.log(`B927: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
