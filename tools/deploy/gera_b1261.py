# B1261: a B700 não fala "margem usada por outros empréstimos" quando quem ocupa a margem é a nossa proposta já averbada.
# uso: python3 tools/deploy/gera_b1261.py -> aplica em nuvem/worker.js e grava tools/deploy/publicar/b1261.json
import json, os, sys
R = os.path.dirname(os.path.abspath(__file__))
W = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, '..', '..', 'nuvem', 'worker.js')
O = sys.argv[2] if len(sys.argv) > 2 else os.path.join(R, 'publicar', 'b1261.json')
s = open(W, encoding='utf-8', newline='').read()
T = []
a = "async function mfrust700(env, q, EX) {"
T.append([a, r"""/* B1261 (engenheiro 29/12, final 1561): a proposta do Quali averbou às 16:20 (pendente de anuência), a cliente mandou o extrato às 16:27 e a B700 disse 'a margem está toda usada por outros empréstimos, a proposta não vai sair'; 1 min depois saiu o 'aprovado'. O extrato ainda não lista o contrato novo e segue como bloqueado, mas a margem utilizada já conta a parcela dele: utilizada − soma dos contratos listados = parcela da nossa proposta (até 2 centavos). Assinada e com essa conta certa → é ela que ocupa a margem: nada ao cliente, nada para de cobrar. Sem essa prova, como antes. B1261 = 0 desliga; contador b1261_nossa */
const nossa1261 = (env, EX, q) => { if (String((env && env.B1261) || '1') === '0' || !q || q.stage !== 'in_progress' || !EX || !Array.isArray(EX.ctr) || !(+EX.usada > 0)) return false; const parc = +((q.proposal || {}).installment_amount) || 0, som = EX.ctr.reduce((t, c) => t + (/^(Ativo|Suspenso)$/.test(String((c && c.sit) || '')) ? +c.parcela || 0 : 0), 0); return parc > 0 && Math.abs(+EX.usada - som - parc) < 0.025; };
""" + a])
a = "const M = await vivas1067(env, q, M0); if (!M.length) {"
T.append([a, "const M1 = M0.filter(p => !nossa1261(env, EX, p)); if (!M1.length) { try { await cntMais(env, 'b1261_nossa'); } catch (e) {} await log(env, 'f2', fone.slice(-4) + ' B1261: a margem usada no extrato é a da nossa proposta nº ' + String(((M0[0].bank_reference || {}).proposal_number) || M0[0].id) + ', já averbada → não falei de margem usada'); return ''; }   /* B1261 */ const M = await vivas1067(env, q, M1); if (!M.length) {"])
for v, n in T:
    assert s.count(v) == 1, (s.count(v), v[:80])
    s = s.replace(v, n)
open(W, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open(O, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok', len(T))
