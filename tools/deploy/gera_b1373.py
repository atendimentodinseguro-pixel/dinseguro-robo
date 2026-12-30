#!/usr/bin/env python3
# B1373 — recado da Stefany ao agente, em frase livre, pelo WhatsApp da lista (Atendimentos 8, 11 e 12). OK dela 30/12/2026 17:23.
# uso: python3 tools/deploy/gera_b1373.py [--para arquivo.js] [--json --publicar]
import json, os, sys
aqui = os.path.dirname(os.path.abspath(__file__)); raiz = os.path.dirname(os.path.dirname(aqui))
W = os.path.join(raiz, 'nuvem', 'worker.js'); s = open(W, encoding='utf8').read()
assert '1373' not in s, 'a B1373 já está neste código'
cod = open(os.path.join(aqui, 'reserva', 'b1373', 'b1373.js'), encoding='utf8').read()
T = []
a1 = "/* fim B936 */\n"; T.append([a1, a1 + cod])
a2 = "if (tx) { try { await resp936(env, [{ t: Date.now(), tx }]); } catch (e) {} } return 1; }"
T.append([a2, "if (tx) { try { await resp936(env, [{ t: Date.now(), tx }]); } catch (e) {} } try { await recado1373(env, f, tx, { conv }); } catch (e) { await log(env, 'erro', 'B1373: ' + String((e && e.message) || e).slice(0, 120)); } return 1; }"])
a3 = "if (typeof av820Varre === 'function') ctx.waitUntil(av820Varre(env).catch(() => {}));   /* B820: resumo da hora */"
T.append([a3, a3 + " ctx.waitUntil(volta1373(env).catch(e => log(env, 'erro', 'B1373 volta: ' + String((e && e.message) || e).slice(0, 120))));   /* B1373 */"])
n = s
for a, b in T:
    assert n.count(a) == 1, ('trecho não casa uma vez só', a[:80], n.count(a)); n = n.replace(a, b)
print('%d trecho(s) · %d → %d' % (len(T), len(s), len(n)))
if '--para' in sys.argv: open(sys.argv[sys.argv.index('--para') + 1], 'w', encoding='utf8').write(n)
if '--json' in sys.argv and '--publicar' in sys.argv:
    open(W, 'w', encoding='utf8').write(n); json.dump(T, open(os.path.join(aqui, 'publicar', 'b1373.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1); print('gravei worker.js e publicar/b1373.json')
