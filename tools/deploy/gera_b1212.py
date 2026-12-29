#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1212.json (--json --publicar) e aplica em nuvem/worker.js
# B1212 — "O OUTRO LINK PODE DESCONSIDERAR" SÓ QUANDO O OUTRO LINK É DO MESMO PRODUTO
#
# Recado do agente de 29/12/2026 09:53 (final 5757): a cliente aceitou duas partes, o empréstimo novo e o aumento. O novo foi aprovado e o aviso mandou
# desconsiderar o outro link, que era o do aumento e ainda valia.
# B1212 = 0 desliga. Contador: b1212_outro.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("outra = ((r && r.data) || []).some(x => x.id !== p.id && x.stage === 'awaiting_formalization' && !outroBen1071(env, be, x) &&",
  "outra = ((r && r.data) || []).some(x => x.id !== p.id && x.stage === 'awaiting_formalization' && !outroBen1071(env, be, x) && !outroProd1212(env, p, x) &&")
h('const outroBen1071 =',
  '/* B1212 (recado do agente 29/12 09:53, final 5757): a cliente aceitou duas partes, o empréstimo novo e o aumento. O novo foi aprovado e o aviso disse "O outro link que te mandei pode desconsiderar", e o outro link era o do aumento, ainda valendo. A frase só sai quando o outro link é do MESMO produto (dois empréstimos novos, dois aumentos). B1212 = 0 desliga; contador b1212_outro */\nfunction outroProd1212(env, p, x) { try { if (String((env && env.B1212) || \'1\') === \'0\') return false; const a = cadProd854(p), b = cadProd854(x); if (!a || !b || a === b) return false; cntMais(env, \'b1212_outro\').catch(() => {}); return true; } catch (e) { return false; } }\nconst outroBen1071 =')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1212_outro' not in s, 'o worker já tem a B1212: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1212.json' if '--publicar' in sys.argv else 'hunks-b1212.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
