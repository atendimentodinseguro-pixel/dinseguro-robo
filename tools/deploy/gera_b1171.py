# gera a B1171 (agente na conta 1 sem o painel da Cloudflare): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1171.json
# uso: python3 tools/deploy/gera_b1171.py            (troca nuvem/worker.js no lugar e grava o arquivo de publicação)
#      python3 tools/deploy/gera_b1171.py --ensaio /tmp/worker_b1171.js   (não mexe em nada do repositório: grava só a cópia trocada, para o teste)
import json, os, sys
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1171.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

t("const agTarefas = env => {",
  "/* B1171 (28/12/2026, passagem da conta 2 para a conta 1): AGENTE NA CONTA 1 SEM O PAINEL. O limite da conta 2 acabou e o agente ficou mudo; a variável AG_CONTA só muda no painel da Cloudflare, e o Chrome do atendimento ainda não está ligado à conta 1. "
  "Enquanto AG_CONTA disser 2, vale a conta 1, até 05/01/2027 00:00 de Brasília. Quando o painel disser 1, este trecho não faz mais nada. B1171 = 0 desliga (vale só a variável) */ "
  "const agConta = env => { const c = String((env && env.AG_CONTA) || '').trim(); return c === '2' && String((env && env.B1171) || '1') !== '0' && Date.now() < Date.UTC(2027, 0, 5, 3) ? '1' : c; }; const agTarefas = env => {")
t("const c = String(env.AG_CONTA || '').trim(); return c ?", "const c = agConta(env); return c ?")
t("const escolhida = String(env.AG_CONTA).trim();", "const escolhida = agConta(env);")
t("const conta = String(env.AG_CONTA || '').trim(); const oQue = ' Conferir na conta '", "const conta = agConta(env); const oQue = ' Conferir na conta '")
t("conta: String(env.AG_CONTA || 'alterna'), primeira", "conta: agConta(env) || 'alterna', primeira")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1171: %d trechos' % len(H))
