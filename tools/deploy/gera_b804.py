#!/usr/bin/env python3
# Gera tools/deploy/publicar/b804.json e aplica em nuvem/worker.js
# B804 (Stefany 22/12 23:04 'o cliente sem anexar documento no C6 é um erro grave… falou que ia anexar, não anexou' · 23:13 'C6 Autorizador: robô anexar
# é muito importante'). Caso de 22/12: o cliente mandou a CNH, a nuvem mandou o robô anexar, o robô abriu a proposta, viu a atividade "ANALISE CREDITO"
# e devolveu "(não é documento pendente) — não mexi" com resultado ok. A nuvem gravou "o ROBÔ ANEXOU" e pôs na conversa a nota "o robô do Chrome anexou
# o documento" — falso. Mais tarde o C6 voltou a pedir o documento e ninguém mandou o robô de novo: a proposta ficou parada em DOCUMENTOS PENDENTES.
# Agora: (1) esse retorno do robô NÃO vira "anexou" nem nota na conversa: o arquivo fica guardado e o pedido passa a "de olho" (rb = 6);
# (2) de 10 em 10 min (8h–21h) a nuvem olha a esteira do C6 lida pelo robô: a proposta voltou a pedir documento → ordem nova ao robô com o mesmo arquivo.
# Vale até 5 dias (a vida do pedido). Chave B804 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
 ["      else if (x.r === 'ok') { it.rb = 2; it.tRb = ag; it.rbD = d; await log(env, 'aviso', 'documento ' + (it.banco || '') + ' ' + it.num + ': o ROBÔ ANEXOU ('",
  "      else if (x.r === 'ok' && String(env.B804 || '1') !== '0' && it.banco === 'C6' && /n[ãa]o [ée] documento pendente/i.test(d)) { it.rb = 6; it.tRb = ag; it.t6 = ag; it.rbD = d; await log(env, 'aviso', 'documento C6 ' + it.num + ': o robô NÃO anexou — no banco a atividade agora não é documento pendente (' + d.slice(0, 90) + ') → o arquivo fica guardado; se o C6 voltar a pedir o documento, mando o robô de novo (B804)'); try { await cntMais(env, 'b804_nao_pendente'); } catch (e) {} }   /* B804 (Stefany 22/12 23:04): 'não mexi' não é 'anexou' */\n      else if (x.r === 'ok') { it.rb = 2; it.tRb = ag; it.rbD = d; await log(env, 'aviso', 'documento ' + (it.banco || '') + ' ' + it.num + ': o ROBÔ ANEXOU ('"],
 ["      if (forte && !it.t0) { it.t0 = +it.t || ag; mud = true; }\n",
  "      if (forte && !it.t0) { it.t0 = +it.t || ag; mud = true; }\n      if (it.rb === 6 && String(env.B804 || '1') !== '0') { if (ag - (+it.t6 || 0) < 10 * 60000) { fica.push(it); continue; } it.t6 = ag; mud = true; let pede804 = ''; try { const E6 = await c6Le(env); const e6 = E6 && E6.p && E6.p[String(it.num)]; if (e6 && ag - (+E6.tl || +E6.t || 0) < 30 * 60000 && /ENVIO DOC|PENDENTE DOC|DOCUMENTOS? PEND/i.test(c6Txt(e6))) pede804 = c6Txt(e6); } catch (e) {} if (!pede804 || !Array.isArray(it.arqs) || !it.arqs.length || !docRoboOn(env, it) || !(await docCentralViva(env))) { fica.push(it); continue; } it.rbR = (+it.rbR || 0) + 1; it.rbD0 = String(it.rbD || '').slice(0, 120); it.rb = 1; it.t = ag; it.oid = it.num + '_' + ag.toString(36); delete it.rbD; delete it.tF; delete it.agF; it.n = 0; it.ens = docC6Ens(env, it) && String(env.DOC_ROBO_C6 || 'ensaio') !== '0' && !(await docC6Real(env)) ? 1 : 0; fica.push(it); try { await cntMais(env, 'b804_reenvio'); } catch (e) {} await log(env, 'aviso', 'documento C6 ' + it.num + ': o C6 VOLTOU a pedir o documento (' + pede804.slice(0, 60) + ') → ordem nova ao robô com o arquivo que o cliente já mandou (B804)'); continue; }   /* B804: de olho na esteira do C6 */\n"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'b804_nao_pendente' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b804.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
