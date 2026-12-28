# gera os trechos da B1113 (Stefany 28/12 07:23 "Sim"): última linha da oferta da B1099 com o link do Zap oficial e o SIM já escrito
import json,sys
A=sys.argv[1] if len(sys.argv)>1 else 'nuvem/worker.js'; O=sys.argv[2] if len(sys.argv)>2 else '/tmp/b1113'
S=open(A,encoding='utf-8',newline='').read(); P=[]
def t(v,n):
    assert S.count(v)==1,(S.count(v),v[:120]); P.append([v,n])
t("const TX1099 = (nm, lib, pz, parc) =>","/* B1113 (Stefany 28/12 07:23 \"Sim\"): a resposta dada no próprio WhatsApp Web não chega à nuvem (B696), então a última linha leva ao Zap oficial com o SIM já escrito, no lugar do rodapé */\nconst LINK1113 = 'https://wa.me/558001912261?text=SIM';\nconst TX1099 = (nm, lib, pz, parc) =>")
t("Quer que eu garanta a sua? É só responder *SIM* 🤝';\nasync function vez1099","Quer que eu garanta a sua? Toque no link azul e envie o *SIM* que já aparece escrito 👇\\n' + LINK1113;\nasync function vez1099")
t("if (/wa\\.me\\/message\\//.test(t)) return t; const k = /^(DESBWA","if (/wa\\.me\\/message\\//.test(t) || /wa\\.me\\/558001912261\\?text=SIM$/.test(t)) return t;   /* B1113: já termina no link com o SIM */ const k = /^(DESBWA")
W=S
for v,n in P: W=W.replace(v,n)
json.dump(P,open(O+'/b1113.json','w'),ensure_ascii=False,indent=1); open(O+'/worker.js','w',encoding='utf-8',newline='').write(W); print(len(P),'trechos',len(S),'->',len(W))
