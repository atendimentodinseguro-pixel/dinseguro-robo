# B1412 e B1413: gera tools/deploy/publicar/b1412.json e aplica no nuvem/worker.js
import json
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read(); T = []
v = "async function semAcomp980(env, fone, ms, ag) {"
T.append([v, r"""/* B1412 (engenheiro 31/12, falhas 6352, 6353, 6359 e 6360, finais 6525, 6709, 6785 e 6780): o ACOMPANHAMENTO DO DIA não chama o agente quando (a) a mensagem de hoje já saiu pelo WhatsApp Web (nota 'SAIU' da nuvem, sem fala do cliente depois); (b) o agente anotou que 'o acompanhamento do dia não cabe' porque NÃO tem proposta assinada; (c) o agente anotou a proposta PAGA e o pós-venda completo, sem 'NÃO fechar'. (b) e (c) valem 5 dias, sem fala do cliente depois. B1412 = 0 desliga; contador b980_acomp */
function acomp1412(env, m, tx, ag) { if (String((env && env.B1412) || '1') === '0') return ''; const t = Date.parse(m.createdAt) || 0; if (/^\s*☁️? NUVEM[^\n]{0,12}— SAIU pelo WhatsApp Web às/.test(tx)) return zelDia(t) === zelDia(ag) ? 'a mensagem de hoje já saiu pelo WhatsApp Web às ' + hm2(t) + ' (B1412)' : ''; if (!/AGENTE NUVEM/.test(tx)) return ''; if (/acompanhamento do dia n[ãa]o cabe/i.test(tx) && /N[ÃA]O tem (?:nenhuma )?proposta assinada/i.test(tx)) return 'não tem proposta assinada, pela nota do agente das ' + hm2(t) + ' (B1412)'; if (/p[óo]s-venda (?:est[áa] )?completo/i.test(tx) && /\bPAGA em \d{2}\/\d{2}/.test(tx) && !/N[ÃA]O fechar/i.test(tx)) return 'já pago e com o pós-venda completo, pela nota do agente das ' + hm2(t) + ' (B1412)'; return ''; }
""" + v])
v = "const tx = f2TxtMsg(m); if (!/AGENTE NUVEM/.test(tx)) continue; if (/^\\s*PEDIDO À NUVEM:\\s*ENCERRAR\\b/m.test(tx) || /⛔"
T.append([v, v.replace("const tx = f2TxtMsg(m); ", "const tx = f2TxtMsg(m), x12 = acomp1412(env, m, tx, ag); if (x12) return x12; ")])
v = "function semm1325(env, ms) {"
T.append([v, r"""/* B1413 (engenheiro 31/12, falha 6365, final 9102): com a troca assinada e na contagem dos dias ('Dia 1 de 5'), o follow-up da manhã mandou 'ainda tem interesse na simulação que te mandei?'. Depois das mensagens da régua da portabilidade, sem oferta nossa mais nova, esse toque não sai; a régua continua falando com o cliente. B1413 = 0 desliga; contador b1413_regua */
function regua1413(env, ms, ag) { try { if (String((env && env.B1413) || '1') === '0') return false; const T = m => Date.parse(m && m.createdAt) || 0, RG = /^\s*📅 \*Dia \d+ de \d+\*[^\n]*para liberar o seu contrato|sua portabilidade já começou ✅|^\s*⚠️ Nesses dias [^\n]{1,60} pode te ligar/, L = (ms || []).filter(m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(m.autor)), a = Math.max(0, ...L.filter(m => RG.test(f2TxtMsg(m))).map(T)); return a > 0 && ag - a < 5 * 864e5 && !L.some(m => T(m) > a && oferta928(f2TxtMsg(m))); } catch (e) { return false; } }
""" + v])
v = "/* B1325 */ if (!bm && F.f === 'sim' && String(env.B1338"
T.append([v, v.replace("*/ if", "*/ if (F.f === 'sim' && regua1413(env, ms, ag)) { F.f = 'encerrada'; try { await cntMais(env, 'b1413_regua'); } catch (e) {} await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: não sai, a troca está na contagem dos dias e não há oferta mais nova (B1413)'); }   /* B1413 */ if", 1)])
for a, b in T: assert s.count(a) == 1, (s.count(a), a); s = s.replace(a, b)
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1412.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
