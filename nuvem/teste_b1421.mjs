// Teste SEM ENVIO da B1421 (aviso do Não Me Perturbe respeita a nota "sem mensagem automática"). Usa o mundo de mentira do teste_b661.mjs. Dados inventados.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js');
const t = fs.readFileSync(path.join(AQUI, 'teste_b661.mjs'), 'utf8'), c1 = t.indexOf('{ const X = mk(); const r = await W.f2NpCliente'); if (c1 < 0) throw new Error('teste_b661 mudou');
const arq = path.join(AQUI, '.tmp_b1421_' + process.pid + '.mjs');
fs.writeFileSync(arq, t.slice(0, c1).replace("new URL('./worker.js', import.meta.url).pathname", 'process.env.W8SRC').replaceAll('worker_b661_teste', 'worker_b1421_teste_' + process.pid) + `
const AG = '🧑‍💻 AGENTE NUVEM 11:46 (sessão x) — DECLAROU QUE NÃO ASSINOU NADA: x\\n', H = 3600000, CV = 'a'.repeat(24); let seq = 0, DB0 = null;
const vai = async (tx, seg, o = {}) => { const X = mk(o.env); X.env.DB = DB0 = DB0 || X.env.DB; const f0 = globalThis.fetch; globalThis.fetch = async (u, q) => { const r = await f0(u, q); if (/\\/conversations\\/[0-9a-f]{24}\\/messages/.test(String(u)) && ((q && q.method) || 'GET') === 'GET') return o.ruim ? new Response('x', { status: 500 }) : new Response(JSON.stringify({ messages: tx ? [{ _id: 'n1', autor: o.autor || 'comentario', createdAt: new Date(Date.now() - (o.h ?? 0.1) * H).toISOString(), mensagem: { type: 'text', mensagem: tx } }] : [] }), { status: 200 }); return r; };
  const fo = '55119000001' + String(++seq).padStart(2, '0'), p = Object.assign(P(), { conv: CV, fone: fo, fEnvio: fo, sid: 'sid' + seq }), r = await W.f2NpCliente(X.env, p, o.guarda !== false), msg = X.ops.some(q => q.m === 'POST' && JSON.stringify(q.b).includes('naomeperturbe.com.br')), pdf = X.ops.some(q => q.b && q.b.type === 'document');
  T((o.n || String(tx).slice(-70)) + (seg ? ' → segura' : ' → sai'), r === true && msg === !seg && pdf === !seg && (!seg || (/segurado/.test(p.fimToque || '') || o.guarda === false)) && !(seg && /encerrada/.test(p.fimToque || '')), { r, msg, pdf, f: p.fimToque }); return X; };
await vai(AG + '⛔ NUVEM: não digitar nem simular. Sem mensagem de venda ou automática. NÃO fechar.', 1);
await vai(AG + '⛔ NUVEM: não digitar nem simular. Sem mensagem de venda ou automática. NÃO fechar.', 1, { guarda: false, n: 'sem guardar o pedido' });
await vai(AG + '⛔ NUVEM: nenhuma mensagem automática e nenhum pedido de documento até a resposta das 16h.', 1);
await vai(AG + '⛔ NUVEM: não digitar outra hoje. Não repetir a mensagem do Não Me Perturbe (B661). NÃO fechar.', 1, { h: 26, n: 'não repetir, de ontem' });
await vai(AG + '⛔ NUVEM: não mandar mensagem automática hoje.', 1, { h: 0, n: 'hoje, no dia' });
await vai(AG + '⛔ NUVEM: não mandar mensagem automática hoje.', 0, { h: 26, n: 'hoje, de ontem' });
await vai(AG + '⛔ NUVEM: sem mensagem automática.', 0, { h: 50, n: 'nota de mais de 48 h' });
await vai(AG + '⛔ NUVEM: não digitar outra. NÃO fechar.', 0);
await vai(AG + 'Sem mensagem automática ainda.', 0, { n: 'sem ⛔' });
await vai('⛔ NUVEM: sem mensagem automática', 0, { autor: 'usuario', n: 'texto do cliente não vale' });
await vai('☁️ NUVEM 10:00 — x\\n⛔ NUVEM: sem mensagem automática', 0, { n: 'nota da nuvem não vale' });
await vai('', 0, { n: 'sem nota' }); await vai('x', 0, { ruim: 1, n: 'leitura falhou' });
await vai(AG + '⛔ NUVEM: sem mensagem automática.', 0, { env: { B1421: '0' }, n: 'B1421 = 0: o defeito aparece' });
console.log('teste_b1421: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 100000 }); } finally { fs.unlinkSync(arq); }
console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); process.exit(r.status === 0 ? 0 : 1);
