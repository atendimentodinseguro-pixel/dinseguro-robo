// B1482: gera tools/deploy/publicar/b1482.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "async function zap936(env, x, soFechada) {";
const n1 = String.raw`/* B1482 (engenheiro 01/01, falha 6668, final 8414): a tarefa 'prometemos e não mandamos' voltou ao agente 21 min depois de ele ENCERRAR o caso ("não há promessa em aberto"); a lista da B952 não olhava o encerramento, como as outras chamadas automáticas já olham (AG_ENC_AUTO). Agora o encerramento feito depois da nossa última mensagem e da última fala do cliente fecha essa tarefa. Só na 'prom'. B1482 = 0 desliga; contador b1482_enc */
async function enc1482(env, x, c, ms) { try { if (String((env && env.B1482) || '1') === '0' || !x || x.org !== 'prom') return false; const T = Math.max(0, ...(ms || []).filter(m => m && !m.isRemoved && !['comentario', 'system'].includes(m.autor)).map(m => Date.parse(m.createdAt) || 0)); return T > 0 && !!(await encDepois(env, x.fone, String((c && c._id) || ''), T, 'TAREFA prometemos e não mandamos (B1482)')); } catch (e) { return false; } }
` + a1;
const a2 = "return 'já respondemos'; }   /* B1309 */ if (resp1082(";
const n2 = "return 'já respondemos'; }   /* B1309 */ if (await enc1482(env, x, c, (g && g.j && g.j.messages) || [])) { try { await cntMais(env, 'b1482_enc'); } catch (e) {} return 'o agente encerrou o caso'; }   /* B1482 */ if (resp1082(";
const T = [[a1, n1], [a2, n2]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1482.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
