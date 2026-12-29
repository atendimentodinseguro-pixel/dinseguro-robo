#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1256.json (--json --publicar) e aplica em nuvem/worker.js
# B1256 — CONSULTAR CPF SEM NÚMERO USA O CPF GUARDADO
#
# 29/12 16:02, final 2157, 1º caso real da B1239: a nuvem não pediu o CPF (já estava guardado) e chamou o agente. O agente não enxerga esse número, procurou, não achou e pediu o CPF ao cliente.
# Agora o agente escreve PEDIDO À NUVEM: CONSULTAR CPF, sem número, e a nuvem usa o CPF guardado deste telefone. O chamado diz isso, com o final do CPF. Sem CPF guardado, devolve e explica.
# Nenhum texto ao cliente muda. B1256 = 0 desliga; contador b1256_cpf.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("  if ((mm = cmd.match(/^CONSULTAR\\s+(?:O\\s+)?CPF\\b\\s*:?\\s*([\\d.\\-\\/_, ]{9,20})\\s*$/i))) { const c11 = so2(mm[1]).padStart(11, '0');",
  "  /* B1256 (auditoria 29/12/2026, final 2157, 1º caso real da B1239): a nuvem avisou o agente que o CPF já estava guardado, mas o agente não enxerga esse número; ele procurou, não achou e pediu o CPF ao cliente. Agora CONSULTAR CPF sem número usa o CPF guardado deste telefone, e o chamado da B1239 diz isso, com o final do CPF. Sem CPF guardado, devolve e explica. B1256 = 0 desliga; contador b1256_cpf */\n  if (b1256On(env) && /^CONSULTAR\\s+(?:O\\s+)?CPF\\b[\\s:.]*(?:(?:dele|dela|guardado|do\\s+cliente|que\\s+j[áa]\\s+temos)[\\s.]*)?$/i.test(cmd)) { const c56 = await cpf1256(env, fone, P); if (!c56) return nao('não tenho CPF guardado deste telefone: peça o CPF ao cliente, uma vez, e escreva CONSULTAR CPF com o número'); try { await cntMais(env, 'b1256_cpf'); } catch (e) {} cmd = 'CONSULTAR CPF ' + c56; }\n  if ((mm = cmd.match(/^CONSULTAR\\s+(?:O\\s+)?CPF\\b\\s*:?\\s*([\\d.\\-\\/_, ]{9,20})\\s*$/i))) { const c11 = so2(mm[1]).padStart(11, '0');")
h('async function temCpf1239(env, fone) {',
  "const b1256On = env => String((env && env.B1256) || '1') !== '0';\nasync function cpf1256(env, fone, P) { try { const d = v => { const c = so2(v); return c && c.length <= 11 && cpfOk(c.padStart(11, '0')) ? c.padStart(11, '0') : ''; }; return d(P && P.cpf) || d(await kvGet1438(env, 'cpf_f_' + String(fone).replace(/\\D/g, '').slice(-11))); } catch (e) { return ''; } }   /* B1256 */\nasync function temCpf1239(env, fone) {")
h("Se ele quer empréstimo e a última consulta não é de hoje, peça PEDIDO À NUVEM: CONSULTAR CPF com o CPF que já temos.', f2TxtMsg(ms[iu]).slice(0, 200), 'Zap Responder'); continue; }   /* B1239 */",
  "Se ele quer empréstimo e a última consulta não é de hoje, peça PEDIDO À NUVEM: CONSULTAR CPF ' + (b1256On(env) ? 'assim mesmo, sem número: a nuvem usa o CPF guardado, final ' + (await cpf1256(env, r.fone)).slice(-4) + '.' : 'com o CPF que já temos.'), f2TxtMsg(ms[iu]).slice(0, 200), 'Zap Responder'); continue; }   /* B1239 */")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1256On' not in s, 'o worker já tem a B1256: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1256.json' if '--publicar' in sys.argv else 'hunks-b1256.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
