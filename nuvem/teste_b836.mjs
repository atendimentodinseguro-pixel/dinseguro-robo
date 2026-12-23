// Teste do B836 — toda Compra enviada à Meta vai com o Lead junto (o Lead sai antes, se o telefone ainda não tem).
// uso: TZ=UTC node --no-warnings nuvem/teste_b836.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Telefones e valores inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 19, 0, 0);
let AGORA = T0; const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b836_teste.mjs', SRC.replace('export default {', 'const WORKER836 = {') + '\nexport { capiNovo, capiEnvia, capiAceite834, capiAceiteVarre834, META_ETQ_LEAD, META_ETQ_COMPRA, META_ETQ_ASS };\n');
const W = await import('/tmp/worker_b836_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const SID686 = '73955cbc-353c-4b8a-85dd-c5b3c6972751';
const F = n => '55119700084' + String(n).padStart(2, '0');           // 13 dígitos (como a tabela anuncio guarda)
const F12 = n => F(n).slice(0, 4) + F(n).slice(5);                    // o mesmo telefone sem o 9
const CPF = n => '000000009' + String(n).padStart(2, '0');
const AD = '120250000000000011', AD_MIN200 = '120250000000000013';
const CAMP = [{ id: 'c1', nome: 'CAMPANHA DA LISTA', ads: [AD], novo: 70, port: 40, refin: 100, min: 0 }, { id: 'c3', nome: 'LISTA COM MÍNIMO', ads: [AD_MIN200], novo: 70, port: 40, refin: 100, min: 200 }];
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE anuncio (fone TEXT PRIMARY KEY, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', META_CAPI_TOKEN: 'tk', META_DS_990407517225974: 'DS686', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { meta: [], etq: [], recusa: o.recusa || null };
  globalThis.fetch = async (url, op) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/graph\.facebook\.com/.test(u)) { if (!/\/events/.test(u)) return R({}); const ev = (b.data || [])[0] || {}; const reg = { nome: ev.event_name, valor: (ev.custom_data || {}).value, etapa: (ev.custom_data || {}).content_name, clid: (ev.user_data || {}).ctwa_clid, hora: ev.event_time, temValor: ev.custom_data ? 1 : 0 };
      if (S.recusa && S.recusa(reg)) { S.meta.push(Object.assign({ recusado: 1 }, reg)); return R({ error: { message: 'Invalid parameter' } }, 400); } S.meta.push(reg); return R({ events_received: 1 }); }
    if (/vincular_etiquetas/.test(u)) { for (const id of (b.labels_to_add || [])) S.etq.push(String(id)); return R({ ok: true }); }
    if (/zapresponder/.test(u)) return R({ ok: true, conversations: [], contacts: [] });
    return R({ data: [], meta: {} }); };
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('meta_camp', JSON.stringify(CAMP), AGORA + 30 * DIA);
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:anuncio', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const clique = (n, ad, atras) => db.prepare('INSERT OR REPLACE INTO anuncio (fone, t, v) VALUES (?, ?, ?)').run(F(n), AGORA - (atras == null ? 3 * H : atras), JSON.stringify({ sid: SID686, conv: 'c', source_id: ad || AD, ctwa_clid: 'CLIQUE-' + n, headline: 'x' }));
  const troca = (n, atras, x = {}) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('portjob:' + CPF(n), JSON.stringify(Object.assign({ cpf: CPF(n), t0: AGORA - atras - 5 * MIN, tExtrato: AGORA - atras, estado: 'link', aceite: 'SIM', fone: F12(n), foneP: F12(n), ops: [{ banco: 'BANCO A', troco: 1800 }] }, x)), AGORA + 3 * DIA);
  const marca = n => { try { return JSON.parse(kv('ace834:' + F(n)) || 'null'); } catch (e) { return null; } };
  const nomes = () => S.meta.filter(e => !e.recusado).map(e => e.nome === 'LeadSubmitted' ? 'L' + e.clid.slice(7) : 'C' + e.clid.slice(7)).join(' ');
  return { env, S, KVM, kv, cnt, reg, clique, troca, marca, nomes, roda: () => W.capiAceiteVarre834(env) };
}
const seg = t => Math.floor(t / 1000);

// ───── 1. Compra de quem ainda não tem Lead: o Lead sai antes, com a etiqueta ─────
{ const M = mundo(); M.clique(1); const r = await W.capiEnvia(M.env, F(1), 'compra', 3000, 1);
  T('1 Compra de quem não tem Lead: saem 2 eventos, o Lead primeiro', r === 'ok' && M.S.meta.length === 2 && M.S.meta[0].nome === 'LeadSubmitted' && M.S.meta[1].nome === 'Purchase' && M.S.meta[0].clid === 'CLIQUE-1' && M.S.meta[1].clid === 'CLIQUE-1', [r, M.S.meta]);
  T('1 o Lead vai sem valor e a Compra com o valor e a etapa de sempre', M.S.meta[0].temValor === 0 && M.S.meta[1].valor === 1 && M.S.meta[1].etapa === 'aceite', M.S.meta);
  T('1 a hora do Lead é 1 minuto antes da Compra', M.S.meta[0].hora === seg(AGORA - MIN) && M.S.meta[1].hora === seg(AGORA), M.S.meta.map(e => e.hora));
  T('1 as duas etiquetas entram, a do Lead antes', M.S.etq.length === 2 && M.S.etq[0] === String(W.META_ETQ_LEAD) && M.S.etq[1] === String(W.META_ETQ_COMPRA), M.S.etq);
  T('1 contadores e registro', M.cnt('capi_lead') === 1 && M.cnt('capi_compra') === 1 && M.cnt('b836_lead') === 1 && /Meta LeadSubmitted enviado \(B836 Lead junto da Compra · sem valor/.test(M.reg()), M.reg().slice(0, 500));
  const r2 = await W.capiEnvia(M.env, F(1), 'assinatura', 3000, 80);
  T('1 a Compra da assinatura do mesmo cliente vai sozinha (o Lead já existe)', r2 === 'ok' && M.S.meta.length === 3 && M.S.meta[2].nome === 'Purchase' && M.S.meta[2].etapa === 'assinatura' && M.cnt('capi_lead') === 1, [r2, M.S.meta]);
  T('1 Compra repetida: nada novo', (await W.capiEnvia(M.env, F(1), 'compra', 3000, 1)) === 'já enviado' && M.S.meta.length === 3 && M.S.etq.length === 3); }

// ───── 2. quem já tem Lead ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(2); const rl = await W.capiEnvia(M.env, F(2), 'lead', 3000, 0); const r = await W.capiEnvia(M.env, F(2), 'compra', 3000, 1);
  T('2 cliente que já tinha Lead: a Compra não repete o Lead', rl === 'ok' && r === 'ok' && M.nomes() === 'L2 C2' && M.cnt('capi_lead') === 1 && M.cnt('b836_lead') === 0, [rl, r, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(3); await M.env.KV.put('capi_lead_' + F12(3), String(AGORA - H));
  const r = await W.capiEnvia(M.env, F(3), 'compra', 3000, 1);
  T('2 Lead guardado com o telefone sem o 9: também não repete', r === 'ok' && M.nomes() === 'C3', [r, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(4); await M.env.KV.put('capi_lead_' + F(4), String(AGORA - H));
  const r = await W.capiEnvia(M.env, F12(4), 'compra', 3000, 1);
  T('2 Compra pedida com o telefone sem o 9 e Lead guardado com o 9: não inventa Lead (sem clique nesse formato não sai nada)', M.S.meta.filter(e => e.nome === 'LeadSubmitted').length === 0, [r, M.nomes()]); }

// ───── 3. chave desligada ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); M.clique(5); const r = await W.capiEnvia(M.env, F(5), 'compra', 3000, 1);
  T('3 B836 = 0: como antes, só a Compra', r === 'ok' && M.nomes() === 'C5' && M.S.etq.length === 1 && M.cnt('b836_lead') === 0, [r, M.nomes(), M.S.etq]); }

// ───── 4. o Lead não pode atrapalhar a Compra ─────
{ AGORA += 10 * MIN; const M = mundo({ recusa: e => e.nome === 'LeadSubmitted' }); M.clique(6); const r = await W.capiEnvia(M.env, F(6), 'compra', 3000, 1);
  T('4 a Meta recusou o Lead: a Compra segue e o registro diz', r === 'ok' && M.nomes() === 'C6' && /B836: o Lead que faltava antes da Compra não saiu \(erro 400\) — a Compra segue/.test(M.reg()) && M.cnt('b836_lead') === 0, [r, M.nomes(), M.reg().slice(0, 400)]);
  T('4 o Lead recusado não fica marcado como enviado', !(await M.env.KV.get('capi_lead_' + F(6))));
  M.S.recusa = null; const r2 = await W.capiEnvia(M.env, F(6), 'assinatura', 3000, 80);
  T('4 na Compra seguinte (assinatura) o Lead que faltou sai', r2 === 'ok' && M.nomes() === 'C6 L6 C6' && M.cnt('b836_lead') === 1, [r2, M.nomes()]); }

// ───── 5. quem não recebe Compra também não ganha Lead por este caminho ─────
{ AGORA += 10 * MIN; const M = mundo(); const r = await W.capiEnvia(M.env, F(7), 'compra', 3000, 1);
  T('5 cliente que não veio de anúncio: nada', r === 'não veio de anúncio' && M.S.meta.length === 0 && M.S.etq.length === 0, [r]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(8, AD, 8 * DIA); const r = await W.capiEnvia(M.env, F(8), 'compra', 3000, 1);
  T('5 clique com mais de 7 dias: nada', /mais de 7 dias/.test(r) && M.S.meta.length === 0, [r]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(9, AD_MIN200); const r = await W.capiEnvia(M.env, F(9), 'compra', 150, 1);
  T('5 abaixo do mínimo da campanha: nada', /abaixo de R\$ 200/.test(r) && M.S.meta.length === 0, [r]); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(10); const r = await W.capiEnvia(M.env, F(10), 'lead', 3000, 0);
  T('5 o Lead normal continua igual (1 evento, sem Compra)', r === 'ok' && M.nomes() === 'L10' && M.cnt('b836_lead') === 0, [r, M.nomes()]); }

// ───── 6. aceite conferido depois (B834): Lead e Compra com a hora do aceite ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(11); M.troca(11, 2 * H); const tA = AGORA - 2 * H; const n = await M.roda();
  T('6 troca aceita há 2 h: Lead + Compra', n === 1 && M.nomes() === 'L11 C11', [n, M.nomes()]);
  T('6 a Compra leva a hora do aceite e o Lead 1 minuto antes', M.S.meta[1].hora === seg(tA) && M.S.meta[0].hora === seg(tA - MIN), M.S.meta.map(e => e.hora));
  T('6 marca do aceite igual à de antes', M.marca(11) && M.marca(11).r === 'ok' && !M.marca(11).l836, M.marca(11)); }

// ───── 7. reenvio só para completar o Lead de quem já recebeu a Compra ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); for (const n of [12, 13, 14]) { M.clique(n); M.troca(n, (15 - n) * H); }
  const n1 = await M.roda(); T('7 preparo (chave desligada): 3 Compras sem Lead', n1 === 3 && M.nomes() === 'C12 C13 C14', [n1, M.nomes()]);
  await M.env.KV.put('capi_lead_' + F(13), String(AGORA - H));   // o do meio já tinha Lead
  delete M.env.B836; AGORA += 6 * MIN; const n2 = await M.roda();
  T('7 volta normal com a chave ligada: aceite já marcado não é mexido', n2 === 0 && M.S.meta.length === 3, [n2, M.nomes()]);
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('capi_aceite_refaz', JSON.stringify({ dias: 2, lead: 1 }), AGORA + DIA);
  AGORA += MIN; const n3 = await M.roda();
  T('7 reenvio com "lead":1: só os Leads que faltavam, nenhuma Compra repetida', M.nomes() === 'C12 C13 C14 L12 L14' && M.cnt('capi_compra') === 3 && M.cnt('b836_lead') === 2, [n3, M.nomes()]);
  T('7 o Lead completado leva a hora do aceite menos 1 minuto', M.S.meta[3].hora === seg(M.marca(12).ta9 - MIN) && M.S.meta[4].hora === seg(M.marca(14).ta9 - MIN), [M.S.meta[3].hora, M.marca(12)]);
  T('7 as marcas guardam que o Lead foi visto e continuam "ok"', [12, 13, 14].every(n => M.marca(n).l836 === 1 && M.marca(n).r === 'ok'), [M.marca(12), M.marca(13)]);
  T('7 o pedido de reenvio some quando termina', M.kv('capi_aceite_refaz') === null && /REENVIO DOS ACEITES/.test(M.reg()), [M.kv('capi_aceite_refaz')]);
  AGORA += 6 * MIN; const n4 = await M.roda(); T('7 depois disso, nada de novo', n4 === 0 && M.S.meta.length === 5, [n4, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); M.clique(15); M.troca(15, 3 * H); await M.roda();
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('capi_aceite_refaz', JSON.stringify({ dias: 2, lead: 1 }), AGORA + DIA); AGORA += MIN; await M.roda();
  T('7 reenvio com "lead":1 e a chave desligada: nada', M.nomes() === 'C15' && !M.marca(15).l836, [M.nomes(), M.marca(15)]); }
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); M.clique(16); M.troca(16, 3 * H); await M.roda(); delete M.env.B836;
  db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('capi_aceite_refaz', JSON.stringify({ dias: 2 }), AGORA + DIA); AGORA += MIN; await M.roda();
  T('7 reenvio SEM "lead" (o de antes): aceite já marcado continua sem ser mexido', M.nomes() === 'C16', [M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); for (let n = 20; n < 50; n++) { M.clique(n, AD, 10 * H); M.troca(n, (60 - n) * 10 * MIN); }
  for (let i = 0; i < 6; i++) { await M.roda(); AGORA += 6 * MIN; } T('7 preparo: 30 Compras sem Lead', M.S.meta.length === 30 && M.S.meta.every(e => e.nome === 'Purchase'), [M.S.meta.length]);
  delete M.env.B836; db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('capi_aceite_refaz', JSON.stringify({ dias: 2, lead: 1 }), AGORA + DIA);
  let voltas = 0; while (M.kv('capi_aceite_refaz') !== null && voltas < 8) { AGORA += MIN; await M.roda(); voltas++; }
  T('7 30 clientes: o reenvio termina em poucas voltas, 30 Leads e nenhuma Compra a mais', voltas >= 2 && voltas <= 4 && M.S.meta.filter(e => e.nome === 'LeadSubmitted').length === 30 && M.S.meta.filter(e => e.nome === 'Purchase').length === 30, [voltas, M.S.meta.length]); }

console.log('B836: ' + ok + ' ok, ' + er + ' erro(s)'); process.exit(er ? 1 : 0);
