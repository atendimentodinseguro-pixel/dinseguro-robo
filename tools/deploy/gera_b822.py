#!/usr/bin/env python3
# Gera tools/deploy/publicar/b822.json e aplica em nuvem/worker.js
# B822 (plantão do engenheiro 23/12, conserto de defeito; Stefany 23/12 09:54 "mais automatizado… se auto-aprimorando" e
#       10:12 "Sim tudo"): O NEW CORBAN TEM LIMITE DE LEITURAS EM JANELA CURTA, e a nuvem estourava esse limite sozinha.
# VISTO EM 23/12: a vigia do vídeo do pós-venda lê as observações de 10 propostas seguidas a cada 5 min; quando o New Corban
# responde "Limite de requisições em janela curta atingido", ela continuava batendo nas outras 9 (11 erros em 4 segundos às
# 11:51). Na mesma hora a rotina que manda ao cliente o link da proposta digitada pelo agente (B536) leu o New Corban, levou
# o mesmo "limite" e não mandou nada naquela volta — com cliente esperando o link.
# CONSERTO:
#  1. PAUSA: quando o New Corban responde "limite" (HTTP 429), a nuvem para de LER o New Corban pelo tempo que ele mesmo
#     pede (entre 3 e 30 segundos; 15 se ele não disser). Nesse intervalo as leituras falham na hora, sem bater no New
#     Corban, do mesmo jeito que já falhariam — e o limite se recupera em vez de ser estourado de novo.
#     Não entram na pausa: digitação, simulação e tudo que GRAVA (POST/PUT) e o acompanhamento de operação
#     (/integrations/…), que é cliente esperando.
#  2. VÍDEO DO PÓS-VENDA: no primeiro "limite" a volta para ali, guarda onde parou e continua do mesmo ponto na próxima
#     (antes: seguia batendo e ainda pulava essas propostas até a rodada seguinte, 40 min depois). Uma linha no registro em
#     vez de uma por proposta.
# Contadores: b822_429 (vezes que o New Corban limitou), b822_poupou (leituras que deixaram de bater nele), b822_video.
# Chave B822 = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 # 0. a pausa: leitura não bate no New Corban enquanto ele pede para esperar
 ["""async function ncReq2(env, metodo, caminho, corpo) { const r = await fetch(NC + caminho, {""",
  """async function ncReq2(env, metodo, caminho, corpo) { const b822 = String((env && env.B822) || '1') !== '0'; const G8 = globalThis.__nc822 = globalThis.__nc822 || { t: 0, n: 0 }; if (b822 && metodo === 'GET' && !/^\\/integrations\\//.test(String(caminho)) && G8.t > Date.now()) { G8.n++; throw Object.assign(new Error('Limite de requisições do New Corban: leitura adiada, em pausa por mais ' + Math.ceil((G8.t - Date.now()) / 1000) + ' s (B822)'), { status: 429, pausa822: 1 }); } if (b822 && G8.n > 0 && G8.t <= Date.now()) { const n8 = G8.n; G8.n = 0; try { await cntMais(env, 'b822_poupou', n8); } catch (e8) {} }   /* B822 (plantão 23/12): depois de um "limite de requisições" (429) a nuvem para de LER o New Corban pelo tempo que ele pede (3 a 30 s) — antes cada rotina seguia batendo e estourava o limite de novo (23/12 11:51: 11 erros em 4 s no vídeo do pós-venda e o link do B536 não saiu na volta). Gravações (digitar, simular) e /integrations/ não entram na pausa. B822 = 0 desliga */ const r = await fetch(NC + caminho, {"""],
 # 1. o New Corban avisou o limite → marca a pausa
 ["""{ try { await foneAtend(env, j.data || j); } catch (e) {} }   /* FONE_ATEND */ return j || {}; } throw Object.assign(new Error(""",
  """{ try { await foneAtend(env, j.data || j); } catch (e) {} }   /* FONE_ATEND */ return j || {}; } if (b822 && r.status === 429) { let s8 = 0; try { s8 = +(r.headers && r.headers.get && r.headers.get('retry-after')) || 0; } catch (e8) {} if (!(s8 > 0)) s8 = (j && (+j.retry_after_seconds || +j.retry_after)) || 15; G8.t = Date.now() + Math.max(3, Math.min(30, s8)) * 1000; try { await cntMais(env, 'b822_429'); } catch (e8) {} }   /* B822 */ throw Object.assign(new Error("""],
 # 2. vídeo do pós-venda: conta a posição dentro do lote
 ["""  for (const id of lote) { if (n >= 3 * frx(env)) break; try {
      const ob = await ncReq2(env, 'GET', '/proposals/' + id + '/observations?per_page=10');""",
  """  let i822 = -1; for (const id of lote) { i822++; if (n >= 3 * frx(env)) break; try {
      const ob = await ncReq2(env, 'GET', '/proposals/' + id + '/observations?per_page=10');"""],
 # 3. vídeo do pós-venda: no primeiro "limite" para a volta e guarda onde parou
 ["""    } catch (e) { await log(env, 'erro', 'pós-venda vídeo ' + id + ' ' + String((e && e.message) || e).slice(0, 80)); } }
  return n; }""",
  """    } catch (e) { if (String(env.B822 || '1') !== '0' && e && e.status === 429) { await kp('vid_pos', pos + i822, 86400000); try { await cntMais(env, 'b822_video'); } catch (e8) {} await log(env, 'f2', 'PÓS-VENDA vídeo: New Corban no limite de leituras → parei esta volta na ' + (i822 + 1) + 'ª de ' + lote.length + ' e continuo do mesmo ponto na próxima (B822)'); break; }   /* B822: antes seguia batendo nas outras do lote (uma linha de erro por proposta) e pulava todas até a rodada seguinte */ await log(env, 'erro', 'pós-venda vídeo ' + id + ' ' + String((e && e.message) || e).slice(0, 80)); } }
  return n; }"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if '__nc822' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b822.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
