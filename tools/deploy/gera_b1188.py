# gera a B1188 (régua da portabilidade para a troca assinada por quem está com a conversa do Zap fechada, caso da troca refeita depois da retenção): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1188.json
# uso: python3 tools/deploy/gera_b1188.py   ·   --base /tmp/x.js parte de outra cópia   ·   --ensaio /tmp/worker_b1188.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1188.json')
arg = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else ''
ensaio, base = arg('--ensaio'), arg('--base')
s = open(base or W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

t("async function rptVe(env, d, c6Ass) {", r'''/* B1188 (chat principal 28/12/2026 20:53, caso real final 7911): a cliente assinou à noite a troca refeita depois da retenção (B1176), com o link pelo WhatsApp Web e a conversa do Zap já fechada. A régua só procurava conversa ABERTA: gravou 'sem conversa' e não ia acompanhar mais nada (Dia 0 a Dia 5, volta do saldo, nova retenção). Agora, sem conversa aberta, vale a conversa fechada do cliente: a régua começa igual e as mensagens saem pelo WhatsApp Web, como já é com quem fecha a conversa depois. Quem ficou 'sem conversa' há menos de 2 dias é olhado de novo, uma vez. B1188 = 0 desliga; contador b1188_fechada */
const b1188On = env => String((env && env.B1188) || '1') !== '0', sem1188 = (env, v) => { try { const o = JSON.parse(v); return b1188On(env) && o.fim === 'sem conversa' && !o.re1188 && Date.now() - (+o.cria || 0) < 2 * 864e5; } catch (e) { return false; } };
async function rptVe(env, d, c6Ass) {''')
t("const k = 'rpt:' + d.id; const ja = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first(); if (ja) return 0; const ag = Date.now(); if (ag -",
  "const k = 'rpt:' + d.id; const ja = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first(); if (ja && !sem1188(env, ja.v)) return 0;   /* B1188 */ const ag = Date.now(); if (ag -")
t("if (!conv) { try { h = await bmChatFone(env, f9); } catch (e) {} }\n  if (!conv && !h) { await log(env, 'f2', f9.slice(-4) + ' RÉGUA DA PORT: proposta ' + d.id + ' sem conversa no Zap nem no Botmaker → não acompanho'); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, JSON.stringify({ fim: 'sem conversa', cria: ag }), ag + 30 * 86400000).run(); return 0; }",
  "if (!conv) { try { h = await bmChatFone(env, f9); } catch (e) {} }\n  if (!conv && !h && b1188On(env)) { try { const c = await convFechada863(env, f9); if (c && c._id) { conv = String(c._id); sid = zrSidDe(c); await cntMais(env, 'b1188_fechada'); } } catch (e) {} }   /* B1188 */\n  if (!conv && !h) { await log(env, 'f2', f9.slice(-4) + ' RÉGUA DA PORT: proposta ' + d.id + ' sem conversa no Zap nem no Botmaker → não acompanho'); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, JSON.stringify(b1188On(env) ? { fim: 'sem conversa', cria: ag, re1188: 1 } : { fim: 'sem conversa', cria: ag }), ag + 30 * 86400000).run(); return 0; }")
t("const ja = await env.DB.prepare('SELECT k FROM kv WHERE k = ?1').bind('rpt:' + x.id).first(); if (ja) continue; if (String(env.B815 || '1') !== '0') { const na =",
  "const ja = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind('rpt:' + x.id).first(); if (ja && !sem1188(env, ja.v)) continue;   /* B1188 */ if (String(env.B815 || '1') !== '0') { const na =")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1188: %d trechos' % len(H))
