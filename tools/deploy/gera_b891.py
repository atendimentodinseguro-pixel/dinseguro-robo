#!/usr/bin/env python3
# Gera tools/deploy/publicar/b891.json e aplica em nuvem/worker.js
# B891 (plantão do engenheiro 24/12, rodada das 09:53): só MEDIÇÃO. O New Corban tem mais de uma cota por hora — visto às 10:09:
# as leituras respondem com limite 10.000 e as simulações/digitações (/integrations/…) com limite 2.000. A B888 guardava "o que resta"
# numa chave só (a última resposta), misturando as duas (9.025 às 10:05 e 1.857 às 10:09 pareciam 7.000 chamadas em 5 min).
# Agora o que resta fica guardado POR LIMITE: kv do D1 'nc891_resta_<limite>' e 'nc891_resta_<limite>_<hora>', com o caminho
# (sem números e sem a busca) da chamada que respondeu. As chaves da B888 continuam. B891 = 0 desliga.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append(["""try { await nc888Resta(env, r); } catch (e888) {}   /* B888 */""",
"""try { await nc888Resta(env, r, caminho); } catch (e888) {}   /* B888 + B891 */"""])
T.append(["""async function nc888Resta(env, r) { if (String((env && env.B887) || '1') === '0' || String((env && env.B888) || '1') === '0' || String((env && env.B887_CONTA) || '1') === '0' || !env.DB) return; const G = globalThis.__nc888r = globalThis.__nc888r || { t: 0 }; if (Math.abs(Date.now() - G.t) < 60000) return; let rem = null, lim = '', rs = ''; try { rem = r.headers.get('x-ratelimit-remaining'); lim = r.headers.get('x-ratelimit-limit'); rs = r.headers.get('x-ratelimit-reset'); } catch (e) {} if (rem === null || rem === undefined || rem === '') return; G.t = Date.now(); const v = JSON.stringify({ t: Date.now(), st: r.status, rem: String(rem).slice(0, 12), lim: String(lim || '').slice(0, 12), reset: String(rs || '').slice(0, 14) }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('nc887_resta', v, Date.now() + 7 * 864e5).run(); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('nc887_resta_' + String(horaBR()).padStart(2, '0'), v, Date.now() + 2 * 864e5).run(); }""",
"""/* B891 (plantão 24/12): o New Corban tem mais de uma cota por hora (leituras: limite 10.000; /integrations — simulações e digitações: limite 2.000, visto 24/12 10:09) e a B888 guardava a última resposta numa chave só, misturando as duas. Com a B891 o que resta fica guardado POR LIMITE ('nc891_resta_<limite>' e 'nc891_resta_<limite>_<hora>' no kv do D1, 1 gravação por minuto por limite e por instância), com o caminho da chamada sem números e sem a busca. B891 = 0 volta à chave única */
async function nc888Resta(env, r, caminho) { if (String((env && env.B887) || '1') === '0' || String((env && env.B888) || '1') === '0' || String((env && env.B887_CONTA) || '1') === '0' || !env.DB) return; const G = globalThis.__nc888r = globalThis.__nc888r || { t: 0 }; const b891 = String((env && env.B891) || '1') !== '0'; if (!b891 && Math.abs(Date.now() - G.t) < 60000) return; let rem = null, lim = '', rs = ''; try { rem = r.headers.get('x-ratelimit-remaining'); lim = r.headers.get('x-ratelimit-limit'); rs = r.headers.get('x-ratelimit-reset'); } catch (e) {} if (rem === null || rem === undefined || rem === '') return; const L891 = b891 ? String(lim || '').replace(/\\D/g, '').slice(0, 8) : ''; const kG = L891 ? 't' + L891 : 't'; if (Math.abs(Date.now() - (+G[kG] || 0)) < 60000) return; G[kG] = Date.now(); const o = { t: Date.now(), st: r.status, rem: String(rem).slice(0, 12), lim: String(lim || '').slice(0, 12), reset: String(rs || '').slice(0, 14) }; if (b891) o.cam = String(caminho || '').split('?')[0].replace(/\\d+/g, '#').slice(0, 60); const v = JSON.stringify(o); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('nc887_resta', v, Date.now() + 7 * 864e5).run(); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('nc887_resta_' + String(horaBR()).padStart(2, '0'), v, Date.now() + 2 * 864e5).run(); if (L891) { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('nc891_resta_' + L891, v, Date.now() + 7 * 864e5).run(); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('nc891_resta_' + L891 + '_' + String(horaBR()).padStart(2, '0'), v, Date.now() + 2 * 864e5).run(); } }"""])
s = W.read_text(encoding='utf-8')
assert 'B891' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / 'tools/deploy/publicar/b891.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
