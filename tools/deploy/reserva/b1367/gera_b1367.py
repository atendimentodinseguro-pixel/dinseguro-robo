#!/usr/bin/env python3
# B1367 — Quali: resposta "o documento já estava" SEM o status do banco não vale como anexado; a ordem volta sozinha.
# Chat da auditoria da conta 2, 30/12/2026 (Stefany 15:46 "mesmo cliente um anexa doc e outro não").
# uso: python3 tools/deploy/reserva/b1367/gera_b1367.py [--para arquivo.js] [--json --publicar]
#   sem nada: confere que os trechos casam uma vez só no nuvem/worker.js e mostra os tamanhos
#   --para X: grava em X o código com a mudança (para testar numa cópia)
#   --json --publicar: grava o nuvem/worker.js mudado e tools/deploy/publicar/b1367.json (o push desse arquivo publica)
import json, os, sys

aqui = os.path.dirname(os.path.abspath(__file__)); raiz = aqui
while raiz != '/' and not os.path.exists(os.path.join(raiz, 'nuvem', 'worker.js')): raiz = os.path.dirname(raiz)
W = os.path.join(raiz, 'nuvem', 'worker.js'); s = open(W, encoding='utf8').read()
assert '1367' not in s, 'a B1367 já está neste código'

T = []

# 1. a chave e as duas funções pequenas, antes da docRes
a1 = "async function docRes(env, R) {"
n1 = ("/* B1367 (auditoria 30/12/2026; Stefany 15:46 \"mesmo cliente um anexa doc e outro não\", final 8074; mesmo desenho em 28/12): no Quali, com portabilidade + refin do mesmo cliente, o robô anexa no refin e, ao abrir a portabilidade logo depois, responde \"o documento já estava no Quali (frente e verso) — não troquei\" SEM o trecho \"status no banco\" (sinal de que a tela lida não era a do próprio contrato) e não anexa. A nuvem aceitava como anexado, escrevia a nota \"o robô anexou\" e o banco ficava em \"Documentos não encontrados\": só anda com o documento na portabilidade. Em 30/12 o agente chegou a pedir foto nova ao cliente sem precisar. Agora, no Quali, essa resposta não vale como anexado: a ordem volta sozinha ao robô 2 minutos depois, até 2 vezes; na 3ª vale como antes e fica uma linha para o engenheiro. Visto em 30/12 15:56: pedida de novo, a mesma proposta foi anexada na hora e o banco andou em 5 segundos. A causa na tela do robô ainda não foi vista. B1367 = 0 desliga; contadores b1367_tela e b1367_fim. */\n"
      "const b1367On = env => String((env && env.B1367) || '1') !== '0';\n"
      "const tela1367 = (it, d) => /quali/i.test(String((it && it.banco) || '')) && /j[áa] estava/i.test(String(d || '')) && !/status no banco\\s*:/i.test(String(d || ''));\n"
      "const cedo1367 = (x, ag) => +((x && x.nb1367) || 0) > ag;   /* a ordem que voltou ainda não pode ir ao robô */\n")
T.append([a1, n1 + a1])

# 2. na resposta do robô: antes do "o ROBÔ ANEXOU"
a2 = "else if (x.r === 'ok') { if (it.b845 && !(+it.n > 0)) { try { await cntMais(env, 'b845_poupou'); } catch (e845) {} } it.rb = 2; it.tRb = ag; it.rbD = d;"
n2 = ("else if (x.r === 'ok' && b1367On(env) && tela1367(it, d) && (+it.n1367 || 0) < 2) { it.n1367 = (+it.n1367 || 0) + 1; it.rb = 1; it.t = ag + 120000; it.nb1367 = ag + 120000; it.oid = it.num + '_' + ag.toString(36) + 'r' + it.n1367; it.d1367 = d.slice(0, 160); delete it.rbD; delete it.tF; delete it.b845f; await log(env, 'aviso', 'documento ' + (it.banco || '') + ' ' + it.num + ': o robô respondeu \"já estava\" SEM o status do banco → não vale como anexado (a tela lida pode ser a de outra proposta do mesmo cliente); a ordem volta sozinha em 2 min (' + it.n1367 + 'ª de 2, B1367)'); try { await cntMais(env, 'b1367_tela'); } catch (e) {} }   /* B1367 */\n"
      "      else if (x.r === 'ok') { if (b1367On(env) && tela1367(it, d)) { try { await cntMais(env, 'b1367_fim'); await log(env, 'erro', 'B1367 PENDENTE para o engenheiro: documento ' + (it.banco || '') + ' ' + it.num + ': 3 respostas \"já estava\" SEM o status do banco → aceitei como antes; conferir na tela do Quali se o documento está mesmo na proposta'); } catch (e) {} } if (it.b845 && !(+it.n > 0)) { try { await cntMais(env, 'b845_poupou'); } catch (e845) {} } it.rb = 2; it.tRb = ag; it.rbD = d;")
T.append([a2, n2])

# 3. na entrega das ordens ao robô: a que voltou espera os 2 minutos
a3 = "for (const x of (await docLe(env)).filter(x => x && x.rb === 1 && x.oid && Date.now() - (+x.t || 0) < 12 * 3600000)) if (!(await nao933(env, x.num))) D9.push(x);"
n3 = "for (const x of (await docLe(env)).filter(x => x && x.rb === 1 && x.oid && Date.now() - (+x.t || 0) < 12 * 3600000 && !cedo1367(x, Date.now()))) if (!(await nao933(env, x.num))) D9.push(x);   /* B1367 */"
T.append([a3, n3])

n = s
for a, b in T:
    assert n.count(a) == 1, ('trecho não casa uma vez só', a[:80], n.count(a))
    n = n.replace(a, b)
print('%d trecho(s) · %d → %d' % (len(T), len(s), len(n)))

if '--para' in sys.argv:
    open(sys.argv[sys.argv.index('--para') + 1], 'w', encoding='utf8').write(n)
if '--json' in sys.argv:   # mesmo jeito dos outros geradores: grava o worker.js mudado e a lista de trechos [antes, depois]
    open(W, 'w', encoding='utf8').write(n)
    destino = os.path.join(raiz, 'tools', 'deploy', 'publicar', 'b1367.json') if '--publicar' in sys.argv else os.path.join(aqui, 't.json')
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    open(destino, 'w', encoding='utf8').write(json.dumps(T, ensure_ascii=False, indent=1))
    print('gravado', destino)
