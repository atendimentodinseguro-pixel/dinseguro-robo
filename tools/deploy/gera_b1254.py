#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1254.json (--json --publicar) e aplica em nuvem/worker.js
# B1254 — PEDIDO DO AGENTE CORTADO NO MEIO NÃO SE PERDE CALADO
#
# 29/12, final 1550: o agente escreveu PEDIDO À NUVEM: TROCA às 15:11, a nuvem marcou como lido e foi trocada por uma versão nova no meio do trabalho. Nada saiu, ninguém soube, e a cliente esperou 35 minutos.
# Agora o pedido fica anotado enquanto a nuvem trabalha nele. Continua anotado 6 minutos depois = foi cortado: a nuvem não repete sozinha (pode ter saído pela metade) e chama o agente para conferir e
# pedir de novo, uma vez. Nenhuma mensagem ao cliente muda. B1254 = 0 desliga; contador b1254_corte.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function agRelogio(env) { f2MesLe(env);',
  '/* B1254 (auditoria 29/12/2026, final 1550): o agente pediu a TROCA às 15:11; a nuvem marcou o pedido como lido e foi trocada por uma versão nova no meio do trabalho. O pedido se perdeu calado e a cliente esperou 35 min, até o retorno combinado. Agora o pedido fica anotado enquanto a nuvem trabalha nele. Continua anotado 6 min depois = foi cortado: a nuvem NÃO repete sozinha (ele pode ter saído pela metade) e chama o agente para conferir e pedir de novo, uma vez. B1254 = 0 desliga; contador b1254_corte */\nconst b1254On = env => String((env && env.B1254) || \'1\') !== \'0\';\nasync function ini1254(env, fone, conv, c, t) { try { if (!b1254On(env)) return \'\'; const k = \'agcur:\' + f13(fone); await env.DB.prepare(\'INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)\').bind(k, JSON.stringify({ t: +t || 0, ini: Date.now(), conv: String(conv || \'\'), c: String(c || \'\').replace(/\\d[\\d.\\s-]{9,}\\d/g, \'…\').slice(0, 120) }), Date.now() + 2 * 3600000).run(); return k; } catch (e) { return \'\'; } }\nasync function fim1254(env, k) { if (k) try { await env.DB.prepare(\'DELETE FROM kv WHERE k = ?1\').bind(k).run(); } catch (e) {} }\nasync function corte1254(env) { if (!b1254On(env) || !env.DB) return 0; const ag = Date.now(), r = await env.DB.prepare("SELECT k, v FROM kv WHERE k >= \'agcur:\' AND k < \'agcur;\' AND exp > ?1 LIMIT 20").bind(ag).all(); let n = 0; for (const x of (r && r.results) || []) { let o = null; try { o = JSON.parse(x.v); } catch (e) {} if (!o || n >= 3 || !(ag - (+o.ini || 0) >= 6 * 60000)) continue; const d = await env.DB.prepare(\'DELETE FROM kv WHERE k = ?1 AND v = ?2\').bind(x.k, x.v).run(); if (!(d && d.meta && +d.meta.changes === 1)) continue; n++; const fone = x.k.slice(6); try { await cntMais(env, \'b1254_corte\'); } catch (e) {} await log(env, \'f2\', fone.slice(-4) + \' B1254: o pedido do agente das \' + hm2(+o.t) + \' ("\' + o.c.slice(0, 40) + \'") foi cortado no meio → não repeti; agente chamado para conferir\'); try { await chamaClaude(env, ag, fone, \'\', o.conv, \'TAREFA DA NUVEM — O SEU PEDIDO À NUVEM DAS \' + hm2(+o.t) + \' FOI CORTADO NO MEIO (B1254): "\' + o.c + \'". A nuvem não repetiu, porque ele pode ter saído pela metade. Confira na conversa e no New Corban: saiu → siga dali; não saiu → escreva o pedido de novo, agora. Cliente esperando → 1 linha para ele\', \'\', \'Zap\'); } catch (e) {} } return n; }\nasync function agRelogio(env) { f2MesLe(env);')
h("n++; await ncFrente823(() => agFaz(env, String(r.fone), conv, peds[0].c.replace(/[*_`]/g, '').trim()));   /* B823 */",
  "n++; const k54 = await ini1254(env, String(r.fone), conv, peds[0].c, peds[0].t); try { await ncFrente823(() => agFaz(env, String(r.fone), conv, peds[0].c.replace(/[*_`]/g, '').trim())); } finally { await fim1254(env, k54); }   /* B823 · B1254 */")
h('  try { n += (await ret959Varre(env)) || 0; } catch (e) {}   /* B959 */\n',
  '  try { n += (await ret959Varre(env)) || 0; } catch (e) {}   /* B959 */\n  try { n += (await corte1254(env)) || 0; } catch (e) {}   /* B1254 */\n')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1254On' not in s, 'o worker já tem a B1254: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1254.json' if '--publicar' in sys.argv else 'hunks-b1254.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
