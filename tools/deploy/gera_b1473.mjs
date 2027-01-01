// B1473: gera tools/deploy/publicar/b1473.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "function aumAss1030(env, notas, nos) {";
const n1 = String.raw`/* B1473 (engenheiro 01/01, falha 6646, final 1239): o aumento foi assinado às 11:30 e a etiqueta 05 D entrou às 11:43, mas a nota 'ASSINOU a pré-proposta do aumento' ainda estava na fila; sem ela a B1030 não valeu, o card subiu para 'Link enviado' às 11:45 e o agente foi chamado para cobrar a assinatura. Agora, sem a nota na conversa, vale a hora da assinatura no registro do aumento (o mesmo que a B1032 já usa), com as mesmas condições da B1030: só se todo link da conversa é do aumento e é mais velho que a assinatura. Erro de leitura = como era. B1473 = 0 desliga; contador b1473_reg */
async function aumReg1473(env, fone, nos) { try { if (String((env && env.B1473) || '1') === '0' || !b1030On(env)) return false; const A = await aumLe(env, fone); if (!A || A.st !== 'aguarda' || !(+A.tAss > 0)) return false; const r = aumAss1030(env, [{ autor: 'comentario', createdAt: new Date(+A.tAss).toISOString(), mensagem: { type: 'text', mensagem: '☁️ NUVEM — ASSINOU a pré-proposta do aumento' } }], nos); if (r) await cntMais(env, 'b1473_reg'); return r; } catch (e) { return false; } }
` + a1;
const a2 = "const aum1030 = aumAss1030(env, notas, nos); if (aum1030 && !d01";
const n2 = "const aum1030 = aumAss1030(env, notas, nos) || (await aumReg1473(env, r.fone, nos))   /* B1473 */; if (aum1030 && !d01";
const T = [[a1, n1], [a2, n2]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1473.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
