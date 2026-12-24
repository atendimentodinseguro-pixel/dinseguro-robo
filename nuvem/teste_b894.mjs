// Teste do B894 — (A) o vídeo dos 90 dias vai SEMPRE junto da mensagem padrão do aprovado com benefício novo, também quando
// quem manda a mensagem é o agente (a B813 só cobria a mensagem mandada pela própria nuvem); (B) o aviso de aprovado já dado
// não se repete quando o Zap abre conversa nova (caso real de 24/12 10:40: mensagem + vídeo repetidos no dia seguinte).
// uso: TZ=UTC node --no-warnings nuvem/teste_b894.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: nomes, telefones, CPFs, datas, valores e números de proposta inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 20, 50, 0);   // quarta 23/12/2026, 17:50 de Brasília
let AGORA = T0; const MIN = 60000, H = 3600000, DIA = 86400000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b894_teste.mjs', SRC.replace('export default {', 'const WORKER894 = {') + '\nexport { agRelogio, aprov894, aprov813, video894, apd894Le, apd894Poe, apd894Ja, acRetData, f2AssVigia, evoUm, APROV90_RE894, APROV90_VIDEO, EVO_APROV_TX894, EVO_FASES };\n');
const W = await import('/tmp/worker_b894_teste.mjs');
const esperaReal = globalThis.setTimeout; globalThis.setTimeout = (fn, ms, ...a) => esperaReal(fn, 0, ...a);   // as esperas de 1,5 s e 3 s do envio do vídeo não seguram o teste
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1300)); } };
const FONE = '5511970000894', CONV = 'aaaaaaaaaaaaaaaaaaaa0894', CONV2 = 'bbbbbbbbbbbbbbbbbbbb0894', SID = 'd0000000-0000-4000-8000-000000000894', PID = 894, NUMP = '980000894';
const iso = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
const DDB = new DataReal(T0 - 27 * DIA).toISOString().slice(0, 10);   // benefício concedido há 27 dias: libera em DDB + 91 (no futuro)
// o texto padrão do aprovado com benefício novo (B471), como a nuvem e o agente mandam
const padrao = (o = {}) => 'Parabéns, ' + (o.nome || 'Fulano') + '! 🎉 Sua proposta foi *APROVADA* pelo banco ✅\n\nO seu benefício foi concedido pelo INSS em *26/11/2026*. Pela regra do INSS, todo benefício novo só pode liberar empréstimo depois de 90 dias da concessão. Isso vale para *todos os bancos*, não é só com a gente.\n\nPor isso, o valor de *R$ ' + (o.valor || '1.500,00') + '* cai na sua conta a partir de *' + (o.data || '25/02/2027') + '* 📅\n\nPode ficar tranquilo: a sua proposta já está aprovada e garantida, e você não precisa fazer mais nada. Assim que o dinheiro cair, eu te aviso por aqui 🤝';
const PADRAO = padrao();
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT)");
const msg = (autor, t, tx) => ({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(t).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
// vídeo como aparece na conversa: mandado pela nuvem (API: tipo vídeo + endereço de origem) ou pelo agente (conector: arquivo guardado no Zap, com nome)
const vNuvem = (t, o = {}) => ({ _id: 'v' + Math.random().toString(36).slice(2), autor: o.autor || 'bot', createdAt: new DataReal(t).toISOString(), mensagem: Object.assign({ type: 'video', url: 'https://cdn.exemplo/gh/repo@abc/midia/aprovado-90-dias.mp4' }, o.m || {}) });
const vAgente = (t, o = {}) => ({ _id: 'v' + Math.random().toString(36).slice(2), autor: o.autor || 'atendente', createdAt: new DataReal(t).toISOString(), mensagem: Object.assign({ type: 'file', url: 'https://s3.exemplo/uploads/conta/chats/0/1/aprovado-90-dias.mp4', fileName: 'aprovado-90-dias.mp4', mimetype: 'video/mp4' }, o.m || {}) });
// conversa de partida: cliente escreveu há 20 min, o agente mandou a mensagem padrão há 3 min
const conversa = (o = {}) => [msg('usuario', AGORA - (o.cliMin === undefined ? 20 : o.cliMin) * MIN, 'Amém'), msg('atendente', AGORA - (o.padMin === undefined ? 3 : o.padMin) * MIN, o.texto || PADRAO)];
function mundo(o = {}) { AGORA = o.t || T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste894/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) }, FILA: { async sendBatch() {}, async send() {} } }, o.env || {});
  const S = { ms: o.ms || [], ag: [], zap: [], notas: [], videos: [], etq: [], outros: [], videoFalha: o.videoFalha || 0, valor: o.valor || 1500, obs: o.obs || [], status: o.status === undefined ? 'AGUARDA DESBLOQ ENTRANTE' : o.status, tStatus: o.tStatus || (T0 - 30 * MIN), estagio: o.estagio || 'awaiting_formalization',
    conv: o.conv === false ? null : Object.assign({ _id: CONV, isFechado: false, chatId: FONE, sessionId: SID, pushName: 'Fulano' }, o.conv || {}) };
  const detalhe = () => ({ id: PID, stage: S.estagio, customer: { name: 'FULANO DE TESTE', cpf: '00000000894', phones: [{ area_code: '11', number: '970000894' }], benefits: [{ benefit_dispatch_date: DDB }] }, benefit: { benefit_dispatch_date: DDB }, proposal: { bank: { id: 6, name: 'Banco C6' }, product: { id: 1, name: 'Novo' }, released_amount: S.valor, installment_amount: 40 }, dates: { created_at: iso(T0 - 3 * H), formalization_date: iso(S.tStatus - 10 * MIN), updated_at: iso(S.tStatus) }, bank_reference: { proposal_number: NUMP, bank_status: 'ANDAMENTO', bank_status_description: S.status, status_date: iso(S.tStatus) } });
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) {
      if (/\/conversations\/chatId\//.test(u)) return S.conv ? R({ conversations: [S.conv] }) : R({}, 404);
      if (/\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: S.ms });
      if (m === 'POST') { const mw = u.match(/\/api\/whatsapp\/message\/([^/?]*)/);
        if (mw && b.type === 'video') { S.videos.push({ sid: decodeURIComponent(mw[1]), number: String(b.number || ''), url: String(b.url || '') }); return S.videoFalha ? R({ erro: 'falhou' }, S.videoFalha) : R({ ok: true }); }
        if (/vincular_etiquetas|etiqueta/.test(u)) { S.etq.push(b); return R({ ok: true }); }
        if (/comment/.test(u)) { S.notas.push(String(b.text || '')); return R({ ok: true }); }
        if (mw) { S.zap.push(String(b.message || b.text || '')); return R({ ok: true }); }
        S.outros.push(u.replace(/^https:\/\/[^/]+/, '').slice(0, 60)); return R({ ok: true }); }
      return R({}, 404); }
    if (/newcorban/.test(u)) {
      if (/\/proposals\/(\d+)\/observations/.test(u)) return R({ data: S.obs.map(x => ({ text: x.tx, source: x.src || 'API', created_at: new DataReal(x.t).toISOString() })) });
      if (/\/proposals\/\d+$/.test(u)) return R({ data: detalhe() });
      if (/\/proposals\?/.test(u)) return R({ data: [detalhe()], meta: {} });
      return R({ data: [], meta: {} }); }
    return R({}); };
  const kv = k => { const r = db.prepare('SELECT v, exp FROM kv WHERE k = ?').get(k); return r || null; };
  const poe = (k, v, ttl) => db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run(k, typeof v === 'string' ? v : JSON.stringify(v), AGORA + (ttl === undefined ? 3 * DIA : ttl));
  const tira = k => db.prepare('DELETE FROM kv WHERE k = ?').run(k);
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  const chamado = minAtras => { try { db.exec('CREATE TABLE IF NOT EXISTS ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER DEFAULT 0, livre INTEGER DEFAULT 0)'); } catch (e) {} db.prepare('INSERT OR REPLACE INTO ag (fone, t, conv, visto, livre) VALUES (?, ?, ?, 0, ?)').run(FONE, AGORA - minAtras * MIN, String((S.conv && S.conv._id) || CONV), AGORA); };
  const avisos = () => { const r = kv('apd894:' + FONE); try { return r ? JSON.parse(r.v) : []; } catch (e) { return []; } };
  return { env, S, KVM, kv, poe, tira, cnt, reg, chamado, avisos, detalhe };
}
const roda = async (o = {}) => { const M = mundo(o); const ms = o.ms || conversa(o); M.S.ms = ms; if (o.antes) o.antes(M); const r = await W.aprov894(M.env, o.fone || FONE, CONV, ms, AGORA); return { M, r }; };

// ═════════ A. o reconhecimento da mensagem padrão, do vídeo e do aviso ═════════
T('A01 o texto padrão (com os asteriscos do WhatsApp) é reconhecido', W.APROV90_RE894.test(PADRAO));
T('A02 o mesmo texto sem os asteriscos e com outro nome, data e valor também', W.APROV90_RE894.test(padrao({ nome: 'Beltrana', valor: '28.125,51', data: '03/03/2027' }).replace(/\*/g, '')));
T('A03 frase solta de aprovado não é a mensagem padrão', !W.APROV90_RE894.test('Sua proposta está aprovada e garantida ✅') && !W.APROV90_RE894.test('Proposta APROVADA! Falta só desbloquear o benefício.') && !W.APROV90_RE894.test('Benefício novo só libera depois de 90 dias da concessão.') && !W.APROV90_RE894.test('Combinado! É a partir de *25/02/2027*, como te falei ontem, e eu te aviso por aqui assim que cair.') && !W.APROV90_RE894.test('Sua proposta foi APROVADA ✅ O dinheiro cai na sua conta a partir de 25/02/2027.') && !W.APROV90_RE894.test('Benefício novo só libera depois de 90 dias da concessão, então cai na sua conta a partir de 25/02/2027.'));
T('A04 o texto padrão da nuvem continua com as três frases que a regra procura, nessa ordem', (() => { const i = SRC.indexOf('async function acRetData('); const t = SRC.slice(i, i + 4000); const a = t.indexOf('APROVADA'), b = t.indexOf('90 dias da concessão'), c = t.indexOf('a partir de'); return a > 0 && b > a && c > b && c - a < 1000; })());
T('A05 vídeo mandado pela nuvem (API): reconhecido pelo tipo e pelo endereço', W.video894(vNuvem(T0), {}) && W.video894(vNuvem(T0, { m: { type: 'video', url: 'https://x.exemplo/a/123' } }), {}) && W.video894(vNuvem(T0, { m: { type: 'document', url: 'https://x.exemplo/a/aprovado-90-dias.mp4' } }), {}));
T('A06 vídeo mandado pelo agente (conector: arquivo guardado no Zap): reconhecido pelo nome e pelo endereço', W.video894(vAgente(T0), {}) && W.video894(vAgente(T0, { m: { type: 'file', url: '', fileName: 'aprovado-90-dias.mp4' } }), {}) && W.video894({ autor: 'atendente', mensagem: { type: 'file', media: { url: 'https://s3.exemplo/uploads/c/chats/0/1/9f8e7d.mp4' } } }, {}));
T('A07 texto, imagem, PDF e lixo não são vídeo', !W.video894(msg('atendente', T0, PADRAO), {}) && !W.video894({ autor: 'atendente', mensagem: { type: 'image', url: 'https://x.exemplo/a/foto.jpg', fileName: 'foto.jpg' } }, {}) && !W.video894({ autor: 'atendente', mensagem: { type: 'document', url: 'https://x.exemplo/uploads/a/extrato.pdf', fileName: 'extrato.pdf' } }, {}) && !W.video894(null, {}) && !W.video894({}, {}));
T('A08 texto que só CITA o endereço do vídeo não é o vídeo', !W.video894(msg('atendente', T0, 'Segue o vídeo: https://cdn.exemplo/gh/repo@abc/midia/aprovado-90-dias.mp4'), {}));
T('A09 os outros vídeos padrão (desbloqueio e anuência) não contam como o vídeo dos 90 dias', !W.video894(vNuvem(T0, { m: { type: 'video', url: 'https://cdn.exemplo/gh/repo@abc/midia/desbloqueio-padrao.mp4' } }), {}) && !W.video894(vNuvem(T0, { m: { type: 'video', url: 'https://cdn.exemplo/gh/repo@abc/midia/anuencia-padrao.mp4' } }), {}) && !W.video894(vAgente(T0, { m: { type: 'file', url: 'https://s3.exemplo/uploads/c/chats/0/1/desbloqueio-padrao.mp4', fileName: 'desbloqueio-padrao.mp4' } }), {}));
T('A10 o vídeo é o mesmo arquivo da B813', /\/midia\/aprovado-90-dias\.mp4$/.test(W.APROV90_VIDEO));
{ const a = W.apd894Le(PADRAO), b = W.apd894Le(padrao({ valor: '28.125,51', data: '3/3/27' }).replace(/\*/g, ''));
  T('A11 o aviso é lido pela data e pelo valor (com ou sem asterisco, data curta ou cheia)', a.d === '25/02/2027' && a.v === '150000' && b.d === '03/03/2027' && b.v === '2812551', { a, b });
  T('A12 texto sem data não é aviso; sem valor a data ainda vale', W.apd894Le('Sua proposta está aprovada').d === '' && W.apd894Le('cai na sua conta a partir de *25/02/2027*').d === '25/02/2027' && W.apd894Le('cai na sua conta a partir de *25/02/2027*').v === '' && W.apd894Le(null).d === ''); }

// ═════════ B. a rede de segurança do vídeo (aprov894) ═════════
let { M, r } = await roda();
T('B01 caso real: o agente mandou a mensagem padrão há 3 min e não há vídeo → a nuvem manda o vídeo dos 90 dias', r === 1 && M.S.videos.length === 1 && M.S.videos[0].url === W.APROV90_VIDEO && M.S.videos[0].sid === SID && M.S.videos[0].number === FONE, { r, v: M.S.videos, reg: M.reg().slice(-3) });
T('B02 nada de texto novo ao cliente: só o vídeo', M.S.zap.length === 0, M.S.zap);
T('B03 nota na conversa dizendo que o vídeo foi e que não é para repetir', M.S.notas.length === 1 && /VÍDEO DOS 90 DIAS enviado pela nuvem \(B894\)/.test(M.S.notas[0]) && /Não mandar de novo/.test(M.S.notas[0]) && /^☁️ NUVEM/.test(M.S.notas[0]), M.S.notas);
T('B04 a nota não aciona outros gatilhos da nuvem', !/AGENTE NUVEM|PEDIDO À NUVEM|\bPENDENTE\b|STEFANY:/.test(M.S.notas[0] || ''));
T('B05 marca por telefone (3 dias), contador e registro', !!M.kv('av894:' + FONE) && M.kv('av894:' + FONE).exp - AGORA > 2 * DIA && M.cnt('b894_video') === 1 && M.reg().some(l => /B894: a mensagem padrão do aprovado \(menos de 90 dias\) saiu SEM o vídeo → a nuvem mandou o vídeo dos 90 dias/.test(l)) && M.reg().some(l => /B813: vídeo do aprovado \(90 dias\) enviado/.test(l)), { k: M.kv('av894:' + FONE), reg: M.reg().slice(-3) });
{ const ms = M.S.ms; AGORA += MIN; const r2 = await W.aprov894(M.env, FONE, CONV, ms, AGORA); AGORA += 5 * MIN; const r3 = await W.aprov894(M.env, FONE, CONV, ms, AGORA);
  T('B06 nas voltas seguintes (mesma mensagem, o vídeo ainda não aparece na leitura): NÃO manda de novo', r2 === 0 && r3 === 0 && M.S.videos.length === 1 && M.S.notas.length === 1, M.S.videos); }
({ M, r } = await roda({ ms: (() => { AGORA = T0; return conversa().concat([vAgente(T0 - 2 * MIN - 40 * 1000)]); })() }));
T('B07 o agente já mandou o vídeo logo depois da mensagem (regra nova) → a nuvem não manda outro', r === 0 && M.S.videos.length === 0 && !M.kv('av894:' + FONE) && M.S.notas.length === 0, M.S.videos);
({ M, r } = await roda({ ms: (() => { AGORA = T0; return conversa().concat([vNuvem(T0 - 2 * MIN - 57 * 1000)]); })() }));
T('B08 o vídeo da própria nuvem (B813) já está na conversa → nada', r === 0 && M.S.videos.length === 0);
({ M, r } = await roda({ ms: (() => { AGORA = T0; return conversa().concat([vNuvem(T0 - 2 * MIN, { m: { type: 'video', url: 'https://x.exemplo/a/9f8e7d' } })]); })() }));
T('B09 vídeo nosso depois da mensagem com nome que o Zap trocou: conta como já enviado', r === 0 && M.S.videos.length === 0);
({ M, r } = await roda({ ms: (() => { AGORA = T0; return [vNuvem(T0 - 30 * MIN)].concat(conversa()); })() }));
T('B10 vídeo ANTIGO, de antes da mensagem de aprovado, não conta → manda', r === 1 && M.S.videos.length === 1);
({ M, r } = await roda({ ms: (() => { AGORA = T0; return conversa().concat([vAgente(T0 - 2 * MIN, { autor: 'usuario' })]); })() }));
T('B11 vídeo mandado pelo CLIENTE não conta → manda', r === 1 && M.S.videos.length === 1);
({ M, r } = await roda({ ms: (() => { AGORA = T0; return conversa().concat([vNuvem(T0 - 2 * MIN, { m: { type: 'video', url: 'https://cdn.exemplo/gh/repo@abc/midia/anuencia-padrao.mp4' } })]); })() }));
T('B12 depois da mensagem só veio OUTRO vídeo padrão (anuência): o dos 90 dias ainda falta → manda', r === 1 && M.S.videos.length === 1 && M.S.videos[0].url === W.APROV90_VIDEO);
({ M, r } = await roda({ padMin: 1.5 }));
T('B13 mensagem padrão saiu há 1 min e meio: espera (o agente manda o vídeo logo depois da mensagem)', r === 0 && M.S.videos.length === 0 && !M.kv('av894:' + FONE));
{ AGORA += MIN; const r2 = await W.aprov894(M.env, FONE, CONV, M.S.ms, AGORA); T('B14 um minuto depois (2 min e meio), sem vídeo na conversa: manda', r2 === 1 && M.S.videos.length === 1); }
({ M, r } = await roda({ padMin: 31, cliMin: 40 }));
T('B15 mensagem de aprovado com mais de 30 min: não manda vídeo fora de hora', r === 0 && M.S.videos.length === 0 && !M.kv('av894:' + FONE));
({ M, r } = await roda({ ms: (() => { AGORA = T0; return [msg('usuario', T0 - 25 * H, 'oi'), msg('atendente', T0 - 3 * MIN, PADRAO)]; })() }));
T('B16 janela de 24 h fechada (cliente calado há 25 h): não tenta pelo Zap e não marca', r === 0 && M.S.videos.length === 0 && !M.kv('av894:' + FONE));
({ M, r } = await roda({ ms: (() => { AGORA = T0; return [msg('atendente', T0 - 3 * MIN, PADRAO)]; })() }));
T('B17 conversa sem mensagem do cliente: não manda', r === 0 && M.S.videos.length === 0);
({ M, r } = await roda({ env: { B894: '0' } })); T('B18 B894 = 0 desliga (nem vídeo nem aviso guardado)', r === 0 && M.S.videos.length === 0 && M.avisos().length === 0);
({ M, r } = await roda({ env: { B813: '0' } })); T('B19 B813 = 0 (vídeo do aprovado desligado) desliga o vídeo daqui também', r === 0 && M.S.videos.length === 0 && !M.kv('av894:' + FONE));
({ M, r } = await roda({ texto: 'Parabéns, Fulano! Sua proposta está aprovada e garantida ✅ Te aviso assim que o dinheiro cair.' }));
T('B20 retorno de aprovado SEM ser a mensagem padrão do benefício novo: não manda vídeo', r === 0 && M.S.videos.length === 0 && M.avisos().length === 0);
({ M, r } = await roda({ ms: (() => { AGORA = T0; return [msg('usuario', T0 - 3 * MIN, PADRAO), msg('comentario', T0 - 2.5 * MIN, '🧑‍💻 AGENTE NUVEM 17:48 — mandei: ' + PADRAO)]; })() }));
T('B21 o texto padrão colado pelo cliente ou dentro de uma nota interna não conta', r === 0 && M.S.videos.length === 0 && M.avisos().length === 0);
({ M, r } = await roda({ ms: (() => { AGORA = T0; const m = msg('atendente', T0 - 3 * MIN, PADRAO); m.isRemoved = true; return [msg('usuario', T0 - 20 * MIN, 'oi'), m]; })() }));
T('B22 mensagem apagada não conta', r === 0 && M.S.videos.length === 0);
({ M, r } = await roda({ videoFalha: 500 }));
T('B23 o Zap recusou o vídeo (2 tentativas): a nota avisa e a falha fica contada', r === 0 && M.S.videos.length === 2 && M.S.notas.length === 1 && /VÍDEO DOS 90 DIAS NÃO saiu \(B894\)/.test(M.S.notas[0]) && /AGENTE: mande o vídeo aprovado-90-dias/.test(M.S.notas[0]) && M.cnt('b894_falhou') === 1 && M.cnt('b894_video') === 0, { v: M.S.videos.length, n: M.S.notas });
{ AGORA += MIN; const r2 = await W.aprov894(M.env, FONE, CONV, M.S.ms, AGORA); T('B24 depois da falha não fica tentando a cada minuto (a marca vale)', r2 === 0 && M.S.videos.length === 2 && M.S.notas.length === 1); }
({ M, r } = await roda({ conv: false }));
T('B25 sem conversa e sem departamento conhecido: não manda, registra e não repete', r === 0 && M.S.videos.length === 0 && M.reg().some(l => /B894.*NÃO saiu \(conversa sem departamento\)/.test(l)) && !!M.kv('av894:' + FONE), M.reg().slice(-2));
{ const m0 = mundo({ conv: false }); db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'fim', AGORA, JSON.stringify({ st: 'fim', fone: FONE, sid: SID, conv: CONV })); const ms = conversa(); const r2 = await W.aprov894(m0.env, FONE, CONV, ms, AGORA);
  T('B26 a busca da conversa falhou, mas o pedido do cliente guarda o departamento: manda por ele', r2 === 1 && m0.S.videos.length === 1 && m0.S.videos[0].sid === SID, m0.S.videos); }
{ const m0 = mundo({}); m0.poe('av894:' + FONE, String(AGORA - 30 * H)); const ms = conversa(); const r2 = await W.aprov894(m0.env, FONE, CONV, ms, AGORA);
  T('B27 marca de OUTRA mensagem de aprovado (30 h antes): a mensagem nova recebe o vídeo', r2 === 1 && m0.S.videos.length === 1);
  const m1 = mundo({}); m1.poe('av894:' + FONE, String(AGORA - 3 * MIN), -1000); const r3 = await W.aprov894(m1.env, FONE, CONV, conversa(), AGORA);
  T('B28 marca vencida não segura', r3 === 1 && m1.S.videos.length === 1);
  const m2 = mundo({}); m2.poe('av894:' + FONE, String(AGORA - 3 * MIN + 4000)); const r4 = await W.aprov894(m2.env, FONE, CONV, conversa(), AGORA);
  T('B29 marca do vídeo que a própria nuvem mandou (B813) junto desta mensagem: não manda outro, mesmo sem enxergar o vídeo na leitura', r4 === 0 && m2.S.videos.length === 0); }
({ M, r } = await roda({ fone: '11970000894' }));
T('B30 telefone sem o 55 na frente: mesmo cliente, mesma marca', r === 1 && M.S.videos.length === 1 && M.S.videos[0].number === FONE && !!M.kv('av894:' + FONE), M.S.videos);
({ M, r } = await roda({ conv: { chatId: '551170000894' } }));
T('B31 conversa no número antigo (sem o 9): o vídeo vai para o MESMO número da conversa', r === 1 && M.S.videos.length === 1 && M.S.videos[0].number === '551170000894' && !!M.kv('av894:' + FONE), M.S.videos);
({ M, r } = await roda({ ms: (() => { AGORA = T0; return [msg('usuario', T0 - 40 * MIN, 'oi'), msg('atendente', T0 - 29 * MIN, PADRAO), vNuvem(T0 - 28 * MIN), msg('usuario', T0 - 10 * MIN, 'e o outro?'), msg('atendente', T0 - 3 * MIN, padrao({ valor: '2.000,00' }))]; })() }));
T('B32 duas mensagens padrão na conversa: vale a MAIS NOVA (o vídeo da primeira não cobre a segunda)', r === 1 && M.S.videos.length === 1);
T('B33 lixo na entrada não derruba', (await W.aprov894(mundo({}).env, FONE, CONV, null, AGORA)) === 0 && (await W.aprov894(mundo({}).env, FONE, CONV, [null, {}, { autor: 'atendente' }], AGORA)) === 0 && (await W.aprov894({}, FONE, CONV, conversa(), AGORA)) === 0);
({ M, r } = await roda({}));
T('B34 a rede de segurança também guarda o aviso (data e valor) por 7 dias', M.avisos().length === 1 && M.avisos()[0].d === '25/02/2027' && M.avisos()[0].v === '150000' && Math.abs(M.avisos()[0].t - (T0 - 3 * MIN)) < 1000 && M.kv('apd894:' + FONE).exp - AGORA > 6 * DIA, M.avisos());
({ M, r } = await roda({ padMin: 1 }));
T('B35 o aviso é guardado assim que a mensagem padrão é vista (antes dos 2 min do vídeo)', r === 0 && M.S.videos.length === 0 && M.avisos().length === 1);
({ M, r } = await roda({ padMin: 100, cliMin: 110 }));
T('B36 mensagem padrão de 1 h 40 atrás: sem vídeo, mas o aviso fica guardado', r === 0 && M.S.videos.length === 0 && M.avisos().length === 1);
({ M, r } = await roda({ padMin: 20 * 60, cliMin: 30 }));
T('B36b mensagem padrão de 20 h atrás ainda na conversa: o aviso fica guardado (sem vídeo)', r === 0 && M.S.videos.length === 0 && M.avisos().length === 1);
({ M, r } = await roda({ padMin: 30 * 60, cliMin: 30 }));
T('B36c mensagem padrão de 30 h atrás: nada a fazer', r === 0 && M.S.videos.length === 0 && M.avisos().length === 0);
({ M, r } = await roda({ env: { B894_REP: '0' } }));
T('B37 B894_REP = 0: o vídeo continua, o aviso não é guardado', r === 1 && M.S.videos.length === 1 && M.avisos().length === 0);
{ const m0 = mundo({}); await W.apd894Poe(m0.env, FONE, T0 - 5 * H, padrao({ valor: '900,00' }), AGORA); await W.apd894Poe(m0.env, FONE, T0 - 4 * H, padrao({ valor: '900,00' }), AGORA); await W.apd894Poe(m0.env, FONE, T0 - 3 * H, PADRAO, AGORA);
  T('B38 dois avisos diferentes do mesmo cliente ficam os dois guardados; o mesmo aviso não entra duas vezes', m0.avisos().length === 2 && m0.avisos()[0].v === '90000' && Math.abs(m0.avisos()[0].t - (T0 - 5 * H)) < 1000 && m0.avisos()[1].v === '150000', m0.avisos());
  T('B39 pergunta "já foi dado?": sim para o mesmo aviso, não para outro valor ou outra data', !!(await W.apd894Ja(m0.env, FONE, PADRAO, AGORA)) && !!(await W.apd894Ja(m0.env, '11970000894', padrao({ valor: '900,00' }), AGORA)) && !(await W.apd894Ja(m0.env, FONE, padrao({ valor: '901,00' }), AGORA)) && !(await W.apd894Ja(m0.env, FONE, padrao({ data: '26/02/2027' }), AGORA)) && !(await W.apd894Ja(m0.env, '5511970000111', PADRAO, AGORA)));
  for (let i = 0; i < 5; i++) await W.apd894Poe(m0.env, FONE, T0, padrao({ valor: (i + 1) + '.000,00' }), AGORA);
  T('B40 a lista não cresce sem fim (guarda os 4 mais novos)', m0.avisos().length === 4 && m0.avisos()[3].v === '500000', m0.avisos());
  AGORA += 8 * DIA; T('B41 depois de 7 dias o aviso guardado não vale mais', !(await W.apd894Ja(m0.env, FONE, padrao({ valor: '5.000,00' }), AGORA))); AGORA = T0; }

// ═════════ C. pelo relógio do agente (o caminho de verdade) ═════════
{ const m0 = mundo({}); m0.chamado(4); m0.S.ms = conversa(); await W.agRelogio(m0.env);
  T('C01 relógio do agente: chamada há 4 min, mensagem padrão há 3 min, sem vídeo → o vídeo sai', m0.S.videos.length === 1 && m0.S.videos[0].url === W.APROV90_VIDEO && m0.S.videos[0].number === FONE, { v: m0.S.videos, reg: m0.reg().slice(-3) });
  AGORA += MIN; await W.agRelogio(m0.env); AGORA += MIN; await W.agRelogio(m0.env);
  T('C02 nas voltas seguintes do relógio: não repete', m0.S.videos.length === 1, m0.S.videos); }
{ const m0 = mundo({ env: { B894: '0' } }); m0.chamado(4); m0.S.ms = conversa(); await W.agRelogio(m0.env);
  T('C03 B894 = 0 (como era): o agente avisa o aprovado e o vídeo NÃO vai — o defeito', m0.S.videos.length === 0); }
{ const m0 = mundo({}); m0.chamado(4); m0.S.ms = [msg('usuario', AGORA - 20 * MIN, 'oi'), msg('atendente', AGORA - 3 * MIN, 'Oi, Fulano! Sua proposta está em análise no banco, te aviso assim que ele responder 💛')]; await W.agRelogio(m0.env);
  T('C04 conversa comum do agente (sem a mensagem padrão do aprovado): nenhum vídeo', m0.S.videos.length === 0 && m0.avisos().length === 0); }
{ const m0 = mundo({}); m0.chamado(4); m0.S.ms = conversa().concat([vAgente(T0 - 2.5 * MIN)]); await W.agRelogio(m0.env);
  T('C05 agente cumpriu a regra nova (mensagem + vídeo): a nuvem não manda outro e guarda o aviso', m0.S.videos.length === 0 && m0.avisos().length === 1); }
T('C06 o relógio do agente chama a conferência logo depois de reler a conversa', /b829Ve\(env, String\(r\.fone\), conv, g9\.j\.messages \|\| \[\], ag, \+r\.visto \|\| 0\); \} catch \(e829\) \{\} \}   \/\* B829 \*\/ if \(g9\.http === 200 && g9\.j\) \{ try \{ await aprov894\(env, String\(r\.fone\), conv, g9\.j\.messages \|\| \[\], ag\); \} catch \(e894\) \{\} \}/.test(SRC));
T('C07 a B813 (vídeo junto da mensagem mandada pela nuvem) continua no lugar', /if \(!r9\.dup\) \{ try \{ await aprov813\(env, sid, f13t\); \} catch \(e\) \{\} \}   \/\* B813 \*\//.test(SRC));

// ═════════ D. a tarefa de aprovado que vai ao agente já pede o vídeo ═════════
{ const cen = (o = {}) => { const m0 = mundo(Object.assign({ estagio: 'in_progress', obs: [{ t: T0 - 2 * MIN, tx: o.tx || 'AGUARDA DESBLOQ ENTRANTE' }] }, o)); m0.S.ms = [msg('usuario', T0 - 20 * MIN, 'e aí, aprovou?')]; return m0; };
  let m0 = cen(); await W.evoUm(m0.env, PID);
  T('D01 status novo de aprovado → o agente é chamado e a tarefa pede a data E o vídeo dos 90 dias junto', m0.S.ag.length === 1 && /Ação: dar o retorno de APROVADO pela regra \(benefício novo: a data DDB\+91 \+ o VÍDEO aprovado-90-dias junto, B471; senão o próximo passo da situação 07\)\./.test(m0.S.ag[0]), m0.S.ag.concat(m0.reg().slice(-3)));
  m0 = cen({ env: { B894: '0' } }); await W.evoUm(m0.env, PID);
  T('D02 B894 = 0: a tarefa volta ao texto de antes', m0.S.ag.length === 1 && /Ação: dar o retorno de APROVADO pela regra \(benefício novo: a data DDB\+91; senão o próximo passo da situação 07\)\./.test(m0.S.ag[0]) && !/VÍDEO/.test(m0.S.ag[0]), m0.S.ag);
  m0 = cen({ tx: 'APROVADO ' + 'x'.repeat(140), valor: 123456.78 }); await W.evoUm(m0.env, PID);
  T('D03 pior caso (retorno do banco comprido, valor alto): o pedido do vídeo ainda chega inteiro ao agente', m0.S.ag.length === 1 && /o VÍDEO aprovado-90-dias junto, B471/.test(m0.S.ag[0]), m0.S.ag.map(x => x.length + ' ' + x.slice(-260)));
  m0 = cen({ tx: 'PAGAMENTO DEVOLVIDO' }); await W.evoUm(m0.env, PID);
  T('D05 outra fase (pagamento devolvido): a tarefa é a dela, sem o texto do aprovado nem o vídeo', m0.S.ag.length === 1 && /Ação: pedir OUTRA conta banc/.test(m0.S.ag[0]) && !/VÍDEO|APROVADO pela regra/.test(m0.S.ag[0]), m0.S.ag.concat(m0.reg().slice(-3)));
  T('D04 as outras tarefas não mudaram (só a de aprovado tem o texto novo)', W.EVO_FASES.find(x => x[0] === 'aprovado')[2] === 'dar o retorno de APROVADO pela regra (benefício novo: a data DDB+91; senão o próximo passo da situação 07)' && /f\[0\] === 'aprovado' && b894On\(env\) \? EVO_APROV_TX894 : f\[2\]/.test(SRC)); }

// ═════════ E. a vigia da assinatura não repete o aviso já dado ═════════
{ // o texto que a nuvem mandaria para esta proposta (data e valor de verdade do cálculo dela)
  const mR = mundo({ tStatus: T0 - 30 * MIN }); const ret = await W.acRetData(mR.env, mR.detalhe(), { data: mR.detalhe() }, T0 - 30 * MIN);
  T('E00 a proposta de mentira gera o aviso padrão com data e valor', !!ret && W.APROV90_RE894.test(ret.tx) && /^\d{2}\/\d{2}\/\d{4}$/.test(ret.data) && /R\$ 1\.500,00/.test(ret.tx), ret);
  const TXN = ret ? ret.tx : PADRAO; const AV = W.apd894Le(TXN);
  // cenário do caso real: aprovado ontem (o agente avisou), o Zap abriu conversa NOVA hoje e o cliente escreveu
  const hoje = (o = {}) => { const m0 = mundo(Object.assign({ tStatus: T0 - 16 * H, conv: { _id: CONV2 } }, o)); m0.S.ms = o.ms || [msg('usuario', T0 - 20 * MIN, 'Estou no aguardo'), msg('atendente', T0 - 19 * MIN, 'Combinado, Fulano! É a partir de *' + AV.d + '*, como te falei ontem, e eu te aviso por aqui assim que cair.')]; return m0; };
  let m0 = hoje({ env: { B894_REP: '0' } }); m0.poe('apd894:' + FONE, [{ t: T0 - 17 * H, d: AV.d, v: AV.v }], 7 * DIA); await W.f2AssVigia(m0.env);
  T('E01 como era (B894_REP = 0): conversa nova sem a mensagem → a nuvem manda TUDO de novo (mensagem + vídeo) — o defeito de 24/12 10:40', m0.S.zap.length === 1 && /cai na sua conta a partir/.test(m0.S.zap[0]) && m0.S.videos.length === 1, { z: m0.S.zap, v: m0.S.videos, reg: m0.reg().slice(-4), o: m0.S.outros });
  m0 = hoje(); m0.poe('apd894:' + FONE, [{ t: T0 - 17 * H, d: AV.d, v: AV.v }], 7 * DIA); await W.f2AssVigia(m0.env);
  T('E02 agora: o aviso com esta data e este valor já foi dado → a nuvem NÃO repete (nem mensagem nem vídeo)', m0.S.zap.length === 0 && m0.S.videos.length === 0 && m0.S.ag.length === 0, { z: m0.S.zap, v: m0.S.videos, a: m0.S.ag, reg: m0.reg().slice(-4) });
  T('E03 fica registrado por quê, com o dia e a hora do aviso anterior', m0.reg().some(l => /B894: o aviso de APROVADO com a data \d{2}\/\d{2}\/\d{4} já foi dado a este cliente em 23\/12 às 00:50 .*→ a nuvem NÃO repete/.test(l)) && m0.cnt('b894_rep') === 1 && String((m0.kv('acomp5_' + PID) || {}).v) === 'ja respondido (B894)' && !!m0.kv('acomp5_' + PID + '_ap'), { reg: m0.reg().slice(-3), k: m0.kv('acomp5_' + PID) });
  db.prepare("DELETE FROM kv WHERE k IN ('assvig_t','assvig_varre')").run(); AGORA += 31 * MIN; await W.f2AssVigia(m0.env);
  T('E04 nas voltas seguintes continua sem mandar', m0.S.zap.length === 0 && m0.S.videos.length === 0);
  AGORA = T0; m0 = hoje(); await W.f2AssVigia(m0.env);
  T('E05 cliente que NÃO recebeu o aviso (nada guardado): a nuvem manda a mensagem padrão + o vídeo, como sempre', m0.S.zap.length === 1 && W.APROV90_RE894.test(m0.S.zap[0]) && m0.S.videos.length === 1 && m0.S.videos[0].url === W.APROV90_VIDEO, { z: m0.S.zap, v: m0.S.videos, reg: m0.reg().slice(-4), o: m0.S.outros });
  T('E06 e o que a nuvem mandou fica guardado: o aviso (7 dias) e o vídeo', m0.avisos().length === 1 && m0.avisos()[0].d === AV.d && m0.avisos()[0].v === AV.v && !!m0.kv('av894:' + FONE) && String((m0.kv('acomp5_' + PID) || {}).v) === 'zap data', { a: m0.avisos(), k: m0.kv('av894:' + FONE) });
  { // logo depois, o agente é chamado por outro motivo e o relógio relê a conversa — pior caso: o vídeo da nuvem não aparece na leitura
    m0.chamado(1); AGORA += 3 * MIN; m0.S.ms = [msg('usuario', T0 - 20 * MIN, 'Estou no aguardo'), msg('bot', T0 + 1000, TXN)]; const antes = m0.S.videos.length; await W.agRelogio(m0.env);
    T('E07 a rede de segurança não manda um segundo vídeo para a mensagem que a nuvem acabou de mandar com vídeo', m0.S.videos.length === antes, m0.S.videos);
    m0.tira('av894:' + FONE); AGORA += MIN; await W.agRelogio(m0.env);
    T('E08 (prova) é a marca do vídeo da B813 que segura: sem ela a rede mandaria', m0.S.videos.length === antes + 1); AGORA = T0; }
  m0 = hoje(); m0.poe('apd894:' + FONE, [{ t: T0 - 17 * H, d: AV.d, v: '99900' }], 7 * DIA); await W.f2AssVigia(m0.env);
  T('E09 aviso guardado de OUTRO valor (outra proposta do cliente): esta proposta recebe o aviso dela', m0.S.zap.length === 1 && m0.S.videos.length === 1 && m0.avisos().length === 2, { z: m0.S.zap.length, a: m0.avisos() });
  m0 = hoje(); m0.poe('apd894:' + FONE, [{ t: T0 - 17 * H, d: '01/01/2027', v: AV.v }], 7 * DIA); await W.f2AssVigia(m0.env);
  T('E10 aviso guardado com OUTRA data (a data mudou): o aviso novo sai', m0.S.zap.length === 1 && m0.S.videos.length === 1);
  m0 = hoje(); m0.poe('apd894:' + FONE, [{ t: T0 - 8 * DIA, d: AV.d, v: AV.v }], -1000); await W.f2AssVigia(m0.env);
  T('E11 aviso guardado já vencido (mais de 7 dias): não segura', m0.S.zap.length === 1 && m0.S.videos.length === 1);
  m0 = hoje({ env: { B894: '0' } }); m0.poe('apd894:' + FONE, [{ t: T0 - 17 * H, d: AV.d, v: AV.v }], 7 * DIA); await W.f2AssVigia(m0.env);
  T('E12 B894 = 0 desliga a trava também (volta a mandar)', m0.S.zap.length === 1 && m0.S.videos.length === 1);
  m0 = hoje({ tStatus: T0 - 30 * MIN, conv: { _id: CONV }, ms: [msg('usuario', T0 - 20 * MIN, 'oi'), msg('atendente', T0 - 5 * MIN, TXN)] }); await W.f2AssVigia(m0.env);
  T('E13 o aviso já está NESTA conversa (o agente mandou depois do aprovado): a nuvem não manda outro e guarda o aviso para as próximas conversas', m0.S.zap.length === 0 && m0.S.videos.length === 0 && String((m0.kv('acomp5_' + PID) || {}).v) === 'ja respondido' && m0.avisos().length === 1 && m0.avisos()[0].d === AV.d && m0.avisos()[0].v === AV.v, { z: m0.S.zap, k: m0.kv('acomp5_' + PID), a: m0.avisos() });
  { // a história inteira: ontem o agente avisou (rede de segurança manda o vídeo e guarda o aviso); hoje, conversa nova → sem repetição
    const m1 = mundo({ tStatus: T0 - 10 * MIN }); m1.chamado(5); m1.S.ms = [msg('usuario', T0 - 20 * MIN, 'e aí?'), msg('atendente', T0 - 3 * MIN, TXN)]; await W.agRelogio(m1.env);
    T('E14 ontem: o agente mandou a mensagem padrão sem o vídeo → a nuvem mandou o vídeo e guardou o aviso', m1.S.videos.length === 1 && m1.avisos().length === 1 && m1.S.zap.length === 0, { v: m1.S.videos, a: m1.avisos() });
    AGORA = T0 + 16 * H + 50 * MIN;   // dia seguinte, 10:40
    m1.S.tStatus = T0 + 28 * MIN;      // o banco ainda trocou o status depois da mensagem do agente (o caso real: 18:18)
    m1.S.conv = { _id: CONV2, isFechado: false, chatId: FONE, sessionId: SID, pushName: 'Fulano' }; m1.S.ms = [msg('usuario', AGORA - 20 * MIN, 'Estou no aguardo'), msg('atendente', AGORA - 19 * MIN, 'Combinado! É a partir de *' + AV.d + '*, como te falei ontem.')];
    const v0 = m1.S.videos.length; await W.f2AssVigia(m1.env);
    T('E15 hoje: conversa nova no Zap e o cliente escreveu → a nuvem NÃO repete a mensagem nem o vídeo', m1.S.zap.length === 0 && m1.S.videos.length === v0 && m1.reg().some(l => /B894: o aviso de APROVADO .* já foi dado a este cliente em 23\/12 às 17:47/.test(l)), { z: m1.S.zap, v: m1.S.videos.length, reg: m1.reg().slice(-3) }); AGORA = T0; }
  T('E16 a vigia consulta o aviso guardado antes de qualquer envio e guarda o que manda', /continue; \}       if \(ret\) \{ let j894 = null; try \{ j894 = await apd894Ja\(env, f13t, ret\.tx, ag\); \} catch \(e\) \{\}/.test(SRC) && /\/\* B813 \*\/ try \{ await apd894Poe\(env, f13t, ag, ret\.tx, ag\); \} catch \(e\) \{\}   \/\* B894 \*\/ await kp\(kv9, 'zap data'/.test(SRC)); }

// ═════════ F. o vídeo da B813 fica marcado ═════════
{ const m0 = mundo({}); const v = await W.aprov813(m0.env, SID, FONE);
  T('F01 vídeo da B813 enviado → marca gravada por 3 dias', !!(v && v.ok) && !!m0.kv('av894:' + FONE) && Math.abs(+m0.kv('av894:' + FONE).v - AGORA) < 1000 && m0.kv('av894:' + FONE).exp - AGORA > 2 * DIA, m0.kv('av894:' + FONE));
  const m1 = mundo({ videoFalha: 500 }); const v1 = await W.aprov813(m1.env, SID, FONE);
  T('F02 vídeo da B813 NÃO saiu → sem marca (a rede de segurança pode tentar depois)', !(v1 && v1.ok) && !m1.kv('av894:' + FONE));
  const m2 = mundo({ env: { B894: '0' } }); await W.aprov813(m2.env, SID, FONE);
  T('F03 B894 = 0: a B813 manda o vídeo como antes, sem marca', m2.S.videos.length === 1 && !m2.kv('av894:' + FONE));
  const v3 = await W.aprov813({ ZR_API_KEY: 'k' }, SID, FONE);
  T('F04 sem banco de dados a B813 não quebra', !!(v3 && v3.ok)); }

console.log(`B894: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
