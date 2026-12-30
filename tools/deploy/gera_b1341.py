# B1341 e B1342 (engenheiro da nuvem 30/12): gera os trechos e aplica no nuvem/worker.js. uso: python3 tools/deploy/gera_b1341.py <pasta de saída>
import json, sys
A = "      if (await encLk(env, fone, P9.conv, F.tU)) { res(fone, 'encerrada'); await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: não sai, caso encerrado por recusa/adiamento (ENC_LINK)'); continue; }\n"
AN = "      if (!bm && F.f === 'link' && String(env.B1341 || '1') !== '0') { const o41 = toque978(env, ms, P && +P.tLink > 0 && P.link === F.link ? +P.tLink : ag - 3 * 864e5, P && P.link === F.link ? P.proposta : '', 'margem', F.link); if (o41) { res(fone, 'link não: nota do agente manda não mandar (B1341)'); try { await cntMais(env, 'b1341_link'); } catch (e) {} await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: o link não sai, a nota do agente das ' + hm2(o41.t) + ' manda não mandar (B1341)'); continue; } }   /* B1341 (engenheiro 30/12, falha 6018, final 1028): o cliente esperava a resposta do advogado, a nota dizia '⛔ NUVEM: não mandar link', e o follow-up da manhã mandou o link. O zelador já respeita essa nota (B1231); agora o follow-up da manhã usa a mesma conferência, no Zap e no WhatsApp Web. B1341 = 0 desliga; contador b1341_link */\n" + A
B1 = "async function ordem950(env, fone, conv, desde, tipos, acao) {"
B1N = """/* B1342 (engenheiro 30/12, falha 6034, final 1060): as trocas estavam gravadas esperando o link, a nota dizia 'não digitar de novo' e 'o link da troca … a nuvem manda quando sair do C6', e a B950 segurou o link. Mesmo princípio da B1276: a própria nota diz que o link é para sair. 'Não mandar link' continua segurando. B1342 = 0 desliga; contador b1276_link */
const LIB1342 = /\\blinks?\\b[^\\n·]{0,80}\\ba\\s+nuvem\\s+manda\\b|\\ba\\s+nuvem\\s+manda\\s+(?:o\\s+link|quando\\s+sair)\\b/i, lib1342 = (env, tx) => LIB1276.test(tx) || (String((env && env.B1342) || '1') !== '0' && LIB1342.test(tx));
""" + B1
B2 = "if (O.length && acao === 'link' && String(env.B1276 || '1') !== '0' && LIB1276.test(tx) && !sobra1276(O).length)"
B3 = "const f = (acao === 'link' && String(env.B1276 || '1') !== '0' && LIB1276.test(tx) ? sobra1276(O) : O)"
P = {'b1341': [[A, AN]], 'b1342': [[B1, B1N], [B2, B2.replace('LIB1276.test(tx)', 'lib1342(env, tx)')], [B3, B3.replace('LIB1276.test(tx)', 'lib1342(env, tx)')]]}
s = open('nuvem/worker.js', encoding='utf8').read()
for k, L in P.items():
    for v, n in L:
        assert s.count(v) == 1, (s.count(v), v[:80]); s = s.replace(v, n)
    json.dump(L, open(sys.argv[1] + '/' + k + '.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
open('nuvem/worker.js', 'w', encoding='utf8').write(s)
