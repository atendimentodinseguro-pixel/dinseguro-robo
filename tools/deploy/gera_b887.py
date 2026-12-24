#!/usr/bin/env python3
# Gera tools/deploy/publicar/b887.json e aplica em nuvem/worker.js
# B887 (engenheiro 24/12, falhas 4011 e 4013, final 0764): 'ROBO: <nome> (CPF …): conferir no C6 … se o RG anexado entrou' virava ordem de ANEXAR,
# porque a B816 só reconhecia 'conferir' no começo do pedido. Agora o nome antes dos dois-pontos é ignorado. Nenhum texto novo a cliente. B887 = 0 desliga.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([r"const DOC_CONF816 = /^\s*(confer|verifi|consult|olh[ae]|ver\b|chec)/i;",
r"""const DOC_CONF816 = /^\s*(confer|verifi|consult|olh[ae]|ver\b|chec)/i;
/* B887 (engenheiro 24/12, falhas 4011 e 4013, final 0764): 'Fulano (CPF …): conferir no C6… se o RG anexado entrou' também é pedido de CONFERIR (o nome antes dos dois-pontos é ignorado). Pedido que manda anexar continua sendo de anexar. B887 = 0 desliga */
const docConf887 = (env, tx) => { const t = String(tx || ''); if (DOC_CONF816.test(t)) return true; if (String((env && env.B887) || '1') === '0' || /\banex(ar|a|e|em)\b/i.test(t)) return false; const m = t.match(/^[^:\n]{2,120}:\s*([\s\S]*)$/); return !!m && DOC_CONF816.test(m[1]); };"""])
T.append(["if (doc816On(env) && DOC_CONF816.test(String(mm[1] || '')) &&", "if (doc816On(env) && docConf887(env, mm[1]) &&"])
T.append(["if (doc816On(env) && DOC_CONF816.test(String((o && o.tx) || ''))) return false;", "if (doc816On(env) && docConf887(env, o && o.tx)) return false;"])
s = W.read_text(encoding='utf-8')
assert 'docConf887' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / 'tools/deploy/publicar/b887.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
