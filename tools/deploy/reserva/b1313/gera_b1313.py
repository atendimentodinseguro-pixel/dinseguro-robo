#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1313.json (--json --publicar) e aplica em nuvem/worker.js
# B1313 — QUEM JÁ ASSINOU A TROCA NÃO RECEBE "AINDA TEM INTERESSE NA SIMULAÇÃO?"
#
# Visto em 30/12 (recado do agente das 08:25): a mensagem do prazo da portabilidade (B1217) tem o valor e a frase "pode liberar o meu saldo". A palavra "liberar" fazia a B928 achar que era oferta nova, e o follow-up da manhã saía para quem já tinha assinado. (a) "Liberar o saldo" não conta mais como oferta. (b) A mensagem com o link do banco também não conta: é a proposta que ele já assinou.
# B1313 = 0 desliga. Contador: b1313_fechou.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('const oferta928 = tx => /R\\$\\s*\\*?\\s*\\d/.test(tx) && (',
  "/* B1313 (auditoria 30/12, recado do agente das 08:25): quem já tinha assinado a troca recebia no follow-up da manhã 'ainda tem interesse na simulação que te mandei?'. A mensagem do prazo da portabilidade (B1217) tem o valor e a frase 'pode liberar o meu saldo', e a palavra liberar fazia a B928 achar que era oferta nova. (a) 'Liberar o saldo' não conta mais como oferta. (b) A mensagem que leva o link do banco também não: é a proposta que ele já assinou, e às vezes sai mais de 10 min depois de a proposta nascer; link ainda sem assinatura segue pelo toque do link. B1313 = 0 desliga; contador b1313_fechou */ let B1313_ON = true; const SALDO1313 = /\\b(?:liberar|libera[çc][ãa]o\\s+d[oe])\\s+(?:[oa]\\s+)?(?:(?:meu|seu|teu)\\s+)?saldo\\b/gi, LINK1313 = /https?:\\/\\/(?!cdn\\.jsdelivr\\.net|s3\\.)[^\\s]{6,}/i; const oferta928 = tx => ofe928(B1313_ON ? String(tx == null ? '' : tx).replace(SALDO1313, ' ') : tx), ofe928 = tx => /R\\$\\s*\\*?\\s*\\d/.test(tx) && (")
h('async function fechou928(env, o) { const P = o.P || {}, ag = o.ag;',
  "async function fechou928(env, o) { B1313_ON = String((env && env.B1313) || '1') !== '0'; let lk13 = 0; const P = o.P || {}, ag = o.ag;")
h('if (oferta928(f2TxtMsg(m))) tOf = Math.max(tOf, Date.parse(m.createdAt) || 0); }',
  'if (oferta928(f2TxtMsg(m))) { if (B1313_ON && LINK1313.test(f2TxtMsg(m))) lk13 = Math.max(lk13, Date.parse(m.createdAt) || 0); else tOf = Math.max(tOf, Date.parse(m.createdAt) || 0); } }')
h("if (tOf > F[0].tc + 600000) return { oferta: 1, tx: y.bn + ' ' + y.como };",
  "if (tOf > F[0].tc + 600000) return { oferta: 1, tx: y.bn + ' ' + y.como }; if (lk13 > F[0].tc + 600000) { try { await cntMais(env, 'b1313_fechou'); } catch (e) {} }")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'let B1313_ON = true' not in s, 'o worker já tem a B1313: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1313.json' if '--publicar' in sys.argv else 'hunks-b1313.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
