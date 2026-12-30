# gera os trechos da B1374 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
t("async function libera1343(env, A) {",
"""/* B1374 (engenheiro 30/12, falha 6226, final 6849): dois irmãos no mesmo telefone. O aumento dele tinha sido recusado pela FACTA em 23/12, e o pedido OFERTA AUMENTO do agente para a irmã voltava "já está em recusado", sem simular. O registro do aumento é por telefone. Recusa de OUTRO CPF não segura mais o pedido do agente; aumento vivo (oferta, link, digitado) de outro CPF segue segurando. B1374 = 0 desliga; contador b1374_outro */
const outro1374 = (env, A, P) => { if (String((env && env.B1374) || '1') === '0' || !A || String(A.st) !== 'recusado') return false; const a = so2(A.cpf), b = so2(P && P.cpf); return a.length >= 8 && b.length >= 8 && a.padStart(11, '0') !== b.padStart(11, '0'); };
async function libera1343(env, A) {""")
t("&& !(await libera1359(env, A9, P)) /* B1359 */) return await nao(", "&& !(await libera1359(env, A9, P)) /* B1359 */ && !outro1374(env, A9, P) /* B1374 */) return await nao(")
t("&& await velha1360(env, old)) /* B1360 */ && !(await volta1216(env, old, 6 * 3600000)))",
  "&& await velha1360(env, old)) /* B1360 */ && !(/pedido do agente/.test(String(origem || '')) && outro1374(env, old, P)) /* B1374 */ && !(await volta1216(env, old, 6 * 3600000)))")
t("await log(env, 'f2', f4 + ' B676 OFERTA DO AUMENTO enviada a pedido do agente'); return 1; }", "if (outro1374(env, A9, P)) { try { await cntMais(env, 'b1374_outro'); } catch (e) {} } await log(env, 'f2', f4 + ' B676 OFERTA DO AUMENTO enviada a pedido do agente'); return 1; }")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
