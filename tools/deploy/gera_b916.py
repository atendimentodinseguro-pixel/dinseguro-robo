#!/usr/bin/env python3
# Gera tools/deploy/hunks-b916.json (ou publicar/b916.json com --publicar) e aplica em nuvem/worker.js
# B916 — A NOTA DA PROPOSTA CANCELADA NÃO MANDA MAIS "REFAZER" NUM BANCO QUE JÁ FOI TENTADO NO MESMO PEDIDO
#
# Caso real de 24/12 19:41 (1º caso da B908; empréstimo novo de invalidez): a FACTA recusou depois da assinatura, a nuvem
# refez no C6 e o C6 reprovou o CPF na hora. A nota da f2Cancelada para o agente saiu assim:
#   "… → REFAZER em FACTA. (A nuvem não refez sozinha: não há outro banco pela regra.)"
# A FACTA tinha recusado a mesma cliente no mesmo dia. O agente percebeu, não seguiu e anotou "ENGENHEIRO: a nuvem mandou
# REFAZER em FACTA depois de a própria FACTA recusar o mesmo CPF no mesmo dia".
#
# Causa (lida no código): o texto `refaz` só olha o banco da proposta cancelada (FACTA → C6, C6 → FACTA) e ignora os
# bancos já tentados no pedido (P.tent). A mesma nota mostrava o valor da consulta (P.lib), não o da proposta (P.libReal).
#
# O que muda (só TEXTO para o agente: a nota na conversa, o chamado do agente e a linha do registro; nada muda no que a
# nuvem refaz sozinha nem em mensagem a cliente). Chave B916 = 0 volta ao texto de antes.
#  - o banco que o texto de antes sugeriria JÁ foi tentado neste pedido:
#      · a régua ainda tem outro banco → "REFAZER em <esse outro> (<o de antes> já foi tentado neste pedido)";
#      · não sobra banco na régua da nuvem → "⛔ NÃO refazer em <o de antes> (já foi tentado neste pedido; bancos já
#        tentados: …). Pela régua da nuvem não sobra outro banco → ver a régua do benefício (banco de tela pelo robô, se
#        couber) ou dar o retorno ao cliente."
#  - o valor entre parênteses passa a ser o da proposta cancelada (P.libReal), quando existe.
#  - ficam como eram: 1ª recusa (o banco sugerido ainda não foi tentado), SEGUNDO BANCO, Não Perturbe, invalidez com
#    menos de 60 anos (B895), cliente com outra proposta viva e cliente no limite de contratos.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

T = [
  # 1 — antes de montar a nota: o banco sugerido já foi tentado neste pedido?
  ["const mot = 'CANCELADA — proposta ' + (P.banco || 'FACTA') + ' nº ' + P.proposta + ' (R$ ' + P.lib + ') consta como cancelada no New Corban'",
   "const on916 = String(env.B916 || '1') !== '0'; const ja916 = [].concat(P.tent || [], P.banco || 'FACTA').filter((b, i, a) => b && a.indexOf(b) === i); const prox916 = on916 && /^(C6|FACTA)$/.test(refaz) && ja916.includes(refaz) ? (f2Prox(ja916, F2_INVAL.includes(String(P.esp || '').padStart(2, '0')), !!f2Np(motivo), +P.idade || 0) || '') : null; const refaz916 = prox916 === null ? refaz : prox916 ? prox916 + ' (' + refaz + ' já foi tentado neste pedido)' : '';   /* B916 (caso real de 24/12 19:41, 1º caso da B908: a FACTA recusou depois da assinatura, a nuvem refez no C6, o C6 reprovou o CPF e a nota mandou o agente 'REFAZER em FACTA'): o texto só olhava o banco da proposta cancelada e ignorava os bancos já tentados no pedido (P.tent). Agora, se o banco sugerido já foi tentado: sugere o próximo da régua ou, sem banco na régua, diz para NÃO refazer nele. O valor da nota é o da proposta (libReal). Só texto para o agente; B916 = 0 volta ao de antes */ const mot = 'CANCELADA — proposta ' + (P.banco || 'FACTA') + ' nº ' + P.proposta + ' (R$ ' + ((on916 && P.libReal) || P.lib) + ') consta como cancelada no New Corban'"],
  # 2 — o texto do "refazer"
  ["'Não achei outra proposta aprovada ou assinada em data próxima → REFAZER em ' + refaz + '.' + (porque ? ' (A nuvem não refez sozinha: ' + porque + '.)' : ''));",
   "(refaz916 ? 'Não achei outra proposta aprovada ou assinada em data próxima → REFAZER em ' + refaz916 + '.' : 'Não achei outra proposta aprovada ou assinada em data próxima. ⛔ NÃO refazer em ' + refaz + ' (já foi tentado neste pedido; bancos já tentados: ' + ja916.join(', ') + '). Pela régua da nuvem não sobra outro banco → ver a régua do benefício (banco de tela pelo robô, se couber) ou dar o retorno ao cliente.') + (porque ? ' (A nuvem não refez sozinha: ' + porque + '.)' : ''));"],
  # 3 — a linha do registro
  ["await f2Log(env, P, 'CANCELADA · ' + (firmes.length ? 'tem outra proposta' : 'refazer em ' + refaz.slice(0, 40)) + ' → agente chamado');",
   "await f2Log(env, P, 'CANCELADA · ' + (firmes.length ? 'tem outra proposta' : refaz916 ? 'refazer em ' + refaz916.slice(0, 40) : 'sem outro banco na régua (já tentados: ' + ja916.join(', ') + ')') + ' → agente chamado');"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'refaz916' not in s, 'o worker já tem a B916 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b916.json' if '--publicar' in sys.argv else 'hunks-b916.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
