#!/usr/bin/env python3
# Gera tools/deploy/publicar/b807.json e aplica em nuvem/worker.js
# B807 — conserto da B805 (Stefany 23/12 00:01 'sim'), visto no 1º uso real (23/12 00:04): o pedido AJUSTAR DADOS conta=extrato voltou com
# "sem extrato na conversa". A leitura do extrato procura o PDF nas últimas mensagens da conversa do Zap; numa conversa longa (dezenas de notas
# depois do extrato) o PDF sai dessa página e a nuvem acha que não há extrato — embora ela mesma tenha lido e guardado esse extrato de manhã.
# Agora, quando a busca na conversa não acha conta, a B805 usa a leitura do extrato que a nuvem guardou (kv extr_<telefone>, até 36 h).
# Chave B807 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
FN = r"""async function extCache807(env, P) { try { if (String(env.B807 || '1') === '0' || !P || !P.fone) return null; const c = JSON.parse((await kvGet1438(env, 'extr_' + String(P.fone).slice(-13))) || 'null'); if (!c || !c.r || !c.r.ok) return null; const t = +String(c.id || '').split(':')[0] || 0; if (!t || Date.now() - t > 36 * 3600000) return null; return c.r; } catch (e) { return null; } }   /* B807: a leitura do extrato que a nuvem já guardou (até 36 h), para quando o PDF saiu da página de mensagens da conversa */
"""
T = [
 ["function contaExt805(E) {", FN + "function contaExt805(E) {"],
 ["let E5 = null; try { E5 = await f2ExtratoVe(env, P); } catch (e) {} const c5 = contaExt805(E5);",
  "let E5 = null; try { E5 = await f2ExtratoVe(env, P); } catch (e) {} if (!contaExt805(E5)) { const E7 = await extCache807(env, P); if (E7) E5 = E7; }   /* B807 */ const c5 = contaExt805(E5);"],
 ["try { const c5 = contaExt805(await f2ExtratoVe(env, P)); if (c5) {",
  "try { let E8 = null; try { E8 = await f2ExtratoVe(env, P); } catch (e) {} const c5 = contaExt805(E8) || contaExt805(await extCache807(env, P));   /* B807 */ if (c5) {"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'extCache807' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b807.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
