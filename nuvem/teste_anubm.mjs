// Teste SEM ENVIO do B556: anuência automática no Botmaker (passo a passo com imagem e vídeo). uso: node --no-warnings nuvem/teste_anubm.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { anuAutoBm };\n';
fs.writeFileSync('/tmp/worker_anubm_teste.mjs', src); const W = await import('/tmp/worker_anubm_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 600)); } };
const AG = Date.now();
function mundo(o) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER, livre INTEGER)');
  db.prepare('INSERT INTO ag VALUES (?,?,?,0,0)').run('5511900000001', AG - 3600e3, 'bm:CCCCCCCCCCCCCCCCCCC1');
  const M = { posts: [] }; let nMsg = 0;
  const env = { BM_TOKEN: 'x', BM_REPETE: '0', KV: { async get() { return null; }, async put() {}, async delete() {} },
    DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: { changes: 1 } }; }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } };
  globalThis.fetch = async (u, init = {}) => { u = String(u); const R = (x, st = 200) => new Response(JSON.stringify(x), { status: st, headers: { 'content-type': 'application/json' } });
    if (u.includes('/messages?')) { nMsg++; if (o.falha && nMsg <= o.falha) return R({}, 401); return R({ items: o.ms || [] }); }
    if (init.method === 'POST') { M.posts.push(String(init.body || '')); return R({ id: 'ok' }); }
    return R({ items: [], lastUserMessageDatetime: new Date(AG - 3600e3).toISOString() }); };
  return { env, M }; }
const txt = (t, h = 1) => ({ from: 'agent', creationTime: new Date(AG - h * 3600e3).toISOString(), content: { text: t } });
{ const w = mundo({ falha: 9 }); const r = await W.anuAutoBm(w.env, '5511900000001', 'Marilene', 'Quali Banking', 'QUA1'); T('A01 leitura do Botmaker falhou 2x → -1 (tenta na próxima volta), nada enviado', r === -1 && !w.M.posts.length, { r, p: w.M.posts.length }); }
{ const w = mundo({ falha: 1 }); const r = await W.anuAutoBm(w.env, '5511900000001', 'Marilene', 'Quali Banking', 'QUA1'); T('A02 1ª leitura falhou, 2ª ok → manda texto + imagem + vídeo', r === 1 && w.M.posts.length === 4 && /boa not/.test(w.M.posts[0]) && /media/.test(w.M.posts[1]), { r, p: w.M.posts.map(x => x.slice(0, 80)) }); }
{ const w = mundo({ ms: [txt('Marilene, boa notícia! O Quali Banking já aprovou. Agora falta só a *sua confirmação no Meu INSS* para o dinheiro cair')] }); const r = await W.anuAutoBm(w.env, '5511900000001', 'Marilene', 'Quali Banking', 'QUA1'); T('A03 só o TEXTO já saiu (sem imagem/vídeo) → manda só o passo a passo (imagem + vídeo)', r === 1 && w.M.posts.length === 3 && /media/.test(w.M.posts[0]) && !w.M.posts.some(x => /boa not/.test(x)), { r, p: w.M.posts.map(x => x.slice(0, 80)) }); }
{ const w = mundo({ ms: [{ from: 'agent', creationTime: new Date(AG - 3600e3).toISOString(), content: { media: { url: 'https://x/20260520-KDRIR.png' } } }] }); const r = await W.anuAutoBm(w.env, '5511900000001', 'Marilene', 'Quali Banking', 'QUA1'); T('A04 imagem da anuência já saiu → não repete', r === 2 && !w.M.posts.length, { r }); }
console.log('teste_anubm: ' + ok + ' certos · ' + er + ' errados');
