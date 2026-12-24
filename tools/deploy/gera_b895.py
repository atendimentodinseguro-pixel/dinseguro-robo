#!/usr/bin/env python3
# Gera tools/deploy/publicar/b895.json e aplica em nuvem/worker.js
# B895 (engenheiro 24/12, falha 4054): (1) a FACTA recusa com "Cliente fora das políticas de crédito" (plural) e a F2_RECUSA só tinha "fora da política":
#   não invalidez ia para o agente em vez do próximo banco (B234/B030). Invalidez continua indo para o agente, como hoje (B091 tem régua própria).
# (2) aviso de CANCELADA do C6 mandava "REFAZER em FACTA" para invalidez com menos de 60 anos, que a FACTA não faz.
# Nenhum texto novo a cliente. B895 = 0 desliga.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["const prox2 = libera2 && P.ficha && F2_RECUSA.test(msg) ? f2Prox(",
 "const prox2 = libera2 && P.ficha && (F2_RECUSA.test(msg) || (String(env.B895 || '1') !== '0' && !inval2 && /fora das pol[íi]ticas/i.test(msg))) /* B895 (engenheiro 24/12, falha 4054): a FACTA escreve no plural; não invalidez → próximo banco (B234). B895 = 0 desliga */ ? f2Prox("],
["P.banco === 'FACTA' ? 'C6' : P.banco === 'C6' ? 'FACTA' : 'outro banco pela regra';",
 "P.banco === 'FACTA' ? 'C6' : P.banco === 'C6' ? ((String(env.B895 || '1') !== '0' && F2_INVAL.includes(String(P.esp || '').padStart(2, '0')) && +P.idade > 0 && +P.idade < 60) ? 'outro banco da régua pela idade (invalidez com menos de 60 anos NÃO vai para a FACTA)' : 'FACTA') : 'outro banco pela regra';   /* B895 */"],
]
s = W.read_text(encoding='utf-8')
assert 'B895' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
(raiz / 'tools/deploy/publicar/b895.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
