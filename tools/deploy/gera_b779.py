#!/usr/bin/env python3
# Gera tools/deploy/publicar/b779.json e aplica em nuvem/worker.js
# B779: toda mensagem que sai pelo WhatsApp Web leva um rodapé EXPLÍCITO com o link do atendimento oficial (antes só alguns tipos, e só com uma setinha).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A = "return k ? t + '\\n\\n_Precisa de atendimento?_ 👇\\n' + WLINK[k] : t; }"
N = ("if (String((env && env.B779) || '1') !== '0') return t + RODAPE779 + (k ? WLINK[k] : WLINK_GERAL779); return k ? t + '\\n\\n_Precisa de atendimento?_ 👇\\n' + WLINK[k] : t; }   "
     "/* B779 (Stefany 22/12 16:38 'o link não está explícito, é só uma setinha… o pessoal é bem leigo'): TODA mensagem do WhatsApp Web (régua, follow-up pós-retenção, avisos) leva o rodapé explícito; sem link próprio → link geral do atendimento oficial (0800 191). B779 = 0 volta ao antigo */")
B = "const WLINK_ET = '6b26e8a8ec567c9cd8fa5591';"
NB = B + " const WLINK_GERAL779 = 'https://wa.me/558001912261?text=Ol%C3%A1%2C%20quero%20falar%20com%20a%20Dinseguro'; const RODAPE779 = '\\n\\n━━━━━━━━━━\\n👉 *Para falar com a nossa equipe, toque no link azul abaixo.* Você vai direto para o WhatsApp oficial de atendimento da Dinseguro:\\n';"
T = [[A, N], [B, NB]]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b779.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'RODAPE779' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
