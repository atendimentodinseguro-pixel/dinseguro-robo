#!/usr/bin/env python3
# Gera o arquivo de trechos da B912 e aplica em nuvem/worker.js
# B912 (engenheiro da nuvem 24/12, falha 4116): a conferência B747 (flash não lida → consulta normal do Multicorban) não dizia qual era o
#   benefício do pedido. Com a lista da B903, sem o número, a nuvem pega a única matrícula ATIVA — mesmo que seja de OUTRO benefício — e
#   compara a margem errada: "margem R$ 0,00" falsa, ou margem "confirmada" de outro benefício e proposta digitada.
#   Agora vai o benefício do pedido. O Multicorban não mostra esse benefício como ativo (ou a ficha é de outro) → não digita e o agente pede
#   o extrato (caminho que a B747 já tinha para margem não confirmada; regra 5.02 do robô: só ATIVO conta). Ficha/lista sem resposta, ou pedido
#   sem o número do benefício → como antes. Nenhum texto novo a cliente. Contador b912. B912 = 0 desliga.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["let R47 = null; try { R47 = await mcFicha(env, so2(P.cpf).padStart(11, '0')); } catch (e) {}\n",
 "let R47 = null; const nb912 = String((env && env.B912) || '1') !== '0' ? String((P.ficha || {}).beneficio || P.nb || '').replace(/\\D/g, '').replace(/^0+/, '') : ''; const d912 = nb912.length >= 6 ? { nb: nb912 } : undefined; try { R47 = await mcFicha(env, so2(P.cpf).padStart(11, '0'), undefined, d912); } catch (e) {}\n"
 "    if (d912) { const l912 = R47 ? String(R47['Número Benefício'] || '').replace(/\\D/g, '').replace(/^0+/, '') : ''; if ((l912 && l912 !== nb912) || (!R47 && +d912.lista > 0 && +d912.escolheu === 0)) { await f2Log(env, P, 'B912: o Multicorban não mostra como ATIVO o benefício do pedido (final ' + nb912.slice(-4) + ') → a margem de outro benefício não vale → NÃO digitei → agente pede o extrato'); try { await cntMais(env, 'b912'); } catch (e) {}\n"
 "      await f2Gente(env, P, 'aceitou a simulação de R$ ' + P.lib + ' (parcela R$ ' + P.parc + '), mas o Multicorban não mostra como ATIVO o benefício da simulação (final ' + nb912.slice(-4) + '), só outro benefício do mesmo CPF, e a flash não foi lida → a margem NÃO está confirmada (nem zerada, nem livre). NÃO digitar: pedir o EXTRATO DE EMPRÉSTIMO ao cliente (\"para conferir a liberação do valor\"), conferir de qual benefício ele é e digitar só com a margem do extrato.'); return 'gente'; } }   /* B912 (24/12, falha 4116): a margem conferida tem de ser do benefício do pedido. B912 = 0 desliga */\n"],
]
s = W.read_text(encoding='utf-8')
assert 'B912' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / 'tools/deploy/publicar/b912.json'
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest)
