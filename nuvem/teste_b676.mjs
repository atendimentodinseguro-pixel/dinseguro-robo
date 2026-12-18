// Teste SEM ENVIO da B676 (pedido do agente "OFERTA AUMENTO": a nuvem manda a oferta padrão do aumento a quem tem margem). uso: node --no-warnings nuvem/teste_b676.mjs
process.env.TZ = 'America/Sao_Paulo';
import fs from 'node:fs';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const src = SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { AUM_TX };\n';
fs.writeFileSync('/tmp/worker_b676_teste.mjs', src); const W = await import('/tmp/worker_b676_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 600)); } };
const RX = /^OFERTA\s+(?:DO\s+)?AUMENTO(?:\s+DE\s+SAL[ÁA]RIO)?\s*$/i;
T('B676 lê "OFERTA AUMENTO"', RX.test('OFERTA AUMENTO') && RX.test('oferta do aumento') && RX.test('OFERTA AUMENTO DE SALÁRIO'));
T('B676 não confunde com o B650 (digitar o aumento aceito)', !RX.test('AUMENTO') && !RX.test('DIGITAR AUMENTO'));
T('B676 o bloco fica ANTES do B650 no agFaz', SRC.indexOf("/^OFERTA\\s+(?:DO\\s+)?AUMENTO") > 0 && SRC.indexOf("/^OFERTA\\s+(?:DO\\s+)?AUMENTO") < SRC.indexOf("/^(?:DIGITAR\\s+(?:O\\s+)?)?AUMENTO"));
const com = W.AUM_TX.oferta('Antonio', '3.000,00', '113,78', true), sem = W.AUM_TX.oferta('Antonio', '3.000,00', '113,78', false);
T('B676 com margem → texto "mais uma boa notícia" (sem dizer que a margem está toda usada)', /mais uma boa notícia/.test(com) && !/margem para empréstimo novo está toda usada/.test(com), com);
T('B676 sem margem continua com o texto de sempre', /margem para empréstimo novo está toda usada/.test(sem));
T('B676 oferta com margem tem valor, parcela, nada adiantado e SIM', /R\$ 3\.000,00/.test(com) && /R\$ 113,78/.test(com) && /nada adiantado/.test(com) && /\*SIM\*/.test(com));
T('B676 aumOfereceP: com margem vira origem "ag" (sem os toques do sem margem que encerram a conversa)', /origem: com \? 'ag' : 'sem'/.test(SRC) && /AUM_TX\.oferta\(A\.nm, A\.libOf, A\.parcOf, !!com\)/.test(SRC));
T('B676 chave AG_AUMOF', /String\(env\.AG_AUMOF \|\| '1'\) !== '0'/.test(SRC));
console.log(`RESULTADO: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
