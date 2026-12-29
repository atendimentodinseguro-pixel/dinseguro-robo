#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1251b.json (--json --publicar) e aplica em nuvem/worker.js
# B1251b — A CIP PEDIU PARA REFAZER: OS MESMOS DADOS DE VERDADE
#
# 29/12 15:38, 2º cliente refeito (final 4893): em 28/12 as duas trocas do BMG tinham passado no C6; em 29/12 chegou o extrato dele, a nuvem refez a conta com a taxa do extrato, o teto da ponderada caiu
# de 1,57% para 1,54% e nenhuma tabela coube. A Stefany mandou refazer "com os mesmos dados" (29/12 14:35).
#
# Agora, quando a CIP pede para refazer, vale o saldo que já tinha sido digitado na proposta que caiu, mesmo com extrato novo guardado. Na retenção e nas trocas comuns nada muda.
# B1251 = 0 desliga tudo.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('for (const y of itens) if (+y.ct.outstanding_balance > 0 && !tem.has(portCtK(y.ct.number))) { sr[portCtK(y.ct.number)] = +y.ct.outstanding_balance;',
  'for (const y of itens) if (+y.ct.outstanding_balance > 0 && (cip50 /* B1251b: a CIP pediu para refazer = os mesmos dados, mesmo com extrato novo guardado */ || !tem.has(portCtK(y.ct.number)))) { sr[portCtK(y.ct.number)] = +y.ct.outstanding_balance;')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'B1251b' not in s, 'o worker já tem a B1251B: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1251b.json' if '--publicar' in sys.argv else 'hunks-b1251b.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
