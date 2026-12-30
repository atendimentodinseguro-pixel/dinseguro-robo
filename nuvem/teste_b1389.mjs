// Teste SEM ENVIO da B1389 (engenheiro 30/12, falha 6271): "confirmou às HH:MM que caiu" na nota encerra o "já caiu?". Dados inventados.
// uso: node --no-warnings nuvem/teste_b1389.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const linha = a => { const i = src.indexOf(a); return i < 0 ? '' : src.slice(i, src.indexOf('\n', i)); }, N = '980000001', CAB = '🧑‍💻 AGENTE NUVEM 17:21 (sessão x) — ';
const pg = new Function('f2Conversa', 'b987On', 'f2TxtMsg', linha('const NOTA1387 =') + '\n' + linha('async function pago987(') + '; return pago987;');
const nota = async (tx, env = {}) => pg(async () => [{ autor: 'comentario', createdAt: new Date(Date.now() - 6e5).toISOString(), t: tx }], () => true, m => m.t)(env, { proposta: N }) ;
const R1 = CAB + 'RETORNO FEITO.\nCONFERIDO agora no New Corban: C6 ' + N + ' (R$ 1.241,14) PAGA em 30/12 às 17:15, e ele confirmou às 17:18 que caiu. A linha do C6 no chamado está velha.';
const R2 = CAB + 'W40 ENVIADA. A C6 ' + N + ' está PAGA no New Corban e ele confirmou às 17:18 ("Já tinha caído"), então pus a 01 G.';
T('caso real 1', await nota(R1) > 0); T('caso real 2', await nota(R2) > 0); T('B1389 = 0: como antes', !(await nota(R1, { B1389: '0' })) && !(await nota(R2, { B1389: '0' })));
for (const x of ['confirmou que o dinheiro já caiu, ' + N, 'confirmou às 18h que recebeu o valor da ' + N]) T('vale: ' + x, await nota(CAB + x) > 0);
for (const x of ['não confirmou às 17:18 que caiu: ' + N, 'ainda não confirmou que caiu: ' + N, 'falta saber se ele confirmou que caiu: ' + N, 'confirmou às 17:18 que recebeu o link da ' + N, 'confirmou às 17:18 que caiu a ligação da ' + '980000002', 'confirmou às 17:18 ("Pode") a ' + N, 'confirmou às 17:11 a anuência da ' + N]) T('não vale: ' + x, !(await nota(CAB + x)));
console.log('teste_b1389: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
