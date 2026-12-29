#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1255.json (--json --publicar) e aplica em nuvem/worker.js
# B1255 — A NOTA QUE CANCELA O RETORNO TIRA O HORÁRIO DA FILA
#
# 29/12, falhas 5683 e 5689 (finais 2180 e 7348): o cliente não quis ser chamado às 15h, o agente escreveu na nota "O retorno das 15h está CANCELADO", e às 15h a nuvem chamou o agente assim mesmo.
# Agora essa nota tira o horário da fila: o da mesma hora, marcado antes dela. O RETORNO COMBINADO de uma nota mais velha não volta para a fila. "não foi cancelado" não conta.
# Nada muda para o cliente; o agente deixa de ser chamado à toa. B1255 = 0 desliga; contador b1255_cancela.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('/* a nota mais nova do agente com RETORNO COMBINADO (até 3 h) */\n',
  '/* a nota mais nova do agente com RETORNO COMBINADO (até 3 h) */\n/* B1255 (29/12/2026, falhas 5683 e 5689, finais 2180 e 7348): o cliente disse que não queria ser chamado às 15h, o agente escreveu "O retorno das 15h está CANCELADO" na nota e a nuvem chamou o agente às 15h assim mesmo. Agora a nota que cancela tira o horário da fila (o da mesma hora, marcado antes dela), e o RETORNO COMBINADO de uma nota mais velha não volta. "não foi cancelado" não conta. B1255 = 0 desliga; contador b1255_cancela */\nconst b1255On = env => String((env && env.B1255) || \'1\') !== \'0\', CANC1255 = /\\bretorno\\s+(?:combinado\\s+|marcado\\s+)?(?:d[aeo]s?|de|[àa]s)\\s+(?:(\\d{1,2})\\s*(?:h\\b|h(?=\\d)|:\\d\\d)|dia\\s+\\d|\\d{1,2}\\/\\d{1,2}|amanh[ãa]|hoje|tarde|manh[ãa])[^\\n.;]{0,80}?\\b(n[ãa]o\\s+)?(?:est[áa]|estava|foi|fica|ficou|continua|segue)\\s+cancelad[oa]\\b/i, h1255 = t => new Date(+t - 3 * 3600000).getUTCHours();\nconst le1255 = (env, tx) => { const z = b1255On(env) ? CANC1255.exec(String(tx || \'\')) : null; return z && !z[2] ? { h: z[1] == null ? null : +z[1] } : null; };\nasync function tira1255(env, fone, c, tn) { try { const k = \'ret959:\' + f13(fone).slice(-8), ag = Date.now(), r = await env.DB.prepare(\'SELECT v FROM kv WHERE k = ?1 AND exp > ?2\').bind(k, ag).first(), A = JSON.parse((r && r.v) || \'null\'); if (!A || A.st !== \'espera\' || !(+A.tn < tn) || (c.h != null && c.h !== h1255(A.t))) return 0; const u = await env.DB.prepare(\'UPDATE kv SET v = ?2 WHERE k = ?1 AND v = ?3\').bind(k, JSON.stringify(Object.assign({}, A, { st: \'canc\', tF: ag })), r.v).run(); if (!(u && u.meta && +u.meta.changes === 1)) return 0; try { await cntMais(env, \'b1255_cancela\'); } catch (e) {} await log(env, \'f2\', f13(fone).slice(-4) + \' B1255: a nota do agente das \' + hm2(tn) + \' cancelou o retorno de \' + ate959(+A.t) + \' → não chamo nessa hora\'); return 1; } catch (e) { return 0; } }\n')
h("const T = m => Date.parse(m && m.createdAt) || 0, L = (ms || []).filter(m => m && !m.isRemoved && m.autor === 'comentario' && ag - T(m) < 3 * 3600000).sort((a, b) => T(b) - T(a)); for (const m of L) { const tx = f2TxtMsg(m); if (!/AGENTE NUVEM/.test(tx) || /^\\s*(?:☁|🛠)/u.test(tx)) continue;",
  "const T = m => Date.parse(m && m.createdAt) || 0, L = (ms || []).filter(m => m && !m.isRemoved && m.autor === 'comentario' && ag - T(m) < 3 * 3600000).sort((a, b) => T(b) - T(a)); let c55 = null; for (const m of L) { const tx = f2TxtMsg(m); if (!/AGENTE NUVEM/.test(tx) || /^\\s*(?:☁|🛠)/u.test(tx)) continue;")
h('i: z.index }; }), T(m)); if (!Z.length) continue; const z = Z.find(y => quando959(y.q, ag)) || Z[0];',
  'i: z.index }; }), T(m)); if (!Z.length) { const q55 = c55 ? null : le1255(env, tx); if (q55) { c55 = q55; await tira1255(env, fone, q55, T(m)); } continue; } const z = Z.find(y => quando959(y.q, ag)) || Z[0]; if (c55) { const t55 = quando959(z.q, ag); if (!t55 || c55.h == null || c55.h === h1255(t55)) return 0; }   /* B1255 */')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1255On' not in s, 'o worker já tem a B1255: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1255.json' if '--publicar' in sys.argv else 'hunks-b1255.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
