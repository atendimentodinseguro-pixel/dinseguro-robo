#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1193.json (ou publicar/b1193.json com --publicar) e aplica em nuvem/worker.js
# B1193 — TROCA REPROVADA VOLTA A SER REFEITA QUANDO O CLIENTE TEM UM PAR NO QUALI
#
# De onde veio (plantão de 28/12 22h, falha 5311, final 2549): o cliente tinha uma troca feita pela própria nuvem no Quali. O Quali devolve só o número da
# portabilidade; o refinanciamento do mesmo par tem outro número e era lido como "outra troca em andamento". O pedido TROCA do agente era recusado.
#
# O que faz: proposta com o mesmo número externo (New Corban) de uma troca que a nuvem conhece é o par dela e não segura o pedido. Sem número externo = como
# antes. Troca viva de verdade continua segurando. B1193 = 0 desliga. Contador: b1193_par.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

A = "const ov = L.find(x => [3, 9, 10].includes(+(((x.proposal || {}).product || {}).id)) && !morreu(x) && !ns.includes(num(x)) && !no.has(num(x)));"
B = "/* B1193 (plantão 28/12 22h, falha 5311, final 2549): no Quali o pedido guarda só o nº da portabilidade; o refin da mesma troca (outro nº, mesmo external_number no New Corban) era lido como 'outra troca em andamento' e a troca reprovada não era refeita. Agora o par de uma troca que a nuvem conhece não segura. Sem external_number = como antes. B1193 = 0 desliga; contador b1193_par */ const ext1193 = x => String((x.bank_reference || {}).external_number || ''), par1193 = new Set(String(env.B1193 || '1') === '0' ? [] : L.filter(x => no.has(num(x))).map(ext1193).filter(Boolean)), viv1193 = L.filter(x => [3, 9, 10].includes(+(((x.proposal || {}).product || {}).id)) && !morreu(x) && !ns.includes(num(x)) && !no.has(num(x))), ov = viv1193.find(x => !par1193.has(ext1193(x))); if (!ov && viv1193.length) { try { await cntMais(env, 'b1193_par'); } catch (e) {} }"
T = [[A, B]]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1193_par' not in s, 'o worker já tem a B1193 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1193.json' if '--publicar' in sys.argv else 'hunks-b1193.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
