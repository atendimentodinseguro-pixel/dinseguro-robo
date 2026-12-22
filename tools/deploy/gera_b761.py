#!/usr/bin/env python3
# Gera tools/deploy/publicar/b761.json e aplica em nuvem/worker.js (B761: pedido "passado ao Chrome" a nuvem assume em 1 min; "o Chrome fez" só vale proposta nova).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "const esp9 = Math.max(1, +env.F2_ESPERA_MIN || 10) * 60000;",
  "const esp9 = Math.max(1, +env.F2_ESPERA_MIN || (String(env.B761 || '1') !== '0' ? 1 : 10)) * 60000;   /* B761 */"
])
T.append([
  "async function f2Chrome(env, P) { const ag = Date.now(); const min = Math.round((ag - (+P.tRep || 0)) / 60000); const n59 = await ncTem1559(env, P.cpf);",
  "async function f2Chrome(env, P) { const ag = Date.now(); const min = Math.round((ag - (+P.tRep || 0)) / 60000); const n59 = await ncTem1559(env, P.cpf, undefined, undefined, String(env.B761 || '1') !== '0' ? (+P.tRep || 0) - 120000 : 0);   /* B761 */"
])
T.append([
  "async function ncTem1559(env, cpf, menos, soNovo) {",
  """/* B761 (Stefany 22/12 13:20, cliente final 5757: "passada ao Chrome é sacanagem, já foi configurado para fazer tudo na nuvem — quero que a nuvem mande o link agora"; e 13:14: "digitou errado na FACTA, não tem problema, a proposta cancela sozinha — é só fazer a proposta na margem certa e mandar o link na hora, pedir para desconsiderar o outro"): desde o robô 17.45 (17/12) a central do Chrome NÃO pega mais a fila 'aceitos' (só a aba do Botmaker pegava) → todo pedido passado ao Chrome esperava 10 min à toa. Agora a nuvem assume em 1 min (F2_ESPERA_MIN continua mandando quando existe). E a conferência "o Chrome fez" só aceita proposta criada DEPOIS do repasse: a proposta errada que já existia (link de valor errado) não conta mais como feita — a nuvem digita a certa e manda o link. B761 = 0 volta ao antigo. */
async function ncTem1559(env, cpf, menos, soNovo, desde761) {"""
])
T.append([
  "&& ag - dt(x) < 90 * 864e5 &&",
  "&& ag - dt(x) < 90 * 864e5 && !(+desde761 > 0 && dt(x) + 3 * 3600000 < +desde761) &&"
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b761.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'desde761' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
