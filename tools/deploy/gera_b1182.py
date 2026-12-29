#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1182.json (ou publicar/b1182.json com --publicar) e aplica em nuvem/worker.js
# B1182 — RODÍZIO DAS LEITURAS DO NEW CORBAN NO ACOMPANHAMENTO DAS PROPOSTAS
#
# De onde veio (plantão do engenheiro 28/12 16h): a cota de leitura do New Corban zerou às 15:54 (também em 28/12 às 9h e em 27/12 às 18h). O
# acompanhamento lia a ficha e as observações de 200 propostas a cada 5 minutos (~4.800 leituras por hora, 45% da cota de 10.000).
# Agora as 30 mais novas e as do giro são lidas em toda volta e as do meio em 3 grupos, 1 por volta (15 minutos).
# B1182 = 0 desliga.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

T = [
  [r"""async function evoLista844(env, F, ag, kq, kp) {""", r"""/* B1182 (plantão 28/12, cota de leitura do New Corban zerada às 15:54; também em 28/12 9h e 27/12 18h): com a fila, a evolução lia a ficha e as observações das 200 propostas a cada 5 min (~4.800 leituras por hora, 45% da cota de 10.000). Agora as 30 mais novas e as do giro (da 151ª em diante) são lidas em toda volta e as do meio em 3 grupos, 1 por volta (15 min). B1182 = 0 desliga */
function evoGrupo1182(env, C, vez) { if (String((env && env.B1182) || '1') === '0' || C.length <= 60) return C.slice(); return C.filter((id, i) => i < 30 || i >= 150 || (+id || 0) % 3 === vez % 3); }
async function evoLista844(env, F, ag, kq, kp) {"""],
  [r"""const lote = env.FILA ? C.slice() : C.slice(pos, pos + 8);""", r"""const vez1182 = +(await kq('evo_vez1182')) || 0; if (env.FILA) await kp('evo_vez1182', (vez1182 + 1) % 3, 86400000); const lote = env.FILA ? evoGrupo1182(env, C, vez1182) : C.slice(pos, pos + 8);   /* B1182 */"""],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'evoGrupo1182' not in s, 'o worker já tem a B1182 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1182.json' if '--publicar' in sys.argv else 'hunks-b1182.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
