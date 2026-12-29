# gera a B1222 (texto da troca refeita com o banco que comprou o contrato: diz o que o cliente tem de fazer): aplica o trecho em nuvem/worker.js e salva tools/deploy/publicar/b1222.json
# uso: python3 tools/deploy/gera_b1222.py   ·   --ensaio /tmp/worker_b1222.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1222.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

# a primeira cliente leu "da sua parte está tudo certo" e perguntou o que tinha que fazer (29/12 11:13)
# o nome que aparece no extrato e nas mensagens de Dia ('Novo Banco Continental') vai junto, para ela não achar que é outro banco
t("para outro banco, o *' + nov + '*. O pedido que você assinou", "para outro banco, o *' + nov + '*' + ((x => x && x !== nov ? ' (' + x + ')' : '')(RPT_BCO[String(+c15.ced.cod || '')])) + '. O pedido que você assinou")
t("', e por isso ele voltou. Da sua parte está tudo certo.\\n\\nJá refiz a sua troca direto com o ' + nov + ' ✅\\n\\n' + conta; return; }   /* B1215 */", "', e por isso ele voltou.\\n\\nJá refiz a sua troca direto com o ' + nov + ' ✅ *Agora falta só você assinar de novo*, igual da outra vez: toca no link, aceita e tira a selfie.\\n\\n' + conta; return; }   /* B1215 · B1222: diz o que falta fazer */")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1222: %d trecho' % len(H))
