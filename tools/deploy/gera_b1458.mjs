// B1458: gera tools/deploy/publicar/b1458.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "const aj931 = cm28 || b931On(env) && (";
const n1 = "/* B1458 (engenheiro 01/01, falha 6601, final 3240): com o benefício bloqueado por TBM, o refin saiu de AGUARDA DESBLOQ BNF para ANALISE INTERNA e a régua disse 'o banco está enviando o pedido do saldo', com a portabilidade ainda em AGUARDA REFIN. A B1228 só conhecia CONSULTA MARGEM. Depois do pedido de desbloqueio (ou com TBM), ANALISE INTERNA também segura essa frase. Nenhum texto muda. B1458 = 0 desliga; contador b1458_espera */ const ai58 = String(env.B1458 || '1') !== '0' && b1228On(env) && !!(R.dbqAv || R.tbm44) && Object.values(R.st || {}).some(t => /AN[AÁ]LISE\\s+INTERNA/i.test(String(t))); if (ai58 && !R.ai58) { R.ai58 = ag; try { await cntMais(env, 'b1458_espera'); } catch (eC) {} } const aj931 = cm28 || ai58 || b931On(env) && (";
const T = [[a1, n1]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único: ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1458.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
