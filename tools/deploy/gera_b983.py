#!/usr/bin/env python3
# Gera tools/deploy/hunks-b983.json (ou publicar/b983.json com --publicar) e aplica em nuvem/worker.js
# B983 — "NÃO PEDIU PARA CANCELAR" NÃO É PEDIDO DE CANCELAMENTO; SÓ CONTA ERRADA VOLTA AO AGENTE PARA CANCELAR NO C6
#
# De onde veio: 26/12/2026, 10:06, visto na lista logo depois de publicar a B977. A nota "parar os toques do link… Ele não pediu para cancelar a
# proposta C6" foi lida pela B962 como pedido de cancelamento e saiu da lista como "vence sozinha". Com a B977 seria pior: por ter a palavra "link",
# o agente receberia a ordem de cancelar no C6 uma proposta que o cliente quer manter.
#
# O que faz:
#  (a) "não pediu para cancelar", "não quer cancelar", "não é para cancelar", "sem pedido de cancelamento" não contam como pedido (B962);
#  (b) o pedido que volta ao agente com o comando da B977 precisa falar de conta errada ou de poupança; "link" ou "refazer" sozinhos não bastam;
#  (c) o texto ao agente diz primeiro: motivo que não é a conta → não cancelar, vence sozinha; conta errada → o comando.
# Nenhum texto a cliente. Chave B983 = 0 volta ao que era.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

NOVO = r"""/* B983 (26/12/2026 10:06, visto na lista): 'Ele não pediu para cancelar a proposta' era lido como pedido de cancelamento e saía da lista; com a B977, por ter 'link' no texto, o agente receberia a ordem de cancelar uma proposta boa. B983 = 0 volta ao que era */
let B983_ON = true; const b983On = env => String((env && env.B983) || '1') !== '0', NEG983 = /\b(?:NAO|NUNCA|NEM)\s+(?:PEDIU|PEDIRAM|PEDE|QUER|QUIS|QUERIA|DESEJA|PRETENDE|MANDOU|FALOU|E|ERA|FOI|HOUVE|TEM|HA)\s+(?:(?:PARA|PRA|EM|O|A|DE|DO|DA|UM|NENHUM|PEDIDO|CASO|MAIS)\s+){0,4}(?:CANCEL|ENCERR|ANUL)\w*|\bSEM\s+(?:PEDIDO|INTENCAO|VONTADE)\s+(?:DE\s+)?(?:CANCEL|ENCERR|ANUL)\w*/g, neg983 = t => B983_ON ? t.replace(NEG983, ' ') : t, CONTA983 = /\bCONTA\b[^.;]{0,40}\b(?:ERRAD|TROCAD|CERTA|DIFERENTE|ALEATORIA|DEL[EA]\b)|\b(?:OUTRA|NOVA) CONTA\b|\b(?:TROCAR|MUDAR|CORRIGIR|ACERTAR|ALTERAR)\b[^.;]{0,30}\bCONTA\b|\bPOUPANCA\b/;
"""

T = [
  ["const canc962 = x => {", NOVO + "const canc962 = x => {"],
  ["const t = sa936(x.tx).replace(NEG962, ' ').replace(/(^|[.;?]\\s*)SE (?!CANCELA)[^.;]*/g, '$1');", "const t = neg983(sa936(x.tx).replace(NEG962, ' ')).replace(/(^|[.;?]\\s*)SE (?!CANCELA)[^.;]*/g, '$1');"],
  [".test(sa936(s).replace(NEG962, ' '))).map(R));", ".test(neg983(sa936(s).replace(NEG962, ' ')))).map(R));"],
  ["{ B962_ON = b962On(env); if (!B962_ON) return A;", "{ B962_ON = b962On(env); B983_ON = b983On(env); if (!B962_ON) return A;"],
  ["return L.length && /\\bCONTA\\b|\\bPOUPANCA\\b|\\bREFAZER\\b|\\bREDIGIT|\\bLINK\\b/.test(sa936(x.tx)) ? L : null; };", "return L.length && (B983_ON ? CONTA983 : /\\bCONTA\\b|\\bPOUPANCA\\b|\\bREFAZER\\b|\\bREDIGIT|\\bLINK\\b/).test(sa936(x.tx)) ? L : null; };"],
  ["x.tx = 'cancelar no C6 a proposta SEM assinatura e com a conta errada: PEDIDO À NUVEM: CANCELAR C6 ' + v977.join(' ') + ' CONTA ERRADA (se for da troca: AJUSTAR DADOS conta=…). Depois, o link da certa';", "x.tx = B983_ON ? 'C6 SEM assinatura. O motivo não é a conta → não cancele, vence sozinha. CONTA ERRADA → PEDIDO À NUVEM: CANCELAR C6 ' + v977.join(' ') + ' CONTA ERRADA (da troca: AJUSTAR DADOS conta=…) e, depois, o link da certa' : 'cancelar no C6 a proposta SEM assinatura e com a conta errada: PEDIDO À NUVEM: CANCELAR C6 ' + v977.join(' ') + ' CONTA ERRADA (se for da troca: AJUSTAR DADOS conta=…). Depois, o link da certa';"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'NEG983' not in s, 'o worker já tem a B983 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b983.json' if '--publicar' in sys.argv else 'hunks-b983.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
