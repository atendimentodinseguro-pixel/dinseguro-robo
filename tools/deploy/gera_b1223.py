#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1223.json (--json --publicar) e aplica em nuvem/worker.js
# B1223 — BLOQUEIO POR TBM: TENTA O DESBLOQUEIO AGORA, COM O VÍDEO
#
# Stefany, 29/12/2026 10:57 (cliente com R$ 78 mil aprovados, parado desde a troca de banco do benefício): "a gente tem que mandar o procedimento normal de
# desbloqueio. Pode ser que o INSS acuse o TBM, mas ele já não esteja mais nesse prazo […]. Se caso o INSS não conseguir, tem que explicar isso certinho. Tem que
# ligar no 135 […] o dia que completa 60 dias de alteração cadastral. Mas de toda maneira ele já pode tentar fazer o desbloqueio agora, manda o vídeo e tal."
#
# Antes a tarefa que a nuvem passava ao agente dizia "NÃO mandar desbloqueio; orientar a ligar no 135". Agora diz para mandar o desbloqueio padrão com o vídeo na
# hora; o 135 fica para quando o INSS não deixar. "O passo já saiu" passa a olhar o passo a passo do desbloqueio, e não mais a orientação do 135.
# Continua igual: sem cobrança automática de desbloqueio para quem está em TBM (B892, B1144).
# B1223 = 0 volta ao que era. Contador: b1223_tbm.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('   /* o motivo do agente é cortado em 400 letras (B883): o essencial fica nas primeiras 136 da ação */ function evoTbm892(',
  '   /* o motivo do agente é cortado em 400 letras (B883): o essencial fica nas primeiras 136 da ação */\n/* B1223 (Stefany 29/12/2026 10:57, cliente parado com R$ 78 mil aprovados: "pode ser que o INSS acuse o TBM, mas ele já não esteja mais nesse prazo… manda o vídeo e tal, ver se ele consegue o pagamento dele ainda hoje… o 135 fala o dia certo"): bloqueio por TBM também recebe o desbloqueio padrão com o vídeo, na hora. O 135 fica para quando o INSS não deixar. Antes a tarefa mandava NÃO enviar o desbloqueio. B1223 = 0 volta ao texto antigo; contador b1223_tbm */\nconst EVO_TBM1223 = [\'tbm\', TBM892_RE, \'TBM (troca de banco do benefício): mandar AGORA o desbloqueio padrão com o vídeo (dsg25a + dsg25): o prazo pode já ter acabado. INSS não deixou → 135, só para saber o dia em que pode (60 dias da alteração), e combinar o retorno (regra Bloqueio por TBM, situação 07). A proposta segue aprovada; não afirmar prazo nosso\'], b1223On = env => String((((env || ENV892) || {}).B1223) || \'1\') !== \'0\', tbm1223 = env => b1223On(env) ? EVO_TBM1223 : EVO_TBM892;\nfunction evoTbm892(')
h("if (f0 && f0[0] === 'desbloqueio') return EVO_TBM892;",
  "if (f0 && f0[0] === 'desbloqueio') return tbm1223(env);")
h('if (C6_DESB844.test(tx) && !/ENTR/i.test(tx)) return EVO_TBM892; }',
  'if (C6_DESB844.test(tx) && !/ENTR/i.test(tx)) return tbm1223(env); }')
h("if (f[0] === 'tbm') { try { await tbmMarca892(env, f9, ag); await cntMais(env, 'b892_tbm'); } catch (e) {} }",
  "if (f[0] === 'tbm') { try { await tbmMarca892(env, f9, ag); await cntMais(env, 'b892_tbm'); if (b1223On(env)) await cntMais(env, 'b1223_tbm'); } catch (e) {} }")
h('tbm: /\\blig[^\\n.!?]{0,40}\\b135\\b|\\b(central|telefone|n[úu]mero)\\s+(do\\s+INSS\\s+)?\\*?135\\b/i }[f[0]];',
  'tbm: b1223On(env) ? /passo a passo[^\\n]{0,40}desbloque/i : /\\blig[^\\n.!?]{0,40}\\b135\\b|\\b(central|telefone|n[úu]mero)\\s+(do\\s+INSS\\s+)?\\*?135\\b/i }[f[0]];')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1223_tbm' not in s, 'o worker já tem a B1223: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1223.json' if '--publicar' in sys.argv else 'hunks-b1223.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
