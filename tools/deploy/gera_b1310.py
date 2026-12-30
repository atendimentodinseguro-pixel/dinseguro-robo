#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1310.json (--json --publicar) e aplica em nuvem/worker.js
# B1310 — A PESSOA DA EQUIPE ESCREVEU PELO CELULAR: A NUVEM E O AGENTE CONTINUAM ATENDENDO
# Stefany 30/12/2026 08:20: "Quem colocou essa regra aí? Pode tirar." (a pausa de 12 h da B1277). B1310 = 0 volta a pausa.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function gente1277(env, f, conv, i) { try {',
  'async function gente1277(env, f, conv, i) { if (String((env && env.B1310) || \'1\') !== \'0\') return 0;   /* B1310 (Stefany 30/12 08:20, "Quem colocou essa regra aí? Pode tirar."): mensagem dela ou da equipe pelo celular não para mais a nuvem nem o agente; B1310 = 0 volta a pausa de 12 h */ try {')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'env.B1310' not in s, 'o worker já tem a B1310'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1310.json' if '--publicar' in sys.argv else 'hunks-b1310.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
