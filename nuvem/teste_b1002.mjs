// Teste da B1002 (engenheiro 26/12, falhas 4495 e 4335): registro de coisa que deu certo não vira falha pelo texto do agente.
// uso: node --no-warnings nuvem/teste_b1002.mjs (WORKER=/caminho testa outra cópia). Função real, dados inventados.
import fs from 'node:fs';
const SRC = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const ARQ = '/tmp/worker_b1002_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER1002 = {') + '\nexport { falhaTxt, FALHA_RE, falhaGrava, ate959 };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i)); } };
const f = (l, env = {}) => W.FALHA_RE.test(W.falhaTxt(env, l));
const R = '0001 B959: retorno marcado para ' + W.ate959(Date.UTC(2026, 11, 26, 20)) + ': ver se a Fulana concluiu o desbloqueio e ajudar se travou', Z = '0001 B949: mensagem do agente pelo WhatsApp Web na fila do robô: "Bom dia! Tentei nos bancos e hoje não consegui"';
T('retorno marcado (hora do código real) não é falha', !f(R), W.falhaTxt({}, R)); T('mensagem na fila do WhatsApp Web não é falha', !f(Z), W.falhaTxt({}, Z));
T('guardada para as 8h não é falha', !f(Z.replace('na fila do robô', 'guardada para as 8h')));
T('B1002 = 0: como antes', f(R, { B1002: '0' }) && f(Z, { B1002: '0' }));
for (const l of ['0001 B949: a mensagem do agente pelo WhatsApp Web não saiu: o robô falhou', '0001 B959: não consegui chamar o agente', '0001 B952 RECADO DO AGENTE AO ENGENHEIRO (PENDENTE): ver retorno marcado para 26/12 às 17:00: travou', '0001 pedido do agente ao ROBÔ (conferir): não apareceu simulação', '0001 C6: HTTP 500']) T('continua falha: ' + l.slice(5, 50), f(l));
{ const g = []; const env = { DB: { prepare: s => ({ bind: (...a) => ({ run: async () => { if (/INSERT INTO falhas/.test(s)) g.push(a[2]); return {}; }, all: async () => ({ results: [] }), first: async () => null }), run: async () => ({}), all: async () => ({ results: [] }), first: async () => null }), exec: async () => ({}), batch: async () => [] } }; await W.falhaGrava(env, 'f2', R); await W.falhaGrava(env, 'f2', '0001 C6: HTTP 500'); T('grava só a falha de verdade', g.length === 1 && /HTTP 500/.test(g[0]), g); }
console.log(`teste_b1002: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
