// Teste do B846 — recado contra golpe no pós-venda: 30 minutos depois da avaliação, das 8h às 21h, uma vez por cliente.
// uso: TZ=UTC node --no-warnings nuvem/teste_b846.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nome, telefone e conversa inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 18, 0, 0);   // quarta 23/12/2026, 15:00 de Brasília
let AGORA = T0;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b846_teste.mjs', SRC.replace('export default {', 'const WORKER846 = {') + '\nexport { golpeAgenda846, golpeVarre846, GOLPE_TX846, GOLPE_RE846, golpeMin846, b846On };\n');
const W = await import('/tmp/worker_b846_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000, H = 3600000, DIA = 86400000;
const FONE = '5511900000846', F8 = FONE.slice(-8), CONV = 'c'.repeat(24);
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) {
  AGORA = T0;
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map(); const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { msgs: o.msgs || [], envios: [], notas: [], falha: o.falha || 0 };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); let corpo = {}; try { corpo = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (m === 'GET' && /\/api\/v2\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: S.msgs });
    if (m === 'POST' && /\/api\/whatsapp\/message\//.test(u)) { if (S.falha) return R({ erro: 'janela fechada' }, S.falha); S.envios.push({ para: corpo.number, texto: String(corpo.message || '') }); return R({ ok: true }); }
    if (m === 'POST' && /\/conversation\/[0-9a-f]{24}\/comment/.test(u)) { S.notas.push(String(corpo.text || '')); return R({ ok: true }); }
    return R({}); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const J = k => { try { return JSON.parse(kv(k) || 'null'); } catch (e) { return null; } };
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const P = Object.assign({ fone: FONE, fEnvio: FONE, sid: 'dep846', conv: CONV, nm: 'Maria', st: 'pos' }, o.P || {});
  return { env, S, P, kv, J, reg, cnt, KVM };
}
const msg = (autor, t, texto) => ({ autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: texto } });
const AVAL = t => msg('atendente', t, 'Você é a nossa estrela guia ⭐ deixe sua avaliação clicando aqui');

// ───────── A. o texto aprovado ─────────
const tx = W.GOLPE_TX846('Maria');
T('texto aprovado: título com o nome', tx.startsWith('🔒 *Um recado importante para a sua segurança, Maria*\n\nAgora que o seu empréstimo foi pago, pode aparecer alguém entrando em contato dizendo que:'));
T('texto aprovado: os 3 golpes', tx.includes('• a sua parcela ficou maior que o normal ou teve um "ajuste";\n• você precisa *devolver* uma parte do valor para corrigir a parcela;\n• tem que pagar *seguro, taxa, multa* ou fazer um *estorno*.'));
T('texto aprovado: os 3 nuncas', tx.includes('⚠️ *Isso é tentativa de golpe.*\n\n✅ *Nunca devolva nenhum valor*, para ninguém.\n✅ *Nunca faça PIX, transferência ou pagamento* de seguro, taxa, multa ou estorno.\n✅ Não acredite em quem disser que a parcela mudou e que você precisa devolver dinheiro para acertar.'));
T('texto aprovado: fecho', tx.endsWith('A Dinseguro e o banco *nunca pedem dinheiro de volta* nem pagamento nenhum. Se alguém te pedir, não pague e me chama aqui antes 💙'));
T('sem nome: título sem vírgula sobrando', W.GOLPE_TX846('').startsWith('🔒 *Um recado importante para a sua segurança*\n'));
T('o texto é reconhecido como "já na conversa"', W.GOLPE_RE846.test(tx));
T('prazo: 30 min; mínimo 5; máximo 240', W.golpeMin846({}) === 30 && W.golpeMin846({ GOLPE_MIN: '1' }) === 5 && W.golpeMin846({ GOLPE_MIN: '999' }) === 240 && W.golpeMin846({ GOLPE_MIN: '45' }) === 45);

// ───────── B. marcar ─────────
let M = mundo(); let r = await W.golpeAgenda846(M.env, M.P, AGORA, 'avaliação pela nuvem'); let G = M.J('golpe:' + F8);
T('marca o recado para 30 min depois da avaliação', r === 1 && G && G.t === T0 + 30 * MIN && G.t0 === T0 && G.fone === FONE && G.conv === CONV && G.nm === 'Maria', G);
T('registro', M.reg().some(l => /RECADO CONTRA GOLPE: marcado para 30 min depois da avaliação \(avaliação pela nuvem\)/.test(l)), M.reg());
r = await W.golpeAgenda846(M.env, M.P, AGORA + 5 * MIN, 'de novo'); T('marcar de novo não muda a hora nem duplica', r === 0 && M.J('golpe:' + F8).t === T0 + 30 * MIN);
M = mundo({ env: { B846: '0' } }); r = await W.golpeAgenda846(M.env, M.P, AGORA, 'x'); T('B846 = 0: não marca', r === 0 && !M.kv('golpe:' + F8));
M = mundo({ P: { sid: 'bm:abc', conv: 'bm:abc' } }); r = await W.golpeAgenda846(M.env, M.P, AGORA, 'x'); T('conversa do Botmaker: não marca', r === 0 && !M.kv('golpe:' + F8));
M = mundo({ P: { fEnvio: '', fone: '119' } }); r = await W.golpeAgenda846(M.env, M.P, AGORA, 'x'); T('telefone inválido: não marca', r === 0);

// ───────── C. mandar ─────────
const pronto = async (o = {}) => { const m = mundo(o); await W.golpeAgenda846(m.env, m.P, T0, 'avaliação pela nuvem'); m.S.msgs = (o.msgs || [AVAL(T0)]); return m; };
M = await pronto(); AGORA = T0 + 29 * MIN; r = await W.golpeVarre846(M.env);
T('29 min depois: ainda não manda', r === 0 && M.S.envios.length === 0);
AGORA = T0 + 31 * MIN; r = await W.golpeVarre846(M.env);
T('31 min depois: manda o recado, com o nome', r === 1 && M.S.envios.length === 1 && M.S.envios[0].para === FONE && M.S.envios[0].texto.includes('Um recado importante para a sua segurança, Maria') && M.S.envios[0].texto.includes('Isso é tentativa de golpe'), M.S.envios);
T('marca como feito (uma vez por cliente) e tira da fila', !M.kv('golpe:' + F8) && /\|enviado$/.test(String(M.kv('golpe_ok_' + F8))), { ok: M.kv('golpe_ok_' + F8) });
T('nota na conversa e contador', M.S.notas.some(n => /recado contra golpe enviado/.test(n)) && M.cnt('b846_enviado') === 1, M.S.notas);
AGORA += 10 * MIN; r = await W.golpeVarre846(M.env); T('na volta seguinte não manda de novo', r === 0 && M.S.envios.length === 1);
r = await W.golpeAgenda846(M.env, M.P, AGORA, 'outro empréstimo'); T('o mesmo cliente não é marcado de novo (uma vez por cliente)', r === 0 && !M.kv('golpe:' + F8));

// a conversa andou depois da avaliação → espera 30 min de silêncio
M = await pronto({ msgs: [AVAL(T0), msg('usuario', T0 + 20 * MIN, 'Muito obrigada!'), msg('atendente', T0 + 25 * MIN, 'Nós que agradecemos 💙')] }); AGORA = T0 + 31 * MIN; r = await W.golpeVarre846(M.env);
T('conversa andou (última mensagem há 6 min): não manda agora', r === 0 && M.S.envios.length === 0 && M.J('golpe:' + F8).t === T0 + 55 * MIN, M.J('golpe:' + F8));
AGORA = T0 + 56 * MIN; r = await W.golpeVarre846(M.env); T('30 min depois da última mensagem: manda', r === 1 && M.S.envios.length === 1);
// notas internas e mensagens de sistema não contam como conversa
M = await pronto({ msgs: [AVAL(T0), msg('comentario', T0 + 28 * MIN, 'nota do agente'), msg('system', T0 + 29 * MIN, 'etiqueta')] }); AGORA = T0 + 31 * MIN; r = await W.golpeVarre846(M.env);
T('nota interna e mensagem de sistema não seguram o recado', r === 1 && M.S.envios.length === 1);
// já está na conversa
M = await pronto({ msgs: [AVAL(T0), msg('atendente', T0 + 10 * MIN, W.GOLPE_TX846('Maria'))] }); AGORA = T0 + 45 * MIN; r = await W.golpeVarre846(M.env);
T('o recado já está na conversa (o agente mandou): não repete', r === 0 && M.S.envios.length === 0 && /já estava na conversa/.test(String(M.kv('golpe_ok_' + F8))), M.kv('golpe_ok_' + F8));
// horário
M = await pronto(); AGORA = Date.UTC(2026, 11, 24, 0, 30, 0); r = await W.golpeVarre846(M.env); T('21:30: não manda (fora das 8h–21h)', r === 0 && M.S.envios.length === 0 && !!M.kv('golpe:' + F8));
AGORA = Date.UTC(2026, 11, 24, 11, 5, 0); r = await W.golpeVarre846(M.env); T('no dia seguinte às 8:05: manda', r === 1 && M.S.envios.length === 1);
// não saiu → tenta de novo em 1 h, até 3 vezes
M = await pronto({ falha: 400 }); AGORA = T0 + 31 * MIN; r = await W.golpeVarre846(M.env); G = M.J('golpe:' + F8);
T('não saiu (janela fechada): fica para daqui a 1 h', r === 0 && G && G.n === 1 && G.t === AGORA + 60 * MIN && !M.kv('golpe_ok_' + F8), G);
AGORA += 61 * MIN; await W.golpeVarre846(M.env); AGORA += 61 * MIN; await W.golpeVarre846(M.env);
T('na 3ª falha desiste e registra', !M.kv('golpe:' + F8) && /não saiu em 3 tentativas/.test(String(M.kv('golpe_ok_' + F8))) && M.S.envios.length === 0, M.kv('golpe_ok_' + F8));
M = await pronto({ falha: 400 }); AGORA = T0 + 31 * MIN; await W.golpeVarre846(M.env); M.S.falha = 0; AGORA += 61 * MIN; r = await W.golpeVarre846(M.env);
T('se na 2ª tentativa a conversa abriu: manda', r === 1 && M.S.envios.length === 1);
// não mexer
M = await pronto(); M.KVM.set('nao_mexer', JSON.stringify({ [F8]: 1 })); db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('nao_mexer', JSON.stringify({ [F8]: 1 }), T0 + 30 * DIA); AGORA = Date.UTC(2026, 11, 24, 13, 0, 0);   /* 10:00 do dia seguinte: depois da leitura anterior da lista (a nuvem guarda a lista por 15 s) */ r = await W.golpeVarre846(M.env);
T('cliente da lista de não mexer: não recebe', r === 0 && M.S.envios.length === 0 && /não mexer/.test(String(M.kv('golpe_ok_' + F8))), { e: M.S.envios.length, ok: M.kv('golpe_ok_' + F8) });
// marca velha
M = await pronto(); AGORA = T0 + 2 * DIA + H; AGORA = Date.UTC(2026, 11, 25, 19, 0, 0) + H; r = await W.golpeVarre846(M.env);
T('marca com mais de 2 dias: desiste sem mandar', r === 0 && M.S.envios.length === 0 && /desisti/.test(String(M.kv('golpe_ok_' + F8))), M.kv('golpe_ok_' + F8));
M = await pronto({ env: { B846: '0' } }); db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('golpe:' + F8, JSON.stringify({ t: T0, t0: T0 - 30 * MIN, fone: FONE, sid: 'dep846', conv: CONV, nm: 'Maria' }), T0 + DIA); AGORA = T0 + 5 * MIN; r = await W.golpeVarre846(M.env);
T('B846 = 0: não manda nem o que já estava marcado', r === 0 && M.S.envios.length === 0);
// no máximo 3 por volta
M = mundo(); for (let i = 1; i <= 5; i++) db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('golpe:9000084' + i, JSON.stringify({ t: T0 - MIN, t0: T0 - 31 * MIN, fone: '551190000084' + i, sid: 'dep846', conv: '', nm: 'Cliente' + i }), T0 + DIA); r = await W.golpeVarre846(M.env);
T('no máximo 3 recados por volta', r === 3 && M.S.envios.length === 3, M.S.envios.length);

// ───────── D. os 3 pontos em que o recado é marcado e a volta de 1 minuto ─────────
T('pós-pagamento da nuvem: marca quando a /102 + /103 sai', /if \(r1\.ok\) await golpeAgenda846\(env, P, ag, 'avaliação pela nuvem'\); return 1; \}/.test(SRC));
T('pós-pagamento da nuvem: marca quando a avaliação já estava na conversa', /a \/102 já estava na conversa\)'\); await golpeAgenda846\(env, P, ag, 'avaliação já na conversa'\); return 0; \}/.test(SRC));
T('pedido AVALIACAO do agente: marca', /enviadas inteiras a pedido do agente'[^;]*\); await golpeAgenda846\(env, P, Date\.now\(\), 'avaliação a pedido do agente'\); return 1; \}/.test(SRC));
T('a /W40 sozinha (antes da avaliação) NÃO marca', !/W40 enviada inteira a pedido do agente'\); await golpeAgenda846/.test(SRC));
T('a volta de 1 em 1 minuto chama o envio', /try \{ await f2VideoVigia\(env\); \} catch \(e\) \{\} try \{ await golpeVarre846\(env\); \} catch \(e\) \{\}/.test(SRC));

console.log('B846: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
