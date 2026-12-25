#!/usr/bin/env python3
# Gera tools/deploy/hunks-b943.json (ou publicar/b943.json com --publicar) e aplica em nuvem/worker.js
# B943 — QUEM SÓ RESPONDEU "OBRIGADA" DEIXAVA DE SER AVISADO DO QUE MUDOU
#
# De onde veio: visto ao vivo em 25/12/2026, 17:59 e 18:03. O C6 aceitou o documento de uma cliente e a proposta passou para
# "aguarda desbloqueio". A nuvem chamou o agente para mandar o padrão do desbloqueio, e a trava da despedida (B659) segurou a chamada:
# a última fala dela era "Ok obrigada" e ela já tinha recebido a linha de status nas últimas 12 h. A cliente, com pressa, não foi avisada.
# No mesmo dia, das 16h36 às 18h10, a trava segurou 10 chamadas de 4 clientes (entre elas uma promessa não cumprida e uma troca reprovada).
#
# A B659 (18/12) existe para o agente não ficar sendo chamado porque o cliente disse "obrigado". Ela não olhava o MOTIVO da chamada.
# O que muda: quando o motivo é um fato novo ou uma dívida nossa (status novo no banco, documento recusado ou para escolher, link pronto,
# anuência, desbloqueio, troca, promessa não cumprida, saldo que voltou, reprovação…), a chamada passa como veio, sem a ordem de
# "responder só 1 linha de status". Motivo vindo da fala do cliente continua como era. Nenhum texto novo ao cliente.
# Chave B943 = 0 desliga. Contador: b943_passa (chamadas que a trava teria segurado).
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B943 (visto ao vivo 25/12/2026 17:59: o C6 aceitou o documento, a proposta foi para 'aguarda desbloqueio' e a cliente não foi avisada, porque a última fala dela era 'Ok obrigada'): a trava da despedida (B659) não segura chamada que traz FATO NOVO do banco ou dívida nossa. B943 = 0 desliga; contador b943_passa */
const b943On = env => String((env && env.B943) || '1') !== '0'; const FATO943 = /STATUS NOVO NO BANCO|DOCUMENTO N[ÃA]O ACEITO|DOCUMENTO PARA ANEXAR|C6 PEDE DOCUMENTO|LINKS? PRONTOS?|LINK NOVO DO C6|ANU[ÊE]NCIA [^\n]{0,40}n[ºo] |DESBLOQUEIO CONFIRMADO|AINDA EST[ÁA] BLOQUEADO|TROCA PROMETIDA|PROMESSA N[ÃA]O CUMPRIDA|PROMETEMOS O VALOR|RECUSOU (?:NA TELA|DE NOVO)|NUVEM: C6 n[ºo] |NUVEM (?:SIMULOU A RENOVA|CONSULTOU A MARGEM)|REAN[ÁA]LISE DE OPORTUNIDADES|TAREFA DA NUVEM — PORTABILIDADE [^\n]{0,120}: (?:a portabilidade foi|a troca foi|o status mudou|O SALDO VOLTOU)/;
"""

T = [
  ["async function agDesp659(env, fone, conv, motivo) { const R = {};", BLOCO + "async function agDesp659(env, fone, conv, motivo) { const R = {};"],
  ["const ult = tx(novas[novas.length - 1]).slice(0, 25); const pend = await agPend659(env, fone); if (pend) {",
   "const ult = tx(novas[novas.length - 1]).slice(0, 25); if (b943On(env) && FATO943.test(String(motivo || ''))) { try { await cntMais(env, 'b943_passa'); } catch (e) {} return R; } /* B943 */ const pend = await agPend659(env, fone); if (pend) {"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'FATO943' not in s, 'o worker já tem a B943 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b943.json' if '--publicar' in sys.argv else 'hunks-b943.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:   # cópia para teste, sem tocar no worker do repositório
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
