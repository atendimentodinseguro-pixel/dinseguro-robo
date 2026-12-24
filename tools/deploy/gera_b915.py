#!/usr/bin/env python3
# Gera o arquivo de trechos da B915 e aplica em nuvem/worker.js
# B915 (plantão do engenheiro 24/12, rodada das 18:53; 7 clientes do CLT de 22 a 24/12, o último às 18:34 — o próprio
#   agente anotou na conversa "ENGENHEIRO: conferir a recusa… parece erro técnico ou de autorização, não reprovação"):
#   na ESPERA DA SELFIE do C6 (o cliente já recebeu o link), a pergunta "já autorizou?" (skip_authorization) às vezes volta
#   'bank.operation_not_authorized Response status was 404 Not Found' no lugar de "esperando a selfie". A nuvem lia isso
#   como reprovação e mandava "seu crédito não foi aprovado" + oferta do FGTS 5 a 20 min depois do link. Prova de que o
#   banco não analisou nada: num caso o cliente nem tinha LIDO a mensagem do link (7 min); em outro, tinha acabado de
#   escrever "autorizado". A mesma resposta aparece na consulta sem selfie de quem nunca autorizou (lá já é tratada como
#   "sem autorização") e, minutos depois, o mesmo CPF volta a responder "esperando a selfie".
#   Agora: com o link já enviado e dentro dos 32 min do link, essa resposta vale como "ainda sem decisão": a nuvem continua
#   esperando a selfie e pergunta de novo ao C6 na cadência de sempre (sem link novo, sem mensagem ao cliente). Se a ÚLTIMA
#   resposta, no fim do prazo, ainda for essa → agente, sem mandar "sem crédito" (igual à B896).
#   Fica como era: reprovação de verdade (bank.credit_policy_denied etc.), a mesma resposta ANTES do link, e a consulta sem
#   selfie. Nenhum texto novo a cliente. Chave B915 = 0 volta ao que era; contadores b915_espera e b915_agente.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A1 = "async function cltC6(env, C, motivo) {\n"
N1 = (
"/* B915 (plantão do engenheiro 24/12, rodada das 18:53; 7 clientes de 22 a 24/12): na espera da selfie do C6 a pergunta \"já autorizou?\" às vezes volta 'bank.operation_not_authorized Response status was 404 Not Found' no lugar de \"esperando a selfie\" — o banco não analisou nada (num caso o cliente nem tinha lido o link) e a nuvem mandava \"crédito não aprovado\" + FGTS. Com o link já enviado e dentro dos 32 min, vale como \"ainda sem decisão\": continua esperando e pergunta de novo na cadência de sempre, sem link novo e sem mensagem; se a última resposta do prazo ainda for essa → agente, sem \"sem crédito\". Antes do link e na consulta sem selfie fica como era. B915 = 0 desliga */\n"
"const b915On = env => String((env && env.B915) || '1') !== '0';\n"
"function b915Nf(I) { return !!I && !!I.term && !I.ok && !I.aut && String(I.code || '') === 'bank.operation_not_authorized' && /\\b404\\b|not found/i.test(String(I.motivo || '')); }\n"
"async function clt915(env, C, I, ag) {\n"
"  if (!b915On(env) || !C || !b915Nf(I) || !(C.c6Link || C.tC6Re)) return false;\n"
"  const tx = (I.code + ' ' + I.motivo).trim().slice(0, 80);\n"
"  if (ag - (+C.tC6 || ag) < 32 * CLT_MIN) {\n"
"    if (!C.n915) await cltLog(env, C, 'B915: na espera da selfie o C6 respondeu \"' + tx + '\" — resposta sem decisão do banco, NÃO é reprovação → continuo esperando a selfie e pergunto de novo, sem mandar \"sem crédito\"');\n"
"    C.n915 = (+C.n915 || 0) + 1;\n"
"    const cad = await c6Cad887(env);\n"
"    if (ag - (+C.tC6Re || +C.tC6 || 0) >= cad * CLT_MIN) { C.ex = C.ex || {}; C.ex.c6 = await cltSimula(env, 'c6', 'clt', { simulation_basis: 'by_full_available', client: cltCli(C), skip_authorization: true }); C.tC6Re = ag; try { await cntMais(env, 'b915_espera'); } catch (e) {} }\n"
"    C.prox = ag + CLT_MIN; await cltPoe(env, C); return true;\n"
"  }\n"
"  C.st = 'agente'; C.prox = 0;\n"
"  await cltLog(env, C, 'B915: não consegui uma decisão do C6 até o fim do prazo da selfie (última resposta: ' + tx + ') → agente (o cliente NÃO recebeu \"sem crédito\")');\n"
"  try { await cntMais(env, 'b915_agente'); } catch (e) {}\n"
"  await cltPoe(env, C);\n"
"  await cltAgente(env, C, 'TAREFA DA NUVEM: na espera da selfie do CLT o C6 respondeu \"' + tx + '\" até o fim do prazo do link — isso NÃO é reprovação e o cliente NÃO recebeu resposta de crédito (ele já recebeu o link de selfie do C6). Veja na conversa se ele fez a selfie, consulte o C6 pelo conector e siga o fluxo.');\n"
"  return true;\n"
"}\n"
)
A2 = "    if (await clt896(env, C, I, ex, ag)) return;   /* B896: erro técnico do C6 não é reprovação */\n"
N2 = "    if (await clt915(env, C, I, ag)) return;   /* B915: 404 na espera da selfie não é reprovação */\n"
T = [
 [A1, N1 + A1],
 [A2, N2 + A2],
]
s = W.read_text(encoding='utf-8')
assert 'B915' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b915.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b915.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
