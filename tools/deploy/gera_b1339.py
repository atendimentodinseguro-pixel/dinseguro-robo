# B1339 (engenheiro da nuvem 30/12): gera os trechos e aplica no nuvem/worker.js. uso: python3 tools/deploy/gera_b1339.py <pasta de saída>
import json, sys
A = "async function agRelogio(env) { f2MesLe(env);"
AN = """/* B1339 (engenheiro 30/12, falhas 6014, 6010, 6009, 6001, 5996, 5993, 5992 e 5978): PEDIDO À NUVEM do agente sem resposta por até 1 h. A nuvem lia uma conversa por vez e fazia o pedido no meio da leitura: uma simulação de minutos segurava todas as outras, e o pedido não lido em 30 min saía da lista calado (final 6709: pedidos das 10:36 e das 10:59 só andaram às 11:36). Agora 3 leituras correm juntas (AG_PAR), os pedidos são feitos ao lado, cerca de 5 de uma vez, no máximo 7 (AG_PED; quem já passou da conferência da vaga entra), e a volta seguinte começa sem esperar por eles. Cada volta lê até 24 conversas (AG_VOLTA), para não passar do teto de consultas da Cloudflare por execução. Um cliente nunca tem dois pedidos ao mesmo tempo: o segundo espera o primeiro acabar (marca da B1254, com sinal de vida a cada 15 s; 45 s sem sinal = foi cortado, e o pedido novo vale). O Zap respondeu 429 = para a volta e a conversa continua como não lida. B1339 = 0 volta à fila única; contadores b1339_espera e b1339_429 */
const par1339De = env => String((env && env.B1339) || '1') !== '0' && b1254On(env) && b1238On(env) ? Math.max(1, Math.min(6, +env.AG_PAR || 3)) : 1;
async function ocup1339(env, fone) { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('agcur:' + f13(fone), Date.now()).first(); if (!r) return false; let o = null; try { o = JSON.parse(r.v); } catch (e) {} return !!o && Date.now() - Math.max(+o.bat || 0, +o.ini || 0) < 45000; }
async function bate1339(env, k) { try { await env.DB.prepare("UPDATE kv SET v = json_set(v, '$.bat', ?2) WHERE k = ?1").bind(k, Date.now()).run(); } catch (e) {} }
""" + A
B = "  for (const r of LS) { if (feitas9 >= 6 && Date.now() - t09 > 20000) { try { await kvPut1438(env, 'ag_rr',"
BN = """  const par1339 = par1339De(env), max1339 = Math.max(1, +env.AG_PED || 5), pend1339 = new Set(), it1339 = LS[Symbol.iterator](); let para1339 = 0;   /* B1339 */
  const le1339 = async () => { for (const r of it1339) { if (para1339 || (par1339 > 1 && feitas9 >= (+env.AG_VOLTA || 24))) break; if (feitas9 >= 6 && Date.now() - t09 > 20000) { para1339 = 1; try { await kvPut1438(env, 'ag_rr',"""
C = "    if (g9.http === 200 && g9.j) { try { for (const m9 of (g9.j.messages || []))"
CN = "    if (g9.http === 429 && par1339 > 1) { para1339 = 1; await env.DB.prepare('UPDATE ag SET lido = ?2 WHERE fone = ?1').bind(String(r.fone), +r.lido || 0).run(); await cntMais(env, 'b1339_429'); break; }   /* B1339 */\n" + C
D = "    const up = await env.DB.prepare('UPDATE ag SET visto = ?2 WHERE fone = ?1 AND visto < ?2')"
DN = "    if (par1339 > 1) { while (pend1339.size >= max1339) await Promise.race(pend1339); if (await ocup1339(env, r.fone)) { await env.DB.prepare('UPDATE ag SET lido = 0 WHERE fone = ?1').bind(String(r.fone)).run(); await cntMais(env, 'b1339_espera'); continue; } }   /* B1339 */\n" + D
E = "    n++; const k54 = await ini1254(env, String(r.fone), conv, peds[0].c, peds[0].t); try { await ncFrente823(() => agFaz(env, String(r.fone), conv, peds[0].c.replace(/[*_`]/g, '').trim())); } finally { await fim1254(env, k54); }   /* B823 · B1254 */ } catch (e) { await log(env, 'erro', 'agente→nuvem ' + String((e && e.message) || e).slice(0, 100)); } }\n"
EN = """    n++; const k54 = await ini1254(env, String(r.fone), conv, peds[0].c, peds[0].t); const faz1339 = async () => { const tm39 = par1339 > 1 && k54 ? setInterval(() => { bate1339(env, k54); }, 15000) : 0; try { await ncFrente823(() => agFaz(env, String(r.fone), conv, peds[0].c.replace(/[*_`]/g, '').trim())); } finally { if (tm39) clearInterval(tm39); await fim1254(env, k54); } };   /* B823 · B1254 */
    if (par1339 < 2) await faz1339(); else { const p39 = faz1339().catch(e => log(env, 'erro', 'agente→nuvem ' + String((e && e.message) || e).slice(0, 100))).catch(() => {}).then(() => { pend1339.delete(p39); }); pend1339.add(p39); }   /* B1339 */ } catch (e) { await log(env, 'erro', 'agente→nuvem ' + String((e && e.message) || e).slice(0, 100)); } } };
  await Promise.all(Array.from({ length: par1339 }, le1339));   /* B1339 */
"""
F = "log(env, 'erro', 'agMudoConfere ' + String((e && e.message) || e).slice(0, 80)); }\n  return n; }"
FN = "log(env, 'erro', 'agMudoConfere ' + String((e && e.message) || e).slice(0, 80)); }\n  if (pend1339.size) { try { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind('joblk:agRelogio').run(); } catch (e) {} await Promise.all([...pend1339]); }   /* B1339: a próxima volta já pode ler; aqui só espera os pedidos em andamento */\n  return n; }"
P = [[A, AN], [B, BN], [C, CN], [D, DN], [E, EN], [F, FN]]
s = open('nuvem/worker.js', encoding='utf8').read()
for v, n in P:
    assert s.count(v) == 1, (s.count(v), v[:80]); s = s.replace(v, n)
open('nuvem/worker.js', 'w', encoding='utf8').write(s)
json.dump(P, open(sys.argv[1] + '/b1339.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
