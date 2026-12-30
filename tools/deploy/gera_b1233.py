#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1233.json (--json --publicar) e aplica em nuvem/worker.js
# B1233 — AJUSTAR DADOS BANCÁRIOS NO C6, PARTE 1: O ROBÔ SÓ LÊ A TELA
#
# Stefany, 29/12 11:00 e 12:38: aprender o ajuste da conta recusada pelo INSS e mandar o robô ajustar. Casos reais: finais 0854 e 8979, propostas assinadas paradas.
# Nesta parte a nuvem só manda o robô 18.12 abrir a tela, anotar quais campos ela tem (números viram #, sem nome nem CPF) e sair pelo Voltar. Não grava, não troca conta, não fala com o cliente.
# A leitura fica em kv ct1233:<nº>. No máximo 2 tentativas por proposta, das 7h às 20h.
# B1233 = 0 desliga; contadores b1233_ordem, b1233_leu e b1233_erro.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('tb: b && b.tb ? 1 : 0, p: P9 })); if (m) { try { await mgOrdena931(env, P9); } catch (e) {} } /* B931 */',
  'tb: b && b.tb ? 1 : 0, ct: b && b.ct ? 1 : 0, p: P9 })); if (m) { try { await mgOrdena931(env, P9); } catch (e) {} } /* B931 */ if (m) { try { await ctOrdena1233(env, P9, b && b.ct); } catch (e) {} } /* B1233 */')
h('const J = L.filter(x => x && !x.le && !x.tb && String(x.num) === num), u = J[J.length - 1]; if (u && (!u.fim || u.nao || J.length >= 3',
  'const J = L.filter(x => x && !x.le && !x.tb && !x.ct && String(x.num) === num), u = J[J.length - 1]; if (u && (!u.fim || u.nao || J.length >= 3')
h('async function mgFila931(env) { if (!b931On(env)) return []; const ag = Date.now(); return (await mgLe931(env)).filter(x => x && !x.fim && ag - (+x.t || 0) < 6 * 3600000 && !(x.tb && (!b1200On(env) || ag > lim1200(x))))',
  '/* B1233 PARTE 1 — AJUSTAR DADOS BANCÁRIOS NO C6: SÓ LER A TELA (auditoria 29/12/2026; Stefany 29/12 11:00 "agora é uma boa para você conseguir aprender a fazer o procedimento e padronizar" · 12:38 "mandar o robô ajustar"; casos reais finais 0854 e 8979: o INSS recusou a conta e a proposta ASSINADA parou). Antes de mandar o robô trocar a conta é preciso saber como a tela é: a esteira mostra AJUSTAR DADOS BANC → a nuvem manda ao robô 18.12 a ordem de LEITURA (mg_<nº>_c1, {ct:1}); ele abre a atividade, anota os campos (números viram #, sem nome nem CPF) e sai pelo Voltar. Não grava, não troca conta, não fala com o cliente e não chama ninguém. A leitura fica em kv ct1233:<nº> por 30 dias. No máximo 2 tentativas por proposta, das 7h às 20h, só com a aba do C6 na 18.12 (campo ct da esteira). B1233 = 0 desliga; contadores b1233_ordem, b1233_leu, b1233_erro */\nconst b1233On = env => b931On(env) && String((env && env.B1233) || \'1\') !== \'0\';\nasync function ctOrdena1233(env, P9, vivo) { try { if (!b1233On(env) || !env.DB || !vivo) return 0; const hh = horaBR(); if (hh < 7 || hh >= 20) return 0; const C = Object.keys(P9 || {}).filter(n => { const x = P9[n] || {}; return /^\\d{8,12}$/.test(n) && /^\\s*AJUSTAR DADOS BANC/i.test(String(x.a || \'\')) && /CONCLU/i.test(String(x.f || \'\')); }); if (!C.length) return 0;\n  const ag = Date.now(), L = await mgLe931(env), novas = []; for (const num of C) { if (novas.length >= 2) break; const nm = String(P9[num].n || \'\').replace(/\\s+/g, \' \').trim(); if (nm.split(\' \').length < 2) continue; const J = L.filter(x => x && x.ct && String(x.num) === num), u = J[J.length - 1]; if (u && (!u.fim || u.r === \'ok\' || J.length >= 2 || ag - (+u.fim || 0) < 30 * 60000)) continue; const g = await env.DB.prepare(\'SELECT 1 AS x FROM kv WHERE k = ?1 AND exp > ?2\').bind(\'ct1233:\' + num, ag).first(); if (g) continue; const cp = so2(P9[num].c); novas.push({ id: \'mg_\' + num + \'_c\' + (J.length + 1), num, nome: nm, cpf: cp.length >= 9 ? cp.padStart(11, \'0\') : \'n\' + num, t: ag, ct: 1 }); }\n  if (!novas.length || !(await docCentralViva(env))) return 0; await mgPoe931(env, L.concat(novas)); for (const it of novas) { await log(env, \'f2\', \'B1233: C6 \' + it.num + \' em AJUSTAR DADOS BANCÁRIOS → ordem ao robô para LER a tela (não grava)\'); try { await cntMais(env, \'b1233_ordem\'); } catch (e) {} } return novas.length; } catch (e) { try { await log(env, \'erro\', \'ctOrdena1233 \' + String((e && e.message) || e).slice(0, 80)); } catch (x) {} return 0; } }\nasync function ctRes1233(env, it, d) { it.ok931 = 1; const ag = Date.now(); if (it.r === \'ok\' && d && d.tela) { await env.DB.prepare(\'INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)\').bind(\'ct1233:\' + it.num, JSON.stringify({ t: ag, m: it.m, sit: String(d.sit || \'\').slice(0, 80), pag: String(d.pag || \'\').slice(0, 120), av: (Array.isArray(d.av) ? d.av : []).map(x => String(x).slice(0, 160)).slice(0, 4), corte: d.corte ? 1 : 0, tela: d.tela }).slice(0, 9000), ag + 30 * 864e5).run(); } await log(env, \'f2\', \'B1233: robô, C6 \' + it.num + \': \' + (it.r === \'ok\' ? \'LEU a tela da conta\' : \'não leu\') + \' · \' + it.m); try { await cntMais(env, it.r === \'ok\' ? \'b1233_leu\' : \'b1233_erro\'); } catch (e) {} }\nasync function mgFila931(env) { if (!b931On(env)) return []; const ag = Date.now(); return (await mgLe931(env)).filter(x => x && !x.fim && ag - (+x.t || 0) < 6 * 3600000 && !(x.ct && !b1233On(env)) && !(x.tb && (!b1200On(env) || ag > lim1200(x))))')
h('nome: x.nome, ens: x.ens ? 1 : 0 }, x.le ? { le: 1 } : {}, x.tb ?',
  'nome: x.nome, ens: x.ens ? 1 : 0 }, x.le ? { le: 1 } : {}, x.ct ? { ct: 1 } : {}, x.tb ?')
h('if (!F.length) return 0; await mgPoe931(env, L); for (const it of F) { if (it.tb) {',
  'for (const it of F) if (it.ct) { try { await ctRes1233(env, it, it.d1233); } catch (e) {} delete it.d1233; }   /* B1233 */\n  if (!F.length) return 0; await mgPoe931(env, L); for (const it of F) { if (it.ct) continue; if (it.tb) {')
h('it.link = String(d.link); F.push(it); }',
  'it.link = String(d.link); if (it.ct) it.d1233 = d;   /* B1233 */ F.push(it); }')
h('if (!it.fim || it.ok931) continue;\n    if (it.le) {',
  'if (!it.fim || it.ok931) continue; if (it.ct) { it.ok931 = 1; mud = 1; continue; }   /* B1233 */\n    if (it.le) {')
h('if (L.some(x => !x.le && !x.tb && x.cpf === cpf && !x.fim',
  'if (L.some(x => !x.le && !x.tb && !x.ct && x.cpf === cpf && !x.fim')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1233On' not in s, 'o worker já tem a B1233: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1233.json' if '--publicar' in sys.argv else 'hunks-b1233.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
