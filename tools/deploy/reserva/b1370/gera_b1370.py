# B1370: a régua não confunde a nota da consulta IN100 com "falta a anuência"
# uso: python3 gera_b1370.py <worker.js entrada> <worker.js saída> <b1370.json>
import json, sys
s = open(sys.argv[1], encoding='utf-8').read()
v = "for (const y of ((r && r.results) || [])) { const tx = String(y.tx || ''); if (ANU_FEITA956.test(tx) || /ANU[EÊ]NCIA\\s+(?:J[AÁ]\\s+)?CONFIRMADA/i.test(tx)) return 'ok'; if (/ANU[EÊ]NCIA|AUTORIZA[CÇ][AÃ]O\\s+DE\\s+PORTABILIDADE|BENEF[IÍ]CIO\\s+BLOQUEADO/i.test(tx)) return 'falta'; } return ''; } catch (e) { return ''; } }"
n = "/* B1370 (chat principal 30/12/2026, conferência das 16h): a nota da consulta 'IN100 (Qualibank, consulta de …): situação do benefício Bloqueado pelo beneficiário → Desbloqueado' era lida como 'falta a anuência', por cima do 'Anuência confirmada pelo beneficiário' que o banco já tinha escrito; a régua do cliente final 6304 parou em 29/12 12:07 (sem o prazo, o vídeo e o Dia 3). A IN100 diz se o benefício está bloqueado, não se a anuência foi feita: a linha é pulada, e decide o retorno do banco. B1370 = 0 desliga */ for (const y of ((r && r.results) || [])) { const tx = String(y.tx || ''); if (String((env && env.B1370) || '1') !== '0' && /^\\s*IN100\\b/i.test(tx)) continue; if (ANU_FEITA956.test(tx) || /ANU[EÊ]NCIA\\s+(?:J[AÁ]\\s+)?CONFIRMADA/i.test(tx)) return 'ok'; if (/ANU[EÊ]NCIA|AUTORIZA[CÇ][AÃ]O\\s+DE\\s+PORTABILIDADE|BENEF[IÍ]CIO\\s+BLOQUEADO/i.test(tx)) return 'falta'; } return ''; } catch (e) { return ''; } }"
assert s.count(v) == 1, s.count(v)
open(sys.argv[2], 'w', encoding='utf-8').write(s.replace(v, n))
json.dump([[v, n]], open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('1 trecho')
