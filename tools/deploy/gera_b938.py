#!/usr/bin/env python3
# Gera o arquivo de trechos da B938 e aplica em nuvem/worker.js
# B938 (engenheiro da nuvem 25/12, falha 4210, final 6185): o aviso da retenção (Dia 0) soma o troco das trocas do cliente no mesmo
#   banco de origem (B815), mas somava também a troca REPROVADA na esteira do C6 cuja régua está só esperando o New Corban (B818).
#   Caso real: 2.112,71 (assinada) + 1.384,94 (refeita) + 1.378,95 (reprovada) = R$ 4.876,60 dito ao cliente.
#   Agora a troca reprovada na esteira (ou já marcada pela B818) sai da soma. Nenhum texto novo. B938 = 0 desliga; contador b938_fora.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [[
"const vistos = new Set(); let tot = 0; for (const o of porId.values()) { if (!o || o.fim || String(o.fone || '') !== String(R.fone)",
"const vistos = new Set(); let tot = 0; const l938 = String(env.B938 || '1') !== '0'; let E938 = null; if (l938) { try { E938 = await c6Le(env); } catch (e) {} } for (const o of porId.values()) { if (l938 && o && o !== R && o.c6 && !o.pago && ((+o.e818 || 0) > 0 || (o.num && rep818(((E938 && E938.p) || {})[String(o.num)])))) { try { await cntMais(env, 'b938_fora'); } catch (e) {} continue; }   /* B938 (engenheiro 25/12, final 6185): troca reprovada na esteira do C6 não entra no valor dito ao cliente. B938 = 0 desliga */ if (!o || o.fim || String(o.fone || '') !== String(R.fone)"
]]
s = W.read_text(encoding='utf-8')
assert 'B938' not in s and 'b938' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b938.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b938.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
