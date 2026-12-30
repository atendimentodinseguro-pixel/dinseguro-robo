# B1299: gera tools/deploy/publicar/b1299.json e aplica em nuvem/worker.js
import json
C = r"""/* B1299 (engenheiro 30/12, falha 5698, final 8540): às 15:02 pedimos o desbloqueio na conversa, com o vídeo, e às 15:14 a régua da portabilidade disse 'não precisa fazer nada antes disso'. A mensagem da assinatura (B1217) só olhava se o status dizia DESBLOQ, e o C6 alterna com CONSULTA MARGEM. Agora, se nas últimas 72 h uma mensagem nossa pediu para desbloquear o benefício, e nenhuma nossa disse depois que já desbloqueou, essa mensagem não sai e o pedido conta como feito (a régua segue, com o lembrete de sempre). Só segura mensagem; nenhum texto muda. B1299 = 0 desliga; contador b1299_segura */
const b1299On = env => String((env && env.B1299) || '1') !== '0', PEDE1299 = /desbloquear\s+(?:o\s+)?(?:seu\s+)?\*?benef|realizar o desbloqueio do seu benef|\*?bloqueado para empr[ée]stimo/i, FEITO1299 = /confirm\w*[^.\n]{0,30}desbloqueio|desbloqueio[^.\n]{0,20}(?:confirmad|conclu[ií]d|deu certo)|(?:mostra|est[áa]|foi|ficou)\s+\*?desbloquead/i;
function pediu1299(env, L, ag) { if (!b1299On(env)) return 0; let t = 0; for (const x of L || []) { if (x.u || !(x.t > ag - 72 * 3600000)) continue; const tx = String(x.tx || ''); if (PEDE1299.test(tx)) t = Math.max(t, x.t); } return t && !(L || []).some(x => !x.u && x.t > t && FEITO1299.test(String(x.tx || ''))) ? t : 0; }
"""
H = []
a = "const RPT_MARCA = {"
H.append([a, C + a])
a = "if (nos(RPT_MARCA.cip) || Object.values(R.st || {}).some(t => /DESBLOQ/i.test(String(t))) || (await anu1217(env, R)) === 'ok') R.d0 = ag;"
H.append([a, a + " else if (pediu1299(env, L, ag)) { R.d0 = ag; if (!R.dbqAv) R.dbqAv = pediu1299(env, L, ag); try { await cntMais(env, 'b1299_segura'); } catch (eC) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: já pedimos o desbloqueio nesta conversa → a mensagem da assinatura não sai (B1299)'); }"])
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1299' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1299.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
