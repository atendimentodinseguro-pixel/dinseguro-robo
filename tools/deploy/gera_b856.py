#!/usr/bin/env python3
# Gera tools/deploy/publicar/b856.json e aplica em nuvem/worker.js
# B856 (plantão do engenheiro 23/12, rodada das 20:53 — conserto de 2 defeitos vistos no mesmo cliente; nenhum texto
# novo a cliente, nada muda em quem recebe mensagem):
# (1) ESCOLHA DO CLIENTE PERDIDA QUANDO A DIGITAÇÃO É CORTADA. O cliente respondeu "2" (opção com carência). A nuvem
#     marcou a escolha só na memória da tarefa e foi digitar; a tarefa foi cortada antes de chegar ao banco (o
#     Multicorban demorou) e o relógio retomou a digitação lendo o pedido GRAVADO, que ainda era o de antes do "2":
#     a proposta saiu SEM carência. O mesmo valia para qualquer coisa decidida na hora do aceite (só o 2º benefício,
#     segundo banco, carência pedida pelo agente). Agora, ao seguir para a digitação, o pedido que está em
#     "digitando" é gravado com a escolha ANTES de qualquer espera (o mesmo que o caminho da margem baixa já fazia).
#     Chave B856 = 0 volta ao de antes.
# (2) PEDIDO "ROBO:" DO AGENTE COM MAIS DE 200 CARACTERES ERA IGNORADO EM SILÊNCIO. A leitura da linha
#     "PEDIDO À NUVEM:" só aceitava até 200 caracteres; linha maior não era pedido nenhum, ninguém era avisado, e a
#     nuvem seguiu vigiando e mandou ao cliente o link da proposta que o agente tinha mandado segurar. Agora a linha
#     longa vale quando o pedido é ROBO (texto livre para quem tem tela), até 900 caracteres. Os outros pedidos
#     continuam com o limite de 200. Contador b856_longo. Chave B856_ROBO = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 # (1) a escolha é gravada antes de qualquer espera
 ["""async function f2Segue(env, P, tipo) { if (tipo === 'aceite') { try { if (String(env.META_COMISSAO""",
  """async function f2Segue(env, P, tipo) { if (P && P.st === 'digitando' && String(env.B856 || '1') !== '0') { try { await f2Poe(env, P); } catch (e856) {} }   /* B856 (plantão do engenheiro 23/12): a escolha feita na hora do aceite (opção 2 com carência, só o 2º benefício, segundo banco) ficava só na memória da tarefa; se a tarefa era cortada antes de chegar ao banco, o relógio retomava com o pedido gravado ANTES da escolha e a proposta saía sem a carência. O pedido em 'digitando' é gravado aqui, antes de qualquer espera. B856 = 0 volta ao de antes */ if (tipo === 'aceite') { try { if (String(env.META_COMISSAO"""],
 # o registro da retomada diz quando a carência foi mantida
 ["""await f2Log(env, P, 'a digitação foi cortada antes de chegar ao banco → o relógio retomou (' + P.retoma + 'ª vez)');""",
  """await f2Log(env, P, 'a digitação foi cortada antes de chegar ao banco → o relógio retomou (' + P.retoma + 'ª vez)' + (P.car ? ' · opção COM CARÊNCIA mantida' : ''));"""],
 # (2) pedido ROBO longo
 ["""const AG_RE = /^[ \\t]*(?:☁️?[ \\t]*)?PEDIDO[ \\t]+[ÀA][ \\t]+NUVEM[ \\t]*:[ \\t]*([^\\n]{2,200})$/gim; const agPedido = t => { const ms = [...String(t || '').matchAll(AG_RE)]; return ms.length ? ms[ms.length - 1][1].trim() : ''; };""",
  """const AG_RE = /^[ \\t]*(?:☁️?[ \\t]*)?PEDIDO[ \\t]+[ÀA][ \\t]+NUVEM[ \\t]*:[ \\t]*([^\\n]{2,200})$/gim; const AG_RE856 = /^[ \\t]*(?:☁️?[ \\t]*)?PEDIDO[ \\t]+[ÀA][ \\t]+NUVEM[ \\t]*:[ \\t]*(?=[^\\n]{201})(ROB[OÔ]\\b[^\\n]{2,900})$/gim; const agPedido = (t, env) => { const s = String(t || ''); let ms = [...s.matchAll(AG_RE)]; if (env && String(env.B856_ROBO || '1') !== '0') ms = ms.concat([...s.matchAll(AG_RE856)]).sort((a, b) => a.index - b.index); return ms.length ? ms[ms.length - 1][1].trim() : ''; };   /* B856 (plantão do engenheiro 23/12): a linha do pedido só valia com até 200 caracteres; um pedido ROBO maior (texto livre para quem tem tela) era ignorado em silêncio e a nuvem seguia como se o agente não tivesse pedido nada. Linha longa agora vale quando começa com ROBO (até 900 caracteres); os outros pedidos continuam com 200. B856_ROBO = 0 volta ao de antes */"""],
 ["""c: agPedido(f2TxtMsg(m)) || (String(env.B751""",
  """c: agPedido(f2TxtMsg(m), env) || (String(env.B751"""],
 ["""async function agFaz(env, fone, conv, cmd) { const f4 = fone.slice(-4); if (await naoMexe(env, fone))""",
  """async function agFaz(env, fone, conv, cmd) { const f4 = fone.slice(-4); if (String(cmd || '').length > 200) { try { await cntMais(env, 'b856_longo'); } catch (e856) {} }   /* B856 */ if (await naoMexe(env, fone))"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'AG_RE856' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b856.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
