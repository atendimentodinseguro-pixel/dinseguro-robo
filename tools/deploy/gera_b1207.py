#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1207.json (--json --publicar) e aplica em nuvem/worker.js
# B1207 — TROCA SIMULADA SEM OFERTA NÃO É NEGÓCIO EM ANDAMENTO
#
# De onde veio (plantão de 29/12 8h, falha 5348, final 8528): "sem_previa" quer dizer que a conta da troca foi feita e nenhum contrato teve oferta. Contava
# como "troca em andamento" e o "sem margem" não saía: o cliente ficava sem resposta.
#
# O que faz: libera quando o cliente não aceitou nada e não há operação. Proposta viva no New Corban continua segurando. B1207 = 0 desliga. Contador:
# b1207_livre.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("const J = r && r.v ? JSON.parse(r.v) : null; if (J && !['erro', 'fim', 'cancelado'].includes(String(J.estado || '')) && ag - (+J.t0 || 0) < 5 * 864e5) return 'troca em andamento (' + J.estado + ')'; }",
  "const J = r && r.v ? JSON.parse(r.v) : null; /* B1207 (plantão 29/12, falha 5348, final 8528): 'sem_previa' = a conta da troca foi feita e NENHUM contrato teve oferta; contava como 'troca em andamento' e o sem margem não saía. Só libera quando o cliente não aceitou nada e não há operação; a proposta viva no New Corban é conferida logo abaixo. B1207 = 0 desliga; contador b1207_livre */ const sp1207 = !!J && String((env && env.B1207) || '1') !== '0' && String(J.estado || '') === 'sem_previa' && !J.aceite && !(J.ops || []).length; if (sp1207) { try { await cntMais(env, 'b1207_livre'); } catch (e) {} } if (J && !sp1207 && !['erro', 'fim', 'cancelado'].includes(String(J.estado || '')) && ag - (+J.t0 || 0) < 5 * 864e5) return 'troca em andamento (' + J.estado + ')'; }")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1207_livre' not in s, 'o worker já tem a B1207: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1207.json' if '--publicar' in sys.argv else 'hunks-b1207.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
