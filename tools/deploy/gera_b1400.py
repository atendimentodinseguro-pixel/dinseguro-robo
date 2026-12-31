# B1400: gera tools/deploy/publicar/b1400.json e aplica no nuvem/worker.js
import json
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read()
v = "!(['novo', 'cpf', 'fim', 'fgts_of', 'of'].includes(C.st) ||"
n = "!(['novo', 'cpf', 'fim', 'fgts_of', 'of'].includes(C.st) || (C.st === 'noite' && String(env.B1400 || '1') !== '0' && String(env.B1399 || '1') !== '0') /* B1400 (engenheiro 31/12, completa a B1399, falha 6304): CONSULTAR CPF do agente com OUTRO CPF e a consulta CLT esperando o Dataprev caía no INSS. Em 'cons' continua sem mexer (B1121). B1400 = 0 desliga */ ||"
assert s.count(v) == 1; open(P, 'w', encoding='utf-8', newline='').write(s.replace(v, n))
json.dump([[v, n]], open('tools/deploy/publicar/b1400.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
