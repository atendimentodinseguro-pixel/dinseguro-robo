# Engenheiro 23/12 (falha 3868): complemento da TROCA_MORTA. Gera tools/deploy/publicar/eng2312h.json e aplica em nuvem/worker.js
import json
P='nuvem/worker.js'; s=open(P,encoding='utf-8',newline='').read(); H=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); H.append([v,n])
t("const ov = L.find(x => [9, 10].includes(","const ov = L.find(x => [3, 9, 10].includes(")
t("""peça o extrato atualizado' };
    const viv = out""","""peça o extrato atualizado' };
    if (CIP_DUP_RE.test(tx) || /J[AÁ]\\s+EXISTE\\s+UM\\s+PROCESSO\\s+DE\\s+PORTABILIDADE/i.test(tx)) return { r: 'nao', motivo: 'já existe outro processo de portabilidade em andamento para este contrato (retorno do INSS) — refazer agora dá a mesma recusa em qualquer banco' };   /* falha 3868 */
    const viv = out""")
open(P,'w',encoding='utf-8',newline='').write(s)
json.dump(H,open('tools/deploy/publicar/eng2312h.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
