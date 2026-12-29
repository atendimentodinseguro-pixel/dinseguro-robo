// Teste do B820 — política de avisos para a Stefany: na hora só o que ela pediu; o resto num resumo de hora em hora, sem repetir.
// uso: TZ=UTC node --no-warnings nuvem/teste_b820.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones e números inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 14, 0, 0);   // quarta 23/12/2026, 11:00 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b820_teste.mjs', SRC.replace('export default {', 'const WORKER820 = {') + '\nexport { avisaNtfy, av820Varre, av820Sig, av820NaHora, av820Texto, waRodape712, docAvLote698 };\n');
const W = await import('/tmp/worker_b820_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 800)); } };
const MIN = 60000, H = 3600000;
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))");
function mundo(o = {}) {
  AGORA = o.agora || T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ B936: '0' /* aqui se mede cada aviso; a lista única tem o teste_b936 */, ZR_API_KEY: 'k', B1277: '0' /* mede a fila pela tela; a saída pelo Zap está em teste_b1277 */, KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { modelos: [] };
  globalThis.fetch = async (url, op) => { const u = String(url); if (/zapresponder/.test(u) && String((op && op.method) || 'GET') === 'POST') { let b = {}; try { b = JSON.parse(op.body || '{}'); } catch (e) {} if (b.type === 'template') S.modelos.push(String(((b.variables || {}).body_text || [])[0] || '')); } return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'content-type': 'application/json' } }); };
  const kv = k => (db.prepare('SELECT v FROM kv WHERE k = ? AND exp > ?').get(k, AGORA) || {}).v || ''; const poe = (k, v) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + 30 * 864e5);
  const vivo = () => poe('batida_viva', String(AGORA)); if (!o.desligado) vivo();
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const lista = k => { try { return JSON.parse(kv(k) || '[]'); } catch (e) { return []; } };
  const avn = () => lista('wa_ord').filter(x => /^AVN_/.test(String(x.h || ''))); const guardados = () => lista('av820_fila');
  const reg = () => { try { return JSON.parse(KVM.get('log:aviso') || '[]').join('\n'); } catch (e) { return ''; } };
  return { env, S, kv, poe, vivo, cnt, avn, guardados, reg };
}
const anda = (M, min) => { AGORA += min * MIN; if (M) M.vivo(); };

// ---------- 0. o que é "na hora" ----------
const NA_HORA = [['🏦 ANÁLISE CORBAN — C6', 'C6 nº 980000001 · FULANO · a proposta está nessa fase, confira para o cliente receber.'], ['🏦 AGUARDA ATUAÇÃO/APROVAÇÃO DO MASTER — FACTA', 'FACTA nº 125000001'], ['PAGO sem aviso ao cliente', 'FACTA nº 125000002 (Fulano, final 0000): o aviso de pago NÃO saiu por nenhum canal — mandar à mão'], ['PENDENTE STEFANY (Botmaker ABCDEF)', 'decidir a conta do cliente'], ['📞 LIGAR HOJE — ANUÊNCIA VENCE: Fulano de Tal', 'A anuência vence e ainda não foi confirmada'], ['⚠️ Robô parado', 'o robô do Chrome não bate há 10 min'], ['✅ Robô voltou', 'voltou a bater'], ['Agente mudo', 'chamei o agente 2 vezes'], ['New Corban: acesso vencido', 'entrar de novo'], ['New Corban: a nuvem não entrou', 'x'], ['Teste do aviso', 'x'], ['Resumo do dia', 'x']];
const RESUMO = [['Anexar documento no banco (2º aviso)', 'Fulano — C6 nº 980000001: o cliente mandou o documento e o robô NÃO conseguiu anexar'], ['⚠️ C6 Autorizador deslogado?', 'a aba do C6 não responde'], ['📞 LIGAR — DESBLOQUEIO parado', 'MARIA TESTE · (82) 99999-0000 · Quali Banking nº QUA0000000001 · já recebeu 2 dia(s) de cobrança do desbloqueio (WhatsApp Web)'], ['Port C6 parada antes da CIP: Fulana', 'C6 980000002: PEN · AGUARDA há 2 dias úteis'], ['Cliente sem resposta: João 5511900000821', 'escreveu há 2 h e ninguém respondeu no Zap (chamei o agente 2 vezes). Última dele: "bom dia"'], ['FullConsig sem resposta', 'a consulta não voltou'], ['⏳ TROCA PARADA (desbloqueio): Beltrano da Silva', 'Beltrano · (31) 90000-0000 · FACTA nº 125000003']];
for (const [t, d] of NA_HORA) T('na hora: ' + t, W.av820NaHora(t, d) === true);
for (const [t, d] of RESUMO) T('resumo: ' + t, W.av820NaHora(t, d) === false);
T('cliente pedindo atendente (no texto do cliente) → na hora', W.av820NaHora('Cliente sem resposta: Maria 5511900000820', 'escreveu há 2 h. Última dele: "quero falar com atendente"') === true && W.av820NaHora('Sem tratativa: Ana 5511900000822', 'cliente pediu para falar com uma pessoa') === true);

// ---------- 1. assinatura (o que conta como "o mesmo aviso") ----------
T('mesmo documento, avisos 2º e 5º → mesma assinatura', W.av820Sig('Anexar documento no banco (2º aviso)', 'Fulano — C6 nº 980000001: x') === W.av820Sig('Anexar documento no banco (5º aviso)', 'Fulano — C6 nº 980000001: outro texto'));
T('outra proposta → outra assinatura', W.av820Sig('Anexar documento no banco', 'A — C6 nº 980000001') !== W.av820Sig('Anexar documento no banco', 'B — C6 nº 980000009'));
T('mesmo cliente (telefone no título) → mesma assinatura; outro cliente → outra', W.av820Sig('Cliente sem resposta: João 5511900000821', 'há 2 h') === W.av820Sig('Cliente sem resposta: João 5511900000821', 'há 3 h') && W.av820Sig('Cliente sem resposta: João 5511900000821', 'x') !== W.av820Sig('Cliente sem resposta: Ana 5511900000899', 'x'));
T('assunto diferente, mesma proposta → outra assinatura', W.av820Sig('Anexar documento no banco', 'C6 nº 980000001') !== W.av820Sig('Port C6 parada antes da CIP: Fulano', 'C6 980000001'));

// ---------- 2. o fluxo ----------
{ const M = mundo();
  for (const [t, d] of NA_HORA) await W.avisaNtfy(M.env, t, d);
  T('os avisos "na hora" saem na hora pelo WhatsApp Web, um por um', M.avn().length === NA_HORA.length && M.guardados().length === 0, { avn: M.avn().length, g: M.guardados().length });
  const n0 = M.avn().length;
  for (const [t, d] of RESUMO) await W.avisaNtfy(M.env, t, d);
  T('os outros NÃO saem na hora: ficam guardados para o resumo', M.avn().length === n0 && M.guardados().length === RESUMO.length && M.cnt('b820_resumo') === RESUMO.length, { avn: M.avn().length, g: M.guardados().length });
  await W.avisaNtfy(M.env, 'Anexar documento no banco (3º aviso)', 'Fulano — C6 nº 980000001: o robô NÃO conseguiu anexar de novo'); await W.avisaNtfy(M.env, 'Anexar documento no banco', 'Sicrano — Quali nº QUA0000000007: não achei o arquivo');
  const g = M.guardados();
  T('o mesmo aviso de novo na mesma hora não cria outra linha: conta "2x"', g.length === RESUMO.length + 1 && g.find(x => /980000001/.test(x.det)).n === 2, g.map(x => x.tit + ' ' + x.n));
  T('tudo fica no registro para o engenheiro', /resumo \(guardado para a hora\) Anexar documento no banco/.test(M.reg()), M.reg().slice(-300));
  T('antes de 5 min o resumo não sai', (await W.av820Varre(M.env)) === 0 && M.avn().length === n0);
  anda(M, 6); const r = await W.av820Varre(M.env); const R = M.avn().slice(n0);
  T('depois sai UM resumo só, com tudo', r === 1 && R.length === 1 && /Resumo da hora — 4 para você ver · 4 com o engenheiro/.test(R[0].texto), R.map(x => x.texto));
  const tx = R[0] ? R[0].texto : '';
  T('primeiro o que é para ela ver, com o LIGAR no topo', /👉 \*Para você ver\* \(4\)\n1\) 📞 LIGAR — DESBLOQUEIO parado — MARIA TESTE · \(82\) 99999-0000/.test(tx) && /TROCA PARADA \(desbloqueio\): Beltrano/.test(tx) && /Cliente sem resposta: João/.test(tx) && /Port C6 parada antes da CIP: Fulana/.test(tx), tx);
  T('depois uma linha só com o que está com o engenheiro, contado por assunto', /🛠 \*Com o engenheiro\* \(4\): Anexar documento no banco 2 · /.test(tx) && /C6 Autorizador deslogado/.test(tx) && /FullConsig sem resposta/.test(tx), tx);
  T('o resumo cabe numa mensagem e a lista guardada zera', tx.length < 1100 && M.guardados().length === 0 && M.cnt('b820_envio') === 1, { n: tx.length, g: M.guardados().length });
  { let Hh = []; try { Hh = JSON.parse(M.kv('av820_hist') || '[]'); } catch (e) {} T('a lista completa do resumo fica guardada para consulta (av820_hist)', Hh.length === 8 && Hh.some(y => /980000001/.test(y.det) && y.n === 2), Hh.map(y => y.tit)); }
  // repetição depois do resumo
  await W.avisaNtfy(M.env, 'Anexar documento no banco (4º aviso)', 'Fulano — C6 nº 980000001: ainda não');
  T('o mesmo aviso depois do resumo não volta por 6 horas', M.guardados().length === 0 && M.cnt('b820_rep') === 1 && M.avn().length === n0 + 1 && /repetido: já mostrei/.test(M.reg()), { g: M.guardados(), rep: M.cnt('b820_rep') });
  await W.avisaNtfy(M.env, 'Anexar documento no banco', 'Novo — C6 nº 980000055: o robô NÃO conseguiu anexar');
  T('aviso NOVO (outra proposta) entra normalmente', M.guardados().length === 1);
  anda(M, 30); T('resumo é de hora em hora: 30 min depois ainda não sai outro', (await W.av820Varre(M.env)) === 0);
  anda(M, 31); T('1 h depois do anterior sai o próximo', (await W.av820Varre(M.env)) === 1 && M.avn().length === n0 + 2 && /nada para você fazer · 1 com o engenheiro/.test(M.avn().slice(-1)[0].texto), M.avn().slice(-1));
  anda(M, 6 * 60); await W.avisaNtfy(M.env, 'Anexar documento no banco (9º aviso)', 'Fulano — C6 nº 980000001: ainda não');
  T('passadas as 6 horas, o aviso que continua pendente volta a aparecer', M.guardados().length === 1); }

// ---------- 3. de noite ----------
{ const M = mundo({ agora: Date.UTC(2026, 11, 24, 2, 0, 0) });   // 23:00 de Brasília
  await W.avisaNtfy(M.env, 'FullConsig sem resposta', 'x'); anda(M, 10);
  T('de noite o resumo não sai', (await W.av820Varre(M.env)) === 0 && M.avn().length === 0 && M.guardados().length === 1);
  await W.avisaNtfy(M.env, '⚠️ Robô parado', 'não bate há 10 min');
  T('de noite o aviso "na hora" continua saindo na hora', M.avn().length === 1 || M.S.modelos.length === 1, { avn: M.avn().length, mod: M.S.modelos.length });
  AGORA = Date.UTC(2026, 11, 24, 10, 1, 0); M.vivo();   // 07:01 de Brasília
  T('às 7h o resumo da noite sai', (await W.av820Varre(M.env)) === 1 && /Resumo da hora/.test(M.avn().slice(-1)[0].texto)); }

// ---------- 4. computador desligado ----------
{ const M = mundo({ desligado: 1 });
  await W.avisaNtfy(M.env, 'Anexar documento no banco', 'Fulano — C6 nº 980000001'); AGORA += 10 * MIN;
  T('computador desligado: o resumo espera (não gasta modelo pago)', (await W.av820Varre(M.env)) === 0 && M.S.modelos.length === 0 && M.guardados().length === 1, { mod: M.S.modelos, g: M.guardados().length });
  await W.avisaNtfy(M.env, '🏦 ANÁLISE CORBAN — C6', 'C6 nº 980000001');
  T('computador desligado: o aviso "na hora" vai pelo modelo, como antes', M.S.modelos.length === 1 && /ANÁLISE CORBAN/.test(M.S.modelos[0]), M.S.modelos);
  M.vivo(); T('computador de volta: o resumo sai', (await W.av820Varre(M.env)) === 1 && M.guardados().length === 0); }

// ---------- 5. chave desligada ----------
{ const M = mundo({ env: { B820: '0' } });
  await W.avisaNtfy(M.env, 'Anexar documento no banco (2º aviso)', 'Fulano — C6 nº 980000001');
  T('B820 = 0 → como antes: todo aviso sai na hora', M.avn().length === 1 && M.guardados().length === 0, { avn: M.avn().length });
  anda(M, 70); T('B820 = 0 → não existe resumo', (await W.av820Varre(M.env)) === 0);
  await W.docAvLote698(M.env, [['Anexar documento no banco', 'A — C6 nº 980000001'], ['Anexar documento no banco', 'B — C6 nº 980000002'], ['Anexar documento no banco', 'C — C6 nº 980000003']]);
  T('B820 = 0 → documentos saem em um lote, como antes', M.avn().some(x => /Anexar documento no banco — 3 documentos/.test(x.texto)), M.avn().map(x => x.texto.slice(0, 90))); }

// ---------- 6. documentos pendentes: um por proposta no resumo ----------
{ const M = mundo();
  await W.docAvLote698(M.env, [['Anexar documento no banco', 'A — C6 nº 980000001'], ['Anexar documento no banco (2º aviso)', 'B — C6 nº 980000002'], ['Anexar documento no banco', 'C — C6 nº 980000003']]);
  T('3 documentos pendentes → 3 linhas guardadas (uma por proposta), nada na hora', M.guardados().length === 3 && M.avn().length === 0, M.guardados().map(x => x.det));
  await W.docAvLote698(M.env, [['Anexar documento no banco (2º aviso)', 'A — C6 nº 980000001'], ['Anexar documento no banco (3º aviso)', 'B — C6 nº 980000002']]);
  T('os mesmos documentos na volta seguinte não criam linhas novas', M.guardados().length === 3 && M.guardados().filter(x => x.n === 2).length === 2, M.guardados().map(x => x.n)); }

// ---------- 7. resumo grande cabe na mensagem ----------
{ const L = []; for (let i = 0; i < 20; i++) L.push({ t: T0 + i, tit: 'Cliente sem resposta: Cliente ' + i + ' 55119000008' + (10 + i), det: 'escreveu há 2 h e ninguém respondeu no Zap (chamei o agente 2 vezes). Última dele: "bom dia, tudo bem?"', sig: 's' + i, n: 1 });
  for (let i = 0; i < 9; i++) L.push({ t: T0 + i, tit: 'Assunto de sistema ' + i, det: 'x', sig: 'e' + i, n: 1 });
  const X = W.av820Texto(L);
  T('20 para ela ver → mostra os primeiros, diz quantos faltam e ainda cabe a linha do engenheiro', /\(20\)/.test(X.det) && /… e mais 1[4-7] \(peça a lista ao Claude\)/.test(X.det) && /🛠 \*Com o engenheiro\* \(9\)/.test(X.det) && /e outros/.test(X.det) && X.det.length <= 880 && X.seu === 20 && X.eng === 9, { n: X.det.length, det: X.det }); }

// ---------- 8. rodapé de cliente ----------
T('aviso para a Stefany sai SEM o rodapé "toque no link"', W.waRodape712('AVN_abc123', 'texto do aviso', {}) === 'texto do aviso');
T('mensagem para cliente continua com o rodapé', /toque no link azul/.test(W.waRodape712('RPT_1_0_2026-12-23_abc', 'Oi!', {})) && /toque no link azul|wa\.me\/message/.test(W.waRodape712('DESBWA_1_2026-12-23', 'Oi!', {})));
T('B820 = 0 → como antes: o aviso dela leva o rodapé', /toque no link azul/.test(W.waRodape712('AVN_abc123', 'texto do aviso', { B820: '0' })));

console.log(`B820: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
