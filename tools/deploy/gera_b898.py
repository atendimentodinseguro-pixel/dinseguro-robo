#!/usr/bin/env python3
# Gera tools/deploy/publicar/b898.json e aplica em nuvem/worker.js
# B898 (engenheiro da nuvem 24/12, cliente final 5036): número digitado ANTES de a simulação chegar não é aceite.
#   O "2" era a resposta à pergunta do vídeo (menu do bot), chegou 4 s antes da simulação da nuvem e valeu como "opção 2, com carência".
#   Agora, só no Zap e só até 10 min depois da simulação: aceite / opção 2 / "3" / números da oferta → confere na conversa a hora da
#   mensagem do cliente; se é anterior à simulação, não vale como resposta (o cliente ainda pode responder; o relógio dos 30 min segue igual).
#   Não deu para ler a conversa ou não achou a mensagem → como antes. Nenhum texto a cliente. B898 = 0 desliga.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
F = r"""async function velha898(env, P, txt) { try { if (String((env && env.B898) || '1') === '0' || !P || !(+P.tSim > 0) || Date.now() - P.tSim > 10 * 60000 || !/^[0-9a-f]{24}$/i.test(String(P.conv || ''))) return 0; const tx = String(txt || '').trim(); const r = f2Le(tx); if (!tx || !(r === 'aceite' || /^(quer a opção 2|pediu para simular outro valor)/.test(r) || (P.oferta && /^\d[\d\s,.e]{0,11}$/i.test(tx)))) return 0; const T = m => Date.parse(m && m.createdAt) || 0; const le = async () => { const ms = await f2Conversa(env, P); if (!ms) return 0; const t = Math.max(0, ...ms.filter(m => m.autor === 'usuario' && f2TxtMsg(m).trim() === tx).map(T)); if (!t) return 0; const lib = String(P.lib || ''); const s = lib.length > 3 ? ms.filter(m => !['usuario', 'comentario', 'system'].includes(m.autor) && T(m) >= P.tSim - 1000 && f2TxtMsg(m).includes(lib)).map(T).sort((a, b) => a - b)[0] : 0; const corte = s || +P.tSim; return t < corte ? Math.max(1, Math.round((corte - t) / 1000)) : 0; }; if (!(await le())) return 0; await dorme2(2500); return await le(); } catch (e) { return 0; } }   /* B898 (engenheiro 24/12, cliente final 5036: o "2" do menu do bot chegou 4 s antes da simulação e valeu como aceite da opção 2): resposta escrita antes de a simulação chegar não é aceite. Lê duas vezes para não confundir com a mensagem nova que ainda não apareceu na lista. B898 = 0 desliga */
"""
A1 = "async function f2Resposta(env, P, txt, io) { const ck = contaDoTexto1227(txt);"
A2 = "  if (f2Aberta() && !(cpfT && cpfOk(cpfT))) { if (await f2Resposta("
T = [
[A1, F + A1],
[A2, "  if (f2Aberta() && !(cpfT && cpfOk(cpfT))) { const v898 = await velha898(env, P2, txt); if (v898) { await log(env, 'f2', String(fone).slice(-4) + ' B898: \"' + String(txt).slice(0, 20) + '\" foi escrito ' + v898 + ' s antes de a simulação chegar → não vale como resposta a ela; espero o cliente responder'); try { await cntMais(env, 'b898_antes'); } catch (e) {} await grava(); return; } }   /* B898 */\n" + A2],
]
s = W.read_text(encoding='utf-8')
assert 'B898' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
(raiz / 'tools/deploy/publicar/b898.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
