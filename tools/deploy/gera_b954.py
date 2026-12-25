#!/usr/bin/env python3
# Gera tools/deploy/hunks-b954.json (ou publicar/b954.json com --publicar) e aplica em nuvem/worker.js
# B954 — TROCA DE PENSIONISTA COM MENOS DE 45 ANOS NÃO VAI PARA O QUALIBANK
#
# De onde veio: lista da Stefany de 25/12/2026 20:26 ("troca com erro no banco: QUALIBANK: Idade mínima para os benefícios 1, 2, 3, 20, 21…
# é de 45 anos"). Cliente pensionista de 42 anos: a troca foi digitada no Qualibank, o banco recusou pela idade, virou tarefa para a Stefany e
# o agente teve de refazer à mão na FACTA (que ainda pagou mais). A regra já estava no resumo do Qualibank (regras/QUALIBANK-RESUMO-OPERACIONAL.md,
# parte 4), só não estava no código da troca.
#
# O que faz: na escolha do banco da troca, o Qualibank fica de fora quando a espécie é uma das que ele só aceita com 45 anos ou mais e o
# cliente tem menos. A troca segue direto para o C6 ou a FACTA, como já faz quando o Qualibank não compra o contrato.
# Sem data de nascimento → não barra. Nenhum texto novo a cliente. Chave B954 = 0 desliga.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

AJUDA = r"""/* B954 (Stefany 25/12/2026 19:33 'coisa básica não deveria estar chegando'; caso real das 20:15): espécies que o Qualibank só aceita com 45 anos ou mais (resumo operacional de 30/11/2026 + mensagem do banco). B954 = 0 volta ao de antes */
let B954_ON = true; const PORT_QUALI45 = [1, 2, 3, 19, 20, 21, 22, 23, 24, 26, 27, 28, 29, 54, 55, 56, 59, 84, 89, 93]; function portQuali45(rg, esp, nasc, t) { if (!B954_ON || !rg || !rg.min45 || !PORT_QUALI45.includes(+esp) || !nasc) return ''; const id = portIdade(nasc, t || Date.now()); return id != null && id < 45 ? 'espécie ' + (+esp) + ' com ' + id + ' anos: o Qualibank só aceita com 45 anos ou mais (B954)' : ''; }
"""

T = [
  ["  QUALIBANK: { proprio: ['QUALI'],", "  QUALIBANK: { min45: 1, proprio: ['QUALI'],"],
  ["let B774_ON = true; function portDdbAnos(", AJUDA + "let B774_ON = true; function portDdbAnos("],
  ["  if (rg.idade && nasc) { const t = agora || Date.now(); const id = portIdade(nasc, t);", "  { const q954 = portQuali45(rg, esp, nasc, agora); if (q954) return { ok: false, motivo: q954 }; }   /* B954 */\n  if (rg.idade && nasc) { const t = agora || Date.now(); const id = portIdade(nasc, t);"],
  [" const kOn = String(env.PORT_K || '1') !== '0' &&", " B954_ON = String(env.B954 || '1') !== '0'; const kOn = String(env.PORT_K || '1') !== '0' &&"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'portQuali45' not in s, 'o worker já tem a B954 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b954.json' if '--publicar' in sys.argv else 'hunks-b954.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
