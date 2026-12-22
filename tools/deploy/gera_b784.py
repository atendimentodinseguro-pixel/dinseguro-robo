#!/usr/bin/env python3
# Gera tools/deploy/publicar/b784.json e aplica em nuvem/worker.js
# B784 (Stefany 22/12 18:23 'esse cliente aqui, que era para a nuvem fazer… CLT, pô'): cliente que entrou pelo caminho do INSS,
# não tem benefício e a consulta CLT achou EMPREGO (carteira assinada) mas sem margem / margem baixa / reprovado → é cliente CLT:
# a nuvem manda o "sem crédito CLT + oferta do FGTS" (mesmo fluxo do CLT) em vez do 07 do INSS e não fecha.
# Quem não tem carteira assinada (sem vínculo, matrícula não encontrada, fora da Dataprev) continua no 07 e fecha (regra de 15/12).
# Chave B784 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
 ["  if (C.inss && String(env.INSS_CLT_07 || '1') !== '0') {",
  "  const emp784 = String(env.B784 || '1') !== '0' && /margem/i.test(String(motivo || '')) && !/sem carteira|sem v[ií]nculo|n[ãa]o encontrada|dataprev/i.test(String(motivo || ''));   /* B784 (Stefany 22/12 18:23, cliente CLT que entrou pelo INSS: tinha carteira assinada sem margem, a nuvem mandou o 07 e fechou e o agente fez tudo): INSS sem benefício + EMPREGO achado (sem margem, margem baixa, reprovado) → fluxo CLT (sem crédito + oferta do FGTS), não o 07. B784 = 0 desliga */\n"
  "  if (emp784 && C.inss) { await cltLog(env, C, 'INSS sem benefício, mas tem carteira assinada (' + motivo + ') → fluxo CLT: sem crédito + oferta do FGTS (B784), sem 07'); await cntMais(env, 'b784_inss_clt'); }\n"
  "  if (C.inss && !emp784 && String(env.INSS_CLT_07 || '1') !== '0') {"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b784.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'emp784' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
