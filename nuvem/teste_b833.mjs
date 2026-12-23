// Teste do B833 — cliente de anúncio que não responde ao robô: o id do contato que a nuvem CRIA no Zap fica guardado
// (zrcid_<telefone>) e a B800 grava os dados do anúncio na chegada, em vez de procurar pelo telefone e não achar.
// uso: TZ=UTC node --no-warnings nuvem/teste_b833.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco de mentira (node:sqlite) e internet de mentira (fetch).
// Sem cliente real: telefones, ids e anúncios inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const AGORA = Date.UTC(2026, 11, 23, 18, 0, 0);   // quarta 23/12/2026, 15:00 de Brasília
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b833_teste.mjs', SRC.replace('export default {', 'const WORKER833 = {') + '\nexport { zrAnuncioContato, anu800Grava, anu800Um, anu800Cura, anuncioGuarda, cid833 };\n');
const W = await import('/tmp/worker_b833_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const MIN = 60000, FONE = '5511900000833', CONV = 'bbbbbbbbbbbbbbbbbbbb0833', CID = 'aaaaaaaaaaaaaaaaaaaa0833', AD = '120200000000000833';
const CAMPO_AD = '6b23640961abd3104ececd4a', CAMPO_CANAL = '6b2b329c4be76da6bc2fd03f', CAMPO_TITULO = '6b2b329ebf07a544a581aa61';

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE zj (fone TEXT PRIMARY KEY, chat TEXT, tCli INTEGER, st TEXT, t INTEGER, v TEXT); CREATE TABLE anuncio (fone TEXT PRIMARY KEY, t INTEGER, v TEXT)");
// o.forma = como o Zap devolve o contato criado; o.convContato = a conversa já traz o contato (cliente atendido);
// o.buscaAcha = a busca por telefone acha; o.post1 = status do 1º POST (com o anúncio); o.dbQuebra = o banco falha ao gravar o id
function mundo(o = {}) {
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { if (o.dbQuebra && /zrcid_/.test(String(a[0] || ''))) throw new Error('banco fora'); try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { pedidos: [], contatos: new Map(), posts: [], puts: [] };
  if (o.jaExiste) S.contatos.set(CID, { _id: CID, name: 'Cliente', phones: [{ phone: FONE }], additionalFields: {} });
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const p = u.replace(/^https:\/\/[^/]+/, ''); S.pedidos.push(m + ' ' + p);
    const R = (j, s = 200) => new Response(typeof j === 'string' ? j : JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    if (!/zapresponder/.test(u)) return R({ ok: true });
    if (m === 'GET' && /\/api\/v2\/conversations\/chatId\//.test(p)) { if (o.semConversa || !p.endsWith('/' + FONE)) return R({}, 404); return R({ conversation: Object.assign({ _id: CONV, chatId: FONE, isFechado: false }, o.convContato ? { contato: { _id: CID, name: 'Cliente' } } : {}) }); }
    if (m === 'GET' && /^\/v2\/contacts\?/.test(p)) return R({ contacts: o.buscaAcha ? [...S.contatos.values()] : [] });   // a busca por telefone do Zap não acha o contato recém-criado
    if (m === 'GET' && /^\/v2\/contacts\/[0-9a-f]{24}$/.test(p)) { const c = S.contatos.get(p.split('/').pop()); return c ? R({ contact: c }) : R({ message: 'not found' }, 404); }
    if (m === 'POST' && p === '/v2/contacts') { const b = JSON.parse(op.body); S.posts.push(b); if (b.additionalFields && o.post1) return R(o.post1Txt || 'Bad Request', o.post1);
      const c = { _id: CID, name: b.name, phones: b.phones, additionalFields: b.additionalFields || {} }; S.contatos.set(CID, c);
      const f = o.forma || 'contact'; return R(f === 'contact' ? { contact: c } : f === 'id' ? { id: CID, name: b.name } : f === '_id' ? c : f === 'data' ? { data: c } : f === 'contactId' ? { ok: true, contactId: CID } : f === 'ruim' ? { id: 'nao-e-um-id', contact: { name: b.name } } : f === 'texto' ? 'criado' : { ok: true, message: 'created' }); }
    if (m === 'PUT' && /^\/v2\/contacts\/[0-9a-f]{24}$/.test(p)) { const id = p.split('/').pop(); const c = S.contatos.get(id); if (!c) return R({ message: 'not found' }, 404); const b = JSON.parse(op.body); S.puts.push({ id, b }); c.additionalFields = b.additionalFields || c.additionalFields; return R({ contact: c }); }
    return R({ ok: true }); };
  const cnt = k => Number((db.prepare('SELECT n FROM cnt WHERE k = ?').get(k) || {}).n || 0);
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const logs = () => { let t = ''; for (const [k, v] of KVM) if (/^log:/.test(k)) t += v; return t; };
  const buscas = () => S.pedidos.filter(x => /^GET \/v2\/contacts\?/.test(x)).length;
  return { env, S, cnt, kv, logs, buscas };
}
const DADOS = { canal: 'Instagram', titulo: 'Simule pelo WhatsApp' };
// evento de chegada pelo anúncio, como o Zap manda (dados inventados)
const EV = { sessionId: '11111111-2222-3333-4444-555555550833', conversationId: CONV, message: { referral: { source_url: 'https://exemplo.invalid/anuncio', source_id: AD, source_type: 'ad', headline: 'Simule pelo WhatsApp', body: 'Texto do anúncio de teste', media_type: 'image', ctwa_clid: 'clidDeTeste833' } } };

// ---------- 0. o código mudou e tem chave ----------
T('função cid833 no código, com a chave B833', SRC.includes("async function cid833(env, fone, j) { try { if (String(env.B833 || '1') === '0' || !env.DB) return '';"));
T('a criação do contato guarda o id (só quando o Zap respondeu certo)', SRC.includes("if (r0.ok && String(env.B833 || '1') !== '0') { try { c833 = await cid833(env, fone, await r0.clone().json()); } catch (e833) {} }"));
T('a 2ª criação (só nome e telefone) também guarda', SRC.includes("if (r1.ok && String(env.B833 || '1') !== '0') { try { await cid833(env, fone, j1); } catch (e833) {} }"));

// ---------- 1. o defeito, como era (B833 = 0): cria o contato e depois não acha ----------
{ const M = mundo({ env: { B833: '0' } }); const r = await W.zrAnuncioContato(M.env, FONE, AD);
  T('antes: cria o contato com o anúncio', r === 'criado 200' && M.S.posts.length === 1 && M.S.posts[0].additionalFields[CAMPO_AD] === AD, { r, p: M.S.posts });
  T('antes: o id do contato criado NÃO fica guardado', M.kv('zrcid_' + FONE) === null);
  const g = await W.anu800Grava(M.env, FONE, DADOS);
  T('antes: a B800 procura pelo telefone e fica "sem contato" (o defeito)', g === 'sem contato' && M.buscas() >= 5 && M.S.puts.length === 0, { g, b: M.buscas() }); }

// ---------- 2. com o B833: o id fica guardado e a B800 grava ----------
for (const forma of ['contact', 'id', '_id', 'data', 'contactId']) { const M = mundo({ forma }); const r = await W.zrAnuncioContato(M.env, FONE, AD);
  T('[' + forma + '] cria o contato como antes', r === 'criado 200' && M.S.posts.length === 1, { r });
  T('[' + forma + '] id do contato guardado em zrcid_<telefone>', M.kv('zrcid_' + FONE) === CID && M.cnt('b833_cid') === 1, { v: M.kv('zrcid_' + FONE), c: M.cnt('b833_cid') });
  T('[' + forma + '] o registro diz que guardou', /criei o contato com o anúncio .* · id do contato guardado \(B833\)/.test(M.logs()), M.logs().slice(-300));
  const antes = M.buscas(); const g = await W.anu800Grava(M.env, FONE, DADOS);
  T('[' + forma + '] a B800 grava os dados do anúncio no contato criado', /^gravou 2/.test(g) && M.S.puts.length === 1 && M.S.puts[0].id === CID, { g, puts: M.S.puts });
  T('[' + forma + '] sem procurar pelo telefone de novo', M.buscas() === antes, { antes, depois: M.buscas() });
  const af = M.S.contatos.get(CID).additionalFields;
  T('[' + forma + '] o número do anúncio posto na criação continua no contato', af[CAMPO_AD] === AD && af[CAMPO_CANAL] === 'Instagram' && af[CAMPO_TITULO] === 'Simule pelo WhatsApp', af); }

// ---------- 3. o Zap não devolve id reconhecível: nada muda, fica o aviso com o NOME dos campos (1 por dia) ----------
for (const forma of ['nenhum', 'ruim', 'texto']) { const M = mundo({ forma }); const r = await W.zrAnuncioContato(M.env, FONE, AD);
  T('[' + forma + '] criação segue valendo', r === 'criado 200', { r });
  T('[' + forma + '] nada guardado, contador b833_semid', M.kv('zrcid_' + FONE) === null && M.cnt('b833_cid') === 0 && M.cnt('b833_semid') === (forma === 'texto' ? 0 : 1), { v: M.kv('zrcid_' + FONE), s: M.cnt('b833_semid') });
  if (forma !== 'texto') { T('[' + forma + '] registro com o nome dos campos da resposta', /B833: o Zap criou o contato mas não devolveu um id reconhecível \(campos da resposta: /.test(M.logs()), M.logs().slice(-300));
    T('[' + forma + '] o registro não leva valor nenhum da resposta (só nomes de campo)', !/nao-e-um-id|created/.test(M.logs()));
    await W.cid833(M.env, FONE, { ok: true }); T('[' + forma + '] o aviso sai 1 vez por dia', (M.logs().match(/B833: o Zap criou o contato/g) || []).length === 1 && M.cnt('b833_semid') === 2); } }

// ---------- 4. caminho da 2ª criação (o 1º POST voltou 400 sem ser "já existe") ----------
{ const M = mundo({ post1: 400, post1Txt: 'Bad Request: campo adicional' }); const r = await W.zrAnuncioContato(M.env, FONE, AD);
  T('2ª criação: contato criado e anúncio posto pelo PUT', r === 'criado 200' && M.S.posts.length === 2 && M.S.puts.length === 1 && M.S.puts[0].b.additionalFields[CAMPO_AD] === AD, { r, posts: M.S.posts.length, puts: M.S.puts });
  T('2ª criação: id guardado', M.kv('zrcid_' + FONE) === CID && M.cnt('b833_cid') === 1);
  const g = await W.anu800Grava(M.env, FONE, DADOS); T('2ª criação: a B800 grava', /^gravou 2/.test(g), { g }); }
{ const M = mundo({ post1: 400, post1Txt: 'Bad Request: campo adicional', env: { B833: '0' } }); await W.zrAnuncioContato(M.env, FONE, AD);
  T('2ª criação com B833 = 0: nada guardado', M.kv('zrcid_' + FONE) === null && M.cnt('b833_cid') === 0 && M.cnt('b833_semid') === 0); }
{ const M = mundo({ post1: 400, post1Txt: 'Contact already exists' }); const r = await W.zrAnuncioContato(M.env, FONE, AD);
  T('"já existe" continua como antes (sem 2ª criação, sem id inventado)', r === 'já existe' && M.S.posts.length === 1 && M.kv('zrcid_' + FONE) === null, { r, posts: M.S.posts.length }); }

// ---------- 5. quem já tinha contato: nada muda ----------
{ const M = mundo({ jaExiste: true, convContato: true }); const r = await W.zrAnuncioContato(M.env, FONE, AD);
  T('conversa já traz o contato: não cria, só põe o anúncio', r === '200' && M.S.posts.length === 0 && M.S.puts.length === 1 && M.cnt('b833_cid') === 0 && M.cnt('b833_semid') === 0, { r, posts: M.S.posts.length }); }
{ const M = mundo({ jaExiste: true, buscaAcha: true }); const r = await W.zrAnuncioContato(M.env, FONE, AD);
  T('busca por telefone acha: não cria', r === '200' && M.S.posts.length === 0 && M.cnt('b833_cid') === 0, { r }); }

// ---------- 6. travas do cid833 ----------
{ const M = mundo();
  T('telefone curto: não guarda', (await W.cid833(M.env, '119', { id: CID })) === '' && M.cnt('b833_cid') === 0);
  T('telefone com pontuação: a chave usa só os números', (await W.cid833(M.env, '+55 (11) 90000-0833', { id: CID })) === CID && M.kv('zrcid_' + FONE) === CID);
  T('resposta vazia ou que não é objeto: não quebra', (await W.cid833(M.env, FONE, null)) === '' && (await W.cid833(M.env, FONE, 'texto')) === '' && (await W.cid833(M.env, FONE, undefined)) === '');
  T('id que não tem 24 letras/números de id: não guarda', (await W.cid833(M.env, '5511900000834', { id: '123', contact: { _id: 'xyz' } })) === '' && M.kv('zrcid_5511900000834') === null); }
{ const M = mundo({ dbQuebra: true }); const r = await W.zrAnuncioContato(M.env, FONE, AD);
  T('banco falha ao guardar: a criação do contato não é afetada', r === 'criado 200' && M.kv('zrcid_' + FONE) === null, { r }); }
{ const M = mundo(); const env2 = Object.assign({}, M.env); delete env2.DB;
  T('sem banco: não quebra', (await W.cid833(env2, FONE, { id: CID })) === ''); }

// ---------- 7. a chegada inteira (anuncioGuarda): cliente clica, a nuvem cria o contato e grava os dados na hora ----------
{ const M = mundo(); await W.anuncioGuarda(M.env, FONE, EV);
  const linha = db.prepare('SELECT v FROM anuncio WHERE fone = ?').get(FONE);
  T('chegada: clique guardado', !!linha && JSON.parse(linha.v).source_id === AD, linha);
  T('chegada: contato criado 1 vez e id guardado', M.S.posts.length === 1 && M.kv('zrcid_' + FONE) === CID, { posts: M.S.posts.length, v: M.kv('zrcid_' + FONE) });
  const K = JSON.parse(M.kv('anu800_' + FONE) || '{}');
  T('chegada: dados do anúncio gravados NA CHEGADA (marca ok, sem tentativa perdida)', K.ok === 1 && /^gravou/.test(K.ult) && !K.n, K);
  T('chegada: o registro mostra a gravação na chegada', /B806: dados do anúncio no contato do Zap NA CHEGADA/.test(M.logs()), M.logs().slice(-400));
  const af = (M.S.contatos.get(CID) || {}).additionalFields || {};
  T('chegada: título do anúncio e número do anúncio no contato', af[CAMPO_TITULO] === 'Simule pelo WhatsApp' && af[CAMPO_AD] === AD, af);
  T('chegada: nenhuma mensagem enviada a ninguém', !M.S.pedidos.some(x => /^POST /.test(x) && !/^POST \/v2\/contacts$/.test(x)), M.S.pedidos.filter(x => /^POST /.test(x))); }
{ const M = mundo({ env: { B833: '0' } }); await W.anuncioGuarda(M.env, FONE, EV); const K = JSON.parse(M.kv('anu800_' + FONE) || '{}');
  T('chegada com B833 = 0 (o defeito): fica "sem contato" esperando a cura', !K.ok && K.n === 1 && K.ult === 'sem contato', K); }

// ---------- 8. a cura (de 20 em 20 min): quem ficou para trás com o id guardado se resolve; sem id continua tentando ----------
{ const M = mundo({ jaExiste: true }); db.prepare('INSERT INTO anuncio (fone, t, v) VALUES (?, ?, ?)').run(FONE, AGORA - 60 * MIN, JSON.stringify({ conv: CONV, source_id: AD, source_type: 'ad', headline: 'Simule pelo WhatsApp' }));
  db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('anu800_' + FONE, JSON.stringify({ n: 3, t: AGORA - 21 * MIN, ult: 'sem contato', nm: 0 }), AGORA + 864e5);
  await W.anu800Cura(M.env); let K = JSON.parse(M.kv('anu800_' + FONE));
  T('cura sem id guardado: mais uma tentativa "sem contato" (como antes)', !K.ok && K.n === 4 && K.ult === 'sem contato', K);
  db.prepare('UPDATE kv SET v = ? WHERE k = ?').run(JSON.stringify({ n: 4, t: AGORA - 21 * MIN, ult: 'sem contato', nm: 0 }), 'anu800_' + FONE);
  await W.cid833(M.env, FONE, { contact: { _id: CID } }); await W.anu800Cura(M.env); K = JSON.parse(M.kv('anu800_' + FONE));
  T('cura com o id guardado: grava e marca ok', K.ok === 1 && /^gravou/.test(K.ult) && M.S.puts.length === 1 && M.S.puts[0].id === CID, K); }

console.log('teste_b833:', ok, 'certo(s) ·', er, 'erro(s)'); process.exit(er ? 1 : 0);
