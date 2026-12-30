# gera os trechos da B1369 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
t("async function agRelogio(env) { f2MesLe(env);",
"""/* B1369 (engenheiro 30/12, falha 6173, final 5782): o agente pediu AJUSTAR DADOS às 12:38 e às 12:47, a nuvem não leu a tempo, ele digitou pelo conector e escreveu '⛔ NUVEM: não digitar outro aumento'. Às 15:23 o cliente falou, o agente foi chamado, a nuvem leu o pedido velho e digitou o aumento em dobro, com outro link. Agora o AJUSTAR DADOS com mais de 30 min, com nota mais nova do agente que manda a nuvem não digitar, não é feito: fica como lido e a nuvem avisa em nota. Os outros pedidos seguem como antes. B1369 = 0 desliga; contador b1369_velho */
function velho1369(env, ped, ms, ag) { try { if (String((env && env.B1369) || '1') === '0' || !ped || !/^AJUST(?:AR|E)\\b/i.test(String(ped.c || '').replace(/[*_`]/g, '').trim()) || ag - ped.t < 30 * 60000) return 0; return Math.max(0, ...(ms || []).filter(m => m && !m.isRemoved && m.autor === 'comentario' && (Date.parse(m.createdAt) || 0) > ped.t && /AGENTE NUVEM/.test(f2TxtMsg(m)) && /⛔\\s*NUVEM\\b[^:\\n]{0,24}:[^\\n]*\\bn[ãa]o\\s+(?:re)?digitar\\b/i.test(f2TxtMsg(m))).map(m => Date.parse(m.createdAt) || 0)); } catch (e) { return 0; } }
async function agRelogio(env) { f2MesLe(env);""")
t("    if (par1339 > 1) { while (pend1339.size >= max1339)",
"""    { const v69 = velho1369(env, peds[0], (g9.j && g9.j.messages) || [], ag); if (v69) { const u69 = await env.DB.prepare('UPDATE ag SET visto = ?2 WHERE fone = ?1 AND visto < ?2').bind(String(r.fone), peds[0].t).run(); if (u69 && u69.meta && +u69.meta.changes === 1) { try { await cntMais(env, 'b1369_velho'); } catch (e) {} await log(env, 'f2', String(r.fone).slice(-4) + ' B1369: AJUSTAR DADOS das ' + hm2(peds[0].t) + ' não foi lido na hora e a nota do agente das ' + hm2(v69) + ' manda não digitar → não fiz'); try { await nvNota(env, { fone: String(r.fone), fEnvio: String(r.fone), conv }, 'o PEDIDO À NUVEM: AJUSTAR DADOS das ' + hm2(peds[0].t) + ' não foi lido na hora, e a nota do agente das ' + hm2(v69) + ' manda não digitar. NÃO fiz o ajuste, para a proposta não sair em dobro. Se ele ainda for preciso, escreva o pedido de novo (B1369).'); } catch (e) {} } continue; } }   /* B1369 */
    if (par1339 > 1) { while (pend1339.size >= max1339)""")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
