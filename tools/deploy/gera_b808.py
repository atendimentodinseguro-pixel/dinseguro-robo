#!/usr/bin/env python3
# Gera tools/deploy/publicar/b808.json e aplica em nuvem/worker.js
# B808 (Stefany 22/12 23:22 'ficou sem digitar porque era no Daycoval' · 23/12 00:01 'resolva agora… Daycoval sem ficha'). Caso de 22/12: cliente de
# invalidez aceitou às 08:38, a régua mandava DAYCOVAL e o pedido foi passado ao Chrome SEM ficha (o agente pediu a digitação para um cliente sem
# pedido guardado). A B765 só entrega ao robô do portal o pedido que leva a ficha; sem ela o pedido ia para a fila 'aceitos' comum, que a central do
# robô não lê mais → ninguém digitou e o cliente ficou o dia inteiro esperando.
# Agora: pedido do DAYCOVAL sem ficha → a nuvem busca a ficha no FullConsig antes de passar ao Chrome (o robô do portal recebe pronto).
# Não conseguiu a ficha → segue como antes e o registro diz por quê. Chave B808 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
 ["P.porque = porque; if (String(env.B765 || '1') !== '0' && P.ficha && (/DAYCOVAL/i.test(String(P.banco || '')) || String((P.tent || [])[0] || '') === 'DAYCOVAL')) { P.dcy765 = 1;",
  "P.porque = porque; if (String(env.B808 || '1') !== '0' && String(env.B765 || '1') !== '0' && !P.ficha && P.cpf && (/DAYCOVAL/i.test(String(P.banco || '')) || String((P.tent || [])[0] || '') === 'DAYCOVAL')) { let e808 = 'erro'; try { e808 = await f2Reficha(env, P); } catch (e) { e808 = String((e && e.message) || e).slice(0, 60); } try { await cntMais(env, e808 ? 'b808_sem_ficha' : 'b808_ficha'); } catch (e) {} await log(env, 'f2', String(P.fone).slice(-4) + ' B808: pedido do DAYCOVAL sem ficha → ' + (P.ficha ? 'busquei a ficha no FullConsig; vai pronto para o robô do portal' : 'não consegui a ficha (' + String(e808 || '?').slice(0, 70) + ') → segue pelo caminho antigo')); }   /* B808 (Stefany 22/12 23:22) */ if (String(env.B765 || '1') !== '0' && P.ficha && (/DAYCOVAL/i.test(String(P.banco || '')) || String((P.tent || [])[0] || '') === 'DAYCOVAL')) { P.dcy765 = 1;"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'b808_ficha' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b808.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
