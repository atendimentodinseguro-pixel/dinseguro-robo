#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1175.json (ou publicar/b1175.json com --publicar) e aplica em nuvem/worker.js
# B1175 — A NUVEM ABRE MAIS SESSÕES DO AGENTE QUANDO A FILA CRESCE DE VERDADE
#
# De onde veio: 28/12/2026 16:06 (chat principal) e 16:34 (auditoria): 19 clientes na fila, 1 sessão viva e o registro dizendo "2 esperando, 0 ocupados".
# A agParados contava como "esperando" toda sessão que falou com a nuvem há menos de 45 s, e quem ACABOU DE PEGAR um cliente também falou (t = tc).
# Com alguém "esperando", a regra da B727 ("3 ou mais na fila: abre já") nunca entrava: sessão nova só depois de 90 s, uma por minuto.
#
# O que faz:
#  (a) "esperando" = pediu cliente e ainda não recebeu (t depois de tc); quem recebeu conta como ocupada;
#  (b) fila com mais de 5 clientes além dos que têm sessão livre → até 2 sessões a mais na mesma volta do relógio.
# Teto de 10 sessões (AG_PARADOS) e o limite de chamadas por hora continuam iguais. Nenhum texto a cliente.
# Chave B1175 = 0 volta ao que era. Contador b1175_extra.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

T = [
  ["async function agParados(env, ag) {",
   "/* B1175 (28/12/2026 16:06 e 16:34: 19 na fila, 1 sessão viva e a nuvem contando '2 esperando, 0 ocupados'): quem acabou de pegar um cliente (t = tc) contava como livre, e a regra '3 ou mais na fila: abre já' (B727) não entrava. Agora 'esperando' é quem pediu cliente depois de receber o último. E fila com mais de 5 além das sessões livres abre até 2 sessões a mais na mesma volta. O teto de sessões e o limite por hora não mudam. B1175 = 0 desliga; contador b1175_extra */\nconst b1175On = env => String((env && env.B1175) || '1') !== '0';\nasync function abre1175(env) { if (!b1175On(env) || !(await agDb(env))) return 0; const ag = Date.now(), q = await env.DB.prepare('SELECT COUNT(*) AS n FROM agq').first(), n = +(q && q.n) || 0; if (n <= AG_LOTE) return 0; const par = await agParados(env, ag), falta = Math.min(2, Math.floor((n - par.esperando) / AG_LOTE)); let k = 0; for (let i = 0; i < falta; i++) { if ((await agSai(env, Date.now(), null)) !== 'ok') break; k++; } if (k) { try { await cntMais(env, 'b1175_extra', k); } catch (e) {} } return k; }\nasync function agParados(env, ag) {"],
  ["if (ag - (+r.t || 0) < 45000) z.esperando++; else if", "if (ag - (+r.t || 0) < 45000 && (!b1175On(env) || +r.t > (+r.tc || 0))) z.esperando++; else if"],
  ["if (nv) for (let i = 0; i < Math.min(3, Math.ceil(nv / AG_LOTE)); i++) if ((await agSai(env, Date.now(), null)) !== 'ok') break;   /* a outra conta assume já, sem esperar o relógio */",
   "if (nv) for (let i = 0; i < Math.min(3, Math.ceil(nv / AG_LOTE)); i++) if ((await agSai(env, Date.now(), null)) !== 'ok') break;   /* a outra conta assume já, sem esperar o relógio */ if (!nv) await abre1175(env);   /* B1175 */"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1175On' not in s, 'o worker já tem a B1175 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1175.json' if '--publicar' in sys.argv else 'hunks-b1175.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
