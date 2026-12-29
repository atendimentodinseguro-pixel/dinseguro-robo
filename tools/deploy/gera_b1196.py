# gera a B1196 (o saldo voltou e o C6 já pôs o refin em AGUARDA AVERB PORT, mas a portabilidade segue em AG SALDO na esteira: a nuvem não reconhecia): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1196.json
# uso: python3 tools/deploy/gera_b1196.py   ·   --ensaio /tmp/worker_b1196.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1196.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

t("const volta1159 = (R, x, y) => {", r'''/* B1196 (chat principal 29/12/2026 08:30, casos reais finais 8364 e 1771): o saldo voltou às 7h e o C6 pôs o refin em AGUARDA AVERB PORT, mas a portabilidade continuou em AG SALDO na esteira. A B1159 só reconhecia a volta com a portabilidade já fora do AG SALDO: a cliente com a régua viva receberia às 10h 'hoje termina o prazo' com o saldo já de volta, e a outra (régua encerrada pelo Dia 5) ficaria sem o aviso. Agora o refin em AGUARDA AVERB PORT já vale como saldo de volta (regra da B898: no C6 vale o refin sair de AGUARDA SLDO PORT para averbação); o número do refin continua conferido no New Corban. B1196 = 0 desliga; contador b1196_refin */
const refin1196 = (a, b) => /^\s*AG\.?\s*SALDO\s*$/i.test(a) && /^\s*AGUARDA\s+AVERB\w*\s+PORT\s*$/i.test(b);
const volta1159 = (R, x, y, on96) => {''')
t("(/^\\s*AGUARDA\\s+REFIN\\s*$/i.test(a) && RPT_REFVOL898.test(b)) ? 'ok' : ''; };\nasync function est1159(env) {", "(/^\\s*AGUARDA\\s+REFIN\\s*$/i.test(a) && RPT_REFVOL898.test(b)) || (on96 && refin1196(a, b)) ? 'ok' : ''; };\nasync function est1159(env) {")
t("v0 = volta1159(R, x, null), v1 = y ? volta1159(R, x, y) : v0; if (!v0 && !v1) continue;", "v0 = volta1159(R, x, null), v1 = y ? volta1159(R, x, y, String((env && env.B1196) || '1') !== '0') : v0; if (!v0 && !v1) continue;")
t("try { await cntMais(env, v === 'aj' ? 'b1159_aj' : 'b1159_ok'); } catch (e) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: o saldo voltou, visto na '", "try { await cntMais(env, v === 'aj' ? 'b1159_aj' : 'b1159_ok'); if (y && refin1196(x.a, y.a)) await cntMais(env, 'b1196_refin'); } catch (e) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: o saldo voltou, visto na '")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1196: %d trechos' % len(H))
