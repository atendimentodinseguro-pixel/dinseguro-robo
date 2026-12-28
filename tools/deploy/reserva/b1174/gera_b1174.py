# gera a B1174 (conferência dos avisos: acha o "Dia N" entregue há mais de 60 mensagens): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1174.json
# uso: python3 tools/deploy/gera_b1174.py            (troca nuvem/worker.js no lugar e grava o arquivo de publicação)
#      python3 tools/deploy/gera_b1174.py --ensaio /tmp/worker_b1174.js   (não mexe em nada do repositório: grava só a cópia trocada, para o teste)
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1174.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

t("async function f2ConvZapPag(env, conv, desde) { let url = '/api/v2/conversations/' + conv + '/messages'; let all = []; for (let pg = 0; pg < 6; pg++) {",
  "async function f2ConvZapPag(env, conv, desde, max) { let url = '/api/v2/conversations/' + conv + '/messages'; let all = []; for (let pg = 0; pg < (+max || 6); pg++) {")
t("const all = (await f2ConvZapPag(env, cv, ag - 12 * 864e5)) || [];",
  "const all = (await f2ConvZapPag(env, cv, ag - 12 * 864e5, String(env.B1174 || '1') !== '0' ? 30 : 6)) || []; /* B1174 (28/12/2026, final 6304): o Zap devolve 10 mensagens por página e a leitura parava em 60; o 'Dia 1' de 24/12 tinha ficado mais para trás e a conferência das 16h acusou falta de aviso à toa. Só esta busca (no máximo 6 clientes por rodada) vai até 300 mensagens; as outras leituras seguem em 60. B1174 = 0 volta */")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1174: %d trechos' % len(H))
