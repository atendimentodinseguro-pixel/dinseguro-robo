# gera a B1235 (conserto da B1234, antes do 1º cliente chegar aos 30 min: duas voltas da nuvem ao mesmo tempo): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1235.json
# uso: python3 tools/deploy/gera_b1235.py   ·   --ensaio /tmp/worker_b1235.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.environ.get('RAIZ') or AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1235.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

t("/* quem espera o extrato: chegou → refaz com ele; 30 min → refaz com o que temos (até 2 clientes por volta) */", r'''/* B1235 (chat principal 29/12/2026 13:47, conserto da B1234 visto no 1º caso real: o pedido pelo console levou 49 s, quase a volta inteira). Refazer demora, e a volta seguinte começa antes de a anterior acabar: a 2ª achava a troca já refeita, marcava o registro como 'outra' e o link saía com o texto comum, sem o caminho da retenção. Agora um cliente é tratado por uma volta de cada vez, a volta relê o registro antes de agir, e só mexe em quem ainda está em espera */
async function marca1235(env, ks, mais) { for (const k of ks || []) { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind('ret1176:' + k).first(), o = r && r.v ? JSON.parse(r.v) : null; if (!o || o.st !== 'espera') continue; await env.DB.prepare('UPDATE kv SET v = ?2 WHERE k = ?1 AND v = ?3').bind('ret1176:' + k, JSON.stringify(Object.assign(o, mais)), r.v).run(); } catch (e) {} } }
/* quem espera o extrato: chegou → refaz com ele; 30 min → refaz com o que temos (até 2 clientes por volta) */''')
t("ks = Os.map(o => portCtK(o.num)); if (+O.px > ag) continue;\n    try { let tS = +O.tS || 0;", "ks = Os.map(o => portCtK(o.num)), kL = 'ret1235:' + cpf; let trv = 0; if (+O.px > ag) continue;\n    try { let tS = +O.tS || 0;")
t("if (!tS && ag - +O.tP > 90 * 60000) tS = +O.tP; if (tS) await marca1176(env, ks, { tS }); }", "if (!tS && ag - +O.tP > 90 * 60000) tS = +O.tP; if (tS) await marca1235(env, ks, { tS }); }")
t("ag - (+O.tV || 0) > 5 * 60000)) { await marca1176(env, ks, { tV: ag }); let e = null;", "ag - (+O.tV || 0) > 5 * 60000)) { await marca1235(env, ks, { tV: ag }); let e = null;")
t("if (!E && !venceu) continue; vez++; const l = await", "if (!E && !venceu) continue; const lz = await env.DB.prepare(\"INSERT INTO kv (k, v, exp) VALUES (?1, '1', ?2) ON CONFLICT(k) DO UPDATE SET v = '1', exp = ?2 WHERE kv.exp < ?3\").bind(kL, Date.now() + 5 * 60000, Date.now()).run(); if (!lz || !lz.meta || !lz.meta.changes) continue; trv = 1; const q5 = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind('ret1176:' + ks[0]).first(); let o5 = null; try { o5 = JSON.parse((q5 && q5.v) || 'null'); } catch (e) {} if (!o5 || o5.st !== 'espera') continue;   /* B1235 */ vez++; const l = await")
t("if (r.esp && (+O.n30 || 0) < 6) { await marca1176(env, ks, { n30:", "if (r.esp && (+O.n30 || 0) < 6) { await marca1235(env, ks, { n30:")
t("|| /^já existe outra troca deste contrato/.test(String(r.mot || ''))) { await marca1176(env, ks, { st: 'outra',", "|| /^já existe outra troca deste contrato/.test(String(r.mot || ''))) { await marca1235(env, ks, { st: 'outra',")
t("{ mudo: r.mudo ? 1 : 0, sumiu: r.sumiu ? 1 : 0 }))) await marca1176(env, ks, { st: 'falhou',", "{ mudo: r.mudo ? 1 : 0, sumiu: r.sumiu ? 1 : 0 }))) await marca1235(env, ks, { st: 'falhou',")
t("} catch (e) { try { await marca1176(env, ks, { px: ag + 3 * 60000 }); await log(env, 'erro', f4 + ' B1234: ' + String((e && e.message) || e).slice(0, 120)); } catch (e2) {} } }", "} catch (e) { try { await marca1235(env, ks, { px: ag + 3 * 60000 }); await log(env, 'erro', f4 + ' B1234: ' + String((e && e.message) || e).slice(0, 120)); } catch (e2) {} } finally { if (trv) { try { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(kL).run(); } catch (e3) {} } } }")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1235: %d trechos' % len(H))
