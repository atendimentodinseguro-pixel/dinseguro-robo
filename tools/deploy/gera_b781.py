#!/usr/bin/env python3
# Gera tools/deploy/publicar/b781.json e aplica em nuvem/worker.js
# B781 (Stefany 22/12 18:08): o CLT não pode ficar aberto esperando. Sem retorno em 30 min (sem margem + oferta do FGTS, não mandou o CPF)
# ou FGTS sem autorizar → a nuvem manda o aviso padrão de encerramento (portas abertas, o mesmo F2_TENC do INSS) e fecha a conversa.
# Fora das 8h–21h o aviso e o fechamento ficam para as 8h05. Chave B781 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A1 = "if (ag - (+C.tFgtsOf || ag) >= 30 * CLT_MIN) return cltFecha(env, C, CLT_ET_N, 'fgtsMudo', 'não respondeu a oferta do FGTS em 30 min');"
N1 = "if (ag - (+C.tFgtsOf || ag) >= 30 * CLT_MIN) return clt781Enc(env, C, ag, h, CLT_ET_N, 'fgtsMudo', 'não respondeu a oferta do FGTS em 30 min');"
A2 = "if (desde >= 60 * CLT_MIN && C.cob) return cltFecha(env, C, CLT_ET_R, 'fgtsNaoAut', 'quis o FGTS e não autorizou os bancos');"
N2 = "if (desde >= 60 * CLT_MIN && C.cob) return clt781Enc(env, C, ag, h, CLT_ET_R, 'fgtsNaoAut', 'quis o FGTS e não autorizou os bancos');"
A3 = "if (ag - (+C.tCpf || ag) > 2 * 60 * CLT_MIN) {"
N3 = ("if (String(env.B781 || '1') !== '0') { const fal781 = 30 * CLT_MIN - (ag - (+C.tCpf || ag)); if (fal781 <= 0) return clt781Enc(env, C, ag, h, null, null, 'não mandou o CPF em 30 min'); "
      "prox(Math.max(1, Math.ceil(fal781 / CLT_MIN))); return cltPoe(env, C); }   /* B781: sem CPF em 30 min → aviso de encerramento e fecha (antes: saía do fluxo em 2 h e ficava aberto) */\n    " + A3)
A4 = "async function cltVolta(env, C, ag) {"
N4 = ("/* B781 (Stefany 22/12 18:08 'CLT é ticket baixo e muito volume… passou de meia hora sem retorno, avisar o cliente que está encerrando, portas abertas, e fecha'): "
      "encerramento automático do CLT com o aviso padrão (F2_TENC, o mesmo do INSS). Fora das 8h–21h o aviso e o fechamento ficam para as 8h05; com a janela de 24 h vencida fecha sem aviso. B781 = 0 volta a fechar sem aviso */\n"
      "async function clt781Enc(env, C, ag, h, etq, stage, motivo) { if (String(env.B781 || '1') === '0') return cltFecha(env, C, etq, stage, motivo); "
      "if (h < 8 || h >= 21) { if (!C.enc781) { C.enc781 = 1; await cltLog(env, C, motivo + ' — fora do horário: o aviso de encerramento e o fechamento ficam para as 8h'); } C.prox = cltProxH(ag, 8, 5); return cltPoe(env, C); } "
      "if (+C.tCli > 0 && ag - +C.tCli > 23 * 3600000) return cltFecha(env, C, etq, stage, motivo + ' (janela de 24 h vencida: fechado sem aviso)'); "
      "const ok = await cltManda(env, C, F2_TENC(C.nm || '', h)); await cntMais(env, 'clt_enc781'); "
      "return cltFecha(env, C, etq, stage, motivo + (ok ? ' — avisei o encerramento (portas abertas)' : ' — o aviso de encerramento NÃO saiu')); }\n" + A4)
T = [[A1, N1], [A2, N2], [A3, N3], [A4, N4]]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b781.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'clt781Enc' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
