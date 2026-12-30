// Teste da B971 (engenheiro 26/12, falhas 4290, 4291, 4294, 4309, 4314, 4315 e 4323): follow-up da manhã de quem pediu cancelamento, tem pendência nossa da véspera ou já teve o desfecho; troca do C6 sem o link não é troca assinada.
// uso: TZ=UTC node --no-warnings nuvem/teste_b971.mjs (W8SRC=outra cópia). Código REAL da nuvem (o mundo de mentira é o da B928). Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const MIN = 60000, H = 3600000;
const BR = (h, m = 0) => Date.UTC(2026, 11, 23, h + 3, m, 0);   // hora de Brasília de 23/12/2026
let AGORA = BR(9, 40);
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b971_teste.mjs', SRC.replace('export default {', 'const WORKER971 = {') + '\nexport { pend967, desf971, semLink971, rptAcha, fupmRoda, fechou928, trava928, c6Fechou928, b928On, oferta928, tipo928 };\n');
const W = await import('/tmp/worker_b971_teste.mjs');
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
      if ((mm = u.match(/\/api\/v2\/conversations\/chatId\/(\d+)/))) { const i = Object.keys(S.C).find(k => S.C[k].fone.slice(-8) === mm[1].slice(-8)); S.busca.push(mm[1]); if (i === undefined || S.C[i].fechada) return R({}, 404); const c = { _id: S.C[i].convAberta || conv(+i), isFechado: false, pushName: 'Cliente ' + i }; if (S.C[i].et) c.etiquetas = S.C[i].et; if (!S.C[i].semDep) c.sessionId = S.C[i].sidConv || SID(+i); return R({ conversations: [c] }); }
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
  const cliente = (i, tipo, tCli, x = {}) => { S.C[i] = { fone: fone(i), ms: x.ms || conversa(tipo, tCli), fechada: !!x.fechada, semDep: !!x.semDep, sidConv: x.sidConv, et: x.et };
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


const K = '6b2abb8192d0e3594e56d506', nada = M => M.S.zap.length === 0 && M.S.ag.length === 0 && M.fila().length === 0;
const SEQ = extra => [...conversa('sim', ONTEM(15, 0)), ...extra];
// 1. etiqueta 00 K
{ const M = mundo(); M.cliente(1, 'sim', ONTEM(15, 0), { et: [K] }); await W.fupmRoda(M.env); T('00 K com simulação: nem toque nem agente', nada(M) && /00 K/.test((M.res(1) || {}).r) && M.cnt('b971_00k') === 1, { r: M.res(1), z: M.S.zap, a: M.S.ag }); }
{ const M = mundo(); M.cliente(2, 'link', ONTEM(15, 0), { et: [K] }); await W.fupmRoda(M.env); T('00 K com link: agente NÃO é chamado', nada(M), { r: M.res(2), a: M.S.ag }); }
{ const M = mundo(); M.cliente(3, 'sim', ONTEM(15, 0)); await W.fupmRoda(M.env); T('sem a 00 K: toque como sempre', M.S.zap.length === 1 && limpo(M.S.zap[0].texto) === S2, { r: M.res(3), z: M.S.zap }); }
{ const M = mundo({ env: { B971: '0' } }); M.cliente(4, 'link', ONTEM(15, 0), { et: [K] }); await W.fupmRoda(M.env); T('B971 = 0: não pula pela 00 K', !/00 K/.test((M.res(4) || {}).r || ''), M.res(4)); }
{ const K1 = '6b08ec6b4e1fb1a52dfa6957', M = mundo(); M.cliente(8, 'sim', ONTEM(15, 0), { et: [K1] }); await W.fupmRoda(M.env); T('01 K com simulação: o toque não sai (B1338)', nada(M) && M.cnt('b1338_01k') === 1, { r: M.res(8), z: M.S.zap, a: M.S.ag }); const N = mundo({ env: { B1338: '0' } }); N.cliente(8, 'sim', ONTEM(15, 0), { et: [K1] }); await W.fupmRoda(N.env); T('B1338 = 0: o toque saía', N.S.zap.length === 1, { r: N.res(8), z: N.S.zap }); }
// 2. pendência nossa da manhã da véspera
const PN = m('comentario', ONTEM(15, 30), 'AGENTE NUVEM 15:30 — SEM ENVIO.\nSTEFANY: PENDENTE (continua) — digitar no portal.');
{ const M = mundo(); M.cliente(5, 'sim', ONTEM(15, 0), { ms: SEQ([PN]) }); await W.fupmRoda(M.env); T('pendência nossa de 18 h: o toque NÃO sai, quem fala é o agente', M.S.zap.length === 0 && M.S.ag.length === 1, { r: M.res(5), z: M.S.zap }); }
{ const M = mundo({ env: { B971: '0' } }); M.cliente(6, 'sim', ONTEM(15, 0), { ms: SEQ([PN]) }); await W.fupmRoda(M.env); T('B971 = 0: como era (12 h)', M.S.zap.length === 1, M.res(6)); }
{ const n = h => [m('comentario', AGORA - h * H, 'STEFANY: PENDENTE — x')]; T('vale 36 h', W.pend967({}, n(35), AGORA) > 0 && W.pend967({}, n(37), AGORA) === 0); }
// 3. desfecho dado pelo agente
const DF = (h, t) => m('comentario', ONTEM(h), 'AGENTE NUVEM 12:56 — ' + t);
const FIM = 'DESFECHO: troca sem oferta em nenhum banco, sem margem para empréstimo novo → conversa fechada.\nDetalhes.';
{ const M = mundo(); M.cliente(7, 'sim', ONTEM(15, 0), { ms: SEQ([DF(16, FIM)]) }); await W.fupmRoda(M.env); T('desfecho depois da última fala: não sai nada', nada(M) && M.cnt('b971_desfecho') === 1, { r: M.res(7), z: M.S.zap }); }
{ const M = mundo(); M.cliente(8, 'sim', ONTEM(15, 0), { ms: [DF(13, FIM), ...SEQ([])] }); await W.fupmRoda(M.env); T('cliente escreveu DEPOIS do desfecho: segue como sempre', M.S.zap.length === 1, M.res(8)); }
{ const M = mundo(); M.cliente(9, 'sim', ONTEM(15, 0), { ms: SEQ([DF(16, 'mandei a simulação, sem margem no Quali. NÃO fechar.')]) }); await W.fupmRoda(M.env); T('nota comum não conta como desfecho', M.S.zap.length === 1, M.res(9)); }
// 4. troca do C6 sem o link
const PORT = (st, lk, cria) => { const x = prop('00055555555', cria, { stage: 'awaiting_formalization', banco: 'Banco C6', bs: 'ANDAMENTO' }), y = prop('00055555555', cria, { stage: 'awaiting_formalization', banco: 'Banco C6', bs: st, link: lk }); x.proposal.product = { id: 10, name: 'Port com Refin' }; x.proposal.bank.id = y.proposal.bank.id = 626; y.proposal.product = { id: 9, name: 'Refin da Port' }; x.customer.phones = [{ area_code: '11', number: '970009299' }]; return [x, y]; };
const acha = async (L, envX) => { const M = mundo({ env: envX }); M.S.C[19] = { fone: fone(19), ms: [] }; const f0 = globalThis.fetch; globalThis.fetch = async (u, o) => { const s = String(u); if (/newcorban/.test(s)) { const d = s.match(/\/proposals\/(\d+)$/); return new Response(JSON.stringify({ data: d ? L.find(z => +z.id === +d[1]) : L, meta: {} }), { status: 200, headers: { 'content-type': 'application/json' } }); } return f0(u, o); }; await W.rptAcha(M.env); return { comecou: !!M.kv('rpt:' + L[0].id), n: M.cnt('b971_semlink') }; };
let r = await acha(PORT('ANDAMENTO', '', BR(9, 30))); T('recém-digitada, sem link: a régua NÃO começa', !r.comecou && r.n === 1, r);
r = await acha(PORT('ANDAMENTO', 'https://web.c6consig.com.br/x', BR(9, 30))); T('com link e fora de PENDENTE (assinou): começa', r.comecou, r);
r = await acha(PORT('PENDENTE FORMALIZACAO', 'https://web.c6consig.com.br/x', BR(9, 30))); T('com link e esperando assinatura: não começa', !r.comecou, r);
r = await acha(PORT('ANDAMENTO', '', BR(9, 30) - 30 * H)); T('sem link há mais de 24 h: como era', r.comecou, r);
r = await acha(PORT('ANDAMENTO', '', BR(9, 30)), { B971: '0' }); T('B971 = 0: como era', r.comecou, r);
console.log('teste_b971: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
