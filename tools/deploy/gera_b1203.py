#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1203.json (ou publicar/b1203.json com --publicar) e aplica em nuvem/worker.js
# B1203 — A COBRANÇA DA ANUÊNCIA E DO DESBLOQUEIO É TODO DIA, ATÉ O CLIENTE FAZER
#
# Stefany, 29/12/2026 08:36: "Sim, isso é diário. Quem precisa fazer anuência tem que cobrar diário. Quem precisa fazer o desbloqueio também, né? Porque
# senão a gente perde aí o saldo da portabilidade."
#
# Como era: o radar parava depois de 10 dias (B669, de 18/12: "radar pelo menos 10 dias, mensagem todo dia") e, na anuência da portabilidade, depois de 5
# (B723). Em 29/12, 14 propostas com o banco ainda esperando o cliente já não recebiam mais nada.
# Agora: não tem limite de dias. Antes de cada mensagem a nuvem continua lendo a proposta no banco e só manda se o banco ainda pede; fez, cancelou ou foi
# paga, para. A fase guardada, que vencia em 20 dias, é renovada a cada conferência. Notas do agente que mandam não cobrar continuam valendo.
# B1203 = 0 volta aos 10 e aos 5 dias. Contador: b1203_alem (cobranças depois do 10º dia).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h("const RAD_DIAS = env => Math.max(3, Math.min(20, +env.RAD_DIAS || 10));",
  "/* B1203 (Stefany 29/12 08:36 'isso é diário. Quem precisa fazer anuência tem que cobrar diário. Quem precisa fazer o desbloqueio também… senão a gente perde aí o saldo da portabilidade'): sem limite de dias — todo dia, enquanto o banco ainda pede (a proposta é lida antes de cada mensagem). Vale também para a anuência da portabilidade, que parava em 5. B1203 = 0 volta aos 10 e aos 5 dias; contador b1203_alem */ const b1203On = env => String((env && env.B1203) || '1') !== '0'; const RAD_DIAS = env => b1203On(env) ? 90 : Math.max(3, Math.min(20, +env.RAD_DIAS || 10));")
h("const lim = rad ? (port ? Math.max(1, +env.PORT_ANU_DIAS || 5) : RAD_DIAS(env)) : 3;",
  "const lim = rad ? (port && !b1203On(env) ? Math.max(1, +env.PORT_ANU_DIAS || 5) : RAD_DIAS(env)) : 3;   /* B1203 */")
h("if (nDias >= (rad693 ? (port723 ? Math.max(1, +env.PORT_ANU_DIAS || 5) : RAD_DIAS(env)) : 3)) continue;",
  "if (nDias >= (rad693 ? (port723 && !b1203On(env) ? Math.max(1, +env.PORT_ANU_DIAS || 5) : RAD_DIAS(env)) : 3)) continue;")
h("      const nm = nmPref(String((p.customer || {}).name || ''), ''); const bn = String((((p.proposal || {}).bank) || {}).name || '').replace(/^Banco\\s+/i, '').replace(/^Facta.*/i, 'FACTA');\n",
  "      if (b1203On(env)) { await kp('evo_' + p.id, ev9, 20 * 864e5); if (nDias >= 10) { try { await cntMais(env, 'b1203_alem'); } catch (e) {} } }   /* B1203: o banco ainda pede → a fase guardada vale mais 20 dias */\n      const nm = nmPref(String((p.customer || {}).name || ''), ''); const bn = String((((p.proposal || {}).bank) || {}).name || '').replace(/^Banco\\s+/i, '').replace(/^Facta.*/i, 'FACTA');\n")
h("(nDias + 1) + 'º dia de ' + RAD_DIAS(env) + ' ' + (r8", "(nDias + 1) + (b1203On(env) ? 'º dia (todo dia, até ele fazer) ' : 'º dia de ' + RAD_DIAS(env) + ' ') + (r8")

def main():
    s = W.read_text(encoding='utf-8'); n0 = len(s)
    for i, (a, b) in enumerate(T, 1):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1203.json' if '--publicar' in sys.argv else 'hunks-b1203.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
