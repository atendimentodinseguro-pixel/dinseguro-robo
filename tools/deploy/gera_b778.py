#!/usr/bin/env python3
# Gera tools/deploy/publicar/b778.json e aplica em nuvem/worker.js
# B778: conversão da Meta da PORTABILIDADE — o produto "Port com Refin" do New Corban (perna da portabilidade) era lido como refin e a comissão não era achada (C6 port: 'sem comissão' → Compra não saía). Refaz das campanhas aceita {dias, reabre}.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append(["function campTipo(d) { const n = String((((d || {}).proposal || {}).product || {}).name || ''); return /portab/i.test(n) ? 'port' : /refin/i.test(n) ? 'refin' : 'novo'; }",
          "function campTipo(d) { const n = String((((d || {}).proposal || {}).product || {}).name || ''); if (String((globalThis.__ENV778 || {}).B778 || '1') !== '0' && /^\\s*port(\\s+com\\s+refin)?\\b/i.test(n) && !/refin\\s+da\\s+port/i.test(n)) return 'port'; return /portab/i.test(n) ? 'port' : /refin/i.test(n) ? 'refin' : 'novo'; }   /* B778 (Stefany 22/12 16:24 'conversões de port, refin, port com refin… não está acusando no gerenciador'): 'Port com Refin' é a perna da PORTABILIDADE (C6: comissão própria na tabela de port) — antes caía como refin e dava 'sem comissão'. B778 = 0 volta ao antigo */"])
T.append(["const desde = new Date(ag - 3 * 3600000).toISOString().slice(0, 10) + 'T00:00:00-03:00';",
          "let o778 = {}; try { o778 = JSON.parse(String(f.v || '{}')) || {}; } catch (e) { o778 = {}; } const d778 = Math.max(0, Math.min(7, +o778.dias || 0)); if (o778.reabre) { try { await env.DB.prepare(\"DELETE FROM kv WHERE k LIKE 'campass_%' AND v IN ('sem comissão', 'sem %')\").run(); } catch (e) {} } const desde = new Date(ag - 3 * 3600000 - d778 * 864e5).toISOString().slice(0, 10) + 'T00:00:00-03:00';   /* B778: refaz de até 7 dias ({\"dias\":N,\"reabre\":1} reabre os 'sem comissão') */"])
T.append(["async function capiCampAss(env, id, d) { try {", "async function capiCampAss(env, id, d) { try { globalThis.__ENV778 = env;"])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b778.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'B778 (Stefany' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
