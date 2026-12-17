// Teste SEM ENVIO da B640 (anuência e mensagens da evolução: número com o Zap aberto pelo CPF, janela no número migrado, vídeo como arquivo). uso: node --no-warnings nuvem/teste_b640.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { zrEnvia, foneAtivo640, fonesCpf640, migZap640, anuAutoZap, bmOrdem, ANU_VIDEO, ANU_BM_TX, BM_FIXO };\n';
fs.writeFileSync('/tmp/worker_b640_teste.mjs', src); const W = await import('/tmp/worker_b640_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 600)); } };
const ag = Date.now(), iso = m => new Date(ag - m * 60000).toISOString();
const CPF = '11144477735', FA = '5511900000001', FB = '5547900000002';
// conversas falsas: chatId → { id, minutos desde a última mensagem do cliente (null = sem mensagem) }
function mk(convs, envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE clt (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE lt (k TEXT PRIMARY KEY, t INTEGER, cpf TEXT, f8 TEXT, fone TEXT, prop TEXT, banco TEXT, tipo TEXT, de TEXT, tx TEXT); CREATE TABLE bm (id TEXT PRIMARY KEY, fone TEXT, st TEXT, t INTEGER, v TEXT); CREATE TABLE env (fone TEXT, dia TEXT, h TEXT, t INTEGER, PRIMARY KEY (fone, dia, h)); CREATE TABLE zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT); CREATE TABLE etq (fone TEXT PRIMARY KEY, v TEXT, t INTEGER)');   /* as tabelas que a nuvem cria 1 vez por processo */
  const env = Object.assign({ ZR_API_KEY: 'k', BM_ZAP_SID: 'dep-bot-0000000000000000000000', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const sent = []; const byId = {}; for (const [f, c] of Object.entries(convs)) byId[c.id] = c;
  globalThis.fetch = async (url, o) => { const u = String(url); const post = o && o.method === 'POST';
    let m = u.match(/conversations\/chatId\/(\d+)/); if (m) { const c = convs[m[1]]; return new Response(JSON.stringify(c ? { conversation: { _id: c.id, sessionId: c.sid || 'dep-atend-0000000000000000000', chatId: m[1] } } : {}), { status: c ? 200 : 404 }); }
    m = u.match(/conversations\/([0-9a-f]{24})\/messages$/); if (m && !post) { const c = byId[m[1]]; const vs = env._videoNaConversa ? sent.filter(s => s.b && s.b.type === 'video').map(s => ({ autor: 'bot', createdAt: new Date().toISOString(), mensagem: { type: 'video', url: s.b.url } })) : []; return new Response(JSON.stringify({ messages: (c && c.min != null ? [{ autor: 'usuario', createdAt: iso(c.min), mensagem: { type: 'text', mensagem: 'oi' } }] : []).concat(vs) }), { status: 200 }); }
    if (post) { let b = {}; try { b = JSON.parse(o.body || '{}'); } catch (e) {} sent.push({ u, b }); if (b.type === 'video' && env._videoFalha) return new Response('falhou', { status: 500 }); return new Response(JSON.stringify({ ok: true }), { status: 200 }); }
    return new Response('{}', { status: 200 }); };
  const lf = k => { try { return JSON.parse((db.prepare('SELECT v FROM kv WHERE k = ?').get('log:' + (k || 'f2')) || {}).v || '[]'); } catch (e) { return []; } };
  return { env, db, sent, lf }; }
const d = (fones) => ({ customer: { cpf: CPF, name: 'Fulano de Tal', phones: fones.map(f => ({ area_code: f.slice(2, 4), number: f.slice(4) })) } });
const id24 = n => String(n).padStart(24, 'a');
// 1. número do cadastro fechado, outro do mesmo CPF (f2) aberto → usa o aberto
{ const X = mk({ [FA]: { id: id24(1), min: 30 * 60 }, [FB]: { id: id24(2), min: 20 } }); X.db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(FB, 'ass', ag, JSON.stringify({ cpf: CPF }));
  const f = await W.foneAtivo640(X.env, d([FA]), FA); T('B640 cadastro fechado, mesmo CPF aberto no Zap → vai para o aberto', f === FB, { f, L: X.lf() }); T('B640 registra a troca de número', X.lf().some(l => /B640: o 1º telefone.*final 0002/.test(l)), X.lf()); }
// 2. número do cadastro aberto → fica nele
{ const X = mk({ [FA]: { id: id24(1), min: 10 }, [FB]: { id: id24(2), min: 2 } }); X.db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(FB, 'ass', ag, JSON.stringify({ cpf: CPF }));
  T('B640 cadastro com o Zap aberto → não troca', (await W.foneAtivo640(X.env, d([FA]), FA)) === FA); }
// 3. ninguém aberto → fica no do cadastro
{ const X = mk({ [FA]: { id: id24(1), min: 40 * 60 } }); T('B640 nenhum aberto → fica no do cadastro', (await W.foneAtivo640(X.env, d([FA, FB]), FA)) === FA); }
// 4. 2º telefone do próprio cadastro aberto
{ const X = mk({ [FB]: { id: id24(2), min: 5 } }); T('B640 2º telefone do cadastro aberto → usa ele', (await W.foneAtivo640(X.env, d([FA, FB]), FA)) === FB); }
// 5. chave desliga
{ const X = mk({ [FB]: { id: id24(2), min: 5 } }, { ANU_CANAL: '0' }); T('B640 ANU_CANAL = 0 desliga a troca', (await W.foneAtivo640(X.env, d([FA, FB]), FA)) === FA); }
// 6. número migrado (B613) com a janela FECHADA → não manda e não diz 'enviada' (caso real 17/12, cliente final 8254)
{ const X = mk({ [FA]: { id: id24(1), min: 30 * 60 } }); const r = await W.bmOrdem(X.env, { id: 'evo_1_anuauto', fone: FA, tp: 'msg', nm: 'Fulano', tx: W.ANU_BM_TX('Fulano', 'FACTA') });
  T('B640 B613 janela fechada → nada enviado ao cliente', !X.sent.some(s => /whatsapp\/message|messages/.test(s.u) && s.b && (s.b.type || s.b.message || s.b.text)), X.sent); T('B640 B613 janela fechada → registro FALHOU (não "enviada")', X.lf().some(l => /B613.*FALHOU.*janela/.test(l)) && !X.lf().some(l => /B613.*: enviada/.test(l)), X.lf()); }
// 7. número migrado sem conversa no Zap → não abre conversa nova no departamento do bot
{ const X = mk({}); await W.bmOrdem(X.env, { id: 'evo_2_anuauto', fone: FA, tp: 'msg', nm: 'Fulano', tx: W.ANU_BM_TX('Fulano', 'FACTA') });
  T('B640 B613 sem conversa → não manda pelo departamento do bot', !X.sent.some(s => /dep-bot/.test(s.u) || /dep-bot/.test(JSON.stringify(s.b))), X.sent); }
// 8. número migrado com a janela ABERTA → texto SEM link + vídeo como arquivo, na conversa existente
{ const X = mk({ [FA]: { id: id24(1), min: 15, sid: 'dep-atend-1111111111111111111' } }); await W.bmOrdem(X.env, { id: 'evo_3_anuauto', fone: FA, tp: 'msg', nm: 'Fulano', tx: W.ANU_BM_TX('Fulano', 'FACTA') });
  const txt = X.sent.filter(s => !s.b.type || s.b.type === 'text'), vid = X.sent.filter(s => s.b.type === 'video');
  T('B640 B613 aberta → texto saiu antes do vídeo', X.sent.findIndex(s => /oa notícia/.test(JSON.stringify(s.b))) >= 0 && X.sent.findIndex(s => /oa notícia/.test(JSON.stringify(s.b))) < X.sent.findIndex(s => s.b.type === 'video'), X.sent.map(s => JSON.stringify(s.b).slice(0, 80))); T('B640 B613 aberta → vídeo saiu como ARQUIVO', vid.length === 1 && /anuencia-padrao\.mp4$/.test(vid[0].b.url), X.sent); T('B640 B613 aberta → nenhum texto leva link .mp4', !txt.some(s => /\.mp4/.test(JSON.stringify(s.b))), txt); T('B640 B613 aberta → pela conversa existente (não o departamento do bot)', !X.sent.some(s => /dep-bot/.test(s.u)), X.sent.map(s => s.u)); T('B640 B613 aberta → registro enviada', X.lf().some(l => /B613.*enviada/.test(l)), X.lf()); }
// 9. anuAutoZap: vídeo novo como arquivo, sem a imagem antiga, sem link (outro número: a trava de mensagem repetida guarda em memória)
{ const FC = '5521900000003'; const X = mk({ [FC]: { id: id24(1), min: 15 } }); const c = { _id: id24(1), sessionId: 'dep-atend-1111111111111111111', chatId: FC }; const r = await W.anuAutoZap(X.env, c, FC, 'Fulano', 'FACTA', '999');
  const vid = X.sent.filter(s => s.b.type === 'video'), img = X.sent.filter(s => s.b.type === 'image');
  T('B640 anuAutoZap ok', r === true, X.lf()); T('B640 anuAutoZap vídeo NOVO como arquivo', vid.length === 1 && vid[0].b.url === W.ANU_VIDEO && /anuencia-padrao/.test(W.ANU_VIDEO), X.sent); T('B640 anuAutoZap sem a imagem antiga', img.length === 0, img); T('B640 anuAutoZap linha antes e "Se travar" depois do vídeo', (() => { const i = X.sent.map(s => JSON.stringify(s.b)); const a1 = i.findIndex(x => /oa notícia/.test(x)), v = i.findIndex(x => /"video"/.test(x)), z = i.findIndex(x => /Se travar/.test(x)); return a1 >= 0 && v > a1 && z > v; })(), X.sent.map(s => JSON.stringify(s.b).slice(0, 80))); T('B640 anuAutoZap nenhum link de vídeo em texto', !X.sent.some(s => s.b.type !== 'video' && /\.mp4/.test(JSON.stringify(s.b))), X.sent); }
// 9b. B645: chatId do WhatsApp sem o 9 (outro contato no Zap) → o vídeo vai para o MESMO número da linha de texto
{ const FC = '5545900000004'; const X = mk({ [FC]: { id: id24(1), min: 15 } }); const c = { _id: id24(1), sessionId: 'dep-atend-1111111111111111111', chatId: '554500000004' }; const r = await W.anuAutoZap(X.env, c, FC, 'Fulano', 'FACTA', '999');
  const vid = X.sent.filter(x => x.b && x.b.type === 'video'); const txt = X.sent.filter(x => x.b && x.b.message); T('B645 vídeo vai para o número da linha (não para o chatId sem o 9)', r === true && vid.length === 1 && String(vid[0].b.number) === FC && txt.length && String(txt[0].b.number).replace(/\D/g, '').endsWith('00000004'), X.sent.map(x => x.b && [x.b.type, x.b.number])); }
// 9c. B645: a API aceita o vídeo mas ele não aparece na conversa → registra erro e deixa PENDENTE para o agente
{ const FC = '5545900000005'; const X = mk({ [FC]: { id: id24(1), min: 15 } }); const c = { _id: id24(1), sessionId: 'dep-atend-1111111111111111111', chatId: FC }; await W.anuAutoZap(X.env, c, FC, 'Fulano', 'FACTA', '999'); T('B645 vídeo sumido → erro registrado', X.lf('erro').some(l => /B645.*NÃO apareceu/.test(l)), X.lf('erro')); }
{ const FC = '5545900000006'; const X = mk({ [FC]: { id: id24(1), min: 15 } }); X.env._videoNaConversa = 1; const c = { _id: id24(1), sessionId: 'dep-atend-1111111111111111111', chatId: FC }; await W.anuAutoZap(X.env, c, FC, 'Fulano', 'FACTA', '999'); T('B645 vídeo na conversa → sem erro', !X.lf('erro').some(l => /B645/.test(l)), X.lf('erro')); }
// 10. anuAutoZap: vídeo falha → não manda link, devolve false (agente chamado)
{ const X = mk({ [FA]: { id: id24(1), min: 15 } }); X.env._videoFalha = 1; const c = { _id: id24(1), sessionId: 'dep-atend-1111111111111111111', chatId: FA }; const r = await W.anuAutoZap(X.env, c, FA, 'Fulano', 'FACTA', '999');
  T('B640 vídeo falhou → não manda link', !X.sent.some(s => /api\/whatsapp\/message/.test(s.u) && s.b.type !== 'video' && /\.mp4/.test(JSON.stringify(s.b))), X.sent); T('B640 vídeo falhou → false (agente)', r === false && X.lf().some(l => /B640 ANUÊNCIA.*VÍDEO não saiu/.test(l)), X.lf()); }
// 11. /anuencia2 aponta para o vídeo novo
T('B640 /anuencia2 = vídeo novo', /anuencia-padrao\.mp4$/.test(W.BM_FIXO['/anuencia2'].media.url));
{ const FC = '5545900000007'; const X = mk({ [FC]: { id: id24(1), min: 15 } }); const c = { _id: id24(1), sessionId: 'dep-atend-1111111111111111111', chatId: FC }; await W.anuAutoZap(X.env, c, FC, 'Fulano', 'FACTA', '999'); T('B648 vídeo sumido → agente chamado', X.lf('f2').some(l => /0007 B648/.test(l)), X.lf('f2')); }
{ const FC = '5545900000008'; const X = mk({ [FC]: { id: id24(1), min: 15 } }); X.env._videoNaConversa = 1; const c = { _id: id24(1), sessionId: 'dep-atend-1111111111111111111', chatId: FC }; await W.anuAutoZap(X.env, c, FC, 'Fulano', 'FACTA', '999'); T('B648 vídeo na conversa → agente NÃO chamado', !X.lf('f2').some(l => /0008 B648/.test(l)), X.lf('f2')); }
console.log('B640:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
