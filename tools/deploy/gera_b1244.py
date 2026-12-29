#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1244.json (--json --publicar) e aplica em nuvem/worker.js
# B1244 — A CESTA NÃO OFERECE DE NOVO O AUMENTO QUE JÁ FOI ASSINADO
#
# Visto em 29/12/2026 (falha 5614, final 3088): o cliente escolheu as trocas; o aumento foi digitado e assinado depois; a cesta (B797) só olhava a escolha antiga e chamou o agente para
# oferecer o aumento outra vez.
#
# Agora a cesta confere no New Corban se há aumento assinado depois da oferta. Se só faltava ele, não chama; se falta também uma troca, chama só pela troca.
#
# B1244 = 0 volta ao de antes. Contador: b1244_aum.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('const resto = cesta797Resto(O); const vR = resto.reduce((a, y) => a + (+y.valor || 0), 0); if (!resto.length || vR < 300) continue;',
  'let resto = cesta797Resto(O); let vR = resto.reduce((a, y) => a + (+y.valor || 0), 0); if (!resto.length || vR < 300) continue;')
h('if (!cesta797Assinou(L, +O.tQuer || +O.t)) continue;',
  "if (!cesta797Assinou(L, +O.tQuer || +O.t)) continue; if (String(env.B1244 || '1') !== '0' && resto.some(y => y.tipo === 'aumento') && cesta797Assinou(L.filter(x => x && ncEhAum(x)), +O.t)) { resto = resto.filter(y => y.tipo !== 'aumento'); vR = resto.reduce((a, y) => a + (+y.valor || 0), 0); if (!resto.length || vR < 300) { const k76 = 'cesta1244_' + fone; if (!(await kq(k76))) { await kp(k76, ag, 16 * 864e5); try { await cntMais(env, 'b1244_aum'); } catch (e) {} await log(env, 'f2', fone.slice(-4) + ' B797 CESTA: o aumento que faltava já está assinado → não chamo o agente (B1244)'); } continue; } }   /* B1244 (plantão 29/12, falha 5614, final 3088): o cliente escolheu as trocas e o aumento foi digitado e assinado depois; a cesta só olhava a escolha e chamou o agente para oferecer o aumento de novo. B1244 = 0 desliga; contador b1244_aum */")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1244_aum' not in s, 'o worker já tem a B1244: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1244.json' if '--publicar' in sys.argv else 'hunks-b1244.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
