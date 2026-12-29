#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1197.json (ou publicar/b1197.json com --publicar) e aplica em nuvem/worker.js
# B1197 — TROCA NO C6: O CLIENTE QUE JÁ CONFIRMOU NO MEU INSS NÃO É MAIS COBRADO
#
# Achado em 29/12/2026 08:25 conferindo o prazo de um cliente: ele confirmou a troca em 26/12 e recebeu "falta só a sua confirmação no Meu INSS" em
# 27 e 28/12. No C6 a troca fica em "AG SALDO + ANUENCIA" até o cliente confirmar; aí passa para "AG SALDO" (só o banco antigo). Medido no banco de
# dados: 52 trocas com esse pedido em 9 dias, 44 passaram para "AG SALDO" e nenhuma voltou. Só que "AG SALDO" sozinho é retorno neutro, e a nuvem
# guarda a fase anterior (B717): a fase continuava "anuência" e o radar das 9h cobrava de novo, até 5 dias.
#
# O que faz, só na troca do C6: (1) a evolução encerra a fase quando o "AG SALDO" é mais novo que o pedido, sem mensagem; (2) o radar do dia confere
# o mesmo, também na leitura da esteira feita pelo robô, e não cobra; (3) a régua da fase final no Zap encerra. Pedido novo do banco abre a fase de novo.
# B1197 = 0 desliga. Contadores: b1197_fim (evolução), b1197_radar, b1197_regua.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("const b1195On = env => String((env && env.B1195) || '1') !== '0';\n",
  "const b1195On = env => String((env && env.B1195) || '1') !== '0';\n"
  "/* B1197 (auditoria 29/12, caso real: confirmou a troca em 26/12 e foi cobrado em 27 e 28/12): na troca do C6, 'AG SALDO + ANUENCIA' vira 'AG SALDO' quando o cliente confirma no Meu INSS (44 de 52 trocas em 9 dias, nenhuma voltou). O 'AG SALDO' sozinho é neutro e a fase guardada seguia 'anuência'. Devolve o 'AG SALDO' mais novo que o pedido, ou null. B1197 = 0 desliga */\n"
  "const b1197On = env => String((env && env.B1197) || '1') !== '0', SALDO1197 = /^\\s*(?:(?:AND|PEN)\\s*·\\s*)?AG\\s+SALDO\\s*(?:·|$)/i, PEDE1197 = /AG\\s+SALDO\\s*\\+\\s*ANU[EÊ]NCIA/i;\n"
  "function anuSaiu1197(env, d, R) { try { if (!b1197On(env) || !Array.isArray(R) || !/\\bC6\\b/i.test(String((((d || {}).proposal || {}).bank || {}).name || ''))) return null; const novo = re => R.filter(r => r && +r.t > 0 && re.test(String(r.tx || ''))).sort((a, b) => b.t - a.t)[0]; const s = novo(SALDO1197), a = novo(PEDE1197); return s && !(a && a.t >= s.t) ? s : null; } catch (e) { return null; } }\n"
  "const dia1197 = t => diaCnt(t).split('-').reverse().slice(0, 2).join('/') + ' às ' + hm2(t);\n"
  "async function c6Le1197(env, num, ag) { try { if (!b1197On(env) || !num) return []; const r = await env.DB.prepare(\"SELECT t, tx FROM lt WHERE prop = ?1 AND de LIKE 'C6 Autorizador%' ORDER BY t DESC LIMIT 1\").bind(String(num)).first(); return r && r.tx && ag - (+r.t || 0) < 3 * 86400000 ? [{ t: +r.t, tx: String(r.tx).split(' · ').slice(0, 3).join(' · '), de: 'C6 esteira' }] : []; } catch (e) { return []; } }\n"
  "async function regua1197(env, fone, ag) { try { const f8 = String(fone || '').replace(/\\D/g, '').slice(-8), de = ag - 7 * 86400000; if (!b1197On(env) || !env.DB || f8.length !== 8) return 0; const q = await env.DB.prepare(\"SELECT prop, t, tx FROM lt WHERE tipo = 'banco' AND t > ?2 AND prop IN (SELECT DISTINCT prop FROM lt WHERE f8 = ?1 AND t > ?2 AND prop != '') ORDER BY t DESC LIMIT 200\").bind(f8, de).all(); const G = {}; for (const r of (q && q.results) || []) { const g = G[r.prop] = G[r.prop] || {}; const tx = String(r.tx || '').split(' · ').slice(0, 3).join(' · '); if (SALDO1197.test(tx)) g.s = Math.max(g.s || 0, +r.t); else if (/ANU[EÊ]NCIA/i.test(tx) && (evoFase(tx) || [])[0] === 'anuencia') { g.a = Math.max(g.a || 0, +r.t); if (!PEDE1197.test(tx)) g.x = 1; } } const P = Object.values(G).filter(g => g.a); return P.length && P.every(g => !g.x && g.s > g.a) ? Math.max(...P.map(g => g.s)) : 0; } catch (e) { return 0; } }\n")

h("{ const t904 = anuTop904(env, R, top, d, ag); if (t904)",
  "const s1197 = anuSaiu1197(env, d, R); if (s1197 && PEDE1197.test(String(top.tx || ''))) top = s1197;   /* B1197 */ { const t904 = s1197 ? null : anuTop904(env, R, top, d, ag); if (t904)")
h("if (!f && fAnt717 === 'anuencia' && String(env.B1137 || '1') !== '0') {",
  "if (!f && fAnt717 === 'anuencia' && s1197) { fAnt717 = 'outra'; try { await cntMais(env, 'b1197_fim'); await log(env, 'f2', 'EVOLUÇÃO ' + String(br.proposal_number || id) + ': o cliente já confirmou a troca no Meu INSS (C6 em AG SALDO desde ' + dia1197(s1197.t) + ') → a fase de anuência terminou, sem cobrança (B1197)'); } catch (e) {} }   /* B1197 */ if (!f && fAnt717 === 'anuencia' && String(env.B1137 || '1') !== '0') {")
h("R9.sort((x, y) => y.t - x.t); const diz9 = R9.find(",
  "R9.sort((x, y) => y.t - x.t); if (fase === 'anuencia') { const s96 = anuSaiu1197(env, d9, R9.concat(await c6Le1197(env, br9.proposal_number, ag))); if (s96) { sit9 = 'o cliente já confirmou a troca no Meu INSS (C6 em AG SALDO desde ' + dia1197(s96.t) + ') (B1197)'; await kp('evo_' + p.id, 'outra|' + s96.t, 20 * 864e5); try { await cntMais(env, 'b1197_radar'); } catch (e) {} } }   /* B1197 */ const diz9 = sit9 ? null : R9.find(")
h("const pt73 = port1173(env, R, L);",
  "if (R.fase === 'anuencia' && R.fone) { const s96 = await regua1197(env, R.fone, ag); if (s96) { try { await cntMais(env, 'b1197_regua'); } catch (e) {} await fimOk('o cliente já confirmou a troca no Meu INSS (C6 em AG SALDO desde ' + dia1197(s96) + ') → sem cobrança (B1197)'); continue; } }   /* B1197 */ const pt73 = port1173(env, R, L);")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1197On' not in s, 'o worker já tem a B1197 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1197.json' if '--publicar' in sys.argv else 'hunks-b1197.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
