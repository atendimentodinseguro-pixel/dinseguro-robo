#!/usr/bin/env python3
# Gera tools/deploy/publicar/b764.json e aplica em nuvem/worker.js
# B764: aumento/bônus nunca pela renda errada — valor do benefício abaixo do mínimo = cota (usa a base) ou PARA; pensão no mínimo sem base de cálculo = PARA (pode ser cota).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "AUM_COTA = 0 desliga */",
  "AUM_COTA = 0 desliga */\n  if (String((c.env && c.env.B764) || '1') !== '0') { const bs64 = nb(c.base);   /* B764 (Stefany 22/12 13:57–13:59, cliente final 5757: pensão por morte em COTA — margem 302,31 = 35% e cartão 43,19 = 5% de uma base de ~R$ 863,80; o cadastro dizia R$ 1.621 e a consulta R$ 1.412; o bônus saiu com parcela de R$ 42 quando o certo era R$ 22,38 — 'corrija na nuvem para nunca errar isso'): (1) valor do benefício ABAIXO do mínimo não existe para benefício inteiro → é cota ou consulta velha: com base de cálculo abaixo do mínimo, a conta é pela base (cota); sem base, NÃO calcula (pede o extrato); (2) PENSÃO exatamente no mínimo sem base de cálculo → pode ser cota escondida: NÃO calcula sem a base do extrato. B764 = 0 desliga tudo; B764_PEN = 0 desliga só a trava (2) */\n    if (!cota9 && bruto > 0 && bruto < AUM.min26 - 0.5) { if (bs64 > 0 && bs64 < AUM.min26 - 0.5) { bruto = bs64; cota9 = 1; } else return { ok: 0, m: 'B764: valor do benefício R$ ' + bruto.toFixed(2) + ' abaixo do salário mínimo e sem base de cálculo do extrato — pedir o extrato antes do aumento (cota de pensão ou consulta desatualizada)' }; }\n    if (!cota9 && String((c.env && c.env.B764_PEN) || '1') !== '0' && F2_PENSAO.includes(esp) && Math.abs(bruto - AUM.min26) < 0.6 && !(bs64 > 0)) return { ok: 0, m: 'B764: pensão no salário mínimo sem base de cálculo do extrato — pedir o extrato antes do aumento (pode ser cota de pensão)' }; }"
])
T.append([
  "const r = aumCalc({ env, valorBeneficio: F.renda, idade: P.idade, especie: P.esp, ddb: F.ddb }); if (!r.ok) { await log(env, 'f2', f4 + ' AUMENTO bônus '",
  "const r = aumCalc({ env, valorBeneficio: F.renda, base: P.extr && P.extr.base, idade: P.idade, especie: P.esp, ddb: F.ddb }); if (!r.ok) { await log(env, 'f2', f4 + ' AUMENTO bônus '"
])
T.append([
  "const r8 = aumCalc({ env, valorBeneficio: F8.renda || F8.valorBeneficio, idade: P.idade, especie: P.esp, ddb: F8.ddb });",
  "const r8 = aumCalc({ env, valorBeneficio: F8.renda || F8.valorBeneficio, base: P.extr && P.extr.base, idade: P.idade, especie: P.esp, ddb: F8.ddb });"
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b764.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'bs64' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
