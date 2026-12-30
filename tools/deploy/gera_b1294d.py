#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1294d.json (--json --publicar) e aplica em nuvem/worker.js
# B1294d — 31/12/1969 NO CAMPO DA DATA DE INÍCIO É CAMPO VAZIO
#
# A 1ª leitura de verdade (30/12 07:33) trouxe "começou em 12/1969" num benefício concedido em 03/2026: é assim que o Multicorban escreve a data que ele não tem. Agora vale como não achada.
# B1294 = 0 desliga tudo.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("&& +m[3] > 1950 ? m[1] + '/' + m[2] + '/' + m[3] : ''; };",
  "&& +m[3] > 1950 && !VAZ1294.test(m[1] + '/' + m[2] + '/' + m[3]) ? m[1] + '/' + m[2] + '/' + m[3] : ''; };")
h('const data1294 = v => {',
  'const VAZ1294 = /^(?:31\\/12\\/1969|01\\/01\\/1970|30\\/11\\/1999)$/;   /* é como o sistema escreve a data que ele não tem */\nconst data1294 = v => {')
h("const k = 'dib1294c:' + nb,",
  "const k = 'dib1294d:' + nb,")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'VAZ1294' not in s, 'o worker já tem a B1294D: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1294d.json' if '--publicar' in sys.argv else 'hunks-b1294d.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
