# gera os trechos da B1376 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
# B1376
t("async function antes1091(env, P, txt) {",
"""/* B1376 (engenheiro 30/12, falha 6229, final 1271): "Certo" chegou 2 s depois da simulação, sem tempo de ler, e virou aceite: respondia à mensagem anterior. Mesmo cuidado da B1091 (escrito antes): até 4 s depois da 1ª mensagem da oferta não é aceite; o agente é chamado e nada é digitado. Se o cliente repetir depois, vale. B1376 = 0 desliga; contador b1376_cedo */
const cedo1376 = (env, P, L, c, T) => { if (String((env && env.B1376) || '1') === '0' || !(c > 0)) return 0; const o = L.filter(m => m && !m.isRemoved && !['usuario', 'comentario', 'sistema'].includes(m.autor) && T(m) >= +P.tSim - 1000 && T(m) <= c && /R\\$/.test(f2TxtMsg(m))).sort((a, b) => T(a) - T(b))[0]; return o && c - T(o) < 4000 ? Math.max(1, c - T(o)) : 0; };
async function antes1091(env, P, txt) {""")
t("const c = T(u); return c > 0 && c < +P.tSim ? c : 0; } catch (e) { return 0; } }",
  "const c = T(u); if (c > 0 && c < +P.tSim) return c; const d1376 = cedo1376(env, P, g.j.messages || [], c, T); return d1376 ? -d1376 : 0;   /* B1376: negativo = ms DEPOIS da oferta */ } catch (e) { return 0; } }")
t("if (c1091) { if (!(await f2Troca(env, P, P.st, 'gente'))) return false; try { await cntMais(env, 'b1091_antes'); } catch (e) {} await f2Log(",
  "if (c1091 < 0) { if (!(await f2Troca(env, P, P.st, 'gente'))) return false; try { await cntMais(env, 'b1376_cedo'); } catch (e) {} await f2Log(env, P, 'B1376: \"' + String(txt).trim().slice(0, 30) + '\" chegou ' + (-c1091 / 1000).toFixed(1) + ' s depois da simulação/oferta, sem tempo de ler → não é aceite; NÃO digitei, agente chamado'); await f2Gente(env, P, 'escreveu \"' + String(txt).trim().slice(0, 30) + '\" poucos segundos depois de a simulação/oferta chegar, sem tempo de ler: provavelmente respondia à mensagem anterior. A nuvem NÃO tomou como aceite e NÃO digitou nada. Resuma a oferta em 1 mensagem e pergunte qual ele quer; só digite depois da resposta'); return true; }   /* B1376 */ if (c1091) { if (!(await f2Troca(env, P, P.st, 'gente'))) return false; try { await cntMais(env, 'b1091_antes'); } catch (e) {} await f2Log(")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
