# gera a B1266 (sem conversa aberta no Zap, a nuvem passa a ler a conversa fechada mais NOVA, e não a mais antiga): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1266.json
# uso: python3 tools/deploy/gera_b1266.py   ·   --ensaio /tmp/worker_b1266.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.environ.get('RAIZ') or AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1266.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

# 1. a conversa fechada certa, para todos que perguntam por ela
t("async function convFechada863(env, fone) {", r'''/* B1266 (chat principal 29/12/2026 17:12, final 4838): A CONVERSA FECHADA QUE A NUVEM LIA ERA A MAIS ANTIGA DO TELEFONE. O caminho do Zap que devolve a conversa fechada (?includeClosed=true, achado pela sonda B859) devolve uma só, a primeira que o cliente teve: medido em 2 clientes (5 fechadas → veio a de 18/12, com outras de 22, 23, 26 e 28/12; 2 fechadas → veio a de 23/12, e não a de 27/12). Por isso a nota do agente na conversa mais nova não era lida: em 27/12 ele escreveu para não mandar o toque daquela proposta, a conversa fechou e saíram o toque de 28/12 e o lembrete de 29/12.
   Agora: (1) sem conversa aberta, vale a mais nova entre a que o Zap devolve e as duas que a própria nuvem guarda por telefone: zv (a última em que o cliente escreveu) e ag (a última que o agente cuidou), com o departamento do último contato; (2) a nota "⛔ não mandar / não reenviar o link" é procurada também nessas e no histórico do contato; (3) o lembrete de quem não assinou respeita as 12 h sem o cliente escrever e as 20 h sem mensagem nossa também quando a conversa já fechou. A idade da conversa sai do próprio número dela. Leitura falhou = como era.
   B1266 = 0 desliga; contadores b1266_nova (a mais nova não era a que o Zap devolveu), b1266_hist (o histórico respondeu) e b1266_cedo (o lembrete esperou) */
const b1266On = env => String((env && env.B1266) || '1') !== '0', t1266 = id => parseInt(String(id).slice(0, 8), 16) * 1000 || 0, id1266 = x => /^[0-9a-f]{24}$/.test(String(x || ''));
async function guard1266(env, fone) { const L = []; if (!b1266On(env) || !env.DB) return L; const f = String(fone || '').replace(/\D/g, ''), g = f.length === 13 ? f.slice(0, 4) + f.slice(5) : f.slice(0, 4) + '9' + f.slice(4); for (const tb of ['zv', 'ag']) { try { for (const r of ((await env.DB.prepare('SELECT conv, t FROM ' + tb + ' WHERE fone IN (?1, ?2)').bind(f, g).all()).results) || []) if (id1266(r.conv)) L.push({ id: String(r.conv), t: +r.t || 0 }); } catch (e) {} } return L.sort((a, b) => t1266(b.id) - t1266(a.id)); }
async function nova1266(env, f, c) { const u = (await guard1266(env, f))[0]; if (!u || t1266(u.id) <= t1266(c._id)) return c; try { await cntMais(env, 'b1266_nova'); } catch (e) {} const n = Object.assign({}, c, { _id: u.id, createdAt: new Date(t1266(u.id)).toISOString() }), s = await sidLe927(env, f); if (s) n.sessionId = s; return n; }
async function hist1266(env, id) { try { const r = await zrGet(env, '/api/conversation/' + id + '/history'), j = r && r.http === 200 ? r.j : null, L = j ? (Array.isArray(j) ? j : j.items || j.conversations || j.data || j.historico) : null, I = (Array.isArray(L) ? L : []).map(c => String((c && (c._id || c.id)) || '')).filter(id1266); if (I.length) await cntMais(env, 'b1266_hist'); return I; } catch (e) { return []; } }
/* sem conversa aberta: a conversa mexida nas últimas 36 h, para ver quando o cliente e nós falamos por último */
async function rec1266(env, f, ag) { const L = await guard1266(env, f), u = L[0]; return u && L.some(x => ag - x.t < 36 * 3600000) ? u.id : ''; }
async function convFechada863(env, fone) {''')
t("if (c && c._id && String(c.chatId || '').replace(/\\D/g, '').endsWith(f.slice(-8))) return c; } return null; }\nasync function portSegNota(", "if (c && c._id && String(c.chatId || '').replace(/\\D/g, '').endsWith(f.slice(-8))) return b1266On(env) ? await nova1266(env, f, c) : c;   /* B1266 */ } return null; }\nasync function portSegNota(")

# 2. a nota do agente: também nas conversas guardadas e no histórico
t("if (c && c._id && String(c.chatId || '').replace(/\\D/g, '').endsWith(f.slice(-8))) vis.set(String(c._id), c); }\n  let M = []; for (const c of [...vis.values()].sort((a, b) => T(b) - T(a)).slice(0, 4))", "if (c && c._id && String(c.chatId || '').replace(/\\D/g, '').endsWith(f.slice(-8))) vis.set(String(c._id), c); }\n  if (b1266On(env)) { const G = (await guard1266(env, f)).map(x => x.id), N = G.some(x => !vis.has(x)) ? [].concat(...(await Promise.all([...vis.keys()].slice(0, 2).concat(vis.size ? [] : G.slice(0, 1)).map(x => hist1266(env, x))))) : []; for (const x of G.concat(N)) if (!vis.has(x)) vis.set(x, { _id: x }); for (const c of vis.values()) if (!T(c)) c.createdAt = new Date(t1266(c._id)).toISOString(); }   /* B1266 */\n  let M = [], k66 = 0; for (const c of [...vis.values()].sort((a, b) => T(b) - T(a)).filter(c => !b1266On(env) || T(c) >= (+desde || 0) || ++k66 <= 2).slice(0, b1266On(env) ? 6 : 4))")

# 3. o lembrete de quem não assinou: a conversa de ontem que já fechou também conta
t("try { c = await nvConv(env, f9); if (c && c._id) { const g = await zrGet(env, '/api/v2/conversations/' + c._id + '/messages'); const M = ((g && g.j && g.j.messages) || []).filter(m => m && !m.isRemoved); tCli = ", "try { c = await nvConv(env, f9); const i66 = c && c._id ? String(c._id) : await rec1266(env, f9, ag);   /* B1266 */ if (i66) { const g = await zrGet(env, '/api/v2/conversations/' + i66 + '/messages'); const M = ((g && g.j && g.j.messages) || []).filter(m => m && !m.isRemoved); tCli = ")
t("{ R.prox = Math.max(tCli + 12 * 3600000, tNos + 20 * 3600000, (+R.t || 0) + 20 * 3600000); await kp(kR, JSON.stringify(R), 15 * 864e5); continue; }", "{ R.prox = Math.max(tCli + 12 * 3600000, tNos + 20 * 3600000, (+R.t || 0) + 20 * 3600000); await kp(kR, JSON.stringify(R), 15 * 864e5); if (!(c && c._id) && (tCli || tNos)) { try { await cntMais(env, 'b1266_cedo'); } catch (e) {} } continue; }")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1266: %d trechos' % len(H))
