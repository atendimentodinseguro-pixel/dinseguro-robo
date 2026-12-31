# B1431: gera tools/deploy/publicar/b1431.json e aplica no nuvem/worker.js
import json
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read(); T = []
a = "PAGAMENTO|DOCUMENT))|STEFANY:/.test(f2TxtMsg(m)))   /* 'PENDENTE FORMALIZAÇÃO' é status do banco, não pendência nossa */"
T.append([a, a.replace(".test(f2TxtMsg(m)))", ".test(st1431(env, f2TxtMsg(m))))")])
b = "async function zjPasso(env, r, o) {"
T.append([b, r"""/* B1431 (engenheiro 31/12, falha 6481, final 4509): a nota dizia 'QUA0003656052 (R$ …) PENDENTE, último retorno do banco…' e o relógio das 24 h leu como pendência nossa: avisou a Stefany e chamou o agente à toa. Aqui só sai da leitura o PENDENTE que é o status da proposta: logo depois do número, com 'em/ainda/segue/continua' antes ou 'último retorno' depois. 'PENDENTE:' e 'STEFANY:' continuam segurando. B1431 = 0 desliga */ function st1431(env, tx) { const s = String(tx || ''); try { if (String((env && env.B1431) || '1') === '0') return s; return s.replace(/\b((?:QUA\d{8,}|\d{9,10})(?:\s*\([^()\n]*\))?(?:\s*,?\s*assinada\s*,?)?)\s+(?:(?:(?:em|ainda|segue|continua)\s+)+PENDENTE\b(?=\s*(?:[,.;·]|\n|$))|PENDENTE\b(?=\s*,\s*[úu]ltimo retorno))/g, '$1 (status do banco)'); } catch (e) { return s; } } """ + b])
for x, y in T: assert s.count(x) == 1, (s.count(x), x); s = s.replace(x, y)
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1431.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
