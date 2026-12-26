#!/usr/bin/env python3
# Gera tools/deploy/hunks-b946.json (ou publicar/b946.json com --publicar) e aplica em nuvem/worker.js
# B946 — A LISTA ÚNICA TRAZ TAMBÉM O QUE OS AGENTES JÁ TINHAM DEIXADO ANOTADO PARA A STEFANY
#
# De onde veio: a B936 (lista única, pedido da Stefany de 25/12/2026 16:03: "na última mensagem eu sei todas que eu tenho que dar atuação")
# lê a nota "STEFANY: PENDENTE — …" quando a nuvem passa pela conversa, e a nuvem só passa por conversa com chamada de agente em curso.
# Nota escrita antes das 17:29, ou em conversa que ficou quieta, não entrava. Conferido em 25/12 18:46: de 53 conversas com chamada nas
# últimas 26 h, em 11 a última nota do agente pedia a Stefany e a tarefa não estava na lista (ligar para um cliente a quem prometemos uma
# pessoa, conta errada em proposta aprovada, autorização para digitar uma troca).
#
# O que faz: a cada minuto lê até 8 conversas com chamada de agente nas últimas 48 h, da mais nova para a mais velha, até acabar; depois
# repete de 3 em 3 horas, só com as chamadas das últimas 6 h (rede para nota que saiu depois da passagem da nuvem). Vale só a ÚLTIMA nota
# do agente na conversa: se a mais nova não pede nada à Stefany, a antiga não entra. O resto é o caminho da B936 (nota936): mesma nota
# não entra duas vezes, e a tarefa que já se resolveu sai na conferência, antes de a lista ser mandada. Nada vai ao cliente.
# Chave B946 = 0 desliga; B946_N = conversas por minuto (8); B946_H = de quantas em quantas horas repete (3). Contador: b946_nota.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B946 (25/12/2026 18:46): a lista única (B936) só lia a nota 'STEFANY:' da conversa por onde a nuvem passa; a que ficou em conversa quieta não entrava (11 de 53 conferidas). Varre as conversas com chamada de agente nas últimas 48 h, 8 por minuto, e depois de 3 em 3 h as das últimas 6 h. Vale só a última nota do agente. B946 = 0 desliga */
const b946On = env => on936(env) && String((env && env.B936_NOTA) || '1') !== '0' && String((env && env.B946) || '1') !== '0';
async function notas946(env) { try { if (!b946On(env) || !env.DB || !(await agDb(env)) || !(await db936(env))) return 0; const ag = Date.now(), poe = C => env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('b946_cur', ?1, ?2)").bind(JSON.stringify(C), ag + 30 * 864e5).run(); let C = null; try { const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'b946_cur'").first(); C = JSON.parse((r && r.v) || 'null'); } catch (e) {}
  if (C && C.fim) { if (ag - (+C.fim || 0) < Math.max(1, Math.min(24, +env.B946_H || 3)) * 3600000) return 0; C = { ate: ag + 1, lim: ag - 6 * 3600000, n: 0, e: 0, x: 0 }; } if (!C || !(+C.ate > 0)) C = { ate: ag + 1, lim: ag - 48 * 3600000, n: 0, e: 0, x: 0 };
  const R = await env.DB.prepare('SELECT fone, conv, t FROM ag WHERE t < ?1 AND t > ?2 ORDER BY t DESC LIMIT ?3').bind(C.ate, C.lim, Math.max(1, Math.min(20, +env.B946_N || 8))).all(), L = (R && R.results) || []; if (!L.length) { C.fim = ag; await poe(C); if (C.n) await log(env, 'aviso', ('B946: notas dos agentes conferidas em ' + C.n + ' conversa(s) → ' + C.e + ' tarefa(s) que faltavam na lista' + (C.x ? ' · ' + C.x + ' sem leitura' : '')).slice(0, 160)); return 0; }
  let n = 0; for (const r of L) { C.ate = +r.t; if (!/^[0-9a-f]{24}$/.test(String(r.conv || ''))) continue; C.n++; const g = await zrGet(env, '/api/v2/conversations/' + r.conv + '/messages'); if (!g || g.http !== 200 || !g.j) { C.x++; continue; } const T = m => Date.parse(m && m.createdAt) || 0, u = (g.j.messages || []).filter(m => m && !m.isRemoved && m.autor === 'comentario' && !/^\s*☁/.test(f2TxtMsg(m))).sort((a, b) => T(b) - T(a))[0]; if (!u) continue; n += await nota936(env, String(r.fone), String(r.conv), [u], ag, 48); }
  C.e += n; await poe(C); if (n) { try { await cntMais(env, 'b946_nota', n); } catch (e) {} } return n; } catch (e) { return 0; } }
"""

T = [
  ["async function nota936(env, fone, conv, ms, ag) {", BLOCO + "async function nota936(env, fone, conv, ms, ag, hs) {"],
  ["m.autor === 'comentario' && ag - T(m) < 24 * 3600000 && /\\bSTEFANY\\s*:/.test(f2TxtMsg(m))",
   "m.autor === 'comentario' && ag - T(m) < (+hs || 24) * 3600000 && /\\bSTEFANY\\s*:/.test(f2TxtMsg(m))"],
  ["async function av820Varre(env) { if (on936(env)) return varre936(env); /* B936 */",
   "async function av820Varre(env) { if (on936(env)) { await notas946(env); /* B946 */ return varre936(env); } /* B936 */"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'notas946' not in s, 'o worker já tem a B946 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b946.json' if '--publicar' in sys.argv else 'hunks-b946.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:   # cópia para teste, sem tocar no worker do repositório
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
