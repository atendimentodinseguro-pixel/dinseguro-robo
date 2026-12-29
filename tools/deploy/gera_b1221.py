# gera a B1221 (régua da portabilidade presa no Botmaker desligado: passa para a conversa do Zap ou o WhatsApp Web): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1221.json
# uso: python3 tools/deploy/gera_b1221.py   ·   --ensaio /tmp/worker_b1221.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1221.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

t("async function rptRoda(env) {", r'''/* B1221 RÉGUA PRESA NO BOTMAKER (chat principal 29/12/2026, finais 2824 e 5615, achados na conferência das 11h): o Botmaker foi desligado, e a régua do cliente que veio dele lia a conversa lá, recebia erro e adiava 10 minutos para sempre. Resultado: o Dia 3 e o Dia 4 não saíram. Troca nova de quem está com a conversa do Zap fechada e tem cadastro antigo no Botmaker caía na mesma armadilha. Agora a régua passa para a conversa do Zap do cliente (aberta ou fechada) e manda pelo Zap ou pelo WhatsApp Web; sem conversa nenhuma no Zap depois de 3 tentativas, segue só pelo WhatsApp Web. B1221 = 0 volta; contador b1221_zap */
const b1221On = env => String((env && env.B1221) || '1') !== '0';
async function saiBm1221(env, R) { let c = null; try { c = await nvConv(env, R.fone); } catch (e) {} if (!(c && c._id)) { try { c = await convFechada863(env, f13(R.fone)); } catch (e) {} } const achou = !!(c && /^[0-9a-f]{24}$/.test(String(c._id || ''))); if (!achou && (R.n1221 = (+R.n1221 || 0) + 1) < 3) return 0; R.hBm = R.h; R.h = ''; if (achou) { R.conv = String(c._id); R.sid = zrSidDe(c) || String(R.sid || ''); } try { await cntMais(env, 'b1221_zap'); } catch (e) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: o cliente veio do Botmaker, que está desligado → sigo ' + (achou ? 'pela conversa do Zap' : 'só pelo WhatsApp Web (sem conversa no Zap)') + ' (B1221)'); return 1; }
async function rptRoda(env) {''')
t("se: { janela: 1 } }); };\n    try { if (await naoMexe(env, R.fone))", "se: { janela: 1 } }); };\n    if (R.h && b1221On(env) && !(await saiBm1221(env, R))) { R.prox = ag + 10 * 60000; await grava(); continue; }   /* B1221: antes de tudo, para o agente também ser chamado no Zap */\n    try { if (await naoMexe(env, R.fone))")
t("else { const g = await zrGet(env, '/api/v2/conversations/' + R.conv + '/messages'); if (!g || g.http !== 200 || !g.j) { R.prox = ag + 10 * 60000; await grava(); continue; } L =", "else { const g = !R.conv && R.hBm ? { http: 200, j: { messages: [] } } /* B1221 */ : await zrGet(env, '/api/v2/conversations/' + R.conv + '/messages'); if (!g || g.http !== 200 || !g.j) { R.prox = ag + 10 * 60000; await grava(); continue; } L =")
t("if (!conv) { try { h = await bmChatFone(env, f9); } catch (e) {} }\n  if (!conv && !h && b1188On(env)) {", "if (!conv && !b1221On(env)) { try { h = await bmChatFone(env, f9); } catch (e) {} }\n  if (!conv && !h && b1188On(env)) {")
t("await cntMais(env, 'b1188_fechada'); } } catch (e) {} }   /* B1188 */\n", "await cntMais(env, 'b1188_fechada'); } } catch (e) {} }   /* B1188 */ if (!conv && !h && b1221On(env)) { try { h = await bmChatFone(env, f9); } catch (e) {} }   /* B1221: o Botmaker só quando não há conversa no Zap, nem fechada */\n")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1221: %d trechos' % len(H))
