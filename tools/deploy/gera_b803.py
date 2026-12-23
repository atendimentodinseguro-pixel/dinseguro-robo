#!/usr/bin/env python3
# Gera tools/deploy/publicar/b803.json e aplica em nuvem/worker.js
# B803 (Stefany 22/12 22:33 "O QUE ACONTECEU?", caso real 22:05–22:09: cliente do anúncio fez o fluxo do bot do Zap, mandou o CPF, o extrato em PDF
# e perguntou "Tem valor" — ninguém respondeu). Causa: a B783 tratava como "cliente no bot" qualquer conversa em que só o cliente e o bot falaram,
# mesmo depois de o cliente mandar CPF/extrato; e a liberação dos 3 min (bot5) pulava quando a última mensagem era do cliente sem resposta do bot
# ("p4"). Agora: (1) CPF ou arquivo/foto do cliente na conversa → não segura (a nuvem atende na hora); (2) a nuvem segurou e o cliente falou por
# último sem resposta → depois dos 3 min a nuvem entra. Chave B803 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
 ["if (!gente7 && u7 && Date.now() - u7 < 5 * 60000) {",
  "const fez803 = String(env.B803 || '1') !== '0' && m7.some(m => m.autor === 'usuario' && (/(^|\\D)\\d{3}\\.?\\d{3}\\.?\\d{3}-?\\d{2}(\\D|$)/.test(f2TxtMsg(m)) || !['text', 'chat', 'button', 'interactive', 'list', ''].includes(String(((m.mensagem || {}).type) || '').toLowerCase())));   /* B803 (Stefany 22/12 22:33): cliente já mandou CPF ou arquivo (extrato) no fluxo do bot → não segura, a nuvem atende na hora */ if (!gente7 && u7 && Date.now() - u7 < 5 * 60000 && !fez803) {"],
 ["if (!cpf737 && (!dep.length || dep.some(m => m.autor !== 'bot')",
  "if (!cpf737 && ((!dep.length && !(w627 && String(env.B803 || '1') !== '0')) || dep.some(m => m.autor !== 'bot')"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b803.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'fez803' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
