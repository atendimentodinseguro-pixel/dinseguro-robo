#!/usr/bin/env python3
# Gera tools/deploy/publicar/b905.json e aplica em nuvem/worker.js
# B905 (plantão do engenheiro 24/12, rodada das 13:53) — a mensagem da ANUÊNCIA não saía no dia em que o banco pedia.
#   Dois casos reais em 24/12 (vistos no banco da nuvem e conferidos no New Corban):
#   (a) o cliente recebeu a cobrança do DESBLOQUEIO às 09:32, desbloqueou, e o banco passou a pedir a ANUÊNCIA às 10:36;
#   (b) o radar marcou "situação mudou" às 10:34 (benefício bloqueado na concessão) e o banco averbou e pediu a ANUÊNCIA às 11:57.
#   Nos dois o passo a passo da anuência não saiu: a marca do dia do radar (anuwa_<id>_<dia>) era uma só para as duas fases,
#   e a marca feita na fase do desbloqueio segurava a anuência até o dia seguinte. A Stefany já tinha decidido em 15/12 (B571)
#   que uma fase não segura a outra; a regra só tinha sido aplicada à fila do WhatsApp Web, não à marca do dia.
#   Marca do dia por fase: anuwa_<id>_<dia>_d (desbloqueio) e _a (anuência). No máximo 1 mensagem por fase por dia, como antes.
#       Marca antiga (sem a letra) continua valendo para as duas fases no dia em que foi feita: nada sai em dobro na publicação.
#       Com a chave desligada, qualquer marca do dia (antiga ou nova) segura as duas fases, como era.
#   (A parte da chave do Botmaker recusada, que vinha junto, SAIU em 24/12 14:40: combinado com o chat da auditoria — a B904
#   tira o Botmaker do caminho da anuência. Ordem de publicação combinada: B904 primeiro, B905 depois.)
#   Nenhum texto novo a cliente: sai a mensagem padrão da anuência que já existe. B905 = 0 volta ao que era.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["const k9 = 'anuwa_' + p.id + '_' + dia; if (await kq(k9)) continue; const nDias = +(await kq(nK)) || 0;",
 "const b905 = String(env.B905 || '1') !== '0'; const k9v = 'anuwa_' + p.id + '_' + dia; const s905 = fase === 'desbloqueio' ? '_d' : '_a', o905 = fase === 'desbloqueio' ? '_a' : '_d'; const k9 = b905 ? k9v + s905 : k9v; if ((await kq(k9v)) || (await kq(k9v + s905)) || (!b905 && (await kq(k9v + o905)))) continue;   /* B905 (plantão 24/12, 2 casos reais: a cobrança do desbloqueio das 09:32 e um 'situação mudou' das 10:34 seguraram o passo a passo da ANUÊNCIA pedida pelo banco às 10:36 e às 11:57 até o dia seguinte): a marca do dia do radar era uma só para as duas fases. Agora é por fase (_d / _a), como a Stefany decidiu para a fila em 15/12 (B571): no máximo 1 mensagem por fase por dia. Marca antiga, sem a letra, continua segurando as duas no dia dela; chave desligada = qualquer marca do dia segura as duas. B905 = 0 desliga */ if (b905 && (await kq(k9v + o905)) && !(await kq(k9v + '_x'))) { await kp(k9v + '_x', fase, 864e5); try { await cntMais(env, 'b905_fase'); await log(env, 'f2', 'RADAR do desbloqueio/anuência nº ' + String((p.bank_reference || {}).proposal_number || p.id) + ': a marca de hoje era da fase de ' + (fase === 'desbloqueio' ? 'anuência' : 'desbloqueio') + ' → a fase de agora (' + (fase === 'desbloqueio' ? 'desbloqueio' : 'anuência') + ') é olhada no mesmo dia (B905)'); } catch (e905) {} } const nDias = +(await kq(nK)) || 0;"],
]
s = W.read_text(encoding='utf-8')
assert 'B905' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / 'tools/deploy/hunks-b905.json'   # fora da pasta publicar até a hora de publicar
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
