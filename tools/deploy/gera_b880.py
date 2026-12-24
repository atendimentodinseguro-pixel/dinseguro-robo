#!/usr/bin/env python3
# Gera tools/deploy/publicar/b880.json e aplica em nuvem/worker.js
# B880 (plantão do engenheiro 24/12, falha 3981) — ALARME FALSO da B829, 3ª vez da mesma família:
#  (1) o agente confirmou a assinatura ("deu certo! … a sua assinatura já entrou no banco. Não precisa abrir o link de novo")
#      e a nuvem acusou "mandou não abrir o link" + chamou o agente para RETOMAR A VENDA. A guarda B829_FP (a) só valia com
#      "sucesso / sua parte está feita / já assinou|concluiu|confirmou" na mensagem. Agora vale também quando a própria
#      mensagem diz que a assinatura entrou / deu certo / a proposta está assinada (b880Fez). Sem "de novo" continua acusando;
#      com negação ("não deu certo", "ainda não entrou"…) continua acusando.
#  (2) registro falso "AUMENTO: ASSINOU … · etiqueta 05 D não" com a etiqueta posta: a zrApi devolve o texto 'ok' e o aumEtq
#      esperava um objeto (mesmo defeito que a B866 consertou na 01 D). Agora diz "ok" ou "não (<motivo>)".
# Só muda alarme e registro: nenhum texto a cliente, nada muda em quem recebe mensagem. B880 = 0 desliga as duas partes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A1 = "function b829Fp(env, tx, nota) { if (String(env.B829_FP || '1') === '0') return tx; let n = b829N(tx);"
B1 = ("/* B880 (plantão 24/12, falha 3981): a mensagem do agente diz que a assinatura JÁ aconteceu → \"não precisa abrir o link de novo\" não é desaconselhar. B880 = 0 desliga */\n"
      "function b880Fez(env, n) { if (String((env && env.B880) || '1') === '0') return false; n = String(n || ''); "
      "if (/\\bnao (deu certo|entrou|consta|apareceu|chegou|foi (assinad|concluid|confirmad|registrad|feit)|esta (assinad|concluid|confirmad|registrad|feit))|\\bainda nao (assinou|concluiu|confirmou|entrou|consta|apareceu|chegou|foi|esta|deu)\\b/.test(n)) return false; "
      "return /\\bdeu certo\\b|\\bassinatura (ja )?(entrou|consta|chegou|apareceu|confirmada|concluida|registrada|feita|foi (feita|concluida|confirmada|registrada|recebida)|esta (feita|concluida|confirmada|registrada))\\b|\\b(proposta|pre-proposta|contrato) (ja )?(esta |foi )?(assinad[oa]|concluid[oa])\\b|\\bja esta (assinad[oa]|concluid[oa])\\b/.test(n); }\n"
      + A1)
A2 = "return /\\b(sucesso|sua parte (ja )?esta feita|(ja|voce) (assinou|concluiu|confirmou))\\b/.test(n) && !/\\bnao (assinou|concluiu|confirmou)\\b/.test(n) ? n.replace("
B2 = "return (/\\b(sucesso|sua parte (ja )?esta feita|(ja|voce) (assinou|concluiu|confirmou))\\b/.test(n) || b880Fez(env, n)) && !/\\bnao (assinou|concluiu|confirmou)\\b/.test(n) ? n.replace("
A3 = "labels_to_add: add || [], labels_to_remove: [] }, aumQuem(A)); return r && r.http >= 200 && r.http < 300 ? 'ok' : 'não'; } catch (e) { return 'erro'; } }"
B3 = "labels_to_add: add || [], labels_to_remove: [] }, aumQuem(A)); if (String(env.B880 || '1') !== '0') return r === 'ok' || (r && r.http >= 200 && r.http < 300) ? 'ok' : 'não (' + String((r && r.http) || r || '').slice(0, 40) + ')';   /* B880: a zrApi devolve o texto 'ok' (ou o erro), não um objeto — o registro dizia 'etiqueta 05 D não' com a etiqueta posta */ return r && r.http >= 200 && r.http < 300 ? 'ok' : 'não'; } catch (e) { return 'erro'; } }"
T = [[A1, B1], [A2, B2], [A3, B3]]
s = W.read_text(encoding='utf-8')
assert '/* B880' not in s, 'o worker já tem a B880'
for a, b in T:
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / 'tools/deploy/publicar/b880.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
