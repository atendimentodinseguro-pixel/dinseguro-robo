// Teste SEM ENVIO da B1328 (Stefany 30/12/2026 07:38 "Agora dá para mandar o vídeo no lugar de link nos disparo" · 09:36 "Disparos ainda chegando com o vídeo em link"):
// pelo número web (Atendimento 8/11/12, B1277) a mensagem que leva o link de um vídeo sai em partes: texto, VÍDEO como arquivo, texto. Código REAL da nuvem, banco e internet de mentira, dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1328.mjs   (WORKER=/caminho ou W8SRC=/caminho testa outra cópia do worker). O arnês é o do teste_b1277.mjs.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 29, 20, 11, 0); let AGORA = T0;   // terça 29/12/2026, 17:11 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const stReal = globalThis.setTimeout; let DORMIU = [], aoDormir = null; globalThis.setTimeout = (f, ms, ...a) => { if (+ms > 0) { DORMIU.push(+ms); AGORA += +ms; } return stReal(async () => { if (aoDormir) { const g = aoDormir; aoDormir = null; await g(); } f(...a); }, 0); };
const SRC = fs.readFileSync(process.env.W8SRC || process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const TEM = /const partes1328 = /.test(SRC);   // o código de antes não tem a função: o teste roda nele e mostra os erros
fs.writeFileSync('/tmp/worker_b1328_teste.mjs', SRC.replace('export default {', 'const WORKER1277 = {') + '\nexport { WORKER1277, roda1277, tela1277, vivo1277, entra1277, vis1277, fecha1277, nvConv, avWebFila, manda936, resp936, wa949Varre, waOrd976, trataMiolo, trata, zrGet, est1277, daRobo976, avWebVarre, conf1277, semWa1277, AV_FONE' + (TEM ? ', partes1328' : '') + ' };\n');
const W = await import('/tmp/worker_b1328_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000, H = 3600000, DIA = 86400000, S8 = '2df13215-cc50-45c0-a163-46a5ecf1b8d5', S11 = 'c3147f80-870b-482f-b5f4-d9d5fdbe15f7', S12 = '29c898ed-1734-42b6-845f-cbe8724ded05', S5 = 'aba62f5d-8fea-44f5-830a-131a49665d5b';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT); CREATE TABLE jarec (f8 TEXT, tipo TEXT, ref TEXT, dia TEXT, t INTEGER, fone TEXT, canal TEXT, st TEXT, h TEXT, PRIMARY KEY (f8, tipo, ref, dia))");
const F = n => '55119700' + String(10000 + n), C = n => 'c'.repeat(20) + String(1000 + n);
const msg = (autor, t, tx, mais) => Object.assign({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx, type: 'text' } }, mais || {});
function mundo(o = {}) { AGORA = o.agora || T0; DORMIU = []; aoDormir = null; for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"'); const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste892/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} }, SEGREDO_URL: 's'.repeat(24) }, o.env || {});
  const S = { env9: [], notas: [], modelo: [], fecha: [], ag: [], convs: o.convs || {}, ms: o.ms || {}, res: o.res || (() => ({ http: 200, j: { error: false, response: { id: '3EB0', session: 'whatsapp' } } })) };
  globalThis.fetch = async (url, op) => { const u = String(url), m = String((op && op.method) || 'GET'); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {} const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let q;
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if ((q = u.match(/\/api\/whatsapp\/message\/([0-9a-f-]+)$/))) { if (b.type === 'template') { S.modelo.push(b); return R({ ok: true }); } S.env9.push({ sid: q[1], n: b.number, tipo: b.type, url: b.url, tx: String(b.message || ''), t: AGORA, chat: b.showInChat }); const r = S.res(q[1], b, S.env9.length); if (r.cai) throw new Error('rede'); return R(r.j || {}, r.http); }
    if ((q = u.match(/\/conversations\/chatId\/(\d+)/))) { const L = (S.convs[q[1]] || []).filter(c => /includeClosed/.test(u) || !c.isFechado); return L.length ? R({ conversation: L[0], conversations: L }) : R({}, 404); }
    if ((q = u.match(/\/conversations\/([0-9a-z]{24})\/messages/))) return R({ messages: S.ms[q[1]] || [] });
    if (/\/comment/.test(u)) { S.notas.push(String(b.text || b.message || b.comment || JSON.stringify(b))); return R({ ok: true }); } if (/conversa\/encerrar/.test(u)) { S.fecha.push(b); return R({ ok: true }); }
    return R({ ok: true, data: [], messages: [] }); };
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl || 30 * DIA)), le = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); try { return r ? JSON.parse(r.v) : null; } catch (e) { return r.v; } };
  if (o.fase !== undefined) poe('b1277_fase', o.fase); if (o.fila) poe('wa_ord', o.fila); if (o.batida !== 0) poe('batida_viva', String(AGORA));
  return { env, S, poe, le, fila: () => le('wa_ord') || [], cnt: k => Number((db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k) || {}).n || 0), lt: () => db.prepare('SELECT * FROM lt ORDER BY t').all(), log: k => { try { return JSON.parse(KVM.get('log:' + k) || '[]').map(String); } catch (e) { return []; } } }; }
const it = (h, n, tx, mais) => Object.assign({ h, fone: F(n), nome: 'Cliente', texto: tx || 'Oi! Mensagem de teste número ' + n, t: AGORA - MIN }, mais || {}), av = (h, mais) => Object.assign({ h: 'AVN_' + h, fone: W.AV_FONE, nome: 'Stefany', texto: '🔔 aviso ' + h, t: AGORA - MIN }, mais || {});
const pega = async (M, rota) => { const r = await W.WORKER1277.fetch(new Request('https://nuvem.teste/' + rota + '/' + M.env.SEGREDO_URL), M.env, { waitUntil() {} }); return await r.json(); };

const VID = 'https://cdn.jsdelivr.net/gh/atendimentodinseguro-pixel/dinseguro-robo@e24d622/midia/desbloqueio-padrao.mp4', ANU = 'https://cdn.jsdelivr.net/gh/atendimentodinseguro-pixel/dinseguro-robo@0ef673c/midia/anuencia-padrao.mp4';
const ANTES = 'Fulano, *amanhã, 31/12, é o dia!* 🎉\n\n*É desse jeito que você vai fazer* no aplicativo *Meu INSS*, em uns 2 minutos 👇', DEPOIS = 'Assiste com calma, mas *faça só amanhã*: antes disso o INSS ainda não deixa.\n\nDeixa o celular carregado e por perto 📱';
const TXV = ANTES + '\n\n' + VID + '\n\n' + DEPOIS, BOA = () => ({ http: 200, j: { error: false, response: { id: '3EB0' } } }), RUIM = (s, m) => ({ http: s || 400, j: { error: true, message: m || 'recusado' } });
const tipos = E => E.map(e => e.tipo).join(), est = async M => (await W.est1277(M.env)) || {};

/* 1) a divisão do texto */
if (TEM) { const p = W.partes1328({}, TXV); T('partes: texto de antes, vídeo, texto de depois', p.length === 3 && p[0] === ANTES && p[1] === VID && p[2] === DEPOIS, p);
  T('sem vídeo: uma parte só, igual', JSON.stringify(W.partes1328({}, 'Oi! Sem vídeo.')) === JSON.stringify(['Oi! Sem vídeo.']));
  T('B1328 = 0: uma parte só, com o link', W.partes1328({ B1328: '0' }, TXV).length === 1 && W.partes1328({ B1328: '0' }, TXV)[0] === TXV);
  T('começa pelo link: fica como era', W.partes1328({}, VID + '\n\ntexto').length === 1);
  T('link que não é vídeo (YouTube, wa.me, pdf) fica no texto', W.partes1328({}, 'Veja https://youtu.be/W-iONEV813Y e https://x.y/guia.pdf\n\nwa.me/message/ABC').length === 1);
  const d = W.partes1328({}, 'a 👇\n' + ANU + '\n\nb 👇\n' + VID + '\n\nc'); T('dois vídeos: 5 partes na ordem', d.length === 5 && d[1] === ANU && d[3] === VID && d[4] === 'c', d);
  T('termina no vídeo: 2 partes', W.partes1328({}, 'siga o vídeo 👇\n\n' + ANU).length === 2); T('texto vazio não quebra', W.partes1328({}, null).length === 1 && W.partes1328({}, '').length === 1);
} else T('a função que divide a mensagem existe (partes1328)', false);

/* 2) o caso da foto: contagem dos 90 dias com o vídeo → 3 mensagens pelo Atendimento 8 */
{ const M = mundo({ fase: 2, fila: [it('PRE90_15_2026-12-30', 1, TXV)] }); const n = await W.roda1277(M.env), E = M.S.env9;
  T('saem 3 partes, todas pelo Atendimento 8 e aparecendo na conversa', n === 1 && E.length === 3 && E.every(e => e.sid === S8 && e.n === F(1) && e.chat === true), E.map(e => [e.sid, e.tipo]));
  T('1ª: o texto de antes, sem nenhum link', !!E[0] && E[0].tipo === 'text' && /é o dia/.test(E[0].tx) && /2 minutos 👇/.test(E[0].tx) && !/https?:|mp4|wa\.me/.test(E[0].tx), E[0]);
  T('2ª: o vídeo como arquivo', !!E[1] && E[1].tipo === 'video' && E[1].url === VID && !E[1].tx, E[1]);
  T('3ª: o texto de depois com o rodapé do 0800, sem o link do vídeo', !!E[2] && E[2].tipo === 'text' && /^Assiste com calma/.test(E[2].tx) && /Para falar com a nossa equipe/.test(E[2].tx) && /wa\.me\//.test(E[2].tx) && !/mp4/.test(E[2].tx), E[2]);
  T('1,5 s ou mais entre as partes', E.length === 3 && E[1].t - E[0].t >= 1500 && E[2].t - E[1].t >= 1500, E.map(e => e.t - T0));
  const L = M.lt(), l = L[0] || {}; T('o registro guarda UMA linha com o texto inteiro, com o link', L.length === 1 && String(l.tx).includes(VID) && /Assiste com calma/.test(l.tx) && /Atendimento 8$/.test(l.de || ''), L);
  T('sai da fila como enviado e conta UM envio na cautela', M.fila()[0].ok === 1 && M.cnt('b1277_ok') === 1 && (await est(M)).nh === 1 && (await est(M)).nd === 1, [M.fila(), await est(M)]);
  T('contadores: 1 vídeo, 0 link', M.cnt('b1328_video') === 1 && M.cnt('b1328_link') === 0 && M.cnt('b1328_resto') === 0); }

/* 3) o arquivo falhou 2 vezes → o link em texto, e o resto segue */
{ const M = mundo({ fase: 2, fila: [it('DESBWA_2_d', 2, TXV)], res: (sid, b) => b.type === 'video' ? RUIM(400, 'arquivo recusado') : BOA() }); await W.roda1277(M.env); const E = M.S.env9;
  T('vídeo recusado 2 vezes → link em texto e depois o resto', tipos(E) === 'text,video,video,text,text' && E[3].tx.includes(VID) && /^Assiste com calma/.test(E[4].tx), E.map(e => [e.tipo, String(e.tx).slice(0, 30)]));
  T('contado como link, mensagem dada como enviada, erro anotado', M.cnt('b1328_link') === 1 && M.cnt('b1328_video') === 0 && M.fila()[0].ok === 1 && M.log('erro').some(x => /B1328: .*mando o link/.test(x)), M.log('erro')); }

/* 4) chave de desligar e mensagem sem vídeo */
{ const M = mundo({ fase: 2, env: { B1328: '0' }, fila: [it('DESBWA_3_d', 3, TXV)] }); await W.roda1277(M.env); T('B1328 = 0: mensagem única com o link, como era', M.S.env9.length === 1 && M.S.env9[0].tx.includes(VID) && M.fila()[0].ok === 1, M.S.env9); }
{ const M = mundo({ fase: 2, fila: [it('RPT_4', 4, 'Oi! Sem vídeo aqui.')] }); await W.roda1277(M.env); T('sem vídeo: uma mensagem só, como era', M.S.env9.length === 1 && M.S.env9[0].tipo === 'text' && M.fila()[0].ok === 1 && M.cnt('b1328_video') === 0, M.S.env9); }

/* 5) dois vídeos na mesma mensagem (anuência + desbloqueio) */
{ const tx = 'Veja como está cada uma 👇\n\n🎬 Como *confirmar* a autorização:\n' + ANU + '\n\n🎬 Como *desbloquear* o benefício:\n' + VID + '\n\nEu acompanho tudo com o banco 🙏'; const M = mundo({ fase: 2, fila: [it('ANUWA_5_d', 5, tx)] }); await W.roda1277(M.env); const E = M.S.env9;
  T('dois vídeos: texto, vídeo, texto, vídeo, texto', tipos(E) === 'text,video,text,video,text' && E[1].url === ANU && E[3].url === VID && /confirmar/.test(E[0].tx) && /desbloquear/.test(E[2].tx) && /acompanho/.test(E[4].tx), E.map(e => [e.tipo, e.url || e.tx.slice(0, 30)])); T('dois vídeos contados, um envio', M.cnt('b1328_video') === 2 && M.fila()[0].ok === 1 && (await est(M)).nh === 1); }

/* 6) o 8 caiu → tudo pelo 11, o mesmo número do começo ao fim; os três fora → nada de vídeo, fica na fila */
{ const M = mundo({ fase: 2, fila: [it('DESBWA_6_d', 6, TXV)], res: sid => sid === S8 ? RUIM(401, 'sessão desconectada') : BOA() }); await W.roda1277(M.env); const E = M.S.env9.filter(e => e.sid !== S8);
  T('o 8 caiu → as 3 partes saem pelo 11', M.S.env9.filter(e => e.sid === S8).length === 1 && E.length === 3 && E.every(e => e.sid === S11) && E[1].tipo === 'video' && M.fila()[0].ok === 1, M.S.env9.map(e => [e.sid.slice(0, 4), e.tipo])); T('registro diz Atendimento 11', /Atendimento 11$/.test((M.lt()[0] || {}).de || ''), M.lt()); }
{ const M = mundo({ fase: 2, fila: [it('DESBWA_7_d', 7, TXV)], res: () => RUIM(401, 'sessão desconectada') }); await W.roda1277(M.env); T('os três fora: só a 1ª parte foi tentada, nenhum vídeo, segue na fila', M.S.env9.length === 3 && M.S.env9.every(e => e.tipo === 'text') && !M.fila()[0].ok && M.lt().length === 0, M.S.env9.map(e => e.tipo)); }

/* 7) a última parte recusada → fica reservada; 10 min depois manda SÓ o que faltou e fecha */
{ const M = mundo({ fase: 2, fila: [it('DESBWA_8_d', 8, TXV)], res: (sid, b) => /Assiste com calma/.test(b.message || '') ? RUIM(400, 'recusou') : BOA() }); await W.roda1277(M.env); let E = M.S.env9.slice();
  T('última parte recusada 2 vezes → não marca enviado, conta um envio, anota', tipos(E) === 'text,video,text,text' && !M.fila()[0].ok && M.cnt('b1328_resto') === 1 && M.lt().length === 0 && (await est(M)).nh === 1 && M.log('erro').some(x => /B1328: .*pela metade/.test(x)), [tipos(E), M.fila(), M.log('erro')]);
  AGORA += 3 * MIN; await W.roda1277(M.env); T('3 min depois: não repete nada', M.S.env9.length === 4, tipos(M.S.env9));
  AGORA += 9 * MIN; const cid = C(8).replace(/c/g, 'e'); M.S.convs[F(8)] = [{ _id: cid, sessionId: S8 }]; M.S.ms[cid] = [msg('bot', (E[0] || {}).t || AGORA, (E[0] || {}).tx || ''), msg('bot', (E[1] || {}).t || AGORA, '', { mensagem: { mensagem: '', type: 'video', url: VID } })]; M.S.res = BOA; await W.roda1277(M.env); E = M.S.env9.slice(4);
  T('12 min depois: o começo e o vídeo estão na conversa → manda só o texto que faltou e fecha', tipos(E) === 'text' && /^Assiste com calma/.test(E[0].tx) && E[0].sid === S8 && M.fila()[0].ok === 1 && M.lt().length === 1, [tipos(E), M.fila()]); }

/* 8) a volta foi cortada no meio (reserva antiga sem resultado) */
{ const M = mundo({ fase: 2, fila: [it('DESBWA_9_d', 9, TXV)] }); M.poe('w1277:DESBWA_9_d', AGORA - 11 * MIN); const cid = C(9).replace(/c/g, 'f'); M.S.convs[F(9)] = [{ _id: cid, sessionId: S8 }]; M.S.ms[cid] = [msg('bot', AGORA - 10 * MIN, ANTES)]; await W.roda1277(M.env); const E = M.S.env9;
  T('só o começo na conversa → manda o vídeo e o resto, sem repetir o começo, e fecha', tipos(E) === 'video,text' && E[0].url === VID && /^Assiste com calma/.test(E[1].tx) && M.fila()[0].ok === 1 && M.lt().length === 1 && String(M.lt()[0].tx).includes(VID), [tipos(E), M.fila()]); }
{ const M = mundo({ fase: 2, fila: [it('DESBWA_10_d', 10, TXV)] }); M.poe('w1277:DESBWA_10_d', AGORA - 11 * MIN); const cid = C(10).replace(/c/g, 'a'); M.S.convs[F(10)] = [{ _id: cid, sessionId: S8 }]; M.S.ms[cid] = [msg('bot', AGORA - 10 * MIN, ANTES), msg('bot', AGORA - 10 * MIN + 2000, VID), msg('bot', AGORA - 10 * MIN + 4000, DEPOIS + '\n\n👉 Para falar com a nossa equipe…')]; await W.roda1277(M.env);
  T('tudo na conversa (vídeo foi como link) → só fecha, não manda nada', M.S.env9.length === 0 && M.fila()[0].ok === 1, [tipos(M.S.env9), M.fila()]); }
{ const M = mundo({ fase: 2, fila: [it('DESBWA_11_d', 11, TXV)] }); M.poe('w1277:DESBWA_11_d', AGORA - 11 * MIN); const cid = C(11).replace(/c/g, 'b'); M.S.convs[F(11)] = [{ _id: cid, sessionId: S8 }]; M.S.ms[cid] = [msg('bot', AGORA - 2 * DIA, ANTES)]; await W.roda1277(M.env);
  T('nada novo na conversa → solta a reserva sem mandar', M.S.env9.length === 0 && !M.fila()[0].ok && !M.le('w1277:DESBWA_11_d'), [tipos(M.S.env9), M.le('w1277:DESBWA_11_d')]); AGORA += MIN; await W.roda1277(M.env); T('na volta seguinte sai inteira, em 3 partes', tipos(M.S.env9) === 'text,video,text' && M.fila()[0].ok === 1, tipos(M.S.env9)); }

/* 9) a resposta da última parte se perdeu mas ela está na conversa → não repete */
{ const M = mundo({ fase: 2, fila: [it('DESBWA_12_d', 12, TXV)] }); const cid = C(12).replace(/c/g, 'd'); M.S.convs[F(12)] = [{ _id: cid, sessionId: S8 }]; M.S.res = (sid, b) => { if (/Assiste com calma/.test(b.message || '')) { M.S.ms[cid] = [msg('bot', AGORA, b.message)]; return { cai: 1 }; } return BOA(); }; await W.roda1277(M.env);
  T('resposta perdida na última parte, mas a mensagem está na conversa → não manda de novo e fecha', tipos(M.S.env9) === 'text,video,text' && M.fila()[0].ok === 1 && M.cnt('b1328_resto') === 0, tipos(M.S.env9)); }

/* 10) o Zap pede para esperar (429) no vídeo → espera 20 s e tenta de novo */
{ let k = 0; const M = mundo({ fase: 2, fila: [it('DESBWA_13_d', 13, TXV)], res: (sid, b) => b.type === 'video' && !k++ ? RUIM(429, 'too many requests') : BOA() }); await W.roda1277(M.env); const E = M.S.env9;
  T('429 no vídeo → 20 s e de novo; vai como arquivo', tipos(E) === 'text,video,video,text' && E[2].t - E[1].t >= 20000 && M.cnt('b1328_video') === 1 && M.cnt('b1328_link') === 0 && M.fila()[0].ok === 1, E.map(e => [e.tipo, e.t - T0])); }

console.log('b1328: ' + ok + ' ok · ' + er + ' erro(s)'); process.exit(er ? 1 : 0);
