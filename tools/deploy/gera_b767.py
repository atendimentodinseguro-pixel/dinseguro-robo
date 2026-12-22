#!/usr/bin/env python3
# Gera tools/deploy/publicar/b767.json e aplica em nuvem/worker.js
# B767: número das opções com 10 ou mais itens saía "undefined" (só havia 1️⃣ a 9️⃣) → 10 em diante com dois emojis (1️⃣0️⃣, 1️⃣1️⃣…).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "const PORT_NUM = ['', '1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣'];",
  "const NUM767 = n => n > 0 ? String(n).split('').map(d => d + '\\uFE0F\\u20E3').join('') : '';   /* B767 (Stefany 22/12 14:15, oferta completa com 10 itens: 'undefined Aumento do INSS' — só havia emoji até o 9; 'se não tiver um número pronto, pode mandar com dois emojis'): 10 em diante = dois emojis (1️⃣0️⃣, 1️⃣1️⃣…) */\nconst PORT_NUM = Array.from({ length: 41 }, (_, n) => NUM767(n));"
])
T.append([
  "const N = ['1️⃣', '2️⃣', '3️⃣', '4️⃣'];",
  "const N = Array.from({ length: 40 }, (_, i) => NUM767(i + 1));   /* B767 */"
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b767.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'NUM767' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
