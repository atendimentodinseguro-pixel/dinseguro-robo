# B1260: a nuvem que passa a seguir o aumento refeito pelo agente (B966) guarda também a conta dele.
# uso: python3 tools/deploy/gera_b1260.py -> aplica em nuvem/worker.js e grava tools/deploy/publicar/b1260.json
import json, os, sys
R = os.path.dirname(os.path.abspath(__file__))
W = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, '..', '..', 'nuvem', 'worker.js')
O = sys.argv[2] if len(sys.argv) > 2 else os.path.join(R, 'publicar', 'b1260.json')
s = open(W, encoding='utf-8', newline='').read()
T = []
a = "async function segue966(env, A, L, as) {"
T.append([a, r"""/* B1260 (engenheiro 29/12, falha 5725, final 1561): o agente refez o aumento na conta que a cliente confirmou, a nuvem passou a seguir a proposta nova (B966), mas não guardou a conta. Quando a cliente disse que não conseguia mandar o documento, o "link mais fácil" foi digitado com a conta velha do FullConsig. Agora, ao seguir a proposta nova, se a conta dela é outra (diferente da que a antiga levava), essa conta passa a valer para o aumento. Conta escolhida por ordem (forca) e conta aleatória (1111xx) ficam de fora. Nenhum texto a cliente muda. B1260 = 0 desliga; contador b1260_conta */
function conta1260(env, A, V, N) { try { if (String((env && env.B1260) || '1') === '0' || (A.contaCli && A.contaCli.forca)) return null; const y = (N && N.payment) || {}, ct = String(y.account == null ? '' : y.account).trim() + String(y.account_digit == null ? '' : y.account_digit).trim(); const k = { banco: so2(y.bank_code).padStart(3, '0'), agencia: so2(y.branch), conta: ct, tipo_conta: /POUP/i.test(String(y.type || '')) ? 'POUPANCA' : 'CORRENTE', cli: 1 }; if (!+k.banco || k.agencia.length < 3 || !/^\d{4,}$/.test(ct) || /^1111\d{2,3}$/.test(ct)) return null; const v = (V && V.payment) || {}; if (v.account == null || contaIgual824(k, v)) return null; return k; } catch (e) { return null; } }
""" + a])
a = "delete A.toq1; delete A.toq2; delete A.opId; delete A.of;\n  await aumPoe(env, A); await aumLog(env, A, 'B966: há uma proposta de aumento mais nova"
T.append([a, a.replace("delete A.of;\n", "delete A.of; { const k59 = conta1260(env, A, V, N); if (k59) { A.contaCli = k59; try { await cntMais(env, 'b1260_conta'); } catch (e) {} } }   /* B1260 */\n")])
for v, n in T:
    assert s.count(v) == 1, (s.count(v), v[:80])
    s = s.replace(v, n)
open(W, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open(O, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok', len(T))
