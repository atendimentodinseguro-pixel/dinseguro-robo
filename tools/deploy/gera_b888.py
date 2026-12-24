#!/usr/bin/env python3
# Gera tools/deploy/publicar/b888.json e aplica em nuvem/worker.js
# B888 (plantão do engenheiro 24/12, rodada das 08:53): só MEDIÇÃO — a cota do New Corban é de 10.000 chamadas por hora e a nuvem gasta perto disso
# (medido às 09:16: ~140 por minuto, 87% leituras). Para saber o que cortar: (1) as leituras passam a ser contadas por tipo
# (varredura por data, busca por CPF/número, ficha, observações, clientes); (2) o que o New Corban diz que RESTA da cota fica guardado
# a cada minuto (kv do D1 'nc887_resta') e por hora ('nc887_resta_<hora>'). Não muda nada do atendimento. B887_CONTA = 0 desliga.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append(["""const fam = /^\\/integrations\\/executions\\//.test(p) ? 'exec' : /^\\/integrations\\/[^/]+\\/simulate-/.test(p) ? 'sim' : /^\\/integrations\\//.test(p) ? 'integ' : metodo === 'GET' ? 'get' : 'grava';""",
"""const fam = /^\\/integrations\\/executions\\//.test(p) ? 'exec' : /^\\/integrations\\/[^/]+\\/simulate-/.test(p) ? 'sim' : /^\\/integrations\\//.test(p) ? 'integ' : metodo !== 'GET' ? 'grava' : String((env && env.B888) || '1') === '0' ? 'get' : /^\\/proposals\\?[^#]*updated_since/.test(p) ? 'gvarre' : /^\\/proposals\\?[^#]*search=/.test(p) ? 'gbusca' : /^\\/proposals\\/\\d+\\/?(\\?|$)/.test(p) ? 'gficha' : /^\\/proposals\\/\\d+\\/./.test(p) ? 'gobs' : /^\\/proposals/.test(p) ? 'glista' : /^\\/customers/.test(p) ? 'gcli' : 'goutro';   /* B888 (plantão 24/12): leituras contadas por tipo — gvarre = varredura por data, gbusca = busca por CPF ou número, gficha = ficha da proposta, gobs = observações e o que fica abaixo da ficha, glista = outras listas, gcli = clientes. B888 = 0 volta ao 'get' único */"""])
T.append(["""try { await nc887Conta(env, metodo, caminho); } catch (e887) {}   /* B887 */ const r = await fetch(NC + caminho, { method: metodo, headers: { Authorization: 'Bearer ' + env.NC_TOKEN, 'Content-Type': 'application/json', Accept: 'application/json' }, body: corpo ? JSON.stringify(corpo) : undefined });""",
"""try { await nc887Conta(env, metodo, caminho); } catch (e887) {}   /* B887 */ const r = await fetch(NC + caminho, { method: metodo, headers: { Authorization: 'Bearer ' + env.NC_TOKEN, 'Content-Type': 'application/json', Accept: 'application/json' }, body: corpo ? JSON.stringify(corpo) : undefined }); try { await nc888Resta(env, r); } catch (e888) {}   /* B888 */"""])
T.append(["""async function nc887Info(env, r, j, caminho) {""",
"""/* B888: quanto RESTA da cota do New Corban (cabeçalhos x-ratelimit-* de qualquer resposta), guardado no máximo 1 vez por minuto por instância: 'nc887_resta' (o último) e 'nc887_resta_<hora>' (o último de cada hora, 2 dias) no kv do D1 */
async function nc888Resta(env, r) { if (String((env && env.B887) || '1') === '0' || String((env && env.B888) || '1') === '0' || String((env && env.B887_CONTA) || '1') === '0' || !env.DB) return; const G = globalThis.__nc888r = globalThis.__nc888r || { t: 0 }; if (Math.abs(Date.now() - G.t) < 60000) return; let rem = null, lim = '', rs = ''; try { rem = r.headers.get('x-ratelimit-remaining'); lim = r.headers.get('x-ratelimit-limit'); rs = r.headers.get('x-ratelimit-reset'); } catch (e) {} if (rem === null || rem === undefined || rem === '') return; G.t = Date.now(); const v = JSON.stringify({ t: Date.now(), st: r.status, rem: String(rem).slice(0, 12), lim: String(lim || '').slice(0, 12), reset: String(rs || '').slice(0, 14) }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('nc887_resta', v, Date.now() + 7 * 864e5).run(); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('nc887_resta_' + String(horaBR()).padStart(2, '0'), v, Date.now() + 2 * 864e5).run(); }
async function nc887Info(env, r, j, caminho) {"""])
s = W.read_text(encoding='utf-8')
assert 'B888' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / 'tools/deploy/publicar/b888.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
