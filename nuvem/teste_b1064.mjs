// Teste SEM ENVIO da B1064 e da B1066 (engenheiro 27/12, falhas 4694 e 4692). Dados inventados. uso: node --no-warnings nuvem/teste_b1064.mjs (W8SRC=outra cópia)
// Usa os mundos de mentira do teste_b1059 (zelador) e do teste_b1025 (radar de quem não assinou).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), le = f => fs.readFileSync(path.join(AQUI, f), 'utf8');
const TT = "\nlet ok4 = 0, er4 = 0; const T4 = (n, c, i) => { if (c) ok4++; else { er4++; console.log('ERRO: ' + n + ' ' + (i === undefined ? '' : JSON.stringify(i).slice(0, 700))); } };\n", FIM = "\nconsole.log('B64R ' + ok4 + ' ' + er4); process.exit(0);\n";
const roda = (nome, txt) => { const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, txt); try { const r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); const m = (r.stdout || '').match(/B64R (\d+) (\d+)/); console.log((r.stdout || '').split('\n').filter(l => /^(ERRO|B64R)/.test(l)).join('\n')); if (!m) { console.log((r.stderr || '').slice(0, 1500)); return [0, 1]; } return [+m[1], +m[2]]; } finally { fs.unlinkSync(arq); } };
const corta = (t, marca) => { const i = t.indexOf(marca); if (i < 0) throw new Error('teste de base mudou: ' + marca); return t.slice(0, i); };
const troca = (t, a, b) => { if (!t.includes(a)) throw new Error('teste de base mudou: ' + a); return t.split(a).join(b); };

// ── B1064: 01 I antiga com oferta nova ──
let a = corta(le('teste_b1059.mjs'), '{ const conv = tx =>'); a = troca(a, 'etiquetas: []', 'etiquetas: o.et || [], stageId: o.st || ""'); a = troca(a, 'export { zelUm,', 'export { ZEL_ET, ZEL_ST, zelUm,');
const A = roda('zel', a + TT + `
const E = W.ZEL_ET, OF = '*Resumindo, Carlos:* 📋\\n\\n1️⃣ Troca do contrato: *a partir de R$ 100*\\n\\n3️⃣ *TUDO JUNTO (as 2): a partir de R$ 2.294*';
const ms = (x = []) => [m('usuario', BR(27, 6, 25), 'CPF'), m('bot', BR(27, 6, 27), OF), m('usuario', BR(27, 6, 30), 'Obrigado'), m('atendente', BR(27, 6, 31), 'As 2 opções já estão separadas pra você')].concat(x);
const vai = async (o = {}) => { const M = mundo(Object.assign({ t: BR(27, 8, 1), ms: ms(o.x), et: [E.i, E.a], st: W.ZEL_ST.sim }, o)); await M.zel(); return M; };
let M = await vai(); T4('caso real: não fecha como sem margem', !M.fechou() && M.cnt('b1064_oferta') === 1, [M.S.ped, M.reg('zel')]);
M = await vai({ env: { B1064: '0' } }); T4('desligada: fecha (era assim)', M.fechou(), M.reg('zel'));
M = await vai({ x: [m('atendente', BR(27, 6, 50), 'Não há margem disponível no momento')] }); T4('sem margem depois da oferta: fecha', M.fechou(), M.reg('zel'));
M = await vai({ x: [m('comentario', BR(27, 6, 50), '☁️ NUVEM 06:50 — SEM MARGEM PELO EXTRATO do cliente')] }); T4('nota de sem margem depois da oferta: fecha', M.fechou(), M.reg('zel'));
M = await vai({ st: W.ZEL_ST.sem }); T4('card em Sem margem: fecha como antes', M.fechou(), M.reg('zel'));
M = await vai({ et: [E.i] }); T4('sem a 01 A: fecha como antes', M.fechou(), M.reg('zel'));
M = await vai({ et: [E.i, E.a, E.k] }); T4('com a 00 K: fecha como antes', M.fechou(), M.reg('zel'));
M = await vai({ ms: [m('usuario', BR(27, 6, 25), 'oi'), m('atendente', BR(27, 6, 31), 'Oi!')] }); T4('sem oferta na conversa: fecha como antes', M.fechou(), M.reg('zel'));
M = await vai({ ms: [m('usuario', BR(27, 6, 30), 'Obrigado'), m('comentario', BR(27, 6, 29), '☁️ NUVEM 06:27 — oferta sem empréstimo novo (port R$ 100,00) enviada — esperando o cliente.'), m('atendente', BR(27, 6, 31), 'Posso preparar?')] }); T4('oferta só na nota da nuvem (mensagem fora da página): vale', !M.fechou() && M.cnt('b1064_oferta') === 1, M.reg('zel'));` + FIM);

// ── B1066: radar de quem não assinou e a nota do agente ──
let c = corta(le('teste_b1025.mjs'), 'let r = await roda(); T('); c = troca(c, "process.argv[2] || new URL('./worker.js', import.meta.url).pathname", 'process.env.W8SRC'); c = troca(c, '/\\/messages/.test(u)) return R({ messages: [] });', '/\\/messages/.test(u)) { if (o.msQuebra) throw new Error("rede"); return R({ messages: o.ms || [] }); }');
const C = roda('nass', c + TT + `
const H = 3600000, m = (autor, h, x) => ({ _id: 'x' + h, autor, createdAt: new RD(agora - h * H).toISOString(), mensagem: { type: 'text', mensagem: x } }); const AG = (h, x) => m('comentario', h, '🧑‍💻 AGENTE NUVEM 11:02 — CASO.\\n' + x), LK = 'https://assina.exemplo/abc';
const vai = (ms, o = {}) => roda(Object.assign({ ms, fechada: conv({ etiquetas: [] }) }, o));
let r = await vai([AG(30, '⛔ Não reenviar o link (ela leu que está fechado).')]); T4('caso real: nota na conversa encerrada segura o lembrete', !r.mandou && r.cnt.b1066_nota === 1 && !r.R.sem, [r.R, r.cnt]);
r = await vai([AG(30, '⛔ NUVEM: não mandar link nem toque de assinatura e não digitar nada.')]); T4('nota ⛔ NUVEM: segura', !r.mandou, r.R);
r = await vai([AG(30, '⛔ Não reenviar o link.')], { env: { B1066: '0' } }); T4('desligada: manda (era assim)', r.mandou, r.R);
r = await vai([]); T4('sem nota: manda', r.mandou, r.R);
r = await vai([AG(30, 'LINK REENVIADO. Não simular de novo.')]); T4('nota sem proibição: manda', r.mandou, r.R);
r = await vai([AG(30, '⛔ Não reenviar o link da QUA0001112223.')]); T4('proibição de outra proposta: manda', r.mandou, r.R);
r = await vai([AG(100, '⛔ Não reenviar o link.')]); T4('nota de antes da proposta: manda', r.mandou, r.R);
r = await vai([AG(30, '⛔ Não reenviar o link.'), m('atendente', 25, 'Agora sim: ' + LK)]); T4('o agente mandou o link depois da nota: liberado', r.mandou, r.R);
r = await vai([m('comentario', 30, '☁️ NUVEM 08:00 — ⛔ Não reenviar o link.')]); T4('nota da nuvem não conta', r.mandou, r.R);
r = await vai([AG(30, '⛔ Não reenviar o link.')], { msQuebra: 1 }); T4('leitura falhou: como era', r.mandou, r.R);` + FIM);
const ok = A[0] + C[0], er = A[1] + C[1]; console.log('teste_b1064: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
