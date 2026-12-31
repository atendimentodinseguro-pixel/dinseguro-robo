# gera tools/deploy/publicar/b1399.json (B1399) e aplica no nuvem/worker.js
import json
T = [
 ["  if ((C.st === 'of' || (C.st === 'agente' && C.dig && !C.dadosRec)) && String(env.CLT_CPFRE || '1') !== '0') {",
  "  if (['noite', 'cons', 'c6'].includes(C.st) && C.cpf && String(env.B1399 || '1') !== '0') { const cpfN = typeof cpfSolto === 'function' ? cpfSolto(tx) : ''; if (cpfN && cpfN !== C.cpf) { const V = C; C = { fone: V.fone, fEnvio: V.fEnvio, sid: V.sid, conv: V.conv, nome: V.nome, nm: V.nm, st: 'cpf', t0: Date.now(), tCpf: Date.now() }; if (V.bm) { C.bm = 1; C.h = V.h; } await cntMais(env, 'b1399_cpf'); await cltLog(env, C, 'B1399: CPF diferente com a consulta do outro CPF marcada ou em andamento → vale o novo, nova consulta'); } }   /* B1399 (engenheiro 31/12, falha 6304, final 7021): mandou outro CPF enquanto a consulta esperava o Dataprev (ou já corria) e a nuvem seguiu com o antigo; é o mesmo que a CLT_AGPRESO e a CLT_CPFRE já fazem nos outros passos. B1399 = 0 desliga */\n  if ((C.st === 'of' || (C.st === 'agente' && C.dig && !C.dadosRec)) && String(env.CLT_CPFRE || '1') !== '0') {"],
]
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
for v, n in T:
    assert s.count(v) == 1, (s.count(v), v[:80]); s = s.replace(v, n)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1399.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
