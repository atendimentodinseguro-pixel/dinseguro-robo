#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1294e.json (--json --publicar) e aplica em nuvem/worker.js
# B1294e — O 31/12/1969 QUE JÁ TINHA FICADO GUARDADO NA FICHA TAMBÉM É CAMPO VAZIO
#
# Entre 07:29 e 07:35 de 30/12, a B1294c gravou "31/12/1969" na ficha de 5 links do aumento. A B1294d passou a recusar essa data na leitura, mas a ficha já gravada valia sozinha: a nuvem achava que o benefício tinha começado em 1969 e continuaria cobrando um link com valor maior que o certo. Agora a ficha com essa data é lida de novo.
# B1294 = 0 desliga tudo.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("if (F.dib) return F.dib; const c = String(cpf || '')",
  "if (F.dib && !VAZ1294.test(F.dib)) return F.dib; const c = String(cpf || '')")

def main():
    s = W.read_text(encoding='utf-8')
    assert '!VAZ1294.test(F.dib)' not in s, 'o worker já tem a B1294E: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1294e.json' if '--publicar' in sys.argv else 'hunks-b1294e.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
