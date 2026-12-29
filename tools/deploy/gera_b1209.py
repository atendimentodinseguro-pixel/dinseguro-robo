#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1209.json (--json --publicar) e aplica em nuvem/worker.js
# B1209 — "QUERO PORTABILIDADE" NÃO É ACEITE DO EMPRÉSTIMO NOVO
#
# De onde veio (plantão de 29/12 9h, falha 5373, final 3121): depois da simulação do empréstimo novo o cliente escreveu "Quero portabilidade". O aceite valia
# para "quero" + até 25 letras: a nuvem digitou e mandou o link do empréstimo novo. O mesmo valia para "Quero cancelar", "Quero cartão", "ok, pode ligar".
#
# O que faz: fala que cita outro produto, cancelamento ou pedido de conversa não é aceite; vai ao agente. "Quero", "sim", "1", "aceito" e escolha da oferta
# completa continuam iguais. B1209 = 0 desliga. Contador: b1209_outro.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("  if (r === 'ignora') { await io.L('F2: mensagem pronta do anúncio → não é resposta'); return true; }",
  '  /* B1209 (plantão 29/12, falha 5373, final 3121): depois da simulação do empréstimo novo o cliente escreveu \'Quero portabilidade\'; a leitura do aceite vale para \'quero\' + até 25 letras, então a nuvem respondeu \'já estou fazendo a sua proposta\', digitou e mandou o link do empréstimo novo. O mesmo valia para \'Quero cancelar\', \'Quero cartão\', \'ok, pode ligar\'. Agora, fala que cita outro produto, cancelamento ou pedido de conversa não é aceite: vai ao agente. Escolha da oferta completa (lida antes) e números continuam iguais. B1209 = 0 desliga; contador b1209_outro */\n  if (r === \'aceite\' && !ofR9 && String((env && env.B1209) || \'1\') !== \'0\' && OUTRO1209.test(String(txt || \'\'))) { if (!(await f2Troca(env, P, P.st, \'gente\'))) return false; try { await cntMais(env, \'b1209_outro\'); } catch (e) {} await f2Log(env, P, \'B1209: "\' + String(txt).trim().slice(0, 30) + \'" fala de outra coisa, não é aceite do empréstimo novo → NÃO digitei, agente chamado\'); await io.aviso(); await f2Gente(env, P, \'respondeu à \' + f2SimTx(P) + \' com "\' + String(txt).trim().slice(0, 60) + \'": NÃO é aceite do empréstimo novo. A nuvem NÃO digitou nada. Responda ao que ele pediu; só peça DIGITAR se ele disser claramente que quer o empréstimo novo\'); return true; }\n  if (r === \'ignora\') { await io.L(\'F2: mensagem pronta do anúncio → não é resposta\'); return true; }')
h('async function f2Resposta(env, P, txt, io) {',
  'const OUTRO1209 = /portabilidade|\\bportar\\b|\\btroc(?:a|as|ar)\\b|\\brefin|\\brenova|cart[ãa]o|\\bfgts\\b|\\bclt\\b|\\bcancel|\\bdesist|\\bsair\\b|\\bfalar\\b|atendente|\\bligar\\b|\\bliga[çc]/i;   /* B1209 */\nasync function f2Resposta(env, P, txt, io) {')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1209_outro' not in s, 'o worker já tem a B1209: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1209.json' if '--publicar' in sys.argv else 'hunks-b1209.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
