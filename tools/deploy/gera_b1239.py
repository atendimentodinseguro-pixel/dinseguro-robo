#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1239.json (--json --publicar) e aplica em nuvem/worker.js
# B1239 — NÃO PEDE O CPF A QUEM JÁ DEU
#
# Visto em 29/12/2026 (falhas 5497 e 5523): cliente consultado minutos antes, ou no mesmo dia, voltou em conversa nova e a nuvem pediu o CPF outra vez.
# Das 9h às 12h, 11 dos 34 pedidos de CPF foram para telefone com o CPF já guardado.
#
# Agora, com o CPF guardado deste telefone, a nuvem não pede: chama o agente com a fala do cliente. Sem CPF guardado, ou sem o agente ligado, como antes.
#
# B1239 = 0 volta ao de antes. Contador: b1239_cpf.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('      const tx = cpf737 ? String(env.B737_TX ||',
  "      if (await temCpf1239(env, r.fone)) { await fim(2, 'p13 já temos o CPF (B1239)'); try { await cntMais(env, 'b1239_cpf'); } catch (e) {} await log(env, 'f2', String(r.fone).slice(-4) + ' B1239: parado no bot, mas o CPF deste telefone já está guardado → não pedi o CPF, agente chamado'); await chamaClaude(env, ag, r.fone, '', r.conv, 'CLIENTE QUE JÁ NOS DEU O CPF VOLTOU e só o bot respondeu: NÃO pedir o CPF de novo. Leia as conversas anteriores e responda ao que ele escreveu. Se ele quer empréstimo e a última consulta não é de hoje, peça PEDIDO À NUVEM: CONSULTAR CPF com o CPF que já temos.', f2TxtMsg(ms[iu]).slice(0, 200), 'Zap Responder'); continue; }   /* B1239 */\n      const tx = cpf737 ? String(env.B737_TX ||")
h('async function bot5Varre(env) {',
  "/* B1239 (plantão 29/12, falhas 5497 e 5523): cliente consultado minutos antes, ou no mesmo dia, voltou em conversa nova e a varredura do bot pediu o CPF outra vez (11 dos 34 pedidos de CPF das 9h às 12h foram a telefone com o CPF guardado). Agora, com o CPF guardado deste telefone (cpf_f_, o mesmo que o atendimento usa), não pede: chama o agente. Sem agente ligado, sem CPF válido ou leitura com erro = como era. B1239 = 0 desliga; contador b1239_cpf */\nasync function temCpf1239(env, fone) { try { if (String((env && env.B1239) || '1') === '0' || !agenteApiOn(env)) return false; const c = String((await kvGet1438(env, 'cpf_f_' + String(fone).replace(/\\D/g, '').slice(-11))) || '').replace(/\\D/g, ''); return c.length === 11 && !!cpfOk(c); } catch (e) { return false; } }\nasync function bot5Varre(env) {")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'temCpf1239' not in s, 'o worker já tem a B1239: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1239.json' if '--publicar' in sys.argv else 'hunks-b1239.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
