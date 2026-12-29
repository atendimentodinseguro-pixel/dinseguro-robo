#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1206.json (--json --publicar) e aplica em nuvem/worker.js
# B1206 — DOCUMENTO QUE O ROBÔ JÁ ANEXOU SAI DA FILA
#
# De onde veio (plantão de 29/12 8h, falhas 5310, 5333 e 5334, final 1929): o pedido de anexar nasceu 2 minutos antes de a proposta entrar na fila automática
# e o robô anexou depois. Só valia a hora do pedido: a proposta ficava 48 horas na fila e cada foto nova chamava o agente de novo.
#
# O que faz: vale também a hora em que o robô anexou. O banco pediu de novo depois disso = entrada mais nova na fila = continua. B1206 = 0 desliga; usa o
# contador b890_sai.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('Math.max(+x.t || 0, +x.t0 || 0) >= (+it.t || 0) && (',
  '(Math.max(+x.t || 0, +x.t0 || 0) >= (+it.t || 0) || (!off1206 && +x.rb === 2 && (+x.tRb || 0) >= (+it.t || 0))) && (')
h('function docQuerSai890(P, it) {',
  '/* B1206 (plantão 29/12, falhas 5310, 5333 e 5334, final 1929): o pedido de anexar nasceu 2 min ANTES de a proposta entrar na fila automática e o robô anexou DEPOIS; só valia a hora do pedido, a proposta ficava 48 h na fila e cada foto nova chamava o agente de novo. Agora vale também a hora em que o robô anexou (tRb). Banco que pediu documento de novo depois disso = entrada mais nova na fila = continua. B1206 = 0 desliga; usa o contador b890_sai */\nfunction docQuerSai890(P, it, off1206) {')
h('if (P890 && docQuerSai890(P890, it)) {',
  "if (P890 && docQuerSai890(P890, it, String((env && env.B1206) || '1') === '0')) {")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'off1206' not in s, 'o worker já tem a B1206: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1206.json' if '--publicar' in sys.argv else 'hunks-b1206.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
