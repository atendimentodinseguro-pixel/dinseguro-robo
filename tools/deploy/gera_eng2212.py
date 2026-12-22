#!/usr/bin/env python3
# Engenheiro 22/12: RET_OBR (RETOMA 30 MIN não digita para quem disse "Não obrigado") + publica a ANZR_EXISTE (no main desde 19/12, nunca tinha ido ao ar).
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem' / 'worker.js'; s = W.read_text()
a = "map(f2TxtMsg).slice(-3).join(' '))) continue; P.ret30 = ag;"
b = "map(f2TxtMsg).slice(-3).join(' '))) continue; if (String(env.RET_OBR || '1') !== '0' && /n[ãa]o[\\s,.!]*(muito\\s+)?obrigad/i.test(ms.filter(m => m.autor === 'usuario').map(f2TxtMsg).slice(-3).join(' '))) continue;   /* RET_OBR (engenheiro 22/12: cliente disse 'Não obrigado' e a RETOMA digitou mesmo assim): é recusa igual a 'não quero'. RET_OBR = 0 desliga */ P.ret30 = ag;"
if 'RET_OBR' not in s: assert s.count(a) == 1; s = s.replace(a, b); W.write_text(s)
L = s.split('\n'); i = next(k for k, l in enumerate(L) if l.startswith('      /* ANZR_EXISTE (engenheiro 19/12')); novo = '\n'.join(L[i:i+3]) + '\n'
r1 = "      const r1 = await fetch(ZR + '/v2/contacts', { method: 'POST',"
assert L[i+3].startswith(r1) and s.count(r1) == 1
f1 = ": 'erro ') + r1.status; }   /* ANZR_CURA:"; f2 = f1.replace("; }   /*", "; } }   /*"); assert s.count(f2) == 1
(raiz / 'tools/deploy/publicar/eng2212.json').write_text(json.dumps([[a, b], [r1, novo + r1], [f1, f2]], ensure_ascii=False, indent=1) + '\n')
