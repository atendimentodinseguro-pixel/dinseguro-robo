#!/usr/bin/env python3
# Gera tools/deploy/publicar/b881.json e aplica em nuvem/worker.js
# B881 (plantão do engenheiro 24/12, rodada das 06:53) — o registro `log:f2` perdeu 42 minutos (06:12 → 06:54) e a
# falha 3982 das 06:31 não estava mais nele. Causa: a "reserva" do KV (kvPut1438). Quando a gravação no KV falha
# (o KV aceita 1 gravação por segundo na mesma chave; uma rajada de linhas no mesmo segundo estoura), o valor fica na
# MEMÓRIA daquela instância por 6 h e no D1. A leitura (kvGet1438) preferia a memória ao D1 e ao KV: outra instância
# gravava por cima (KV certo, linha do D1 apagada) e a primeira, 42 min depois, escrevia a partir da cópia velha —
# apagando tudo o que as outras tinham gravado no meio. Vale para toda chave que passa por kvPut1438 (registros e estado).
# Agora (B881):
#  (1) cópia na memória com reserva no D1: a leitura confere o D1 — linha viva = vale a do D1 (é a que todas as instâncias
#      enxergam); linha apagada (alguém já gravou no KV) = a cópia da memória só vale 90 s (tempo em que o KV ainda pode
#      devolver valor antigo); depois disso é jogada fora e vale o KV. Contador `b881_velha`.
#  (2) a reserva respeita o prazo de validade pedido (expirationTtl) quando ele é menor que 6 h (antes ficava 6 h sempre).
# Sem reserva no D1 (o D1 também falhou) ou com a leitura do D1 falhando: vale a memória, como antes.
# Não muda texto a cliente nem quem recebe mensagem. B881 = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A1 = "const m = MEM1438.get(k); if (m && m.exp > Date.now()) return pM1438(m.v, o); try { if (await d1x1438(env)) { const r = await env.DB.prepare('SELECT v, exp FROM kv WHERE k = ?1').bind(String(k)).first(); if (r && r.exp > Date.now()) return pM1438(r.v, o); } } catch (e) {} try { return await env.KV.get(k, o); } catch (e) { return null; } }"
B1 = ("const m = MEM1438.get(k); if (m && m.exp > Date.now()) { if (String((env && env.B881) || '1') === '0' || !m.d1) return pM1438(m.v, o); "
      "let r881 = null, ok881 = false; try { if (await d1x1438(env)) { r881 = await env.DB.prepare('SELECT v, exp FROM kv WHERE k = ?1').bind(String(k)).first(); ok881 = true; } } catch (e) {} "
      "if (!ok881) return pM1438(m.v, o); if (r881 && r881.exp > Date.now()) return pM1438(r881.v, o); if (Date.now() - (+m.t || 0) < 90000) return pM1438(m.v, o); "
      "MEM1438.delete(k); try { await cntMais(env, 'b881_velha'); } catch (e) {} try { return await env.KV.get(k, o); } catch (e) { return null; } }"
      "   /* B881 (plantão 24/12): a cópia na memória (gravação no KV que falhou) era preferida por 6 h ao D1 e ao KV — outra instância gravava por cima e esta, depois, escrevia a partir da cópia velha (o log:f2 perdeu 42 min em 24/12). Com reserva no D1: vale a linha do D1; linha apagada = alguém já gravou no KV → a memória só vale 90 s. B881 = 0 volta ao de antes */ "
      "try { if (await d1x1438(env)) { const r = await env.DB.prepare('SELECT v, exp FROM kv WHERE k = ?1').bind(String(k)).first(); if (r && r.exp > Date.now()) return pM1438(r.v, o); } } catch (e) {} try { return await env.KV.get(k, o); } catch (e) { return null; } }")
A2 = "} catch (e) { MEM1438.set(k, { v: String(v), exp: Date.now() + 6 * 3600000 }); try { if (await d1x1438(env)) await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(String(k), String(v), Date.now() + 6 * 3600000).run(); } catch (e2) {} } }"
B2 = ("} catch (e) { const on881 = String((env && env.B881) || '1') !== '0'; const ttl881 = on881 && o && +o.expirationTtl > 0 ? Math.min(6 * 3600000, +o.expirationTtl * 1000) : 6 * 3600000; "
      "const m881 = { v: String(v), exp: Date.now() + ttl881, t: Date.now(), d1: 0 }; MEM1438.set(k, m881); "
      "try { if (await d1x1438(env)) { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(String(k), String(v), Date.now() + ttl881).run(); m881.d1 = 1; } } catch (e2) {} } }"
      "   /* B881: a reserva guarda a hora e se foi para o D1 (a leitura confere), e respeita o prazo pedido quando é menor que 6 h */")
T = [[A1, B1], [A2, B2]]
s = W.read_text(encoding='utf-8')
assert '/* B881' not in s, 'o worker já tem a B881'
for a, b in T:
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / 'tools/deploy/publicar/b881.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
