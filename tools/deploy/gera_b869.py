#!/usr/bin/env python3
# Gera tools/deploy/publicar/b869.json e aplica em nuvem/worker.js
# B869 — AJUSTE DE TEXTO do aviso "ESTEIRA DO C6 SEM LEITURA" (B868) no caso da TELA DE LOGIN.
# O B868 saiu com "A aba do C6 está na tela de login. Clicar em Entrar." — uma ordem para a Stefany, e a regra dela é
# não pedir para ela entrar: quem clica no Entrar é o robô/agente. O robô já tenta o Entrar com os dados salvos e chama
# o agente para o clique (16.24, 17.24, 17.53); se mesmo assim a aba continua no login por mais de 30 min, o aviso passa
# a DIZER isso e o que destrava, sem mandar ninguém clicar:
#   "A aba do C6 está na tela de login e o robô não conseguiu entrar sozinho com os dados salvos. O que destrava: 1 clique
#    no Entrar dessa aba."
# Só muda esse texto. Quando avisa, para quem, de quanto em quanto tempo e os outros casos ficam iguais.
# Chave B869 (0 volta ao texto do B868).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
  ["function c6eTexto868(P, min) { const a = (P && P.ab && P.ab.c6) || null;", "function c6eTexto868(P, min, n869) { const a = (P && P.ab && P.ab.c6) || null;"],
  ["else if (a.pw) onde = 'A aba do C6 está na tela de login. Clicar em Entrar.';", "else if (a.pw) onde = n869 === false ? 'A aba do C6 está na tela de login. Clicar em Entrar.' : 'A aba do C6 está na tela de login e o robô não conseguiu entrar sozinho com os dados salvos. O que destrava: 1 clique no Entrar dessa aba.';   /* B869: não manda a Stefany clicar — diz o que aconteceu e o que destrava */"],
  ["const TX = c6eTexto868(P, min); await avisaNtfy(env, TX[0], TX[1]);", "const TX = c6eTexto868(P, min, String(env.B869 || '1') !== '0'); await avisaNtfy(env, TX[0], TX[1]);"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'n869' not in s, 'o worker já tem a B869 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b869.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
