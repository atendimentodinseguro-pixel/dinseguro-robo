# gera a B1173 (lembretes da anuência da PORTABILIDADE no Zap com o texto da troca): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1173.json
# uso: python3 tools/deploy/gera_b1173.py            (troca nuvem/worker.js no lugar e grava o arquivo de publicação)
#      python3 tools/deploy/gera_b1173.py --ensaio /tmp/worker_b1173.js   (não mexe em nada do repositório: grava só a cópia trocada, para o teste)
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1173.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

t("\nconst ANU_PORT_TX = (nm, n) =>",
  "\n/* B1173 (28/12/2026, final 9146): LEMBRETES DA ANUÊNCIA DA PORTABILIDADE. A B1148 acertou a 1ª mensagem do Zap, mas os lembretes (30 min, 1h30, 3h30 e dia seguinte) continuavam falando em 'empréstimo' e 'pro dinheiro cair', com a troca ainda esperando o saldo. "
  "Quando a mensagem que abriu a régua é a da troca, os lembretes falam da troca. O refin da portabilidade e o empréstimo novo seguem com o texto de sempre. B1173 = 0 desliga; contador b1173_port */ "
  "const RFF_PORT1173 = [n => (n ? n + ', c' : 'C') + 'onseguiu confirmar a troca no Meu INSS? 😊 Às vezes leva alguns minutinhos pra aparecer', n => (n ? n + ', j' : 'J') + 'á apareceu o pedido da troca pra confirmar no Meu INSS? Se travar, me manda um print que eu te mostro onde tocar 🙏', n => (n ? n + ', f' : 'F') + 'alta só a sua confirmação no Meu INSS pro banco seguir com a troca 😊 Conseguiu fazer?', n => 'Bom dia' + (n ? ', ' + n : '') + '! ☀️ A troca do seu contrato está só esperando a sua confirmação no Meu INSS. Conseguiu fazer? Se precisar, te ajudo agora']; "
  "const port1173 = (env, R, L) => String((env && env.B1173) || '1') !== '0' && R.fase === 'anuencia' && +R.t0 > 0 && (L || []).some(x => x && !x.u && Math.abs(x.t - R.t0) <= 10 * 60000 && /troca do seu contrato[\\s\\S]*seguir com a troca|(?:confirma[çc][ãa]o|anu[êe]ncia|confirmar|autorizar) (?:d?a) (?:troca|portabilidade)/i.test(x.tx));\nconst ANU_PORT_TX = (nm, n) =>")
t("const tx = RFF_TX[R.fase][R.passo](R.nm);",
  "const pt73 = port1173(env, R, L); if (pt73) { try { await cntMais(env, 'b1173_port'); } catch (e73) {} } const tx = (pt73 ? RFF_PORT1173 : RFF_TX[R.fase])[R.passo](R.nm);")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1173: %d trechos' % len(H))
