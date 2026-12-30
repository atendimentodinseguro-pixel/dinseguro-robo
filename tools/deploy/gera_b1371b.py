# gera os trechos da B1371 (parte 2: extrato já lido e guardado) e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
t("|| !b1215On(env) || !env.DB || !R || !R.ok) return 0; const n = v =>", "|| !b1215On(env) || !env.DB || !R || !R.ok) return 0; R.v1371 = 1; const n = v =>")
t("return Object.assign({}, c.r, pos, { cache: 1 }); }   /* B710 */", "if (c.r.ok && !c.r.v1371) { try { await cedExt1371(env, c.r); if (c.r.v1371) await kvPut1438(env, kc, JSON.stringify({ id, r: c.r }), { expirationTtl: 2 * 86400 }); } catch (e) {} }   /* B1371: o extrato lido antes da publicação também ensina, uma vez */ return Object.assign({}, c.r, pos, { cache: 1 }); }   /* B710 */")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
