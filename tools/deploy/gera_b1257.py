# gera a B1257 (a conferência dos avisos também procura na conversa que já fechou): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1257.json
# uso: python3 tools/deploy/gera_b1257.py   ·   --ensaio /tmp/worker_b1257.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.environ.get('RAIZ') or AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1257.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])
t("async function conf1126Faz(env, ag) { const c893", """/* B1257 (chat principal 29/12/2026, rodada das 16h, final 8004: o único apontado era alarme falso): o Dia 1 e o vídeo saíram às 10:05 e às 12:10 numa conversa nova do Zap, que o atendimento fechou às 14:11. A conferência só olhava a conversa ABERTA e a que a régua guardou (a antiga). Agora, sem conversa aberta, olha também a última que fechou. B1257 = 0 volta ao de antes */
const b1257On = env => String((env && env.B1257) || '1') !== '0';
async function conf1126Faz(env, ag) { const c893""")
t("if (b1151) { try { const c = await nvConv(env, o.fone); if (c && /^[0-9a-f]{24}$/.test(String(c._id || ''))) cvs.push(String(c._id)); } catch (e) {} } if (o.conv", "if (b1151) { try { const c = (await nvConv(env, o.fone)) || (b1257On(env) ? await convFechada863(env, f13(o.fone)) : null); if (c && /^[0-9a-f]{24}$/.test(String(c._id || ''))) cvs.push(String(c._id)); } catch (e) {} } if (o.conv")
if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1257: %d trechos' % len(H))
