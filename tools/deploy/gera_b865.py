#!/usr/bin/env python3
# Gera tools/deploy/publicar/b865.json e aplica em nuvem/worker.js (engenheiro 24/12, falha 3973)
# O mesmo encerramento gravado duas vezes em seguida (sem chamado do agente no meio) não é "JÁ estava encerrado".
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = [["    return ' · JÁ estava encerrado desde ' + hm2(+m0.t)",
 "    if (String(env.B865 || '1') !== '0' && ag - +m0.t < 3 * 60000 && q && +q.t > 0 && +q.t <= +m0.t) return '';   /* B865 (engenheiro 24/12, falha 3973): o mesmo encerramento gravado duas vezes em seguida, sem chamado do agente no meio, não é caso chamado de novo; o motivo do chamado citado na linha ('a NUVEM parou…') virava falha falsa. B865 = 0 desliga */\n    return ' · JÁ estava encerrado desde ' + hm2(+m0.t)"]]
s = W.read_text(encoding='utf-8'); assert 'B865' not in s
for i, (a, b) in enumerate(T):
    assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a)); s = s.replace(a, b)
W.write_text(s, encoding='utf-8'); (raiz / 'tools/deploy/publicar/b865.json').write_text(json.dumps(T, ensure_ascii=False, indent=0) + '\n', encoding='utf-8'); print('ok', len(T))
