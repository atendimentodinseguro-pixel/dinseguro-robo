// Teste da B1097 — a proposta que a nuvem digita sozinha aos 30 minutos sem resposta do cliente não leva mais a Compra de R$ 1 da proposta digitada de R$ 10 mil ou mais (B1080). As outras digitações seguem iguais.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1097.mjs   (WORKER_SRC=/caminho/worker.js roda contra outro código)
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Telefones, propostas e valores inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 27, 21, 0, 0);
let AGORA = T0; const MIN = 60000, H = 3600000, DIA = 864e5;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(process.env.WORKER_SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ARQ = '/tmp/worker_b1097_teste_' + process.pid + '.mjs'; const TEM = /async function capiDigVarre1080\(/.test(SRC);
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER1097 = {') + '\nexport { capiNovo, capiEnvia, anuncioDeNovo831, META_ETQ_LEAD, META_ETQ_COMPRA' + (TEM ? ', capiDigVarre1080' : '') + ' };\n');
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

const FORA = (M, n) => { try { return JSON.parse(M.kv('fora1097:' + F(n)) || 'null'); } catch (e) { return null; } };
const RUIM = /PENDENTE|falhou|PAROU|sem resultado|n[ãa]o consegui|n[ãa]o deu|recusou|travou|erro ao|HTTP [45]\d\d/i;

// ───── 1. proposta digitada aos 30 minutos sem resposta: sem a Compra, anotada 1 vez ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(1); const ts = AGORA - 50 * MIN; M.dig(1, 20 * MIN, { tipo: '30min', tSim: ts });
  const n = await M.roda();
  T('1 proposta de R$ 25 mil digitada aos 30 minutos sem resposta: nenhum evento sai', n === 0 && M.vivos().length === 0, [n, M.vivos()]);
  T('1 fica anotada: marca, contador e linha no registro', !!FORA(M, 1) && FORA(M, 1).ts === ts && FORA(M, 1).v === 25100 && FORA(M, 1).ja === 0 && M.cnt('b1097_30min_fora') === 1 && /B1097: proposta de R\$ 25\.100,00 digitada aos 30 minutos sem resposta do cliente → fica sem a Compra de R\$ 1 da digitada \(B1080\)/.test(M.reg()), [FORA(M, 1), M.cnt('b1097_30min_fora'), M.reg().slice(0, 400)]);
  T('1 sem a marca da conferência (se o cliente aceitar depois, entra), sem etiqueta e sem contador de Compra', !M.marca(1) && M.cnt('capi_simulacao10k') === 0 && M.cnt('b1080_digitada') === 0 && !(await M.env.KV.get('capi_simulacao10k_' + F(1))) && M.S.etq.length === 0, [M.marca(1), M.S.etq]);
  AGORA += 6 * MIN; const n2 = await M.roda(); AGORA += 6 * MIN; const n3 = await M.roda();
  T('1 nas voltas seguintes não anota de novo', n2 === 0 && n3 === 0 && M.cnt('b1097_30min_fora') === 1 && (M.reg().match(/B1097: proposta/g) || []).length === 1 && M.vivos().length === 0, [n2, n3, M.cnt('b1097_30min_fora'), M.reg().slice(0, 400)]);
  T('1 a linha não parece falha para o engenheiro', !M.reg().split('\n').filter(l => /B1097/.test(l)).some(l => RUIM.test(l)), M.reg().slice(0, 400)); }

// ───── 2. as outras digitações seguem como na B1080 ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); for (const k of [10, 11, 12, 13]) M.clique(k);
  M.dig(10, 40 * MIN, { tipo: '30min' }); M.dig(11, 30 * MIN, { tipo: 'agente' }); M.dig(12, 20 * MIN, { tipo: 'refeito' }); M.dig(13, 10 * MIN, { tipo: 'aceite', banco: 'C6' });
  const n = await M.roda(); const E = M.vivos();
  T('2 a dos 30 minutos fica de fora; pedido do agente, refeita de aceite e aceite: 3 Compras, na ordem', n === 3 && E.map(e => e.clid).join() === 'CLIQUE-11,CLIQUE-12,CLIQUE-13' && E.every(e => e.etapa === 'simulacao10k' && e.valor === 1), [n, E]);
  T('2 o resumo da volta diz quantas ficaram de fora', /B1080 DIGITADAS: 4 proposta\(s\) de R\$ 10 mil ou mais de cliente de anúncio em 2 dia\(s\) · 3 ok · 1 dos 30 minutos sem resposta, de fora \(B1097\)/.test(M.reg()), M.reg().slice(0, 600));
  T('2 as 3 que saíram não levam o rótulo dos 30 minutos', !/30 min sem resposta\)/.test(M.reg()), M.reg().slice(0, 600)); }

// ───── 3. o cliente aceita depois: o pedido vira aceite e a Compra sai ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); M.clique(20); const ts = AGORA - 2 * H; M.dig(20, 60 * MIN, { tipo: '30min', tSim: ts });
  const n1 = await M.roda(); AGORA += 30 * MIN; M.dig(20, 5 * MIN, { tipo: 'aceite', tSim: ts, proposta: '9000020B' });
  const n2 = await M.roda(); const E = M.vivos();
  T('3 dos 30 minutos: de fora; o cliente aceitou e a proposta foi feita com o aceite: a Compra sai', n1 === 0 && n2 === 1 && E.length === 1 && E[0].clid === 'CLIQUE-20' && E[0].etapa === 'simulacao10k' && !!M.marca(20) && M.marca(20).r === 'ok', [n1, n2, E, M.marca(20)]);
  T('3 a anotação dos 30 minutos foi feita 1 vez só', M.cnt('b1097_30min_fora') === 1 && M.cnt('b1080_digitada') === 1, [M.cnt('b1097_30min_fora'), M.cnt('b1080_digitada')]); }

// ───── 4. o banco cancela a dos 30 minutos e a nuvem refaz: continua de fora ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); M.clique(30); const ts = AGORA - 170 * MIN; M.dig(30, 2 * H, { tipo: '30min', tSim: ts });
  await M.roda(); AGORA += 60 * MIN; M.dig(30, 10 * MIN, { tipo: 'refeito', tSim: ts, banco: 'C6', proposta: '9000030B' });
  const n = await M.roda(); AGORA += 6 * MIN; const n2 = await M.roda();
  T('4 a proposta refeita de uma dos 30 minutos (mesma simulação) também fica de fora, sem anotar de novo', n === 0 && n2 === 0 && M.vivos().length === 0 && M.cnt('b1097_30min_fora') === 1 && !M.marca(30) && (M.reg().match(/B1097: proposta/g) || []).length === 1, [n, n2, M.vivos(), M.cnt('b1097_30min_fora')]); }

// ───── 5. refeita de OUTRA simulação não herda os 30 minutos ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); M.clique(40, 5 * H); M.dig(40, 4 * H, { tipo: '30min', tSim: AGORA - 270 * MIN });
  await M.roda(); AGORA += 60 * MIN; M.dig(40, 10 * MIN, { tipo: 'refeito', tSim: AGORA - 40 * MIN, proposta: '9000040B' });
  const n = await M.roda();
  T('5 o cliente simulou de novo e essa proposta foi refeita: a hora da simulação é outra e a Compra sai', n === 1 && M.vivos().length === 1 && M.vivos()[0].clid === 'CLIQUE-40', [n, M.vivos()]); }

// ───── 6. chave de desligar ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B1097: '0', B836: '0' } }); M.clique(50); M.dig(50, 20 * MIN, { tipo: '30min' }); const n = await M.roda();
  T('6 com B1097 = 0 volta ao que a B1080 fazia: a dos 30 minutos leva a Compra, com o rótulo', n === 1 && M.vivos().length === 1 && /B1080 proposta digitada de R\$ 10 mil ou mais \(30 min sem resposta\) · simulacao10k/.test(M.reg()) && M.cnt('b1097_30min_fora') === 0 && !FORA(M, 50) && !/B1097/.test(M.reg()), [n, M.vivos(), M.reg().slice(0, 400)]); }

// ───── 7. as dos 30 minutos que já não entravam não são anotadas ─────
{ AGORA += 10 * MIN; const M = mundo();
  M.clique(60); M.dig(60, 20 * MIN, { tipo: '30min', libReal: '9.900,00', lib: '9.900,00' });        // abaixo de R$ 10 mil
  M.dig(61, 20 * MIN, { tipo: '30min' });                                                            // não veio de anúncio
  M.clique(62, 10 * MIN); M.dig(62, 30 * MIN, { tipo: '30min' });                                    // digitada antes do clique
  M.clique(63); M.dig(63, 20 * MIN, { tipo: '30min', tLink: 0 });                                    // sem link
  M.clique(64); M.dig(64, 20 * MIN, { tipo: '30min', tabela: 'REFIN INSS' });                        // refinanciamento
  M.clique(65); M.dig(65, 20 * MIN, { tipo: '30min', proposta: '' });                                // o banco não gravou
  M.clique(66); M.dig(66, 20 * MIN, { tipo: '30min', semMargem: 1 });                                // pedido marcado como sem margem
  const n = await M.roda();
  T('7 abaixo de R$ 10 mil, sem anúncio, antes do clique, sem link, refinanciamento, sem proposta e sem margem: nada anotado', n === 0 && M.vivos().length === 0 && M.cnt('b1097_30min_fora') === 0 && !/B1097/.test(M.reg()) && [60, 61, 62, 63, 64, 65, 66].every(k => !FORA(M, k)), [n, M.cnt('b1097_30min_fora'), M.reg().slice(0, 300)]); }

// ───── 8. quem já tinha recebido a Compra na simulação (antes da B1080) ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(70); await M.env.KV.put('capi_simulacao10k_' + F(70), String(AGORA - DIA)); M.dig(70, 20 * MIN, { tipo: '30min' });
  const n = await M.roda(); AGORA += 6 * MIN; const n2 = await M.roda();
  T('8 fica de fora sem contar como Compra evitada e sem linha no registro', n === 0 && n2 === 0 && M.vivos().length === 0 && M.cnt('b1097_30min_fora') === 0 && !!FORA(M, 70) && FORA(M, 70).ja === 1 && !/B1097: proposta/.test(M.reg()), [n, FORA(M, 70), M.cnt('b1097_30min_fora')]); }

// ───── 9. as dos 30 minutos não gastam a vez das outras na volta ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); for (let k = 80; k < 90; k++) M.clique(k);
  for (let k = 80; k < 83; k++) M.dig(k, (100 - k) * MIN, { tipo: '30min' }); for (let k = 83; k < 90; k++) M.dig(k, (100 - k) * MIN);
  const n1 = await M.roda(); AGORA += 6 * MIN; const n2 = await M.roda(); AGORA += 6 * MIN; const n3 = await M.roda();
  T('9 3 dos 30 minutos e 7 aceites: 6 Compras na 1ª volta, 1 na 2ª, nenhuma na 3ª', n1 === 6 && n2 === 1 && n3 === 0 && M.vivos().length === 7 && M.cnt('b1097_30min_fora') === 3, [n1, n2, n3, M.vivos().length, M.cnt('b1097_30min_fora')]);
  T('9 nenhuma das 3 dos 30 minutos saiu', !M.vivos().some(e => ['CLIQUE-80', 'CLIQUE-81', 'CLIQUE-82'].includes(e.clid)), M.vivos().map(e => e.clid)); }

// ───── 10. reenvio à mão (capi_dig_refaz) ─────
{ AGORA += 10 * MIN; const M = mundo({ env: { B836: '0' } }); M.clique(95); M.clique(96); M.dig(95, 20 * MIN, { tipo: '30min' }); M.dig(96, 15 * MIN); M.kvPoe('capi_dig_refaz', { dias: 3 });
  const n = await M.roda();
  T('10 no reenvio à mão a dos 30 minutos também fica de fora', n === 1 && M.vivos().length === 1 && M.vivos()[0].clid === 'CLIQUE-96' && M.cnt('b1097_30min_fora') === 1, [n, M.vivos()]); }

// ───── 11. pedido sem a hora da simulação ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(97); M.dig(97, 20 * MIN, { tipo: '30min' });
  await M.roda(); AGORA += 6 * MIN; await M.roda(); AGORA += 30 * MIN; M.dig(97, 5 * MIN, { tipo: 'refeito', proposta: '9000097B' }); const n = await M.roda();
  T('11 dos 30 minutos sem a hora da simulação: de fora e anotada 1 vez', M.cnt('b1097_30min_fora') === 1 && !!FORA(M, 97) && FORA(M, 97).ts === 0, [M.cnt('b1097_30min_fora'), FORA(M, 97)]);
  T('11 sem a hora da simulação não dá para ligar a refeita à dos 30 minutos: a refeita segue a B1080 (limite conhecido)', n === 1, [n, M.vivos()]); }

// ───── 12. telefone guardado sem o 9 ─────
{ AGORA += 10 * MIN; const M = mundo(); M.clique(98); M.dig(98, 20 * MIN, { tipo: '30min', fone: F12(98) }, { chave: F12(98) });
  const n = await M.roda();
  T('12 pedido guardado com o telefone sem o 9: achado e deixado de fora', n === 0 && M.vivos().length === 0 && M.cnt('b1097_30min_fora') === 1 && !!FORA(M, 98), [n, M.vivos(), FORA(M, 98)]); }

console.log('teste_b1097: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
