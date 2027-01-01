// B1472: gera tools/deploy/publicar/b1472.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "async function f2Vigia(env, P, ctx) {";
const n1 = String.raw`/* B1472 (engenheiro 01/01, final 5282, visto ao tratar a falha 6643): o cliente disse 'mais tarde' às 11:31 e a nuvem marcou o lembrete para as 14:31; às 11:34 ele escolheu as 16h com o agente, que anotou RETORNO COMBINADO às 16h, mas o lembrete das 14:31 continuava de pé. Agora, na hora do lembrete, se o agente marcou um retorno DEPOIS daquele combinado e a hora dele ainda não chegou (até 48 h adiante), o lembrete não sai: quem chama o cliente é o agente, na hora certa. Sem retorno, ou erro de leitura = como era. B1472 = 0 desliga; contador b1472_lemb */
async function ret1472(env, P, C, ag) { try { if (String((env && env.B1472) || '1') === '0' || !b959On(env) || !env.DB || !(+C.dito > 0)) return 0; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('ret959:' + f13(P.fEnvio || P.fone).slice(-8), ag).first(), A = JSON.parse((r && r.v) || 'null'); return A && A.st === 'espera' && +A.tn > +C.dito && +A.t > ag && +A.t - C.t <= 48 * 3600000 ? +A.t : 0; } catch (e) { return 0; } }
` + a1;
const a2 = "const C = P.comb; let fez = 0; if (C && C.t && !C.feito && ag >= C.t && as !== 'erro') {";
const n2 = "const C = P.comb; let fez = 0; if (C && C.t && !C.feito && ag >= C.t && as !== 'erro') { const t72 = await ret1472(env, P, C, ag); if (t72) { C.feito = -1; try { await cntMais(env, 'b1472_lemb'); } catch (e) {} await f2Log(env, P, 'lembrete do horário combinado NÃO sai: o agente marcou o retorno para ' + ate959(t72) + ' (B1472)'); } }   /* B1472 */\n  if (C && C.t && !C.feito && ag >= C.t && as !== 'erro') {";
const T = [[a1, n1], [a2, n2]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1472.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
