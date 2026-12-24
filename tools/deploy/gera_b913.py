#!/usr/bin/env python3
# Gera o arquivo de trechos da B913 e aplica em nuvem/worker.js
# B913 (plantão do engenheiro 24/12, rodada das 17:53; falhas 4116-4119) — SÓ MEDIÇÃO, nenhum comportamento muda:
#   dois clientes em 40 min receberam oferta de empréstimo novo pela margem do FullConsig que não existia. Nos dois, a
#   conferência com o Multicorban recebeu a LISTA de benefícios e a B903 não escolheu linha ("sem escolha segura, 1 ativa"):
#   o benefício do FullConsig não era linha ATIVA da lista. Daqui não dá para ver o que a lista mostrava (os extratos de um
#   deles mostram 2 benefícios ativos e a lista contou 1). Agora toda lista em dúvida deixa 1 linha no log:flash com o final
#   de cada matrícula, a situação escrita na linha e o ano da DDB, e o final do benefício do pedido.
#   Chave B913 = 0 desliga. O conserto do comportamento é a B914 (pronta, espera o sim da Stefany).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

A1 = "async function mcSegue903(env, h, op, c11, tk, diag) {"
N1 = r"""/* B913 (plantão 24/12, falhas 4116-4119) — só medição: lista do Multicorban em dúvida (a B903 não escolheu linha) → 1 linha no log:flash com o final de cada matrícula, a situação escrita na linha e o ano da DDB, e o final do benefício do pedido. Nada muda no comportamento. B913 = 0 desliga */
async function mc913(env, h, L, op, diag) { if (String((env && env.B913) || '1') === '0') return; try { const q = String((diag && diag.nb) || '').replace(/\D/g, '').replace(/^0+/, ''); const mats = [...new Set((L || []).filter(x => x && x.ativo && x.mat).map(x => x.mat))]; const ls = []; for (const m of String(h || '').matchAll(/<tr\b[\s\S]*?<\/tr>/gi)) { const t = m[0]; const c = t.match(/consultMatricula\(\s*['"]?(\d{5,12})/); if (!c) continue; const tx = t.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); const d = tx.match(/\b\d{2}\/\d{2}\/(\d{4})\b/); const s = d ? tx.slice(tx.indexOf(d[0]) + 10).replace(/[^A-Za-zÀ-ÿ ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 18) : ''; ls.push(c[1].slice(-4) + ' ' + (s || '?') + (d ? ' ' + d[1] : '')); if (ls.length >= 8) break; }
    const v = JSON.parse((await kvGet1438(env, 'log:flash')) || '[]'); v.push(new Date(Date.now() - 3 * 3600000).toISOString().slice(11, 19) + ' lista em dúvida (' + (op === 'dataBase' ? 'consulta normal' : 'flash') + ') · pedido final ' + (q ? q.slice(-4) : '(sem benefício)') + ' · ' + (L || []).length + ' linha(s), ' + mats.length + ' matrícula(s) ativa(s): ' + ls.join(' · ')); await kvPut1438(env, 'log:flash', JSON.stringify(v.slice(-200)), { expirationTtl: 3 * 86400 }); try { await cntMais(env, 'b913_lista'); } catch (e) {} } catch (e913m) {} }
"""

A2 = "await cntMais(env, 'b903_duvida_' + modo); return { lista: L.length }; }"
N2 = "await cntMais(env, 'b903_duvida_' + modo); try { await mc913(env, h, L, op, diag); } catch (e913) {}   /* B913: medição */ return { lista: L.length }; }"

T = [[A1, N1 + A1], [A2, N2]]
s = W.read_text(encoding='utf-8')
assert 'B913' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b913.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b913.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
