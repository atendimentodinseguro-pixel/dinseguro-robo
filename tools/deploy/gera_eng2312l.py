# Engenheiro 23/12 (falha 3894, final 4985): a troca de banco dentro da digitação não passava a idade → invalidez < 60 ia para a FACTA.
import json
P='nuvem/worker.js'; s=open(P,encoding='utf-8',newline='').read()
v="bco = !libera ? '' : f2Prox(feitos, inval, !!(f2Np(falha) || P.npFeito)); }"
n="bco = !libera ? '' : f2Prox(feitos, inval, !!(f2Np(falha) || P.npFeito), +P.idade || 0); }   /* INV_IDADE (engenheiro 23/12, falha 3894, final 4985, invalidez 51 anos): sem a idade a regra da invalidez (B442: FACTA só com 60+) não valia aqui; o C6 não simulou, foi para a FACTA e ela cancelou a proposta já assinada */"
assert s.count(v)==1; s=s.replace(v,n)
open(P,'w',encoding='utf-8',newline='').write(s)
json.dump([[v,n]],open('tools/deploy/publicar/eng2312l.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
