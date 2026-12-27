// Teste da B1046 — simulação de empréstimo novo do INSS de R$ 10 mil ou mais manda 1 Compra de R$ 1 para a Meta (mais um tipo de evento, em qualquer campanha).
// Desde a B1080 (27/12/2026) essa Compra sai quando a proposta é DIGITADA com R$ 10 mil ou mais (nuvem/teste_b1080.mjs). Este teste roda com B1080 = 0: confere o caminho antigo, que a chave de desligar devolve.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1046.mjs   (para rodar em cima de outra cópia do código: WORKER_SRC=/caminho/worker.js)
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Telefones e valores inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 27, 14, 0, 0);
let AGORA = T0; const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER_SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ARQ = '/tmp/worker_b1046_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER1046 = {') + '\nexport { capiNovo, capiEnvia, anuncioDeNovo831, META_ETQ_LEAD, META_ETQ_COMPRA, META_ETQ_ASS };\n');
const W = await import(ARQ); try { fs.unlinkSync(ARQ); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const SID686 = '73955cbc-353c-4b8a-85dd-c5b3c6972751';
const F = n => '55119700046' + String(n).padStart(2, '0');           // 13 dígitos (como a tabela anuncio guarda)
const AD = '120250000000000021', AD_MIN200 = '120250000000000023', AD_SOLTO = '120250000000000029';
const CAMP = [{ id: 'c1', nome: 'CAMPANHA DA LISTA', ads: [AD], novo: 70, port: 40, refin: 100, min: 0 }, { id: 'c3', nome: 'LISTA COM MÍNIMO', ads: [AD_MIN200], novo: 70, port: 40, refin: 100, min: 200 }];
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE anuncio (fone TEXT PRIMARY KEY, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', META_CAPI_TOKEN: 'tk', META_DS_990407517225974: 'DS686', B1080: '0' /* B1080 (27/12): por padrão esta Compra passou a sair na digitação da proposta (teste_b1080); aqui a B1080 fica desligada para conferir que a chave devolve a B1046 como era */, KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { meta: [], etq: [], recusa: o.recusa || null };
  globalThis.fetch = async (url, op) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/graph\.facebook\.com/.test(u)) { if (!/\/events/.test(u)) return R({}); const ev = (b.data || [])[0] || {}; const reg = { nome: ev.event_name, valor: (ev.custom_data || {}).value, etapa: (ev.custom_data || {}).content_name, clid: (ev.user_data || {}).ctwa_clid, hora: ev.event_time, temValor: ev.custom_data ? 1 : 0, canal: ev.action_source + '/' + ev.messaging_channel };
      if (S.recusa && S.recusa(reg)) { S.meta.push(Object.assign({ recusado: 1 }, reg)); return R({ error: { message: 'Invalid parameter' } }, 400); } S.meta.push(reg); return R({ events_received: 1 }); }
    if (/vincular_etiquetas/.test(u)) { for (const id of (b.labels_to_add || [])) S.etq.push(String(id)); return R({ ok: true }); }
    if (/zapresponder/.test(u)) return R({ ok: true, conversations: [], contacts: [] });
    return R({ data: [], meta: {} }); };
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('meta_camp', JSON.stringify(CAMP), AGORA + 30 * DIA);
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:anuncio', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const clique = (n, ad, atras, clid) => db.prepare('INSERT OR REPLACE INTO anuncio (fone, t, v) VALUES (?, ?, ?)').run(F(n), AGORA - (atras == null ? 3 * H : atras), JSON.stringify({ sid: SID686, conv: 'c', source_id: ad || AD_SOLTO, ctwa_clid: clid || ('CLIQUE-' + n), headline: 'x' }));
  const vivos = () => S.meta.filter(e => !e.recusado);
  const nomes = () => vivos().map(e => e.nome === 'LeadSubmitted' ? 'L' : 'C:' + e.etapa).join(' ');
  return { env, S, KVM, cnt, reg, clique, vivos, nomes };
}
const P = (n, lib, x = {}) => Object.assign({ fone: F(n), marg: 480.5, lib }, x);

// ───── 1. simulação de R$ 10 mil ou mais: sai o Lead e, junto, a Compra de R$ 1 ─────
{ const M = mundo(); M.clique(1); const r = await W.capiNovo(M.env, P(1, '25.100,00'), 'simulação'); const E = M.vivos();
  T('1 saem 2 eventos: o Lead e a Compra da simulação', M.nomes() === 'L C:simulacao10k' && E.every(e => e.clid === 'CLIQUE-1'), [r, E]);
  T('1 o Lead vai sem valor; a Compra vai com R$ 1 e o nome próprio', E[0] && E[0].temValor === 0 && E[1] && E[1].nome === 'Purchase' && E[1].valor === 1 && E[1].etapa === 'simulacao10k' && E[1].canal === 'business_messaging/whatsapp', E);
  T('1 etiquetas: Meta Lead e Meta Compra', M.S.etq.length === 2 && M.S.etq[0] === String(W.META_ETQ_LEAD) && M.S.etq[1] === String(W.META_ETQ_COMPRA), M.S.etq);
  T('1 contadores: 1 Lead, 1 da simulação, nenhuma Compra de aceite', M.cnt('capi_lead') === 1 && M.cnt('capi_simulacao10k') === 1 && M.cnt('capi_compra') === 0, [M.cnt('capi_lead'), M.cnt('capi_simulacao10k'), M.cnt('capi_compra')]);
  T('1 o registro diz de onde veio a Compra', /Meta Purchase enviado \(B1046 simulação de R\$ 10 mil ou mais · simulacao10k · valor R\$ 1,00, empréstimo de R\$ 25\.100,00, anúncio /.test(M.reg()), M.reg().slice(0, 600));
  T('1 a resposta da função conta os dois envios', /^lead \(sem valor\) → ok · compra da simulação de R\$ 10 mil ou mais \(B1046\) → ok$/.test(String(r)), r);
  // 2. a mesma simulação de novo: nada repete
  AGORA += 5 * MIN; const r2 = await W.capiNovo(M.env, P(1, '25.100,00'), 'simulação');
  T('2 simulação repetida para o mesmo cliente: nenhum evento novo', M.vivos().length === 2 && M.S.etq.length === 2 && /→ já enviado · .* → já enviado$/.test(String(r2)), [r2, M.nomes()]);
  // 3. aceite, assinatura e pago continuam saindo, cada um com a sua marca
  AGORA += 5 * MIN; const r3 = await W.capiNovo(M.env, P(1, '25.100,00'), 'aceite');
  T('3 o aceite do mesmo cliente ainda manda a Compra do aceite', /^compra \(aceite\) R\$ 1,00 → ok$/.test(String(r3)) && M.nomes() === 'L C:simulacao10k C:aceite' && M.cnt('capi_compra') === 1, [r3, M.nomes()]);
  AGORA += 5 * MIN; const r4 = await W.capiEnvia(M.env, F(1), 'assinatura', 25100, 80); const r5 = await W.capiEnvia(M.env, F(1), 'pago', 25100, 240);
  T('3 a assinatura e o pago também, com o valor deles', r4 === 'ok' && r5 === 'ok' && M.nomes() === 'L C:simulacao10k C:aceite C:assinatura C:pago' && M.vivos()[3].valor === 80 && M.vivos()[4].valor === 240 && M.cnt('capi_simulacao10k') === 1, [r4, r5, M.nomes()]); }

// ───── 4. abaixo de R$ 10 mil: só o Lead, como sempre ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(2); const r = await W.capiNovo(M.env, P(2, '9.999,99'), 'simulação');
  T('4 simulação de R$ 9.999,99: só o Lead', M.nomes() === 'L' && r === 'lead (sem valor) → ok' && M.S.etq.length === 1 && M.cnt('capi_simulacao10k') === 0, [r, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(3); const r = await W.capiNovo(M.env, P(3, '10.000,00'), 'simulação');
  T('4 simulação de R$ 10.000,00 em ponto: entra', M.nomes() === 'L C:simulacao10k', [r, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(4); const r = await W.capiNovo(M.env, P(4, 12000.5), 'simulação');
  T('4 valor guardado como número: entra', M.nomes() === 'L C:simulacao10k', [r, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(5); const r = await W.capiNovo(M.env, P(5, '12.000,00', { libReal: '9.500,00' }), 'simulação');
  T('4 vale o valor real da simulação (libReal), não o estimado: R$ 9.500,00 não entra', M.nomes() === 'L', [r, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(6); const r = await W.capiNovo(M.env, P(6, '9.000,00', { libReal: 15000 }), 'simulação');
  T('4 valor real de R$ 15 mil com estimado menor: entra', M.nomes() === 'L C:simulacao10k', [r, M.nomes()]); }

// ───── 5. chave desligada: igual a antes ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B1046: '0' } }); M.clique(7); const r = await W.capiNovo(M.env, P(7, '25.100,00'), 'simulação');
  T('5 B1046 = 0: só o Lead e a resposta de antes', M.nomes() === 'L' && r === 'lead (sem valor) → ok' && M.S.etq.length === 1, [r, M.nomes()]); }

// ───── 6. as travas de sempre do envio continuam valendo ─────
{ AGORA += 10 * MIN; const M = mundo(); const r = await W.capiNovo(M.env, P(8, '25.100,00'), 'simulação');
  T('6 cliente que não veio de anúncio: nada', M.S.meta.length === 0 && M.S.etq.length === 0 && /não veio de anúncio/.test(String(r)), [r]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(9, AD_SOLTO, 8 * DIA); const r = await W.capiNovo(M.env, P(9, '25.100,00'), 'simulação');
  T('6 clique com mais de 7 dias: nada', M.S.meta.length === 0 && /clique com mais de 7 dias/.test(String(r)), [r]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(10); const r = await W.capiNovo(M.env, P(10, '25.100,00', { semMargem: 1 }), 'simulação');
  T('6 pedido marcado sem margem: nada', M.S.meta.length === 0 && /sem margem de empréstimo novo/.test(String(r)), [r]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(11, AD_MIN200); const r = await W.capiNovo(M.env, P(11, '25.100,00', { marg: 150 }), 'simulação');
  T('6 campanha com mínimo de margem (R$ 200) e margem de R$ 150: nada, como antes', M.S.meta.length === 0 && /mínimo R\$ 200/.test(String(r)), [r]);
  AGORA += MIN; const r2 = await W.capiNovo(M.env, P(11, '25.100,00', { marg: 300 }), 'simulação');
  T('6 a mesma campanha com margem de R$ 300: Lead e Compra da simulação', M.nomes() === 'L C:simulacao10k', [r2, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(12, AD); const r = await W.capiNovo(M.env, P(12, '25.100,00'), 'simulação');
  T('6 campanha da lista (sem mínimo): entra do mesmo jeito — vale para qualquer campanha', M.nomes() === 'L C:simulacao10k', [r, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(13); const r = await W.capiNovo(M.env, P(13, '25.100,00', { tabela: 'INSS Refin 3 - Web' }), 'simulação');
  T('6 tabela de refinanciamento: só o Lead', M.nomes() === 'L', [r, M.nomes()]);
  const M2 = mundo(); M2.clique(14); await W.capiNovo(M2.env, P(14, '25.100,00', { tabela: '000676 PORT + REFIN 1,83% 108X' }), 'simulação'); const M3 = mundo(); M3.clique(15); await W.capiNovo(M3.env, P(15, '25.100,00', { tabela: '000617 Novo Aumento 108x' }), 'simulação');
  T('6 tabela de portabilidade e de aumento: só o Lead', M2.nomes() === 'L' && M3.nomes() === 'L', [M2.nomes(), M3.nomes()]);
  const M4 = mundo(); M4.clique(16); await W.capiNovo(M4.env, P(16, '25.100,00', { tabela: 'Inss Novo Smart 3 - (Acima 20.000,00) SB' }), 'simulação');
  T('6 tabela de empréstimo novo: entra', M4.nomes() === 'L C:simulacao10k', M4.nomes()); }

// ───── 7. valor mínimo e valor do evento pelas variáveis ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B1046_MIN: '20000' } }); M.clique(17); const r = await W.capiNovo(M.env, P(17, '15.000,00'), 'simulação');
  T('7 B1046_MIN = 20000: R$ 15 mil não entra', M.nomes() === 'L', [r, M.nomes()]);
  const M2 = mundo({ env: { B1046_VALOR: '2' } }); M2.clique(18); await W.capiNovo(M2.env, P(18, '15.000,00'), 'simulação');
  T('7 B1046_VALOR = 2: a Compra da simulação vai com R$ 2', M2.nomes() === 'L C:simulacao10k' && M2.vivos()[1].valor === 2, M2.vivos());
  const M3 = mundo({ env: { B1046_VALOR: '6000' } }); M3.clique(19); const r3 = await W.capiNovo(M3.env, P(19, '15.000,00'), 'simulação');
  T('7 valor acima da trava de R$ 5.000 (B725): a Compra não sai e o Lead sai', M3.nomes() === 'L' && /travado/.test(String(r3)), [r3, M3.nomes()]); }

// ───── 8. a Meta recusou a Compra: o Lead fica e a Compra pode sair depois ─────
{ AGORA += 10 * MIN; const M = mundo({ recusa: e => e.nome === 'Purchase' }); M.clique(20); const r = await W.capiNovo(M.env, P(20, '25.100,00'), 'simulação');
  T('8 Compra recusada: o Lead sai, a resposta traz o erro e a marca não fica', M.nomes() === 'L' && /B1046\) → erro 400$/.test(String(r)) && !(await M.env.KV.get('capi_simulacao10k_' + F(20))) && M.cnt('capi_simulacao10k') === 0, [r, M.nomes()]);
  M.S.recusa = null; AGORA += 5 * MIN; const r2 = await W.capiNovo(M.env, P(20, '25.100,00'), 'simulação');
  T('8 na simulação seguinte a Compra sai (o Lead não repete)', M.nomes() === 'L C:simulacao10k' && /→ já enviado · .* → ok$/.test(String(r2)), [r2, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo({ recusa: e => e.nome === 'LeadSubmitted' }); M.clique(21); const r = await W.capiNovo(M.env, P(21, '25.100,00'), 'simulação');
  T('8 Lead recusado: a Compra da simulação segue (o Lead junto da B836 é tentado de novo, sem travar)', M.vivos().some(e => e.etapa === 'simulacao10k') && /B1046\) → ok$/.test(String(r)), [r, M.S.meta]); }

// ───── 9. clique novo no anúncio (B831): a marca é limpa e os eventos saem para o clique novo ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(22); await W.capiNovo(M.env, P(22, '25.100,00'), 'simulação');
  AGORA += 2 * DIA; const n = await W.anuncioDeNovo831(M.env, F(22), { sessionId: SID686, conversationId: 'c2' }, { ctwa_clid: 'CLIQUE-NOVO-22', source_id: AD_SOLTO, headline: 'x' });
  T('9 clique novo: a marca da Compra da simulação sai junto com as outras', !(await M.env.KV.get('capi_simulacao10k_' + F(22))) && !(await M.env.KV.get('capi_lead_' + F(22))), [n]);
  const r = await W.capiNovo(M.env, P(22, '25.100,00'), 'simulação'); const E = M.vivos();
  T('9 a simulação depois do clique novo manda os dois de novo, com o clique novo', E.length === 4 && E[2].nome === 'LeadSubmitted' && E[3].etapa === 'simulacao10k' && E[2].clid === 'CLIQUE-NOVO-22' && E[3].clid === 'CLIQUE-NOVO-22', [r, E]); }

// ───── 10. o teste à mão da fila (CAPI_FILA) usa o mesmo caminho ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(23); const r = await W.capiNovo(M.env, P(23, '25.100,00'), 'teste à mão');
  T('10 teste à mão: igual à simulação', M.nomes() === 'L C:simulacao10k', [r, M.nomes()]); }

console.log('teste_b1046: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
