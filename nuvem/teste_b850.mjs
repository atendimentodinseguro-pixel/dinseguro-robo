// Teste do B850 — funil da portabilidade com UM card por cliente: a nuvem guarda o id do card e move sempre ele (com ou
// sem conversa aberta), cria o card de quem não tem conversa aberta e liga a conversa nova ao card que já existe.
// uso: TZ=UTC node --no-warnings nuvem/teste_b850.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, h + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 23, 15, 0); const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b850_teste.mjs', SRC.replace('export default {', 'const WORKER850 = {') + '\nexport { pfRoda, pfMove850, pfLiga850, pfLe850, cardIdDe850, nvCard, PF_ST, PF_IDS, F2_ST_SIM, F2_ST_ASS };\n');
const W = await import('/tmp/worker_b850_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const fone = i => '55119700085' + String(i).padStart(2, '0'); const CV = (i, n) => 'b'.repeat(18) + String(n || 1) + String(i).padStart(2, '0') + '0'.slice(0, 3 - String(i).padStart(2, '0').length - 1 + 1).slice(0, 0) + 'a'; const cvId = (i, n) => ('bbbbbbbbbbbbbbbbbbbb' + String(n || 1) + String(i).padStart(3, '0')).slice(0, 24);
const cipT = BR(2026, 12, 22, 12, 0);
const R0 = (o = {}) => Object.assign({ id: 100, refin: 101, fone: fone(1), nm: 'Fulano', c6: 1, num: '980000001', cria: BR(2026, 12, 21, 9, 0), ass: BR(2026, 12, 21, 9, 0), d0: BR(2026, 12, 21, 10, 0), st: { 100: 'AG SALDO', 101: 'AGUARDA SLDO PORT' }, cip: cipT, stT: AGORA - 10 * MIN }, o);
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
function mundo(o = {}) { AGORA = o.t || BR(2026, 12, 23, 15, 0); globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of ['kv', 'cnt', 'f2', 'lt']) db.exec('DELETE FROM ' + t);
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  // o Zap de mentira: conversas (abertas ou fechadas) por telefone e cards com id, fase e conversas ligadas
  const Z = { convs: [], cards: {}, seq: 0, moves: [], cria: [], puts: [], pedidos: [] };
  const novoId = () => ('cccccccccccccccccccc' + String(++Z.seq).padStart(4, '0'));
  const conversa = (i, n, aberta = true) => { const c = { _id: cvId(i, n), f: fone(i), aberta, contato: 'd'.repeat(21) + String(i).padStart(3, '0') }; Z.convs.push(c); return c; };
  const card = (st, convId) => { const id = novoId(); Z.cards[id] = { st, convs: convId ? [convId] : [] }; return id; };
  const cardDaConv = cid => Object.keys(Z.cards).find(k => Z.cards[k].convs.includes(cid) && !Z.cards[k].arq) || '';
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {} Z.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    if (/zapresponder/.test(u)) { let mm;
      if ((mm = u.match(/\/conversations\/chatId\/(\d+)/))) { const L = Z.convs.filter(c => c.aberta && c.f.slice(-8) === mm[1].slice(-8)); if (!L.length) return R({}, 404); return R({ conversations: L.map(c => { const k = cardDaConv(c._id); return { _id: c._id, isFechado: false, contato: c.contato, cardId: k || undefined, stageId: k ? Z.cards[k].st : undefined }; }) }); }
      if ((mm = u.match(/\/conversations\/([0-9a-f]{24})\/messages/))) return R({ messages: [] });
      if ((mm = u.match(/\/crm\/cards\/([0-9a-f]{24})\/move_stage/))) { if (o.falhaMove) return R({ error: 'x' }, 500); const k = Z.cards[mm[1]]; if (!k || k.arq) return R({ message: 'Card não encontrado' }, 404); Z.moves.push({ id: mm[1], para: b.targetStageId }); k.st = b.targetStageId; return R({ ok: true }); }
      if ((mm = u.match(/\/crm\/cards\/([0-9a-f]{24})$/)) && m === 'PUT') { Z.puts.push({ id: mm[1], b }); const k = Z.cards[mm[1]]; if (!k) return R({ message: 'x' }, 404); if (b.conversations) { if (o.putNao) return R({ message: 'campo não aceito' }, 400); for (const outro of Object.values(Z.cards)) outro.convs = outro.convs.filter(x => !b.conversations.includes(x)); k.convs = b.conversations.slice(); } if (b.contacts) k.contatos = b.contacts.slice(); return R({ ok: true }); }
      if (/\/crm\/cards$/.test(u) && m === 'POST') { const cid = (b.conversations || [])[0] || ''; const cv = Z.convs.find(c => c._id === cid); if (cid && cv && !cv.aberta && o.fechadaNao) return R({ message: 'conversa fechada' }, 422); if (o.criaNao) return R({ message: 'erro' }, 500); const id = card(b.stageId, cid); Z.cria.push({ id, st: b.stageId, titulo: b.title, conv: cid }); return R(o.semId ? { ok: true, criado: 1 } : o.forma === 'card' ? { card: { _id: id } } : o.forma === 'data' ? { data: { id } } : { _id: id }); }
      return R({ ok: true }); }
    return R({ data: [], meta: {} }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 30 * DIA));
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:pf', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const regua = (i, id, o2 = {}) => poe('rpt:' + id, R0(Object.assign({ id, refin: id + 1, fone: fone(i), nm: 'Cliente' + i, num: '98' + id, conv: cvId(i, 1), st: { [id]: 'AG SALDO', [id + 1]: 'AGUARDA SLDO PORT' }, cip: cipT, stT: AGORA - 10 * MIN }, o2)));
  const est = i => { try { return JSON.parse(kv('pf:' + fone(i)) || 'null'); } catch (e) { return null; } };
  poe('pf_modo', 'liga');
  return { env, Z, KVM, kv, poe, cnt, reg, regua, est, conversa, card, cardDaConv }; }
const volta = async (M, min) => { AGORA += (min || 11) * MIN; return W.pfRoda(M.env); };
const D1 = W.PF_ST.d1, ANU = W.PF_ST.anu, DBQ = W.PF_ST.dbq;
const emAnu = (M, id) => M.poe('rpt:' + id, Object.assign(JSON.parse(M.kv('rpt:' + id)), { st: { [id]: 'AG SALDO + ANUENCIA', [id + 1]: 'AGUARDA SLDO PORT' }, stT: AGORA }));

// ───────── A. o card do cliente é guardado e é sempre ele que anda ─────────
{ const M = mundo(); const c1 = M.conversa(1, 1); const k1 = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  T('A01 1ª vez: move o card da conversa aberta e GUARDA o id dele', M.Z.cards[k1].st === D1 && M.est(1).c === k1 && M.est(1).s === 'd1', { e: M.est(1), z: M.Z.cards });
  // a conversa é fechada e o cliente abre outra, sem card
  c1.aberta = false; const c2 = M.conversa(1, 2); emAnu(M, 1000); await volta(M);
  T('A02 conversa nova: é o MESMO card que anda (não nasce outro)', M.Z.cards[k1].st === ANU && Object.keys(M.Z.cards).length === 1 && M.Z.cria.length === 0, { z: M.Z.cards, cria: M.Z.cria });
  T('A03 e o card é ligado à conversa nova (a fase aparece no alto da conversa)', M.Z.cards[k1].convs.join() === c2._id && M.cnt('b850_ligou') === 1, M.Z.cards[k1]);
  T('A04 o contato da conversa nova fica no card', (M.Z.cards[k1].contatos || []).join() === c2.contato, M.Z.cards[k1]);
  T('A05 o id continua guardado depois de andar', M.est(1).c === k1 && M.est(1).s === 'anu', M.est(1)); }
{ const M = mundo(); const c1 = M.conversa(1, 1); const k1 = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  c1.aberta = false; emAnu(M, 1000); await volta(M);   // sem nenhuma conversa aberta
  T('A06 cliente SEM conversa aberta: o card guardado anda do mesmo jeito', M.Z.cards[k1].st === ANU && M.est(1).s === 'anu' && M.Z.cria.length === 0 && !/sem conversa/.test(M.reg()), { z: M.Z.cards, e: M.est(1), reg: M.reg() }); }
{ const M = mundo({ env: { B850: '0' } }); const c1 = M.conversa(1, 1); const k1 = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  c1.aberta = false; const c2 = M.conversa(1, 2); const k2 = M.card(W.F2_ST_SIM, c2._id); emAnu(M, 1000); await volta(M);
  T('A07 B850 = 0 (como era): a conversa nova leva OUTRO card para o funil e o antigo fica parado na fase velha', M.Z.cards[k1].st === D1 && M.Z.cards[k2].st === ANU && !M.est(1).c, M.Z.cards);
  c2.aberta = false; M.poe('rpt:1000', Object.assign(JSON.parse(M.kv('rpt:1000')), { st: { 1000: 'AGUARDA REFIN', 1001: 'AGUARDA DESBLOQ BNF' }, cip: 0, stT: AGORA })); await volta(M);
  T('A08 B850 = 0 (como era): sem conversa aberta o card não anda', M.Z.cards[k2].st === ANU && /sem conversa/.test(M.reg()), M.reg()); }

// ───────── B. cliente sem conversa aberta e sem card guardado (os 13 de 23/12) ─────────
{ const M = mundo(); const c1 = M.conversa(1, 1, false); M.regua(1, 1000); await W.pfRoda(M.env);
  T('B01 cria o card com a última conversa conhecida da troca', M.Z.cria.length === 1 && M.Z.cria[0].conv === c1._id && M.Z.cria[0].st === D1 && M.Z.cria[0].titulo === 'Cliente1', M.Z.cria);
  T('B02 guarda o id e marca a fase', M.est(1).c === M.Z.cria[0].id && M.est(1).s === 'd1' && M.cnt('b850_sem_conversa') === 1, M.est(1));
  T('B03 fica no diário', /B850: cliente SEM conversa aberta → card criado com a última conversa da troca/.test(M.reg()), M.reg());
  emAnu(M, 1000); await volta(M);
  T('B04 na fase seguinte é o mesmo card que anda (não cria outro)', M.Z.cria.length === 1 && M.Z.cards[M.Z.cria[0].id].st === ANU, { cria: M.Z.cria, z: M.Z.cards }); }
{ const M = mundo({ fechadaNao: 1, env: { B852: '0' } }); M.conversa(1, 1, false); M.regua(1, 1000); await W.pfRoda(M.env);   /* com a B852 ligada o título leva o telefone: coberto em teste_b852 */
  T('B05 o Zap não aceita conversa fechada: cria o card só com o nome (o cliente aparece no funil)', M.Z.cria.length === 1 && !M.Z.cria[0].conv && M.est(1).c === M.Z.cria[0].id && /só com o nome \(com a conversa fechada o Zap respondeu 422/.test(M.reg()), { cria: M.Z.cria, reg: M.reg() }); }
{ const M = mundo(); M.regua(1, 1000, { conv: '' }); await W.pfRoda(M.env);
  T('B06 troca sem conversa conhecida: card só com o nome', M.Z.cria.length === 1 && !M.Z.cria[0].conv && M.est(1).s === 'd1', M.Z.cria); }
{ const M = mundo({ semId: 1 }); M.conversa(1, 1, false); M.regua(1, 1000); await W.pfRoda(M.env);
  T('B07 resposta do Zap sem o id do card: registra e NÃO cria outro depois', M.Z.cria.length === 1 && !M.est(1).c && !!M.est(1).semId && /não trouxe o id \(campos: ok,criado\)/.test(M.reg()), { e: M.est(1), reg: M.reg() });
  emAnu(M, 1000); await volta(M); await volta(M);
  T('B08 fase muda e continua 1 card só (não duplica)', M.Z.cria.length === 1 && /não dupliquei/.test(M.reg()), { cria: M.Z.cria.length, reg: M.reg() }); }
for (const forma of ['card', 'data']) { const M = mundo({ forma }); M.conversa(1, 1, false); M.regua(1, 1000); await W.pfRoda(M.env);
  T('B09 id do card lido nos formatos de resposta conhecidos (' + forma + ')', M.est(1).c === M.Z.cria[0].id, M.est(1)); }
{ const M = mundo({ criaNao: 1 }); M.conversa(1, 1, false); M.regua(1, 1000); await W.pfRoda(M.env);
  T('B10 o Zap recusou criar: conta como erro e tenta de novo depois', !M.est(1).s && M.est(1).e === 1 && /não consegui mover o card/.test(M.reg()), { e: M.est(1), reg: M.reg() }); }

// ───────── C. card guardado que sumiu, e duplicado antigo ─────────
{ const M = mundo(); const c1 = M.conversa(1, 1); const k1 = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  M.Z.cards[k1].arq = 1; emAnu(M, 1000); await volta(M);   // alguém arquivou o card
  T('C01 card guardado não existe mais: cria outro na conversa aberta e guarda o novo', M.Z.cria.length === 1 && M.est(1).c === M.Z.cria[0].id && M.est(1).c !== k1 && M.Z.cards[M.est(1).c].st === ANU && /não existe mais no Zap/.test(M.reg()), { e: M.est(1), reg: M.reg() }); }
{ const M = mundo(); const c1 = M.conversa(1, 1); const k1 = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  c1.aberta = false; const c2 = M.conversa(1, 2); const k2 = M.card(DBQ, c2._id); emAnu(M, 1000); await volta(M);   // a conversa nova já tinha outro card DENTRO do funil (de antes)
  T('C02 dois cards do cliente no funil: fica com o da conversa aberta e pede para arquivar o outro', M.est(1).c === k2 && M.est(1).dup === k1 && M.Z.cards[k2].st === ANU && M.Z.cards[k1].st === D1 && M.cnt('b850_dup') === 1 && /2 cards no funil/.test(M.reg()) && /precisa ser ARQUIVADO/.test(M.reg()), { e: M.est(1), z: M.Z.cards, reg: M.reg() }); }
{ const M = mundo(); const c1 = M.conversa(1, 1); const k1 = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  c1.aberta = false; const c2 = M.conversa(1, 2); const k2 = M.card(W.F2_ST_SIM, c2._id); emAnu(M, 1000); await volta(M);   // a conversa nova tem card da VENDA (outro quadro)
  T('C03 conversa nova com card de OUTRO quadro: o card do funil anda; o da venda fica onde está', M.Z.cards[k1].st === ANU && M.Z.cards[k2].st === W.F2_ST_SIM && M.est(1).c === k1 && M.Z.puts.filter(p => p.b.conversations).length === 0, { z: M.Z.cards, puts: M.Z.puts }); }
{ const M = mundo({ falhaMove: 1 }); const c1 = M.conversa(1, 1); M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  T('C04 o Zap falhou ao mover: erro contado, nada guardado como feito', !M.est(1).s && M.est(1).e === 1, M.est(1)); }
{ const O = {}; const M = mundo(O); const c1 = M.conversa(1, 1); const k1 = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  O.falhaMove = 1; c1.aberta = false; emAnu(M, 1000); await volta(M);   // o Zap com erro 500 na hora de mover o card guardado
  T('C04b erro do Zap ao mover o card guardado NÃO é "card sumido": não cria outro, guarda o id e tenta depois', M.Z.cria.length === 0 && M.est(1).c === k1 && M.est(1).s === 'd1' && M.est(1).e === 1 && !/não existe mais/.test(M.reg()), { e: M.est(1), cria: M.Z.cria, reg: M.reg() });
  O.falhaMove = 0; await volta(M, 31); T('C04c o Zap voltou: o mesmo card anda', M.Z.cards[k1].st === ANU && M.est(1).s === 'anu' && M.Z.cria.length === 0, { z: M.Z.cards, e: M.est(1) }); }
{ const M = mundo({ putNao: 1 }); const c1 = M.conversa(1, 1); const k1 = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  c1.aberta = false; M.conversa(1, 2); emAnu(M, 1000); await volta(M);
  T('C05 o Zap não aceita ligar a conversa nova: o card anda assim mesmo e fica no diário', M.Z.cards[k1].st === ANU && M.est(1).s === 'anu' && /não aceitou ligar o card/.test(M.reg()) && M.cnt('b850_ligou') === 0, { z: M.Z.cards, reg: M.reg() });
  const n0 = M.Z.puts.length; M.poe('rpt:1000', Object.assign(JSON.parse(M.kv('rpt:1000')), { st: { 1000: 'AGUARDA REFIN', 1001: 'AGUARDA DESBLOQ BNF' }, cip: 0, stT: AGORA })); await volta(M);
  T('C06 e não fica tentando ligar a cada volta', M.Z.puts.length === n0 && M.Z.cards[k1].st === DBQ, { n0, n: M.Z.puts.length }); }

// ───────── D. quem já estava no funil antes da B850 (sem id guardado) ─────────
{ const M = mundo(); const c1 = M.conversa(1, 1); const k1 = M.card(D1, c1._id); M.regua(1, 1000); M.poe('pf:' + fone(1), { s: 'd1', t: AGORA - H, v: 'd1', tv: AGORA - H }); await W.pfRoda(M.env);
  T('D01 já na fase certa e sem id: aprende o id pela conversa aberta, sem mover nada', M.est(1).c === k1 && M.Z.moves.length === 0 && M.cnt('b850_guardou') === 1, { e: M.est(1), m: M.Z.moves }); }
{ const M = mundo(); const c1 = M.conversa(1, 1); M.card(W.F2_ST_SIM, c1._id); M.regua(1, 1000); M.poe('pf:' + fone(1), { s: 'd1', t: AGORA - H, v: 'd1', tv: AGORA - H }); await W.pfRoda(M.env);
  T('D02 a conversa aberta tem card de OUTRO quadro: não guarda esse id como o do funil', !M.est(1).c && !!M.est(1).bf, M.est(1)); const n0 = M.Z.pedidos.length; await volta(M);
  T('D03 e só olha de novo depois de 6 h', M.Z.pedidos.length === n0, { n0, n: M.Z.pedidos.length }); }
{ const M = mundo(); for (let i = 1; i <= 20; i++) { const c = M.conversa(i, 1); M.card(D1, c._id); M.regua(i, 1000 * i); M.poe('pf:' + fone(i), { s: 'd1', t: AGORA - H, v: 'd1', tv: AGORA - H }); } await W.pfRoda(M.env);
  T('D04 aprende no máximo 15 por volta', M.cnt('b850_guardou') === 15, M.cnt('b850_guardou')); await volta(M); T('D05 e o resto na volta seguinte', M.cnt('b850_guardou') === 20, M.cnt('b850_guardou')); }

// ───────── E. a venda não cria outro card para quem já tem card no funil ─────────
{ const M = mundo(); const c1 = M.conversa(1, 1); const k1 = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  c1.aberta = false; const c2 = M.conversa(1, 2);   // conversa nova, ainda sem card; a venda manda uma simulação
  const r = await W.nvCard(M.env, { fone: fone(1), fEnvio: fone(1), conv: c2._id, sid: 's' }, W.F2_ST_SIM, 'Cliente1');
  T('E01 a venda liga a conversa nova ao card do funil em vez de criar outro', /card do funil da portabilidade ligado a esta conversa/.test(String(r)) && M.Z.cria.length === 0 && M.Z.cards[k1].convs.join() === c2._id && M.Z.cards[k1].st === D1, { r, z: M.Z.cards, cria: M.Z.cria });
  const r2 = await W.nvCard(M.env, { fone: fone(1), fEnvio: fone(1), conv: c2._id, sid: 's' }, W.F2_ST_SIM, 'Cliente1');
  T('E02 e daí em diante a proteção de sempre segura o card no funil', /card no funil da portabilidade: não mexi/.test(String(r2)) && M.Z.cards[k1].st === D1, r2); }
{ const M = mundo({ env: { B850: '0' } }); const c1 = M.conversa(1, 1); M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  c1.aberta = false; const c2 = M.conversa(1, 2); const r = await W.nvCard(M.env, { fone: fone(1), fEnvio: fone(1), conv: c2._id, sid: 's' }, W.F2_ST_SIM, 'Cliente1');
  T('E03 B850 = 0 (como era): a venda cria outro card', /^criado/.test(String(r)) && M.Z.cria.length === 1, { r, cria: M.Z.cria }); }
{ const M = mundo(); const c1 = M.conversa(1, 1); M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000, { pago: AGORA, fim: 'portabilidade paga' }); await W.pfRoda(M.env);
  c1.aberta = false; const c2 = M.conversa(1, 2); const r = await W.nvCard(M.env, { fone: fone(1), fEnvio: fone(1), conv: c2._id, sid: 's' }, W.F2_ST_SIM, 'Cliente1');
  T('E04 troca já encerrada (troco pago): a venda nova ganha o card dela normalmente', /^criado/.test(String(r)) && M.Z.cria.length === 1, { r, e: M.est(1) }); }
{ const M = mundo(); const c2 = M.conversa(2, 1); const r = await W.nvCard(M.env, { fone: fone(2), fEnvio: fone(2), conv: c2._id, sid: 's' }, W.F2_ST_SIM, 'Cliente2');
  T('E05 cliente que não está no funil da portabilidade: nada muda na venda', /^criado/.test(String(r)) && M.Z.cria.length === 1 && M.Z.puts.filter(p => p.b.conversations).length === 0, { r }); }
{ const M = mundo({ putNao: 1 }); const c1 = M.conversa(1, 1); M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  c1.aberta = false; const c2 = M.conversa(1, 2); const r = await W.nvCard(M.env, { fone: fone(1), fEnvio: fone(1), conv: c2._id, sid: 's' }, W.F2_ST_SIM, 'Cliente1');
  T('E06 o Zap não aceita a ligação: a venda cria o card dela como antes (não fica sem card)', /^criado/.test(String(r)) && M.Z.cria.length === 1, { r }); }

// ───────── F. peças ─────────
T('F01 id do card nos formatos de resposta', W.cardIdDe850({ _id: 'a'.repeat(24) }) === 'a'.repeat(24) && W.cardIdDe850({ id: 'b'.repeat(24) }) === 'b'.repeat(24) && W.cardIdDe850({ card: { _id: 'c'.repeat(24) } }) === 'c'.repeat(24) && W.cardIdDe850({ data: { id: 'd'.repeat(24) } }) === 'd'.repeat(24) && W.cardIdDe850({ ok: true }) === '' && W.cardIdDe850(null) === '' && W.cardIdDe850({ _id: 'curto' }) === '');
{ const M = mundo(); const c1 = M.conversa(1, 1); const k = M.card(D1, ''); let r = await W.pfLiga850(M.env, k, c1); const n = M.Z.puts.length; const r2 = await W.pfLiga850(M.env, k, c1);
  T('F02 ligar o card à conversa: faz uma vez e não repete', r === 'ok' && r2 === 'já estava' && M.Z.puts.length === n && M.Z.cards[k].convs.join() === c1._id, { r, r2 }); T('F03 sem card ou sem conversa: nada', (await W.pfLiga850(M.env, '', c1)) === 'sem dados' && (await W.pfLiga850(M.env, k, null)) === 'sem dados'); }

console.log(`B850: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
