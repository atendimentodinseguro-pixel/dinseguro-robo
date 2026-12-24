#!/usr/bin/env python3
# Gera tools/deploy/publicar/b879.json e aplica em nuvem/worker.js
# B879 (engenheiro da nuvem 24/12, falha 3980) — FALHA FALSA da troca: a linha "PORT …: N contrato(s) · sem oferta (…)"
# virava falha só porque o motivo do C6, escrito pela própria nuvem, tem "não deu" ("o banco só ofereceu refin Flex e
# não deu a portabilidade Flex…"). É regra do banco. Só essa frase é ignorada, só nessa linha: qualquer outra palavra de
# falha na mesma linha (HTTP, falhou, recusou…) continua valendo. Só muda o que conta como falha. B879 = 0 desliga.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A = "if (typeof b872Nao === 'function' && b872Nao(env, t)) return '';   /* B872 */ "
B = A + "if (String((env && env.B879) || '1') !== '0' && /^PORT …\\S{1,8}: \\d+ contrato\\(s\\) · sem oferta \\(/.test(t)) return t.replace(/o banco só ofereceu refin Flex e não deu/g, 'o banco só ofereceu refin Flex');   /* B879: motivo de regra do C6 não é falha */ "
T = [[A, B]]
s = W.read_text(encoding='utf-8')
assert '/* B879' not in s, 'o worker já tem a B879'
for a, b in T:
    assert s.count(a) == 1
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / 'tools/deploy/publicar/b879.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
