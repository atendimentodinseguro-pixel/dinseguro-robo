// Teste do B828 — follow-up da manhã pelo WhatsApp Web para quem está com a janela de 24 h do Zap fechada.
// uso: TZ=UTC node --no-warnings nuvem/teste_b828.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 13, 0, 0);   // 10:00 em Brasília (o follow-up do Zap roda das 09:35 às 12:10)
let AGORA = T0; const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b828_teste.mjs', SRC.replace('export default {', 'const WORKER828 = {') + '\nexport { fupmRoda, fupmWa828, ZEL_TX };\n');
const W = await import('/tmp/worker_b828_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const DIA = '2026-12-23', LINK = 'https://facta.ly/abc123teste';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER)");
const fone = i => '55119' + String(70008280 + i), conv = i => 'aaaaaaaaaaaaaaaaaaaa' + String(8280 + i);
const msg = (autor, hAtras, tx) => ({ autor, createdAt: new DataReal(AGORA - hAtras * H).toISOString(), mensagem: { mensagem: tx || 'oi' } });
const SIMUL = 'Simulação pronta! Valor na conta: R$ 5.000,00 em 108x, parcela de R$ 120,00. Posso seguir?';
// conversas-modelo: o cliente falou pela última vez há "hCli" horas; nós mandamos simulação ou link depois
const conversa = (tipo, hCli) => tipo === 'sim' ? [msg('usuario', hCli + 0.2, 'quero simular'), msg('atendente', hCli + 0.1, SIMUL), msg('usuario', hCli, 'vou ver')] : tipo === 'link' ? [msg('usuario', hCli + 0.2, 'sim'), msg('atendente', hCli - 0.1 > 0 ? hCli - 0.1 : hCli, 'Pronto! É só confirmar pelo celular 👇\n' + LINK), msg('usuario', hCli, 'depois eu faço')].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)) : tipo === 'outra' ? [msg('usuario', hCli + 0.1, 'oi, quero saber de empréstimo'), msg('atendente', hCli + 0.05, 'Me manda o seu CPF, por favor?'), msg('usuario', hCli, 'depois mando')] : [];
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { zap: [], pedidos: [], C: {}, prop: o.prop || null, lidas: 0 };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/zapresponder/.test(u)) { let mm;
      if ((mm = u.match(/\/api\/v2\/conversations\/chatId\/(\d+)/))) { const i = Object.keys(S.C).find(k => S.C[k].fone.slice(-8) === mm[1].slice(-8)); return i !== undefined ? R({ conversations: [{ _id: conv(+i), isFechado: false, pushName: 'Cliente ' + i, sessionId: 'sid' + i /* B927: conversa aberta do Zap tem departamento (sem ele o envio de verdade dá 404) */ }] }) : R({}, 404); }
      if ((mm = u.match(/\/api\/v2\/conversations\/([0-9a-f]{24})\/messages/))) { const i = Object.keys(S.C).find(k => conv(+k) === mm[1]); S.lidas++; return R({ messages: i !== undefined ? (typeof S.C[i].ms === 'function' ? S.C[i].ms() : S.C[i].ms) : [] }); }
      if (m === 'POST') { if (b.message !== undefined || b.number !== undefined) S.zap.push({ para: String(b.number || b.chatId || ''), texto: String(b.message || '') }); return R({ ok: true }); }
      return R({}, 404); }
    if (/newcorban/.test(u)) { if (/\/proposals\?search=/.test(u)) return R({ data: S.prop ? [S.prop] : [] }); if (/\/observations/.test(u)) return R({ data: [] }); return R({ data: [], meta: {} }); }
    return R({}); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 24 * H));
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const fila = () => { try { return JSON.parse(kv('wa_ord') || '[]'); } catch (e) { return []; } };
  const res = i => { try { return (JSON.parse(kv('fupm:' + DIA) || '{}').r || {})[fone(i).slice(-8)] || null; } catch (e) { return null; } };
  const reg = () => { let t = ''; for (const k of ['log:zel', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  // cliente de ONTEM (o agente foi chamado ontem às 19h de Brasília)
  const cliente = (i, tipo, hCli, extra = {}) => { S.C[i] = { fone: fone(i), ms: extra.ms || conversa(tipo, hCli) }; db.prepare('INSERT OR REPLACE INTO ag (fone, t, conv, visto, livre) VALUES (?, ?, ?, 0, 0)').run(fone(i), Date.UTC(2026, 11, 22, 22, 0, 0) + i * 1000, extra.bm ? 'bm:ABCDEFGHIJKLMNOP' + String(1000 + i) : conv(i)); if (extra.P) db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(fone(i), extra.P.st || 'link', AGORA, JSON.stringify(Object.assign({ fone: fone(i), fEnvio: fone(i), conv: conv(i), sid: 'sid' + i }, extra.P))); };
  poe('batida_viva', String(AGORA));
  return { env, S, KVM, kv, poe, cnt, fila, res, reg, cliente };
}
const roda = async M => { AGORA += 2 * MIN; M.poe('batida_viva', String(AGORA)); return W.fupmRoda(M.env); };
const PROP = { id: 77, stage: 'awaiting_formalization', customer: { cpf: '01234567890', name: 'CLIENTE TESTE' }, proposal: { bank: { name: 'FACTA' } }, bank_reference: { proposal_number: '125000077', formalization_link: LINK, bank_status: 'PENDENTE FORMALIZACAO', bank_status_description: 'PENDENTE FORMALIZACAO' }, dates: { created_at: '2026-12-22 16:00:00' } };

// ───── 1. janela do Zap fechada + simulação → mesmo texto padrão pela fila do WhatsApp Web ─────
{ const M = mundo(); M.cliente(1, 'sim', 26); await W.fupmRoda(M.env); const F = M.fila();
  T('1 um item na fila do WhatsApp Web, com identificador do dia e telefone com 13 dígitos', F.length === 1 && F[0].h === 'FUPMWA_' + fone(1).slice(-8) + '_' + DIA && F[0].fone === fone(1) && F[0].t === AGORA, F);
  T('1 o texto é o MESMO do follow-up do Zap (simulação)', F.length === 1 && F[0].texto === 'Bom dia! 😊 Passando para saber se você ainda tem interesse na simulação que te mandei. Se quiser, já deixo tudo pronto pra você: é só responder *SIM* 🙏', F[0] && F[0].texto);
  T('1 nada sai pelo Zap (a janela está fechada) e o agente não é chamado', M.S.zap.length === 0 && !/agente chamado/.test(M.reg()), [M.S.zap, M.reg()]);
  T('1 resultado do dia: enviado pelo WhatsApp Web', M.res(1) && /^enviado pelo WhatsApp Web \(janela do Zap fechada, sim\)/.test(M.res(1).r), M.res(1));
  T('1 registro e contadores', /FOLLOW-UP DA MANHÃ pelo WhatsApp Web \(janela do Zap fechada, sim\) → na fila do robô \(B828\)/.test(M.reg()) && M.cnt('b828_wa') === 1 && M.kv('fupmwa_n:' + DIA) === '1', M.reg());
  await roda(M); await roda(M);
  T('1 nas voltas seguintes não repete (1 item, 1 contagem)', M.fila().length === 1 && M.cnt('b828_wa') === 1, M.fila().length); }

// ───── 2. janela fechada + link ainda válido → texto do link ─────
{ const M = mundo({ prop: PROP }); M.cliente(2, 'link', 25, { P: { st: 'link', cpf: '01234567890', nm: 'Joana', link: LINK, lib: '4.321,00' } }); await W.fupmRoda(M.env); const F = M.fila();
  T('2 texto padrão do link, com o nome, o valor e o link', F.length === 1 && F[0].texto === 'Bom dia, Joana! 😊 A sua proposta de *R$ 4.321,00* continua pronta, só falta você confirmar pelo celular. É rapidinho 👇\n' + LINK && F[0].nome === 'Joana', F[0]);
  T('2 conferiu o link no New Corban antes', M.S.pedidos.some(p => /\/proposals\?search=1234567890/.test(p)), M.S.pedidos.filter(p => /proposals/.test(p))); }
{ const M = mundo({ prop: Object.assign({}, PROP, { stage: 'canceled' }) }); M.cliente(2, 'link', 25, { P: { st: 'link', cpf: '01234567890', nm: 'Joana', link: LINK, lib: '4.321,00' } }); await W.fupmRoda(M.env);
  T('2 link de proposta cancelada: NÃO manda', M.fila().length === 0 && /^janela fechada \(link não conferido/.test(M.res(2).r), M.res(2)); }
{ const M = mundo({ prop: Object.assign({}, PROP, { stage: 'in_progress' }) }); M.cliente(2, 'link', 25, { P: { st: 'link', cpf: '01234567890', nm: 'Joana', link: LINK, lib: '4.321,00' } }); await W.fupmRoda(M.env);
  T('2 proposta que já passou da assinatura: NÃO manda link pelo WhatsApp Web', M.fila().length === 0 && /^janela fechada \(link não conferido/.test(M.res(2).r), M.res(2)); }

// ───── 3. o que NÃO muda ─────
{ const M = mundo(); M.cliente(3, 'sim', 20); await W.fupmRoda(M.env);
  T('3 janela do Zap ABERTA: continua indo pelo Zap, nada no WhatsApp Web', M.fila().length === 0 && M.S.zap.length === 1 && /Passando para saber se você ainda tem interesse/.test(M.S.zap[0].texto) && /^enviado \(sim\)/.test(M.res(3).r), [M.fila(), M.S.zap, M.res(3)]); }
{ const M = mundo(); M.cliente(4, 'outra', 26); await W.fupmRoda(M.env);
  T('3 janela fechada sem link nem simulação (sem texto padrão): continua "janela fechada", sem WhatsApp Web e sem agente', M.fila().length === 0 && M.res(4).r === 'janela fechada' && M.S.zap.length === 0, M.res(4)); }
{ const M = mundo(); M.cliente(5, 'sim', 26, { ms: conversa('sim', 26).concat([msg('usuario', 0.5, 'bom dia')]) }); await W.fupmRoda(M.env);
  T('3 cliente que já falou hoje: nada', M.fila().length === 0 && M.res(5).r === 'já falou hoje', M.res(5)); }
{ const M = mundo(); M.cliente(6, 'sim', 26, { ms: conversa('sim', 26).concat([msg('usuario', 25.5, 'não quero mais')]) }); await W.fupmRoda(M.env);
  T('3 cliente que desistiu: nada', M.fila().length === 0 && M.res(6).r === 'sair', M.res(6)); }
{ const M = mundo(); M.cliente(7, 'sim', 26, { bm: 1 }); await W.fupmRoda(M.env);
  T('3 conversa do Botmaker: o B828 não entra', M.fila().length === 0, [M.fila(), M.res(7)]); }
{ const M = mundo({ env: { B828: '0' } }); M.cliente(1, 'sim', 26); await W.fupmRoda(M.env);
  T('3 B828 = 0: volta ao "janela fechada" de antes', M.fila().length === 0 && M.res(1).r === 'janela fechada', M.res(1)); }

// ───── 4. travas ─────
{ const M = mundo(); M.cliente(1, 'sim', 26); M.KVM.set('k773_' + fone(1), '1'); await W.fupmRoda(M.env);
  T('4 etiqueta "quer cancelar": não manda', M.fila().length === 0 && /^(janela fechada \()?etiqueta 00 K/.test(M.res(1).r), M.res(1)); }
{ const M = mundo(); M.cliente(1, 'sim', 26); M.poe('wa_ord', [{ h: 'DESBWA_55_' + DIA, fone: fone(1), nome: 'x', texto: 'desbloqueio', t: AGORA - 30 * MIN }]); await W.fupmRoda(M.env);
  T('4 telefone que já tem mensagem nossa de hoje na fila do WhatsApp Web: não manda outra', M.fila().length === 1 && /^janela fechada \(já tem mensagem nossa de hoje/.test(M.res(1).r), [M.fila().map(x => x.h), M.res(1)]); }
{ const M = mundo(); M.cliente(1, 'sim', 26); M.poe('batida_viva', String(AGORA - 10 * MIN)); await W.fupmRoda(M.env);
  T('4 robô do WhatsApp Web parado: não põe na fila e deixa marcado para tentar depois', M.fila().length === 0 && M.res(1) && /^tentar: WhatsApp Web/.test(M.res(1).r) && M.res(1).wa828 === 1 && !M.res(1).k, M.res(1));
  const lidas = M.S.lidas; AGORA += 2 * MIN; await W.fupmRoda(M.env);
  T('4 com o robô ainda parado a conversa não é relida à toa', M.S.lidas === lidas && M.fila().length === 0, [lidas, M.S.lidas]);
  await roda(M);
  T('4 o robô voltou: a conversa é relida e a mensagem entra na fila', M.fila().length === 1 && /^enviado pelo WhatsApp Web/.test(M.res(1).r), [M.fila().length, M.res(1)]); }
{ const M = mundo(); M.cliente(1, 'sim', 26); M.poe('batida_viva', String(AGORA - 10 * MIN)); await W.fupmRoda(M.env); M.S.C[1].ms = conversa('sim', 26).concat([msg('usuario', 0.01, 'oi, bom dia')]); await roda(M);
  T('4 esperando a vez e o cliente escreveu hoje: não manda mais (relê antes de mandar)', M.fila().length === 0 && M.res(1).r === 'já falou hoje', M.res(1)); }

// ───── 5. ritmo: 2 por volta e teto do dia ─────
{ const M = mundo(); for (let i = 1; i <= 5; i++) M.cliente(i, 'sim', 26); await W.fupmRoda(M.env);
  T('5 primeira volta: só 2 vão para a fila; os outros 3 ficam para a próxima', M.fila().length === 2 && [3, 4, 5].every(i => M.res(i) && /^tentar: WhatsApp Web na próxima volta/.test(M.res(i).r) && M.res(i).wa828 === 1), [M.fila().length, M.res(3), M.res(5)]);
  await roda(M); T('5 segunda volta: mais 2', M.fila().length === 4, M.fila().length);
  await roda(M); T('5 terceira volta: o último', M.fila().length === 5 && [1, 2, 3, 4, 5].every(i => /^enviado pelo WhatsApp Web/.test(M.res(i).r)) && new Set(M.fila().map(x => x.h)).size === 5, M.fila().map(x => x.h)); }
{ const M = mundo({ env: { FUPM_WA_VOLTA: '6', FUPM_WA_DIA: '3' } }); for (let i = 1; i <= 5; i++) M.cliente(i, 'sim', 26); await W.fupmRoda(M.env);
  T('5 teto do dia (3): o 4º e o 5º não vão hoje', M.fila().length === 3 && [4, 5].every(i => /^janela fechada \(teto de 3 por dia/.test(M.res(i).r)), [M.fila().length, M.res(4), M.res(5)]); }
{ const M = mundo(); M.cliente(1, 'sim', 26); M.cliente(2, 'sim', 20); M.cliente(3, 'outra', 26); await W.fupmRoda(M.env);
  T('5 mistura: fechada com simulação → WhatsApp Web; aberta → Zap; fechada sem texto padrão → nada', M.fila().length === 1 && M.fila()[0].fone === fone(1) && M.S.zap.length === 1 && M.res(3).r === 'janela fechada', [M.fila().map(x => x.fone), M.S.zap.length, M.res(3)]); }

// ───── 6. o código ─────
T('6 chaves B828, FUPM_WA_VOLTA e FUPM_WA_DIA', /String\(env\.B828 \|\| '1'\) !== '0'/.test(SRC) && /\+env\.FUPM_WA_VOLTA \|\| 2/.test(SRC) && /\+env\.FUPM_WA_DIA \|\| 25/.test(SRC));
T('6 só conversa do Zap e só as fases com texto padrão', SRC.includes("if (b828 && !bm && (F.f === 'link' || F.f === 'sim')) {"));
T('6 o texto do WhatsApp Web é montado igual ao do Zap (mesma frase do link, mesma função da simulação)', (SRC.match(/' continua pronta, só falta você confirmar pelo celular\. É rapidinho 👇\\n' \+ F\.link/g) || []).length === 2 && (SRC.match(/tx = ZEL_TX\.s2\(\)/g) || []).length === 2);
T('6 o resumo do dia conta o WhatsApp Web como enviado', /^enviado/.test('enviado pelo WhatsApp Web (janela do Zap fechada, sim)') && SRC.includes("if (/^enviado|já tinha recebido/.test(r)) c.enviados++;"));
console.log(`B828: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
