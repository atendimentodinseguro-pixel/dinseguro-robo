// B1483: gera tools/deploy/publicar/b1483.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "function b829Fp(env, tx, nota) { if (String(env.B829_FP || '1') === '0') return tx; let n = b829N(tx);";
const n1 = String.raw`/* B1483 (engenheiro 01/01, falha 6678, final 6223): 'você não precisa abrir link nenhum. Aqueles são só as nossas redes sociais' fala dos links do Instagram e do Facebook, não do link da proposta; a B829 acusou de mandar não abrir o link e chamou o agente para retomar a venda com uma cliente de LOAS. Só quando a frase SEGUINTE diz que os links são as redes sociais, e só essa frase. O resto do texto continua lido. B1483 = 0 desliga */
const REDE1483 = /\bnao precisa (?:abrir|clicar em|clicar) (?:(?:o |os |esse |esses |nesse |nesses |aquele |aqueles )?links?(?: nenhum)?|nenhum link)(?=[^a-z0-9]{1,12}(?:aqueles|esses|eles|(?:aqueles |esses |os )?links) (?:la )?(?:sao|eram) (?:so |somente |apenas )?(?:as |das |os das |da )?(?:nossas )?redes sociais\b)/g;
` + a1 + " if (!nota && String(env.B1483 || '1') !== '0') { const n1483 = n.replace(REDE1483, ' '); if (n1483 !== n) tx = n = n1483; }";
const T = [[a1, n1]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1483.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
