#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1248.json (--json --publicar) e aplica em nuvem/worker.js
# B1248 — QUEM ASSINOU NO C6 PARA DE SER COBRADO PELO LINK ANTIGO DE OUTRO BANCO
#
# Visto em 29/12/2026 (final 4717): o cliente assinou a proposta do C6, o New Corban continuou mostrando "aguardando assinatura" e a nuvem seguiu com lembrete marcado para o link antigo da FACTA.
# A B843 só olhava o New Corban; a leitura pela esteira do C6 (B848) só valia para a proposta do próprio pedido.
#
# Agora as outras propostas do C6 do cliente que ainda aparecem sem assinatura também são conferidas na esteira, na mesma leitura.
#
# B1248 = 0 volta ao de antes. Contador: b1248_est.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('function f2Outra843(L, P) {',
  '/* B1248 (auditoria 29/12, final 4717): o cliente assinou a proposta do C6, o New Corban continuou mostrando "aguardando assinatura" e a B843, que só olha o New Corban, seguiu cobrando o link antigo da FACTA (lembrete marcado para as 9h). A B848 já lê a assinatura do C6 pela esteira que o robô guarda, mas só da proposta do próprio pedido. Agora, na mesma leitura, as outras propostas do C6 do cliente que ainda estão "aguardando assinatura" também passam pela esteira. Só uma consulta ao banco de dados a mais, e só quando existe outra do C6 aberta. B1248 = 0 desliga; contador b1248_est */\nasync function est1248(env, L, P) { try { if (String((env && env.B1248) || \'1\') === \'0\' || !b848On(env) || !P || !P.tLink) return L; const meu = String(P.proposta || \'\'), C = (L || []).filter(x => { const b = (x || {}).bank_reference || {}; return x && x.stage === \'awaiting_formalization\' && b.proposal_number && String(b.proposal_number) !== meu && /C6/i.test(String((((x.proposal || {}).bank) || {}).name || \'\')) && !(x.dates || {}).cancellation_date; }); if (!C.length) return L; const S = await c6AssLt(env, C.map(x => String(x.bank_reference.proposal_number))); for (const x of C) if (S.includes(String(x.bank_reference.proposal_number))) { x.__e848 = 1; try { await cntMais(env, \'b1248_est\'); } catch (e) {} } } catch (e) {} return L; }\nfunction f2Outra843(L, P) {')
h("      const assinada = (x.stage && x.stage !== 'awaiting_formalization')",
  "      const assinada = x.__e848 || (x.stage && x.stage !== 'awaiting_formalization')")
h("Object.defineProperty(P, '__o843', { value: f2Outra843((j && j.data) || [], P),",
  "Object.defineProperty(P, '__o843', { value: f2Outra843(await est1248(env, (j && j.data) || [], P), P),")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'est1248' not in s, 'o worker já tem a B1248: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1248.json' if '--publicar' in sys.argv else 'hunks-b1248.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
