# gera a B1183 (a nota que chama o agente diz "aumento do salário do INSS", e não "troca do contrato", quando o item da oferta é o aumento): aplica o trecho em nuvem/worker.js e salva tools/deploy/publicar/b1183.json
# uso: python3 tools/deploy/gera_b1183.py   ·   --ensaio /tmp/worker_b1183.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1183.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])
t("const nm9 = y => y.tipo === 'margem' ? 'empréstimo novo' : y.tipo === 'refin' ?",
  "const nm9 = y => y.tipo === 'margem' ? 'empréstimo novo' : y.tipo === 'aumento' && String(env.B1183 || '1') !== '0' ? 'aumento do salário do INSS' : y.tipo === 'refin' ?")
t("/* 11/12 15:20 (caso Helio: o agente só falou do empréstimo novo) */",
  "/* 11/12 15:20 (caso Helio: o agente só falou do empréstimo novo) */   /* B1183 (Stefany 28/12/2026 19:24 'oferta de troca sem aumento junto, já pedi 100x', final 4300): o item do aumento saía nesta lista como 'troca do contrato', sem nome, e o agente não via que a oferta tinha aumento. Agora sai como 'aumento do salário do INSS'. B1183 = 0 volta ao texto antigo */")
if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1183: %d trechos' % len(H))
