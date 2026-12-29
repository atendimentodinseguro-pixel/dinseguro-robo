#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1241.json (--json --publicar) e aplica em nuvem/worker.js
# B1241 — ALARME FALSO: "ELA PODE BLOQUEAR O EMPRÉSTIMO"
#
# Visto em 29/12/2026 (falhas 5248, 5251 e 5486, final 6120): o agente explicou que a transferência do benefício "pode bloquear o empréstimo por mais 60 dias" e o vigia (B829) o acusou de
# convidar o cliente a bloquear a gente.
#
# Agora o vigia separa o risco (a transferência, o INSS, isso… pode bloquear o empréstimo) do convite ao cliente, e o registro traz o trecho em volta.
#
# B1241 = 0 volta ao de antes.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('function corrige1106(n) {',
  '/* B1241 (plantão 29/12, falhas 5248 e 5251, final 6120): "a transferência… ela pode bloquear o empréstimo por mais 60 dias" explica um risco, não convida o cliente a bloquear a gente. Só quando quem bloqueia é outra coisa (ela, isso, a transferência, o INSS…) e o bloqueado é o empréstimo, a proposta, o pagamento… O resto do texto continua lido. E o registro da falha passa a trazer o trecho em volta (falha 5486: o agente releu a conversa e não achou a frase). B1241 = 0 desliga */\nconst RISCO1241 = /\\b(ela|ele|isso|isto|(?:a |essa |esta )?(?:transferencia|mudanca|troca de banco|alteracao|portabilidade)(?: do beneficio| de banco)?|(?:o )?(?:inss|dataprev)) pode bloquear( de novo| novamente)? (?=(?:o |a |os |as |seu |sua |o seu |a sua |esse |essa |este |esta )?(?:emprestimo|proposta|contrato|credito|liberacao|pagamento|averbacao)\\b)/g;\nconst volta1241 = (tx, fr) => { const n = b829N(tx).replace(/\\s+/g, \' \'), i = n.indexOf(String(fr || \'\').replace(/\\s+/g, \' \')); return i < 0 ? \'\' : n.slice(Math.max(0, i - 50), i + 70).trim(); };\nfunction corrige1106(n) {')
h('if (!nota && b1013On(env)) { const n1013 =',
  "if (!nota && String(env.B1241 || '1') !== '0') { const n1241 = n.replace(RISCO1241, '$1 '); if (n1241 !== n) tx = n = n1241; } if (!nota && b1013On(env)) { const n1013 =")
h('const h = desac829(b829Fp(env, tx, 0), 0); if (h) hits.push(Object.assign(h, { t: T(m) })); }',
  'const h = desac829(b829Fp(env, tx, 0), 0); if (h) hits.push(Object.assign(h, { t: T(m), cx: volta1241(tx, h.fr) })); }')
h('(\' + pior.tipo + \': "\' + pior.fr + \'") → \' + acao);',
  '(\' + pior.tipo + \': "\' + pior.fr + \'") → \' + acao + (pior.cx && String(env.B1241 || \'1\') !== \'0\' ? \' · trecho: "\' + pior.cx + \'"\' : \'\'));')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'RISCO1241' not in s, 'o worker já tem a B1241: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1241.json' if '--publicar' in sys.argv else 'hunks-b1241.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
