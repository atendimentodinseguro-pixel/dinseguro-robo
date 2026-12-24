// Teste do B819 — radar diário do desbloqueio e da anuência: leitura do New Corban que falha não descarta o dia ("sem tel"),
// orçamento de leituras por volta, e "janela aberta" volta a ser olhada em 2 h em vez de valer o dia inteiro.
// uso: TZ=UTC node --no-warnings nuvem/teste_b819.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
let AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b819_teste.mjs', SRC.replace('export default {', 'const WORKER819 = {') + '\nexport { anuWaVarre };\n');
const W = await import('/tmp/worker_b819_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };

const SID = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const LIMITE = 'Limite de requisições em janela curta atingido. Aguarde alguns instantes.';
const MIN = 60000, H = 3600000, DIA = 86400000;
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
const iso = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 };   // B822: cada cenário começa sem pausa de leitura do New Corban
  AGORA = Date.UTC(2026, 11, 23, 14, 0, 0);
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], pedidos: [], ids: o.ids || [88], falha: o.falha || {}, semFone: o.semFone || {}, conv: o.conv || null, msgs: o.msgs || [] };
  const fone = id => '55119' + String(70000000 + id);
  const lista = () => S.ids.map(id => ({ id, stage: 'in_progress', customer: { name: 'Cliente Teste ' + id }, proposal: { bank: { name: 'FACTA' }, product: { name: 'Portabilidade' } }, bank_reference: { proposal_number: '1250' + String(10000 + id) } }));
  const detalhe = id => ({ id, stage: 'in_progress', customer: { name: 'Cliente Teste ' + id, phones: S.semFone[id] ? [] : [{ area_code: '11', number: '9' + String(70000000 + id) }] }, proposal: { bank: { name: 'FACTA' }, product: { name: 'Portabilidade' } }, bank_reference: { proposal_number: '1250' + String(10000 + id), bank_status_description: '266 - BENEFICIO BLOQUEADO PELO BENEFICIARIO', status_date: iso(AGORA - 3 * H) } });
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/zapresponder/.test(u)) {
      if (/\/api\/v2\/conversations\/chatId\//.test(u)) return S.conv ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/api\/v2\/conversations\/[^/]+\/messages/.test(u)) return R({ messages: typeof S.msgs === 'function' ? S.msgs() : S.msgs });
      if (m === 'POST') { let b = {}; try { b = JSON.parse(op.body || '{}'); } catch (e) {} S.envios.push({ para: b.number, texto: String(b.message || b.url || b.type || '') }); return R({ ok: true }); }
      return R({});
    }
    if (/newcorban/.test(u)) {
      let mm; if ((mm = u.match(/\/proposals\/(\d+)\/observations/))) return R({ data: [] });
      if ((mm = u.match(/\/proposals\/(\d+)$/))) { if (S.falha[mm[1]]) return S.falha[mm[1]] === 429 ? R({ message: LIMITE }, 429) : R({}, S.falha[mm[1]]); return S.ids.includes(+mm[1]) ? R({ data: detalhe(+mm[1]) }) : R({}, 404); }
      if (/\/proposals\?per_page=200/.test(u)) return R({ data: lista(), meta: {} });
      return R({ data: [], meta: {} });
    }
    return R({});
  };
  const linha = k => db.prepare('SELECT v, exp FROM kv WHERE k = ?').get(k) || null; const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 30 * DIA));
  for (const id of S.ids) poe('evo_' + id, 'desbloqueio|' + (AGORA - 3 * H), 20 * DIA);
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]').join('\n'); } catch (e) { return ''; } };
  const fila = () => { try { return JSON.parse((linha('wa_ord') || { v: '[]' }).v || '[]'); } catch (e) { return []; } };
  const leu = id => S.pedidos.filter(p => new RegExp('/proposals/' + id + '$').test(p)).length;
  const marca = id => linha('anuwa_' + id + '_2026-12-23') || linha('anuwa_' + id + '_2026-12-23_d') || linha('anuwa_' + id + '_2026-12-23_a');   // B905 (pronta, ainda não publicada): a marca do dia passa a ser por fase (_d desbloqueio, _a anuência)
  return { env, S, linha, poe, cnt, reg, fila, leu, marca, fone };
}
const anda = min => { AGORA += min * MIN; };
const msg = (autor, minAtras, tx) => ({ autor, createdAt: new DataReal(AGORA - minAtras * MIN).toISOString(), mensagem: { mensagem: tx || 'oi' } });

// ---------- 0. tudo certo: como antes ----------
{ const M = mundo(); await W.anuWaVarre(M.env); const F = M.fila(), k = M.marca(88);
  T('New Corban respondeu, janela fechada: a cobrança do desbloqueio entra na fila do WhatsApp Web', F.length === 1 && /^DESBWA_88_/.test(F[0].h) && F[0].fone === M.fone(88), F);
  T('e o dia fica marcado como enviado (não manda duas vezes no dia)', !!k && /^\d{13}$/.test(k.v) && k.exp - AGORA > 20 * H, k);
  anda(16); await W.anuWaVarre(M.env);
  T('na volta seguinte do mesmo dia não manda de novo', M.fila().length === 1 && M.leu(88) === 1, { f: M.fila().length, leu: M.leu(88) }); }

// ---------- 1. o New Corban não respondeu ----------
{ let M = mundo({ falha: { 88: 429 } }); await W.anuWaVarre(M.env); let k = M.marca(88);
  T('limite do New Corban: nada vai para a fila', M.fila().length === 0, M.fila());
  T('NÃO marca "sem tel" pelo dia: marca só 20 min como "New Corban sem resposta"', !!k && k.v === 'New Corban sem resposta' && k.exp - AGORA <= 20 * MIN && k.exp - AGORA > 15 * MIN, k);
  T('conta a falha e explica no registro (sem virar chamado do engenheiro)', M.cnt('b819_ncfalha') === 1 && /RADAR do desbloqueio\/anuência: o New Corban veio sem resposta \(429 Limite/.test(M.reg()) && !/n[ãa]o consegui|falhou|HTTP [45]\d\d/i.test(M.reg()), M.reg());
  M.S.falha = {}; anda(21); await W.anuWaVarre(M.env); k = M.marca(88);
  T('21 min depois, com o New Corban de volta, a cobrança do dia SAI', M.fila().length === 1 && /^DESBWA_88_/.test(M.fila()[0].h) && /^\d{13}$/.test(k.v), { f: M.fila(), k });
  // chave desligada: o defeito antigo
  M = mundo({ falha: { 88: 429 }, env: { B819: '0' } }); await W.anuWaVarre(M.env); k = M.marca(88);
  T('B819 = 0 → o defeito antigo: "sem tel" pelo dia inteiro', !!k && k.v === 'sem tel' && k.exp - AGORA > 20 * H, k);
  M.S.falha = {}; anda(21); await W.anuWaVarre(M.env);
  T('B819 = 0 → mesmo com o New Corban de volta, o cliente fica sem a cobrança do dia', M.fila().length === 0, M.fila());
  // erro 500
  M = mundo({ falha: { 88: 500 } }); await W.anuWaVarre(M.env); k = M.marca(88);
  T('erro 500 do New Corban: também não descarta o dia', !!k && k.v === 'New Corban sem resposta' && k.exp - AGORA <= 20 * MIN && M.fila().length === 0, k);
  // cadastro realmente sem telefone
  M = mundo({ semFone: { 88: 1 } }); await W.anuWaVarre(M.env); k = M.marca(88);
  T('New Corban respondeu e o cadastro não tem telefone: aí sim "sem tel" pelo dia', !!k && k.v === 'sem tel' && k.exp - AGORA > 20 * H && M.cnt('b819_ncfalha') === 0, k); }

// ---------- 2. orçamento de leituras por volta ----------
{ let M = mundo({ ids: [101, 102, 103, 104, 105, 106, 107], env: { RAD_NC_LOTE: '4' } }); await W.anuWaVarre(M.env);
  const lidas = () => M.S.ids.filter(id => M.leu(id) >= 1).length;
  T('orçamento 4: na 1ª volta só 4 propostas têm o detalhe lido', lidas() === 4, M.S.pedidos.filter(p => /proposals\/\d+$/.test(p)));
  T('as 4 lidas recebem a cobrança; as 3 de fora ficam SEM marca (não perdem o dia)', M.fila().length === 4 && M.S.ids.filter(id => !M.marca(id)).length === 3, { f: M.fila().length, sem: M.S.ids.filter(id => !M.marca(id)) });
  anda(16); await W.anuWaVarre(M.env);
  T('na volta seguinte (15 min) as 3 restantes são lidas e cobradas', lidas() === 7 && M.fila().length === 7 && M.S.ids.every(id => M.leu(id) === 1), { l: lidas(), f: M.fila().length });
  // sem orçamento (chave desligada): todas de uma vez
  M = mundo({ ids: [101, 102, 103, 104, 105, 106, 107], env: { RAD_NC_LOTE: '4', B819: '0' } }); await W.anuWaVarre(M.env);
  T('B819 = 0 → como antes: lê todas na mesma volta (a rajada que estoura o limite)', M.S.ids.filter(id => M.leu(id) >= 1).length >= 6, M.S.ids.map(id => M.leu(id)));
  // limite atingido fecha o orçamento da volta
  M = mundo({ ids: [201, 202, 203], falha: { 201: 429 } }); await W.anuWaVarre(M.env);
  T('limite na 1ª leitura: as outras nem tentam nessa volta e ficam sem marca', M.leu(201) === 1 && M.leu(202) === 0 && M.leu(203) === 0 && !M.marca(202) && !M.marca(203) && M.fila().length === 0, { p: M.S.pedidos.filter(p => /proposals\/\d+$/.test(p)) });
  M.S.falha = {}; anda(21); await W.anuWaVarre(M.env);
  T('depois que o limite passa, as três são cobradas no mesmo dia', M.fila().length === 3, M.fila().map(x => x.h)); }

// ---------- 3. janela aberta ----------
{ const conv = { _id: 'conv819', isFechado: false, departamento: { _id: SID, nome: 'Atendimento' } };
  const t0 = Date.UTC(2026, 11, 23, 14, 0, 0); const cli = new DataReal(t0 - 120 * MIN).toISOString(), nos = new DataReal(t0 - 60 * MIN).toISOString();   // cliente falou 09:00; a NOSSA mensagem da manhã saiu 10:00
  const msgs = [{ autor: 'usuario', createdAt: cli, mensagem: { mensagem: 'bom dia' } }, { autor: 'atendente', createdAt: nos, mensagem: { mensagem: 'Bom dia! Passando para lembrar…' } }];
  let M = mundo({ conv, msgs }); await W.anuWaVarre(M.env); let k = M.marca(88);
  T('janela aberta e a nossa mensagem saiu há 1 h: não manda agora', M.S.envios.length === 0 && M.fila().length === 0, { e: M.S.envios, f: M.fila() });
  T('marca "janela aberta" só por 2 h (não pelo dia)', !!k && k.v === 'janela aberta' && k.exp - AGORA <= 2 * H && k.exp - AGORA > 1.5 * H && M.cnt('b819_janela') === 1, k);
  anda(125); await W.anuWaVarre(M.env); k = M.marca(88);
  T('2 h depois, com os dois lados calados há 3 h, a cobrança do dia sai pelo ZAP', M.S.envios.length >= 1 && M.S.envios[0].para === M.fone(88) && /^\d{13}$/.test(k.v) && M.fila().length === 0, { e: M.S.envios.map(x => x.para), k });
  // chave desligada: desiste do dia
  M = mundo({ conv, msgs, env: { B819: '0' } }); await W.anuWaVarre(M.env); k = M.marca(88);
  T('B819 = 0 → como antes: "janela aberta" vale o dia inteiro', !!k && k.v === 'janela aberta' && k.exp - AGORA > 20 * H, k);
  anda(125); await W.anuWaVarre(M.env);
  T('B819 = 0 → 2 h depois o cliente continua sem a cobrança do dia', M.S.envios.length === 0 && M.fila().length === 0, { e: M.S.envios, f: M.fila() }); }

console.log(`B819: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
