#!/usr/bin/env python3
# Gera tools/deploy/publicar/b826.json e aplica em nuvem/worker.js
# B826 (plantão do engenheiro 23/12, conserto de defeito visto com cliente real às 12:07): INVALIDEZ ABAIXO DE 60 ANOS
# NÃO VAI PARA A FACTA QUANDO O BANCO DA VEZ NÃO DÁ OFERTA NA HORA DE DIGITAR.
# A regra já existia (f2Prox: no invalidez a FACTA só entra com 60 anos ou mais) e todos os outros caminhos passam a
# idade do cliente. A digitação (f2Digita) chamava a regra SEM a idade — e sem idade a regra deixa a FACTA passar.
# Caso de 23/12: invalidez, 51 anos, pedido no C6; o C6 não deu oferta na redigitação, a nuvem digitou na FACTA, o
# cliente assinou e 6 minutos depois a FACTA cancelou ("cliente fora da regra: idade ou tempo de benefício").
# CONSERTO: a digitação passa a idade para a regra. Invalidez com menos de 60 anos: se o banco da vez não deu oferta, a
# nuvem NÃO digita na FACTA — segue para o C6 (se ainda não tentou) ou devolve ao agente com o motivo, como já faz
# quando nenhum banco dá oferta; a nota ao agente diz para não digitar na FACTA.
# Idade desconhecida, 60 anos ou mais e quem não é invalidez: exatamente como antes. Sem texto novo para cliente.
# Chave B826 = 0 volta ao de antes. Contador b826_semfacta.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = [
 ["""let falha = ''; P.banco = P.banco || 'FACTA'; const feitos = [].concat(P.tent || []).filter(b => b !== P.banco);""",
  """let falha = '', nf826 = ''; P.banco = P.banco || 'FACTA'; const feitos = [].concat(P.tent || []).filter(b => b !== P.banco);"""],
 ["""    bco = !libera ? '' : f2Prox(feitos, inval, !!(f2Np(falha) || P.npFeito)); }""",
  """    { const np826 = !!(f2Np(falha) || P.npFeito), v826 = f2Prox(feitos, inval, np826), on826 = String(env.B826 || '1') !== '0'; bco = !libera ? '' : (on826 ? f2Prox(feitos, inval, np826, +P.idade || 0) : v826); if (libera && on826 && bco !== v826) { nf826 = ' · invalidez com ' + (+P.idade || 0) + ' anos: a FACTA só faz invalidez com 60 anos ou mais — NÃO digitar na FACTA (B826)'; try { await cntMais(env, 'b826_semfacta'); } catch (e826) {} try { await f2Log(env, P, 'B826: invalidez com ' + (+P.idade || 0) + ' anos → ' + feitos[feitos.length - 1] + ' não deu oferta e a FACTA não entra (só com 60 anos ou mais)' + (bco ? ' → ' + bco : ' → devolvo ao agente')); } catch (e826) {} } } }   /* B826 (plantão 23/12, cliente de invalidez com 51 anos digitado na FACTA depois de o C6 não dar oferta; assinou e a FACTA cancelou): a digitação passa a idade para a regra do próximo banco, como os outros caminhos já faziam. B826 = 0 volta ao de antes */"""],
 ["""  if (!of) return para(oque + ' → ' + falha + (P.trocou ? ' · antes: ' + P.trocou : '') + (f2Np(falha) && inval ?""",
  """  if (!of) return para(oque + ' → ' + falha + nf826 + (P.trocou ? ' · antes: ' + P.trocou : '') + (f2Np(falha) && inval ?"""],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'b826_semfacta' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b826.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
