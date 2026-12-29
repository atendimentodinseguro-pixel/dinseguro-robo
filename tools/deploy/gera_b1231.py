#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1231.json (--json --publicar) e aplica em nuvem/worker.js
# B1231 — QUEM RECUSOU NÃO RECEBE TOQUE DO LINK, BÔNUS NEM LEMBRETE DO AUMENTO
#
# Vistos em 28 e 29/12/2026 (falhas 5575, 5579 e 5573, finais 2268 e 7600):
# (1) a cliente recusou em 28/12 às 20:07. A nota do agente dizia "⛔ NUVEM: não mandar link nem cobrar assinatura… Só voltar se ela escrever". Mesmo assim saíram o toque
#     do link às 08:03, o bônus do aumento às 12:02 e o lembrete às 12:43. O toque da manhã (zelador) não lia a trava que os outros toques já leem (B978), e o bônus só
#     parava com as palavras "não mandar oferta".
# (2) a cliente disse em áudio que não quer o aumento, o agente anotou, e a nuvem continuou chamando o agente para reenviar o link.
#
# Agora:
# - o toque do link da manhã respeita a nota do agente, com a mesma leitura dos outros toques (B978): se depois o próprio agente mandou o link, o toque volta;
# - nota com ⛔ e recusa ("só voltar se ela escrever", "não insistir", "recusou de novo", "até ela mostrar interesse") segura o bônus do aumento e a oferta de quem não
#   fechou. O que vem depois de "Próximo:" é plano e não conta. O cliente escreveu depois da nota → volta a valer;
# - o agente anotou que o cliente não quer o aumento → o aumento para: lembrete, link e chamada. O agente ainda pode pedir OFERTA AUMENTO depois.
#
# B1231 = 0 volta ao de antes. Contadores: b1231_link, b1231_bonus e b1231_aum.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function nota1127(env, P) {',
  '/* B1231 (engenheiro 29/12, falhas 5575, 5579 e 5573, finais 2268 e 7600): a cliente recusou, a nota dizia "⛔ NUVEM: não mandar link… Só voltar se ela escrever", e saíram o toque do link da manhã, o bônus do aumento e o lembrete. Agora a recusa anotada pelo agente segura os três, e "não quer o aumento" para o aumento. O que vem depois de "Próximo:" é plano, não conta. B1231 = 0 desliga; contadores b1231_link, b1231_bonus, b1231_aum */\nconst b1231On = env => String((env && env.B1231) || \'1\') !== \'0\', RECUSA1231 = /s[óo]\\s+volt(?:ar|a|e|o)\\s+se\\b|n[ãa]o\\s+insistir|\\brecusou\\s+(?:de\\s+novo|com\\s+clareza|tudo)|\\bcliente\\s+recusou|\\b(?:ela|ele|j[áa])\\s+recusou|n[ãa]o\\s+quer\\s+mais\\s+(?:mensag|receber|oferta)|at[ée]\\s+(?:ela|ele|[oa]\\s+cliente)\\s+(?:mostrar\\s+interesse|escrever|voltar)/i;\nconst para1231 = (env, tx) => { if (!b1231On(env)) return false; const t = String(tx || \'\').split(/\\bPr[óo]ximo\\s*:/i)[0]; return /⛔/.test(t) && /\\bn[ãa]o\\s+mandar\\b/i.test(t) && RECUSA1231.test(t); };\nconst AUMNAO1231 = /N[ÃA]O\\s+QUER\\s+(?:MAIS\\s+)?O\\s+AUMENTO|RECUSOU\\s+(?:DE\\s+NOVO\\s+)?O\\s+AUMENTO|n[ãa]o\\s+digitar\\s+(?:nem\\s+oferecer\\s+)?o\\s+aumento\\s*\\(\\s*(?:ela\\s+|ele\\s+)?recus/, TUDO1231 = /⛔\\s*NUVEM\\s*:[^\\n]*\\bn[ãa]o\\s+mandar\\b[^\\n]*\\bofertas?\\b[^\\n]*\\bn[ãa]o\\s+digitar\\s+nada\\b/i;\n/* o agente anotou que o cliente não quer o aumento: para o aumento que ainda não foi assinado */\nasync function recusa1231(env, fone, ms, ag) { if (!b1231On(env) || !env.DB) return 0; const T = m => Date.parse(m && m.createdAt) || 0, V = (ms || []).filter(m => m && !m.isRemoved), n = V.filter(m => m.autor === \'comentario\' && ag - T(m) < 3 * 3600000 && /AGENTE NUVEM/.test(f2TxtMsg(m)) && !/^\\s*(?:☁|🛠)/u.test(f2TxtMsg(m))).map(m => [T(m), f2TxtMsg(m).split(/\\bPr[óo]ximo\\s*:/i)[0]]).filter(x => AUMNAO1231.test(x[1]) || TUDO1231.test(x[1])).sort((a, b) => b[0] - a[0])[0]; if (!n || V.some(m => m.autor === \'usuario\' && T(m) > n[0])) return 0;\n  const f = f13(fone), k = \'rec31_\' + f; const g = await env.DB.prepare(\'SELECT v FROM kv WHERE k = ?1 AND exp > ?2\').bind(k, ag).first(); if (g && +g.v >= n[0]) return 0; await env.DB.prepare(\'INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)\').bind(k, String(n[0]), ag + 4 * 864e5).run(); const A = await aumLe(env, f); if (!A || ![\'oferta\', \'link\', \'junto\', \'agente\', \'agenda\'].includes(String(A.st))) return 0; const de = String(A.st); A.st = \'nao\'; A.prox = 0; A.motivo = \'o cliente não quer (nota do agente, B1231)\'; await aumPoe(env, A); try { await cntMais(env, \'b1231_aum\'); } catch (e) {} await log(env, \'f2\', f.slice(-4) + \' B1231: a nota do agente das \' + hm2(n[0]) + \' diz que o cliente não quer o aumento → o aumento parou (estava em \' + de + \')\'); return 1; }\nasync function nota1127(env, P) {')
h('(nota979(f2TxtMsg(m)) || notaAum1127(f2TxtMsg(m)))',
  '(nota979(f2TxtMsg(m)) || notaAum1127(f2TxtMsg(m)) || para1231(env, f2TxtMsg(m)))')
h('const old = await aumLe(env, P.fone); if (old) continue;\n    tent++; const ok = await aumBonus(env, P, 2, null);',
  "const old = await aumLe(env, P.fone); if (old) continue; if (b1231On(env)) { const k31 = 'b1231n_' + f13(P.fone); try { if (await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k31, ag).first()) continue; } catch (e) {} if (await nota1127(env, P)) { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k31, '1', ag + 3 * 3600000).run(); await cntMais(env, 'b1231_bonus'); } catch (e) {} await log(env, 'f2', String(P.fone).slice(-4) + ' B1231: a nota do agente diz que o cliente recusou → a oferta do aumento não sai'); continue; } }   /* B1231 */\n    tent++; const ok = await aumBonus(env, P, 2, null);")
h("if (PL && ['ass', 'pos', 'pago', 'digitando', 'dig'].includes(PL.st)) { await grava(ag); return; }",
  "if (PL && ['ass', 'pos', 'pago', 'digitando', 'dig'].includes(PL.st)) { await grava(ag); return; }\n        if (b1231On(env)) { const o31 = toque978(env, ms, PL && +PL.tLink > 0 ? +PL.tLink : ag - 3 * 864e5, PL && PL.proposta, 'margem', PL && PL.link); if (o31) { delete S.prox; if (+S.n31 !== o31.t) { S.n31 = o31.t; try { await cntMais(env, 'b1231_link'); } catch (e) {} await log(env, 'zel', r.fone.slice(-4) + ' toque do link NÃO sai: a nota do agente das ' + hm2(o31.t) + ' manda não mandar (B1231)'); } await grava(ag); return; } }   /* B1231 */")
h('async function ret959Le(env, fone, conv, ms, ag) {',
  'async function ret959Le(env, fone, conv, ms, ag) { try { await recusa1231(env, fone, ms, ag); } catch (e) {}   /* B1231 */')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1231_link' not in s, 'o worker já tem a B1231: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1231.json' if '--publicar' in sys.argv else 'hunks-b1231.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
