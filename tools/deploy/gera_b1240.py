#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1240.json (--json --publicar) e aplica em nuvem/worker.js
# B1240 — POUPANÇA E CORRENTE DO MESMO NÚMERO NÃO SÃO A MESMA CONTA
#
# Visto em 29/12/2026 (falhas 5534 e 5537): o agente pediu para trocar só o tipo da conta e a nuvem respondeu "é a MESMA conta, nada para alterar", porque comparava só banco, agência e número.
#
# Agora, quando o pedido diz o tipo e a proposta mostra o outro, não é a mesma conta e o ajuste segue. Proposta assinada continua sem redigitar.
#
# B1240 = 0 volta ao de antes.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('if (c984) d.conta = c984; }   /* B984 */ }',
  'if (c984) d.conta = c984; }   /* B984 */ if (d.conta) { const t1240 = tipo1240(ct); if (t1240) d.conta = Object.assign({}, d.conta, { tipo_conta: t1240, tipoDito: t1240 }); } }')
h('function contaIgual824(c, p) {',
  '/* B1240 (plantão 29/12, falhas 5534 e 5537): poupança e corrente do mesmo número. A comparação "é a MESMA conta" (B824) olhava banco, agência e número, nunca o tipo; o pedido do agente para trocar só poupança por corrente voltava como "não há nada para alterar". Agora, quando o pedido DIZ o tipo e o New Corban mostra o outro, não é a mesma conta. Pedido sem o tipo, ou proposta sem tipo legível = como era. B1240_OFF no globalThis desliga (a função não recebe env); na nuvem, variável B1240 = 0 */\nfunction tipo1240(x) { const t = String(x || \'\'), p = /poupan/i.test(t), c = /corrente|\\bc\\/c\\b/i.test(t); return p === c ? \'\' : (p ? \'POUPANCA\' : \'CORRENTE\'); }\nfunction outroTipo1240(c, p) { if (String(globalThis.B1240_OFF || \'\') === \'1\' || !c || !c.tipoDito || !p) return false; const q = tipo1240(String(p.type || p.tipo || \'\').replace(/_/g, \' \')); return !!q && q !== c.tipoDito; }\nfunction contaIgual824(c, p) { if (outroTipo1240(c, p)) return false; ')
h('async function f2Ajusta(env, P, d, origem) {',
  "async function f2Ajusta(env, P, d, origem) { globalThis.B1240_OFF = String((env && env.B1240) || '1') === '0' ? '1' : '';")
h('async function trocaConta802(env, P, fone, conta, origem) {',
  "async function trocaConta802(env, P, fone, conta, origem) { globalThis.B1240_OFF = String((env && env.B1240) || '1') === '0' ? '1' : '';")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'tipo1240' not in s, 'o worker já tem a B1240: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1240.json' if '--publicar' in sys.argv else 'hunks-b1240.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
