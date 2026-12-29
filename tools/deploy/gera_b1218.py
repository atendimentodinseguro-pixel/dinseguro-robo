#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1218.json (--json --publicar) e aplica em nuvem/worker.js
# B1218 — CASO EM ANDAMENTO: A NUVEM NÃO RECOMEÇA POR CIMA DA NOTA DO AGENTE
#
# Stefany, 29/12/2026 10:38, com a foto de uma cliente esperando: "revisa isso aí, porque o cliente não pode ficar esse tempo todo esperando uma resposta, né?"
# A cliente esperava a ligação combinada. Quando escreveu, a nuvem tratou como conversa nova (tinham passado 12 h das boas-vindas) e mandou boas-vindas, consulta
# e a mesma oferta que ela já tinha aceitado. Quatro agentes tinham reclamado do mesmo (falhas 5423, 5470, 5471 e 5473).
#
# Agora, antes de recomeçar, a nuvem olha: retorno combinado guardado (B959) ou nota de agente das últimas 48 h com trava, pendência ou retorno marcado. Tem →
# nada automático, e o agente é chamado na hora com o motivo. "Ok" e "obrigado" não chamam ninguém. Quem manda o CPF segue o caminho de sempre.
# B1218 = 0 desliga; B1218_H = limite por hora (30). Contador: b1218_segurou.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function ret1022(env, fone, cpf) {',
  "/* B1218 (29/12/2026: cliente de 73 anos esperava a ligação combinada, escreveu, e a nuvem recomeçou com boas-vindas, consulta e a mesma oferta por cima da nota do agente; falhas 5423, 5470, 5471 e 5473): passadas 12 h das últimas boas-vindas, a nuvem tratava quem escreve como conversa nova. Agora, antes de recomeçar, olha se o caso está em andamento: retorno combinado guardado (B959) ou nota de agente das últimas 48 h com trava (⛔ NUVEM: não …), pendência ou retorno marcado. Está → nada automático; o agente é chamado com a nota na mão. 'Ok' e 'obrigado' não chamam. No máximo 30 por hora (B1218_H); passou disso, segue como antes. B1218 = 0 desliga; contador b1218_segurou */\nconst b1218On = env => String((env && env.B1218) || '1') !== '0', TRAVA1218 = /⛔\\s*NUVEM\\b[^\\n]*\\bn[ãa]o\\s+(?:digit|mand|envi|simul|oferec|consult|recome[çc]|fech|respond)|\\bRETORNO COMBINADO\\s*:|\\bSTEFANY:\\s*PENDENTE/i;\nasync function anda1218(env, fone, sid, conv, ag) { if (!b1218On(env) || /^bm:/.test(String(sid || '')) || !/^[0-9a-f]{24}$/i.test(String(conv || ''))) return ''; let m = '';\n  try { const r = env.DB ? await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('ret959:' + f13(fone).slice(-8), ag).first() : null, A = JSON.parse((r && r.v) || 'null'); if (A && A.st === 'espera' && f13(String(A.fone || '')) === f13(fone) && +A.t > ag - 2 * 3600000 && +A.t < ag + 30 * 864e5) m = 'retorno combinado para ' + ate959(+A.t) + (A.m ? ': ' + String(A.m).slice(0, 90) : ''); } catch (e) {}\n  if (!m) { try { const ms = (await f2ConvZapPag(env, String(conv), ag - 48 * 3600000, 3)) || [], T = x => Date.parse(x && x.createdAt) || 0, N = ms.filter(x => x && !x.isRemoved && x.autor === 'comentario' && ag - T(x) < 48 * 3600000 && /AGENTE NUVEM|ENGENHEIRO \\d/.test(f2TxtMsg(x))).sort((a, b) => T(b) - T(a)).slice(0, 3), n = N.find(x => TRAVA1218.test(f2TxtMsg(x))); if (n) m = 'nota das ' + hm2(T(n)) + ': ' + ((f2TxtMsg(n).split('\\n').find(l => TRAVA1218.test(l)) || '').replace(/\\s+/g, ' ').trim().slice(0, 110)); } catch (e) {} }\n  if (!m) return ''; try { const h9 = 'b1218h:' + new Date(ag).toISOString().slice(0, 13), u = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(h9).first(), n9 = +((u && u.v) || 0); if (n9 >= Math.max(1, +env.B1218_H || 30)) return ''; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(h9, String(n9 + 1), ag + 2 * 3600000).run(); } catch (e) {} return m; }\nasync function ret1022(env, fone, cpf) {")
h('if (!(E.acolheu && ag - E.acolheu < 12 * 3600000)) {\n  const v866 =',
  "if (!ev.agenteCpf && !ev.fcRe && !(cpfT && cpfOk(cpfT)) && !(E.acolheu && ag - E.acolheu < 12 * 3600000)) { const m18 = await anda1218(env, fone, sid, conv, ag); if (m18) { E.volta = ag; E.avisou = ag; try { await cntMais(env, 'b1218_segurou'); } catch (e) {} await log(env, 'f2', fone.slice(-4) + ' B1218: caso em andamento (' + m18.slice(0, 90) + ') → não recomeço com boas-vindas e oferta; o agente responde'); if (!cortesia(txt)) await gente('escreveu com o caso em andamento (' + m18 + ') → siga de onde parou, sem recomeçar' + f2Mot()); await grava(); return; } }   /* B1218 */\nif (!(E.acolheu && ag - E.acolheu < 12 * 3600000)) {\n  const v866 =")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1218_segurou' not in s, 'o worker já tem a B1218: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1218.json' if '--publicar' in sys.argv else 'hunks-b1218.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
