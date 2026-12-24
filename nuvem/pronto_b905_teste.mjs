// Teste do B905 — (1) a marca do dia do radar do desbloqueio/anuência passa a ser POR FASE: a cobrança do desbloqueio (ou um
// "situação mudou" da fase do desbloqueio) não segura mais o passo a passo da anuência que o banco pede no mesmo dia;
// (2) chave do Botmaker recusada (401) na leitura da conversa: 2 tentativas em vez de 12.
// PRONTO E NÃO PUBLICADO (24/12): por isso o arquivo não se chama teste_*.mjs — o worker.js do repositório ainda não tem a mudança.
// Para usar: python3 tools/deploy/gera_b905.py (aplica no worker.js e gera tools/deploy/hunks-b905.json), renomear para teste_b905.mjs
// e rodar: TZ=UTC node --no-warnings nuvem/teste_b905.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 12, 30, 0);   // quarta 23/12/2026, 09:30 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const esperaReal = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => esperaReal(f, Math.min(+ms || 0, 3), ...a);   // as pausas da nuvem (5 s entre leituras do Botmaker etc.) não precisam ser de verdade no teste
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b905_teste.mjs', SRC.replace('export default {', 'const WORKER905 = {') + '\nexport { evoUm, anuWaVarre, anuAutoBm };\n');
const W = await import('/tmp/worker_b905_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };

const MIN = 60000, H = 3600000, DIA = 86400000;
const AUT = 'INCONSISTENCIA DATAPREV - AUTORIZADO', B266 = '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO', ANU = '224 - AGUARDANDO ANUÊNCIA', CONC = 'Averbação não realizada. Será realizada uma nova tentativa. Código(s) de erro(s) retornado(s) IF - Beneficio bloqueado na concessão';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER)");
const iso = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
// S.status / S.tStatus = status da ficha e a data dele; S.obs = observações do banco [{ t, tx }]; S.bm = o que o Botmaker responde na leitura da conversa (401, 500 ou 200)
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 };   // B822: cada cenário começa sem pausa de leitura do New Corban
  AGORA = T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', BM_REPETE: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], pedidos: [], ids: o.ids || [77], status: o.status || B266, tStatus: o.tStatus || (T0 - 2 * H), obs: o.obs || [{ t: T0 - 2 * H, tx: B266 }], produto: o.produto || 'Novo', banco: o.banco || 'FACTA', bm: o.bm || 200, bmLeu: 0 };
  const fone = id => '55119' + String(70000000 + id);
  const detalhe = id => ({ id, stage: 'in_progress', customer: { name: 'Cliente Teste ' + id, cpf: '000000008' + String(id).padStart(2, '0'), phones: [{ area_code: '11', number: '9' + String(70000000 + id) }] }, proposal: { bank: { name: S.banco }, product: { name: S.produto }, released_amount: 1500 }, dates: {}, bank_reference: { proposal_number: '1250' + String(10000 + id), bank_status: 'ANDAMENTO', bank_status_description: S.status, status_date: iso(S.tStatus) } });
  const lista = () => S.ids.map(id => { const d = detalhe(id); return { id, stage: d.stage, customer: { name: d.customer.name }, proposal: d.proposal, bank_reference: { proposal_number: d.bank_reference.proposal_number } }; });
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/botmaker/.test(u)) { if (/\/messages\?/.test(u)) { S.bmLeu++; return S.bm === 200 ? R({ items: [] }) : R({}, S.bm); } if (m === 'POST') { S.envios.push({ para: 'botmaker', texto: String((op && op.body) || '').slice(0, 80) }); return R({ id: 'ok' }); } return R({ items: [] }); }
    if (/zapresponder/.test(u)) {
      if (/\/api\/v2\/conversations\/chatId\//.test(u)) return R({}, 404);
      if (m === 'POST') { let b = {}; try { b = JSON.parse(op.body || '{}'); } catch (e) {} S.envios.push({ para: b.number, texto: String(b.message || b.url || b.type || '') }); return R({ ok: true }); }
      return R({});
    }
    if (/newcorban/.test(u)) {
      if (/\/proposals\/(\d+)\/observations/.test(u)) return R({ data: S.obs.map(x => ({ text: x.tx, source: 'API', created_at: new DataReal(x.t).toISOString() })) });
      let mm; if ((mm = u.match(/\/proposals\/(\d+)$/))) return S.ids.includes(+mm[1]) ? R({ data: detalhe(+mm[1]) }) : R({}, 404);
      if (/\/proposals\?per_page=200/.test(u)) return R({ data: lista(), meta: {} });
      return R({ data: [], meta: {} });
    }
    return R({});
  };
  const linha = k => db.prepare('SELECT v, exp FROM kv WHERE k = ? AND exp > ?').get(k, AGORA) || null; const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 30 * DIA));
  const cnt = k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const falhas = () => db.prepare('SELECT linha FROM falhas').all().map(x => x.linha);
  const fila = () => { try { return JSON.parse((db.prepare("SELECT v FROM kv WHERE k = 'wa_ord'").get() || { v: '[]' }).v || '[]'); } catch (e) { return []; } };
  const tipos = () => fila().map(x => String(x.h).split('_')[0]).join(',');
  const dia = () => new DataReal(AGORA - 3 * H).toISOString().slice(0, 10);
  const marca = (id, s) => linha('anuwa_' + id + '_' + dia() + (s || ''));
  // o banco muda de fase: grava o retorno novo e a fase que a evolução teria gravado
  const fase = (id, f, tx) => { S.status = tx; S.tStatus = AGORA - 5 * MIN; S.obs = [{ t: AGORA - 5 * MIN, tx }].concat(S.obs); poe('evo_' + id, f + '|' + (AGORA - 5 * MIN), 20 * DIA); };
  for (const id of S.ids) poe('evo_' + id, (o.fase || 'desbloqueio') + '|' + (T0 - 2 * H), 20 * DIA);
  return { env, S, linha, poe, cnt, reg, falhas, fila, tipos, marca, fase, fone };
}
const anda = min => { AGORA += min * MIN; globalThis.__nc822 = { t: 0, n: 0 }; };   // cada volta começa sem pausa herdada

// ---------- 0. uma fase só: como sempre ----------
{ const M = mundo(); await W.anuWaVarre(M.env);
  T('desbloqueio pedido pelo banco, janela fechada: a cobrança entra na fila do WhatsApp Web', M.tipos() === 'DESBWA' && M.fila()[0].fone === M.fone(77), M.fila());
  T('a marca do dia fica na chave da fase do desbloqueio (_d), com a hora do envio, por 24 h', !!M.marca(77, '_d') && /^\d{13}$/.test(M.marca(77, '_d').v) && M.marca(77, '_d').exp - AGORA > 20 * H && !M.marca(77) && !M.marca(77, '_a'), { d: M.marca(77, '_d'), v: M.marca(77), a: M.marca(77, '_a') });
  anda(16); await W.anuWaVarre(M.env); anda(16); await W.anuWaVarre(M.env);
  T('nas voltas seguintes do mesmo dia o desbloqueio NÃO sai de novo', M.tipos() === 'DESBWA' && M.cnt('b905_fase') === 0, M.tipos()); }

// ---------- 1. caso real (a): cobrança do desbloqueio de manhã, o cliente desbloqueia, o banco pede a ANUÊNCIA ----------
{ const M = mundo(); await W.anuWaVarre(M.env);
  anda(70); M.fase(77, 'anuencia', ANU); await W.anuWaVarre(M.env); const F = M.fila();
  T('a anuência pedida pelo banco 1 h depois ENTRA na fila no mesmo dia', M.tipos() === 'DESBWA,ANUWA', M.tipos());
  T('com o texto padrão da anuência (confirmar a autorização no Meu INSS), para o mesmo telefone', F.length === 2 && /confirmar a autoriza[çc][ãa]o no aplicativo Meu INSS/.test(F[1].texto) && F[1].fone === M.fone(77) && !/desbloque/i.test(F[1].texto), F[1]);
  T('a anuência ganha a marca dela (_a) e a do desbloqueio (_d) continua lá', !!M.marca(77, '_a') && /^\d{13}$/.test(M.marca(77, '_a').v) && !!M.marca(77, '_d'), { a: M.marca(77, '_a'), d: M.marca(77, '_d') });
  T('conta 1 vez e explica no registro, sem virar chamado do engenheiro', M.cnt('b905_fase') === 1 && M.reg().filter(l => /a marca de hoje era da fase de desbloqueio → a fase de agora \(anuência\) é olhada no mesmo dia \(B905\)/.test(l)).length === 1 && M.falhas().length === 0, { r: M.reg(), f: M.falhas() });
  anda(16); await W.anuWaVarre(M.env); anda(16); await W.anuWaVarre(M.env);
  T('a anuência NÃO sai de novo no mesmo dia (1 mensagem por fase por dia) e a contagem não repete', M.tipos() === 'DESBWA,ANUWA' && M.cnt('b905_fase') === 1, { t: M.tipos(), c: M.cnt('b905_fase') });
  anda(30); M.fase(77, 'desbloqueio', B266); await W.anuWaVarre(M.env); anda(16); await W.anuWaVarre(M.env);
  T('o banco volta a dizer bloqueado no mesmo dia: o desbloqueio NÃO sai pela 2ª vez', M.tipos() === 'DESBWA,ANUWA', M.tipos());
  anda(30); M.fase(77, 'anuencia', ANU); await W.anuWaVarre(M.env);
  T('e volta a pedir anuência no mesmo dia: a anuência também NÃO sai pela 2ª vez', M.tipos() === 'DESBWA,ANUWA', M.tipos()); }

// ---------- 2. caso real (b): "situação mudou" na fase do desbloqueio e depois o banco pede a ANUÊNCIA ----------
{ const M = mundo({ status: CONC, obs: [{ t: T0 - 30 * MIN, tx: CONC }] }); await W.anuWaVarre(M.env);
  T('benefício bloqueado na concessão (o cliente não desbloqueia): nada na fila e a marca "situação mudou" fica na fase do desbloqueio', M.fila().length === 0 && !!M.marca(77, '_d') && M.marca(77, '_d').v === 'situação mudou' && !M.marca(77, '_a'), { f: M.fila(), d: M.marca(77, '_d') });
  anda(85); M.fase(77, 'anuencia', ANU); await W.anuWaVarre(M.env);
  T('o banco pede a anuência 1 h 25 depois: a mensagem ENTRA na fila no mesmo dia', M.tipos() === 'ANUWA' && /Meu INSS/.test(M.fila()[0].texto), M.fila());
  T('conta e registra', M.cnt('b905_fase') === 1 && M.reg().some(l => /\(B905\)/.test(l)), M.reg()); }

// ---------- 3. o contrário: anuência de manhã e o banco passa a pedir o desbloqueio ----------
{ const M = mundo({ fase: 'anuencia', status: ANU, obs: [{ t: T0 - 2 * H, tx: ANU }] }); await W.anuWaVarre(M.env);
  T('anuência pedida: entra na fila com a marca da anuência (_a)', M.tipos() === 'ANUWA' && !!M.marca(77, '_a') && !M.marca(77, '_d'), { t: M.tipos(), a: M.marca(77, '_a') });
  anda(120); M.fase(77, 'desbloqueio', B266); await W.anuWaVarre(M.env);
  T('o banco passa a pedir o desbloqueio no mesmo dia: a cobrança do desbloqueio sai', M.tipos() === 'ANUWA,DESBWA' && /desbloquear o benef[ií]cio/.test(M.fila()[1].texto), M.fila().map(x => x.h)); }

// ---------- 4. chave desligada: o defeito antigo ----------
{ let M = mundo({ env: { B905: '0' } }); await W.anuWaVarre(M.env);
  T('B905 = 0 → a marca fica na chave antiga (sem a letra da fase)', M.tipos() === 'DESBWA' && !!M.marca(77) && /^\d{13}$/.test(M.marca(77).v) && !M.marca(77, '_d'), { v: M.marca(77), d: M.marca(77, '_d') });
  anda(70); M.fase(77, 'anuencia', ANU); await W.anuWaVarre(M.env); anda(16); await W.anuWaVarre(M.env);
  T('B905 = 0 → o defeito antigo: a anuência do mesmo dia fica presa pela marca do desbloqueio', M.tipos() === 'DESBWA' && M.cnt('b905_fase') === 0, M.tipos());
  M = mundo({ env: { B905: '0' }, status: CONC, obs: [{ t: T0 - 30 * MIN, tx: CONC }] }); await W.anuWaVarre(M.env);
  anda(85); M.fase(77, 'anuencia', ANU); await W.anuWaVarre(M.env);
  T('B905 = 0 → idem com o "situação mudou": a anuência não sai no dia', M.fila().length === 0 && M.marca(77).v === 'situação mudou', { f: M.fila(), v: M.marca(77) }); }

// ---------- 5. dia da publicação: marca antiga (sem a letra) já feita hoje ----------
{ let M = mundo({ fase: 'anuencia', status: ANU, obs: [{ t: T0 - 2 * H, tx: ANU }] }); M.poe('anuwa_77_2026-12-23', String(T0 - H), 23 * H); await W.anuWaVarre(M.env);
  T('marca antiga de hoje (mensagem já enviada antes da publicação): a anuência NÃO sai em dobro', M.fila().length === 0 && !M.marca(77, '_a'), M.fila());
  M.fase(77, 'desbloqueio', B266); await W.anuWaVarre(M.env);
  T('e a marca antiga continua segurando a outra fase no dia dela (nada em dobro na virada)', M.fila().length === 0 && M.cnt('b905_fase') === 0, M.fila());
  anda(24 * 60); await W.anuWaVarre(M.env);
  T('no dia seguinte a cobrança sai normalmente, já com a marca por fase', M.tipos() === 'DESBWA' && !!M.marca(77, '_d') && !M.marca(77), { t: M.tipos(), d: M.marca(77, '_d') }); }

// ---------- 6. desligar a chave no meio do dia não manda nada em dobro ----------
{ const M = mundo(); await W.anuWaVarre(M.env);
  T('ligada: desbloqueio enviado com a marca _d', M.tipos() === 'DESBWA' && !!M.marca(77, '_d'), M.tipos());
  M.env.B905 = '0'; anda(16); await W.anuWaVarre(M.env);
  T('desligada depois: a marca _d de hoje continua valendo → o desbloqueio não sai de novo', M.tipos() === 'DESBWA', M.tipos());
  anda(60); M.fase(77, 'anuencia', ANU); await W.anuWaVarre(M.env);
  T('desligada: volta a regra antiga (qualquer marca do dia segura as duas fases)', M.tipos() === 'DESBWA', M.tipos());
  M.env.B905 = '1'; anda(16); await W.anuWaVarre(M.env);
  T('ligada de novo: a anuência do dia sai', M.tipos() === 'DESBWA,ANUWA', M.tipos()); }

// ---------- 7. duas propostas, fases diferentes: uma não mexe na marca da outra ----------
{ const M = mundo({ ids: [77, 78] }); M.poe('evo_78', 'aprovado|' + (T0 - 2 * H), 20 * DIA); await W.anuWaVarre(M.env);
  T('proposta sem fase de cobrança não recebe marca nem mensagem', M.tipos() === 'DESBWA' && !M.marca(78, '_d') && !M.marca(78, '_a') && !M.marca(78), M.fila().map(x => x.h)); }

// ---------- 8. Botmaker com a chave recusada (401): 2 tentativas em vez de 12 ----------
const preparaBm = (o = {}) => { const M = mundo(Object.assign({ fase: 'x', status: ANU, obs: [{ t: T0 - 10 * MIN, tx: ANU }], bm: 401 }, o)); M.env.BM_TOKEN = 'x'; db.prepare('DELETE FROM kv WHERE k = ?').run('evo_77'); db.prepare('INSERT INTO ag VALUES (?,?,?,0,0)').run(M.fone(77), T0 - H, 'bm:CCCCCCCCCCCCCCCCCCC1'); return M; };
const tent = M => M.reg().filter(l => /ANUÊNCIA AUTOMÁTICA \(Botmaker\): não li a conversa/.test(l)).length;
const seguiu = M => M.reg().some(l => /EVOLUÇÃO .*anuencia.*→ agente chamado|BOTMAKER: ordem ao robô|B613: ordem ao robô/.test(l));
{ const M = preparaBm(); await W.evoUm(M.env, 77);
  T('1ª volta com a chave recusada: registra a leitura que não saiu e espera a volta seguinte', tent(M) === 1 && !seguiu(M) && !M.linha('evo_77') && M.linha('anutry_77').v === '1', { r: M.reg(), e: M.linha('evo_77') });
  anda(5); await W.evoUm(M.env, 77);
  T('2ª volta com a chave recusada: a nuvem SEGUE sem o Botmaker (ordem/agente), sem esperar 12 voltas', tent(M) === 2 && seguiu(M) && M.linha('anutry_77').v === '2', M.reg());
  T('a fase fica gravada (o radar passa a enxergar a anuência)', !!M.linha('evo_77') && /^anuencia\|/.test(M.linha('evo_77').v), M.linha('evo_77'));
  T('conta e explica 1 vez, com o motivo, sem palavra que vire chamado do engenheiro', M.cnt('b905_bm') === 1 && M.reg().filter(l => /a chave do Botmaker foi recusada 2 vez\(es\) seguidas .* → sigo sem ler o Botmaker: .*\(B905\)/.test(l)).length === 1 && !M.falhas().some(l => /B905/.test(l)), { r: M.reg(), f: M.falhas() });
  anda(11); await W.anuWaVarre(M.env);
  T('e na volta seguinte do radar o passo a passo da anuência entra na fila do WhatsApp Web', M.tipos() === 'ANUWA' && M.fila()[0].fone === M.fone(77), M.fila());
  anda(16); await W.anuWaVarre(M.env); anda(5); await W.evoUm(M.env, 77);
  T('sem repetir depois (nem mensagem nem nova leitura do Botmaker)', M.tipos() === 'ANUWA' && tent(M) === 2 && M.cnt('b905_bm') === 1, { t: M.tipos(), n: tent(M) });
  anda(30); M.S.status = ANU + ' - Documentos enviados para Dataprev. Aguarda anuência do cliente.'; M.S.tStatus = AGORA - MIN; M.S.obs = [{ t: AGORA - MIN, tx: M.S.status }].concat(M.S.obs); const antes = M.reg().filter(l => /EVOLUÇÃO .*→ agente chamado/.test(l)).length; await W.evoUm(M.env, 77);
  T('retorno novo do banco na mesma fase, mais tarde: a anuência automática já foi feita para esta proposta → o Botmaker não é lido de novo, nada é contado nem enviado outra vez', tent(M) === 2 && M.cnt('b905_bm') === 1 && M.reg().filter(l => /\(B905\)/.test(l) && /Botmaker/.test(l)).length === 1 && !!M.linha('evo_77') && M.tipos() === 'ANUWA', { n: tent(M), c: M.cnt('b905_bm'), antes, r: M.reg().slice(-6) }); }
{ const M = preparaBm({ env: { B905: '0' } }); for (let i = 0; i < 11; i++) { await W.evoUm(M.env, 77); anda(5); }
  T('B905 = 0 → como antes: 11 voltas e a nuvem ainda está tentando ler o Botmaker', tent(M) === 11 && !seguiu(M) && !M.linha('evo_77'), { n: tent(M), s: seguiu(M) });
  await W.evoUm(M.env, 77);
  T('B905 = 0 → só na 12ª volta ela segue', tent(M) === 12 && seguiu(M) && M.cnt('b905_bm') === 0, { n: tent(M), s: seguiu(M) }); }
{ const M = preparaBm({ bm: 500 }); for (let i = 0; i < 3; i++) { await W.evoUm(M.env, 77); anda(5); }
  T('outro erro do Botmaker (500, passageiro): continua tentando como antes (não é chave recusada)', tent(M) === 3 && !seguiu(M) && M.cnt('b905_bm') === 0, { n: tent(M), s: seguiu(M) }); }
{ const M = preparaBm({ env: { B905_BM: '4' } }); for (let i = 0; i < 3; i++) { await W.evoUm(M.env, 77); anda(5); }
  T('B905_BM = 4 → 3 voltas ainda esperando', tent(M) === 3 && !seguiu(M), tent(M)); await W.evoUm(M.env, 77);
  T('B905_BM = 4 → segue na 4ª', tent(M) === 4 && seguiu(M) && M.cnt('b905_bm') === 1, { n: tent(M), s: seguiu(M) }); }
{ const M = preparaBm({ bm: 200 }); await W.evoUm(M.env, 77);
  T('Botmaker respondendo: nenhuma leitura perdida, nenhuma contagem, e a evolução segue na 1ª volta', tent(M) === 0 && M.cnt('b905_bm') === 0 && !M.linha('anutry_77') && !!M.linha('evo_77'), { r: M.reg(), e: M.S.envios }); }
// a função sozinha: o motivo só é marcado quando pedem
{ const M = preparaBm(); const d = {}; const r = await W.anuAutoBm(M.env, M.fone(77), 'Cliente', 'FACTA', '125010077', d);
  T('anuAutoBm com 401: devolve -1 como antes e marca que foi chave recusada', r === -1 && d.chave === 1, { r, d });
  const r2 = await W.anuAutoBm(M.env, M.fone(77), 'Cliente', 'FACTA', '125010077');
  T('chamada antiga (sem o 6º argumento) continua funcionando', r2 === -1, r2);
  M.S.bm = 500; const d3 = {}; const r3 = await W.anuAutoBm(M.env, M.fone(77), 'Cliente', 'FACTA', '125010077', d3);
  T('erro 500: -1 sem a marca de chave recusada', r3 === -1 && !d3.chave, { r3, d3 }); }

console.log(`B905: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
