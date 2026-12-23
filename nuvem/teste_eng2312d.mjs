// Engenheiro 23/12 (falhas 3821-3823): SID_RESP — departamento da conversa no campo departamento_responsavel_atendimento. SEM ENVIO; dados falsos.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8'); const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'eng')), 'w.mjs');
fs.writeFileSync(tmp, SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { zrSidDe, migZap640 };\n'); const W = await import(tmp);
let e = 0; const T = (n, c, i) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n + (c ? '' : ' ' + JSON.stringify(i ?? ''))); };
T('campo como objeto', W.zrSidDe({ departamento_responsavel_atendimento: { _id: 'dep1', nome: 'x' } }) === 'dep1');
T('campo como texto', W.zrSidDe({ departamento_responsavel_atendimento: 'dep1' }) === 'dep1');
T('os campos de antes continuam valendo primeiro', W.zrSidDe({ sessionId: 's1', departamento_responsavel_atendimento: 'dep1' }) === 's1');
T('sem nenhum campo → vazio, como antes', W.zrSidDe({ _id: 'c' }) === '' && W.zrSidDe(null) === '');
const FONE = '5511900000231'; const posts = []; let resp = 'dep1';
globalThis.fetch = async (url, o) => { const u = String(url); const R = j => new Response(JSON.stringify(j), { status: 200, headers: { 'content-type': 'application/json' } }); if (o && o.method === 'POST') { posts.push(u); return R({ ok: true }); }
  if (/\/messages/.test(u)) return R({ messages: [{ autor: 'usuario', createdAt: new Date(Date.now() - 900000).toISOString(), mensagem: 'oi' }] }); if (/chatId\//.test(u)) return R({ conversation: { _id: 'c1', chatId: FONE, departamento_responsavel_atendimento: resp } }); return R({}); };
const env = () => { const m = {}; return { ZR_API_KEY: 'k', B773: '0', KV: { async get(k) { return m[k] ?? null; }, async put(k, v) { m[k] = v; }, async delete(k) { delete m[k]; } } }; };
{ const r = await W.migZap640(env(), FONE, 'Parabéns, Teste!'); T('aviso sai pelo Zap no departamento da conversa', r && r.ok && posts.some(u => /message\/dep1/.test(u)), { r, posts }); }
{ posts.length = 0; resp = undefined; const r = await W.migZap640(env(), FONE, 'Parabéns, Teste!'); T('sem departamento de verdade → não manda', r && !r.ok && !posts.length, { r, posts }); }
const TR = JSON.parse(fs.readFileSync(new URL('../tools/deploy/publicar/eng2312d.json', import.meta.url), 'utf8')); T('trechos novos 1 vez cada', TR.every(([, y]) => SRC.split(y).length === 2));
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
