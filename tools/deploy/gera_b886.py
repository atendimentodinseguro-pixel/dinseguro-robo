#!/usr/bin/env python3
# Gera tools/deploy/publicar/b886.json e aplica em nuvem/worker.js
# B886 (engenheiro 24/12, falhas 4007 e 4008, final 1345): 'Cota da API atingida para esta janela' (cota do New Corban) no aceite do aumento
# virava "não deu oferta" / "digitação parou" → agente. Cota esgotada é passageira e o pedido nem chega ao banco → mesma espera da B885.
# Nenhum texto novo a cliente. B886 = 0 desliga.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append(["const aumLim = (env, m) => String((env && env.AUM_RL) || '1') !== '0' && AUM_LIM.test(String(m));",
"""/* B886 (engenheiro 24/12, falhas 4007 e 4008, final 1345): 'Cota da API atingida para esta janela' = cota do New Corban esgotada; o pedido nem chega ao banco. É passageiro: espera como a B885 (simulação e envio da digitação). B886 = 0 desliga */
const aumCota = (env, m) => String((env && env.B886) || '1') !== '0' && /cota da api/i.test(String(m));
const aumLim = (env, m) => aumCota(env, m) || (String((env && env.AUM_RL) || '1') !== '0' && AUM_LIM.test(String(m)));"""])
# na cota não adianta repetir em 8 s
T.append(["if (k === 0 && String(env.AUM_RETRY || '1') !== '0' && (AUM_TRANS.test(em) || aumLim(env, em))) {",
"if (k === 0 && String(env.AUM_RETRY || '1') !== '0' && !aumCota(env, em) && (AUM_TRANS.test(em) || aumLim(env, em))) {"])
T.append(["await aumLog(env, A, 'B885: ' + A.banco + ' ainda não respondeu a simulação → a nuvem simula de novo em '",
"await aumLog(env, A, 'B885: ' + (aumCota(env, falhas[0]) ? 'cota do New Corban esgotada' : A.banco + ' ainda não respondeu a simulação') + ' → a nuvem simula de novo em '"])
T.append(["if (n === 1) await aumNota(env, A, 'o ' + A.banco + ' não respondeu a simulação agora (não é recusa).",
"if (n === 1) await aumNota(env, A, (aumCota(env, falhas[0]) ? 'a cota de consultas do New Corban acabou nesta janela' : 'o ' + A.banco + ' não respondeu a simulação agora') + ' (não é recusa)."])
# a contagem das tentativas continua se a digitação cair na cota
T.append(["  delete A.b885; await aumPoe(env, A); await aumLog(env, A, 'B885: ' + A.banco + ' respondeu na tentativa '",
"  A.k886 = { n: K.n, t0: K.t0 }; delete A.b885; await aumPoe(env, A); await aumLog(env, A, 'B885: ' + A.banco + ' respondeu na tentativa '"])
T.append(["async function aumAceita(env, A) { delete A.b885;", "async function aumAceita(env, A) { delete A.b885; delete A.k886;"])
T.append(["catch (e) { return para('o envio da digitação falhou (' + String((e && e.message) || e).slice(0, 100) + ') — conferir",
"catch (e) { if (aumCota(env, (e && e.message) || e)) { if (A.k886) A.b885 = A.k886; if (await b885Marca(env, A, [A.banco + ': ' + String((e && e.message) || e)])) return; delete A.b885; }   /* B886 */ return para('o envio da digitação falhou (' + String((e && e.message) || e).slice(0, 100) + ') — conferir"])
s = W.read_text(encoding='utf-8')
assert '/* B886 ' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / 'tools/deploy/publicar/b886.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
