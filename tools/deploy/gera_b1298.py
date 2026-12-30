# B1298: gera tools/deploy/publicar/b1298.json e aplica em nuvem/worker.js
import json
C = r"""/* B1298 (engenheiro 30/12, falha 5834, final 1059): a cliente mandou um áudio às 00:26, 52 s depois da nossa resposta, e ninguém foi chamado; o agente só viu 14 min depois, quando a sessão dele ia fechar. (a) A REDE 2 (cliente escreveu de novo e está há 4 min sem retorno) só valia das 8h às 21h, e o agente atende também de noite: agora vale a qualquer hora, com os mesmos limites (cliente escreveu há menos de 1 h, 1 vez por mensagem). (b) O freio 'mesmo assunto em 2 min' via todo arquivo ou áudio como a mesma fala, porque o motivo é sempre igual: o 2º em 2 min era descartado. Agora arquivo e áudio não caem nesse freio; a trava de 1 sessão por cliente continua. B1298 = 0 desliga; contadores b1298_noite e b1298_midia */
const b1298On = env => String((env && env.B1298) || '1') !== '0', MID1298 = /\bmandou \S+ \(foto\/arquivo\/áudio\)/;
"""
H = []
a = "function b883Fala(env, txt, motivo) {"
H.append([a, C + a])
a = "const fz883 = b883Fala(env, txt, motivo);"
H.append([a, "const mid1298 = b1298On(env) && MID1298.test(String(motivo || '')); const fz883 = mid1298 ? '_m' + ag : b883Fala(env, txt, motivo); if (mid1298) try { await cntMais(env, 'b1298_midia'); } catch (e) {}   /* B1298 */"])
a = "ag - tC7 < 60 * 60000 && hh7 >= 8 && hh7 < 21) {"
H.append([a, "ag - tC7 < 60 * 60000 && ((hh7 >= 8 && hh7 < 21) || b1298On(env))) {"])
a = "const min7 = Math.round((ag - tC7) / 60000);"
H.append([a, a + " if (hh7 < 8 || hh7 >= 21) try { await cntMais(env, 'b1298_noite'); } catch (e) {}   /* B1298 */"])
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1298' not in s
for a, b in H:
    # comentário /* */ no meio de linha é seguro
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1298.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
