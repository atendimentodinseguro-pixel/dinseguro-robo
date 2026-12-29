// Teste do B837 — a evolução da proposta e o radar da cobrança não decidem mais a fase com leitura pela metade:
// quando a leitura das OBSERVAÇÕES do banco no New Corban falha (limite de requisições / pausa B822), a volta não decide nada.
// uso: TZ=UTC node --no-warnings nuvem/teste_b837.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 18, 0, 0);   // quarta 23/12/2026, 15:00 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b837_teste.mjs', SRC.replace('export default {', 'const WORKER837 = {') + '\nexport { evoUm, anuWaVarre };\n');
const W = await import('/tmp/worker_b837_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

const LIMITE = 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.';
const MIN = 60000, H = 3600000, DIA = 86400000;
const AUT = 'INCONSISTENCIA DATAPREV - AUTORIZADO', B266 = '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO', ANU = 'AGUARDANDO ANUÊNCIA DO CLIENTE';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)");
const iso = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
// o.status / o.tStatus = status da ficha e a data dele; o.obs = observações do banco [{ t, tx }]; o.obsFalha = 429 | 500 | 0 (pode mudar durante o teste em S.obsFalha)
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 };   // B822: cada cenário começa sem pausa de leitura do New Corban
  AGORA = T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ B1227: '0' /* o texto e o prazo novos da marca do dia estão no teste_b1227 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], pedidos: [], ids: o.ids || [77], obsFalha: o.obsFalha || 0, status: o.status || AUT, tStatus: o.tStatus || (T0 - 6 * DIA), obs: o.obs || [{ t: T0 - 8 * H, tx: B266 }], stage: o.stage || 'in_progress', produto: o.produto || 'Novo', banco: o.banco || 'FACTA' };
  const fone = id => '55119' + String(70000000 + id);
  const detalhe = id => ({ id, stage: S.stage, customer: { name: 'Cliente Teste ' + id, cpf: '000000008' + String(id).padStart(2, '0'), phones: [{ area_code: '11', number: '9' + String(70000000 + id) }] }, proposal: { bank: { name: S.banco }, product: { name: S.produto }, released_amount: 1500 }, dates: {}, bank_reference: { proposal_number: '1250' + String(10000 + id), bank_status: 'ANDAMENTO', bank_status_description: S.status, status_date: iso(S.tStatus) } });
  const lista = () => S.ids.map(id => { const d = detalhe(id); return { id, stage: d.stage, customer: { name: d.customer.name }, proposal: d.proposal, bank_reference: { proposal_number: d.bank_reference.proposal_number } }; });
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) {
      if (/\/api\/v2\/conversations\/chatId\//.test(u)) return R({}, 404);
      if (m === 'POST') { let b = {}; try { b = JSON.parse(op.body || '{}'); } catch (e) {} S.envios.push({ para: b.number, texto: String(b.message || b.url || b.type || '') }); return R({ ok: true }); }
      return R({});
    }
    if (/newcorban/.test(u)) {
      if (/\/proposals\/(\d+)\/observations/.test(u)) { if (S.obsFalha) return S.obsFalha === 429 ? R({ message: LIMITE }, 429) : R({}, S.obsFalha); return R({ data: S.obs.map(x => ({ text: x.tx, source: 'API', created_at: new DataReal(x.t).toISOString() })) }); }
      let mm; if ((mm = u.match(/\/proposals\/(\d+)$/))) return S.ids.includes(+mm[1]) ? R({ data: detalhe(+mm[1]) }) : R({}, 404);
      if (/\/proposals\?per_page=200/.test(u)) return R({ data: lista(), meta: {} });
      return R({ data: [], meta: {} });
    }
    return R({});
  };
  const linha = k => db.prepare('SELECT v, exp FROM kv WHERE k = ?').get(k) || null; const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 30 * DIA));
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const evos = () => reg().filter(l => /EVOLUÇÃO .*→ agente chamado/.test(l));   // cada linha = 1 chamada do agente pela evolução
  const fase = id => { const r = linha('evo_' + id); return r ? String(r.v).split('|')[0] : ''; };
  const falhas = () => db.prepare('SELECT linha FROM falhas').all().map(x => x.linha);
  const fila = () => { try { return JSON.parse((linha('wa_ord') || { v: '[]' }).v || '[]'); } catch (e) { return []; } };
  const marca = id => linha('anuwa_' + id + '_2026-12-23') || linha('anuwa_' + id + '_2026-12-23_d') || linha('anuwa_' + id + '_2026-12-23_a');   // B905 (pronta, ainda não publicada): a marca do dia passa a ser por fase (_d desbloqueio, _a anuência)
  return { env, S, linha, poe, cnt, reg, evos, fase, falhas, fila, marca, fone };
}
const anda = min => { AGORA += min * MIN; globalThis.__nc822 = { t: 0, n: 0 }; };   // cada volta do cron começa sem pausa herdada

// ---------- 0. leitura inteira: como sempre ----------
{ const M = mundo(); await W.evoUm(M.env, 77);
  T('leitura inteira: vale o retorno mais novo (266 de hoje nas observações) → fase desbloqueio', M.fase(77) === 'desbloqueio', M.linha('evo_77'));
  T('o agente é chamado 1 vez para o desbloqueio', M.evos().length === 1 && /desbloqueio/.test(M.evos()[0]), M.reg());
  anda(5); await W.evoUm(M.env, 77);
  T('volta seguinte igual: não chama de novo', M.evos().length === 1 && M.cnt('b837_semobs') === 0, M.reg()); }

// ---------- 1. o caso de 23/12: a leitura das observações falha no meio ----------
{ const M = mundo(); await W.evoUm(M.env, 77); const antes = M.linha('evo_77').v;
  anda(5); M.S.obsFalha = 429; await W.evoUm(M.env, 77);
  T('observações com "limite de requisições": a fase guardada NÃO muda', M.linha('evo_77').v === antes && M.fase(77) === 'desbloqueio', M.linha('evo_77'));
  T('e o agente NÃO é chamado com "aprovado"', M.evos().length === 1 && !M.evos().some(l => /aprovado/.test(l)), M.evos());
  T('conta a volta sem observações', M.cnt('b837_semobs') === 1 && JSON.parse(M.linha('evo837_77').v).n === 1, M.linha('evo837_77'));
  T('1 volta só não vira falha para o engenheiro', M.falhas().length === 0, M.falhas());
  anda(5); M.S.obsFalha = 0; await W.evoUm(M.env, 77);
  T('na volta seguinte, com a leitura inteira: continua desbloqueio, sem chamada nova', M.fase(77) === 'desbloqueio' && M.evos().length === 1, M.evos());
  anda(5); M.S.obsFalha = 500; await W.evoUm(M.env, 77);
  T('erro 500 nas observações: mesma coisa', M.linha('evo_77').v === antes && M.evos().length === 1 && M.cnt('b837_semobs') === 2, M.evos()); }

// ---------- 2. chave desligada: o defeito antigo ----------
{ const M = mundo({ env: { B837: '0' } }); await W.evoUm(M.env, 77);
  anda(5); M.S.obsFalha = 429; await W.evoUm(M.env, 77);
  T('B837 = 0 → o defeito: sem as observações a fase vira "aprovado" (status antigo da ficha)', M.fase(77) === 'aprovado' && String(M.linha('evo_77').v).split('|')[1] === String(M.S.tStatus), M.linha('evo_77'));
  T('B837 = 0 → e o agente é chamado para dar o retorno de aprovado', M.evos().length === 2 && /aprovado/.test(M.evos()[1]), M.evos());
  anda(5); M.S.obsFalha = 0; await W.evoUm(M.env, 77);
  T('B837 = 0 → na volta seguinte volta para desbloqueio e chama o agente DE NOVO (o vai-e-vem)', M.fase(77) === 'desbloqueio' && M.evos().length === 3, M.evos());
  T('B837 = 0 → sem contador', M.cnt('b837_semobs') === 0); }

// ---------- 3. 6 voltas seguidas sem conseguir ler → 1 falha para o engenheiro ----------
{ const M = mundo(); await W.evoUm(M.env, 77); M.S.obsFalha = 429;
  for (let i = 0; i < 5; i++) { anda(5); await W.evoUm(M.env, 77); }
  T('5 voltas seguidas: ainda sem falha', M.falhas().length === 0 && JSON.parse(M.linha('evo837_77').v).n === 5, M.linha('evo837_77'));
  anda(5); await W.evoUm(M.env, 77);
  T('6ª volta seguida: 1 linha de falha, dizendo que nada foi decidido', M.falhas().length === 1 && /não consegui ler as observações do banco no New Corban 6 voltas seguidas/.test(M.falhas()[0]) && /B837/.test(M.falhas()[0]), M.falhas());
  for (let i = 0; i < 3; i++) { anda(5); await W.evoUm(M.env, 77); }
  T('7ª, 8ª e 9ª: não repete a falha', M.falhas().length === 1, M.falhas());
  T('durante tudo isso a fase não mudou e o agente não foi chamado de novo', M.fase(77) === 'desbloqueio' && M.evos().length === 1, M.evos());
  // outra proposta chegando à 6ª volta na mesma hora: não enche o registro
  M.S.ids = [77, 78]; for (let i = 0; i < 6; i++) { anda(5); await W.evoUm(M.env, 78); }
  T('outra proposta na 6ª volta dentro da mesma hora: sem 2ª linha (1 por hora)', M.falhas().length === 1, M.falhas());
  // falhas espaçadas não contam como seguidas
  const M2 = mundo(); await W.evoUm(M2.env, 77); M2.S.obsFalha = 429;
  for (let i = 0; i < 8; i++) { anda(20); await W.evoUm(M2.env, 77); }
  T('falhas espaçadas (20 min entre elas) não são "seguidas": sem falha', M2.falhas().length === 0 && JSON.parse(M2.linha('evo837_77').v).n === 1, M2.linha('evo837_77')); }

// ---------- 4. proposta vista pela 1ª vez com leitura pela metade: nada sai no escuro ----------
{ let M = mundo({ status: ANU, tStatus: T0 - 2 * H, obs: [{ t: T0 - 30 * MIN, tx: B266 }], obsFalha: 429 }); await W.evoUm(M.env, 77);
  T('status "aguardando anuência" e observações ilegíveis: não grava fase, não chama, não manda nada', !M.linha('evo_77') && M.evos().length === 0 && M.S.envios.length === 0 && !M.linha('anuauto2_77'), { e: M.linha('evo_77'), r: M.reg() });
  anda(5); M.S.obsFalha = 0; await W.evoUm(M.env, 77);
  T('com a leitura inteira, vale o 266 mais novo → desbloqueio (a anuência errada nunca saiu)', M.fase(77) === 'desbloqueio' && !M.linha('anuauto2_77') && M.evos().length === 1 && /desbloqueio/.test(M.evos()[0]), M.reg());
  M = mundo({ status: ANU, tStatus: T0 - 2 * H, obs: [{ t: T0 - 30 * MIN, tx: B266 }], obsFalha: 429, env: { B837: '0' } }); await W.evoUm(M.env, 77);
  T('B837 = 0 → o defeito: a fase "anuência" é gravada com dado pela metade', M.fase(77) === 'anuencia' && !!M.linha('anuauto2_77'), M.linha('evo_77')); }

// ---------- 5. o que não depende das observações continua igual ----------
{ let M = mundo({ banco: 'Banco Quali', status: 'CONTRATO PAGO', tStatus: T0 - 10 * MIN, obs: [], obsFalha: 429 }); await W.evoUm(M.env, 77);
  T('status PAGO na ficha (banco que avisa pelo status) com observações ilegíveis: o aviso de pago não é segurado', !!M.linha('pagoav_77') && M.cnt('b837_semobs') === 0, { p: M.linha('pagoav_77'), r: M.reg() });
  M = mundo({ obs: [] }); await W.evoUm(M.env, 77);
  T('observações lidas e VAZIAS (o banco não escreveu nada) não é falha de leitura: decide pelo status', M.cnt('b837_semobs') === 0 && !M.linha('evo837_77'), M.linha('evo837_77')); }

// ---------- 6. radar da cobrança diária (desbloqueio) ----------
{ const hora = Date.UTC(2026, 11, 23, 14, 0, 0); const prep = o => { const M = mundo(Object.assign({ obs: [{ t: hora - 5 * H, tx: B266 }] }, o)); AGORA = hora; M.poe('evo_77', 'desbloqueio|' + (hora - 5 * H), 20 * DIA); return M; };
  let M = prep(); await W.anuWaVarre(M.env); let k = M.marca(77);
  T('radar com leitura inteira: a cobrança do desbloqueio entra na fila', M.fila().length === 1 && /^DESBWA_77_/.test(M.fila()[0].h) && !!k && /^\d{13}$/.test(k.v), { f: M.fila(), k, r: M.reg() });
  M = prep({ obsFalha: 429 }); await W.anuWaVarre(M.env); k = M.marca(77);
  T('radar sem as observações: nada vai para a fila', M.fila().length === 0 && M.S.envios.length === 0, M.fila());
  T('NÃO marca "situação mudou" pelo dia: marca só 20 min como "New Corban sem resposta"', !!k && k.v === 'New Corban sem resposta' && k.exp - AGORA <= 20 * MIN && k.exp - AGORA > 15 * MIN && M.cnt('b837_radar') === 1, k);
  M.S.obsFalha = 0; anda(21); await W.anuWaVarre(M.env); k = M.marca(77);
  T('21 min depois, com a leitura inteira, a cobrança do dia SAI', M.fila().length === 1 && /^DESBWA_77_/.test(M.fila()[0].h) && /^\d{13}$/.test(k.v), { f: M.fila(), k });
  M = prep({ obsFalha: 429, env: { B837: '0' } }); await W.anuWaVarre(M.env); k = M.marca(77);
  T('B837 = 0 → o defeito: só com o status "AUTORIZADO" o radar conclui "situação mudou" e marca o DIA', !!k && k.v === 'situação mudou' && k.exp - AGORA > 20 * H && M.fila().length === 0, k);
  M.S.obsFalha = 0; anda(21); await W.anuWaVarre(M.env);
  T('B837 = 0 → mesmo com a leitura de volta, o cliente fica sem a cobrança do dia', M.fila().length === 0, M.fila()); }

console.log(`B837: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
