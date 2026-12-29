#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1198.json (ou publicar/b1198.json com --publicar) e aplica em nuvem/worker.js
# B1198 — CONTAGEM DOS 90 DIAS: DIAS CORRIDOS PARA O CLIENTE, E "CHEGOU O DIA" SÓ NO DIA
#
# Stefany, 29/12/2026 08:52, com 4 fotos da conversa de uma cliente: "não quero que conte dias úteis, conta dia normal para o cliente, porque o cliente
# não sabe nem o que é útil… se falta 5 dias úteis e são 7 dias, faltam 7 dias"; "falou que chegou o dia dela no domingo, errou… e o dia era dia 29";
# "começar o cliente aí avisando 5 dias úteis antes, mas fazer o cálculo da quantidade de dias certos que falta e não errar a mensagem".
#
# De onde saiu o "chegou o dia" no domingo: a regra D91_CEDO (B716, 20/12) mandava a mensagem do dia assim que o C6 virava AVERBE JÁ, até 3 dias antes da
# data. No domingo 27/12 o C6 dela virou AVERBE JÁ; a nuvem mandou "chegou o dia" (27/12), o lembrete (28/12) e, no dia certo, "chegou o dia" de novo.
#
# O que faz: (1) a mensagem do dia só sai no dia (D91_CEDO = 1 volta ao de antes); (2) as mensagens da contagem dizem os dias corridos que faltam; elas
# continuam começando 5 dias úteis antes e saindo só em dia útil; (3) o resumo das 19h da Stefany também fala em dias corridos. B1198 = 0 desliga (2) e (3).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b, n=1): T.append([a, b])

h("const PRE90_TX = (n, nm, vl, dt) => { const V = vl ? ' de *R$ ' + brl2(vl) + '*' : ''; if (n === 5)",
  "/* B1198 (Stefany 29/12 08:52 'conta dia normal para o cliente, porque o cliente não sabe nem o que é útil'): c = dias corridos que faltam; sem c, o texto de antes. B1198 = 0 desliga */\n"
  "const b1198On = env => String((env && env.B1198) || '1') !== '0', corr1198 = (env, t, hoje) => b1198On(env) && t > hoje ? Math.round((t - hoje) / 864e5) : 0;\n"
  "const PRE90_TX = (n, nm, vl, dt, c) => { const Z = c > 0 ? (c === 1 ? '1 dia' : c + ' dias') : n + ' dias úteis'; const V = vl ? ' de *R$ ' + brl2(vl) + '*' : ''; if (n === 5)")
h("faltam só *5 dias úteis* para o seu benefício completar", "faltam só *' + Z + '* para o seu benefício completar")
h("\\n\\nFaltam *4 dias úteis* para o dia *' + dt + '* 📅'", "\\n\\nFaltam *' + Z + '* para o dia *' + dt + '* 📅'")
h("+ 'altam *3 dias úteis* para o dia *' + dt", "+ 'altam *' + Z + '* para o dia *' + dt")
h("+ '! Faltam *2 dias úteis* 🙌", "+ '! Faltam *' + Z + '* 🙌")
h("let tx = PRE90_TX(fal, nm, vl, dt); if (fal === 1 && t - hoje > 864e5 && String(env.B877 || '1') !== '0') tx = PRE90_TX1(nm, vl, dt, new Date(t + 15 * 3600000).getUTCDay()) || tx; if (!tx) continue;\n      let c = null",
  "let tx = PRE90_TX(fal, nm, vl, dt, corr1198(env, t, hoje)); if (fal === 1 && t - hoje > 864e5 && String(env.B877 || '1') !== '0') tx = PRE90_TX1(nm, vl, dt, new Date(t + 15 * 3600000).getUTCDay()) || tx; if (!tx) continue;\n      let c = null")
h("let tx = PRE90_TX(fal, nm, vl, dt); if (fal === 1 && t - hoje > 864e5 && String(env.B877 || '1') !== '0') tx = PRE90_TX1(nm, vl, dt, new Date(t + 15 * 3600000).getUTCDay()) || tx;   /* B877",
  "let tx = PRE90_TX(fal, nm, vl, dt, corr1198(env, t, hoje)); if (fal === 1 && t - hoje > 864e5 && String(env.B877 || '1') !== '0') tx = PRE90_TX1(nm, vl, dt, new Date(t + 15 * 3600000).getUTCDay()) || tx;   /* B877")
h("nm, fal, dt, vl, k: S.length,", "nm, fal, ...(corr1198(env, t, hoje) ? { c: corr1198(env, t, hoje) } : {}), dt, vl, k: S.length,")
h("(m.fal === 1 ? 'falta 1 dia útil' : 'faltam ' + m.fal + ' dias úteis')", "(m.c ? (m.c === 1 ? 'falta 1 dia' : 'faltam ' + m.c + ' dias') : m.fal === 1 ? 'falta 1 dia útil' : 'faltam ' + m.fal + ' dias úteis')")
h("if (hoje < t0716) { if (String(env.D91_CEDO || '1') === '0' ||", "if (hoje < t0716) { if (String(env.D91_CEDO || '0') === '0' /* B1198: a mensagem do dia só sai no dia */ ||")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1198On' not in s, 'o worker já tem a B1198 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1198.json' if '--publicar' in sys.argv else 'hunks-b1198.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
