// Teste do B831 — conversões que aconteciam e não chegavam à Meta (ou chegavam no anúncio errado).
// uso: TZ=UTC node --no-warnings nuvem/teste_b831.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados e percentuais inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 15, 0, 0);
let AGORA = T0; const MIN = 60000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b831_teste.mjs', SRC.replace('export default {', 'const WORKER831 = {') + '\nexport { comPropCalc, capiCampAss, capiEnvia, capiAnuncio, anuncioGuarda };\n');
const W = await import('/tmp/worker_b831_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const SID686 = '73955cbc-353c-4b8a-85dd-c5b3c6972751', FONE = '5511970008310', AD1 = '120250000000000001', AD2 = '120250000000000002', AD3 = '120250000000000003';
// arquivo de comissões inventado: percentuais redondos, só para a conta
const COM = { novo: { FACTA: { A: { n: 'NORMAL', f: [[1, 108, 5]] } } }, port: { 'C6 BANK': { '230048': { n: 'PORT C6', f: [[1, 108, 2, 'B']] } } }, refin: { 'C6 BANK': { '500': { n: 'REFIN', f: [[96, 108, 3, 'B']] } } }, refinPort: { QUALI: { '676': { n: 'R. PORT 108X', f: [[84, 84, 1, 'B'], [108, 108, 1.5, 'B']] } }, FACTA: { '72214': { n: 'R. PORT', f: [[108, 108, 2, 'L']] } } } };
const CAMP = [{ id: 'c1', nome: 'CAMPANHA TESTE', ads: [AD1, AD2], novo: 70, port: 40, refin: 100, min: 0 }, { id: 'c2', nome: 'SÓ NOVO', ads: [AD3], novo: 70, port: 0, refin: 0, min: 0 }];
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE anuncio (fone TEXT PRIMARY KEY, t INTEGER, v TEXT)");
function mundo(o = {}) { globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', META_CAPI_TOKEN: 'tk', META_DS_990407517225974: 'DS686', B836: '0' /* o Lead junto da Compra tem teste próprio (teste_b836) */, KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { meta: [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/graph\.facebook\.com/.test(u)) { if (!/\/events/.test(u)) return R({});   /* leitura dos dados do anúncio (B800): não é evento */ const ev = (b.data || [])[0] || {}; S.meta.push({ ds: (u.match(/\/(DS\w+|\d+)\/events/) || [])[1], nome: ev.event_name, valor: (ev.custom_data || {}).value, etapa: (ev.custom_data || {}).content_name, clid: (ev.user_data || {}).ctwa_clid, waba: (ev.user_data || {}).whatsapp_business_account_id }); return R({ events_received: 1 }); }
    if (/zapresponder/.test(u)) return R({ ok: true, conversations: [], contacts: [] });
    return R({ data: [], meta: {} }); };
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('com_port', JSON.stringify(COM), AGORA + 30 * DIA);
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('meta_camp', JSON.stringify(CAMP), AGORA + 30 * DIA);
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:anuncio', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const clique = (ad, clid, tAtras) => db.prepare('INSERT OR REPLACE INTO anuncio (fone, t, v) VALUES (?, ?, ?)').run(FONE, AGORA - (tAtras || 0), JSON.stringify({ sid: SID686, conv: 'c', source_id: ad, ctwa_clid: clid, headline: 'x' }));
  const linha = () => { const r = db.prepare('SELECT t, v FROM anuncio WHERE fone = ?').get(FONE); return r ? Object.assign({ t: r.t }, JSON.parse(r.v)) : null; };
  return { env, S, KVM, kv, cnt, reg, clique, linha };
}
const prop = (o = {}) => ({ id: o.id || 1, stage: 'in_progress', customer: { phones: [{ area_code: '11', number: '970008310' }] }, proposal: Object.assign({ bank: { name: 'Quali Banking' }, product: { id: 10, name: 'Port com Refin' }, table_code: 676, table_name: '000676 PORT + REFIN 108X', term: 75, financed_amount: 10000, released_amount: 1000 }, o.p || {}), bank_reference: { bank_status: 'EM ANDAMENTO' }, dates: { formalization_date: '2026-12-22 10:00:00' } });

// ───── 1. a conta da comissão da perna da portabilidade ─────
globalThis.__ENV778 = {};
{ const c = W.comPropCalc(COM, prop());
  T('1 Port com Refin com 75 meses que faltam: usa a faixa de 108 da tabela do refin da portabilidade', c && c.tipo === 'port' && c.valor === 150 && c.pct === 1.5, c);
  globalThis.__ENV778 = { B831: '0' }; T('1 B831 = 0: continua sem comissão (como antes)', W.comPropCalc(COM, prop()) === null); globalThis.__ENV778 = {};
  const c84 = W.comPropCalc(COM, prop({ p: { term: 84 } })); T('1 prazo que tem faixa própria continua usando a faixa dele', c84 && c84.pct === 1 && c84.valor === 100, c84);
  const c6 = W.comPropCalc(COM, prop({ p: { bank: { name: 'Banco C6' }, table_code: 230048, term: 60, product: { id: 10, name: 'Port com Refin' } } })); T('1 C6 (tabela própria de portabilidade) fica igual', c6 && c6.valor === 200 && c6.tipo === 'port', c6);
  const rf = W.comPropCalc(COM, prop({ p: { bank: { name: 'Banco C6' }, table_code: 500, term: 60, product: { id: 9, name: 'Refinanciamento' } } })); T('1 refin fora da faixa de prazo NÃO ganha a faixa maior (só a perna da portabilidade)', rf === null, rf);
  T('1 tabela que não existe continua sem comissão', W.comPropCalc(COM, prop({ p: { table_code: 999 } })) === null); }

// ───── 2. assinatura de campanha da lista ─────
{ const M = mundo(); M.clique(AD1, 'CLIQUE-A', 2 * DIA); const r = await W.capiCampAss(M.env, 101, prop({ id: 101 }));
  T('2 Port com Refin assinada: Compra sai, com a % da campanha sobre a comissão', r === 'ok' && M.S.meta.length === 1 && M.S.meta[0].nome === 'Purchase' && M.S.meta[0].valor === 60 && M.S.meta[0].etapa === 'assinatura' && M.S.meta[0].clid === 'CLIQUE-A' && M.S.meta[0].ds === 'DS686', [r, M.S.meta]);
  T('2 marca da proposta e registro', M.kv('campass_101') === 'ok' && /Compra R\$ 60,00 \(40% da comissão R\$ 150,00/.test(M.reg()), [M.kv('campass_101'), M.reg().slice(0, 300)]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(AD1, 'CLIQUE-A', 2 * DIA); const r = await W.capiCampAss(M.env, 102, prop({ id: 102, p: { table_code: 999, table_name: 'TABELA NOVA QUE O ARQUIVO NÃO TEM' } }));
  T('2 sem comissão no arquivo: a Compra sai com o valor mínimo (antes não saía nada)', r === 'ok' && M.S.meta.length === 1 && M.S.meta[0].nome === 'Purchase' && M.S.meta[0].valor === 1 && M.S.meta[0].etapa === 'assinatura', [r, M.S.meta]);
  T('2 fica marcado, contado e registrado', M.kv('campass_102') === 'ok (valor mínimo)' && M.cnt('capi_semcom') === 1 && /sem comissão achada no arquivo → Compra com o valor mínimo de R\$ 1,00 \(B831\) → ok/.test(M.reg()), [M.kv('campass_102'), M.reg().slice(0, 300)]);
  T('2 a mesma proposta não manda de novo', (await W.capiCampAss(M.env, 102, prop({ id: 102, p: { table_code: 999 } }))) === 'já visto' && M.S.meta.length === 1); }
{ AGORA += 10 * MIN; const M = mundo({ env: { META_ACEITE_VALOR: '2.5' } }); M.clique(AD1, 'CLIQUE-A', DIA); await W.capiCampAss(M.env, 103, prop({ id: 103, p: { table_code: 999 } }));
  T('2 o valor mínimo segue a chave META_ACEITE_VALOR', M.S.meta.length === 1 && M.S.meta[0].valor === 2.5, M.S.meta); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(AD3, 'CLIQUE-C', DIA); const r = await W.capiCampAss(M.env, 104, prop({ id: 104, p: { table_code: 999 } }));
  T('2 campanha que não conta portabilidade (% zero): continua sem Compra', r === 'sem %' && M.S.meta.length === 0 && M.kv('campass_104') === 'sem % na campanha', [r, M.S.meta]); }
{ AGORA += 10 * MIN; const M = mundo({ env: { B831: '0' } }); globalThis.__ENV778 = M.env; M.clique(AD1, 'CLIQUE-A', DIA); const r = await W.capiCampAss(M.env, 105, prop({ id: 105 }));
  T('2 B831 = 0: como antes (sem comissão, nada enviado)', r === 'sem comissão' && M.S.meta.length === 0 && M.kv('campass_105') === 'sem comissão', [r, M.S.meta]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique('120259999999999999', 'CLIQUE-X', DIA); const r = await W.capiCampAss(M.env, 106, prop({ id: 106, p: { table_code: 999 } }));
  T('2 cliente de anúncio que não é da lista: nada muda aqui', r === '' && M.S.meta.length === 0, [r, M.S.meta]); }

// ───── 3. clique novo de quem já tinha clicado ─────
const evento = (ad, clid) => ({ sessionId: SID686, conversationId: 'conv831', referral: { source_id: ad, ctwa_clid: clid, headline: 'Simule pelo WhatsApp', source_url: 'https://fb.me/x' } });
{ AGORA += 10 * MIN; const M = mundo(); await W.anuncioGuarda(M.env, FONE, evento(AD1, 'CLIQUE-A')); const l1 = M.linha();
  T('3 1º clique: guardado como sempre', l1 && l1.source_id === AD1 && l1.ctwa_clid === 'CLIQUE-A' && !l1.ant && /veio de ANÚNCIO: /.test(M.reg()), l1);
  T('3 Lead do 1º clique', (await W.capiEnvia(M.env, FONE, 'lead', 5000, 0)) === 'ok' && M.S.meta.length === 1 && M.S.meta[0].clid === 'CLIQUE-A', M.S.meta);
  T('3 não repete o Lead do mesmo clique', (await W.capiEnvia(M.env, FONE, 'lead', 5000, 0)) === 'já enviado');
  const t1 = l1.t; AGORA += 5 * MIN; await W.anuncioGuarda(M.env, FONE, evento(AD1, 'CLIQUE-A'));
  T('3 o mesmo clique chegando de novo (outra mensagem da conversa) não mexe em nada', M.linha().t === t1 && M.cnt('capi_reclique') === 0 && (await W.capiEnvia(M.env, FONE, 'lead', 5000, 0)) === 'já enviado', M.linha());
  AGORA += 8 * DIA;
  T('3 sem clique novo, depois de 7 dias não conta (regra de sempre)', (await W.capiEnvia(M.env, FONE, 'compra', 5000, 1)) === 'clique com mais de 7 dias');
  await W.anuncioGuarda(M.env, FONE, evento(AD2, 'CLIQUE-B')); const l2 = M.linha();
  T('3 clique NOVO: passa a valer o anúncio e o código novos, com a hora de agora', l2 && l2.source_id === AD2 && l2.ctwa_clid === 'CLIQUE-B' && l2.t === AGORA && l2.sid === SID686, l2);
  T('3 o clique anterior fica no histórico', Array.isArray(l2.ant) && l2.ant.length === 1 && l2.ant[0].ad === AD1 && l2.ant[0].clid === 'CLIQUE-A' && l2.ant[0].t === t1, l2.ant);
  T('3 registro e contador', /veio de ANÚNCIO DE NOVO \(B831\): clique novo no anúncio 120250000000000002 \(o guardado era o 120250000000000001, de 8 dia\(s\) atrás\)/.test(M.reg()) && M.cnt('capi_reclique') === 1, M.reg().slice(-300));
  const antes = M.S.meta.length;
  T('3 Lead e Compra do clique novo saem (as marcas eram do clique antigo)', (await W.capiEnvia(M.env, FONE, 'lead', 5000, 0)) === 'ok' && (await W.capiEnvia(M.env, FONE, 'compra', 5000, 1)) === 'ok' && M.S.meta.length === antes + 2 && M.S.meta.slice(-2).every(e => e.clid === 'CLIQUE-B'), M.S.meta.slice(-2));
  T('3 e não repetem dentro do clique novo', (await W.capiEnvia(M.env, FONE, 'lead', 5000, 0)) === 'já enviado' && (await W.capiEnvia(M.env, FONE, 'compra', 5000, 1)) === 'já enviado');
  for (let i = 3; i <= 6; i++) { AGORA += DIA; await W.anuncioGuarda(M.env, FONE, evento(AD1, 'CLIQUE-' + i)); }
  T('3 o histórico guarda só os 3 últimos', M.linha().ant.length === 3 && M.linha().ctwa_clid === 'CLIQUE-6' && M.linha().ant[2].clid === 'CLIQUE-5', M.linha().ant); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(AD1, '', 2 * DIA); await W.anuncioGuarda(M.env, FONE, evento(AD1, 'CLIQUE-N'));
  T('3 linha guardada sem o código do clique ganha o código quando ele chega', M.linha().ctwa_clid === 'CLIQUE-N' && (await W.capiEnvia(M.env, FONE, 'lead', 5000, 0)) === 'ok', M.linha()); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(AD1, 'CLIQUE-A', 2 * DIA); const t0 = M.linha().t; await W.anuncioGuarda(M.env, FONE, { sessionId: SID686, conversationId: 'c', referral: { source_id: AD2, headline: 'sem código' } });
  T('3 evento de anúncio SEM código de clique não apaga o código guardado', M.linha().ctwa_clid === 'CLIQUE-A' && M.linha().t === t0, M.linha()); }
{ AGORA += 10 * MIN; const M = mundo({ env: { B831: '0' } }); M.clique(AD1, 'CLIQUE-A', 8 * DIA); const t0 = M.linha().t; await W.anuncioGuarda(M.env, FONE, evento(AD2, 'CLIQUE-B'));
  T('3 B831 = 0: como antes (fica o 1º clique e, com mais de 7 dias, não conta)', M.linha().ctwa_clid === 'CLIQUE-A' && M.linha().t === t0 && (await W.capiEnvia(M.env, FONE, 'lead', 5000, 0)) === 'clique com mais de 7 dias', M.linha()); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(AD1, 'CLIQUE-A', 2 * DIA); const grande = evento(AD2, 'CLIQUE-G'); grande.referral.body = 'x'.repeat(1500); grande.referral.image_url = 'https://x/' + 'y'.repeat(1500); grande.referral.video_url = 'https://x/' + 'z'.repeat(1500); grande.referral.thumbnail_url = 'https://x/' + 'w'.repeat(1500); await W.anuncioGuarda(M.env, FONE, grande); let val = true; try { JSON.parse(db.prepare('SELECT v FROM anuncio WHERE fone = ?').get(FONE).v); } catch (e) { val = false; }
  T('3 anúncio com texto e mídia muito grandes: a linha continua um JSON inteiro, com o código novo', val && M.linha().ctwa_clid === 'CLIQUE-G' && db.prepare('SELECT length(v) AS n FROM anuncio WHERE fone = ?').get(FONE).n <= 4000, db.prepare('SELECT length(v) AS n FROM anuncio WHERE fone = ?').get(FONE)); }

// ───── 4. o código ─────
T('4 chave B831 nos três pontos', (SRC.match(/B831 \|\| '1'\) !== '0'/g) || []).length === 3);
T('4 o caminho antigo do "sem comissão" continua no código para o B831 = 0', SRC.includes("assinada, mas sem comissão achada no arquivo → não mandei'); return 'sem comissão'; }"));
console.log(`B831: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
