# B1358: gera tools/deploy/publicar/b1358.json e aplica em nuvem/worker.js
import json
p='nuvem/worker.js'; s=open(p,encoding='utf-8').read(); assert 'B1358' not in s
v="|\\bNAO E LIGACAO\\b/.test(t) && !/\\bLIGAR\\b|\\bLIGUE\\b/.test(t);"
a="/\\b(?:MANDAR|GRAVAR|ENVIAR) (?:(?:UM|O) )?AUDIO\\b|\\bRESPONDER POR ESCRITO\\b"+v
n="("+a.replace("/.test(t) && !","/.test(t) || (String((env && env.B1358) || '1') !== '0' && /\\bESCREVER VOCE MESMA\\b/.test(t))) && !",1)+"   /* B1358 (engenheiro 30/12, falha 6151, final 4917): 'pede uma PESSOA… escrever você mesma nesta conversa do Zap' também é da lista dela; voltava ao agente. B1358 = 0 desliga */"
assert s.count(a)==1; s=s.replace(a,n); open(p,'w',encoding='utf-8').write(s)
json.dump([[a,n]],open('tools/deploy/publicar/b1358.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
