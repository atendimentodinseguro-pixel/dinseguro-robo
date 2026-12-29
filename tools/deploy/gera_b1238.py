#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1238.json (--json --publicar) e aplica em nuvem/worker.js
# B1238 — O PEDIDO DO AGENTE É LIDO MAIS RÁPIDO
#
# Visto em 28 e 29/12/2026 (falhas 5254, 5256, 5340, 5444 e 5462): "PEDIDO À NUVEM" escrito pelo agente ficava até 6 minutos sem ser lido nos horários cheios, porque a nuvem lia
# as conversas mais novas primeiro, de 8 a 19 por minuto, e as que o agente tinha acabado de anotar iam para o fim.
#
# Agora: primeiro as conversas em que o agente terminou e a nuvem ainda não leu, depois as lidas há mais tempo. Na simulação, a espera máxima caiu de 6 para menos de 3 minutos.
# E, do 3º pedido recusado em 30 min em diante, o motivo vai em nota na conversa (antes não chegava a ninguém).
#
# B1238 = 0 volta ao de antes. Contadores: b1238_nota e b1238_espera.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("try { await env.DB.prepare('ALTER TABLE ag ADD COLUMN livre INTEGER').run(); } catch (e) {} AGDB = true; }",
  "try { await env.DB.prepare('ALTER TABLE ag ADD COLUMN livre INTEGER').run(); } catch (e) {} try { await env.DB.prepare('ALTER TABLE ag ADD COLUMN lido INTEGER').run(); } catch (e) {} AGDB = true; }")
h('async function agRelogio(env) { f2MesLe(env);',
  "/* B1238 (plantão 29/12, falhas 5254, 5256, 5340, 5444 e 5462): PEDIDO À NUVEM do agente sem resposta. (a) A nuvem lia as 40 chamadas mais NOVAS, 8 a 19 por minuto, com o rodízio por posição numa lista que muda a cada minuto: com 50 conversas em 20 min, as que o agente acabou de anotar esperavam até 6 min na simulação, e às 10h12 de 29/12 um pedido levou 6 min. Agora a ordem é: primeiro onde o agente terminou e a nuvem ainda não leu, depois a lida há mais tempo; a que ficou sem leitura depois do fim do agente segue na lista até 30 min. (b) Do 3º pedido recusado em 30 min em diante o motivo não chegava a ninguém: agora vai em nota na conversa (sem chamar o agente). Nada muda na mensagem do cliente. B1238 = 0 desliga; contadores b1238_nota e b1238_espera (leitura mais de 3 min depois do fim do agente) */\nconst b1238On = env => String((env && env.B1238) || '1') !== '0';\nconst SQL1238 = 'SELECT fone, t, conv, visto, livre, lido FROM ag WHERE t > ?1 OR (t > ?2 AND lido IS NOT NULL AND lido < MAX(COALESCE(livre, 0), t) + 120000) ORDER BY CASE WHEN COALESCE(livre, 0) > COALESCE(lido, 0) THEN 0 ELSE 1 END, COALESCE(lido, 0), t LIMIT 40';\nasync function leu1238(env, r) { const ag = Date.now(); await env.DB.prepare('UPDATE ag SET lido = ?2 WHERE fone = ?1').bind(String(r.fone), ag).run(); if (+r.livre > (+r.lido || 0) && ag - r.livre > 180000) { try { await cntMais(env, 'b1238_espera'); } catch (e) {} } }\nasync function agRelogio(env) { f2MesLe(env);")
h("const rs = await env.DB.prepare('SELECT fone, t, conv, visto FROM ag WHERE t > ?1 ORDER BY t DESC LIMIT 40').bind(ag - 20 * 60000).all(); let n = 0; let LS = (rs && rs.results) || [];\n  /* 09/12 20:05",
  "let on1238 = b1238On(env), rs = null; if (on1238) try { rs = await env.DB.prepare(SQL1238).bind(ag - 20 * 60000, ag - 30 * 60000).all(); } catch (e) { on1238 = false; await log(env, 'erro', 'B1238 leitura ' + String((e && e.message) || e).slice(0, 80)); } if (!rs) rs = await env.DB.prepare('SELECT fone, t, conv, visto FROM ag WHERE t > ?1 ORDER BY t DESC LIMIT 40').bind(ag - 20 * 60000).all(); let n = 0; let LS = (rs && rs.results) || [];\n  /* 09/12 20:05")
h('let rr9 = 0; if (N09 > 6) { rr9 =',
  'let rr9 = 0; if (on1238) LS = LS.slice(0, lote9); else if (N09 > 6) { rr9 =')
h("continuo na próxima volta'); } catch (e) {} break; } feitas9++; try { {",
  "continuo na próxima volta'); } catch (e) {} break; } feitas9++; try { if (on1238) await leu1238(env, r); {")
h(".sort((a, b) => a.t - b.t); if (!peds.length) continue;\n    const up = await env.DB.prepare('UPDATE ag SET visto",
  ".sort((a, b) => a.t - b.t); if (!peds.length) continue; if (on1238 && peds.length > 1) await env.DB.prepare('UPDATE ag SET lido = 0 WHERE fone = ?1').bind(String(r.fone)).run();   /* B1238: ainda há pedido por ler → volta na próxima */\n    const up = await env.DB.prepare('UPDATE ag SET visto")
h("else await log(env, 'f2', f4 + ' já devolvi 2 pedidos ao agente em 30 min → não chamo de novo (fica na fila de gente)'); return 0; };",
  'else { await log(env, \'f2\', f4 + \' já devolvi 2 pedidos ao agente em 30 min → não chamo de novo (fica na fila de gente)\'); if (b1238On(env)) { try { await nvNota(env, { fone, conv, sid: (P && P.sid) || \'\' }, \'a nuvem NÃO fez o pedido "\' + cmd.slice(0, 60) + \'": \' + String(porque).slice(0, 500) + \' (B1238: já foram 2 devoluções em 30 min, por isso só a nota)\'); await cntMais(env, \'b1238_nota\'); } catch (e) {} } } return 0; };')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1238On' not in s, 'o worker já tem a B1238: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1238.json' if '--publicar' in sys.argv else 'hunks-b1238.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
