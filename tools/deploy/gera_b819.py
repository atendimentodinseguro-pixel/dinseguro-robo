#!/usr/bin/env python3
# Gera tools/deploy/publicar/b819.json e aplica em nuvem/worker.js
# B819 (Stefany 23/12 09:05: "pega todo mundo que está com portabilidade aguardando desbloqueio, aguardando anuência… pede o
#       cliente para desbloquear, depois pede a anuência, acompanha certinho o contrato… fazer essa regra funcionar";
#       revisão pedida por ela às 09:05 e 10:13; plantão do engenheiro, conserto de defeito com teste e chave).
# Conferido em 23/12 no radar diário do desbloqueio e da anuência (anuWaVarre): das 74 propostas na fase com registro nos
# últimos 5 dias, 30 não receberam NENHUMA cobrança. Dois defeitos:
#  (a) "sem tel" — o radar lia o detalhe de TODAS as propostas da fase na mesma volta (até 150 chamadas seguidas ao
#      New Corban); o New Corban respondia "Limite de requisições em janela curta atingido", o erro era engolido, o
#      telefone ficava vazio e a proposta era marcada "sem tel" PELO DIA INTEIRO. Em 23/12: 18 propostas. A rajada também
#      derrubava as outras leituras da nuvem (a régua das 10:17).
#  (b) "janela aberta" — com a janela de 24 h aberta e alguém tendo escrito nas últimas 3 h (quase sempre a NOSSA própria
#      mensagem da manhã), o radar marcava o DIA INTEIRO como visto e não voltava. Em 22/12: 31 propostas. Caso real: 3 trocas
#      da FACTA paradas em "aguardando desbloqueio" desde 17/12 sem cobrança (5 dias "janela aberta", no 6º "sem tel").
# Agora:
#  1) no máximo RAD_NC_LOTE (12) leituras de detalhe por volta; as outras propostas ficam para a volta seguinte (15 min).
#  2) leitura que falha NÃO marca o dia: marca só 20 min ("New Corban sem resposta") e tenta de novo; limite atingido
#     fecha o orçamento da volta. "sem tel" só quando o New Corban respondeu e o cadastro não tem telefone.
#  3) "janela aberta" marca só 2 horas: o radar volta a olhar e manda pelo Zap quando os dois lados estiverem calados
#     há 3 h (regra B669), em vez de desistir do dia.
# Chave B819 = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 # 1. chave e orçamento da volta
 ["for (const p of L) { if (n >= 6) break; const ev9 = await kq('evo_' + p.id);",
  "const b819 = String(env.B819 || '1') !== '0', max819 = Math.max(4, Math.min(60, +env.RAD_NC_LOTE || 12)); let nc819 = 0;   /* B819 (Stefany 23/12 09:05 'pede o cliente para desbloquear, depois a anuência, acompanha certinho… fazer essa regra funcionar'; conferido em 23/12: 30 de 74 propostas na fase sem NENHUMA cobrança em 5 dias): (1) no máximo RAD_NC_LOTE (12) leituras de detalhe no New Corban por volta — antes eram todas de uma vez, o New Corban respondia 'Limite de requisições' e a proposta era marcada 'sem tel' pelo dia inteiro (18 em 23/12); (2) leitura que falha marca só 20 min e tenta de novo; (3) 'janela aberta' marca só 2 h, não o dia — a nossa própria mensagem da manhã fazia o radar desistir do dia (31 em 22/12). B819 = 0 volta ao de antes. */\n  for (const p of L) { if (n >= 6) break; const ev9 = await kq('evo_' + p.id);"],
 # 2. orçamento: sem vaga nesta volta → fica para a próxima, sem marcar o dia
 ["try { let tel = ''; let det = null; try { det = await ncReq2(env, 'GET', '/proposals/' + p.id); const ph = ((((det && det.data) || det || {}).customer || {}).phones || [])[0];",
  "try { if (b819 && nc819 >= max819) continue;   /* B819: orçamento da volta acabou → esta proposta fica para a próxima volta (15 min), sem marcar o dia */ nc819++; let tel = ''; let det = null; let er819 = ''; try { det = await ncReq2(env, 'GET', '/proposals/' + p.id); const ph = ((((det && det.data) || det || {}).customer || {}).phones || [])[0];"],
 # 3. leitura que falha não vira "sem tel" pelo dia inteiro
 ["tel = (await fonesCpf640(env, (det && det.data) || det || {}))[0] || tel; } catch (e2) {} if (!/^55\\d{10,11}$/.test(tel)) { await kp(k9, 'sem tel', 864e5); continue; }",
  "tel = (await fonesCpf640(env, (det && det.data) || det || {}))[0] || tel; } catch (e2) { er819 = ([e2 && e2.status, String((e2 && e2.message) || '').replace(/HTTP\\s*\\d*/g, '')].filter(Boolean).join(' ').replace(/\\s+/g, ' ').trim() || '?').slice(0, 50); } if (!/^55\\d{10,11}$/.test(tel)) { if (b819 && er819) { await kp(k9, 'New Corban sem resposta', 20 * 60000); if (/429|Limite|Too Many/i.test(er819)) nc819 = max819; try { await cntMais(env, 'b819_ncfalha'); } catch (eC) {} if (!(await kq('b819_log'))) { await kp('b819_log', String(ag), 3600000); await log(env, 'f2', 'RADAR do desbloqueio/anuência: o New Corban veio sem resposta (' + er819 + ') → a cobrança de hoje dessa proposta fica para a próxima volta, sem marcar o dia como visto (B819)'); } continue; } await kp(k9, 'sem tel', 864e5); continue; }"],
 # 4. "janela aberta" não vale mais pelo dia inteiro
 ["if (!viaZap) { await kp(k9, 'janela aberta', 864e5); continue; } }",
  "if (!viaZap) { await kp(k9, 'janela aberta', b819 ? 2 * 3600000 : 864e5); if (b819) { try { await cntMais(env, 'b819_janela'); } catch (eC) {} } continue; } }   /* B819: olha de novo em 2 h (antes: desistia do dia) */"],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'max819' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b819.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
