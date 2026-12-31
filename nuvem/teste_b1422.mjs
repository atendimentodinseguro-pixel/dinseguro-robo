// Teste SEM ENVIO da B1422 (a mensagem das trocas respeita 'não cobrar anuência da <nº>: já foi paga'). Usa o mundo de mentira do teste_b1202.mjs. Dados inventados.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || process.env.WORKER || path.join(AQUI, 'worker.js');
const t = fs.readFileSync(path.join(AQUI, 'teste_b1202.mjs'), 'utf8'), c1 = t.indexOf('// 1. a leitura das trocas'); if (c1 < 0) throw new Error('teste_b1202 mudou');
const arq = path.join(AQUI, '.tmp_b1422_' + process.pid + '.mjs');
fs.writeFileSync(arq, t.slice(0, c1).replaceAll('worker_b1202_teste_', 'worker_b1422_teste_') + `
// nº no banco no mundo de mentira = '9' + (80000000 + id): 502 → 980000502 · 512 → 980000512
const AG = '🧑‍💻 AGENTE NUVEM 09:55 (sessão x) — CONFERIDO: x\\n', nota = (tx, h, autor) => ({ _id: 'n' + Math.random(), autor: autor || 'comentario', createdAt: new DataReal(T0 - (h ?? 0.05) * H).toISOString(), mensagem: { type: 'text', mensagem: tx } }), CLI = { _id: 'm1', autor: 'usuario', createdAt: new DataReal(T0 - 5 * H).toISOString(), mensagem: { mensagem: 'oi', type: 'text' } };
const vai = async (tx, o = {}) => { const M = mundo(o.p || CASO(), { antes: Object.assign({}, FASES, { 502: 'desbloqueio|1' }), rpt: RPT, conv: 'aberta', env: o.env, ms: [CLI].concat(tx ? [nota(tx, o.h, o.autor)] : []) }); if (o.ruim) { const f0 = globalThis.fetch; globalThis.fetch = (u, q) => /\\/messages/.test(String(u)) && ((q && q.method) || 'GET') === 'GET' ? Promise.resolve(new Response('x', { status: 500 })) : f0(u, q); } await M.evo(502); M.tx = M.S.zap.concat(M.fila().map(x => x.texto)).join('\\n'); return M; };
const dois = 'Banco Um[^\\\\n]*\\\\n✅ Essa já foi paga', anuVai = M => /👉 \\*Agora: confirmar a autorização/.test(M.tx) && M.tx.includes(W.ANU_VIDEO) && M.cnt('b1422_nota') === 0; let M;
M = await vai(AG + '⛔ NUVEM: não cobrar anuência nem desbloqueio da 980000502 nem da 980000512/513: já foram pagas. As fotos são de TELA. NÃO fechar.'); T('caso real: as duas da vez pagas pela nota → não sai nada', M.tx === '' && M.cnt('b1422_nota') === 1 && M.cnt('b1202_msg') === 0 && /B1422/.test(M.marca(502, '_a')) && /B1422/.test(M.marca(512, '_d')) && !M.S.ag.length && !M.falhas().length, [M.tx, M.falhas()]);
T('fica no registro e não vira falha', M.reg().some(l => /B1422/.test(l)) && !M.reg().some(l => W.FALHA_RE.test(l)), M.reg());
M = await vai(AG + '⛔ NUVEM: não cobrar anuência nem desbloqueio da 980000502: já foi paga.'); T('só a 1ª paga pela nota → a mensagem sai com ela paga e a vez da 2ª', new RegExp(dois).test(M.tx) && /👉 \\*Agora: desbloquear o benefício de novo/.test(M.tx) && !M.tx.includes(W.ANU_VIDEO) && M.tx.includes(W.DESB_VIDEO), M.tx);
M = await vai(AG + '⛔ NUVEM: não cobrar a anuência da 980000502 nem mandar o vídeo dela: já fez.'); T('já fez (sem dizer paga) → fora da vez, sem dizer que foi paga', !/confirmar a autorização\\*/.test(M.tx.replace(/uma confirmação/g, '')) && !/já foi paga/.test(M.tx) && /desbloquear o benefício/.test(M.tx), M.tx);
M = await vai(AG + '⛔ NUVEM: não cobrar anuência da 980000513/502: já foram pagas.'); T('número curto depois da barra', new RegExp(dois).test(M.tx), M.tx);
M = await vai(AG + '⛔ NUVEM: não cobrar desbloqueio da 980000502.'); T('só desbloqueio: a anuência sai', anuVai(M), M.tx);
M = await vai(AG + '⛔ NUVEM: não cobrar anuência da 980009999: já foi paga.'); T('número de outra proposta: como era', anuVai(M), M.tx);
M = await vai(AG + '⛔ NUVEM: não cobrar anuência antes de 980000502 aparecer.'); T('com condição: como era', anuVai(M), M.tx);
M = await vai(AG + '⛔ NUVEM: não cobrar anuência da 980000502 hoje.', { h: 26 }); T('hoje, de ontem: como era', anuVai(M), M.tx);
M = await vai(AG + '⛔ NUVEM: não cobrar anuência da 980000502.', { h: 50 }); T('mais de 48 h: como era', anuVai(M), M.tx);
M = await vai(AG + 'Não cobrar anuência da 980000502.'); T('sem ⛔: como era', anuVai(M), M.tx);
M = await vai('⛔ NUVEM: não cobrar anuência da 980000502', { autor: 'usuario' }); T('texto do cliente não vale', !/B1422/.test(M.reg().join(' ')), M.reg());
M = await vai('☁️ NUVEM 09:00 — x\\n⛔ NUVEM: não cobrar anuência da 980000502'); T('nota da própria nuvem não vale', anuVai(M), M.tx);
M = await vai(''); T('sem nota: como era', anuVai(M), M.tx);
M = await vai(AG + '⛔ NUVEM: não cobrar anuência da 980000502.', { ruim: 1 }); T('leitura falhou: a mensagem sai', /confirmar a autorização/.test(M.tx) && M.cnt('b1422_nota') === 0, M.tx);
M = await vai(AG + '⛔ NUVEM: não cobrar anuência nem desbloqueio da 980000502 nem da 980000512: já foram pagas.', { env: { B1422: '0' } }); T('B1422 = 0: o defeito aparece', anuVai(M), M.tx);
{ const P = CASO(); P[4].pago = T0 - 5 * MIN; P[5].obs = [[T0 - 5 * MIN, PEND]]; const X = mundo(P, { antes: FASES, rpt: RPT, conv: 'aberta', ms: [CLI, nota(AG + '⛔ NUVEM: não cobrar desbloqueio da 980000522.')] }); await W.pagoAviso(X.env, 521, X.det(P[4])); T('o parabéns da portabilidade paga sai como era', /deu certo! O banco já quitou/.test(X.S.zap.concat(X.fila().map(x => x.texto)).join(' ')), X.S.zap); }
console.log('teste_b1422: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, TZ: 'UTC', WORKER: SRC }, encoding: 'utf8', timeout: 100000 }); } finally { fs.unlinkSync(arq); }
console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); process.exit(r.status === 0 ? 0 : 1);
