#!/usr/bin/env python3
# Gera o arquivo de trechos da B909 e aplica em nuvem/worker.js
# B909 (engenheiro da nuvem 24/12, falha 4111): PEDIDO ANTIGO NÃO VALE POR CIMA DO "SEM MARGEM" DE AGORA.
#   O agente pediu SIMULAR PARCELA para cliente com pedido encerrado na memória. A nuvem refez a consulta e deu "sem margem",
#   mas, como o pedido antigo ainda tinha valor e parcela, seguiu com ele e ofereceu ao cliente um valor da margem velha.
#   Agora, consulta de agora = sem margem → devolve o pedido ao agente com o motivo (o mesmo que já acontecia quando não havia
#   valor na memória). FullConsig sem resposta, CPF não achado e outros motivos ficam como antes. Flash lida nas últimas 24 h
#   (margem mais certa que a consulta) também fica como antes. Nenhum texto novo a cliente. B909 = 0 volta ao que era.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["if (fraco9) return nao(R9.erro); } else { P = R9.P; temProp = false; await f2Log(env, P, 'UM DONO SÓ: pedido refeito pela nuvem (consulta nova",
 "if (fraco9) return nao(R9.erro); if (String(env.B909 || '1') !== '0' && /^pela consulta de agora: sem margem/.test(R9.erro) && !(+P.flashOk === 1 && Date.now() - (+P.flashT || 0) < 86400000)) { try { await cntMais(env, 'b909'); } catch (e909) {} return nao(R9.erro); }   /* B909 (24/12, falha 4111): a consulta de agora deu SEM MARGEM → não simula com o valor do pedido antigo. B909 = 0 desliga */ } else { P = R9.P; temProp = false; await f2Log(env, P, 'UM DONO SÓ: pedido refeito pela nuvem (consulta nova"],
]
s = W.read_text(encoding='utf-8')
assert 'B909' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / 'tools/deploy/publicar/b909.json'
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest)
