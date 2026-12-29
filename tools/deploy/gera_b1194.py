# gera a B1194 (a nuvem guardava só as 600 primeiras propostas da esteira do C6, e a lista vem da mais antiga para a mais nova): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1194.json
# uso: python3 tools/deploy/gera_b1194.py   ·   --ensaio /tmp/worker_b1194.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1194.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

t("async function c6Le(env) { try {", r'''/* B1194 (chat principal 29/12/2026 07:54): a leitura da esteira do C6 chega da proposta mais antiga para a mais nova, e a nuvem guardava só as 600 primeiras. Em 28/12, por volta das 17h15, a lista passou de 600 e as propostas novas deixaram de ser vistas: assinatura, análise Corban, documento pendente, desbloqueio e envio do pedido de saldo ao banco antigo (o que começa a contagem dos 5 dias úteis). Agora ficam as 1.500 mais NOVAS. B1194 = 0 volta às 600 primeiras; contador b1194_mais = leituras com mais de 600 propostas */
const esteira1194 = (env, p) => { const K = Object.keys(p || {}); return String((env && env.B1194) || '1') === '0' ? K.slice(0, 600) : K.filter(k => /^\d{6,14}$/.test(k)).sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0)).slice(-1500); };
async function c6Le(env) { try {''')
t(r"for (const k of Object.keys((b && b.p) || {}).slice(0, 600)) { if (!/^\d{6,14}$/.test(k)) continue; const x = b.p[k] || {}; P9[k] = { s: String(x.s || '').slice(0, 40)",
  r"for (const k of esteira1194(env, b && b.p)) { if (!/^\d{6,14}$/.test(k)) continue; const x = b.p[k] || {}; P9[k] = { s: String(x.s || '').slice(0, 40)")
t("if (m) await kvPut1438(env, 'c6_esteira', JSON.stringify({ t: Date.now(), tl: +(b && b.t) || Date.now(), p: P9 }));",
  "if (m > 600) { try { await cntMais(env, 'b1194_mais'); } catch (e) {} } if (m) await kvPut1438(env, 'c6_esteira', JSON.stringify({ t: Date.now(), tl: +(b && b.t) || Date.now(), p: P9 }));")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1194: %d trechos' % len(H))
