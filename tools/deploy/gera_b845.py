#!/usr/bin/env python3
# Gera tools/deploy/publicar/b845.json e aplica em nuvem/worker.js
# B845 (plantão do engenheiro 23/12, rodada das 17:53 — conserto de defeito): AVISO FALSO DE "ANEXAR DOCUMENTO" NO QUALI.
# Como era: na 1ª falha do robô a nuvem já avisava a Stefany ("o robô NÃO conseguiu anexar… Anexar na tela do banco")
# e, 10 min depois, mandava o robô de novo sozinha. Em 23/12 (17:06–17:56) foram 4 falhas de TELA do robô do Quali
# ("a tela aberta não é a do contrato", várias ordens seguidas): 2 propostas viraram aviso às 17:06 e foram anexadas
# sozinhas às 17:20; outra ordem, na fila atrás de duas conferências (cada uma levou 5 a 11 min), virou
# "o robô não fez em 8 min (aba do Quali fechada ou parada)" com a aba respondendo o tempo todo.
# CONSERTO (só muda a hora do aviso à Stefany; nada vai a cliente):
# (1) Quali, 1ª falha por estado da TELA (contrato errado na tela, tela carregando, aviso de versão nova): a nuvem
#     segura o aviso e manda o robô de novo em 10 min, como já fazia. Deu certo → ninguém é avisado. Falhou de novo →
#     aviso e agente, como sempre (é a mesma hora em que o agente já era chamado). Nunca segura mais de 25 min.
# (2) Ordem sem resposta em 8 min: se a aba daquele banco respondeu OUTRA ordem nos últimos 8 min, a ordem está na
#     fila do robô → espera até 20 min sem contar como falha. Sem resposta nenhuma da aba, vale o prazo de sempre.
# Contadores: b845_segurou, b845_poupou, b845_fila. Chave B845 = 0 volta ao de antes; B845_N = quantas falhas segura (1).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 # ajudantes
 ["""const b830On = env => String((env && env.B830) || '1') !== '0';""",
  """const b845On = env => String((env && env.B845) || '1') !== '0';   /* B845 (plantão do engenheiro 23/12): a 1ª falha de TELA do robô no documento do Quali não vira aviso à Stefany antes da nova tentativa que a nuvem já fazia sozinha em 10 min; ordem na fila do robô (a aba respondeu outra ordem há pouco) espera até 2,5x o prazo sem contar como falha. B845 = 0 volta ao de antes */
const DOC_TELA845 = /a tela aberta n[ãa]o [ée] a do contrato|ainda estava carregando|vers[ãa]o nova do sistema/i;
const doc845Segura = (env, it) => b845On(env) && !!it && it.rb === 3 && it.banco === 'Quali' && !(+it.n > 0) && (+it.rbR || 0) < Math.max(0, Math.min(3, env.B845_N === undefined ? 1 : +env.B845_N || 0)) && Array.isArray(it.arqs) && it.arqs.length > 0 && DOC_TELA845.test(String(it.rbD || '')) && docRoboOn(env, it);
async function doc845Marca(env, banco, ag) { try { if (!b845On(env) || !banco) return; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('doc845_' + String(banco), String(ag), ag + 3600000).run(); } catch (e) {} }
async function doc845Viva(env, banco, ag, ms) { try { if (!banco) return false; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('doc845_' + String(banco), ag).first(); return !!(r && ag - (+r.v || 0) >= 0 && ag - (+r.v || 0) < ms); } catch (e) { return false; } }
const b830On = env => String((env && env.B830) || '1') !== '0';"""],
 # (2) ordem na fila do robô: não conta os 8 min como falha
 ["""      if (it.rb === 1 && !it.ens) { if (ag - (+it.t || 0) < RB) { fica.push(it); continue; } it.rb = 3;""",
  """      if (it.rb === 1 && !it.ens) { if (ag - (+it.t || 0) < RB) { fica.push(it); continue; } if (b845On(env) && ag - (+it.t || 0) < Math.round(2.5 * RB) && (await doc845Viva(env, it.banco, ag, RB))) { if (!it.b845f) { it.b845f = ag; mud = true; try { await cntMais(env, 'b845_fila'); } catch (e845) {} await log(env, 'aviso', 'documento ' + (it.banco || '') + ' ' + it.num + ': ' + Math.round(RB / 60000) + ' min sem resposta, mas a aba do ' + (it.banco || 'banco') + ' respondeu outra ordem há pouco (esta está na fila do robô) → espero até ' + Math.round(2.5 * RB / 60000) + ' min sem contar como falha (B845)'); } fica.push(it); continue; }   /* B845 */ it.rb = 3;"""],
 # (1) 1ª falha de tela no Quali: segura o aviso até a nova tentativa
 ["""      if (+it.n > 0 && ag - (+it.tAv || 0) < (forte && +it.n >= 3 ?""",
  """      if (forte && doc845Segura(env, it) && ag - (+it.tF || ag) < 25 * 60000) { if (!it.b845) { it.b845 = ag; mud = true; try { await cntMais(env, 'b845_segurou'); } catch (e845) {} await log(env, 'aviso', 'documento Quali ' + it.num + ': 1º tropeço de TELA do robô → a nuvem manda o robô de novo em 10 min ANTES de avisar a Stefany (B845)'); } fica.push(it); continue; }   /* B845: a nova tentativa (10 min) fica logo acima; se ela também falhar, o aviso e o agente saem como sempre */
      if (+it.n > 0 && ag - (+it.tAv || 0) < (forte && +it.n >= 3 ?"""],
 # o registro diz o que vai acontecer de verdade
 ["""': o robô NÃO conseguiu anexar (' + it.rbD + ') → aviso à Stefany');""",
  """': o robô NÃO conseguiu anexar (' + it.rbD + ')' + (doc845Segura(env, it) ? ' → nova tentativa em 10 min antes de avisar a Stefany (B845)' : ' → aviso à Stefany'));"""],
 # a aba respondeu: marca que o banco está vivo (conferência e anexo)
 ["""const st9 = d.includes('status no banco:') ? d.split('status no banco:').pop().trim().slice(0, 80) : d.slice(0, 80); m++;""",
  """const st9 = d.includes('status no banco:') ? d.split('status no banco:').pop().trim().slice(0, 80) : d.slice(0, 80); m++; await doc845Marca(env, iv.banco, ag);"""],
 ["""      const it = L.find(y => y && y.oid && y.oid === id9); if (!it || it.rb === 2) continue;""",
  """      const it = L.find(y => y && y.oid && y.oid === id9); if (!it || it.rb === 2) continue; await doc845Marca(env, it.banco, ag);"""],
 # contador: a nova tentativa resolveu sem aviso
 ["""      else if (x.r === 'ok') { it.rb = 2; it.tRb = ag; it.rbD = d;""",
  """      else if (x.r === 'ok') { if (it.b845 && !(+it.n > 0)) { try { await cntMais(env, 'b845_poupou'); } catch (e845) {} } it.rb = 2; it.tRb = ag; it.rbD = d;"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'b845On' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b845.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
