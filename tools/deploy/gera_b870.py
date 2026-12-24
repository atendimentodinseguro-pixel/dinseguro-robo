#!/usr/bin/env python3
# Gera tools/deploy/publicar/b870.json e aplica em nuvem/worker.js
# B870 — DOIS ACERTOS NO AVISO "ESTEIRA DO C6 SEM LEITURA" (B868), achados na revisão logo depois de publicar:
#  1) SÓ PELO WHATSAPP WEB. O B868 confere com o robô vivo há até 5 min, mas o caminho do WhatsApp Web só aceita robô vivo há
#     até 3 min; no intervalo (batida atrasada de 3 a 5 min) o aviso caía no MODELO do Zap, que é pago — e a regra da Stefany
#     (16/12) é: aviso dela sempre pelo WhatsApp Web, modelo só com o computador desligado. O que ela aprovou em 24/12 02:49
#     também foi "avisar pelo WhatsApp Web". Agora, na hora de avisar, a nuvem olha a marca de robô vivo: mais de 2 min e meio
#     sem batida → NÃO avisa agora ('sem web'), não marca como avisado e tenta de novo na conferência seguinte (5 min). A
#     contagem dos 10 min não se perde. Computador desligado de verdade continua sendo o aviso de "robô parado".
#  2) MENOS REPETIÇÃO. Enquanto a esteira continua sem leitura o aviso repetia de 2 em 2 h (até 8 por dia das 8h às 23h); a
#     Stefany disse em 23/12 que chegam avisos demais de falha do sistema. Passa a repetir de 4 em 4 h. B868_REP continua
#     mandando quando estiver configurado.
# Não muda: quando o 1º aviso sai (mais de 30 min sem leitura + 10 min de conferência seguida), o texto, a janela das 8h às
# 23h, para quem vai (só a Stefany), nem a rede de segurança geral dos avisos do WhatsApp Web.
# Chave B870 (0 volta ao B868 como saiu: repete de 2 em 2 h e pode cair no modelo).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
  ["const rep = Math.max(1, Math.min(24, +env.B868_REP || 2)) * 3600000; if (ag - (+(await kq('c6e868_av')) || 0) < rep) return 'já avisei';",
   "const n870 = String(env.B870 || '1') !== '0'; const rep = Math.max(1, Math.min(24, +env.B868_REP || (n870 ? 4 : 2))) * 3600000; if (ag - (+(await kq('c6e868_av')) || 0) < rep) return 'já avisei';   /* B870: repete de 4 em 4 h (eram 2) */\n"
   "  if (n870) { const tb870 = +(await kq('batida_viva')) || 0; if (!tb870 || ag - tb870 > 150000) return 'sem web'; }   /* B870: aviso da Stefany só pelo WhatsApp Web — batida atrasada (o caminho do Web exige robô vivo há até 3 min) cairia no modelo pago; espera a conferência seguinte, sem marcar como avisado */"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'n870' not in s, 'o worker já tem a B870 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b870.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
