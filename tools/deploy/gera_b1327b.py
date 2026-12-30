# B1327b (chat principal 30/12): a conversa em que o documento foi mandado também é procurada no banco da nuvem (a lista de conversas anteriores do Zap não veio). uso: python3 tools/deploy/gera_b1327b.py [--ensaio <arquivo>]
import json, os, sys
R = os.environ.get('RAIZ') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); W = os.path.join(R, 'nuvem/worker.js'); s = open(W, encoding='utf8').read()
L = [
 ["const docEscT816 = (E, ag, env) =>",
  "/* B1327b (30/12 09:59, o mesmo caso): a lista de conversas anteriores que o Zap devolve pela API veio sem a conversa do documento (o contador b1266_hist, da mesma lista, nunca andou). A nuvem já guarda a conversa de cada proposta (régua da portabilidade, refin e empréstimo novo): procura nela também */ async function convs1327(env, f) { const S = new Set(); if (!b1327On(env) || !env.DB || !/^55\\d{10,11}$/.test(String(f || ''))) return []; const [a, b] = num1282(f), poe = r => { for (const x of ((r && r.results) || [])) for (const m of String(x.v || '').matchAll(/\"conv\":\"([0-9a-f]{24})\"/g)) S.add(m[1]); }; try { poe(await env.DB.prepare(\"SELECT v FROM kv WHERE k LIKE 'rpt:%' AND (v LIKE ?1 OR v LIKE ?2) ORDER BY exp DESC LIMIT 40\").bind('%\"fone\":\"' + a + '\"%', '%\"fone\":\"' + b + '\"%').all()); } catch (e) {} try { poe(await env.DB.prepare('SELECT v FROM kv WHERE k IN (?1, ?2)').bind('rff:' + a, 'rff:' + b).all()); } catch (e) {} try { poe(await env.DB.prepare('SELECT v FROM f2 WHERE fone IN (?1, ?2)').bind(a, b).all()); } catch (e) {} return [...S]; }\nconst docEscT816 = (E, ag, env) =>"],
 ["for (const c9 of ord1327(env, C, E816).slice(0, 3))",
  "for (const c9 of ord1327(env, E816.length ? [...new Set(C.concat(await convs1327(env, it.ref)))].filter(id => id !== conv) : C, E816).slice(0, 3))"],
]
for v, n in L:
  assert s.count(v) == 1, (s.count(v), v[:90]); s = s.replace(v, n)
if '--ensaio' in sys.argv: open(sys.argv[sys.argv.index('--ensaio') + 1], 'w', encoding='utf8').write(s); print('ensaio ok'); sys.exit()
json.dump(L, open(os.path.join(R, 'tools/deploy/publicar/b1327b.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1); open(W, 'w', encoding='utf8').write(s); print('gerado')
