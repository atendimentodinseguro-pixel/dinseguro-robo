#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1213.json (--json --publicar) e aplica em nuvem/worker.js
# B1213 — O BANCO RESERVA NÃO PASSA POR CIMA DA NOTA DO AGENTE NEM DO BANCO QUE JÁ REPROVOU
#
# Falha 5419 (final 0956, 29/12/2026 09:26): o Daycoval não saiu e a nuvem ofereceu o C6, que tinha reprovado o mesmo CPF 3 dias antes, minutos depois de o agente
# escrever "não digitar em nenhum banco" e dizer ao cliente que nenhum banco liberou.
# Antes de passar para o banco reserva: (1) nota do agente mais nova que o pedido mandando não digitar → para e chama o agente; (2) o banco reserva reprovou este CPF
# há menos de 30 dias → vai ao próximo da régua que não reprovou.
# B1213 = 0 desliga.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('/* SIMULAÇÃO DE VERDADE QUE FICOU NO MEIO (estado nsim)',
  '/* B1213 (falha 5419, final 0956, 29/12 09:26): o Daycoval não saiu e a nuvem simulou e ofereceu o C6, que tinha reprovado o mesmo CPF 3 dias antes, minutos depois de o agente escrever "não digitar em nenhum banco" e dizer ao cliente que nenhum banco liberou. A passagem para o banco reserva só olhava o relógio. Agora, antes de simular: (1) nota do agente mais nova que o pedido mandando não digitar → a nuvem para e chama o agente; (2) o banco reserva reprovou este CPF há menos de 30 dias → vai ao próximo da régua que não reprovou; sem nenhum → agente, sem mandar valor ao cliente. Leitura falhou = como antes. B1213 = 0 desliga; contadores b1213_nota, b1213_outro, b1213_semban */\nasync function reserva1213(env, P) { try { if (String((env && env.B1213) || \'1\') === \'0\') return 0; const alt = String(P.altBanco || \'C6\').toUpperCase(), de = (P.tent && P.tent[P.tent.length - 1]) || \'DAYCOVAL\';\n  const para = async (cnt, reg, tx) => { if (!(await f2Troca(env, P, \'nsim\', \'gente\'))) return 1; try { await cntMais(env, cnt); } catch (e) {} await f2Log(env, P, \'B1213: \' + reg); await f2Gente(env, P, tx); return 1; };\n  const o = await ordem950(env, P.fone, P.conv, +P.tSim || +P.tDcy || 0, [\'margem\']); if (o) return await para(\'b1213_nota\', de + \' sem proposta e a nota do agente das \' + hm2(o.t) + \' manda parar ("\' + o.tx.slice(0, 70) + \'") → NÃO simulei no \' + alt + \', agente chamado\', \'o \' + de + \' não saiu e a sua nota das \' + hm2(o.t) + \' manda: "\' + o.tx + \'". A nuvem NÃO simulou no \' + alt + \' e NÃO escreveu ao cliente. Siga a sua nota\');\n  const R30 = await f2Reprov30(env, P.cpf); if (!Array.isArray(R30) || !R30.includes(alt)) return 0; const nx = f2Prox([...new Set((P.tent || []).concat(R30))], !!P.inval, false, +P.idade || 0);\n  if (nx) { P.altBanco = nx; try { await cntMais(env, \'b1213_outro\'); } catch (e) {} await f2Log(env, P, \'B1213: \' + alt + \' reprovou este CPF há menos de 30 dias → o banco reserva passa a ser o \' + nx); return 0; }\n  return await para(\'b1213_semban\', de + \' sem proposta e \' + alt + \' reprovou este CPF há menos de 30 dias → não sobra banco; nada foi mandado ao cliente, agente chamado\', \'o \' + de + \' não saiu, o \' + alt + \' reprovou este CPF há menos de 30 dias e não sobra outro banco. A nuvem NÃO simulou e NÃO mandou valor. Leia a conversa: se ele já teve o retorno, não repita; se não teve, dê o retorno padrão de banco que não aprovou, sem prometer valor\'); } catch (e) { return 0; } }\n/* SIMULAÇÃO DE VERDADE QUE FICOU NO MEIO (estado nsim)')
h("  const de9 = (P.tent && P.tent[P.tent.length - 1]) || 'DAYCOVAL'; P.banco = P.altBanco || 'C6'; P.dcy10 = 1;",
  "  if (await reserva1213(env, P)) return 1;   /* B1213 */\n  const de9 = (P.tent && P.tent[P.tent.length - 1]) || 'DAYCOVAL'; P.banco = P.altBanco || 'C6'; P.dcy10 = 1;")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'async function reserva1213(' not in s, 'o worker já tem a B1213: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1213.json' if '--publicar' in sys.argv else 'hunks-b1213.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
