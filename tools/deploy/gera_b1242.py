#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1242.json (--json --publicar) e aplica em nuvem/worker.js
# B1242 — ALARME FALSO: "A SUA ASSINATURA JÁ ENTROU, NÃO PRECISA ABRIR LINK"
#
# Visto em 29/12/2026 (falha 5544, final 1095): o agente avisou que a assinatura do aumento já tinha entrado e que não precisava abrir o link de novo, e o vigia (B829) o acusou de mandar não assinar.
#
# Agora o vigia reconhece a frase também quando há o produto e o valor no meio. Com negação ("ainda não entrou") continua acusando.
#
# B1242 = 0 volta ao de antes.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('return /\\bdeu certo\\b|\\bassinatura (ja )?(entrou|',
  'if (String((env && env.B1242) || \'1\') !== \'0\' && /\\bassinatura (d[oae]s? |que )[^.!?\\n]{0,60}?\\bja (entrou|consta|chegou|foi (feita|concluida|confirmada|registrada|recebida)|esta (feita|concluida|confirmada|registrada))\\b/.test(n.replace(/(\\d)[.,](?=\\d)/g, \'$1\'))) return true;   /* B1242 (plantão 29/12, falha 5544, final 1095): "a sua assinatura do aumento, de *R$ 2.415,05*, já entrou no banco. Não precisa abrir link nem assinar de novo" foi acusada de mandar não abrir o link; a frase só era reconhecida com "assinatura" colada em "entrou". Com negação continua acusando. B1242 = 0 desliga */ return /\\bdeu certo\\b|\\bassinatura (ja )?(entrou|')
h('b880Fez(env, n)) && !/\\bnao (assinou|concluiu|confirmou)\\b/.test(n) ? n.replace(',
  "b880Fez(env, n)) && !/\\bnao (assinou|concluiu|confirmou)\\b/.test(n) ? (String((env && env.B1242) || '1') !== '0' ? n.replace(/\\bnao precisa (abrir|clicar)( n?o| nesse| esse| este| neste)? link nem assinar (de novo|novamente|outra vez)\\b/g, ' ') : n).replace(")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'B1242 = 0 desliga' not in s, 'o worker já tem a B1242: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1242.json' if '--publicar' in sys.argv else 'hunks-b1242.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
