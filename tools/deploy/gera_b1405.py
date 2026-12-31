# B1405: gera tools/deploy/publicar/b1405.json e aplica no nuvem/worker.js
import json
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read(); T = []
v = "async function agSolta(env, id, cli) {"
n = r"""/* B1405 (engenheiro 31/12, falhas 6312, 6321 e 6322, final 8414): a cliente escreveu com uma sessão já atendendo; a chamada ficou guardada, a sessão leu tudo e respondeu, e ao terminar a chamada guardada ia mesmo assim para outra sessão, que só escrevia 'já respondido' ou repetia a resposta. Agora, antes de voltar para a fila, a chamada de uma FALA do cliente é conferida na conversa: se há nota do agente 15 s ou mais depois da última fala dele (a mesma medida da B900) e depois da chamada, já foi vista e não volta. Chamada sem fala do cliente (aviso da nuvem ou do banco), Botmaker e leitura que falhou = como era. B1405 = 0 desliga; contador b1405_visto */
async function visto1405(env, pp) { try { if (String((env && env.B1405) || '1') === '0' || !String((pp && pp.txt) || '').trim() || !/^[0-9a-f]{24}$/.test(String(pp.conv || ''))) return false; const g = await zrGet(env, '/api/v2/conversations/' + pp.conv + '/messages'); if (!g || g.http !== 200 || !g.j) return false; const T = m => Date.parse(m && m.createdAt) || 0, L = (g.j.messages || []).filter(m => m && !m.isRemoved), tC = Math.max(0, ...L.filter(m => m.autor === 'usuario').map(T)), tN = Math.max(0, ...L.filter(m => m.autor === 'comentario' && /^\s*(?:⛔[^\n]*\n)*\s*🧑‍💻 AGENTE NUVEM/.test(f2TxtMsg(m)) && !/ASSUMIU/.test(f2TxtMsg(m))).map(T)); return tC > 0 && tN - tC >= 15000 && tN > (+pp.t || Infinity); } catch (e) { return false; } }
""" + v
T.append([v, n])
v = "try { pp = JSON.parse(pj); } catch (e) {} if (pp) { const ag = Date.now(); let cpfN = '';"
n = "try { pp = JSON.parse(pj); } catch (e) {} if (pp && await visto1405(env, pp)) { try { await cntMais(env, 'b1405_visto'); } catch (e) {} await log(env, 'fire', fone.slice(-4) + ' a sessão …' + id.slice(-4) + ' terminou este cliente e a nota dela é depois da última fala → a chamada guardada não volta para a fila (B1405)'); pp = null; } if (pp) { const ag = Date.now(); let cpfN = '';"
T.append([v, n])
for a, b in T: assert s.count(a) == 1, a; s = s.replace(a, b)
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1405.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
