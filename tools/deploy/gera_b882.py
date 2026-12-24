#!/usr/bin/env python3
# Gera tools/deploy/publicar/b882.json e aplica em nuvem/worker.js
# B882 (engenheiro 24/12, falha 3983): "AUMENTO: agente chamado: … o cliente escreveu: "Não consegui…" virava falha pela
# palavra do CLIENTE, com o agente já chamado. O filtro de falhas agora ignora só a fala do cliente nessa linha.
# Só muda o registro de falhas: nenhum texto a cliente. B882 = 0 desliga.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A = "if (typeof b872Nao === 'function' && b872Nao(env, t)) return '';   /* B872 */"
B = A + r""" if (String((env && env.B882) || '1') !== '0' && /^\S{1,8} AUMENTO: agente chamado: /.test(t)) return t.replace(/((?:cliente|e) (?:escreveu|respondeu)|tinha escrito outra coisa): ?"[\s\S]*$|(cliente respondeu) "[\s\S]*$/, '$1$2');   /* B882: a fala do cliente não é falha da nuvem */"""
s = W.read_text(encoding='utf-8')
assert '/* B882' not in s, 'o worker já tem a B882'
assert s.count(A) == 1
if '--json' in sys.argv:
    W.write_text(s.replace(A, B), encoding='utf-8')
    (raiz / 'tools/deploy/publicar/b882.json').write_text(json.dumps([[A, B]], ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
