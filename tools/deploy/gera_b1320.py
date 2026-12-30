#!/usr/bin/env python3
# B1320 — empréstimo novo no C6: a conta que PAGA o benefício vai separada da conta do CRÉDITO.
# Refeita pelo chat da auditoria da conta 2 em 30/12/2026: a versão da conta 1 (30/12 10:25) nunca chegou ao GitHub.
# uso: python3 tools/deploy/reserva/b1320/gera_b1320.py [--para arquivo.js] [--json --publicar]
#   sem nada: confere que os trechos casam uma vez só no nuvem/worker.js e mostra os tamanhos
#   --para X: grava em X o código com a mudança (para testar numa cópia)
#   --json --publicar: grava tools/deploy/publicar/b1320.json (o push desse arquivo publica)
import json, os, sys

aqui = os.path.dirname(os.path.abspath(__file__)); raiz = aqui
while raiz != '/' and not os.path.exists(os.path.join(raiz, 'nuvem', 'worker.js')): raiz = os.path.dirname(raiz)
W = os.path.join(raiz, 'nuvem', 'worker.js'); s = open(W, encoding='utf8').read()
assert 'b1320On' not in s and 'env.B1320' not in s and 'pagBen1320' not in s, 'a B1320 já está neste código'

T = []

# 1. as funções novas, antes da f2ContaSis
a1 = "function f2ContaSis(P) {"
n1 = ("/* B1320 (auditoria 30/12/2026; casos de 28 a 30/12, final 0854 e mais 3 propostas paradas): no empréstimo novo do C6 o New Corban pede DUAS contas: a que PAGA o benefício (payment_benefit) e a do CRÉDITO (liberation_account). A nuvem mandava a do crédito nas duas. Quando o crédito vai para banco diferente do que paga o benefício, o INSS responde \"CBC da IF pagadora inválido\" e o C6 para em AJUSTAR DADOS BANCÁRIOS. Agora, quando a conta do crédito NÃO é a do sistema (conta que o cliente informou, conta escolhida pela Stefany, conta de outro benefício), a conta do benefício vai com a conta em que o INSS paga ESTE benefício: a do FullConsig (ou do extrato), completa; em cartão magnético, banco e agência, com a agência no lugar da conta, como a f2ContaUso já faz. Sem conhecer o banco do benefício, ou com a conta aleatória, segue como antes. B1320 = 0 volta ao de antes; contador b1320_sep */\n"
      "  const b1320On = env => String((env && env.B1320) || '1') !== '0';\n"
      "  /* a conta em que o INSS paga este benefício; null = não sei */\n"
      "  function inss1320(P) { const c = (P && P.conta) || {}, b = so2(c.banco), bc = b && !/^0+$/.test(b) && +b !== 999 ? b.padStart(3, '0') : '', agD = so2(c.agencia), cc = String(c.conta || '').replace(/[^\\dxX]/g, ''); if (!bc) return null;\n"
      "    if (f2ContaSis(P)) return { bc, ag: agOk2(agD), ct: cc.slice(0, -1).replace(/\\D/g, ''), dv: cc.slice(-1).toUpperCase(), tipo: bc === '104' || /poup/i.test(c.tipo || '') ? 'CP' : 'CC' };\n"
      "    if (agD.length >= 3 && !/^0+$/.test(agD) && +agD > 1) { const ag = agOk2(agD); return { bc, ag, ct: ag, dv: ag.slice(-1), tipo: 'CC', cartao: 1 }; }\n"
      "    return null; }\n"
      "  /* a conta do benefício que vai ao C6: a do INSS, quando a do crédito veio de fora do sistema e é outra; senão a mesma de antes (a do crédito) */\n"
      "  function pagBen1320(env, P, U, conta) { try { if (!b1320On(env) || !U || U.aleat || !/cliente informou|escolhida pela Stefany|outro benef[ií]cio/i.test(String(U.origem || ''))) return conta; const S = inss1320(P); if (!S) return conta; const z = x => String(x == null ? '' : x).replace(/^0+(?=\\d)/, ''); if (S.bc === U.bc && z(S.ag) === z(U.ag) && z(S.ct) === z(U.ct) && String(S.dv) === String(U.dv)) return conta; return dvPoe948(env, { account_type: S.tipo, bank_code: S.bc, agency_number: S.ag, account_number: z(S.ct), account_digit: S.dv }); } catch (e) { return conta; } }\n"
      "  ")
T.append([a1, n1 + a1])

# 2. na digitação: calcula a conta do benefício logo depois da conta do crédito
a2 = "account_digit: dv }; if (c6) dvPoe948(env, conta);   /* B948 */"
n2 = a2 + " const pb1320 = c6 && typeof pagBen1320 === 'function' ? pagBen1320(env, P, U, conta) : conta; if (pb1320 !== conta) { P.ben1320 = (F2_NOME_BANCO[pb1320.bank_code] || ('banco ' + pb1320.bank_code)); try { await cntMais(env, 'b1320_sep'); } catch (e) {} } else delete P.ben1320;   /* B1320 */"
T.append([a2, n2])

# 3. no corpo que vai ao New Corban
a3 = "liberation_account: conta, benefit: ben, seller_id: F2_SELLER }, c6 ? { payment_benefit: conta } : {});"
n3 = "liberation_account: conta, benefit: ben, seller_id: F2_SELLER }, c6 ? { payment_benefit: pb1320 } : {});"
T.append([a3, n3])

# 4. no registro da digitação, para conferir depois
a4 = "await f2Log(env, P, 'digitação enviada (' + tipo + ') · ' + (P.banco || 'FACTA') + ' R$ ' + P.libReal + ' · operação ' + opId); return true; }"
n4 = "await f2Log(env, P, 'digitação enviada (' + tipo + ') · ' + (P.banco || 'FACTA') + ' R$ ' + P.libReal + ' · operação ' + opId + (P.ben1320 ? ' · B1320: conta do benefício no ' + P.ben1320 + ', crédito no ' + (P.bancoConta || 'banco ' + bc) : '')); return true; }"
T.append([a4, n4])

n = s
for a, b in T:
    assert n.count(a) == 1, ('trecho não casa uma vez só', a[:80], n.count(a))
    n = n.replace(a, b)
print('%d trecho(s) · %d → %d' % (len(T), len(s), len(n)))

if '--para' in sys.argv:
    open(sys.argv[sys.argv.index('--para') + 1], 'w', encoding='utf8').write(n)
if '--json' in sys.argv:   # mesmo jeito dos outros geradores: grava o worker.js mudado e a lista de trechos [antes, depois]
    open(W, 'w', encoding='utf8').write(n)
    destino = os.path.join(raiz, 'tools', 'deploy', 'publicar', 'b1320.json') if '--publicar' in sys.argv else os.path.join(os.path.dirname(aqui), 't.json')
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    open(destino, 'w', encoding='utf8').write(json.dumps(T, ensure_ascii=False, indent=1))
    print('gravado', destino)
