// Teste SEM ENVIO da B1412 e da B1413 (engenheiro 31/12, falhas 6352, 6353, 6359, 6360 e 6365). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1412.mjs (W8SRC=outra cópia)
// Usa os mundos de mentira do teste_b980.mjs (zelador) e do teste_b979m.mjs (follow-up da manhã), sem repetir o código deles.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const le = f => fs.readFileSync(path.join(AQUI, f), 'utf8'); let falhou = 0;
function roda(nome, corpo) { const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); } console.log(((r.stdout || '') + (r.stderr || '').slice(0, 1500)).trim()); if (r.status !== 0) falhou = 1; }
// B1412: acompanhamento do dia
const t980 = le('teste_b980.mjs'), i1 = t980.indexOf('// (1) varredura do bot'), i2 = t980.indexOf('async function acomp('), i3 = t980.indexOf("r = await acomp([], []); T('andamento comum"); if (i1 < 0 || i2 < 0 || i3 < 0) throw new Error('teste_b980 mudou');
roda('b1412', t980.slice(0, i1).replaceAll('worker_b980_', 'worker_b1412_') + t980.slice(i2, i3) + `
let r; const NC = 'SEM ENVIO: o acompanhamento do dia não cabe, a Fulana (CPF final 0000) NÃO tem proposta assinada em andamento.', PG = 'CONFERIDO: C6 900000001 (R$ 1.000,00) PAGA em 30/12 às 17:15. Pós-venda completo: não repetir.';
const SAIU = min => nota('☁️ NUVEM 08:35 — SAIU pelo WhatsApp Web às 08:35 a mensagem que o agente pediu às 08:34: "Bom dia". Não mandar de novo.', min);
const hojeMin = Math.max(1, Math.min(60, new Date().getHours() * 60 + new Date().getMinutes() - 1)), cli = min => [m('usuario', 'e o meu caso?', min), m('atendente', 'estou vendo', min - 1)];
r = await acomp([], [N('nota comum')]); T('comum: chamado', r.ag === 1, r);
r = await acomp([], [N(NC)]); T('não cabe, sem proposta assinada: não chamado', r.ag === 0 && r.c === 1, r);
r = await acomp([], [N('O acompanhamento do dia não cabe agora, volto amanhã.')]); T('não cabe, sem dizer que não assinou: chamado', r.ag === 1, r);
r = await acomp([], [N('A Fulana NÃO tem proposta assinada no Quali.')]); T('só a falta de assinatura: chamado', r.ag === 1, r);
r = await acomp([], [N(PG)]); T('paga e pós-venda completo: não chamado', r.ag === 0 && r.c === 1, r);
r = await acomp([], [N(PG + ' Falta a troca. NÃO fechar.')]); T('paga, mas NÃO fechar: chamado', r.ag === 1, r);
r = await acomp([], [N('Pós-venda completo ainda não: a 900000001 está em andamento.')]); T('sem PAGA em: chamado', r.ag === 1, r);
r = await acomp([], [N(PG, 6 * 24 * H)]); T('nota de 6 dias: chamado', r.ag === 1, r);
r = await acomp([], [N(NC, 40 * H)], {}, cli(35 * H)); T('cliente escreveu depois: chamado', r.ag === 1, r);
r = await acomp([], [SAIU(hojeMin)]); T('saiu hoje pelo WhatsApp Web: não chamado', r.ag === 0 && r.c === 1, r);
r = await acomp([], [SAIU(30 * H)]); T('saiu ontem: chamado', r.ag === 1, r);
r = await acomp([], [nota('☁️ NUVEM 08:35 — NÃO SAIU pelo WhatsApp Web, em 6 tentativas', hojeMin)]); T('NÃO SAIU: chamado', r.ag === 1, r);
for (const n of [N(NC), N(PG), SAIU(hojeMin)]) { r = await acomp([], [n], { B1412: '0' }); T('B1412 = 0: como era', r.ag === 1, r); }
console.log('teste_b1412 (acompanhamento): ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
// B1413: toque da simulação com a troca na contagem dos dias
const t979 = le('teste_b979m.mjs'), c1 = t979.indexOf("{ const M = mundo(); M.cliente(1, 'sim'"); if (c1 < 0) throw new Error('teste_b979m mudou');
roda('b1413', t979.slice(0, c1).replaceAll('worker_b979m_teste', 'worker_b1413_teste') + `
const U = ONTEM(15, 0), DIA1 = '📅 *Dia 1 de 5* · o Banco Teste tem até *06/01* para liberar o seu contrato\\n\\nBom dia! O Banco Teste já te ligou?', DIA0 = ['Maria, sua portabilidade já começou ✅ O pedido do saldo já foi para o Banco Teste.', '⚠️ Nesses dias o Banco Teste pode te ligar ou mandar mensagem com uma oferta. *Não aceite*: você deixa de receber *R$ 2.000,00* na sua conta 💰'], OF = 'Liberou! 💰 Valor na conta: *R$ 1.500,00* em 108x de *R$ 40,00*. Quer?';
const vai = async (i, mais, o = {}) => { const M = mundo({ env: o.env }); M.cliente(i, 'sim', U, { ms: [...conversa('sim', U), ...mais] }); await W.fupmRoda(M.env); return { z: M.S.zap.length, ag: M.S.ag.length, r: M.res(i), n: M.cnt('b1413_regua') }; };
let r = await vai(1, []); T('só a simulação: o toque sai', r.z === 1 && r.n === 0, r);
r = await vai(2, [m('bot', U + MIN, DIA1)]); T('Dia 1 de 5: não sai, ninguém é chamado', r.z === 0 && r.ag === 0 && r.n === 1, r);
r = await vai(3, DIA0.map((t, k) => m('bot', U + (k + 1) * MIN, t))); T('Dia 0, com o valor no aviso: não sai', r.z === 0 && r.n === 1, r);
r = await vai(4, [m('bot', U + MIN, DIA1), m('bot', U + 2 * MIN, OF)]); T('oferta nova depois da régua: o toque sai', r.z === 1, r);
r = await vai(5, [m('comentario', U + MIN, DIA1)]); T('texto só em nota interna: o toque sai', r.z === 1, r);
r = await vai(6, [m('bot', U + MIN, DIA1)], { env: { B1413: '0' } }); T('B1413 = 0: o defeito aparece', r.z === 1, r);
console.log('teste_b1413 (toque da manhã): ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`);
process.exit(falhou);
