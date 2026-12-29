#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1291.json (--json --publicar) e aplica em nuvem/worker.js
# B1291 — QUEM PEDIU CANCELAMENTO SEGUE RECEBENDO A CONTAGEM DOS 90 DIAS TAMBÉM PELO WHATSAPP WEB
#
# Regra da Stefany de 28/12 08:14: "quem pediu cancelamento pode seguir recebendo normal. Porque às vezes a pessoa muda de ideia".
# A trava da B962 segurava a contagem e o "chegou o dia" na fila do WhatsApp Web. Agora as duas passam; o resto do automático segue retido.
# B1291 = 0 volta ao de antes.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function wa962(env, W) {',
  '/* B1291 (auditoria 29/12/2026; regra da Stefany de 28/12 08:14: "quem pediu cancelamento pode seguir recebendo normal. Porque às vezes a pessoa muda de ideia"): esta trava segurava também a contagem dos 90 dias e o "chegou o dia" de quem tem cancelamento aberto; a mensagem ficava 12 h parada na fila e se perdia (final 3017, 29/12: R$ 24 mil, dia 04/01). Agora as duas passam; o resto do automático segue retido. B1291 = 0 volta ao de antes; contador b1291_passa */\nconst passa1291 = (env, x) => String((env && env.B1291) || \'1\') !== \'0\' && (/^(PRE90|D91X)_/.test(String((x && x.h) || \'\')) || (/^DESBWA_/.test(String((x && x.h) || \'\')) && /Chegou o dia!/.test(String((x && x.texto) || \'\'))));\nasync function wa962(env, W) {')
h('const C = W.filter(x => x && !/^(AGWA_|AVN_)/.test(String(x.h)) && so2(x.fone).length >= 8);',
  'const C = W.filter(x => x && !/^(AGWA_|AVN_)/.test(String(x.h)) && !passa1291(env, x) && so2(x.fone).length >= 8);')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'passa1291' not in s, 'o worker já tem a B1291: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1291.json' if '--publicar' in sys.argv else 'hunks-b1291.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
