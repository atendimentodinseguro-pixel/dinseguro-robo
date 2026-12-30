# gera os trechos da B1389 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
t("async function pago987(env, P) {", r"""/* B1389 (engenheiro 30/12, falha 6271, final 6785): o cliente disse 'Já tinha caído' às 17:18, a nota trazia 'C6 <nº> PAGA …, e ele confirmou às 17:18 que caiu' e a nuvem perguntou de novo às 19:17. A B1387 não lia essa forma. Agora, na linha com o número da proposta, 'confirmou (às HH:MM) que (já) caiu/tinha caído', 'confirmou às HH:MM que recebeu o dinheiro' e 'confirmou às HH:MM ("Já tinha caído")' também valem. Vai na mesma linha das exclusões de sempre. B1389 = 0 desliga */
async function pago987(env, P) { const NOTA1389 = /\bconfirmou\s+(?:[àa]s\s+\d{1,2}(?::|h)\d{0,2}\s+)?que\s+(?:(?:o\s+)?(?:dinheiro|valor|cr[ée]dito|pagamento|pix)\s+)?(?:j[áa]\s+)?(?:caiu|tinha\s+ca[íi]do)(?![a-zà-ú])|\bconfirmou\s+[àa]s\s+\d{1,2}(?::|h)\d{0,2}\s+que\s+(?:j[áa]\s+)?recebeu\s+(?:o|os)\s+(?:dinheiro|valor|cr[ée]dito|pagamento|pix)\b|\bconfirmou\s+(?:[àa]s\s+\d{1,2}(?::|h)\d{0,2}\s+)?\(\s*["“](?:sim,?\s+)?(?:j[áa]\s+)?(?:tinha\s+ca[íi]do|caiu|recebi)\s*[.!]*["”]/i;""")
t("NOTA1387.test(l) ? ' confirmado o recebimento' : '')) &&", "NOTA1387.test(l) ? ' confirmado o recebimento' : '') + (String((env && env.B1389) || '1') !== '0' && NOTA1389.test(l) ? ' confirmado o recebimento' : '')) &&")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1); open(W,'w',encoding='utf-8').write(s)
