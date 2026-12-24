#!/usr/bin/env python3
# Gera tools/deploy/publicar/b869.json e aplica em nuvem/worker.js (engenheiro 24/12, falhas 3974 a 3976)
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = [
 ["const falhaTxt = (env, linha) => { const t = String(linha); if (",
  "const falhaTxt = (env, linha) => { const t = String(linha); if (String((env && env.B869) || '1') !== '0' && /^\\S{1,8} AUMENTO: (?:junto da troca: entra pela conta, mas o banco não deu oferta|entra pela conta \\([^)]*\\), mas a simulação do banco não deu oferta → sem margem de sempre)(?: · [^:·]{2,20}: simulação recusada: [^·]*(?:valor m[ií]nimo|impedido de operar)[^·]*)+$/i.test(t)) return '';   /* B869: aumento recusado por política do banco (valor mínimo, CPF impedido) não é falha; a oferta da troca segue. B869 = 0 desliga */ if ("],
]
s = W.read_text(encoding='utf-8'); assert 'B869' not in s
for a, b in T:
    assert s.count(a) == 1; s = s.replace(a, b)
W.write_text(s, encoding='utf-8'); (raiz / 'tools/deploy/publicar/b869.json').write_text(json.dumps(T, ensure_ascii=False, indent=0) + '\n', encoding='utf-8'); print('ok', len(T))
