#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1247.json (--json --publicar) e aplica em nuvem/worker.js
# B1247 — FACTA COM DÍVIDA: O MOTIVO FICA ESCRITO E A STEFANY RECEBE UMA LINHA
#
# Stefany, 29/12/2026 13:52: "Quando tiver isso aí, realmente a gente faz no banco que o cliente não tem dívida. Estava certo antes. Deveria ter me avisado."
#
# A troca de banco por dívida na FACTA já era a regra de 24/12, mas ninguém deixava o motivo escrito. Agora, quando a FACTA baixa o valor depois do link (B1051) e as observações da proposta
# falam em inadimplência, atraso ou retenção, a nuvem põe o motivo e o valor na nota e no chamado do agente, pede que ele escreva o mesmo na proposta nova, e avisa a Stefany uma vez, no
# resumo, sem virar tarefa. Nada muda para o cliente.
#
# B1247 = 0 volta ao de antes. Contador: b1247_divida.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function valor1051(env, P, ag) {',
  '/* B1247 (Stefany 29/12 13:52: "Quando tiver isso aí, realmente a gente faz no banco que o cliente não tem dívida. Estava certo antes. Deveria ter me avisado"): a troca de banco por dívida na FACTA já era a regra de 24/12, mas ninguém deixava o motivo escrito e ela viu só o C6 pagando menos comissão. Agora, quando a FACTA baixa o valor e as observações da proposta falam em inadimplência, atraso ou retenção do contrato, a nuvem (a) põe o motivo e o valor da dívida na nota e no chamado, com o pedido de escrever o mesmo na proposta nova, e (b) avisa a Stefany uma vez, no resumo, sem virar tarefa. Sem achar o motivo nas observações, fica como era. Nada muda para o cliente. B1247 = 0 desliga; contador b1247_divida */\nasync function divida1247(env, P, D) { try { if (String((env && env.B1247) || \'1\') === \'0\' || !P.propNc) return \'\'; const o = await ncReq2(env, \'GET\', \'/proposals/\' + P.propNc + \'/observations?per_page=50\'), T = ((o && o.data) || []).map(z => String((z && z.text) || \'\')); if (!T.some(x => /INADIMPL|RETEN[ÇC][ÃA]O\\s+DO\\s+CONTRATO|PARCELAS?\\s+EM\\s+ATRASO|SUJEITOS?\\s+A\\s+RETEN/i.test(x))) return \'\'; const v = numL2(D.de) - numL2(D.para); return v > 0 ? brl2(v) : \'\'; } catch (e) { return \'\'; } }\nasync function valor1051(env, P, ag) {')
h("  try { await nvNota(env, P, 'O VALOR MUDOU: a FACTA baixou a proposta nº ' + num + ' de R$ ' + D.de + ' para R$ ' + D.para + ' depois que o link saiu (B1051). Agente chamado.'); } catch (e) {}",
  "  const dv47 = await divida1247(env, P, D); if (dv47) { try { await cntMais(env, 'b1247_divida'); await avisaNtfy(env, 'FACTA com dívida: sigo em outro banco', String(P.nomeCard || P.nome || P.nm || 'Cliente') + ', ' + String(P.fEnvio || P.fone || '') + ': a FACTA ia descontar R$ ' + dv47 + ' de parcelas em atraso (o valor caiu de R$ ' + D.de + ' para R$ ' + D.para + '). Pela sua regra de 24/12, o agente vai para o próximo banco com a mesma parcela. É só para você saber.'); } catch (e) {} }   /* B1247 */\n  try { await nvNota(env, P, 'O VALOR MUDOU: a FACTA baixou a proposta nº ' + num + ' de R$ ' + D.de + ' para R$ ' + D.para + ' depois que o link saiu (B1051).' + (dv47 ? ' MOTIVO: o cliente deve R$ ' + dv47 + ' na FACTA (parcelas em atraso). Regra de 24/12: outro banco da régua.' : '') + ' Agente chamado.'); } catch (e) {}")
h("Confira antes se já não existe outra proposta dele e o que as notas dizem.', '', /^bm:/.test(String(P.sid || '')) ? 'Botmaker' : 'Zap'); return true; } catch (e) { try { await log(env, 'erro', String(P && P.fone).slice(-4) + ' B1051: '",
  'Confira antes se já não existe outra proposta dele e o que as notas dizem.\' + (dv47 ? \' CONFIRMADO nas observações: é dívida dele na FACTA, R$ \' + dv47 + \'. Escreva na nota e na observação da proposta nova: "outro banco porque a FACTA cobra R$ \' + dv47 + \' em atraso". Não ofereça a FACTA de volta nem as duas opções.\' : \'\'), \'\', /^bm:/.test(String(P.sid || \'\')) ? \'Botmaker\' : \'Zap\'); return true; } catch (e) { try { await log(env, \'erro\', String(P && P.fone).slice(-4) + \' B1051: \'')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'divida1247' not in s, 'o worker já tem a B1247: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1247.json' if '--publicar' in sys.argv else 'hunks-b1247.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
