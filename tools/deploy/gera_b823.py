#!/usr/bin/env python3
# Gera tools/deploy/publicar/b823.json e aplica em nuvem/worker.js
# B823 (plantão do engenheiro 23/12, complemento do B822 — conserto de defeito): PEDIDO COM CLIENTE ESPERANDO NÃO FALHA NA
# PAUSA DO NEW CORBAN. Visto em 23/12 12:07: com a pausa de leituras do B822 ligada (3 a 30 s depois de um "limite de
# requisições"), um pedido TROCA do agente caiu na pausa e voltou "não consegui conferir no New Corban" na hora (o outro
# engenheiro consertou esse ponto com o NC_ESPERA). Aqui a regra vale para todos os caminhos em que há cliente esperando:
#  - pedido do agente à nuvem (PEDIDO À NUVEM: simular, digitar, troca, ajustar dados, consultar…);
#  - trabalho da fila com cliente esperando: pedido do cliente (f2), troca/portabilidade (port) e o link da proposta que o
#    agente digitou (B536).
# Nesses caminhos, a leitura que cairia na pausa ESPERA a pausa acabar (no máximo ~30 s) e segue, em vez de falhar.
# As rotinas de fundo (vídeo do pós-venda, radar, régua, vigias) continuam falhando na hora na pausa, como no B822: são
# elas que têm de ceder a vez. No máximo 6 leituras esperando ao mesmo tempo; as demais falham na hora.
# Contador b823_esperou. Chave B823 = 0 volta ao B822 puro.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 # 0. na pausa: quem tem cliente esperando aguarda; o resto falha na hora (B822)
 ["""&& G8.t > Date.now()) { G8.n++; throw Object.assign(new Error('Limite de requisições do New Corban: leitura adiada, em pausa por mais ' + Math.ceil((G8.t - Date.now()) / 1000) + ' s (B822)'), { status: 429, pausa822: 1 }); }""",
  """&& G8.t > Date.now()) { if (String((env && env.B823) || '1') !== '0' && (G8.f | 0) > 0 && (G8.w | 0) < 6) { G8.w = (G8.w | 0) + 1; try { await new Promise(z8 => setTimeout(z8, Math.max(200, Math.min(31000, G8.t - Date.now() + 300)))); } finally { G8.w = Math.max(0, (G8.w | 0) - 1); } try { await cntMais(env, 'b823_esperou'); } catch (e8) {} }   /* B823: caminho com cliente esperando (ncFrente823) aguarda a pausa acabar e segue */ else { G8.n++; throw Object.assign(new Error('Limite de requisições do New Corban: leitura adiada, em pausa por mais ' + Math.ceil((G8.t - Date.now()) / 1000) + ' s (B822)'), { status: 429, pausa822: 1 }); } }"""],
 # 1. o marcador de "cliente esperando"
 ["""async function ncReq2(env, metodo, caminho, corpo) { const b822 =""",
  """async function ncFrente823(fn) { const G8 = globalThis.__nc822 = globalThis.__nc822 || { t: 0, n: 0 }; G8.f = (G8.f | 0) + 1; try { return await fn(); } finally { G8.f = Math.max(0, (G8.f | 0) - 1); } }   /* B823 (plantão 23/12): marca que o trabalho em andamento tem cliente esperando — as leituras do New Corban feitas dentro dele esperam a pausa do B822 em vez de falhar. B823 = 0 desliga */
async function ncReq2(env, metodo, caminho, corpo) { const b822 ="""],
 # 2. pedido do agente pela nota (Zap)
 ["""    n++; await agFaz(env, String(r.fone), conv, peds[0].c.replace(/[*_`]/g, '').trim());""",
  """    n++; await ncFrente823(() => agFaz(env, String(r.fone), conv, peds[0].c.replace(/[*_`]/g, '').trim()));   /* B823 */"""],
 # 3. pedido do agente pelo robô (Botmaker)
 ["""    const r = await agFaz(env, fone, 'bm:' + h, cmd);""",
  """    const r = await ncFrente823(() => agFaz(env, fone, 'bm:' + h, cmd));   /* B823 */"""],
 # 4. trabalho da fila com cliente esperando
 ["""else if (b.t === 'aglink') await agLink(env, 1); else if (b.t === 'port') await portUmFila(env, b.cpf); else if (b.t === 'f2') await f2UmFila(env, b);""",
  """else if (b.t === 'aglink') await ncFrente823(() => agLink(env, 1)); else if (b.t === 'port') await ncFrente823(() => portUmFila(env, b.cpf)); else if (b.t === 'f2') await ncFrente823(() => f2UmFila(env, b));   /* B823 */"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'ncFrente823' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b823.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
