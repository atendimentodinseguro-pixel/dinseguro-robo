#!/usr/bin/env python3
# Gera o arquivo de trechos da B910 e aplica em nuvem/worker.js
# B910 (engenheiro da nuvem 24/12, falha 4112): alarme falso da B829 (mesma família da B880, falha 3981).
#   A cliente mandou o endereço da página "finalizado" do banco; o agente respondeu "é da página de finalizado, é um ótimo sinal…
#   por enquanto não precisa abrir o link de novo" e a B829 leu "mandou não abrir o link" → agente chamado para retomar a venda.
#   Agora a página de finalizado também conta como assinatura feita. Só muda alarme; nenhum texto a cliente. B910 = 0 desliga.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["|esta (assinad|concluid|confirmad|registrad|feit))|\\bainda nao (assinou|concluiu|confirmou|entrou|consta|apareceu|chegou|foi|esta|deu)\\b/.test(n)) return false; return /",
 "|esta (assinad|concluid|confirmad|registrad|feit))|\\bainda nao (assinou|concluiu|confirmou|entrou|consta|apareceu|chegou|foi|esta|deu)\\b/.test(n)) return false; if (String((env && env.B910) || '1') !== '0' && /\\b(pagina|tela) (de |do |da )?[\"'*_“]*finalizad[oa]\\b/.test(n) && !/\\bnao [^.!?\\n]{0,40}\\bfinalizad[oa]\\b/.test(n)) return true;   /* B910 (24/12, falha 4112): o cliente mandou a página 'finalizado' do banco. B910 = 0 desliga */ return /"],
]
s = W.read_text(encoding='utf-8')
assert 'B910' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / 'tools/deploy/publicar/b910.json'
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest)
