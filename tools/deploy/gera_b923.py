#!/usr/bin/env python3
# B923 (engenheiro da nuvem, falha 4126): a linha "AUMENTO bônus N: a simulação do aumento não deu oferta → sem bônus · BANCO: motivo"
# virava falha mesmo quando o motivo é recusa do banco por política. Mesmo critério da B872 (fal872): erro passageiro,
# limite, erro técnico ou motivo vazio continuam falha. B923 = 0 desliga. Só muda o registro de falhas.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A = "const falhaTxt = (env, linha) => { const t = String(linha); if (typeof b872Nao === 'function' && b872Nao(env, t)) return '';   /* B872 */"
F = "/* B923 (engenheiro, falha 4126): bônus do aumento recusado pelo BANCO por política não é falha; mesmo critério da B872. B923 = 0 desliga */\nconst b923Nao = (env, t) => { if (String((env && env.B923) || '1') === '0') return false; const m = /^\\S{1,8} AUMENTO bônus \\d: a simulação do aumento não deu oferta → sem bônus · ([\\s\\S]+)$/.exec(t); return !!(m && fal872(env, m[1])); };\n"
N = F + A + " if (b923Nao(env, t)) return '';   /* B923 */"
s = W.read_text(encoding='utf-8')
assert s.count(A) == 1 and 'B923' not in s
W.write_text(s.replace(A, N), encoding='utf-8')
d = raiz / ('tools/deploy/publicar/b923.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b923.json')
d.write_text(json.dumps([[A, N]], ensure_ascii=False, indent=1), encoding='utf-8')
