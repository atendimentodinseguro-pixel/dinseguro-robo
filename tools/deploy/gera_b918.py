#!/usr/bin/env python3
# Gera o arquivo de trechos da B918 e aplica em nuvem/worker.js
# B918 (engenheiro da nuvem 24/12, falha 4123): o agente pediu "digitar no Daycoval os R$ X em 72x de R$ Y" e a nuvem pôs na fila do robô em 108x.
#   Sem pedido guardado o prazo era '108' fixo; com pedido guardado valia o prazo do pedido velho. O prazo ESCRITO no pedido nunca era lido.
#   Agora vale o prazo escrito (6 a 108). Pedido sem prazo legível nem chega aqui (a parcela é lida no mesmo formato). B918 = 0 desliga; contador b918_prazo.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A1 = "async function f2RobDigSemPedido(env, fone, conv, tx) {"
N1 = ("/* B918 (engenheiro 24/12, falha 4123): prazo escrito no pedido do agente ('em 72x de R$ …') vale no lugar do 108 fixo. B918 = 0 desliga */\n"
"const prz918 = (env, mp, pad) => { const n = mp ? +mp[1] : 0; return String(env.B918 || '1') !== '0' && n >= 6 && n <= 108 ? String(n) : pad; };\n")
A2 = "prazo: '108', inval: F2_INVAL.includes(esp) ? 1 : 0, tent: ['DAYCOVAL'], altBanco: 'C6', tSim: ag, cliT: ag, robDig: ag,"
A3 = "digitar no Daycoval o que o cliente aceitou (R$ ' + P.lib + ', 108x de R$ ' + P.parc + ') — cliente sem pedido guardado"
A4 = "if (pc9 > 0) { P.parc = brl2(pc9); if (vl9 > 0) P.lib = brl2(vl9); } P.robDig = Date.now();"
C = "try { await cntMais(env, 'b918_prazo'); } catch (e) {}"
T = [[A1, N1 + A1],
     [A2, A2.replace("prazo: '108'", "prazo: prz918(env, mp9, '108')")],
     [A3, A3.replace("', 108x de R$ '", "', ' + P.prazo + 'x de R$ '")],
     [A4, "if (pc9 > 0) { P.parc = brl2(pc9); if (vl9 > 0) P.lib = brl2(vl9); const z918 = prz918(env, mp9, P.prazo); if (String(z918 || 108) !== String(P.prazo || 108)) { P.prazo = z918; " + C + " } } P.robDig = Date.now();"]]
s = W.read_text(encoding='utf-8')
assert 'B918' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b918.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b918.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
