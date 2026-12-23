#!/usr/bin/env python3
# Gera tools/deploy/publicar/b830.json e aplica em nuvem/worker.js
# B830 (plantão do engenheiro 23/12, rodada das 13:53): DOCUMENTO DO QUALI — A CONFERÊNCIA DO ROBÔ QUE CHEGA DEPOIS DO
# PRAZO PASSA A VALER.
# Como era: 15 min depois de o robô anexar o documento no Quali, a nuvem manda a ordem "só CONFERIR" (o New Corban não
# mostra o que o Quali achou do documento). A nuvem esperava a resposta por 10 min; passou disso, marcava a conferência
# como perdida e NUNCA mais olhava: a resposta do robô, quando chegava (a aba do Quali estava ocupada ou fechada), era
# jogada fora no docRes ("ver !== 1 → continue"). O New Corban segue mostrando PENDENTE, então a Stefany recebia
# "o robô anexou, mas o banco ainda mostra pendência — conferir na tela do banco" a cada 20 min e depois a cada 3 h,
# por até 5 dias, de um documento que o robô sabe conferir sozinho.
# Visto em 23/12: 3 conferências pedidas entre 09:48 e 09:52, com a aba do Quali parada até ~11:10; as 4 propostas do
# Quali da fila chegaram ao 4º aviso à Stefany.
# CONSERTO (só o caso em que a resposta NÃO VEIO no prazo; resposta de erro do robô continua como antes):
#  1. a conferência que passou do prazo fica marcada (verTo) e a resposta atrasada do robô é aceita e tratada igual
#     à resposta no prazo (sem recusa → encerra sem aviso; recusado → agente pede foto nova; em análise → confere depois);
#  2. enquanto a resposta não vem, a nuvem repete a MESMA ordem (mesmo identificador: o robô não confere duas vezes)
#     a cada B830_MIN (30) min, até B830_N (6) vezes, só com a central do robô viva;
#  3. "o banco ainda está analisando → confiro de novo em 15 min" passa a valer também depois do 1º aviso.
# Os avisos à Stefany seguem no mesmo ritmo até a conferência fechar o caso. Sem texto novo para cliente.
# Chave B830 = 0 volta ao de antes. Contadores b830_tarde e b830_denovo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 ["""const DOC_RE = /\\banexa/i;""",
  """const DOC_RE = /\\banexa/i;
const b830On = env => String((env && env.B830) || '1') !== '0';   /* B830 (plantão 23/12): a conferência do documento no Quali que passa do prazo de 10 min não se perde mais — a resposta atrasada do robô vale e a ordem é repetida. B830 = 0 volta ao de antes */"""],
 ["""      if (it.rb === 2 && !(+it.n > 0) && docRoboOn(env, it) && it.banco === 'Quali' && String(env.DOC_VER || '1') !== '0' && it.ver !== 2 && it.ver !== 3) {""",
  """      if (b830On(env) && it.rb === 2 && it.banco === 'Quali' && it.verTo && docRoboOn(env, it) && String(env.DOC_VER || '1') !== '0') { const VER830 = Math.max(5, Math.min(60, +env.DOC_VER_MIN || 15)) * 60000;
        if (it.ver === 1 && +it.n > 0) { if (ag - (+it.tVer || 0) > 10 * 60000) { it.ver = 3; mud = true; } else { fica.push(it); continue; } }
        else if (it.ver === 3 && it.void && (+it.nVerTo || 0) < Math.max(0, Math.min(12, env.B830_N === undefined ? 6 : +env.B830_N || 0)) && ag - (+it.tVer || 0) >= Math.max(15, Math.min(240, +env.B830_MIN || 30)) * 60000 && await docCentralViva(env)) { it.nVerTo = (+it.nVerTo || 0) + 1; it.ver = 1; it.tVer = ag; mud = true; try { await cntMais(env, 'b830_denovo'); } catch (e830) {} await log(env, 'aviso', 'documento Quali ' + it.num + ': a conferência do robô passou do prazo → a mesma ordem de CONFERIR vai de novo (' + it.nVerTo + 'ª vez, B830)'); fica.push(it); continue; }
        else if (!it.ver && !it.void && +it.nVer > 0 && +it.n > 0 && ag - (+it.tRb || 0) >= VER830 && await docCentralViva(env)) { it.ver = 1; it.tVer = ag; it.void = it.num + '_v' + ag.toString(36); mud = true; await log(env, 'aviso', 'documento Quali ' + it.num + ': o banco estava analisando → ordem ao robô para CONFERIR de novo (B830)'); fica.push(it); continue; } }   /* B830: a conferência que passou do prazo é repetida (mesmo identificador) e a que voltou 'em análise' é refeita mesmo depois do 1º aviso */
      if (it.rb === 2 && !(+it.n > 0) && docRoboOn(env, it) && it.banco === 'Quali' && String(env.DOC_VER || '1') !== '0' && it.ver !== 2 && it.ver !== 3) {"""],
 ["""if (it.ver === 1) { if (ag - (+it.tVer || 0) > 10 * 60000) { it.ver = 3; mud = true; } else { fica.push(it); continue; } }""",
  """if (it.ver === 1) { if (ag - (+it.tVer || 0) > 10 * 60000) { it.ver = 3; if (b830On(env)) it.verTo = 1; mud = true; } else { fica.push(it); continue; } }"""],
 ["""const iv = L.find(y => y && y.void && y.void === id9); if (iv) { if (iv.ver !== 1) continue; const st9 =""",
  """const iv = L.find(y => y && y.void && y.void === id9); if (iv) { const tarde830 = b830On(env) && iv.ver === 3 && !!iv.verTo && iv.rb === 2; if (iv.ver !== 1 && !tarde830) continue; if (tarde830) { iv.ver = 1; try { await cntMais(env, 'b830_tarde'); } catch (e830) {} await log(env, 'aviso', 'documento ' + iv.banco + ' ' + iv.num + ': a resposta da conferência chegou depois do prazo (' + Math.round((ag - (+iv.tVer || 0)) / 60000) + ' min) → vale assim mesmo (B830)'); }   /* B830: antes a resposta atrasada era jogada fora e a Stefany recebia 'conferir na tela do banco' para sempre */ const st9 ="""],
 ["""        if (x.r !== 'ok') { iv.ver = 3; await log(env, 'aviso', 'documento ' + iv.banco + ' ' + iv.num + ': o robô não conseguiu conferir (""",
  """        if (x.r !== 'ok') { iv.ver = 3; delete iv.verTo; await log(env, 'aviso', 'documento ' + iv.banco + ' ' + iv.num + ': o robô não conseguiu conferir ("""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'b830On' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b830.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
