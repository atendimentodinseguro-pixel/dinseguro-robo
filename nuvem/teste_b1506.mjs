// Teste SEM ENVIO da B1506 (engenheiro 02/01): condição do "Próximo:" com "escrever STEFANY: PENDENTE" não vira tarefa. uso: node --no-warnings nuvem/teste_b1506.mjs (W8SRC=outra cópia). Dados inventados.
import fs from 'node:fs';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
const tmp = '/tmp/worker_b1506_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src.replace('export default {', 'const WORKER8 = {') + '\nexport { stef936 }; export const poeEnv = e => { ENV892 = e; };\n');
let W; try { W = await import(tmp); } finally { fs.unlinkSync(tmp); }
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i)); } };
const N = s => '🧑‍💻 AGENTE NUVEM 08:23 (sessão agteste) — RECEBEU AVISO PARECIDO DE OUTRO NÚMERO.\n' + s, f = s => W.stef936(N(s));
const real = 'Próximo: print com número nosso (Atendimento 8, 11 ou 12) → confirmar que é da Dinseguro e seguir a anuência · número que não é nosso → dizer para não responder e escrever STEFANY: PENDENTE com o número.\n⛔ NUVEM: não mandar a anuência de novo hoje.';
T('caso real: não vira tarefa', f(real) === null, f(real));
T('"escreva" também', f('Próximo: não abriu → escreva STEFANY: PENDENTE com o número da proposta') === null);
T('B1428 segue valendo', f('Próximo: o banco recusou → STEFANY: PENDENTE decidir se refaz') === null);
const v = f('STEFANY: PENDENTE — aprovar o master da FACTA 123456\nPróximo: pagou → pós-venda'); T('tarefa de verdade fora do Próximo continua', v && /aprovar o master/.test(v.tx), v);
const d = f(real + '\nSTEFANY: PENDENTE — aprovar o master da FACTA 123456'); T('condição e tarefa na mesma nota: fica só a tarefa', d && /aprovar o master/.test(d.tx) && !/com o número/.test(d.tx), d);
const o = f('Próximo: aguardar.\nO cliente pediu para escrever STEFANY: PENDENTE — ligar para o cliente hoje'); T('fora da linha do Próximo: como era', o && /ligar para o cliente/.test(o.tx), o);
const q = f('Próximo: pagou → pós-venda · STEFANY: PENDENTE aprovar o master da FACTA'); T('depois do ponto, sem escrever: como era', q && /aprovar o master/.test(q.tx), q);
T('RESOLVIDO continua', (f('STEFANY: RESOLVIDO') || {}).pronto === 1);
W.poeEnv({ B1506: '0' }); const z = f(real); T('B1506 = 0: como era', z && /com o número/.test(z.tx), z);
console.log('B1506: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
