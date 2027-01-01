// Teste SEM ENVIO da B1461 e da B1462 (engenheiro 01/01, falhas 6608 e 6607). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1461.mjs (W8SRC=outra cópia)
// Usa os mundos de mentira do teste_b980.mjs (zelador) e do teste_b979m.mjs (follow-up da manhã), como o teste_b1412.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const le = f => fs.readFileSync(path.join(AQUI, f), 'utf8'); let falhou = 0;
function roda(nome, corpo) { const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); } console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); if (r.status !== 0) falhou = 1; }
const t980 = le('teste_b980.mjs'), i1 = t980.indexOf('// (1) varredura do bot'), i2 = t980.indexOf('async function acomp('), i3 = t980.indexOf("r = await acomp([], []); T('andamento comum"); if (i1 < 0 || i2 < 0 || i3 < 0) throw new Error('teste_b980 mudou');
roda('b1461', t980.slice(0, i1).replaceAll('worker_b980_', 'worker_b1461_') + t980.slice(i2, i3) + `
let r; const dm = d => { const x = new Date(Date.now() - 3 * 3600000 + d * 864e5); return String(x.getUTCDate()).padStart(2, '0') + '/' + String(x.getUTCMonth() + 1).padStart(2, '0'); };
const RET = d => 'RETORNO COMBINADO: ' + dm(d) + ' às 10h — saber o que decidiu', NAO = 'Ele NÃO assinou nada desta vez, pelas notas de ontem.', TOQ = 'Vale a nota das 17:26: simular de novo, nenhum toque antes de segunda. NÃO fechar.';
r = await acomp([], [N(NAO + '\\n' + RET(3))]); T('não assinou e retorno em 3 dias: não chamado', r.ag === 0 && r.c === 1, r);
r = await acomp([], [N(TOQ + '\\n' + RET(3))]); T('nenhum toque antes e retorno em 3 dias: não chamado', r.ag === 0 && r.c === 1, r);
r = await acomp([], [N('Assinou a troca, aguarda o banco.\\n' + RET(3))]); T('assinou, só com o retorno: chamado', r.ag === 1, r);
r = await acomp([], [N(NAO)]); T('não assinou, sem retorno: chamado', r.ag === 1, r);
r = await acomp([], [N(NAO + '\\n' + RET(0))]); T('retorno é hoje: chamado como antes', r.ag === 1, r);
r = await acomp([], [N(NAO + '\\n' + RET(-1))]); T('retorno já passou: chamado', r.ag === 1, r);
r = await acomp([], [N(NAO + '\\n' + RET(3), 40 * H)], {}, [m('usuario', 'mudei de ideia', 35 * H), m('atendente', 'certo', 34 * H)]); T('cliente escreveu depois: chamado', r.ag === 1, r);
r = await acomp([], [N(NAO + '\\n' + RET(3), 40 * H), N('Assinou agora a C6 900000001.', 30 * H)]); T('nota mais nova sem o combinado: chamado', r.ag === 1, r);
r = await acomp([], [N(NAO + '\\n' + RET(3))], { B1461: '0' }); T('B1461 = 0: como era', r.ag === 1, r);
console.log('teste_b1461 (acompanhamento): ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
const t979 = le('teste_b979m.mjs'), c1 = t979.indexOf("{ const M = mundo(); M.cliente(1, 'sim'"); if (c1 < 0) throw new Error('teste_b979m mudou');
roda('b1462', t979.slice(0, c1).replaceAll('worker_b979m_teste', 'worker_b1462_teste') + `
const U = ONTEM(15, 0), n = (k, tx) => m('comentario', U + k * MIN, tx), c = (k, tx) => m('usuario', U + k * MIN, tx), FIM = '\\nSem proposta e sem nada nosso em aberto.\\n⛔ NUVEM: não digitar a troca do Itaú e não reenviar a oferta de R$ 32.400.';
const FIG = '🧑‍💻 AGENTE NUVEM 18:47 (sessão agmyanuslx2vpz) — SEM ENVIO DE PROPÓSITO → conversa fechada. O arquivo é só uma figurinha de joinha, em resposta ao retorno de sem margem que dei às 18:43 na conversa anterior.' + FIM;
const CAR = '🧑‍💻 AGENTE NUVEM (sessão agmycxz9qq97yf) — CARTÃO DE ANO NOVO, RETRIBUÍDO → conversa fechada. É um cartão.\\nDESFECHO: SEM MARGEM, já dado em 29/12 e 30/12.' + FIM;
const P = { lib: '32400', tSim: U - 20 * H }, vai = async (i, ms, o = {}) => { const M = mundo({ env: o.env }); M.cliente(i, 'sim', U, { ms, fechada: true, zsid: true, P: o.P === undefined ? P : o.P }); await W.fupmRoda(M.env); return { z: M.S.zap.length, ag: M.S.ag.length, r: M.res(i), n: M.cnt('b1462_desf') }; };
let r; const so = [c(0, '[figurinha]'), m('bot', U + 1, 'Olá! Bem-vindo de volta 😊')];
r = await vai(1, [...so, n(3, FIG)]); T('figurinha depois do sem margem: nada sai', !r.z && !r.ag && r.n === 1, r);
r = await vai(2, [...so, n(3, CAR)]); T('cartão de ano novo, desfecho já dado: nada sai', !r.z && !r.ag && r.n === 1, r);
r = await vai(3, [...conversa('sim', U), n(3, '🧑‍💻 AGENTE NUVEM 18:47 — SEM ENVIO → conversa fechada. Só agradeceu.')]); T('fechada sem falar de sem margem: o toque sai', r.z === 1, r);
r = await vai(4, [...conversa('sim', U), n(3, '🧑‍💻 AGENTE NUVEM 18:47 — RETORNO DADO. Ontem foi o retorno de sem margem; hoje abriu.')]); T('sem "conversa fechada" no título: o toque sai', r.z === 1, r);
r = await vai(5, [...conversa('sim', U - 20 * MIN), n(-10, FIG), c(0, 'e agora, quanto fica?')]); T('cliente escreveu depois da nota: como era', r.z === 1, r);
r = await vai(6, [...conversa('sim', U), n(3, FIG), m('atendente', U + 9 * MIN, SIMUL)]); T('oferta nova depois da nota: o toque sai', r.z === 1, r);
r = await vai(7, [...so, n(3, FIG)], { env: { B1462: '0' } }); T('B1462 = 0: o defeito aparece', r.z === 1 || r.ag === 1, r);
console.log('teste_b1462 (follow-up da manhã): ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
process.exit(falhou);
