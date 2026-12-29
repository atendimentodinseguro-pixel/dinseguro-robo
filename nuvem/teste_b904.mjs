// Teste do B904 — a anuência que o banco pede não passa mais batido para o cliente sem conversa aberta no Zap (24/12):
//  A) retorno NEUTRO por cima não esconde a anuência que a descrição do status do banco ainda pede
//     (C6: "AGUARDA ANUENCIA" e, minutos depois, "Processo sinalizado para reenvio… Pendente de confirmação");
//  B) cliente sem conversa aberta no Zap (ou com a janela de 24 h fechada): a evolução tenta o Zap pela janela e, se não der,
//     põe a mensagem padrão do WhatsApp Web na fila NA HORA — antes ia para o Botmaker (API 401, fila que ninguém lê).
// uso: TZ=UTC node --no-warnings nuvem/teste_b904.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPFs e números de proposta inventados; os textos do banco são o molde dele com dados trocados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 24, 15, 5, 0);   // quinta 24/12/2026, 12:05 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const ESPERA = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => ESPERA(f, 0, ...a);   // as esperas da nuvem (1,5 s, 5 s…) não atrasam o teste
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b904_teste.mjs', SRC.replace('export default {', 'const WORKER904 = {') + '\nexport { WORKER904, evoUm, anuWaVarre, evoFase, evoFase757, anuTop904, anuSemZap904, b904On, ANU_WA_TX, ANU_PORT_TX, ANU_BM_TX, ANU_LINHA, ANU_VIDEO };\n');
const W = await import('/tmp/worker_b904_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1100)); } };
const MIN = 60000, H = 3600000, DIA = 86400000;

// ───────── os textos do banco (molde real, dados inventados) ─────────
const ANU = 'AGUARDA ANUENCIA';
const REENV = 'Processo sinalizado para reenvio. Será reagendado conforme parâmetros. | DataHoraEnvioInfoContrato:  | DataHoraRespostaConfirmacao:  | Situacao: 18 | Descricao: Pendente de confirmação | MotivoNaoConfirmacao:  | Descrição: ';
const REENV2 = REENV.replace('DataHoraEnvioInfoContrato: ', 'DataHoraEnvioInfoContrato: 24/12/2026 11:59:33');
const CONFIRMA = 'Confirmação de averbação realizada com sucesso. R$ 123,45. Retorno INSS: BZ - Inclusão efetuada com sucesso pendente de confirmação';
const ERRO = 'Erro ao tentar averbação prioritária.';
const AVISO = 'Não é possível acionar a averbadora no momento pois está fora da grade horária configurada. Próximo horário disponível: 24/12/2026 06:00.';
const AVERBE = 'AVERBE JA';
const ESTEIRA = 'AND · AGUARDA ANUENCIA · CONCLUÍDO';
const F224 = '224 - AGUARDANDO ANUÊNCIA', F224B = '224 - AGUARDANDO ANUÊNCIA - Documentos enviados para Dataprev. Aguarda anuência do cliente.', F266 = '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO - Retorno Dataprev: IE - Benefício bloqueado para empréstimo pelo beneficiário';
const DADA = 'CLIENTE CONCEDEU A ANUÊNCIA AO CONTRATO';
const F284 = '284 - ENVIAR PEDIDO DE ANUÊNCIA - PORTABILIDADE', F284A = F284 + ' - SOLICITACAO ACEITA PELA CTC', F284E = F284 + ' - Erro ao realizar a solicitação de autorização de portabilidade: VO - Contrato não encontrado ou não corresponde à IF cedente ou ao beneficiário';
const ERROAUT = 'AGUARDA ANUENCIA - Erro ao realizar a solicitação de autorização de portabilidade: HZ - Não é possível fazer a operação com o empréstimo nesta situação';

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const iso = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
const NUM = id => '9800' + String(10000 + id);
const FONE = id => '55119' + String(70000000 + id);
const CONV = 'aaaaaaaaaaaaaaaaaaaa0904', SID = '0a0a0a0a-0b0b-0c0c-0d0d-0e0e0e0e0904', BMCHAT = 'ABCDEFGHIJ0123456789';
const msg = (autor, t, tx) => ({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
// o.obs = observações do banco [{ t, tx, src }] · o.status/o.tStatus = descrição e data do status na ficha · o.conv = false (nenhuma conversa) | 'fechada' | 'aberta' (padrão: nenhuma)
// o.ms = mensagens da conversa · o.bm = 1 → o cliente tem conversa antiga do Botmaker e a API do Botmaker responde 401 · o.antes = fase guardada antes
function mundo(o = {}) {
  globalThis.__nc822 = { t: 0, n: 0 }; AGORA = o.agora || T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ B1287: '0' /* a linha 'o nosso é do…' está em teste_b1287 */, ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste904/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} } }, o.env || {});
  const tipoConv = o.conv || false;
  const S = { ag: [], zap: [], notas: [], etq: [], bm: [], valor: o.valor || 1500, ids: o.ids || [77], obs: o.obs || [], status: o.status === undefined ? ANU : o.status, tStatus: o.tStatus || (T0 - 2 * DIA - 17 * H), banco: o.banco || 'Banco C6', produto: o.produto || 'Margem Livre', stage: o.stage || 'in_progress', nome: o.nome || 'MARINA TESTE DA SILVA',
    conv: tipoConv ? { _id: CONV, isFechado: tipoConv === 'fechada', chatId: FONE(77), sessionId: SID, pushName: 'Marina' } : null, ms: o.ms || [] };
  const detalhe = id => ({ id, stage: S.stage, customer: { name: S.nome, cpf: '000000009' + String(id).padStart(2, '0'), phones: [{ area_code: '11', number: '9' + String(70000000 + id) }] }, benefit: { benefit_dispatch_date: '2020-05-10' }, proposal: { bank: { name: S.banco }, product: { name: S.produto }, released_amount: S.valor }, dates: { created_at: iso(T0 - 19 * DIA), updated_at: iso(T0 - H) }, bank_reference: { proposal_number: NUM(id), bank_status: 'ANDAMENTO', bank_status_description: S.status, status_date: S.status ? iso(S.tStatus) : '' } });
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/api\.botmaker\.com/.test(u)) { S.bm.push(m + ' ' + u.replace(/^https:\/\/api\.botmaker\.com\/v2\.0/, '').slice(0, 40)); return R({ error: 'unauthorized' }, 401); }
    if (/zapresponder/.test(u)) {
      if (/\/conversations\/chatId\//.test(u)) return S.conv ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: S.ms });
      if (m === 'POST') { if (/vincular_etiquetas/.test(u)) S.etq.push(b); else if (/comment/.test(u)) S.notas.push(String(b.text || b.message || '')); else S.zap.push(String(b.message || b.text || b.url || '')); return R({ ok: true }); }
      return R({}, 404); }
    if (/newcorban/.test(u)) {
      if (/\/proposals\/(\d+)\/observations/.test(u)) { const pp = +((u.match(/per_page=(\d+)/) || [])[1] || 25); return R({ data: S.obs.slice().sort((x, y) => y.t - x.t).slice(0, pp).map(x => ({ text: x.tx, source: x.src || 'API', created_at: new DataReal(x.t).toISOString() })) }); }   // como o New Corban: do mais novo para o mais velho, só a 1ª página
      let mm; if ((mm = u.match(/\/proposals\/(\d+)$/))) return S.ids.includes(+mm[1]) ? R({ data: detalhe(+mm[1]) }) : R({}, 404);
      if (/\/proposals\?per_page=200/.test(u)) return R({ data: S.ids.map(id => { const d = detalhe(id); return { id, stage: d.stage, customer: d.customer, proposal: d.proposal, dates: d.dates, bank_reference: { proposal_number: d.bank_reference.proposal_number } }; }), meta: {} });
      return R({ data: [], meta: {} }); }
    return R({}); };
  const linha = k => db.prepare('SELECT v, exp FROM kv WHERE k = ?').get(k) || null;
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 30 * DIA));
  const cnt = k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const reg = c => { try { return JSON.parse(KVM.get('log:' + (c || 'f2')) || '[]'); } catch (e) { return []; } };
  const fase = id => { const r = linha('evo_' + (id || 77)); return r ? String(r.v).split('|')[0] : ''; };
  const chave = id => { const r = linha('evo_' + (id || 77)); return r ? String(r.v) : ''; };
  const fila = () => { try { return JSON.parse((linha('wa_ord') || { v: '[]' }).v || '[]'); } catch (e) { return []; } };
  const diaH = () => new DataReal(AGORA - 3 * H).toISOString().slice(0, 10);
  const marca = id => linha('anuwa_' + (id || 77) + '_' + diaH()) || linha('anuwa_' + (id || 77) + '_' + diaH() + '_a');   // marca do dia do radar: a de sempre ou a da fase anuência (B905, do plantão)
  const dias = id => { const r = linha('anuwr_' + (id || 77)); return r ? +r.v : 0; };
  const ordensBm = () => { try { return db.prepare('SELECT id, st FROM bm').all(); } catch (e) { return []; } };
  const poeLt = (id, tx, t, de) => db.prepare('INSERT OR REPLACE INTO lt (k, t, cpf, f8, fone, prop, banco, tipo, de, tx) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run('c6|' + NUM(id) + '|' + t, t, '', '', '', NUM(id), 'C6', 'banco', de || 'C6 Autorizador (mudou)', tx);
  if (o.antes) poe('evo_77', o.antes);
  if (o.bm) { poe('bm_tok', 'chave-de-teste'); db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE(77), 'fim', AGORA - 20 * DIA, JSON.stringify({ conv: 'bm:' + BMCHAT, fone: FONE(77) })); }
  return { env, S, KVM, linha, poe, cnt, reg, fase, chave, fila, marca, dias, ordensBm, poeLt, diaH };
}
const anda = min => { AGORA += min * MIN; globalThis.__nc822 = { t: 0, n: 0 }; };
const liga = async env => { await W.WORKER904.fetch(new Request('https://nuvem.teste/'), env || {}, { waitUntil() {} }); };   // a entrada de verdade da nuvem guarda o ambiente para as funções sem env
await liga({});

// os horários do caso real (24/12): 11:56 confirmação da averbação · 11:57 AGUARDA ANUENCIA + reenvio (mesmo segundo) · 12:03 reenvio de novo · 12:05 a volta da evolução
const tAVERBE = T0 - 2 * DIA - 17 * H;                      // 22/12 18:45 — a data que a ficha do New Corban dá ao status (não acompanha a troca da descrição)
const tCONF = T0 - 9 * MIN, tANU = T0 - 8 * MIN, tRE2 = T0 - 2 * MIN;
const OBS_DIA = () => [{ t: tRE2, tx: REENV2 }, { t: tANU, tx: REENV }, { t: tANU, tx: ANU }, { t: tCONF, tx: CONFIRMA }, { t: T0 - 4 * H, tx: ERRO }, { t: T0 - 13 * H, tx: AVISO }, { t: tAVERBE, tx: AVERBE }];
const OBS_1157 = () => OBS_DIA().filter(x => x.t <= tANU);   // o que existia às 12:00 (antes do reenvio das 12:03)
const ANTES = 'desbloqueio|' + (T0 - 4 * H);                // a fase guardada: desbloqueio (AVERBE JA), mantida pelos retornos neutros

// ═════════ A. o retorno que vale (anuTop904) ═════════
const r = (min, tx, de) => ({ t: T0 - min * MIN, tx, de: de || 'observação' });
const ST = (tx, t) => ({ t: t || tAVERBE, tx, de: 'status' });
const topo = (R, env) => { const L = R.slice().sort((a, b) => b.t - a.t); return W.anuTop904(env || {}, L, L[0], {}, T0); };
{ const R = [ST(ANU), r(2, REENV2), r(8, REENV), r(8, ANU), r(9, CONFIRMA), r(240, ERRO), { t: tAVERBE, tx: AVERBE, de: 'observação' }];
  const a = topo(R);
  T('A01 caso real: reenvio neutro por cima, "AGUARDA ANUENCIA" 6 min antes e o status da ficha pedindo anuência → vale a anuência', !!a && a.tx === ANU && a.t === T0 - 8 * MIN && a.de === 'observação', a);
  T('A02 B904 = 0 → não mexe', topo(R, { B904: '0' }) === null); }
T('A03 o mais novo já pede anuência → não mexe (vale ele, como sempre)', topo([ST(ANU), r(1, ANU), r(9, CONFIRMA)]) === null);
T('A04 o mais novo é de outra fase (desbloqueio) → não mexe', topo([ST(ANU), r(1, AVERBE), r(8, ANU)]) === null);
T('A05 status da ficha NÃO pede anuência (banco já andou) → não ressuscita a anuência antiga', topo([ST('AVERBADO'), r(2, REENV2), r(8, ANU)]) === null && topo([ST('AGUARDA PAGAMENTO'), r(2, REENV2), r(8, ANU)]) === null && topo([ST(''), r(2, REENV2), r(8, ANU)]) === null);
T('A06 sem a descrição do status na lista → não mexe', topo([r(2, REENV2), r(8, ANU)]) === null);
T('A07 anuência JÁ DADA é o retorno mais novo que diz alguma coisa → não mexe', topo([ST(ANU), r(1, REENV2), r(3, DADA), r(8, ANU)]) === null);
T('A08 status da ficha diz anuência concedida → não mexe', topo([ST('ANUÊNCIA CONCEDIDA'), r(2, REENV2), r(8, ANU)]) === null);
T('A09 cancelada / reprovada / paga depois da anuência → não mexe', topo([ST(ANU), r(1, REENV2), r(3, 'PROPOSTA CANCELADA'), r(8, ANU)]) === null && topo([ST(ANU), r(1, REENV2), r(3, 'REPROVADO'), r(8, ANU)]) === null && topo([ST(ANU), r(1, REENV2), r(3, 'CONTRATO PAGO'), r(8, ANU)]) === null);
T('A10 outra fase (desbloqueio) depois da anuência, com neutro por cima → não mexe', topo([ST(ANU), r(1, REENV2), r(3, AVERBE), r(8, ANU)]) === null);
T('A11 pedido de anuência com mais de 4 dias → não mexe', topo([ST(ANU, T0 - 6 * DIA), r(2, REENV2), r(4 * 24 * 60 + 5, ANU)]) === null);
{ const a = topo([ST(ANU, T0 - 6 * DIA), r(2, REENV2), r(4 * 24 * 60 - 5, ANU)]); T('A12 pedido de anuência com menos de 4 dias → vale', !!a && a.tx === ANU, a); }
{ const a = topo([ST(ANU), r(2, REENV2), r(240, ERRO), { t: tAVERBE, tx: AVERBE, de: 'observação' }]);
  T('A13 só a descrição do status pede anuência (a observação saiu da 1ª página) e ela é a mais nova que diz algo → vale o status', !!a && a.de === 'status' && a.tx === ANU, a); }
T('A14 a descrição do status pede anuência, mas tem data de mais de 4 dias e nenhuma observação pede → não mexe', topo([ST(ANU, T0 - 9 * DIA), r(2, REENV2), r(240, ERRO)]) === null);
{ const a = topo([ST(ANU), r(2, REENV2), r(8, ESTEIRA, 'C6 esteira')]); T('A15 a anuência veio da esteira do C6 (robô) → vale', !!a && a.tx === ESTEIRA, a); }
{ const a = topo([ST('AGUARDANDO ANUÊNCIA - AUTORIZADO', T0 - 7 * DIA), r(2, AVISO), r(30, F224B)]); T('A16 FACTA: aviso neutro por cima do "224 - AGUARDANDO ANUÊNCIA" → vale', !!a && a.tx === F224B, a); }
T('A19 status da ficha com anuência E cancelamento no mesmo texto → não mexe', topo([ST('AGUARDA ANUENCIA - PROPOSTA CANCELADA'), r(2, REENV2), r(8, ANU)]) === null);
T('A20 FACTA "284 - ENVIAR PEDIDO DE ANUÊNCIA" (o banco ainda vai enviar o pedido) no status → não mexe', topo([ST(F284), r(2, AVISO), r(8, F284A)]) === null && topo([ST(F284), r(2, AVISO), r(8, ANU)]) === null);
T('A21 o retorno mais novo que diz algo é o banco tentando enviar o pedido (284) ou o erro da solicitação → não mexe', topo([ST(ANU), r(2, AVISO), r(8, F284A)]) === null && topo([ST(ANU), r(2, AVISO), r(8, F284E)]) === null && topo([ST(ANU), r(2, AVISO), r(8, ERROAUT)]) === null && topo([ST(ERROAUT), r(2, AVISO), r(8, ANU)]) === null);
T('A22 esses textos não são mais pedido de anuência ao cliente (B1137, 28/12)', [F284, F284A, F284E, ERROAUT].every(t => !W.evoFase(t)));
T('A17 lista vazia, sem topo ou lista que não é lista → nada, sem erro', W.anuTop904({}, [], null, {}, T0) === null && W.anuTop904({}, null, r(1, REENV), {}, T0) === null && W.anuTop904({}, [r(1, REENV)], r(1, REENV), {}, T0) === null);
T('A18 os textos do molde: reenvio, confirmação da averbação, erro e aviso são neutros; os de anuência são anuência', [REENV, REENV2, CONFIRMA, ERRO, AVISO].every(t => W.evoFase(t) === null) && [ANU, ESTEIRA, F224, F224B].every(t => (W.evoFase(t) || [])[0] === 'anuencia') && W.evoFase(DADA) === null);

// ═════════ B. o caso real: C6, cliente sem conversa aberta no Zap ═════════
// B1 — a volta da evolução chega depois dos dois retornos (12:05)
let M = mundo({ obs: OBS_DIA(), antes: ANTES }); let rr = await W.evoUm(M.env, 77);
T('B01 a fase vira anuência (antes ficava "desbloqueio" pela memória do retorno neutro)', M.fase() === 'anuencia' && M.chave() === 'anuencia|' + tANU, { c: M.chave(), r: M.reg().slice(-3) });
T('B02 a mensagem entra na fila do WhatsApp Web NA HORA: 1 item, com o identificador que o radar usaria', M.fila().length === 1 && M.fila()[0].h === 'ANUWA_77_' + M.diaH() && M.fila()[0].fone === FONE(77) && M.fila()[0].t === T0, M.fila());
T('B03 o texto é o padrão aprovado do WhatsApp Web (B696), com o primeiro nome e o vídeo', M.fila()[0].texto === W.ANU_WA_TX('Marina', 'C6', 0) && /^Olá, Marina! Aqui é da \*Dinseguro\* 😊\n\nSeu empréstimo está \*aprovado\* ✅\. Falta só \*confirmar a autorização no aplicativo Meu INSS\*/.test(M.fila()[0].texto) && M.fila()[0].texto.endsWith(W.ANU_VIDEO) && M.fila()[0].nome === 'Marina', M.fila()[0]);
T('B04 o dia entra na conta dos dias de cobrança; a marca do dia fica para o radar', M.dias() === 1 && M.marca() === null, { d: M.dias(), m: M.marca() });
T('B05 nada foi ao Botmaker: nenhuma chamada à API e nenhuma ordem na fila do robô do Botmaker', M.S.bm.length === 0 && M.ordensBm().length === 0, { b: M.S.bm, o: M.ordensBm() });
T('B06 nada pelo Zap (sem conversa), agente não chamado, a volta conta como feita', M.S.zap.length === 0 && M.S.ag.length === 0 && rr === 1, { z: M.S.zap, a: M.S.ag.length, rr });
T('B07 registro diz o que foi feito e contadores', M.reg().some(l => /0077 ANUÊNCIA C6 nº 980010077: o banco pediu a anuência e o cliente está sem janela de 24 h no Zap → mensagem padrão com o vídeo na fila do WhatsApp Web NA HORA \(B904/.test(l)) && M.cnt('b904_wa') === 1 && M.cnt('anu_wa') === 1 && M.cnt('b904_top') === 1, M.reg().slice(-4));
T('B08 a marca de "já avisado" da evolução fica gravada (20 dias)', !!M.linha('anuauto2_77') && M.linha('anuauto2_77').exp - AGORA > 19 * DIA, M.linha('anuauto2_77'));
anda(5); rr = await W.evoUm(M.env, 77);
T('B09 na volta seguinte (mesmos retornos): nada de novo — 1 item na fila, 1 dia, mesma fase', M.fila().length === 1 && M.dias() === 1 && M.chave() === 'anuencia|' + tANU && rr === 0 && M.S.ag.length === 0, { f: M.fila().length, c: M.chave(), rr });
M.S.obs.unshift({ t: AGORA + MIN, tx: REENV2 }); anda(5); rr = await W.evoUm(M.env, 77);
T('B10 mais um reenvio neutro do banco: continua anuência, sem mensagem nova', M.fila().length === 1 && M.fase() === 'anuencia' && M.dias() === 1 && rr === 0, { f: M.fila().length, c: M.chave() });
// o radar passa depois: vê a mensagem na fila e não repete
await W.anuWaVarre(M.env);
T('B11 o radar vê a mensagem na fila e não repete: 1 item, 1 dia, e marca o dia', M.fila().length === 1 && M.dias() === 1 && !!M.marca() && /já na fila do WhatsApp Web/.test(String(M.marca().v)), { f: M.fila().length, d: M.dias(), m: M.marca(), r: M.reg().slice(-2) });
// no dia seguinte o radar segue a cobrança normal (2º dia)
anda(24 * 60); await W.anuWaVarre(M.env);
T('B12 no dia seguinte o radar manda a cobrança do 2º dia (a sequência normal continua)', M.fila().some(x => x.h === 'ANUWA_77_' + M.diaH() && /continua \*aprovado\*/.test(x.texto)) && M.dias() === 2, { f: M.fila().map(x => x.h), d: M.dias() });

// B2 — como era (B904 = 0), mesmo cenário: a anuência some
M = mundo({ obs: OBS_DIA(), antes: ANTES, env: { B904: '0' } }); rr = await W.evoUm(M.env, 77);
T('B13 B904 = 0 (como era): a fase NÃO vira anuência e nada vai para a fila — o defeito', M.fase() !== 'anuencia' && M.fila().length === 0 && M.dias() === 0, { c: M.chave(), f: M.fila() });
await W.anuWaVarre(M.env);
T('B14 B904 = 0: o radar também não cobra a anuência (a fase guardada não é anuência)', !M.fila().some(x => /^ANUWA_/.test(x.h)), M.fila());

// B3 — a volta da evolução cai ENTRE os dois retornos (12:00): antes ia para o Botmaker
M = mundo({ obs: OBS_1157(), antes: ANTES, agora: T0 - 5 * MIN, bm: 1 }); rr = await W.evoUm(M.env, 77);
T('B15 às 12:00 (só o 1º reenvio, no mesmo segundo da anuência): fila do WhatsApp Web na hora, sem tocar no Botmaker', M.fase() === 'anuencia' && M.fila().length === 1 && M.fila()[0].h === 'ANUWA_77_' + M.diaH() && !M.S.bm.some(x => /\/messages/.test(x)) && M.ordensBm().length === 0 && rr === 1, { c: M.chave(), f: M.fila().length, b: M.S.bm });
M.S.obs.unshift({ t: tRE2, tx: REENV2 }); anda(5); rr = await W.evoUm(M.env, 77);
T('B16 às 12:05, com o reenvio das 12:03 por cima: continua anuência e não repete', M.fase() === 'anuencia' && M.fila().length === 1 && M.dias() === 1 && rr === 0, { c: M.chave(), f: M.fila().length });
M = mundo({ obs: OBS_1157(), antes: ANTES, agora: T0 - 5 * MIN, bm: 1, env: { B904: '0', BM_REPETE: '0' } }); rr = await W.evoUm(M.env, 77);
T('B17 B904 = 0 (como era) às 12:00: tenta ler o Botmaker (401), "tento de novo na próxima volta", apaga a fase guardada e não manda nada', M.S.bm.some(x => /\/messages/.test(x)) && M.reg().some(l => /ANUÊNCIA AUTOMÁTICA \(Botmaker\): não li a conversa .*tento de novo na próxima volta/.test(l)) && M.chave() === '' && M.fila().length === 0 && rr === 0, { b: M.S.bm.length, c: M.chave(), r: M.reg().slice(-2) });
M.S.obs.unshift({ t: tRE2, tx: REENV2 }); anda(5); rr = await W.evoUm(M.env, 77);
T('B18 B904 = 0 às 12:05: o reenvio neutro vira o mais novo e a anuência some de vez ("outra")', M.fase() === 'outra' && M.fila().length === 0, { c: M.chave() });

// B4 — a fase já tinha se perdido antes da publicação ("outra") e o banco continua pedindo
M = mundo({ obs: OBS_DIA(), antes: 'outra|' + tRE2 }); rr = await W.evoUm(M.env, 77);
T('B19 fase guardada "outra" (perdida antes) e o status ainda pede anuência → recupera e manda', M.fase() === 'anuencia' && M.fila().length === 1 && rr === 1, { c: M.chave(), f: M.fila().length });
M = mundo({ obs: OBS_DIA(), antes: '' }); rr = await W.evoUm(M.env, 77);
T('B20 sem fase guardada nenhuma → também manda', M.fase() === 'anuencia' && M.fila().length === 1, { c: M.chave() });

M = mundo({ obs: OBS_DIA(), antes: ANTES, stage: 'awaiting_formalization' }); rr = await W.evoUm(M.env, 77);
T('B21 proposta ainda como "aguardando formalização" no New Corban (o caso real): manda igual', M.fase() === 'anuencia' && M.fila().length === 1 && rr === 1, { c: M.chave(), f: M.fila().length });

// ═════════ C. o que NÃO pode acontecer ═════════
// já avisado: fase anuência guardada e a marca de "já avisado" → neutro por cima não repete
M = mundo({ obs: OBS_DIA(), antes: 'anuencia|' + (T0 - 30 * MIN) }); M.poe('anuauto2_77', String(T0 - 30 * MIN)); rr = await W.evoUm(M.env, 77);
T('C01 já estava em anuência e já avisado: o neutro por cima não manda de novo', M.fila().length === 0 && M.S.zap.length === 0 && M.S.ag.length === 0 && M.fase() === 'anuencia' && rr === 0, { f: M.fila(), c: M.chave() });
// a mensagem da anuência já está na fila de hoje (o radar mandou antes)
M = mundo({ obs: OBS_DIA(), antes: ANTES }); M.poe('wa_ord', [{ h: 'ANUWA_77_' + M.diaH(), fone: FONE(77), nome: 'Marina', texto: 'x', t: T0 - 2 * H }], DIA); rr = await W.evoUm(M.env, 77);
T('C02 a anuência desse cliente já está na fila do WhatsApp Web de hoje → não repete e não vai ao Botmaker', M.fila().length === 1 && M.fila()[0].texto === 'x' && M.ordensBm().length === 0 && M.dias() === 0 && rr === 1 && M.reg().some(l => /já está na fila do WhatsApp Web de hoje → não repito \(B904\)/.test(l)), { f: M.fila(), r: M.reg().slice(-2) });
// o item de ontem (mais de 12 h) não segura
M = mundo({ obs: OBS_DIA(), antes: ANTES }); M.poe('wa_ord', [{ h: 'ANUWA_77_2026-12-23', fone: FONE(77), nome: 'Marina', texto: 'x', t: T0 - 20 * H }], DIA); await W.evoUm(M.env, 77);
T('C03 item de anuência de mais de 12 h atrás não segura: entra o de hoje', M.fila().some(x => x.h === 'ANUWA_77_' + M.diaH()), M.fila().map(x => x.h));
// item de OUTRO cliente e item de DESBLOQUEIO do mesmo cliente ficam na fila e não seguram
M = mundo({ obs: OBS_DIA(), antes: ANTES, env: { B1195: '0' } }); M.poe('wa_ord', [{ h: 'ANUWA_55_' + M.diaH(), fone: FONE(55), nome: 'Outro', texto: 'o', t: T0 - H }, { h: 'DESBWA_77_' + M.diaH(), fone: FONE(77), nome: 'Marina', texto: 'd', t: T0 - 3 * H }], DIA); await W.evoUm(M.env, 77);
T('C04 (com a B1195 desligada; ligada, ver teste_b1195) anuência de outro cliente e desbloqueio do mesmo cliente na fila: os dois ficam e a anuência entra (3 itens)', M.fila().length === 3 && M.fila().filter(x => x.texto === 'o' || x.texto === 'd').length === 2 && M.fila()[2].h === 'ANUWA_77_' + M.diaH(), M.fila().map(x => x.h));
// limite de dias de cobrança
M = mundo({ obs: OBS_DIA(), antes: ANTES, env: { B1203: '0' /* o limite saiu na B1203: todo dia, até o cliente fazer */ } }); M.poe('anuwr_77', '10'); rr = await W.evoUm(M.env, 77);
T('C05 os 10 dias de cobrança já foram usados → não manda outra, não vai ao Botmaker, registra', M.fila().length === 0 && M.ordensBm().length === 0 && rr === 1 && M.reg().some(l => /os 10 dias de cobrança dessa proposta já foram usados → não mando outra \(B904\)/.test(l)), M.reg().slice(-2));
M = mundo({ obs: OBS_DIA(), antes: ANTES }); M.poe('anuwr_77', '5'); rr = await W.evoUm(M.env, 77);
T('C05b 5 dias de cobrança já usados (limite 10): manda o texto do dia seguinte ("continua aprovado") e conta o 6º', M.fila().length === 1 && M.fila()[0].texto === W.ANU_WA_TX('Marina', 'C6', 5) && /continua \*aprovado\*/.test(M.fila()[0].texto) && M.dias() === 6, { f: M.fila(), d: M.dias() });
// proposta cancelada: a função nova não manda
{ M = mundo({ obs: OBS_DIA(), antes: ANTES }); const x = await W.anuSemZap904(M.env, { id: 77, d: { stage: 'canceled', customer: { name: 'MARINA TESTE' }, proposal: { product: { name: 'Margem Livre' } } }, f9: FONE(77), bn: 'C6', num: '1', ag: T0 });
  T('C07 proposta cancelada → a função nova não manda nada', x === '' && M.fila().length === 0, x); }
{ M = mundo({ obs: OBS_DIA(), antes: ANTES, agora: T0 + 10 * H, env: { B1195: '0' } }); const x = await W.anuSemZap904(M.env, { id: 77, d: { stage: 'in_progress', customer: { name: 'MARINA TESTE' }, proposal: { product: { name: 'Margem Livre' } } }, f9: FONE(77), bn: 'C6', num: '1', ag: AGORA });
  T('C08 (com a B1195 desligada; ligada, ver teste_b1195) fora do horário (22h05) → a função nova não manda nada', x === '' && M.fila().length === 0, x);
  M = mundo({ obs: OBS_DIA(), antes: ANTES, agora: T0 - 5 * H, env: { B1195: '0' } }); const y = await W.anuSemZap904(M.env, { id: 77, d: { stage: 'in_progress', customer: { name: 'MARINA TESTE' }, proposal: { product: { name: 'Margem Livre' } } }, f9: FONE(77), bn: 'C6', num: '1', ag: AGORA });
  T('C09 (com a B1195 desligada; ligada, ver teste_b1195) antes das 8h (7h05) → não manda; às 8h05 → manda', y === '' && M.fila().length === 0, y);
  M = mundo({ obs: OBS_DIA(), antes: ANTES, agora: T0 - 4 * H }); const z = await W.anuSemZap904(M.env, { id: 77, d: { stage: 'in_progress', customer: { name: 'MARINA TESTE' }, proposal: { product: { name: 'Margem Livre' } } }, f9: FONE(77), bn: 'C6', num: '1', ag: AGORA });
  T('C10 às 8h05 → manda; às 20h55 → manda', z === 'wa' && M.fila().length === 1, z);
  M = mundo({ obs: OBS_DIA(), antes: ANTES, agora: T0 + 8 * H + 50 * MIN }); const w = await W.anuSemZap904(M.env, { id: 77, d: { stage: 'in_progress', customer: { name: 'MARINA TESTE' }, proposal: { product: { name: 'Margem Livre' } } }, f9: FONE(77), bn: 'C6', num: '1', ag: AGORA });
  T('C11 às 20h55 → manda', w === 'wa' && M.fila().length === 1, w); }
{ M = mundo({ obs: OBS_DIA(), antes: ANTES }); const base = { id: 77, d: { stage: 'in_progress', customer: { name: 'MARINA TESTE' }, proposal: { product: { name: 'Margem Livre' } } }, bn: 'C6', num: '1', ag: T0 };
  const a = await W.anuSemZap904(M.env, Object.assign({}, base, { f9: '11970000077' })), b = await W.anuSemZap904(M.env, Object.assign({}, base, { f9: '' })), c = await W.anuSemZap904(M.env, Object.assign({}, base, { f9: FONE(77), id: 0 })), d = await W.anuSemZap904(M.env, null);
  T('C12 telefone inválido, sem telefone, sem proposta ou sem dados → nada, sem erro', a === '' && b === '' && c === '' && d === '' && M.fila().length === 0, [a, b, c, d]);
  const e = await W.anuSemZap904(Object.assign({}, M.env, { B904: '0' }), Object.assign({}, base, { f9: FONE(77) })); const f = await W.anuSemZap904(Object.assign({}, M.env, { ANU_WA: '0' }), Object.assign({}, base, { f9: FONE(77) }));
  T('C13 B904 = 0 → a função nova não faz nada; ANU_WA = 0 (WhatsApp Web da anuência desligado) → não põe na fila', e === '' && f === '' && M.fila().length === 0, [e, f]); }
// B904 = 0 no fluxo inteiro: tudo como antes (Botmaker)
M = mundo({ obs: [{ t: T0 - MIN, tx: ANU }], antes: ANTES, env: { B904: '0' } }); rr = await W.evoUm(M.env, 77);
T('C14 B904 = 0, anuência no topo e sem conversa: como era — ordem na fila do robô do Botmaker, nada no WhatsApp Web', M.fila().length === 0 && M.ordensBm().length === 1 && /^evo_77_anuauto$/.test(M.ordensBm()[0].id), { f: M.fila(), o: M.ordensBm() });
// anuência já dada: nada
M = mundo({ obs: [{ t: T0 - MIN, tx: REENV2 }, { t: T0 - 3 * MIN, tx: DADA }, { t: tANU, tx: ANU }], antes: 'anuencia|' + tANU }); M.poe('anuauto2_77', '1'); rr = await W.evoUm(M.env, 77);
T('C15 o cliente já concedeu a anuência (retorno do banco) e veio neutro por cima → nada é mandado', M.fila().length === 0 && M.S.zap.length === 0 && rr === 0, { f: M.fila(), c: M.chave() });
// o status da ficha andou: não ressuscita
M = mundo({ obs: OBS_DIA(), antes: ANTES, status: 'AGUARDA PAGAMENTO' }); rr = await W.evoUm(M.env, 77);
T('C16 a descrição do status do banco não pede mais anuência → a anuência antiga não é ressuscitada', M.fila().length === 0 && M.fase() !== 'anuencia', { f: M.fila(), c: M.chave() });
// outras fases sem conversa aberta: nada muda (continua a ordem ao agente pela fila antiga)
M = mundo({ obs: [{ t: T0 - MIN, tx: AVERBE }], antes: 'aprovado|1', status: AVERBE }); rr = await W.evoUm(M.env, 77);
T('C17 fase desbloqueio sem conversa aberta: como era (ordem ao agente na fila antiga), nada de B904', M.fase() === 'desbloqueio' && M.fila().length === 0 && M.ordensBm().length === 1 && /^evo_77_desbloqueio$/.test(M.ordensBm()[0].id) && M.cnt('b904_wa') === 0, { c: M.chave(), o: M.ordensBm(), f: M.fila() });

// ═════════ D. FACTA: o desbloqueio foi cobrado de manhã e a FACTA pede a anuência depois (o 2º caso real do dia) ═════════
M = mundo({ banco: 'Facta Financeira', status: 'AGUARDANDO ANUÊNCIA - AUTORIZADO', tStatus: T0 - 7 * DIA, obs: [{ t: T0 - 89 * MIN, tx: F224 }, { t: T0 - 89 * MIN, tx: F224B }, { t: T0 - 5 * H, tx: F266 }], antes: 'desbloqueio|' + (T0 - 5 * H), agora: T0 - 85 * MIN, env: { B1195: '0' } });
M.poe('anuwa_77_' + M.diaH(), String(T0 - 153 * MIN), DIA); M.poe('desbwr_77', '6'); M.poe('wa_ord', [{ h: 'DESBWA_77_' + M.diaH(), fone: FONE(77), nome: 'Marina', texto: 'desbloqueio', t: T0 - 153 * MIN }], DIA);
rr = await W.evoUm(M.env, 77);
T('D01 a marca do dia já usada pela cobrança do desbloqueio (09:32) NÃO segura a anuência pedida às 10:36: entra na fila na hora', M.fase() === 'anuencia' && M.fila().length === 2 && M.fila()[1].h === 'ANUWA_77_' + M.diaH() && M.fila()[1].texto === W.ANU_WA_TX('Marina', 'FACTA', 0) && rr === 1, { c: M.chave(), f: M.fila().map(x => x.h) });
T('D02 a marca do dia do radar continua a da manhã; o dia da anuência entra na conta própria', String(M.marca().v) === String(T0 - 153 * MIN) && M.dias() === 1 && String(M.linha('desbwr_77').v) === '6', { m: M.marca(), d: M.dias() });
T('D03 registro com o nome do banco certo', M.reg().some(l => /0077 ANUÊNCIA FACTA nº 980010077: o banco pediu a anuência e o cliente está sem janela de 24 h no Zap/.test(l)), M.reg().slice(-3));

// ═════════ E. portabilidade: texto da troca ═════════
M = mundo({ produto: 'Portabilidade', status: 'AG SALDO + ANUENCIA', obs: [{ t: T0 - MIN, tx: 'AG SALDO + ANUENCIA' }], antes: 'aprovado|1' }); rr = await W.evoUm(M.env, 77);
T('E01 portabilidade: vai o texto da troca (B723) e conta no radar da portabilidade', M.fila().length === 1 && M.fila()[0].texto === W.ANU_PORT_TX('Marina', 0) && /a troca do seu contrato já está andando no banco/.test(M.fila()[0].texto) && M.dias() === 1, { f: M.fila(), c: M.chave() });
M = mundo({ produto: 'Portabilidade', status: 'AG SALDO + ANUENCIA', obs: [{ t: T0 - MIN, tx: 'AG SALDO + ANUENCIA' }], antes: 'aprovado|1', env: { PORT_ANU_RAD: '0' } }); await W.evoUm(M.env, 77);
T('E02 portabilidade com a cobrança da portabilidade desligada (PORT_ANU_RAD = 0): texto do empréstimo e contador antigo de 3 dias', M.fila().length === 1 && M.fila()[0].texto === W.ANU_WA_TX('Marina', 'C6', 0) && +((M.linha('anuwan_77') || {}).v || 0) === 1 && M.dias() === 0, { f: M.fila(), n: M.linha('anuwan_77') });

// ═════════ F. Zap: conversa FECHADA com a janela de 24 h aberta → vai pelo Zap, não pelo WhatsApp Web ═════════
M = mundo({ obs: OBS_DIA(), antes: ANTES, conv: 'fechada', ms: [msg('usuario', T0 - 2 * H, 'já desbloqueei'), msg('atendente', T0 - 110 * MIN, 'Perfeito!')] }); rr = await W.evoUm(M.env, 77);
T('F01 conversa fechada, cliente escreveu há 2 h: a mensagem padrão com o vídeo sai pelo ZAP', M.S.zap.length === 2 && M.S.zap[0].replace(/[\s\u2063]+$/, '') === (W.ANU_LINHA('Marina', 'C6') + '\n\nSe travar em alguma parte, me manda um print que eu te ajudo 🙏') && M.S.zap[1] === W.ANU_VIDEO && rr === 1, M.S.zap);
T('F02 nada na fila do WhatsApp Web; o dia fica marcado e contado para o radar não repetir', M.fila().length === 0 && !!M.marca() && String(M.marca().v) === String(T0) && M.dias() === 1 && M.cnt('b904_zap') === 1 && M.ordensBm().length === 0, { f: M.fila(), m: M.marca(), d: M.dias() });
T('F03 registro', M.reg().some(l => /sem conversa aberta no Zap, mas com a janela de 24 h aberta → mensagem padrão com o vídeo enviada pelo Zap \(B904\)/.test(l)), M.reg().slice(-3));
await W.anuWaVarre(M.env);
T('F04 o radar passa depois e não manda nada pelo WhatsApp Web', M.fila().length === 0 && M.dias() === 1, { f: M.fila() });
// conversa fechada com a janela FECHADA (cliente escreveu há 30 h) → WhatsApp Web, com nota na conversa
M = mundo({ obs: OBS_DIA(), antes: ANTES, conv: 'fechada', ms: [msg('usuario', T0 - 30 * H, 'ok')] }); rr = await W.evoUm(M.env, 77);
T('F05 conversa fechada e janela fechada (30 h): fila do WhatsApp Web na hora, nada pelo Zap', M.fila().length === 1 && M.S.zap.length === 0 && rr === 1, { f: M.fila().length, z: M.S.zap });
{ const nq = (() => { try { return JSON.stringify(db.prepare("SELECT k, v FROM kv WHERE k LIKE 'notaq%' OR k LIKE 'nota%'").all()); } catch (e) { return ''; } })(); const tudo = M.S.notas.join(' | ') + ' ' + nq + ' ' + JSON.stringify([...M.KVM.entries()].filter(x => /nota/i.test(x[0])));
  T('F06 a conversa (fechada) ganha a nota do que foi feito', /FILA do WhatsApp Web na hora \(B904\)/.test(tudo), tudo.slice(0, 600)); }

// ═════════ G. conversa ABERTA ═════════
// janela aberta: nada muda — anuência automática pelo Zap com o vídeo
M = mundo({ obs: [{ t: T0 - MIN, tx: ANU }], antes: ANTES, conv: 'aberta', ms: [msg('usuario', T0 - 3 * H, 'bom dia')] }); rr = await W.evoUm(M.env, 77);
T('G01 conversa aberta com a janela aberta: como era — linha da anuência + vídeo pelo Zap, nada no WhatsApp Web', M.S.zap.length >= 2 && M.S.zap[0].replace(/[\s\u2063]+$/, '') === W.ANU_LINHA('MARINA', 'C6') && M.S.zap.includes(W.ANU_VIDEO) && M.fila().length === 0 && M.cnt('b904_wa') === 0 && M.cnt('b904_zap') === 0, M.S.zap);
// janela fechada (cliente calado há 30 h): antes só registrava e esperava o radar; agora fila na hora
M = mundo({ obs: [{ t: T0 - MIN, tx: ANU }], antes: ANTES, conv: 'aberta', ms: [msg('usuario', T0 - 30 * H, 'ok')] }); rr = await W.evoUm(M.env, 77);
T('G02 conversa aberta com a janela fechada (30 h): fila do WhatsApp Web na hora, nada pelo Zap', M.fila().length === 1 && M.fila()[0].h === 'ANUWA_77_' + M.diaH() && M.S.zap.length === 0 && M.fase() === 'anuencia' && rr === 1 && M.reg().some(l => /janela fechada no Zap → vai pelo WhatsApp Web/.test(l)), { f: M.fila(), z: M.S.zap, r: M.reg().slice(-3) });
M = mundo({ obs: [{ t: T0 - MIN, tx: ANU }], antes: ANTES, conv: 'aberta', ms: [msg('usuario', T0 - 30 * H, 'ok')], env: { B904: '0' } }); rr = await W.evoUm(M.env, 77);
T('G03 B904 = 0, mesmo cenário: como era — só o registro, nada na fila até o radar passar', M.fila().length === 0 && M.S.zap.length === 0 && rr === 1 && M.reg().some(l => /janela fechada no Zap → vai pelo WhatsApp Web/.test(l)), { f: M.fila() });
// conversa aberta e a anuência já mandada nos últimos 3 dias: nada (regra antiga)
M = mundo({ obs: [{ t: T0 - MIN, tx: ANU }], antes: ANTES, conv: 'aberta', ms: [msg('atendente', T0 - 20 * H, 'Falta só a sua confirmação da anuência no Meu INSS'), msg('usuario', T0 - 30 * H, 'ok')] }); rr = await W.evoUm(M.env, 77);
T('G04 conversa aberta com a anuência já mandada nos últimos 3 dias: nada é repetido (regra antiga)', M.fila().length === 0 && M.S.zap.length === 0 && rr === 0, { f: M.fila(), z: M.S.zap });

// ═════════ H. o texto do código ═════════
T('H01 o comentário da B904 cita o pedido da Stefany e a chave de desligar', /B904 \(Stefany 24\/12 13:42/.test(SRC) && /B904 = 0 volta ao que era/.test(SRC));
T('H02 sem dado de cliente no teste e no trecho novo: nenhum CPF, telefone real ou número de proposta', !/\d{3}\.\d{3}\.\d{3}-\d{2}/.test(SRC.slice(SRC.indexOf('/* B904 (Stefany'), SRC.indexOf('async function anuAutoBm('))));

// ═════════ J. FACTA "284 - ENVIAR PEDIDO DE ANUÊNCIA": o banco ainda vai enviar o pedido — a regra nova não vale (achado do chat principal, 24/12 14:45). J01 a J04 com a B1137 desligada: com ela o 284 nem vira fase ═════════
M = mundo({ banco: 'Facta Financeira', produto: 'Portabilidade', status: F284, tStatus: T0 - 20 * MIN, obs: [{ t: T0 - 2 * MIN, tx: F284 }, { t: T0 - 4 * MIN, tx: F284E }, { t: T0 - 6 * MIN, tx: F284A }], antes: 'aprovado|1', env: { B1137: '0' } }); rr = await W.evoUm(M.env, 77);
T('J01 sem conversa aberta e o retorno é "284 - ENVIAR PEDIDO DE ANUÊNCIA": nada na fila do WhatsApp Web, nada pelo Zap', M.fila().length === 0 && M.S.zap.length === 0 && M.dias() === 0 && M.cnt('b904_wa') === 0 && M.cnt('b904_zap') === 0, { f: M.fila(), z: M.S.zap });
T('J02 fica como era (ordem na fila antiga) e o registro diz por quê', M.ordensBm().length === 1 && M.cnt('b904_ainda') === 1 && M.reg().some(l => /0077 ANUÊNCIA FACTA nº 980010077: o retorno do banco é ele ainda tentando enviar o pedido de anuência ao INSS \(não é pedido ao cliente\) → a regra nova não manda nada; segue como era \(B904\)/.test(l)), { o: M.ordensBm(), r: M.reg().slice(-4) });
{ const M0 = mundo({ banco: 'Facta Financeira', produto: 'Portabilidade', status: F284, tStatus: T0 - 20 * MIN, obs: [{ t: T0 - 2 * MIN, tx: F284 }, { t: T0 - 4 * MIN, tx: F284E }, { t: T0 - 6 * MIN, tx: F284A }], antes: 'aprovado|1', env: { B904: '0', B1137: '0' } }); await W.evoUm(M0.env, 77);
  T('J03 com B904 = 0 o resultado para esse retorno é o mesmo (a B904 não muda nada nele)', M0.fila().length === 0 && M0.S.zap.length === 0 && M0.ordensBm().length === 1 && M0.fase() === 'anuencia' && M.fase() === 'anuencia', { f: M0.fila(), o: M0.ordensBm(), c: M0.chave() }); }
M = mundo({ banco: 'Facta Financeira', produto: 'Portabilidade', status: F284, tStatus: T0 - 20 * MIN, obs: [{ t: T0 - MIN, tx: F284E }], antes: 'aprovado|1', conv: 'aberta', env: { B1137: '0' }, ms: [msg('usuario', T0 - 30 * H, 'ok')] }); rr = await W.evoUm(M.env, 77);
T('J04 conversa aberta com a janela fechada e o retorno é o erro da solicitação (VO): nada na fila do WhatsApp Web', M.fila().length === 0 && M.S.zap.length === 0 && M.cnt('b904_ainda') === 1 && rr === 1, { f: M.fila(), z: M.S.zap, r: M.reg().slice(-3) });
{ M = mundo({ obs: OBS_DIA(), antes: ANTES }); const base = { id: 77, d: { stage: 'in_progress', customer: { name: 'MARINA TESTE' }, proposal: { product: { name: 'Portabilidade' } } }, f9: FONE(77), bn: 'Facta Financeira', num: '1', ag: T0 };
  const a = await W.anuSemZap904(M.env, Object.assign({ tx: F284 }, base)), b = await W.anuSemZap904(M.env, Object.assign({ tx: ERROAUT }, base)); const n0 = M.fila().length; const c = await W.anuSemZap904(M.env, Object.assign({ tx: 'AG SALDO + ANUENCIA' }, base));
  T('J05 a função: "ENVIAR PEDIDO" e "Erro ao realizar a solicitação de autorização" → nada; "AG SALDO + ANUENCIA" → manda', a === '' && b === '' && n0 === 0 && c === 'wa' && M.fila().length === 1, [a, b, n0, c]); }

// ═════════ I. cliente na lista de "não mexer" (por último: a nuvem guarda a lista 15 s na memória) ═════════
M = mundo({ obs: OBS_DIA().map(x => ({ t: x.t + 3 * DIA, tx: x.tx })), antes: ANTES, agora: T0 + 3 * DIA }); M.poe('nao_mexer', { [FONE(77).slice(-8)]: 1 }); rr = await W.evoUm(M.env, 77);   // 3 dias à frente de todos os outros casos: a lista é relida
T('I01 cliente marcado como "não mexer" → nada vai para a fila, nada pelo Zap', M.fila().length === 0 && M.S.zap.length === 0 && M.ordensBm().length === 0 && rr === 0, { f: M.fila(), rr });

console.log('B904: ' + ok + ' certos · ' + er + ' errados');
process.exit(er ? 1 : 0);
