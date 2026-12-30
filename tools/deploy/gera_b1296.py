# B1296: gera tools/deploy/publicar/b1296.json e aplica em nuvem/worker.js
import json
A = "if (!n || !novas.length || n.autor === 'bot' || tp(n) !== 'text' || f2TxtMsg(n).includes(MARCA) || /\\?|\\brespond|"
B = r"""/* B1296 (engenheiro 29/12, falha 5832, final 9709): 🤝 na nossa mensagem que terminava em "tá bom?" virou "sem resposta há 522 min" (etiqueta 00 E + agente chamado), embora a nota do agente já dissesse que reação não precisa de resposta. Só reação depois da nossa mensagem + essa frase na nota do agente gravada depois dela = nada a responder, mesmo com pergunta na nossa. Texto do cliente ou nota sem a frase = como antes. B1296 = 0 desliga; contador b1296_reacao */ if (String(env.B1296 || '1') !== '0' && n && novas.length && n.autor !== 'bot' && !f2TxtMsg(n).includes(MARCA) && novas.every(m => /^reagiu com:?.{0,12}$/iu.test(tx(m))) && M.some(m => m.autor === 'comentario' && T(m) > T(n) && /AGENTE NUVEM/.test(tx(m)) && /rea[çc][ãa]o[^\n.]{0,40}n[ãa]o precisa de (?:resposta|chamado)/i.test(tx(m)))) { try { await cntMais(env, 'b1296_reacao'); } catch (e) {} return true; } """ + A
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1296' not in s and s.count(A) == 1, s.count(A)
open(p, 'w', encoding='utf8', newline='').write(s.replace(A, B))
json.dump([[A, B]], open('tools/deploy/publicar/b1296.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
