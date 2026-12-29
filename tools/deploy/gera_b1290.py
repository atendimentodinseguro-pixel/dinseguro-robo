# B1290: gera tools/deploy/publicar/b1290.json e aplica em nuvem/worker.js
import json
H = [
 ["if (!P || !P.oferta || !Array.isArray(P.oferta.itens) || P.oferta.itens.length < 2) return nao('este cliente não tem oferta completa na memória');",
  "if (!P || !P.oferta || !Array.isArray(P.oferta.itens) || (P.oferta.itens.length < 2 && !so1290(env, P))) return nao('este cliente não tem oferta completa na memória');"],
 ["async function f2OfertaAgente(env, P, ns9, io, temProp) {",
  r"""/* B1290 (engenheiro 29/12, falha 5827, final 5998): a cliente aceitou a renovação do C6, única opção da oferta dela, e o pedido OFERTA 1 do agente voltava 'não tem oferta completa na memória', porque só valia com 2 opções ou mais; o SIM dela pela conversa já valia com 1 (12/12). Agora, quando a única opção é a renovação, OFERTA 1 digita pelo mesmo caminho. Opção única de troca, aumento ou empréstimo novo continua com o pedido próprio (TROCA, AUMENTO, DIGITAR). B1290 = 0 desliga; contador b1290_uma */
const so1290 = (env, P) => { const L = (P && P.oferta && P.oferta.itens) || []; return String((env && env.B1290) || '1') !== '0' && !!P.cpf && L.length === 1 && !!L[0] && L[0].tipo === 'refin' && !!(L[0].contrato || (L[0].contratos || []).length); };
async function f2OfertaAgente(env, P, ns9, io, temProp) { if (so1290(env, P)) { try { await cntMais(env, 'b1290_uma'); } catch (e) {} }"""]]
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1290' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1290.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
