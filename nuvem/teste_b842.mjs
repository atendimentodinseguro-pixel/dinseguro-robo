// Teste do B842 — vídeo do Quali sem esperar a vez: lista com as mais novas primeiro, quentes e mais novas na frente do
// rodízio, link do robô libera a próxima volta, "já pedi ao robô" com prazo de verdade (10, 20, 40… min), ordem do vídeo
// na frente das de documento e o pedido do agente VIDEO.
// uso: TZ=UTC node --no-warnings nuvem/teste_b842.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPFs e números de proposta inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
let AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília (dentro do horário do vídeo)
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b842_teste.mjs', SRC.replace('export default {', 'const WORKER842 = {') + '\nconst nuvemPadrao842 = { fetch: (...a) => WORKER842.fetch(...a) };\nexport { nuvemPadrao842, f2VideoVigia, vidRes719, agFaz, vidT842, vidNovos842, vidEspera842, vidMarca842, vidQuente842, vidQuentePoe842, b842On };\n');
const W = await import('/tmp/worker_b842_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const S1 = 1000, MIN = 60000, H = 3600000;
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
const brt = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
const numQ = id => 'QUA' + String(9000000 + id).padStart(10, '0');
// proposta de mentira do Quali em andamento; a de id maior é a mais nova (assinada por último)
const prop = (id, o = {}) => ({ id, stage: o.stage || 'in_progress', dates: { updated_at: brt(AGORA - (200 - id) * MIN), formalization_date: brt(AGORA - (200 - id) * MIN) }, bank_reference: { bank_status: o.bs || 'ANDAMENTO', proposal_number: numQ(id) }, proposal: { bank: { name: o.banco || 'Quali Banking' } }, customer: { name: 'FULANO DO TESTE', phones: [{ area_code: '11', number: String(900000000 + id) }] } });
function mundo(o = {}) {
  AGORA = Date.UTC(2026, 11, 23, 14, 0, 0); globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map(); const mk = sql => { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', SEGREDO_URL: 'seg', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { pedidos: [], P: o.props || [], obs: o.obs || {}, resp: o.resp || (() => null) };
  globalThis.fetch = async (url, op) => { const u = String(url).replace(/^https:\/\/[^/]+/, '').replace(/^\/(?:api\/)?v\d+/, ''); const m = String((op && op.method) || 'GET');
    const R = (j, s = 200, h = {}) => new Response(JSON.stringify(j), { status: s, headers: Object.assign({ 'content-type': 'application/json' }, h) });
    if (/zapresponder/.test(String(url))) return R({});   // sem conversa no Zap → o link vai para a fila do WhatsApp Web (caminho B720)
    S.pedidos.push(m + ' ' + u); const x = S.resp(m, u, S.pedidos.length); if (x) return R(x.j || {}, x.s || 200, x.h || {});
    let mm; if ((mm = u.match(/^\/proposals\/(\d+)\/observations/))) return R({ data: (S.obs[mm[1]] || []).map((t, i) => ({ id: i + 1, text: t, source: 'API', created_at: new DataReal(AGORA - 5 * MIN).toISOString() })) });
    if ((mm = u.match(/^\/proposals\/(\d+)$/))) { const p = S.P.find(z => String(z.id) === mm[1]); return R({ data: p || {} }); }
    if (/^\/proposals\?.*search_type=cpf/.test(u)) return R({ data: S.P.filter(z => z.cpfBusca === (u.match(/search=(\d+)/) || [])[1]) });
    if (/^\/proposals\?.*search_type=bank_proposal_id/.test(u)) return R({ data: S.P.filter(z => z.bank_reference.proposal_number === (u.match(/search=([A-Z0-9]+)/) || [])[1]) });
    if (/^\/proposals\?/.test(u)) return R({ data: S.P, meta: {} });
    return R({ data: [] }); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 86400000);
  const reg = k => { let L = []; try { L = JSON.parse(KVM.get('log:' + k) || kv('log:' + k) || '[]'); } catch (e) {} return (Array.isArray(L) ? L : []).map(x => typeof x === 'string' ? x : JSON.stringify(x)); };
  const J = k => { try { return JSON.parse(kv(k) || 'null'); } catch (e) { return null; } };
  return { env, S, kv, poe, reg, J, lidas: () => S.pedidos.filter(p => /\/observations/.test(p)).map(p => +(p.match(/proposals\/(\d+)/) || [])[1]) };
}
const TRINTA = () => Array.from({ length: 30 }, (_, i) => prop(101 + i));   // 101 (mais velha) … 130 (mais nova)
const POS = ['Aguardando Aprovação - Pós-venda', 'Proposta enviada para auditoria NuVidio - Aguardando Aprovação'];

// ───────── A. ajudantes ─────────
T('data da proposta: vale a maior entre assinatura e atualização', W.vidT842({ dates: { updated_at: '2026-12-23 10:00:00', formalization_date: '2026-12-23 10:30:00' } }) === Date.UTC(2026, 11, 23, 13, 30, 0));
T('proposta sem data → 0 (vai para o fim)', W.vidT842({}) === 0 && W.vidT842(null) === 0);
T('VID_NOVOS: padrão 5', W.vidNovos842({}) === 5); T('VID_NOVOS = 0 desliga só as mais novas', W.vidNovos842({ VID_NOVOS: '0' }) === 0); T('VID_NOVOS exagerado → 15', W.vidNovos842({ VID_NOVOS: '99' }) === 15); T('VID_NOVOS inválido → 5', W.vidNovos842({ VID_NOVOS: 'abc' }) === 5);
const A0 = AGORA;
T('sem marca → pode pedir ao robô', W.vidEspera842({}, '', A0) === false);
T('1º pedido há 5 min → espera', W.vidEspera842({}, JSON.stringify({ t: A0 - 5 * MIN, n: 1 }), A0) === true);
T('1º pedido há 11 min → pede de novo', W.vidEspera842({}, JSON.stringify({ t: A0 - 11 * MIN, n: 1 }), A0) === false);
T('2º pedido: espera 20 min', W.vidEspera842({}, JSON.stringify({ t: A0 - 19 * MIN, n: 2 }), A0) === true && W.vidEspera842({}, JSON.stringify({ t: A0 - 21 * MIN, n: 2 }), A0) === false);
T('do 5º pedido em diante: no máximo 2 h', W.vidEspera842({}, JSON.stringify({ t: A0 - 119 * MIN, n: 7 }), A0) === true && W.vidEspera842({}, JSON.stringify({ t: A0 - 121 * MIN, n: 7 }), A0) === false);
T('marca antiga (só a hora) de 3 dias atrás → NÃO trava mais', W.vidEspera842({}, String(A0 - 3 * 24 * H), A0) === false);
T('marca antiga (só a hora) de 5 min atrás → espera', W.vidEspera842({}, String(A0 - 5 * MIN), A0) === true);
T('B842 = 0: vale a regra de antes (B721): espera 2 h', W.vidEspera842({ B842: '0' }, String(A0 - 30 * MIN), A0) === true && W.vidEspera842({ B842: '0' }, String(A0 - 121 * MIN), A0) === false && W.vidEspera842({ B842: '0' }, '', A0) === false);
T('marca nova começa na 1ª tentativa', W.vidMarca842({}, '', A0) === JSON.stringify({ t: A0, n: 1 }));
T('marca seguinte conta a tentativa', W.vidMarca842({}, JSON.stringify({ t: A0 - 10 * MIN, n: 1 }), A0) === JSON.stringify({ t: A0, n: 2 }));
T('marca de mais de 6 h atrás recomeça a contagem', W.vidMarca842({}, JSON.stringify({ t: A0 - 7 * H, n: 4 }), A0) === JSON.stringify({ t: A0, n: 1 }));
T('B842 = 0: a marca é só a hora, como antes', W.vidMarca842({ B842: '0' }, '', A0) === String(A0));

// ───────── B. a lista: as mais novas primeiro ─────────
let M = mundo({ props: TRINTA() }); await W.f2VideoVigia(M.env);
let C = M.J('vid_cand') || [];
T('lista com as 30, a mais nova (130) em 1º e a mais velha (101) por último', C.length === 30 && C[0] === 130 && C[1] === 129 && C[29] === 101, C.slice(0, 5));
M = mundo({ props: TRINTA(), env: { B842: '0' } }); await W.f2VideoVigia(M.env); C = M.J('vid_cand') || [];
T('B842 = 0: lista na ordem do New Corban, como antes', C[0] === 101 && C[29] === 130, C.slice(0, 5));
M = mundo({ props: [prop(101, { banco: 'Banco C6', bs: 'PENDENTE' }), prop(102), prop(103, { banco: 'Banco C6', bs: 'PENDENTE' }), prop(104)] }); await W.f2VideoVigia(M.env); C = M.J('vid_cand') || [];
T('o Quali continua na frente dos outros bancos; dentro de cada grupo, a mais nova primeiro', JSON.stringify(C) === JSON.stringify([104, 102, 103, 101]), C);

// ───────── C. proposta nova em pós-venda: vista na 1ª volta, mesmo com o rodízio longe ─────────
const novoCaso = (envX, extra = {}) => { const m = mundo(Object.assign({ props: TRINTA(), obs: { 130: POS }, env: envX || {} }, extra)); m.poe('vid_cand', envX && envX.B842 === '0' ? TRINTA().map(p => p.id) : TRINTA().map(p => p.id).reverse()); m.poe('vid_cand_t', String(AGORA)); m.poe('vid_pos', '10'); return m; };
M = novoCaso(); await W.f2VideoVigia(M.env);
let Q = M.J('vidq') || [];
T('a nuvem leu as 5 mais novas ANTES do lote do rodízio', JSON.stringify(M.lidas().slice(0, 5)) === JSON.stringify([130, 129, 128, 127, 126]), M.lidas());
T('e depois o lote do rodízio (10 a partir da posição 10)', M.lidas().length === 15 && M.lidas()[5] === 120 && M.lidas()[14] === 111, M.lidas());
T('pós-venda sem link → ordem ao robô para ler o Link do Convite', Q.length === 1 && Q[0].pid === 130 && Q[0].num === numQ(130) && Q[0].vid === 1, Q);
T('a proposta fica quente', JSON.stringify((M.J('vid_quente') || []).map(x => x.id)) === '[130]', M.J('vid_quente'));
T('marca do pedido com a tentativa 1', JSON.stringify(M.J('vidq_t_130')) === JSON.stringify({ t: AGORA, n: 1 }), M.kv('vidq_t_130'));
T('o ponto do rodízio andou 10 (as da frente não contam)', M.kv('vid_pos') === '20', M.kv('vid_pos'));
T('registro: pedi ao robô', M.reg('f2').some(l => /B719 VÍDEO: Quali .* sem link nas observações/.test(l)), M.reg('f2').slice(-2));
let M0 = novoCaso({ B842: '0' }); await W.f2VideoVigia(M0.env);
T('B842 = 0 (como era): a mais nova está no fim da lista e NÃO é olhada nesta volta', !M0.lidas().includes(130) && !(M0.J('vidq') || []).length && M0.lidas().length === 10, M0.lidas());

// ───────── D. o robô devolveu o link → a próxima volta é liberada e o link sai ─────────
M = novoCaso(); await W.f2VideoVigia(M.env); Q = M.J('vidq') || [];   // (o banco de mentira é um só: cada caso novo zera tudo)
const idOrd = Q[0].id; const tVig = M.kv('vidvig_t');
await W.vidRes719(M.env, [{ id: idOrd, d: 'LINK_VIDEO https://nuvidio.me/testeB842abc · status no banco: Aguardando Aprovação - Pós-venda' }]);
T('link guardado para a proposta', /nuvidio\.me\/testeB842abc/.test(String(M.kv('vidlink_130'))), M.kv('vidlink_130'));
T('a ordem saiu da fila do robô', (M.J('vidq') || []).length === 0, M.J('vidq'));
T('a trava de 5 min do vigia foi solta', !!tVig && M.kv('vidvig_t') === null, { antes: tVig, depois: M.kv('vidvig_t') });
AGORA += 1 * MIN; M.S.pedidos.length = 0; await W.f2VideoVigia(M.env);
let WA = M.J('wa_ord') || [];
T('1 minuto depois o link já saiu (cliente sem conversa no Zap → fila do WhatsApp Web)', WA.length === 1 && /nuvidio\.me\/testeB842abc/.test(WA[0].texto) && /falta só uma confirmação rápida por vídeo/.test(WA[0].texto), WA);
T('a quente foi a 1ª a ser olhada', M.lidas()[0] === 130, M.lidas().slice(0, 3));
T('link marcado como enviado', !!M.kv('vid_testeB842abc'), M.kv('vid_testeB842abc'));
AGORA += 5 * MIN + S1; await W.f2VideoVigia(M.env); WA = M.J('wa_ord') || [];
T('na volta seguinte o link NÃO sai de novo', WA.length === 1, WA.length);
// como era: sem o B842 o link chega e fica esperando a vez no rodízio
M0 = novoCaso({ B842: '0' }); M0.poe('vid_cand', TRINTA().map(p => p.id).reverse()); M0.poe('vid_pos', '0'); await W.f2VideoVigia(M0.env); const Q0 = M0.J('vidq') || [];
T('B842 = 0: com a proposta no lote da vez, a ordem ao robô sai igual a antes', Q0.length === 1 && Q0[0].pid === 130 && M0.kv('vidq_t_130') === String(AGORA), { Q0, m: M0.kv('vidq_t_130') });
await W.vidRes719(M0.env, [{ id: Q0[0].id, d: 'LINK_VIDEO https://nuvidio.me/testeB842old' }]); T('B842 = 0: a trava do vigia fica (como antes)', M0.kv('vidvig_t') !== null);
AGORA += 1 * MIN; await W.f2VideoVigia(M0.env); T('B842 = 0: 1 minuto depois nada saiu', !(M0.J('wa_ord') || []).length);
AGORA += 5 * MIN; await W.f2VideoVigia(M0.env); T('B842 = 0: só na volta seguinte (5 min) o link sai, pela B721 (quem tem link lido entra primeiro)', (M0.J('wa_ord') || []).length === 1 && !M0.kv('vid_quente'), M0.J('wa_ord'));

// ───────── E. o robô NÃO achou o link → pede de novo em 10 min (não antes, e não nunca mais) ─────────
M = novoCaso(); await W.f2VideoVigia(M.env); Q = M.J('vidq') || []; const t0 = AGORA;
await W.vidRes719(M.env, [{ id: Q[0].id, d: 'o item Auditoria não apareceu (a videochamada ainda não foi aberta pelo banco)' }]);
T('sem link: nada guardado e a ordem sai da fila', M.kv('vidlink_130') === null && (M.J('vidq') || []).length === 0);
T('sem link: a trava do vigia NÃO é solta', M.kv('vidvig_t') !== null);
AGORA = t0 + 6 * MIN; await W.f2VideoVigia(M.env); T('6 min depois: ainda não pede de novo', (M.J('vidq') || []).length === 0, M.J('vidq'));
AGORA = t0 + 12 * MIN; await W.f2VideoVigia(M.env); Q = M.J('vidq') || [];
T('12 min depois: pede de novo ao robô (2ª tentativa)', Q.length === 1 && Q[0].pid === 130 && (M.J('vidq_t_130') || {}).n === 2, { Q, m: M.kv('vidq_t_130') });
await W.vidRes719(M.env, [{ id: Q[0].id, d: 'a aba Auditoria abriu sem o Link do Convite' }]);
AGORA = t0 + 12 * MIN + 16 * MIN; await W.f2VideoVigia(M.env); T('depois da 2ª: espera 20 min (16 min ainda não)', (M.J('vidq') || []).length === 0);
AGORA = t0 + 12 * MIN + 22 * MIN; await W.f2VideoVigia(M.env); T('22 min depois da 2ª: 3ª tentativa', (M.J('vidq') || []).length === 1 && (M.J('vidq_t_130') || {}).n === 3, M.kv('vidq_t_130'));
// marca no formato antigo (só a hora), de 30 min atrás
M = novoCaso(); M.poe('vidq_t_130', String(AGORA - 30 * MIN)); await W.f2VideoVigia(M.env);
T('marca antiga de 30 min (formato velho): já pede de novo ao robô', (M.J('vidq') || []).length === 1 && (M.J('vidq_t_130') || {}).n === 2, { q: M.J('vidq'), m: M.kv('vidq_t_130') });
M0 = novoCaso({ B842: '0' }); M0.poe('vid_cand', TRINTA().map(p => p.id).reverse()); M0.poe('vid_pos', '0'); M0.poe('vidq_t_130', String(AGORA - 30 * MIN)); await W.f2VideoVigia(M0.env);
T('B842 = 0: com 30 min ainda espera (regra de 2 h da B721)', !(M0.J('vidq') || []).length);
M0 = novoCaso({ B842: '0' }); M0.poe('vid_cand', TRINTA().map(p => p.id).reverse()); M0.poe('vid_pos', '0'); M0.poe('vidq_t_130', String(AGORA - 125 * MIN)); await W.f2VideoVigia(M0.env);
T('B842 = 0: depois de 2 h pede de novo e a marca volta a ser só a hora', (M0.J('vidq') || []).length === 1 && M0.kv('vidq_t_130') === String(AGORA), M0.kv('vidq_t_130'));

// ───────── F. limite do New Corban no meio da volta: o rodízio continua do ponto certo ─────────
const LIM = { s: 429, j: { message: 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.', retry_after_seconds: 16 } };
M = novoCaso(undefined, { resp: (m, u) => /\/proposals\/129\/observations/.test(u) ? LIM : null }); await W.f2VideoVigia(M.env);
T('limite numa das da frente: o rodízio NÃO anda (volta ao 10)', M.kv('vid_pos') === '10', M.kv('vid_pos'));
M = novoCaso(undefined, { resp: (m, u) => /\/proposals\/118\/observations/.test(u) ? LIM : null }); await W.f2VideoVigia(M.env);
T('limite na 3ª do rodízio: continua dela na próxima (posição 12)', M.kv('vid_pos') === '12', { pos: M.kv('vid_pos'), lidas: M.lidas() });

// ───────── G. quente fora das 5 mais novas e VID_NOVOS = 0 ─────────
M = novoCaso({ VID_NOVOS: '0' }, { obs: { 105: POS } }); await W.vidQuentePoe842(M.env, 105, AGORA); await W.f2VideoVigia(M.env);
T('VID_NOVOS = 0: só a quente vai na frente', M.lidas()[0] === 105 && M.lidas()[1] === 120 && M.lidas().length === 11, M.lidas());
T('a quente em pós-venda vira ordem ao robô', (M.J('vidq') || []).some(x => x.pid === 105), M.J('vidq'));
M = novoCaso(); M.poe('vid_quente', [{ id: 105, t: AGORA - 46 * MIN }, { id: 106, t: AGORA - 10 * MIN }]); const HQ = await W.vidQuente842(M.env, AGORA);
T('quente dura 45 min', JSON.stringify(HQ) === '[106]', HQ);
M = novoCaso(undefined, { obs: { 130: POS, 108: POS } }); await W.vidQuentePoe842(M.env, 104, AGORA); M.poe('vidlink_108', 'https://nuvidio.me/testeB842ordem'); await W.f2VideoVigia(M.env);
T('ordem da volta: quem já tem o link lido (B721) → quentes → as 5 mais novas → rodízio', JSON.stringify(M.lidas().slice(0, 8)) === JSON.stringify([108, 104, 130, 129, 128, 127, 126, 120]), M.lidas());
T('quem já tinha o link lido recebe na mesma volta', (M.J('wa_ord') || []).some(x => /testeB842ordem/.test(x.texto)), M.J('wa_ord'));
M = novoCaso(); M.poe('vid_pos', '0'); await W.f2VideoVigia(M.env);
T('rodízio no começo: as 5 mais novas não são lidas duas vezes', M.lidas().length === 10 && new Set(M.lidas()).size === 10, M.lidas());

// ───────── H. ordem do vídeo na frente das ordens de documento (resposta ao robô) ─────────
const pega = async m => (await W.nuvemPadrao842.fetch(new Request('https://x/fila/seg'), m.env, { waitUntil() {} })).json();
const DOCS = () => [1, 2, 3].map(i => ({ id: 'd' + i, oid: 'ord' + i, rb: 1, t: AGORA - 5 * MIN, banco: 'Quali', num: numQ(i), arqs: [{ u: 'x', mime: 'image/jpeg' }] }));
M = mundo(); M.poe('fila', { ordens: [], gente: [] }); M.poe('doc_pend', DOCS()); M.poe('vidq', [{ id: 'vq_' + numQ(130) + '_1', banco: 'Quali', num: numQ(130), n: 0, vid: 1, pid: 130, t: AGORA }]);
let F = await pega(M);
T('o robô recebe a leitura do vídeo ANTES dos documentos', Array.isArray(F.doc) && F.doc.length === 4 && F.doc[0].vid === 1 && F.doc[0].num === numQ(130) && F.doc[1].id === 'ord1', F.doc);
M = mundo({ env: { B842: '0' } }); M.poe('fila', { ordens: [], gente: [] }); M.poe('doc_pend', DOCS()); M.poe('vidq', [{ id: 'vq_' + numQ(130) + '_1', banco: 'Quali', num: numQ(130), n: 0, vid: 1, pid: 130, t: AGORA }]);
F = await pega(M);
T('B842 = 0: o vídeo vai por último, como antes', Array.isArray(F.doc) && F.doc.length === 4 && F.doc[3].vid === 1 && F.doc[0].id === 'ord1', F.doc);

// ───────── I. pedido do agente: VIDEO ─────────
const CPF = '12345678909', FONE = '5511900000130', CONV = 'a'.repeat(24);
const comCliente = (envX, o = {}) => { const P = TRINTA(); P[29].cpfBusca = CPF; P[28].cpfBusca = CPF; P[28].stage = 'paid'; P[27].cpfBusca = CPF; P[27].proposal.bank.name = 'Banco C6'; const m = mundo(Object.assign({ props: P, obs: { 130: POS }, env: envX || {} }, o)); db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'vig', AGORA, JSON.stringify({ fone: FONE, cpf: CPF, st: 'vig', nome: 'FULANO DO TESTE', conv: CONV, sid: 'dep1' })); m.poe('vidq_t_130', JSON.stringify({ t: AGORA - 2 * MIN, n: 1 })); m.poe('vidvig_t', String(AGORA - 1 * MIN)); return m; };
M = comCliente(); let r = await W.agFaz(M.env, FONE, CONV, 'VIDEO');
T('VIDEO: feito', r === 1, r);
T('VIDEO: só a proposta do Quali em andamento do CPF fica quente (paga e de outro banco não)', JSON.stringify((M.J('vid_quente') || []).map(x => x.id)) === '[130]', M.J('vid_quente'));
T('VIDEO: solta a marca do pedido e a trava do vigia', M.kv('vidq_t_130') === null && M.kv('vidvig_t') === null, { m: M.kv('vidq_t_130'), v: M.kv('vidvig_t') });
T('VIDEO: registro', M.reg('f2').some(l => /PEDIDO DO AGENTE: VIDEO → 1 proposta\(s\) do Quali/.test(l)), M.reg('f2').slice(-2));
M.poe('vid_cand', TRINTA().map(p => p.id).reverse()); M.poe('vid_cand_t', String(AGORA)); M.poe('vid_pos', '10'); await W.f2VideoVigia(M.env);
T('VIDEO: na volta seguinte a nuvem já pede o Link do Convite ao robô', (M.J('vidq') || []).some(x => x.pid === 130), M.J('vidq'));
for (const c of ['VÍDEO', 'video chamada', 'LINK DO VIDEO', 'PEGAR O LINK DA VIDEOCHAMADA', 'VIDEO ' + numQ(130), 'VIDEO DA ' + numQ(130)]) { M = comCliente(); r = await W.agFaz(M.env, FONE, CONV, c); T('VIDEO: aceita "' + c + '"', r === 1 && (M.J('vid_quente') || []).some(x => x.id === 130), { r, q: M.J('vid_quente') }); }
M = comCliente(); r = await W.agFaz(M.env, FONE, CONV, 'VIDEO ' + numQ(125));
T('VIDEO com nº de outra proposta (sem ser do CPF): vale o nº pedido', r === 1 && JSON.stringify((M.J('vid_quente') || []).map(x => x.id)) === '[125]', M.J('vid_quente'));
M = comCliente(); r = await W.agFaz(M.env, FONE, CONV, 'VIDEO QUA0000000001');
T('VIDEO com nº que não existe: devolve ao agente, nada fica quente', r === 0 && !M.kv('vid_quente') && M.reg('f2').some(l => /a nuvem NÃO fez: não achei proposta do Quali/.test(l)), M.reg('f2').slice(-2));
M = comCliente(); db.exec('DELETE FROM f2'); r = await W.agFaz(M.env, FONE, CONV, 'VIDEO');
T('VIDEO sem cliente na memória e sem nº: pede o nº', r === 0 && M.reg('f2').some(l => /não sei o CPF deste cliente/.test(l)), M.reg('f2').slice(-2));
M = comCliente(undefined, { resp: (m, u) => /search_type=cpf/.test(u) ? LIM : null }); r = await W.agFaz(M.env, FONE, CONV, 'VIDEO');
T('VIDEO com o New Corban no limite: devolve ao agente para pedir de novo', r === 0 && M.reg('f2').some(l => /New Corban não respondeu agora/.test(l)) && !M.kv('vid_quente'), M.reg('f2').slice(-2));
M = comCliente({ B842: '0' }); r = await W.agFaz(M.env, FONE, CONV, 'VIDEO');
T('B842 = 0: o pedido VIDEO não é do B842 (nada fica quente)', !M.kv('vid_quente'), { r, q: M.kv('vid_quente') });

console.log('B842: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
