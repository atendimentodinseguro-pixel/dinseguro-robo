#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1286.json (--json --publicar) e aplica em nuvem/worker.js
# B1286 — 31/12 VALE COMO DIA DA LIBERAÇÃO DOS 90 DIAS
#
# Stefany 29/12/2026 19:39 e 20:06 ("Claro, normal"): quem completa os 90 dias em 31/12 é chamado para desbloquear em 31/12 às 6h.
# O aviso de aprovado já dizia 31/12 e a contagem dos 90 dias empurrava para 04/01. A véspera sai em 30/12.
# No dia e na véspera o texto diz que o dinheiro pode cair no mesmo dia ou no próximo dia de banco.
# B1286 = 0 volta ao de antes; contador b1286_acerta.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('const cel1116 = s => {',
  '/* B1286 (Stefany 29/12/2026 19:39 "nesse caso aí ele já iria entrar ou tem algum furo ainda?" · 20:06 "Claro, normal" à pergunta de chamar já em 31/12 às 6h quem completa os 90 dias nesse dia): o INSS deixa desbloquear em 31/12, então 31/12 vale como o dia da liberação. O aviso de aprovado já dizia 31/12 e a contagem (B1116) empurrava para 04/01. A véspera sai em 30/12 ("amanhã é o dia"); no dia, às 6h, o "chegou o dia" com o vídeo, dizendo que o dinheiro pode cair no mesmo dia ou no próximo dia de banco. Nos outros dias a conta da B1116 não muda, e em 31/12 a contagem de quem completa depois continua sem sair. B1286 = 0 desliga; contador b1286_acerta */\nconst b1286On = env => String((env && env.B1286) || \'1\') !== \'0\', b1286Ja = () => b1286On((typeof ENV892 === \'undefined\' ? null : ENV892) || {}), fimAno1286 = d => d.getUTCMonth() === 11 && d.getUTCDate() === 31;\nconst pula1286 = d => semBanco1116(d) && !(b1286Ja() && fimAno1286(d));\n/* t = meia-noite de Brasília: se for 31/12, o próximo dia de banco ("segunda-feira, 04/01"); senão \'\' */\nfunction prox1286(t) { if (!b1286Ja() || !fimAno1286(new Date(t + 15 * 3600000))) return \'\'; for (let k = 1; k <= 10; k++) { const d = new Date(t + k * 864e5 + 15 * 3600000); if (d.getUTCDay() % 6 && !semBanco1116(d)) return WD1199[d.getUTCDay()] + \', \' + dm1199(t + k * 864e5); } return \'\'; }\nconst hoje1286 = () => prox1286(Date.parse(new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10) + \'T00:00:00-03:00\'));\nconst cel1116 = s => {')
h('(t.getUTCDay() === 6 || t.getUTCDay() === 0 || semBanco1116(t)); i9++)',
  "(t.getUTCDay() === 6 || t.getUTCDay() === 0 || (typeof pula1286 === 'function' ? pula1286(t) : semBanco1116(t))); i9++)")
h('if (pre90Util(x)) n++; } return n; }',
  "if (pre90Util(x) || (typeof b1286Ja === 'function' && b1286Ja() && x === t + 15 * 3600000 && fimAno1286(new Date(x)))) n++; } return n; }")
h('if (ex716) continue;\n',
  "if (ex716) { if (b1286On(env) && fimAno1286(new Date(t0716 + 15 * 3600000))) { try { const o6 = JSON.parse(ex716); if (+o6.t > t0716 && !o6.t0) { o6.t = t0716; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('d91_' + p.id, JSON.stringify(o6), t0716 + 15 * 864e5).run(); await cntMais(env, 'b1286_acerta'); } } catch (e6) {} } continue; }   /* B1286: a data guardada com a conta antiga (04/01) volta para 31/12 */\n")
h('já pode cair na sua conta *hoje* ✅\\n\\nFalta só *desbloquear o benefício para empréstimo* no aplicativo Meu INSS.',
  "' + (typeof hoje1286 === 'function' && hoje1286() ? 'já pode ser liberado ✅\\n\\nHoje é o último dia do ano: o dinheiro pode cair *ainda hoje* ou na *' + hoje1286() + '*.' : 'já pode cair na sua conta *hoje* ✅') + '\\n\\nFalta só *desbloquear o benefício para empréstimo* no aplicativo Meu INSS.")
h("' + (V ? 'os seus ' + V : 'o seu dinheiro') + '.\\n\\nDeixa o celular carregado e por perto 📱'; } return ''; }",
  "' + (V ? 'os seus ' + V : 'o seu dinheiro') + '.' + (typeof prox1286 === 'function' && prox1286(t) ? '\\n\\nComo é o último dia do ano, o dinheiro pode cair no mesmo dia ou na *' + prox1286(t) + '*.' : '') + '\\n\\nDeixa o celular carregado e por perto 📱'; } return ''; }")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1286On' not in s, 'o worker já tem a B1286: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1286.json' if '--publicar' in sys.argv else 'hunks-b1286.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
