# B1343 (engenheiro da nuvem 30/12): gera os trechos e aplica no nuvem/worker.js. uso: python3 tools/deploy/gera_b1343.py <pasta de saída>
import json, sys
A = "async function para1294(env, A, v) {"
AN = """/* B1343 (engenheiro 30/12, falhas 6000, 6028 e 6029, final 1229): a nota da B1294 manda o agente escrever OFERTA AUMENTO para sair a oferta certa, mas o pedido era recusado ('o aumento já está em link') por causa do próprio link errado; e o chamado mandava reenviar esse link. Agora o pedido passa quando a oferta guardada tem o valor maior que o certo (mesmos estados que a aumOfereceP já aceitava), e o chamado diz para não mandar o link. B1343 = 0 desliga; contadores b1343_oferta e b1343_link */
const b1343On = env => String((env && env.B1343) || '1') !== '0';
async function libera1343(env, A) { try { if (!b1343On(env) || !A || !['agente', 'junto', 'oferta', 'link'].includes(String(A.st)) || !(await velha1294(env, A))) return false; await cntMais(env, 'b1343_oferta'); await aumLog(env, A, 'B1343: a oferta guardada (' + A.st + (A.proposta ? ', nº ' + A.proposta : '') + ') tem valor maior que o certo → o pedido OFERTA AUMENTO vale'); return true; } catch (e) { return false; } }
async function chama1343(env, A, tx) { try { const v = b1343On(env) ? await velha1294(env, A) : null; if (!v) return ''; await cntMais(env, 'b1343_link'); return 'O cliente tem um link de aumento sem assinar que saiu com valor ERRADO (B1294) e escreveu: "' + String(tx || '').slice(0, 200) + '". NÃO mande esse link nem cobre a assinatura: ' + frase1294(A, v) + '. ' + (v.ok ? 'Responda o que ele escreveu; se ele quiser o aumento, escreva PEDIDO À NUVEM: OFERTA AUMENTO e a nuvem manda a oferta certa.' : 'Essa parcela fica abaixo de R$ 20, o mínimo do banco: o aumento não sai agora. Responda o que ele escreveu, sem prometer valor nem data do aumento.'); } catch (e) { return ''; } }
""" + A
B = "if (A9 && !j30 && !['fim', 'nao'].includes(String(A9.st))) return await nao('o aumento deste cliente já está em '"
BN = "if (A9 && !j30 && !['fim', 'nao'].includes(String(A9.st)) && !(await libera1343(env, A9)) /* B1343 */) return await nao('o aumento deste cliente já está em '"
C = """await aumAgente(env, A, 'O cliente tem o link do aumento sem assinar e escreveu: "' + tx.slice(0, 200) + '". Ajude a abrir o link e confirmar pelo celular (reenvie o link se precisar).');"""
CN = C.replace("env, A, 'O cliente", "env, A, (await chama1343(env, A, tx)) /* B1343 */ || 'O cliente")
P = [[A, AN], [B, BN], [C, CN]]
s = open('nuvem/worker.js', encoding='utf8').read()
for v, n in P:
    assert v != n and s.count(v) == 1, (s.count(v), v[:80]); s = s.replace(v, n)
open('nuvem/worker.js', 'w', encoding='utf8').write(s)
json.dump(P, open(sys.argv[1] + '/b1343.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
