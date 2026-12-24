#!/usr/bin/env python3
# Gera o arquivo de trechos da B911 e aplica em nuvem/worker.js
# B911 (plantão do engenheiro 24/12, rodada das 16:53; cliente final 4598 — pensão, extrato lido, 40 min esperando):
#   (1) CONSULTAR CPF do agente ACEITO e depois jogado fora em silêncio. A regra B668 (Stefany 18/12) diz que, passados
#       30 min, o pedido do agente é feito e a nuvem responde sozinha. O pedido passava na porta (registro "PEDIDO DO
#       AGENTE: CONSULTAR CPF … → a nuvem consulta e simula"), mas dentro do atendimento caía na trava do "mesmo CPF de
#       novo" (12 h, feita para o cliente que repete o CPF) e saía sem consultar, sem registro e sem devolver ao agente.
#       Agora a trava do mesmo CPF não vale para o pedido do agente (a porta dele, com os 30 min, é quem decide).
#       Só o pedido do agente: o CPF que o robô do Chrome avisa (roboCpf) continua na trava, como o do cliente.
#       Chave B911 = 0 volta ao que era; contador b911_passou.
#   (2) Fechamento automático do "sem margem" (agFechaDesf) com promessa na MESMA mensagem: o agente escreveu que a
#       margem para empréstimo novo estava toda usada e que ainda conferia outra opção e respondia no mesmo dia; a nuvem
#       leu "margem toda usada", pôs 01 I + 00 T e encerrou a conversa. Agora, mensagem que promete retorno ("ainda
#       estou conferindo…", "te respondo … ainda hoje") não fecha: fica aberta, sem etiqueta (mesma saída da B863).
#       Chave B911_PROM = 0 volta ao que era; contador b911_promessa.
#   Nenhum texto novo a cliente.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["if (cpfT && cpfOk(cpfT)) { if (!ev.fcRe && E.ordem && ag - E.ordem < 12 * 3600000 && E.cpf === '***' + cpfT.slice(-5)) { await L('mesmo CPF de novo → não repito'); return; }",
 "if (cpfT && cpfOk(cpfT)) { if (!ev.fcRe && E.ordem && ag - E.ordem < 12 * 3600000 && E.cpf === '***' + cpfT.slice(-5)) { if (ev.agenteCpf && !ev.roboCpf && String(env.B911 || '1') !== '0') { try { await cntMais(env, 'b911_passou'); await log(env, 'f2', fone.slice(-4) + ' B911: CONSULTAR CPF do agente — este CPF foi consultado há ' + Math.max(1, Math.round((ag - E.ordem) / 60000)) + ' min; a trava do \"mesmo CPF de novo\" é para o cliente que repete, não para o pedido do agente → consulta de novo'); } catch (e911) {} } else { await L('mesmo CPF de novo → não repito'); return; } }   /* B911 (plantão 24/12, cliente final 4598): o CONSULTAR CPF do agente passava na porta dele (B668: 30 min) e morria aqui, calado — 3 pedidos em 30 min sem consulta e sem devolução. O CPF avisado pelo robô do Chrome (roboCpf) continua na trava. B911 = 0 desliga */"],
["if (!semBen && String(env.B863 || '1') !== '0') { let viv863 = '';",
 "{ const pr911 = String(env.B911_PROM || '1') !== '0' ? tx.match(/ainda\\s+(?:estou|t[ôo]|estamos|vou|vamos)\\s+(?:conferindo|verificando|vendo|olhando|analisando|checando|conferir|verificar|ver|olhar|analisar|checar)|(?:te\\s+(?:respondo|retorno|dou\\s+(?:um\\s+)?retorno|dou\\s+(?:uma\\s+)?resposta)|volto\\s+a\\s+(?:falar|te\\s+(?:chamar|responder))|(?:retorno|respondo)\\s+(?:pra|para)\\s+voc[êe])[^.!?\\n]{0,60}(?:ainda\\s+hoje|hoje\\s+ainda|hoje\\s+mesmo|at[ée]\\s+(?:[àa]s\\s+)?\\d{1,2}\\s*h|em\\s+instantes|daqui\\s+a\\s+pouco|amanh[ãa])/i) : null; if (pr911) { await kvPut1438(env, 'agdesf_' + cv, String(ag), { expirationTtl: 3600 }); await log(env, 'f2', String(r.fone).slice(-4) + ' B911: a mensagem fala em ' + (semBen ? 'benefício não encontrado' : 'margem usada') + ', mas promete retorno na mesma mensagem (\"' + String(pr911[0]).slice(0, 60) + '\") → conversa fica aberta, sem etiqueta de encerramento e sem 00 T'); try { await cntMais(env, 'b911_promessa'); } catch (e) {} continue; } }   /* B911 (plantão 24/12, cliente final 4598): 'a margem para empréstimo novo está toda usada. Ainda estou conferindo se existe outra opção… te respondo ainda hoje' → a nuvem fechou e pôs 00 T no meio da promessa. B911_PROM = 0 desliga */ if (!semBen && String(env.B863 || '1') !== '0') { let viv863 = '';"],
]
s = W.read_text(encoding='utf-8')
assert 'B911' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b911.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b911.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
