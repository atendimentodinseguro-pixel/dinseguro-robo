#!/usr/bin/env python3
# Gera tools/deploy/publicar/b771.json e aplica em nuvem/worker.js
# B771: FACTA portabilidade + refin → manda ao cliente SÓ o link da portabilidade (o do refin não abre no começo e vai junto).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "return { semLinkRefaz: String(env.PORT_SEMLINK_REFAZ || '1') !== '0',",
  "return { so1link771: String(env.B771 || '1') !== '0', semLinkRefaz: String(env.PORT_SEMLINK_REFAZ || '1') !== '0',"
])
T.append([
  "o.link2 ? o.link + '\\n' + o.link2 + '\\n\\n_(são 2 links: a troca e o valor novo, assine os dois)_' : o.link)",
  "o.link2 && !D.so1link771 ? o.link + '\\n' + o.link2 + '\\n\\n_(são 2 links: a troca e o valor novo, assine os dois)_' : o.link)   /* B771 (Stefany 22/12 14:50/14:53 'sim'): na FACTA manda só o link da portabilidade; o do refin não abre no começo e vai junto. B771 = 0 volta a mandar os 2 */"
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b771.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'so1link771' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
