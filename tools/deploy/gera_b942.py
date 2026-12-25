#!/usr/bin/env python3
# Gera o arquivo de trechos da B942 e aplica em nuvem/worker.js
# B942 (plantão do engenheiro 25/12, falha 4235, final 8606): o agente pede "ROBO: simular no C6 o refinanciamento…" (ou a margem), a nuvem
#   simula na hora e "devolve ao agente" — mas a chamada ia com a marca do caminho ANTIGO (aba do claude.ai que clicava "Executar agora",
#   parada desde 04/12), então o agente nunca recebia. Caso real: renovação APROVADA às 17:10:55 e o cliente ouviu "não ficou pronta hoje" às 17:49.
#   (1) o resultado vai pela chamada normal do agente; (2) o mesmo pedido em 30 min recebe o resultado guardado, em vez de ir para a fila do robô.
#   Nenhum texto a cliente. B942 = 0 desliga; contadores b942_devolve, b942_denovo.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["const v890 = await kvGet1438(env, kR); if (v890 && !(b890 && String(v890) === 'livre')) return 0;",
 "const v890 = await kvGet1438(env, kR); if (await roboDeNovo942(env, fone, conv, P, v890)) return 1; if (v890 && !(b890 && String(v890) === 'livre')) return 0;"],
["async function roboRefin(env, fone, conv, P, txt) {",
 """/* B942 (plantão 25/12, falha 4235, final 8606): o resultado da simulação/margem pedida pelo agente (ROBO_REFIN, ROBO_MARGEM) saía pela chamada antiga (aba do claude.ai, parada desde 04/12) e o agente nunca recebia; renovação aprovada ficou 40 min parada. Agora vai pela chamada normal do agente, e o mesmo pedido em 30 min recebe o resultado guardado na trava em vez de ir para a fila do robô. B942 = 0 desliga */
const b942On = env => String((env && env.B942) || '1') !== '0';
async function roboDevolve942(env, fone, conv, P, kR, mot) { if (!b942On(env)) return chamaClaude(env, Date.now(), fone, (P && P.nome) || '', conv, mot, '', undefined, 1); try { await kvPut1438(env, kR, mot, { expirationTtl: 1800 }); } catch (e) {} try { await cntMais(env, 'b942_devolve'); } catch (e) {} return chamaClaude(env, Date.now(), fone, (P && P.nome) || '', conv, mot, ''); }
async function roboDeNovo942(env, fone, conv, P, v) { if (!b942On(env) || !/^NUVEM (SIMULOU A RENOVAÇÃO|CONSULTOU A MARGEM)/.test(String(v || ''))) return 0; try { await cntMais(env, 'b942_denovo'); } catch (e) {} await log(env, 'f2', String(fone).slice(-4) + ' B942: o agente repetiu o pedido em menos de 30 min → devolvi o resultado que já tinha'); try { await chamaClaude(env, Date.now(), fone, (P && P.nome) || '', conv, String(v), ''); } catch (e) {} return 1; }
async function roboRefin(env, fone, conv, P, txt) {"""],
["await log(env, 'f2', f4 + ' ROBO_REFIN: ' + mot.slice(cab.length, cab.length + 120) + ' → devolvi ao agente'); try { await chamaClaude(env, Date.now(), fone, (P && P.nome) || '', conv, mot, '', undefined, 1); }",
 "await log(env, 'f2', f4 + ' ROBO_REFIN: ' + mot.slice(cab.length, cab.length + 120) + ' → devolvi ao agente'); try { await roboDevolve942(env, fone, conv, P, kR, mot); }"],
["const kR = 'robom_' + String(fone); if (await kvGet1438(env, kR)) return 0;",
 "const kR = 'robom_' + String(fone); const v942 = await kvGet1438(env, kR); if (await roboDeNovo942(env, fone, conv, P, v942)) return 1; if (v942) return 0;"],
["' ROBO_MARGEM: consultei o FullConsig (' + lin.slice(0, 80) + ') → devolvi ao agente'); try { await chamaClaude(env, Date.now(), fone, (P && P.nome) || '', conv, mot, '', undefined, 1); }",
 "' ROBO_MARGEM: consultei o FullConsig (' + lin.slice(0, 80) + ') → devolvi ao agente'); try { await roboDevolve942(env, fone, conv, P, kR, mot); }"],
]
s = W.read_text(encoding='utf-8')
assert 'B942' not in s and 'b942' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b942.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b942.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
