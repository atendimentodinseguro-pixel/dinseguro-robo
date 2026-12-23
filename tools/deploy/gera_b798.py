#!/usr/bin/env python3
# Gera tools/deploy/publicar/b798.json (B798 + B799) a partir da diferença entre o worker.js do último commit e o atual.
# B798 (Stefany 22/12 22:54/22:59, OK 23:01): FACTA com 2+ links (troca comum) → mensagens curtas organizadas (abertura, 1 por link, fechamento).
# B799 (Stefany 22/12 22:49, OK 23:01): troca do C6 reprovada vira erro na hora e é refeita fora do C6 (1 vez). Chaves B798 / B799 = 0 desligam.
import json, subprocess, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
base = subprocess.run(['git', 'show', 'HEAD:nuvem/worker.js'], cwd=raiz, capture_output=True, text=True, check=True).stdout
atual = (raiz / 'nuvem' / 'worker.js').read_text(encoding='utf-8')
olds = [
 "    const nums = new Set((op.propostas || []).map(String)); const p = ps.find(x => nums.has(String((x.bank_reference || {}).proposal_number || '')) && (x.bank_reference || {}).formalization_link); if (p) { op.link = p.bank_reference.formalization_link; n++; } }\n  return n; }",
 "      if (await portLinks(D, job)) await D.jobPoe(job); const vivas = job.ops.filter(o => !o.erro);\n",
 "if (D.b772) { try { job.textos = port772(job, vivas, job.textos); } catch (e) {} } await D.jobPoe(job); n++;",
 "    if (job.estado === 'pede_conta' && D.contaSis && !job.retrySis) {",
 "/* B732 — troca SEM LINK não trava mais",
 "return { b775: String(env.B775 || '1') !== '0', b772: String(env.B772 || '1') !== '0',",
]
# o novo de cada trecho sai do arquivo atual: do início do trecho velho (ou do bloco novo) até o fim correspondente
def novo(o):
  if o.startswith('/* B732'):
    i = atual.index('/* B799 — refaz fora do C6'); return atual[i:atual.index(o, i) + len(o)]
  if o.startswith("    if (job.estado === 'pede_conta'"):
    i = atual.index("    if (D.b799 && job.estado === 'enviado'"); return atual[i:atual.index(o, i) + len(o)]
  if o.startswith("    const nums"):
    i = atual.index("    const nums = new Set((op.propostas || []).map(String));\n    if (D.b799"); fim = "if (p) { op.link = p.bank_reference.formalization_link; n++; } }\n  return n; }"; return atual[i:atual.index(fim, i) + len(fim)]
  if o.startswith("      if (await portLinks"):
    i = atual.index(o); fim = "/* B799: só tinha a troca do C6 e ela foi reprovada → refaz fora do C6 já */\n"; return atual[i:atual.index(fim, i) + len(fim)]
  if o.startswith("if (D.b772)"):
    i = atual.index("if (D.b772) { try { job.textos = port772(job, vivas, job.textos); } catch (e) {} } if (D.b798)"); fim = "await D.jobPoe(job); n++;"; return atual[i:atual.index(fim, i) + len(fim)]
  if o.startswith("return { b775"):
    i = atual.index("return { b775: String(env.B775 || '1') !== '0', b772: String(env.B772 || '1') !== '0', b798"); fim = "b799: String(env.B799 || '1') !== '0',"; return atual[i:atual.index(fim, i) + len(fim)]
pares = []
s = base
for o in olds:
  assert s.count(o) == 1, ('velho não único', o[:60]); n = novo(o); pares.append([o, n]); s = s.replace(o, n)
assert s == atual, 'o resultado não bate com o worker.js atual'
(raiz / 'tools' / 'deploy' / 'publicar' / 'b798.json').write_text(json.dumps(pares, ensure_ascii=False, indent=0), encoding='utf-8')
print('ok', len(pares), 'trechos')
