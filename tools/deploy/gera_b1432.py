# B1432: gera tools/deploy/publicar/b1432.json e aplica no nuvem/worker.js
import json
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read(); T = []
a = "if ((mm = cmd.match(/^TELEFONE\\s+(?:CERTO|DO\\s+CLIENTE|WHATSAPP)\\b"
T.append([a, r"""/* B1432 (engenheiro 31/12, falha 6488, final 8685): 'TELEFONE CERTO <cpf> <telefone>' com telefone de 11 números era recusado: o trecho do CPF aceita espaço e engolia o 1º número do telefone. Agora tenta antes o CPF de 11 números certos; não casou = como era. B1432 = 0 desliga */ if ((mm = (String(env.B1432 || '1') !== '0' && cmd.match(/^TELEFONE\s+(?:CERTO|DO\s+CLIENTE|WHATSAPP)\b\s*:?\s*(?:CPF\s*:?\s*)?(\d{3}\.?\d{3}\.?\d{3}[-\/ ]?\d{2})(?!\d)\s*[:\-–—]?\s*(?:TEL(?:EFONE)?\s*:?\s*)?\+?([\d ()\-]{10,20})\s*$/i)) || cmd.match(/^TELEFONE\s+(?:CERTO|DO\s+CLIENTE|WHATSAPP)\b"""])
for x, y in T: assert s.count(x) == 1, (s.count(x), x); s = s.replace(x, y)
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1432.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
