# gera a B1269 (o lembrete de quem não assinou espera a pausa do New Corban, em vez de queimar a volta ou pular a conferência): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1269.json
# uso: python3 tools/deploy/gera_b1269.py   ·   --ensaio /tmp/worker_b1269.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.environ.get('RAIZ') or AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1269.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

# 1. a leitura "o banco já mostra assinada" não pode passar batida quando o New Corban recusa
t("async function nassBancoAss731(env, id) {", r'''/* B1269 (chat principal 29/12/2026 17:42, volta das 17:39): com o New Corban em pausa por limite de requisições (B822, 3 a 30 s), o lembrete de quem não assinou pulava de cliente em cliente e gastava as 20 conferências da volta (15 perdidas em 9 s; saiu 1 mensagem). E a conferência "o banco já mostra assinada" (B731), sem conseguir ler, deixava passar. Agora a volta espera a pausa e tenta o mesmo cliente de novo, até 45 s por volta; se não der, para e recomeça em 10 min, de onde parou. A leitura da lista que cai na pausa recomeça em 3 min, e não em 30. Ninguém recebe sem a conferência. B1269 = 0 volta ao de antes; contadores b1269_espera e b1269_corte */
const b1269On = env => String((env && env.B1269) || '1') !== '0', lim1269 = e => +(e && e.status) === 429;
async function folga1269(env, E) { const w = Math.max(1000, ((globalThis.__nc822 || {}).t || 0) - Date.now() + 500); if (w > E.sobra) return false; E.sobra -= w; await dorme2(w); try { await cntMais(env, 'b1269_espera'); } catch (e) {} return true; }
async function nassBancoAss731(env, id, p69) {''')
t(") — B785'; } } catch (e) {} }   /* B785 (Stefany 22/12 18:38)", ") — B785'; } } catch (e) { if (p69 && lim1269(e)) throw e; } }   /* B785 (Stefany 22/12 18:38)")
t("    return ''; } catch (e) { return ''; } }\nfunction nassBarra708(", "    return ''; } catch (e) { if (p69 && lim1269(e)) throw e; return ''; } }\nfunction nassBarra708(")

# 2. a volta
t("await corte876(env, 'régua do falta assinar', cur, pg);   /* B876 */ } catch (e) { return 0; }", "await corte876(env, 'régua do falta assinar', cur, pg);   /* B876 */ } catch (e) { if (b1250On(env) && b1269On(env) && lim1269(e)) await kp('nass_t', ag - 27 * 60000, 864e5);   /* B1269 */ return 0; }")
t("let wa50 = F50 ? F50.wa : 0;   /* B1250 */", "let wa50 = F50 ? F50.wa : 0;   /* B1250 */ const E69 = F50 && b1269On(env) ? { sobra: 45000 } : null;   /* B1269 */")
t("if (n >= lim50.n || nD >= lim50.d) break; const kR = 'nass_' + id;", "if (n >= lim50.n || nD >= lim50.d) break; const nD69 = nD, kR = 'nass_' + id;")
t("'&search_type=cpf&per_page=30'); P708 = (rC && rC.data) || null; } } catch (e) {} if (!P708)", "'&search_type=cpf&per_page=30'); P708 = (rC && rC.data) || null; } } catch (e) { if (E69 && lim1269(e)) throw e; } if (!P708)")
t("nD++; b708 = await nassBancoAss731(env, id); }   /* B731 */", "nD++; b708 = await nassBancoAss731(env, id, !!E69); }   /* B731 */")
t("} catch (e) { await log(env, 'erro', 'B692 ' + id + ' ' + String((e && e.message) || e).slice(0, 80)); } }\n  let A = [];", "} catch (e) { if (E69 && lim1269(e)) { nD = nD69; if (await folga1269(env, E69)) { L.splice(L.indexOf(x) + 1, 0, x); continue; } await kp('nass_t', ag - 20 * 60000, 864e5); try { await cntMais(env, 'b1269_corte'); } catch (e2) {} await log(env, 'f2', 'B692 RADAR NÃO ASSINOU: o New Corban está no limite de consultas → a volta para aqui, com ' + n + ' lembrete(s), e recomeça em 10 min (B1269)'); break; } await log(env, 'erro', 'B692 ' + id + ' ' + String((e && e.message) || e).slice(0, 80)); } }\n  let A = [];")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1269: %d trechos' % len(H))
