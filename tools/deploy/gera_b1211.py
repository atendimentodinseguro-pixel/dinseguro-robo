#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1211.json (--json --publicar) e aplica em nuvem/worker.js
# B1211 — TROCA DE QUEM TEM 72 ANOS OU MAIS: FACTA NO MAIOR PRAZO QUE A IDADE PERMITE
#
# Pedido passado pela Stefany em 29/12/2026 10:18. Uma cliente de 72 anos ficou sem oferta: a nuvem só simulava a troca em 108x, a FACTA respondia "Não foram
# encontradas tabelas para os dados informados" e, na mão, em 96x, aceitou.
#
# Na FACTA a troca passa a ir no maior prazo da idade: 96x com 72 anos, 84x com 73, 72x com 74, 60x com 75 e 48x com 76. O banco não tem tabela nesse prazo →
# tenta o de baixo, uma vez (vale também para 71 anos, que segue em 108x). Até 70 anos nada muda, e C6 e Quali também não. Quando nem o C6 nem o Quali fazem, a
# oferta de 72 anos ou mais sai com a simulação de verdade da FACTA, para qualquer saldo.
# B1211 = 0 desliga. Contador: b1211_prazo.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('// FACTA: 1 chamada simula todas as tabelas de refin compatíveis; escolhe a de maior comissão em R$\n',
  '/* B1211 A TROCA DE QUEM TEM 72 ANOS OU MAIS (pedido da Stefany 29/12/2026 10:18; caso real final 2291, 72 anos): a nuvem só simulava a troca em 108x e a FACTA respondia "Não foram encontradas tabelas para os dados informados"; na mão, em 96x, ela aceitou. Na FACTA a troca vai no maior prazo que a idade permite, como no aumento: 96x com 72 anos, 84x com 73, 72x com 74, 60x com 75, 48x com 76. O banco disse que não tem tabela nesse prazo → tenta o de baixo, uma vez (vale também para 71 anos, que segue em 108x). Até 70 anos nada muda; C6 e Quali também não. E a oferta de 72 anos ou mais, quando nem o C6 nem o Quali fazem, sai com a simulação de verdade da FACTA, já no prazo certo (B841 para qualquer saldo). B1211 = 0 desliga; contador b1211_prazo */\nfunction prazos1211(D, nasc) { if (!D || D.idade1211 === false) return [PORT_N]; const id = portIdade(nasc, D.agora ? D.agora() : Date.now()); return id == null || id < 71 || id > 76 ? [PORT_N] : [...new Set([f2Prazo(id), f2Prazo(id, 1)])]; }\nconst SEMTAB1211 = /n[ãa]o foram encontradas tabelas|nenhuma tabela|sem tabela|\\bprazo\\b/i;\n// FACTA: 1 chamada simula todas as tabelas de refin compatíveis; escolhe a de maior comissão em R$\n')
h("async function portFacta(D, B, F, cs, com, rg, opts) { const R = { ofertas: [], recusa: '', tent: 1 };",
  "async function portFacta(D, B, F, cs, com, rg, opts) { const pz11 = prazos1211(D, F.nasc);   /* B1211 */ const R = { ofertas: [], recusa: '', tent: 1 };")
h('client: { tax_id: F.cpf, birth_date: F.nasc }, refinancing: { term: PORT_N } }, um ? { contract: ct(cs[0]) }',
  'client: { tax_id: F.cpf, birth_date: F.nasc }, refinancing: { term: pz11[0] } }, um ? { contract: ct(cs[0]) }')
h('const S = await portExec(D, B.slug, dados); const saldo = cs.reduce((a, c) => a + (+c.quitacao || 0), 0); const trocoMin = portTrocoMin(rg, saldo); const cJ =',
  "let S = await portExec(D, B.slug, dados); if (pz11.length > 1 && !S.sims.some(x => x.ok) && SEMTAB1211.test(String(S.motivo || ''))) { S = await portExec(D, B.slug, Object.assign({}, dados, { refinancing: { term: pz11[1] } })); R.tent++; } if (S.sims.some(x => x.ok && +x.prazo && +x.prazo !== PORT_N) && D.conta1211) { try { await D.conta1211(); } catch (e) {} }   /* B1211 */ const saldo = cs.reduce((a, c) => a + (+c.quitacao || 0), 0); const trocoMin = portTrocoMin(rg, saldo); const cJ =")
h('const lim8 = C841.filter(x => D.facta841Todos || (+x.c.quitacao > 0 && +x.c.quitacao < 2000))',
  'const id11 = D.idade1211 === false ? null : portIdade(F.nasc, t0); const lim8 = C841.filter(x => D.facta841Todos || (id11 != null && id11 >= 72 && id11 <= 76) /* B1211 */ || (+x.c.quitacao > 0 && +x.c.quitacao < 2000))')
h('banco: c.banco, bancoNome: c.bancoNome, parcela: pn, facta841: 1 }, +c.parcela > pn + 0.005 ?',
  'banco: c.banco, bancoNome: c.bancoNome, parcela: pn, facta841: 1 }, +o.prazo && +o.prazo !== PORT_N ? { prazo: +o.prazo } : {} /* B1211 */, +c.parcela > pn + 0.005 ?')
h("for (const x of ((prev && prev.contratos) || [])) L.push(Object.assign({ tipo: 'port', valor: portCentena(x.troco), parcela: x.parcela, prazo: PORT_N,",
  "for (const x of ((prev && prev.contratos) || [])) L.push(Object.assign({ tipo: 'port', valor: portCentena(x.troco), parcela: x.parcela, prazo: +x.prazo || PORT_N /* B1211 */,")
h("tipo: 'port', valor: portCentena(x.troco), parcela: x.parcela, prazo: PORT_N, origem: portNomeBco(x.banco, x.bancoNome), contrato: x.contrato, b596: 1 }",
  "tipo: 'port', valor: portCentena(x.troco), parcela: x.parcela, prazo: +x.prazo || PORT_N /* B1211 */, origem: portNomeBco(x.banco, x.bancoNome), contrato: x.contrato, b596: 1 }")
h("banco: c9.banco || '626', bancoNome: c9.bancoNome || '', f838: 1 }, pO > 0 ?",
  "banco: c9.banco || '626', bancoNome: c9.bancoNome || '', f838: 1 }, +o.prazo && +o.prazo !== PORT_N ? { prazo: +o.prazo } : {} /* B1211 */, pO > 0 ?")
h("facta841: String(env.B841 || '1') !== '0', facta841Todos:",
  "idade1211: String(env.B1211 || '1') !== '0', conta1211: () => cntMais(env, 'b1211_prazo'), facta841: String(env.B841 || '1') !== '0', facta841Todos:")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1211_prazo' not in s, 'o worker já tem a B1211: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1211.json' if '--publicar' in sys.argv else 'hunks-b1211.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
