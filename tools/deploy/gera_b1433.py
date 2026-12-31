# B1433: gera tools/deploy/publicar/b1433.json e aplica no nuvem/worker.js
import json
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read(); T = []
a = "/fora das pol[íi]ticas/i.test(msg))) /* B895"
T.append([a, r"""/fora das pol[íi]ticas/i.test(msg)) || (String(env.B1433 || '1') !== '0' && !inval2 && /bloqueio geral de acessos/i.test(msg))) /* B1433 (engenheiro 31/12, falha 6494, final 7970): 'OZ - Bloqueio geral de acessos (Natal e Ano Novo)' é a FACTA fechada para todos, não recusa do cliente, e o pedido parava no agente. Não invalidez → próximo banco da régua (B054). Invalidez segue com o agente. B1433 = 0 desliga */ /* B895"""])
for x, y in T: assert s.count(x) == 1, (s.count(x), x); s = s.replace(x, y)
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1433.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
