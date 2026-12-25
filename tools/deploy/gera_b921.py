#!/usr/bin/env python3
# Gera o arquivo de trechos da B921 e aplica em nuvem/worker.js
# B921 (plantão do engenheiro 24/12, rodada das 21:53; caso das 21:24–21:59, visto no registro e na conversa):
#   a cliente escolheu TUDO JUNTO na oferta completa (empréstimo novo + troca). A troca pediu o extrato (vídeo + texto
#   padrão) às 21:24 e esperou os 30 min. Nenhum banco deu oferta na troca e o empréstimo novo seguiu sozinho — e, como a
#   margem do sistema era menor que R$ 100, a regra da margem baixa (B550) pediu o extrato DE NOVO às 21:59 (texto da
#   margem baixa + o mesmo vídeo) e começou outra espera de 30 min. A regra é "o extrato se pede UMA vez só" (B550b,
#   Stefany 15/12 12:17) e "sem extrato em 30 min digita com a margem do sistema".
#   Agora: quando a oferta completa já pediu o extrato a este cliente (marca extPed921 no pedido), a margem baixa não
#   pede de novo e o prazo dela conta daquele pedido: já passou → digita com a margem do sistema; não passou → espera
#   calada o que falta. Vale para a escolha do cliente e para o pedido OFERTA do agente.
#   Chave B921 = 0 volta ao que era; contador b921_japediu. Nenhum texto novo a cliente (sai uma mensagem a menos).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
# 1) a margem baixa usa o pedido de extrato que a oferta completa já fez
A1 = "  if (+P.mbxT) { const min0 = Math.max(5, +env.F2_MBX_MIN || 30); if (Date.now() - (+P.mbxT) >= min0 * 60000 || (+P.agDigT || 0) > (+P.mbxT)) { P.mbxOk = 1; await f2Poe(env, P); return false; }"
N1 = (
"  if (!+P.mbxT && String(env.B921 || '1') !== '0' && +P.extPed921 > 0 && Date.now() - (+P.extPed921) < 6 * 3600000) { P.mbxT = +P.extPed921; P.mbxTipo = tipo; P.mbx921 = 1; try { await f2Poe(env, P); } catch (e921) {} try { await cntMais(env, 'b921_japediu'); } catch (e921) {} try { await f2Log(env, P, 'B921: o extrato já foi pedido a este cliente às ' + hm2(+P.extPed921) + ' (junto da troca) → não peço de novo; o prazo da margem baixa conta daquele pedido'); } catch (e921) {} }   /* B921 (plantão do engenheiro 24/12): a oferta completa (empréstimo novo + troca) já tinha pedido o extrato e esperado os 30 min; a troca ficou sem oferta, o empréstimo novo seguiu sozinho e a margem baixa pedia o extrato de novo e esperava mais 30 min. O extrato se pede uma vez só (B550b). B921 = 0 volta ao que era */\n"
)
# 2) a escolha do cliente na oferta completa marca a hora em que o extrato foi pedido
A2 = "if (r9 && r9.ok && r9.texto) await f2PedeExtratoSeFalta(env, P, io, r9.texto, 'F2: oferta — pediu o extrato (portabilidade)'); else await f2Log(env, P, 'oferta: portabilidade aceita, mas o job não começou ('"
N2 = "if (r9 && r9.ok && r9.texto) { const x921 = await f2PedeExtratoSeFalta(env, P, io, r9.texto, 'F2: oferta — pediu o extrato (portabilidade)'); if (x921 && String(env.B921 || '1') !== '0') P.extPed921 = Date.now();   /* B921: a margem baixa (B550) não pede o extrato de novo */ } else await f2Log(env, P, 'oferta: portabilidade aceita, mas o job não começou ('"
# 3) o pedido OFERTA do agente também marca (o pedido já foi gravado antes deste ponto: grava só o campo, sem mexer no estado)
A3 = "if (r9 && r9.ok && r9.texto) await f2PedeExtratoSeFalta(env, P, io, r9.texto, 'F2: oferta (agente) — pediu o extrato'); }"
N3 = "if (r9 && r9.ok && r9.texto) { const x921 = await f2PedeExtratoSeFalta(env, P, io, r9.texto, 'F2: oferta (agente) — pediu o extrato'); if (x921 && String(env.B921 || '1') !== '0') { P.extPed921 = Date.now(); try { await env.DB.prepare(\"UPDATE f2 SET v = json_set(v, '$.extPed921', ?2) WHERE fone = ?1\").bind(String(P.fone), P.extPed921).run(); } catch (e921) {} }   /* B921 */ } }"
T = [[A1, N1 + A1], [A2, N2], [A3, N3]]
s = W.read_text(encoding='utf-8')
assert 'B921' not in s and 'b921' not in s and 'extPed921' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b921.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b921.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
