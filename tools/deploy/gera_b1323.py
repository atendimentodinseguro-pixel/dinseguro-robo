# B1323 (engenheiro 30/12, falha 5894): a recusa da OFERTA AUMENTO diz de qual CPF é. uso: python3 tools/deploy/gera_b1323.py
import json, os
R = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(R, '../../nuvem/worker.js'); s = open(W, encoding='utf8').read()
L = [["' → resposta do banco: NÃO peça OFERTA AUMENTO de novo hoje' : ''));   /* B863", "' → resposta do banco: NÃO peça OFERTA AUMENTO de novo hoje' : '') + (String(env.B1323 || '1') !== '0' ? ' · simulei o CPF final ' + so2(P.cpf).slice(-4) : '') /* B1323 (engenheiro 30/12, falha 5894): casal no mesmo telefone, a recusa não dizia de quem era. B1323 = 0 desliga */);   /* B863"]]
for v, n in L:
  assert s.count(v) == 1, s.count(v); s = s.replace(v, n)
json.dump(L, open(os.path.join(R, 'publicar', 'b1323.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1); open(W, 'w', encoding='utf8').write(s)
