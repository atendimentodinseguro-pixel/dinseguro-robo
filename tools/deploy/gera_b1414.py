# B1414: gera tools/deploy/publicar/b1414.json e aplica no nuvem/worker.js
import json
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read(); T = []
v = "function semm1325(env, ms) {"
T.append([v, r"""/* B1414 (engenheiro 31/12, falha 6385, final 6733): cliente com o aumento assinado pediu mais dinheiro na véspera; o agente respondeu citando valores e anotou 'assinada em 28/12' e '⛔ NUVEM: não simular, não digitar'. De manhã saiu 'ainda tem interesse na simulação que te mandei?' e o 'Sim' dele não era aceite de nada. Agora a nota do agente mais nova que a última fala do cliente (até 36 h), com proposta assinada E a ordem inteira 'não simular' (sem 'de novo', 'outra' etc.), segura esse toque, se não saiu oferta nossa depois dela. Só o toque da simulação. B1414 = 0 desliga; contador b1414_nota */
function nota1414(env, ms, ag) { try { if (String((env && env.B1414) || '1') === '0') return 0; const T = m => Date.parse(m && m.createdAt) || 0, L = (ms || []).filter(m => m && !m.isRemoved), u = Math.max(0, ...L.filter(m => m.autor === 'usuario').map(T)), N = L.filter(m => m.autor === 'comentario' && T(m) > u && ag - T(m) < 36 * 3600000 && /AGENTE NUVEM/.test(f2TxtMsg(m))).sort((a, b) => T(b) - T(a))[0]; if (!N) return 0; const x = f2TxtMsg(N); if (!/(?<!n[ãa]o )\bassinad[ao] em \d{2}\/\d{2}/i.test(x) || !x.split('\n').some(l => /⛔\s*NUVEM\b[^:\n]{0,24}:[^\n]*\bn[ãa]o simular(?=\s*(?:[,;.]|$|(?:e|nem)\s+(?:n[ãa]o\s+)?digitar))/i.test(l))) return 0; return L.some(m => T(m) > T(N) && !['usuario', 'system', 'comentario'].includes(m.autor) && oferta928(f2TxtMsg(m))) ? 0 : T(N); } catch (e) { return 0; } }
""" + v])
v = "/* B979 */ if (!bm && F.f === 'sim' && String(env.B1124 || '1') !== '0')"
T.append([v, v.replace("*/ if", "*/ if (!bm && F.f === 'sim') { const n1414 = nota1414(env, ms, ag); if (n1414) { F.f = 'encerrada'; try { await cntMais(env, 'b1414_nota'); } catch (e) {} await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: não sai, já assinou e o agente anotou para não simular às ' + hm2(n1414) + ' (B1414)'); } }   /* B1414 */ if", 1)])
for a, b in T: assert s.count(a) == 1, (s.count(a), a); s = s.replace(a, b)
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1414.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
