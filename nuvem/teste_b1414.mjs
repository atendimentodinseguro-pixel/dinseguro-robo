// Teste SEM ENVIO da B1414 (engenheiro 31/12, falha 6385). Dados inventados, funções reais; usa o mundo de mentira do teste_b979m.mjs. uso: node --no-warnings nuvem/teste_b1414.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const t = fs.readFileSync(path.join(AQUI, 'teste_b979m.mjs'), 'utf8'), c1 = t.indexOf("{ const M = mundo(); M.cliente(1, 'sim'"); if (c1 < 0) throw new Error('teste_b979m mudou');
const arq = path.join(AQUI, '.tmp_b1414_' + process.pid + '.mjs');
fs.writeFileSync(arq, t.slice(0, c1).replaceAll('worker_b979m_teste', 'worker_b1414_teste') + `
const U = ONTEM(15, 0), ASS = 'CONFERIDO no New Corban: FACTA 125000001 (R$ 2.000,00) assinada em 22/12, em ANDAMENTO.\\n', TR = '⛔ NUVEM: não simular, não digitar, não mandar link nem "sem margem". NÃO fechar.';
const NT = x => '🧑‍💻 AGENTE NUVEM 15:05 (sessão teste) — SEM ENVIO.\\n' + x, OF = 'Liberou! 💰 Valor na conta: *R$ 1.500,00* em 108x de *R$ 40,00*. Quer?';
const vai = async (i, mais, o = {}) => { const M = mundo({ env: o.env }); M.cliente(i, 'sim', U, { ms: [...conversa('sim', U), ...mais] }); await W.fupmRoda(M.env); return { z: M.S.zap.length, ag: M.S.ag.length, r: M.res(i), n: M.cnt('b1414_nota') || 0 }; };
const nt = (x, k = 5) => m('comentario', U + k * MIN, NT(x)); let r;
r = await vai(1, []); T('sem nota: o toque sai', r.z === 1 && r.n === 0, r);
r = await vai(2, [nt(ASS + TR)]); T('assinou e não simular: nem toque nem agente', r.z === 0 && r.ag === 0 && r.n === 1, r);
r = await vai(3, [nt(TR)]); T('sem proposta assinada na nota: o toque sai', r.z === 1, r);
r = await vai(4, [nt(ASS + '⛔ NUVEM: não digitar por cima.')]); T('sem a ordem de não simular: o toque sai', r.z === 1, r);
r = await vai(5, [nt(ASS + '⛔ NUVEM: não simular de novo, ele está vendo a oferta.')]); T('não simular DE NOVO: o toque sai', r.z === 1, r);
r = await vai(6, [nt(ASS.replace('assinada em', 'não assinada em') + TR)]); T('NÃO assinada: o toque sai', r.z === 1, r);
r = await vai(7, [nt(ASS + TR), m('bot', U + 9 * MIN, OF)]); T('oferta nossa depois da nota: o toque sai', r.z === 1, r);
r = await vai(8, [nt(ASS + TR), m('usuario', U + 9 * MIN, 'quero ver a simulação')]); T('cliente escreveu depois da nota: o toque sai', r.z === 1, r);
r = await vai(9, [nt(ASS + TR), nt('Ele pediu para ver a oferta.', 7)]); T('vale a nota mais nova do agente', r.z === 1, r);
r = await vai(10, [nt(ASS + TR)], { env: { B1414: '0' } }); T('B1414 = 0: o defeito aparece', r.z === 1, r);
console.log('teste_b1414: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); process.exit(r.status === 0 ? 0 : 1);
