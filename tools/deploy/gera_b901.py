#!/usr/bin/env python3
# Gera tools/deploy/prontos/b901.json e aplica em nuvem/worker.js
# B901 (engenheiro 24/12, falhas 4090 e 4081):
# (1) CEP padrão do Amapá: o C6 recusa 68900-000 ("não encontrado") e a troca do cliente do DDD 96 sem endereço parava → CEP de rua de Macapá.
# (2) régua da portabilidade: o "motivo" da reprovação às vezes era a ficha do Dataprev (benefício e CPF) → a ficha sai da escolha e CPF/números longos são mascarados.
# Nenhum texto a cliente muda. Para desfazer: publicar os trechos ao contrário.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["AC: '69900000', AP: '68900000', RR: '69301000' };", "AC: '69900000', AP: '68900073', RR: '69301000' };   /* B901: AP era 68900000, que o C6 não acha */"],
["|CADASTRO DE PROPOSTA|Proposta inclu[ií]da/i.test(t)); const P = [", "|CADASTRO DE PROPOSTA|Proposta inclu[ií]da|CPF do benefici[áa]rio|N[úu]mero do benef[ií]cio|Quantidade de empr[ée]stimos|[ÚU]ltima Consulta Lista Benef[ií]cio/i.test(t)); /* B901: a ficha do Dataprev não é motivo */ const P = ["],
["return (forte || T[0] || '').slice(0, 140); };", "return (forte || T[0] || '').replace(/\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}|\\d{10,}/g, '•••').slice(0, 140); };"],
]
s = W.read_text(encoding='utf-8')
assert 'B901' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
(raiz / 'tools/deploy/prontos/b901.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
