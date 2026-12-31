# B1398 (alarme falso da B829: "só vale se você liberar no Meu INSS"). Gera tools/deploy/publicar/b1398.json e aplica no worker.
import json
P='nuvem/worker.js'; s=open(P,encoding='utf-8',newline='').read(); T=[]
def troca(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); T.append([v,n])
troca("function b829Fp(env, tx, nota) { if (String(env.B829_FP || '1') === '0') return tx; let n = b829N(tx);",
r"""/* B1398 (engenheiro 31/12, falhas 6302 e 6303, final 2180): "esse empréstimo só vale se você liberar no Meu INSS… se não liberar, a proposta cancela sozinha" é a explicação de segurança da B102 a quem pediu cancelamento; a B829 acusou de desaconselhar. Só com liberar, desbloquear ou autorizar NO MEU INSS. O resto do texto continua lido. B1398 = 0 desliga */
const LIB1398 = /\bso vale se (?:voce |o senhor |a senhora )?(?:liberar|desbloquear|autorizar)(?: ele| ela| o beneficio| o emprestimo)? (?:no|pelo) (?:seu )?(?:app |aplicativo )?(?:do )?meu inss\b/g;
function b829Fp(env, tx, nota) { if (String(env.B829_FP || '1') === '0') return tx; let n = b829N(tx); if (!nota && String(env.B1398 || '1') !== '0') { const n1398 = n.replace(LIB1398, ' '); if (n1398 !== n) tx = n = n1398; }""")
open(P,'w',encoding='utf-8',newline='').write(s); json.dump(T,open('tools/deploy/publicar/b1398.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
