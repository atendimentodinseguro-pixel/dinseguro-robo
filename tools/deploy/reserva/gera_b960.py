#!/usr/bin/env python3
# Gera tools/deploy/hunks-b960.json (ou publicar/b960.json com --publicar) e aplica em nuvem/worker.js
# B960 — TAREFA DE DOCUMENTO QUE NÃO É DOCUMENTO SAI DA LISTA DA STEFANY
#
# De onde veio: 25/12/2026 22:45, primeira hora da B952 no ar. Três tarefas de documento passaram das 24 h e iam aparecer na lista dela de manhã
# como "o robô e o engenheiro não resolveram". Conferidas uma a uma, duas não eram documento:
#   C6 em AGUARDA FORM DIG WEB: nessa fase o documento só entra pelo link do cliente (achado do chat Claude 1, 25/12 22:20); o robô não abre a tela;
#   Quali com o arquivo já anexado: o banco dizia "Aguardando Formalização", ou seja, só faltava o cliente assinar.
#
# O que faz: (1) tarefa de documento do C6 em AGUARDA FORM DIG WEB sai da lista; (2) tarefa de documento do Quali já anexado pelo robô, com o banco só
# esperando a assinatura, sai da lista; (3) antes de virar falha para o engenheiro, a tarefa é conferida. (Proposta sem assinatura para encerrar: B962.)
# Nenhuma mensagem a cliente, nenhuma ordem nova a robô. Chave B960 = 0 desliga.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B960 (25/12/2026 22:45, primeira hora da B952): tarefa de documento que não é documento sai da lista: no C6 em AGUARDA FORM DIG WEB ele só entra pelo link do cliente; no Quali com o arquivo já anexado e o banco em 'Aguardando Formalização' só falta o cliente assinar. B960 = 0 desliga */
const b960On = env => String((env && env.B960) || '1') !== '0';
const doc960 = (env, it, sit) => !b960On(env) ? '' : sit && sit.c6 && /AGUARDA FORM DIG WEB/i.test(String(sit.tx || '')) ? 'só entra pelo link do cliente' : it && it.banco === 'Quali' && +it.rb === 2 && /Aguardando Formaliza/i.test(String(it.rbD || '')) ? 'anexado; falta o cliente assinar' : '';
"""

T = [
  ["async function saiu936(env, x, E, z) {", BLOCO + "async function saiu936(env, x, E, z) {"],
  ["const it = z.doc.find(y => y && String(y.num) === x.num); if (!it || +it.rb === 6) return 'documento entrou';",
   "const it = z.doc.find(y => y && String(y.num) === x.num); if (!it || +it.rb === 6) return 'documento entrou'; { const m960 = doc960(env, it, sit); if (m960) return m960; }   /* B960 */"],
  ["if (d === 'eng') { if (e9 < 5 && !M.has('b952e:' + c) && (await marca952(env, 'b952e:' + c, ag))) {",
   "if (d === 'eng') { if (b960On(env) && !M.has('b952e:' + c) && (await confere936(env, [x], ag))) continue;   /* B960: confere antes de virar falha para o engenheiro */ if (e9 < 5 && !M.has('b952e:' + c) && (await marca952(env, 'b952e:' + c, ag))) {"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'doc960' not in s, 'o worker já tem a B960 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b960.json' if '--publicar' in sys.argv else 'hunks-b960.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
