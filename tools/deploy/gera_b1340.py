# B1340 (engenheiro da nuvem 30/12): gera os trechos e aplica no nuvem/worker.js (depois da B1339). uso: python3 tools/deploy/gera_b1340.py <pasta de saída>
import json, sys
A = "async function semmVivo(env, fone, cpf) { if (String(env.F1_SEMM_VIVO"
AN = """/* B1340 (engenheiro 30/12, falha 5960, final 4252): 'sem margem' mandado a cliente com aumento ASSINADO no New Corban. A conferência das propostas lia uma vez só e, sem resposta (HTTP 429, por exemplo), seguia como se não houvesse nenhuma. Agora tenta 3 vezes (1,5 s e 3 s) e, sem resposta, não manda o sem margem: o agente confere. B1340 = 0 desliga; contador b1340_ncfora */
async function nc1340(env, url) { const o = { headers: { Authorization: 'Bearer ' + env.NC_TOKEN, Accept: 'application/json' } }; if (String(env.B1340 || '1') === '0') return fetch(url, o); let r = null; for (const w of [0, 1500, 3000]) { if (w) await new Promise(z => setTimeout(z, w)); try { r = await fetch(url, o); } catch (e) { r = null; } if (r && r.ok) return r; } try { await cntMais(env, 'b1340_ncfora'); } catch (e) {} return { ok: false, fora1340: 1, status: (r && r.status) || 0 }; }
""" + A
B = "{ const r = await fetch(NC + '/proposals?search=' + cN + '&search_type=cpf&per_page=30', { headers: { Authorization: 'Bearer ' + env.NC_TOKEN, Accept: 'application/json' } }); if (r.ok) { const j = await r.json(); const a = ((j && j.data) || []).filter(x => String(((x || {}).customer || {}).cpf || '').replace(/\\D/g, '').replace(/^0+/, '') === cN && ['awaiting_formalization', 'in_progress'].includes(x.stage) && ag - "
BN = B.replace("await fetch(NC + '/proposals?search=' + cN + '&search_type=cpf&per_page=30', { headers: { Authorization: 'Bearer ' + env.NC_TOKEN, Accept: 'application/json' } });", "await nc1340(env, NC + '/proposals?search=' + cN + '&search_type=cpf&per_page=30'); if (r.fora1340) return 'NÃO CONFIRMADO: o New Corban não respondeu (HTTP ' + r.status + '). Confira as propostas deste CPF; não havendo nenhuma em andamento, dê você o retorno de sem margem';   /* B1340 */\n   ")
assert BN != B
P = [[A, AN], [B, BN]]
s = open('nuvem/worker.js', encoding='utf8').read()
for v, n in P:
    assert s.count(v) == 1, (s.count(v), v[:80]); s = s.replace(v, n)
open('nuvem/worker.js', 'w', encoding='utf8').write(s)
json.dump(P, open(sys.argv[1] + '/b1340.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
