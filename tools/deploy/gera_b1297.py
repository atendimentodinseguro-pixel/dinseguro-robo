# B1297: gera tools/deploy/publicar/b1297.json e aplica em nuvem/worker.js
import json
C = r"""/* B1297 (engenheiro 30/12, falhas 5680, 5782 e 5717, finais 7088 e 9574): 'STEFANY: PENDENTE — cliente quer uma pessoa: mandar ÁUDIO' voltava ao agente, que só manda texto; quando a frase citava 'ligação' caía ainda na B1219, que nunca sobe para ela, e a cliente esperava desde 28/12. Cliente que quer uma pessoa já é da lista dela (B952): nota que diz isso E pede para mandar ou gravar áudio, ou para responder por escrito, ou que diz que não é ligação, fica com ela. Com LIGAR, segue a B1219 como antes. B1297 = 0 desliga; contador b1297_pessoa */
const pessoa1297 = (env, t) => String((env && env.B1297) || '1') !== '0' && /(?<!\bNAO )\b(?:QUER|PEDE|PEDIU|PREFERE) (?:(?:FALAR|CONVERSAR) COM )?(?:UMA PESSOA|UM(?:A)? (?:ATENDENTE )?HUMAN[OA])\b/.test(t) && /\b(?:MANDAR|GRAVAR|ENVIAR) (?:(?:UM|O) )?AUDIO\b|\bRESPONDER POR ESCRITO\b|\bNAO E LIGACAO\b/.test(t) && !/\bLIGAR\b|\bLIGUE\b/.test(t);
"""
H = []
a = "async function prep1219(env, A, ag) {"
H.append([a, C + a])
a = "if (nota && clt1219(env, x.tx)) { await fecha(x, 'CLT: já pedido, é só aguardar', 'b1219_clt'); continue; }"
H.append([a, a + " if (nota && pessoa1297(env, t)) { x.pes1297 = 1; if (await marca952(env, 'b1297:' + ch952(x), ag)) await cntMais(env, 'b1297_pessoa'); continue; }   /* B1297 */"])
a = "function dono952(x) { if (x && x.sl19) return x.fone ? 'ag' : 'eng';   /* B1219 */"
H.append([a, a + " if (x && x.pes1297) return 'ela';   /* B1297 */"])
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1297' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1297.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
