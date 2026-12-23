// Teste do B852 — funil da portabilidade, cliente SEM conversa aberta cuja conversa fechada já tem card: a nuvem move o
// card que a conversa já tinha em vez de criar outro só com o nome; sem achar, cria com o nome e o telefone.
// uso: TZ=UTC node --no-warnings nuvem/teste_b852.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const BR = (a, m, d, h, mi) => Date.UTC(a, m - 1, d, h + 3, mi || 0, 0);   // hora de Brasília → UTC
let AGORA = BR(2026, 12, 23, 15, 0); const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b852_teste.mjs', SRC.replace('export default {', 'const WORKER852 = {') + '\nexport { pfRoda, pfCardFechada852, pfTel852, PF_ST, PF_IDS, F2_ST_SIM, F2_ST_ASS };\n');
const W = await import('/tmp/worker_b852_teste.mjs');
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
      if ((mm = u.match(/\/conversations\/([0-9a-f]{24})$/)) && m === 'GET') { Z.leuConv = (Z.leuConv || 0) + 1; const cv = Z.convs.find(c => c._id === mm[1]); if (!cv || o.getNao) return R({ message: 'Cannot GET' }, 404); const k = cardDaConv(cv._id); const corpo = { _id: cv._id, isFechado: !cv.aberta, contato: cv.contato, cardId: o.getSemCard ? undefined : (k || undefined), stageId: k && !o.getSemCard ? Z.cards[k].st : undefined, protocolo: 'x' }; return R(o.getForma === 'solto' ? corpo : { conversation: corpo }); }
      if ((mm = u.match(/\/crm\/cards\/([0-9a-f]{24})\/move_stage/))) { if (o.falhaMove) return R({ error: 'x' }, 500); const k = Z.cards[mm[1]]; if (!k || k.arq) return R({ message: 'Card não encontrado' }, 404); Z.moves.push({ id: mm[1], para: b.targetStageId }); k.st = b.targetStageId; return R({ ok: true }); }
      if ((mm = u.match(/\/crm\/cards\/([0-9a-f]{24})$/)) && m === 'PUT') { Z.puts.push({ id: mm[1], b }); const k = Z.cards[mm[1]]; if (!k) return R({ message: 'x' }, 404); if (b.conversations) { if (o.putNao) return R({ message: 'campo não aceito' }, 400); for (const outro of Object.values(Z.cards)) outro.convs = outro.convs.filter(x => !b.conversations.includes(x)); k.convs = b.conversations.slice(); } if (b.contacts) k.contatos = b.contacts.slice(); return R({ ok: true }); }
      if (/\/crm\/cards$/.test(u) && m === 'POST') { const cid = (b.conversations || [])[0] || ''; const cv = Z.convs.find(c => c._id === cid); if (cid && cardDaConv(cid)) return R({ error: true, statusCode: 400, message: 'Uma ou mais conversas já possuem card vinculado' }, 400); if (cid && cv && !cv.aberta && o.fechadaNao) return R({ message: 'conversa fechada' }, 422); if (o.criaNao) return R({ message: 'erro' }, 500); const id = card(b.stageId, cid); Z.cria.push({ id, st: b.stageId, titulo: b.title, conv: cid }); return R(o.semId ? { ok: true, criado: 1 } : o.forma === 'card' ? { card: { _id: id } } : o.forma === 'data' ? { data: { id } } : { _id: id }); }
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

// ───────── A. o caso de 23/12 20:11: a conversa fechada do cliente já tem card (o da venda) ─────────
{ const M = mundo(); const c1 = M.conversa(1, 1, false); const kV = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  T('A01 move para o funil o card que a conversa fechada já tinha (não cria outro)', M.Z.cria.length === 0 && M.Z.cards[kV].st === D1 && Object.keys(M.Z.cards).length === 1, { cria: M.Z.cria, z: M.Z.cards });
  T('A02 guarda o id desse card e marca a fase', M.est(1).c === kV && M.est(1).s === 'd1' && M.cnt('b852_moveu') === 1, M.est(1));
  T('A03 fica no diário', /B852: cliente SEM conversa aberta → o card que a conversa fechada já tinha foi movido para o funil/.test(M.reg()), M.reg());
  emAnu(M, 1000); await volta(M);
  T('A04 na fase seguinte é o mesmo card que anda', M.Z.cards[kV].st === ANU && M.Z.cria.length === 0, M.Z.cards); }
{ const M = mundo({ getForma: 'solto' }); const c1 = M.conversa(1, 1, false); const kV = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  T('A05 a conversa vem em outro formato de resposta: acha o card do mesmo jeito', M.Z.cards[kV].st === D1 && M.est(1).c === kV, M.Z.cards); }
{ const M = mundo({ env: { B852: '0' } }); const c1 = M.conversa(1, 1, false); const kV = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  T('A06 B852 = 0 (como era às 20:11): cria um card solto só com o nome e o da venda fica onde estava', M.Z.cria.length === 1 && M.Z.cria[0].titulo === 'Cliente1' && !M.Z.cria[0].conv && M.Z.cards[kV].st === W.F2_ST_ASS && !M.Z.leuConv, { cria: M.Z.cria, z: M.Z.cards }); }

// ───────── B. quando não dá para achar o card da conversa fechada ─────────
{ const M = mundo({ getNao: 1 }); const c1 = M.conversa(1, 1, false); M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  T('B01 o Zap não deixa ler a conversa fechada: cria o card com o nome E o telefone no título', M.Z.cria.length === 1 && M.Z.cria[0].titulo === 'Cliente1 · (11) 97000-8501' && !M.Z.cria[0].conv && M.est(1).c === M.Z.cria[0].id, M.Z.cria);
  T('B02 e registra o que a leitura devolveu', /B852: a leitura da conversa fechada não trouxe o card \(HTTP 404/.test(M.reg()) && /só com o nome e o telefone \(com a conversa fechada o Zap respondeu 400/.test(M.reg()), M.reg()); }
{ const M = mundo({ getSemCard: 1 }); const c1 = M.conversa(1, 1, false); M.card(W.F2_ST_ASS, c1._id); const c2 = M.conversa(2, 1, false); M.card(W.F2_ST_ASS, c2._id); M.regua(1, 1000); M.regua(2, 2000); await W.pfRoda(M.env);
  T('B03 a leitura não traz o card: cria com nome e telefone, e a sonda fica no diário UMA vez por dia', M.Z.cria.length === 2 && (M.reg().match(/não trouxe o card \(HTTP 200, campos: _id,isFechado,contato/g) || []).length === 1, M.reg()); }
{ const M = mundo({ falhaMove: 1 }); const c1 = M.conversa(1, 1, false); const kV = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  T('B04 achou o card mas o Zap falhou ao mover: não guarda como feito; cai no card com nome e telefone', M.Z.cards[kV].st === W.F2_ST_ASS && M.Z.cria.length === 1 && /\(11\) 97000-8501/.test(M.Z.cria[0].titulo), { z: M.Z.cards, cria: M.Z.cria }); }
{ const M = mundo(); const c1 = M.conversa(1, 1, false); M.regua(1, 1000); await W.pfRoda(M.env);
  T('B05 conversa fechada SEM card: continua criando com a conversa (B850), sem ler nada a mais', M.Z.cria.length === 1 && M.Z.cria[0].conv === c1._id && M.Z.cria[0].titulo === 'Cliente1' && !M.Z.leuConv, { cria: M.Z.cria, l: M.Z.leuConv }); }
{ const M = mundo(); M.regua(1, 1000, { conv: '' }); await W.pfRoda(M.env);
  T('B06 troca sem conversa conhecida: card com nome e telefone', M.Z.cria.length === 1 && M.Z.cria[0].titulo === 'Cliente1 · (11) 97000-8501', M.Z.cria); }
{ const M = mundo(); const c1 = M.conversa(1, 1); const k1 = M.card(W.F2_ST_ASS, c1._id); M.regua(1, 1000); await W.pfRoda(M.env);
  T('B07 cliente COM conversa aberta: nada muda (move o card dela, sem ler conversa fechada)', M.Z.cards[k1].st === D1 && M.Z.cria.length === 0 && !M.Z.leuConv, M.Z.cards); }

// ───────── C. peças ─────────
T('C01 telefone no título', W.pfTel852('5511970008501') === '(11) 97000-8501' && W.pfTel852('551133334444') === '(11) 3333-4444' && W.pfTel852('') === '');
{ const M = mundo(); const c1 = M.conversa(1, 1, false); const kV = M.card(W.F2_ST_ASS, c1._id);
  T('C02 acha o card da conversa fechada; id inválido ou chave desligada → vazio', (await W.pfCardFechada852(M.env, c1._id, fone(1))) === kV && (await W.pfCardFechada852(M.env, 'xx', fone(1))) === '' && (await W.pfCardFechada852(Object.assign({}, M.env, { B852: '0' }), c1._id, fone(1))) === ''); }

console.log(`B852: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
