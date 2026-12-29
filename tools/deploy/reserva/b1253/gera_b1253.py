# B1253: antes de pedir o extrato, procurar o PDF nas páginas anteriores da conversa do Zap.
# uso: python3 tools/deploy/reserva/b1253/gera_b1253.py [caminho do worker] -> grava b1253.json aqui na reserva e aplica no worker
import json, os, sys
R = os.path.dirname(os.path.abspath(__file__))
W = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, '..', '..', '..', '..', 'nuvem', 'worker.js')
s = open(W, encoding='utf-8', newline='').read()
T = []
a = "async function f2ExtratoVe(env, ref) { const pd1166 = [];"
T.append([a, r"""/* B1253 (engenheiro 29/12, falhas 5699 e 5616, final 3729): a cliente mandou o extrato do dia às 13:27 e às 15:21 a nuvem pediu de novo. Só as 10 mensagens mais novas da conversa do Zap eram olhadas: com as notas do agente o PDF saiu da página antes de alguém ler, e não havia leitura guardada. Agora, na hora de pedir o extrato e na hora de digitar a troca, sem PDF na 1ª página a nuvem procura nas anteriores (até 6 páginas e 36 h). As outras leituras ficam como antes. B1253 = 0 desliga; contador b1253_achou */
const fundo1253 = (env, P) => P && String((env && env.B1253) || '1') !== '0' ? Object.assign({}, P, { fundo1253: 1 }) : P;
async function acha1253(env, ref, ag, ehPdf) { let A = null, ult = 0; try { const L = (await f2ConvZapPag(env, ref.conv, ag - 36 * 3600000)) || []; for (const m of L) { if (!m || m.autor !== 'usuario') continue; const t = Date.parse(m.createdAt) || 0; if (t > ult) ult = t; if (ag - t > 36 * 3600000 || (ref._antes710 && t >= +ref._antes710)) continue; const mm = m.mensagem || {}, url = zrArqUrl(m, env), nome = zrArqNome(m); if (!/^https?:\/\//.test(url) || !ehPdf(mm.mimetype || mm.mimeType, nome, url)) continue; if (!A || t >= A.t) A = { t, url, nome, canal: 'zr' }; } if (A) { try { await cntMais(env, 'b1253_achou'); } catch (e) {} } } catch (e) {} return { A, ult }; }
""" + a])
a = "if (!A && semEnd) { try { await log(env, 'f2', String(ref.fone || ref.conv).slice(-4) + ' EXTRATO: o cliente mandou '"
T.append([a, "if (!A && ref.fundo1253 && g.j.nextCursor) { const r53 = await acha1253(env, ref, ag, ehPdf); A = r53.A; if (r53.ult > ultCli) ultCli = r53.ult; }   /* B1253 */ " + a])
a = "let E = null; try { E = await (ve || f2ExtratoVe)(env, P); } catch (e) {} if (!(E && E.ok && !E.outro) && cs968"
T.append([a, a.replace("(env, P); }", "(env, fundo1253(env, P)); }")])
a = "else try { let E = await f2ExtratoVe(env, P); if (!E && String(env.EXT_GUARDADO"
T.append([a, a.replace("(env, P);", "(env, fundo1253(env, P));")])
a = "let E9 = await f2ExtratoVe(env, P9); if (!E9 && String(env.EXT_GUARDADO || '1') !== '0') E9 = await extCache807(env, P9); if (E9 && E9.ok && Array.isArray(E9.ctr)) { try { E9.ctr = ctr944("
T.append([a, a.replace("f2ExtratoVe(env, P9)", "f2ExtratoVe(env, fundo1253(env, P9))")])
for v, n in T:
    assert s.count(v) == 1, (s.count(v), v[:80])
    s = s.replace(v, n)
open(W, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open(os.path.join(R, 'b1253.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok', len(T))
