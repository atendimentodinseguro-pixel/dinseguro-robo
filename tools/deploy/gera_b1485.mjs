// B1485: gera tools/deploy/publicar/b1485.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "const k9 = 'c6doc_' + num; if (await kq(k9)) continue;";
const n1 = a1 + " if (await veta1485(env, num)) { if (!(await kq('b1485_' + num))) { await kp('b1485_' + num, 1, 864e5); try { await cntMais(env, 'b1485_veta'); } catch (e) {} await log(env, 'f2', 'C6 ' + num + ' pede DOCUMENTO, mas a nota proíbe anexar nesta proposta → não peço nem chamo o agente (B1485)'); } continue; }   /* B1485 */";
const a2 = "async function c6Vigia(env) {";
const n2 = String.raw`/* B1485 (engenheiro 01/01, falha 6683, final 1878): a troca do C6 ficou parada por decisão da Stefany e a nota diz 'não anexar na proposta <nº>'; a B933 já segurava o anexo, mas esta vigia não olhava a ordem e, vencida a marca de 3 dias, mandou o agente pedir o documento de novo. Agora a proposta proibida fica fora da vigia; 'PODE ANEXAR na <nº>' devolve. Proibição com condição ('não anexar ainda', 'até', 'sem') não conta: aí o documento pode faltar de verdade. Leitura falhou = como antes. B1485 = 0 desliga; contador b1485_veta */
async function veta1485(env, num) { try { if (String((env && env.B1485) || '1') === '0' || !b933On(env)) return false; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('docnao_' + String(num).toUpperCase(), Date.now()).first(), v = r && JSON.parse(r.v); return !!(v && v.nao && !v.c); } catch (e) { return false; } }
` + a2;
const T = [[a1, n1], [a2, n2]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1485.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
