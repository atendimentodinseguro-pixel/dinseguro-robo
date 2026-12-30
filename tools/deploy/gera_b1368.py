# gera os trechos da B1368 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
t("async function f2GenteRetoma(env, P) { const ag = Date.now();",
"""/* B1368 (engenheiro 30/12, falha 6195, final 0910): a B827 pediu o extrato, o PDF chegou e a B825 mandou a oferta do aumento, mas o pedido do extrato seguia em 'gente' e o zelador chamava o agente por uma pendência resolvida. Aumento criado depois do pedido do extrato = pendência resolvida; quem cuida dali em diante é o relógio do aumento. B1368 = 0 desliga; contador b1368_extr */
async function extr1368(env, P) { try { if (String((env && env.B1368) || '1') === '0' || !(+P.b827 > 0) || !/^B827: pedi o extrato/.test(String(P.parou || ''))) return false; const A = await aumLe(env, P.fone); return !!(A && A.b825 && +A.t0 > +P.b827); } catch (e) { return false; } }
async function f2GenteRetoma(env, P) { const ag = Date.now();""")
t("await prox(ag + 30 * 86400000); return 0; }\n    const h = horaBR(); if (h < 8 || h >= 21) { await prox(f2Prox8(ag)); return 0; }",
"""await prox(ag + 30 * 86400000); return 0; }
    if (await extr1368(env, P)) { await env.DB.prepare('UPDATE f2 SET st = ?2, t = ?3 WHERE fone = ?1').bind(String(P.fone), 'zelok', ag + 30 * 86400000).run(); try { await cntMais(env, 'b1368_extr'); } catch (e) {} await f2Log(env, P, 'zelador: o extrato pedido chegou e o aumento já foi para a oferta → pendência resolvida (B1368)'); return 0; }
    const h = horaBR(); if (h < 8 || h >= 21) { await prox(f2Prox8(ag)); return 0; }""")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
