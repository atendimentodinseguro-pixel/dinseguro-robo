#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1192.json (ou publicar/b1192.json com --publicar) e aplica em nuvem/worker.js
# B1192 — "CLIENTE SEM RESPOSTA" NÃO CONTA A CONVERSA ENCERRADA DE QUEM JÁ FOI RESPONDIDO EM OUTRA
#
# De onde veio (plantão de 28/12 20h, falhas 5227, 5233, 5239 e 5253, final 5629: 11 chamadas do agente no mesmo dia, de 30 em 30 min; também o final 0764):
# a rotina olha só a conversa anotada na lista. O cliente tinha sido respondido em OUTRA conversa, aberta depois, e o agente era chamado à toa.
#
# O que faz: antes de chamar o agente, usa a mesma conferência da B984 (existe outra conversa aberta do cliente, em que a última fala é nossa e é mais nova
# que a mensagem dele?). Sim → sai da lista. Leitura falhou ou ninguém respondeu na outra → chama como antes. B1192 = 0 desliga. Contador: b1192_outra.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

A = "      await env.DB.prepare('UPDATE semresp SET chamado = ?2 WHERE conv = ?1').bind(r.conv, ag).run();\n      const tx = String(u.text"
B = "      if (String(env.B1192 || '1') !== '0' && await outra984(env, r.fone, r.conv, T(u))) { await env.DB.prepare('DELETE FROM semresp WHERE conv = ?1').bind(r.conv).run(); try { await cntMais(env, 'b1192_outra'); } catch (e) {} continue; }   /* B1192 (plantão 28/12 20h, final 5629: 11 chamadas do agente no mesmo dia, de 30 em 30 min): a conversa anotada está encerrada e o cliente já foi respondido em OUTRA conversa aberta → sai da lista (mesma conferência da B984). Leitura falhou ou ninguém respondeu na outra = chama como antes. B1192 = 0 desliga; contador b1192_outra */\n" + A
T = [[A, B]]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1192_outra' not in s, 'o worker já tem a B1192 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1192.json' if '--publicar' in sys.argv else 'hunks-b1192.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
