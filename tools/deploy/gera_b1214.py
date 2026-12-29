#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1214.json (--json --publicar) e aplica em nuvem/worker.js
# B1214 — CANCELAR NO C6 A PROPOSTA SEM ASSINATURA EM QUE O PRAZO PASSA DO FIM DA PENSÃO
#
# 29/12/2026 (final 8540): a pensão termina em 2035 e a troca do C6 foi digitada em 108x, que passaria do fim do benefício (o INSS recusa: "prazo maior que a
# extinção da cota"). O link certo, em 96x, só pode ir depois que a antiga, SEM assinatura, sair: o C6 junta tudo no mesmo link.
# O comando da B977 passa a aceitar também: CANCELAR C6 <nº> PRAZO PASSA DO FIM DA PENSÃO. As travas são as mesmas: é do C6, é deste cliente e não tem assinatura.
# Proposta assinada nunca se cancela.
# B1214 = 0 desliga. Contador: b1214_prazo.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('function le977(cmd) {',
  '/* B1214 (29/12, final 8540): pensão que termina em 2035 com a troca do C6 digitada em 108x, que passaria do fim do benefício (o INSS recusa: "prazo maior que a extinção da cota"). Para mandar o link em 96x, a antiga, SEM assinatura, precisa sair antes: o C6 junta tudo no mesmo link. O comando da B977 passa a aceitar também este motivo: CANCELAR C6 <nº> PRAZO PASSA DO FIM DA PENSÃO. As travas são as mesmas (do C6, deste cliente, sem assinatura; assinada nunca). B1214 = 0 desliga; contador b1214_prazo */\nconst b1214On = env => String((env && env.B1214) || \'1\') !== \'0\', PRAZO1214 = /\\bPRAZO\\b[^.;]{0,60}\\b(?:PENSAO|BENEFICIO|EXTINCAO|COTA)\\b/;\nfunction le977(cmd, env) { const on14 = b1214On(env);')
h("  if (!/\\bCONTA\\b[^.;]{0,40}\\bERRAD|\\bERRAD\\w*\\b[^.;]{0,20}\\bCONTA\\b|\\bOUTRA CONTA\\b|\\bCONTA TROCADA\\b/.test(t)) return { erro: 'no C6 eu só cancelo proposta SEM assinatura e com a CONTA ERRADA (regra B503). Se for isso, peça: CANCELAR C6 <nº da proposta> CONTA ERRADA. Outro motivo",
  "  const pz14 = on14 && PRAZO1214.test(t) ? 1 : 0; if (!pz14 && !/\\bCONTA\\b[^.;]{0,40}\\bERRAD|\\bERRAD\\w*\\b[^.;]{0,20}\\bCONTA\\b|\\bOUTRA CONTA\\b|\\bCONTA TROCADA\\b/.test(t)) return { erro: 'no C6 eu só cancelo proposta SEM assinatura e com a CONTA ERRADA (regra B503)' + (on14 ? ' ou com o PRAZO que passa do fim da pensão (B1214)' : '') + '. Se for isso, peça: CANCELAR C6 <nº da proposta> CONTA ERRADA' + (on14 ? ', ou CANCELAR C6 <nº da proposta> PRAZO PASSA DO FIM DA PENSÃO' : '') + '. Outro motivo")
h("return { erro: 'não achei o número da proposta do C6: peça CANCELAR C6 <nº da proposta> CONTA ERRADA' }; return { nums: nums.slice(0, 8) }; }",
  "return { erro: 'não achei o número da proposta do C6: peça CANCELAR C6 <nº da proposta> CONTA ERRADA' }; return Object.assign({ nums: nums.slice(0, 8) }, pz14 ? { prazo: 1 } : {}); }")
h('async function canc977(env, P, fone, conv, q) {',
  "async function canc977(env, P, fone, conv, q) { const mot14 = q && q.prazo ? 'prazo passa do fim da pensão' : 'conta errada';   /* B1214 */")
h('  if (cpf) { try { const J = await portDeps(env).jobLe(cpf), tr = J &&',
  '  if (cpf && !q.prazo) { try { const J = await portDeps(env).jobLe(cpf), tr = J &&')
h("Repetir não adianta: escreva ENGENHEIRO: cancelar no C6 a ' + ruim.num + ', conta errada, sem assinatura');",
  "Repetir não adianta: escreva ENGENHEIRO: cancelar no C6 a ' + ruim.num + ', ' + mot14 + ', sem assinatura');")
h("{ par, de: 'pedido do agente: conta errada (B977)' });",
  "{ par, de: 'pedido do agente: ' + mot14 + ' (B977)' });")
h("try { await cntMais(env, 'b977_ordem', k); } catch (e) {} await log(env, 'f2', String(fone).slice(-4) + ' B977: pedido do agente → ordem ao robô para cancelar no C6 ' + alvo.join(', ') + ' (sem assinatura, conta errada)');",
  "try { await cntMais(env, 'b977_ordem', k); if (q.prazo) await cntMais(env, 'b1214_prazo'); } catch (e) {} await log(env, 'f2', String(fone).slice(-4) + ' B977: pedido do agente → ordem ao robô para cancelar no C6 ' + alvo.join(', ') + ' (sem assinatura, ' + mot14 + ')');")
h("'ordem ao robô para CANCELAR no C6 a ' + alvo.join(' e ') + ' (sem assinatura, conta errada). Ele confere",
  "'ordem ao robô para CANCELAR no C6 a ' + alvo.join(' e ') + ' (sem assinatura, ' + mot14 + '). Ele confere")
h("const boas = M.filter(x => x.r === 'ok').map(x => x.num), ruins = M.filter(x => x.r !== 'ok'); try { await cntMais(env, 'b977_fim'); } catch (e) {}",
  "const boas = M.filter(x => x.r === 'ok').map(x => x.num), ruins = M.filter(x => x.r !== 'ok'), pz14 = M.every(x => /prazo passa/.test(String(x.de || '')));   /* B1214 */ try { await cntMais(env, 'b977_fim'); } catch (e) {}")
h("'. Assinada → não se cancela: STEFANY: PENDENTE, com a conta certa. Robô parado",
  "(pz14 ? '. Assinada → não se cancela: STEFANY: PENDENTE, dizendo que o prazo passa do fim da pensão' : '. Assinada → não se cancela: STEFANY: PENDENTE, com a conta certa') + '. Robô parado")
h("boas.join(' e ') + ' (conta errada). Confira no New Corban que só a certa está aberta e mande o link dela agora; se ainda não refez, refaça na conta certa e mande o link', '');",
  "boas.join(' e ') + (pz14 ? ' (o prazo passava do fim da pensão). Confira no New Corban que ela saiu, simule de novo no prazo que termina antes do fim da pensão, digite e mande o link novo' : ' (conta errada). Confira no New Corban que só a certa está aberta e mande o link dela agora; se ainda não refez, refaça na conta certa e mande o link'), '');")
h('const q977 = b977On(env) ? le977(cmd) : null;',
  'const q977 = b977On(env) ? le977(cmd, env) : null;')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1214_prazo' not in s, 'o worker já tem a B1214: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1214.json' if '--publicar' in sys.argv else 'hunks-b1214.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
