#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1210.json (--json --publicar) e aplica em nuvem/worker.js
# B1210 — O LINK DA TROCA DIGITADA PELO AGENTE NÃO É SEGURADO PELA MARGEM DO EXTRATO
#
# De onde veio (plantão de 29/12 10h, falhas 5402 e 5403, finais 4774 e 1878): o agente digitou a troca pelo conector; a trava do extrato (B550) comparou a
# parcela inteira com a margem livre, segurou o link e mandou o agente cancelar a proposta certa.
#
# O que faz: na troca e na renovação a parcela já é do cliente; só conta o que ela aumenta em relação aos contratos quitados. Vale só para a proposta marcada
# (mesmo número). Renovação comum sem a lista de contratos = como antes. B1210 = 0 desliga. Contador: b1210_troca.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function f2LinkEnvia(env, P) {',
  "/* B1210 (plantão 29/12, falhas 5402 e 5403, finais 4774 e 1878): o agente digitou a TROCA pelo conector; o AG_LINK assumiu o link do 'Refin da Port' e a trava do extrato (B550) comparou a parcela inteira com a margem livre, segurou o link e mandou o agente CANCELAR a proposta certa. Na troca e na renovação a parcela já é do cliente: só conta o que ela AUMENTA em relação aos contratos quitados. Refin da Port/Portabilidade sem a lista de contratos → não segura; renovação comum sem a lista → como antes. Vale só para a proposta marcada (nº igual). B1210 = 0 desliga; contador b1210_troca */\nfunction marca1210(q) { try { const pp = (q || {}).proposal || {}, n = String((pp.product || {}).name || ''); const port = /refin da port$|^portabilidade/i.test(n), ref = /^refin/i.test(n); if (!port && !ref) return null; const C = Array.isArray(q.contracts) ? q.contracts : [], so = C.reduce((a, c) => a + (+(c || {}).installment_amount || 0), 0), tem = C.length > 0 && C.every(c => +(c || {}).installment_amount > 0); if (!port && !tem) return null; return { num: String((q.bank_reference || {}).proposal_number || ''), mais: tem ? Math.max(0, Math.round(((+pp.installment_amount || 0) - so) * 100) / 100) : 0 }; } catch (e) { return null; } }\nfunction troca1210(env, P, disp) { const m = P && P.troca1210; return String((env && env.B1210) || '1') !== '0' && !!m && !!m.num && m.num === String(P.proposta || '') && (+m.mais || 0) <= (+disp || 0) + 0.5; }\nasync function f2LinkEnvia(env, P) {")
h('if (EX9 && EX9.ok && pc9 > 0 && (+EX9.disp || 0) + 0.5 < pc9 && !(EX9.nb && nb1687((P.ficha || {}).beneficio || P.nb) && nb1687(EX9.nb) !== nb1687((P.ficha || {}).beneficio || P.nb))) { P.extr = {',
  "const seg1210 = !!(EX9 && EX9.ok && pc9 > 0 && (+EX9.disp || 0) + 0.5 < pc9 && !(EX9.nb && nb1687((P.ficha || {}).beneficio || P.nb) && nb1687(EX9.nb) !== nb1687((P.ficha || {}).beneficio || P.nb))); if (seg1210 && troca1210(env, P, EX9.disp)) { try { await cntMais(env, 'b1210_troca'); await f2Log(env, P, 'B1210: a proposta ' + P.proposta + ' é troca/renovação (a parcela já é do cliente) → a margem do extrato não segura o link'); } catch (e) {} } else if (seg1210) { P.extr = {")
h('adotada: 1, prod1204: [num, cadProd854(q)] });',
  'adotada: 1, prod1204: [num, cadProd854(q)], troca1210: marca1210(q) });')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1210_troca' not in s, 'o worker já tem a B1210: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1210.json' if '--publicar' in sys.argv else 'hunks-b1210.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
