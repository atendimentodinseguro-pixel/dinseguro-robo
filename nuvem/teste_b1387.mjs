// Teste SEM ENVIO da B1387 (engenheiro 30/12, falhas 6259, 6260 e 6262): confirmação do pagamento na nota e na fala do cliente. Dados inventados.
// uso: node --no-warnings nuvem/teste_b1387.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const linha = a => { const i = src.indexOf(a); if (i < 0) return ''; return src.slice(i, src.indexOf('\n', i)); }, N = '125000001', CAB = '🧑‍💻 AGENTE NUVEM 18:23 (sessão x) — ';
const pg = new Function('f2Conversa', 'b987On', 'f2TxtMsg', linha('const NOTA1387 =') + '\n' + linha('async function pago987(') + '; return pago987;');
const nota = async (tx, env = {}) => pg(async () => [{ autor: 'comentario', createdAt: new Date(Date.now() - 6e5).toISOString(), t: tx }], () => true, m => m.t)(env, { proposta: N });
const R1 = CAB + 'CONFIRMOU QUE RECEBEU: às 18:18 o cliente escreveu que o crédito entrou na conta às 18 horas. CONFERIDO no New Corban: FACTA ' + N + ' (R$ 4.503,80) paga hoje às 18:00.', R2 = CAB + 'NENHUM BANCO LIGOU.\nNÃO perguntei: ele CONFIRMOU às 18:18 que o crédito da FACTA ' + N + ' entrou na conta às 18 horas.';
T('caso real 1', await nota(R1) > 0); T('caso real 2', await nota(R2) > 0); T('confirmou que recebeu o valor', await nota(CAB + 'confirmou que recebeu o valor da ' + N) > 0);
T('antes já valia: segue', await nota(CAB + 'recebimento da ' + N + ' confirmado') > 0); T('B1387 = 0: como antes', !(await nota(R1, { B1387: '0' })) && !(await nota(R2, { B1387: '0' })));
for (const x of ['confirmou que recebeu o link da ' + N, 'confirmou que recebeu a mensagem da ' + N, 'não confirmou que recebeu: ' + N, 'ainda não confirmou que recebeu: ' + N, 'CONFIRMOU QUE RECEBEU: outra proposta 125000002', 'confirmou os dados da ' + N, 'falta saber se confirmou que recebeu: ' + N]) T('não vale: ' + x, !(await nota(CAB + x)));
const cd = new Function(linha('const caido1377 =') + '; return caido1377;')(), f = (u, env = {}) => cd(env, u.toLowerCase());
for (const x of ['Eu confirmei lá foi feito o crédito da minha conta às 18 horas', 'foi feito o depósito', 'foi creditado hoje', 'já tinha caído']) T('confirma: ' + x, f(x));
for (const x of ['não foi feito o crédito', 'ainda não foi creditado', 'foi feito o crédito?', 'quando foi feito o crédito', 'foi feito o contrato', 'foi feita a assinatura', 'se foi creditado eu aviso', 'amém']) T('não confirma: ' + x, !f(x));
T('B1387 = 0: a frase nova não vale, a antiga sim', !f('foi feito o crédito', { B1387: '0' }) && f('já tinha caído', { B1387: '0' }));
console.log('teste_b1387: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
