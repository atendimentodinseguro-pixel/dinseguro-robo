#!/usr/bin/env python3
# Gera o arquivo de trechos da B920 e aplica em nuvem/worker.js
# B920 (plantão do engenheiro 24/12, rodada das 20:53; falha 4124 das 21:11):
#   documento do C6 — a nuvem mandou a ordem ao robô às 20:21; às 20:30 viu na esteira que o C6 já tinha passado do
#   documento naquela proposta ("ANALISE CREDITO · CONCLUÍDO") e fechou: "parei as tentativas, sem aviso" (item em rb 6).
#   Às 21:11 chegou, atrasada, a resposta do robô àquela ordem das 20:21 ("abri a proposta 2 vezes em 1 h sem terminar —
#   pausei 1 h") e a nuvem reabriu o item como erro: "o robô NÃO conseguiu anexar → aviso à Stefany" (falha 4124), de um
#   documento que o banco não pede mais. Com o item em rb 6 a única ordem que pode responder é a de ANTES do fechamento
#   (quando o C6 volta a pedir, a ordem nova nasce com outro identificador e o item sai de rb 6).
#   Agora: resposta de ERRO do robô para item em rb 6 → fica como está (a nuvem continua olhando a esteira), sem aviso;
#   o texto do robô fica guardado no item (rbTarde). Resposta "anexou" continua valendo como antes.
#   Chave B920 = 0 volta ao que era; contador b920_tarde. Nenhuma mensagem a cliente.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A1 = "      else { it.rb = 3; it.rbD = d || 'erro sem motivo'; if (it.banco === 'C6' && String(env.DOC_C6_REENSAIO || '0') === '1'"
N1 = (
"      else if (it.rb === 6 && String(env.B920 || '1') !== '0') { it.rbTarde = d.slice(0, 160); it.tTarde = ag; await log(env, 'aviso', 'documento ' + (it.banco || '') + ' ' + it.num + ': chegou tarde a resposta do robô a uma ordem de antes — o banco já tinha saído do documento → fica como está, sem aviso (B920)'); try { await cntMais(env, 'b920_tarde'); } catch (e920) {} }   /* B920 (plantão do engenheiro 24/12, falha 4124): com o item em rb 6 (a esteira do C6 já passou do documento, ou o robô disse que não é documento pendente) a resposta de erro que chega é da ordem de ANTES do fechamento — reabria o item e saía 'o robô NÃO conseguiu anexar → aviso à Stefany' de documento que o banco não pede mais. B920 = 0 volta ao que era */\n"
)
T = [[A1, N1 + A1]]
s = W.read_text(encoding='utf-8')
assert 'B920' not in s and 'b920' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b920.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b920.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
