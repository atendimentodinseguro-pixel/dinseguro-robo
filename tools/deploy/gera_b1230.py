#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1230.json (--json --publicar) e aplica em nuvem/worker.js
# B1230 — O AUMENTO QUE SÓ FOI MOSTRADO NA OFERTA COMPLETA PODE SER OFERECIDO DE NOVO QUANDO O AGENTE PEDE
#
# Vistos em 28 e 29/12/2026 (falhas 5123, 5132 e 5593): a oferta completa mostrou as trocas e o aumento; a cliente escolheu só as trocas (ou a troca não saiu) e o aumento
# ficou marcado "junto". Quando o agente pedia OFERTA AUMENTO, a nuvem recusava: "o aumento deste cliente já está em junto → não ofereço de novo". A oferta do aumento nunca
# mais saía por esse caminho. Em 29/12 às 13:08 eram 87 clientes nesse estado.
#
# Agora:
# - mostrado há mais de 6 horas e sem proposta do aumento → o pedido OFERTA AUMENTO vale e a oferta padrão sai (simula de novo no banco certo da idade);
# - mostrado há menos de 6 horas → a nota explica: já saiu na oferta completa às HH:MM; se o cliente quis, pedir AUMENTO;
# - aumento com proposta, oferta aberta ou link vivo: nada muda.
#
# B1230 = 0 volta ao de antes. Contador: b1230_junto.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function aumBonusVarre(env) {',
  '/* B1230 (engenheiro 29/12, falhas 5123, 5132 e 5593, final 7981): o aumento que só apareceu na oferta completa (\'junto\') e não virou proposta pode ser oferecido de novo quando o agente pede OFERTA AUMENTO. A nuvem recusava para sempre ("já está em junto"). 0 = segue a regra de antes · 1 = pode · 2 = saiu há menos de 6 h. B1230 = 0 desliga; contador b1230_junto */\nconst junto1230 = (env, A) => String((env && env.B1230) || \'1\') === \'0\' || !A || String(A.st) !== \'junto\' || A.proposta ? 0 : Date.now() - (+A.tOf || +A.tMod || 0) < 6 * 3600000 ? 2 : 1;\nasync function aumBonusVarre(env) {')
h("const A9 = await aumLe(env, fone); if (A9 && !['fim', 'nao'].includes(String(A9.st))) return await nao('o aumento deste cliente já está em ' + A9.st + ' → não ofereço de novo');",
  "const A9 = await aumLe(env, fone), j30 = junto1230(env, A9); if (j30 === 2) return await nao('o aumento já saiu na oferta completa às ' + hm2(+A9.tOf || +A9.tMod) + ', junto das outras opções. O cliente quis → peça AUMENTO e a nuvem digita. Ainda não respondeu → espere a resposta dele'); if (A9 && !j30 && !['fim', 'nao'].includes(String(A9.st))) return await nao('o aumento deste cliente já está em ' + A9.st + ' → não ofereço de novo'); if (j30) { try { await cntMais(env, 'b1230_junto'); } catch (e) {} await log(env, 'f2', f4 + ' B1230: o aumento só tinha aparecido na oferta completa de ' + dm1199(+A9.tOf || +A9.tMod) + ' → o pedido OFERTA AUMENTO vale'); }")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1230_junto' not in s, 'o worker já tem a B1230: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1230.json' if '--publicar' in sys.argv else 'hunks-b1230.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
