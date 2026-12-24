#!/usr/bin/env python3
# Gera o arquivo de trechos da B912 e aplica em nuvem/worker.js
# B912 (plantão do engenheiro 24/12, rodada das 16:53; mesma cliente da B911, final 4598):
#   o agente reabriu a conversa para cumprir uma promessa ("respondo ainda hoje"), deixou as notas "PROMESSA EM ABERTO",
#   "STEFANY: PENDENTE … NÃO fechar antes da resposta" e, 11 min depois, o ZELADOR fechou a conversa (17:03, "FECHAR · fase
#   sem"): etiqueta de sem margem no contato e nenhuma mensagem nossa nessa conversa → para ele não havia nada em aberto.
#   A regra B488 (Stefany 10/12, ZJ_PEND) já diz que conversa com pendência NOSSA anotada não se fecha calada; ela só
#   estava aplicada ao fechamento da janela de 24 h. Agora o zelador também não fecha quando há nota de gente/agente
#   (não a da nuvem) dizendo PENDENTE, "STEFANY:" ou "PROMESSA EM ABERTO", escrita depois da última mensagem do cliente
#   e da nossa, há menos de 12 h. Passadas 12 h da nota, fecha como sempre. Nenhuma mensagem nova; nenhum aviso novo.
#   Chave B912 = 0 volta ao que era; contador b912_pend; registro "NÃO fechei: pendência nossa anotada" no log:zel.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A = "if (acao === 'fechar' && fase === 'sem' && String(env.ZEL_SEMATIVA || '1') !== '0') { let d9 = null;"
T = [
[A,
 "if (acao === 'fechar' && String(env.B912 || '1') !== '0') { const np912 = notas.filter(m => T(m) > Math.max(tU, tN) && ag - T(m) < 12 * 3600000 && !/^\\s*☁️ NUVEM/.test(f2TxtMsg(m)) && /\\bPENDENTE\\b(?!\\s*(DE\\s+)?(FORMALIZA|ASSINATURA|AVERBA|ANU[ÊE]NCIA|PAGAMENTO|DOCUMENT))|STEFANY:|PROMESSA EM ABERTO/.test(f2TxtMsg(m))).slice(-1)[0]; if (np912) { if (+S.p912 !== T(np912)) { S.p912 = T(np912); try { await log(env, 'zel', r.fone.slice(-4) + ' NÃO fechei: pendência nossa anotada na conversa (nota das ' + hm2(T(np912)) + ') → fica aberta; a nota vale 12 h (B912)'); await cntMais(env, 'b912_pend'); } catch (e912) {} } await grava(ag); return; } }   /* B912 (plantão 24/12, cliente final 4598): conversa reaberta pelo agente para cumprir promessa, com 'STEFANY: PENDENTE … NÃO fechar', foi fechada pelo zelador 11 min depois (fase sem, nenhuma mensagem nossa nela). Mesma regra da ZJ_PEND (B488), agora também aqui. B912 = 0 desliga */ " + A],
]
s = W.read_text(encoding='utf-8')
assert 'B912' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b912.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b912.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
