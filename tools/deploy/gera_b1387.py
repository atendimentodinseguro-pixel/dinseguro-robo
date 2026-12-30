# gera os trechos da B1387 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
t("async function pago987(env, P) {", r"""/* B1387 (engenheiro 30/12, falhas 6259, 6260 e 6262, final 3120): o cliente escreveu 'foi feito o crédito da minha conta', o agente anotou 'CONFIRMOU QUE RECEBEU … FACTA <nº> paga', e a nuvem ainda chamou três vezes para perguntar se caiu. A B987 só lia 'recebimento/pagamento comprovado' ou 'confirmado o recebimento'. Agora a linha com o número da proposta e 'confirmou que recebeu', ou que o crédito entrou, também vale; e a frase do cliente vale como confirmação. 'Confirmou que recebeu o link' não vale. B1387 = 0 desliga */
const NOTA1387 = /\bconfirmou\s+(?:que\s+)?(?:j[áa]\s+)?recebeu(?=\s*(?:$|[:.,;)(—–·])|\s+(?:o|os)\s+(?:dinheiro|valor|cr[ée]dito|pagamento|pix)\b)|\bconfirmou\b[^\n.]{0,40}\bcr[ée]dito\b[^\n]{0,40}\b(?:entrou|caiu)\b/i;
async function pago987(env, P) {""")
t(r"\bconfirmado o recebimento\b/i.test(l) &&", r"\bconfirmado o recebimento\b/i.test(l + (String((env && env.B1387) || '1') !== '0' && NOTA1387.test(l) ? ' confirmado o recebimento' : '')) &&")
t(r"/\b(?:tinha|havia|j[áa])\s+(?:ca[íi]do|entrado|chegado)\b/.test(u) &&", r"(/\b(?:tinha|havia|j[áa])\s+(?:ca[íi]do|entrado|chegado)\b/.test(u) || (String((env && env.B1387) || '1') !== '0' && /\bfoi\s+(?:feito\s+(?:o\s+)?(?:cr[ée]dito|dep[óo]sito)|creditad[oa]|depositad[oa])(?![a-zà-ú])/.test(u))) &&")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1); open(W,'w',encoding='utf-8').write(s)
