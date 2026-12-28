// Teste da B1080 — a Compra de R$ 1 da simulação de R$ 10 mil ou mais (B1046) deixa de sair na simulação e passa a sair quando a proposta é digitada no banco com R$ 10 mil ou mais (inclusive pelos 30 minutos sem resposta).
// uso: TZ=UTC node --no-warnings nuvem/teste_b1080.mjs   (WORKER_SRC=/caminho/worker.js roda contra outro código)
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Telefones, propostas e valores inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 27, 21, 0, 0);
let AGORA = T0; const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER_SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ARQ = '/tmp/worker_b1080_teste_' + process.pid + '.mjs'; const TEM = /async function capiDigVarre1080\(/.test(SRC);
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER1080 = {') + '\nexport { capiNovo, capiEnvia, anuncioDeNovo831, META_ETQ_LEAD, META_ETQ_COMPRA' + (TEM ? ', capiDigVarre1080' : '') + ' };\n');
const W = await import(ARQ); try { fs.unlinkSync(ARQ); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const SID686 = '73955cbc-353c-4b8a-85dd-c5b3c6972751';
const F = n => '5511970008' + String(n).padStart(3, '0');            // 13 dígitos (como a tabela anuncio guarda)
const F12 = n => F(n).slice(0, 4) + F(n).slice(5);                    // o mesmo telefone sem o 9
const AD = '120250000000000029';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE anuncio (fone TEXT PRIMARY KEY, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', META_CAPI_TOKEN: 'tk', META_DS_990407517225974: 'DS686', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { meta: [], etq: [], recusa: o.recusa || null };
  globalThis.fetch = async (url, op) => { const u = String(url); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/graph\.facebook\.com/.test(u)) { if (!/\/events/.test(u)) return R({}); const ev = (b.data || [])[0] || {}; const reg = { nome: ev.event_name, valor: (ev.custom_data || {}).value, etapa: (ev.custom_data || {}).content_name, clid: (ev.user_data || {}).ctwa_clid, hora: ev.event_time };
      if (S.recusa && S.recusa(reg)) { S.meta.push(Object.assign({ recusado: 1 }, reg)); return R({ error: { message: 'Invalid parameter' } }, 400); } S.meta.push(reg); return R({ events_received: 1 }); }
    if (/vincular_etiquetas/.test(u)) { for (const id of (b.labels_to_add || [])) S.etq.push(String(id)); return R({ ok: true }); }
    if (/zapresponder/.test(u)) return R({ ok: true, conversations: [], contacts: [] });
    return R({ data: [], meta: {} }); };
  const kvPoe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 30 * DIA));
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  if (!o.semIni) kvPoe('dig1080_ini', String(AGORA - 30 * DIA), 3650 * DIA);   // a conferência já rodava há 30 dias (o começo "daqui para a frente" tem teste próprio, no item 6)
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:anuncio', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const clique = (n, atras, clid) => db.prepare('INSERT OR REPLACE INTO anuncio (fone, t, v) VALUES (?, ?, ?)').run(F(n), AGORA - (atras == null ? 3 * H : atras), JSON.stringify({ sid: SID686, conv: 'c', source_id: AD, ctwa_clid: clid || ('CLIQUE-' + n), headline: 'x' }));
  const pedido = (n, x = {}, o2 = {}) => { const P = Object.assign({ fone: F(n), cpf: '0000000' + String(1000 + n), st: 'sim', marg: 480.5, lib: '25.100,00' }, x); db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(o2.chave || P.fone, P.st, o2.t == null ? AGORA + 5 * MIN : o2.t, JSON.stringify(P)); return P; };
  // proposta de empréstimo novo digitada pela nuvem há "atras", gravada no banco e com o link mandado 2 min depois
  const dig = (n, atras, x = {}, o2 = {}) => pedido(n, Object.assign({ st: 'feito', tipo: 'aceite', banco: 'FACTA', tabela: 'NOVO INSS NORMAL', proposta: '90000' + n, libReal: '25.100,00', tDig: AGORA - atras, tLink: AGORA - atras + 2 * MIN }, x), o2);
  const marca = n => { try { return JSON.parse(kv('dig1080:' + F(n)) || 'null'); } catch (e) { return null; } };
  const vivos = () => S.meta.filter(e => !e.recusado);
  const nomes = () => vivos().map(e => e.nome === 'LeadSubmitted' ? 'L' : 'C:' + e.etapa).join(' ');
  return { env, S, KVM, kv, kvPoe, cnt, reg, clique, pedido, dig, marca, vivos, nomes, roda: () => (TEM ? W.capiDigVarre1080(env) : Promise.resolve(-1)) };
}
const seg = t => Math.floor(t / 1000);
const P = (n, lib, x = {}) => Object.assign({ fone: F(n), marg: 480.5, lib }, x);

// ───── 1. simulação de R$ 10 mil ou mais: agora sai só o Lead ─────
{ const M = mundo(); M.clique(1); const r = await W.capiNovo(M.env, P(1, '25.100,00'), 'simulação');
  T('1 na simulação de R$ 25 mil sai só o Lead, sem valor', M.nomes() === 'L' && r === 'lead (sem valor) → ok', [r, M.nomes()]);
  T('1 nenhuma marca nem contador da Compra da simulação', !(await M.env.KV.get('capi_simulacao10k_' + F(1))) && M.cnt('capi_simulacao10k') === 0 && M.S.etq.join() === String(W.META_ETQ_LEAD), [M.S.etq, M.cnt('capi_simulacao10k')]);
  const r2 = await W.capiNovo(M.env, P(1, '25.100,00'), 'teste à mão');
  T('1 o teste à mão da fila também não manda mais a Compra pela simulação', M.nomes() === 'L' && !/B1046/.test(String(r2)), [r2, M.nomes()]); }

// ───── 2. proposta digitada, gravada e com link: sai a Compra ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(2); await W.capiNovo(M.env, P(2, '25.100,00'), 'simulação'); AGORA += 30 * MIN; M.dig(2, 10 * MIN); const tD = AGORA - 10 * MIN; const n = await M.roda(); const E = M.vivos();
  T('2 cliente aceitou, proposta de R$ 25 mil gravada e link mandado: 1 Compra de R$ 1', n === 1 && M.nomes() === 'L C:simulacao10k' && E[1].nome === 'Purchase' && E[1].valor === 1 && E[1].clid === 'CLIQUE-2', [n, M.nomes(), E]);
  T('2 a hora do evento é a hora da digitação', E[1].hora === seg(tD), [E[1] && E[1].hora, seg(tD)]);
  T('2 etiqueta Meta Compra, contadores e marca', M.S.etq.join() === [W.META_ETQ_LEAD, W.META_ETQ_COMPRA].join() && M.cnt('capi_simulacao10k') === 1 && M.cnt('b1080_digitada') === 1 && M.marca(2) && M.marca(2).r === 'ok' && M.marca(2).td === tD && M.marca(2).v === 25100 && !!(await M.env.KV.get('capi_simulacao10k_' + F(2))), [M.S.etq, M.cnt('capi_simulacao10k'), M.cnt('b1080_digitada'), M.marca(2)]);
  T('2 o registro diz de onde veio a Compra', /Meta Purchase enviado \(B1080 proposta digitada de R\$ 10 mil ou mais · simulacao10k · valor R\$ 1,00, empréstimo de R\$ 25\.100,00, anúncio /.test(M.reg()) && /B1080 DIGITADAS: 1 proposta\(s\) de R\$ 10 mil ou mais de cliente de anúncio em 2 dia\(s\) · 1 ok/.test(M.reg()), M.reg().slice(0, 700));
  T('2 as linhas do registro não viram falha para o engenheiro', !M.reg().split('\n').filter(l => /B1080/.test(l)).some(l => /PENDENTE|falhou|PAROU|sem resultado|n[ãa]o consegui|n[ãa]o deu|recusou|travou|erro ao|HTTP [45]\d\d/i.test(l)), M.reg().slice(0, 400));
  T('2 antes de 5 min a conferência nem olha', (await M.roda()) === 0 && M.vivos().length === 2);
  AGORA += 6 * MIN; T('2 na volta seguinte não manda de novo', (await M.roda()) === 0 && M.vivos().length === 2 && M.cnt('capi_simulacao10k') === 1); }
{ AGORA += 10 * MIN; const M = mundo(); M.clique(3); M.dig(3, 10 * MIN); const n = await M.roda();
  T('2 cliente sem o Lead ainda: o Lead sai junto, antes da Compra (B836)', n === 1 && M.nomes() === 'L C:simulacao10k', [n, M.nomes()]); }

// ───── 3. vale para todo tipo de digitação, inclusive os 30 minutos ─────
// (27/12 noite: a B1097 tirou a proposta dos 30 minutos desta Compra; este caso roda com B1097 = 0 e confere que a chave devolve o que a B1080 fazia. A regra nova está em teste_b1097.mjs)
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0', B1097: '0' } }); for (const k of [10, 11, 12, 13]) M.clique(k);
  M.dig(10, 40 * MIN, { tipo: '30min' }); M.dig(11, 30 * MIN, { tipo: 'agente' }); M.dig(12, 20 * MIN, { tipo: 'refeito' }); M.dig(13, 10 * MIN, { tipo: 'aceite', banco: 'C6' });
  const n = await M.roda(); const E = M.vivos();
  T('3 30 minutos sem resposta, pedido do agente, refeita e aceite: 4 Compras, na ordem das digitações', n === 4 && E.map(e => e.clid).join() === 'CLIQUE-10,CLIQUE-11,CLIQUE-12,CLIQUE-13' && E.every(e => e.etapa === 'simulacao10k' && e.valor === 1), [n, E]);
  T('3 o registro marca a que veio dos 30 minutos', /B1080 proposta digitada de R\$ 10 mil ou mais \(30 min sem resposta\) · simulacao10k/.test(M.reg()), M.reg().slice(0, 500)); }

// ───── 4. vale o valor do banco, não o da simulação ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); for (const k of [20, 21, 22, 23]) M.clique(k);
  M.dig(20, 40 * MIN, { lib: '25.100,00', libReal: '5.000,00' });        // simulou 25 mil, o banco deu 5 mil: não entra
  M.dig(21, 30 * MIN, { lib: '8.000,00', libReal: '10.400,00' });        // simulou 8 mil, o banco deu 10,4 mil: entra
  M.dig(22, 20 * MIN, { lib: '9.000,00', libReal: 12000.5 });            // valor do banco guardado como número
  M.dig(23, 10 * MIN, { lib: '10.000,00', libReal: '' });                // sem valor do banco guardado: vale o do pedido (R$ 10 mil exatos)
  const n = await M.roda(); const E = M.vivos();
  T('4 simulou 25 mil e o banco deu 5 mil: não entra; banco deu 10 mil ou mais: entra', n === 3 && E.map(e => e.clid).join() === 'CLIQUE-21,CLIQUE-22,CLIQUE-23' && !M.marca(20), [n, E.map(e => e.clid), M.marca(20)]);
  T('4 o registro leva o valor do banco', /empréstimo de R\$ 10\.400,00/.test(M.reg()) && /empréstimo de R\$ 12\.000,50/.test(M.reg()), M.reg().slice(0, 600)); }

// ───── 5. o que não entra ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); for (const k of [30, 31, 32, 33, 34, 35, 36, 37, 38, 41, 42]) M.clique(k);
  M.dig(30, 30 * MIN, { proposta: '' });                                  // o banco ainda não gravou (sem número de proposta)
  M.dig(31, 30 * MIN, { tLink: 0 });                                      // gravou, mas o link não saiu (por exemplo: o extrato não cobre a parcela, B550)
  M.dig(32, 5 * MIN, { tLink: AGORA - 3 * H });                           // proposta refeita agora; o link que existe é o da proposta antiga
  M.dig(33, 30 * MIN, { semMargem: 1 });                                  // marcado como sem margem
  M.dig(34, 30 * MIN, { teste: 1 });                                      // pedido de teste
  M.dig(35, 30 * MIN, { tabela: 'REFIN FACTA' }); M.dig(36, 30 * MIN, { tabela: 'PORTABILIDADE C6' }); M.dig(37, 30 * MIN, { tabela: 'AUMENTO SALARIAL' });   // não é empréstimo novo
  M.dig(38, 30 * MIN, { libReal: '9.999,99' });                           // abaixo de R$ 10 mil
  M.dig(39, 30 * MIN);                                                    // não veio de anúncio (sem clique)
  M.clique(40, 10 * MIN); M.dig(40, 2 * H);                               // digitou ANTES de clicar no anúncio
  M.dig(41, 3 * DIA, {}, { t: AGORA });                                   // digitada há mais de 2 dias
  M.pedido(42, { st: 'sim', lib: '30.000,00' });                          // só simulou
  const n = await M.roda();
  T('5 nada disso manda a Compra', n === 0 && M.S.meta.length === 0, [n, M.S.meta]);
  T('5 e nada fica marcado', [30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42].every(k => !M.marca(k))); }
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); M.clique(43, 8 * DIA); M.dig(43, 30 * MIN); M.clique(44); M.dig(44, 30 * MIN, { marg: 0 }); const n = await M.roda();
  T('5 clique com mais de 7 dias não entra; pedido sem a margem guardada entra (a proposta gravada é a prova)', n === 1 && M.vivos().map(e => e.clid).join() === 'CLIQUE-44', [n, M.S.meta]); }

// ───── 6. só vale daqui para a frente; olhar para trás só à mão ─────
{ AGORA += 10 * MIN; const M = mundo({ semIni: 1, env: { B836: '0' } }); M.clique(50); M.clique(51); M.dig(50, 60 * MIN);   // digitada 1 h ANTES de a conferência existir
  const n1 = await M.roda();
  T('6 primeira volta da conferência: guarda a hora de começo e não manda nada do que foi digitado antes', n1 === 0 && M.S.meta.length === 0 && +M.kv('dig1080_ini') === AGORA && !M.marca(50), [n1, M.S.meta, M.kv('dig1080_ini')]);
  AGORA += 30 * MIN; M.dig(51, 10 * MIN); const n2 = await M.roda();
  T('6 digitada depois do começo: sai; a de antes continua de fora', n2 === 1 && M.vivos().map(e => e.clid).join() === 'CLIQUE-51' && !M.marca(50), [n2, M.S.meta]);
  AGORA += 6 * MIN; M.kvPoe('capi_dig_refaz', { dias: 2 }, DIA); const n3 = await M.roda();
  T('6 pedido à mão para olhar 2 dias para trás (capi_dig_refaz): a de antes sai, com a hora da digitação dela', n3 === 1 && M.vivos().map(e => e.clid).join() === 'CLIQUE-51,CLIQUE-50' && M.vivos()[1].hora === seg(AGORA - 96 * MIN) && !M.kv('capi_dig_refaz') && /B1080 REENVIO DAS DIGITADAS \(2 dia\(s\)\) terminou/.test(M.reg()), [n3, M.S.meta, seg(AGORA - 96 * MIN), M.kv('capi_dig_refaz')]); }

// ───── 7. quem já recebeu a Compra na simulação não recebe de novo ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); M.clique(60); M.clique(61); M.dig(60, 20 * MIN); M.dig(61, 10 * MIN);
  await M.env.KV.put('capi_simulacao10k_' + F(60), String(AGORA - 5 * H));       // marca de quando saía na simulação
  await M.env.KV.put('capi_simulacao10k_' + F12(61), String(AGORA - 5 * H));     // marca guardada com o telefone sem o 9
  const n = await M.roda();
  T('7 já recebeu na simulação (marca com ou sem o 9): não manda de novo e marca "já enviado"', n === 0 && M.S.meta.length === 0 && M.marca(60).r === 'já enviado' && M.marca(61).r === 'já enviado' && M.cnt('b1080_digitada') === 0, [n, M.S.meta, M.marca(60), M.marca(61)]); }

// ───── 8. chaves ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B1080: '0', B836: '0' } }); M.clique(70); const r = await W.capiNovo(M.env, P(70, '25.100,00'), 'simulação'); M.clique(71); M.dig(71, 10 * MIN); const n = await M.roda();
  T('8 B1080 = 0: volta a sair na simulação (B1046 como era) e a conferência das digitadas não manda nada', M.nomes() === 'L C:simulacao10k' && /B1046\) → ok$/.test(String(r)) && (n === 0 || n === -1) && M.vivos().every(e => e.clid === 'CLIQUE-70') && !M.marca(71), [r, n, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo({ env: { B1046: '0', B836: '0' } }); M.clique(72); const r = await W.capiNovo(M.env, P(72, '25.100,00'), 'simulação'); M.clique(73); M.dig(73, 10 * MIN); const n = await M.roda();
  T('8 B1046 = 0: nem na simulação, nem na digitação', M.nomes() === 'L' && (n === 0 || n === -1) && !M.marca(73), [r, n, M.nomes()]); }
{ AGORA += 10 * MIN; const M = mundo({ env: { META_CAPI: '0' } }); M.clique(74); M.dig(74, 10 * MIN); const n = await M.roda();
  T('8 envio à Meta desligado: nada', (n === 0 || n === -1) && M.S.meta.length === 0 && !M.marca(74), [n, M.S.meta]); }

// ───── 9. valor mínimo e valor do evento pelas variáveis ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B1046_MIN: '20000', B1046_VALOR: '3', B836: '0' } }); M.clique(80); M.clique(81); M.dig(80, 20 * MIN, { libReal: '15.000,00' }); M.dig(81, 10 * MIN, { libReal: '25.100,00' }); const n = await M.roda();
  T('9 mínimo de R$ 20 mil e evento de R$ 3 pelas variáveis', n === 1 && M.vivos().length === 1 && M.vivos()[0].clid === 'CLIQUE-81' && M.vivos()[0].valor === 3, [n, M.S.meta]); }

// ───── 10. a Meta recusou: sem marca, tenta de novo na volta seguinte ─────
{ AGORA += 10 * MIN; const M = mundo({ recusa: e => e.nome === 'Purchase', env: { B836: '0' } }); M.clique(90); M.dig(90, 10 * MIN); await M.roda();
  T('10 a Meta recusou: sem marca da conferência, sem a marca de "já enviado" e sem contador', !M.marca(90) && !(await M.env.KV.get('capi_simulacao10k_' + F(90))) && M.cnt('capi_simulacao10k') === 0 && M.cnt('b1080_digitada') === 0, [M.marca(90), M.S.meta]);
  M.S.recusa = null; AGORA += 6 * MIN; const n = await M.roda();
  T('10 na volta seguinte, com a Meta aceitando, a Compra sai', n === 1 && M.marca(90).r === 'ok' && M.vivos().length === 1, [n, M.S.meta, M.marca(90)]); }

// ───── 11. clique novo no anúncio (B831) ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); M.clique(100); M.dig(100, 10 * MIN); await M.roda();
  AGORA += 1 * DIA; await W.anuncioDeNovo831(M.env, F(100), { sessionId: SID686, conversationId: 'c2' }, { ctwa_clid: 'CLIQUE-NOVO-100', source_id: AD, headline: 'x' });
  const n1 = await M.roda();
  T('11 clique novo: a proposta digitada ANTES dele não vale para o clique novo', n1 === 0 && M.vivos().length === 1 && !(await M.env.KV.get('capi_simulacao10k_' + F(100))), [n1, M.S.meta]);
  AGORA += 2 * H; M.dig(100, 10 * MIN, { proposta: '9000100B' }); const n2 = await M.roda(); const E = M.vivos();
  T('11 proposta nova digitada depois do clique novo: a Compra sai de novo, com o clique novo', n2 === 1 && E.length === 2 && E[1].clid === 'CLIQUE-NOVO-100' && E[1].etapa === 'simulacao10k', [n2, E]); }

// ───── 12. limite por volta ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); for (let k = 110; k < 119; k++) { M.clique(k); M.dig(k, (130 - k) * MIN); }
  const n1 = await M.roda();
  T('12 9 propostas: 6 na primeira volta e o registro avisa das 3 que ficaram', n1 === 6 && M.vivos().length === 6 && /B1080 DIGITADAS: 9 proposta\(s\) de R\$ 10 mil ou mais de cliente de anúncio em 2 dia\(s\) · 6 ok · 3 para a próxima volta/.test(M.reg()), [n1, M.vivos().length, M.reg().split('\n').filter(l => /DIGITADAS/.test(l))]);
  AGORA += 6 * MIN; const n2 = await M.roda();
  T('12 as 3 saem na volta seguinte, sem repetir ninguém', n2 === 3 && M.vivos().length === 9 && new Set(M.vivos().map(e => e.clid)).size === 9, [n2, M.vivos().length]); }

// ───── 13. proposta que voltou do robô (sem a hora da digitação) e telefone guardado sem o 9 ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); M.clique(120); M.clique(121);
  M.dig(120, 0, { tDig: 0, tLink: AGORA - 15 * MIN, banco: 'DAYCOVAL', tipo: '' });                 // digitada pelo robô e devolvida ao pedido: só tem a hora do link
  M.dig(121, 10 * MIN, { fone: F12(121) }, { chave: F12(121) });                                      // pedido guardado com o telefone sem o 9
  const n = await M.roda(); const E = M.vivos();
  T('13 sem a hora da digitação vale a hora do link; telefone sem o 9 é achado', n === 2 && E.map(e => e.clid).join() === 'CLIQUE-120,CLIQUE-121' && E[0].hora === seg(AGORA - 15 * MIN), [n, E, seg(AGORA - 15 * MIN)]); }

console.log('teste_b1080: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
