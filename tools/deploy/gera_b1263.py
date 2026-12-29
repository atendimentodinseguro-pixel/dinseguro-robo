# B1263: com a 00 K (quer cancelar), a ordem de anexar documento e a de averbar no C6 não vão ao robô.
# B1264: a nota do agente "não mandar parabéns do aumento" segura o "Tudo certo!" da assinatura do aumento.
# uso: python3 tools/deploy/gera_b1263.py -> aplica em nuvem/worker.js e grava publicar/b1263.json e publicar/b1264.json
import json, os, sys
R = os.path.dirname(os.path.abspath(__file__))
W = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, '..', '..', 'nuvem', 'worker.js')
P = sys.argv[2] if len(sys.argv) > 2 else os.path.join(R, 'publicar')
s = open(W, encoding='utf-8', newline='').read()
A, B = [], []
a = "async function nao933(env, num) { try { if (!b933On(env) || !env.DB || !num) return false;"
A.append([a, r"""/* B1263 (engenheiro 29/12, falhas 5736 e 5741, final 1271): a cliente disse NÃO à proposta e o agente pôs a 00 K; a proposta andou mesmo assim até a averbação. A 00 K só segurava mensagem, digitação e link (B773, B926, PORT_K). Agora segura também o que a nuvem manda o robô fazer no banco: anexar documento (a ordem fica parada, como a da nota "não anexar") e clicar no AVERBE JÁ. Tirou a 00 K → a ordem que ainda está no prazo segue. Leitura falhou = como antes. B1263 = 0 desliga; contador b1263_averba */
const b1263On = env => String((env && env.B1263) || '1') !== '0' && String((env && env.B773) || '1') !== '0';
async function docK1263(env, num) { try { if (!b1263On(env)) return false; const it = (await docLe(env)).find(x => x && String(x.num || '').toUpperCase() === String(num).toUpperCase()); if (!it) return false; const f = String(it.fone || '') || (await etqFoneConv(env, it.conv)); return f ? !!(await cancel773(env, f13(f))) : false; } catch (e) { return false; } }
async function averbK1263(env, L) { if (!b1263On(env)) return L; const o = []; for (const x of L) { let k = false; try { k = !!(x.fone && (await cancel773(env, f13(x.fone)))); } catch (e) {} if (!k) o.push(x); } return o; }
""" + a])
a = "return !!(r && JSON.parse(r.v).nao); } catch (e) { return false; } }"
A.append([a, "if (r && JSON.parse(r.v).nao) return true; return await docK1263(env, num); } catch (e) { return false; } }"])
a = "if (A716.length) FL9.averb = A716; } catch (e) {}"
A.append([a, "const K716 = A716.length ? await averbK1263(env, A716) : []; if (K716.length) FL9.averb = K716; } catch (e) {}   /* B1263 */"])
a = "    const r = await poe1228(env, num, nome, f13(fone), ag);"
A.append([a, "    if (b1263On(env) && (await cancel926(env, f13(fone)))) { try { await cntMais(env, 'b1263_averba'); } catch (e) {} await diz('o cliente está com a etiqueta 00 K - Quer cancelar: NÃO pedi ao robô para averbar a ' + num + '. Se ele voltou a querer, com palavras claras, tire a 00 K e escreva o pedido de novo (B1263).'); return 1; }\n" + a])
a = "if (!ids.length) return '';\n  let out = ''; for (const id of ids.slice(0, 3)) { const kO = 'averb716_' + id;"
A.append([a, a.replace("return '';\n", "return ''; if (b1263On(env) && (await cancel773(env, f13(f)))) { try { await cntMais(env, 'b1263_averba'); } catch (e) {} return '\\n⚠️ B1263: o cliente está com a etiqueta 00 K - Quer cancelar, e esta mensagem parece dizer que ele desbloqueou. NÃO mandei averbar. Confirme se ele voltou a querer o empréstimo; com o SIM claro dele, tire a 00 K e escreva PEDIDO À NUVEM: ROBO: averbar no C6 a proposta <nº>.'; }   /* B1263 */\n", 1)])
a = "async function aumRelogio(env"
B.append([a, r"""/* B1264 (engenheiro 29/12, final 5497): o cliente assinou o aumento achando que era a portabilidade e disse que não queria; o agente escreveu "⛔ NUVEM/ROBÔ: não mandar parabéns, desbloqueio nem anuência do aumento <nº>" e, 25 s depois, a nuvem mandou "Tudo certo! Sua pré-proposta do aumento está registrada". Agora essa nota (até 5 dias, com "parabéns" na ordem de não mandar, sem número ou com o número desta proposta) segura a mensagem da assinatura e a resposta pronta do "quando cai"; quem fala é o agente. A etiqueta e a nota continuam. Leitura falhou = como antes. B1264 = 0 desliga; contador b1264_nota */
function notaParab1264(tx, num) { if (/^\s*☁/.test(String(tx || ''))) return false; for (const ln of String(tx || '').split('\n')) { const i = ln.search(/⛔\s*(?:NUVEM|ROB[ÔO])\b[^:\n]{0,24}:/i); if (i < 0) continue; for (const c of ln.slice(i).split(/;|⛔|\.\s+(?=[A-ZÀ-Ú"“])/)) { const m = /\bn[ãa]o\s+(?:mand|envi|d)(?:ar|e|ie|ê)\b([\s\S]*)$/i.exec(c); if (!m || !/parab[ée]ns/i.test(m[1])) continue; const N = m[1].match(/\b\d{9}\b|\bQUA\d{6,}\b/gi) || []; if (N.length ? N.some(n => n.toUpperCase() === String(num || '').toUpperCase()) : !/portabilidade|troca|empr[ée]stimo novo/i.test(m[1])) return true; } } return false; }
async function parab1264(env, A) { try { if (String((env && env.B1264) || '1') === '0') return null; const ag = Date.now(), T = m => Date.parse(m && m.createdAt) || 0, ids = []; if (/^[0-9a-f]{24}$/.test(String(A.conv || ''))) ids.push(String(A.conv)); try { const c = await nvConv(env, f13(A.fone)); if (c && c._id && !ids.includes(String(c._id))) ids.push(String(c._id)); } catch (e) {} let best = null; for (const cv of ids) for (const m of (await f2ConvZapPag(env, cv, ag - 5 * 864e5)) || []) if (m && !m.isRemoved && m.autor === 'comentario' && ag - T(m) < 5 * 864e5 && notaParab1264(f2TxtMsg(m), A.proposta) && (!best || T(m) > best)) best = T(m); return best; } catch (e) { return null; } }
""" + a])
a = "A.st = 'aguarda'; A.tAss = ag; A.prox = 0; await aumPoe(env, A); if (dia || ag"
B.append([a, "A.st = 'aguarda'; A.tAss = ag; A.prox = 0; const n64 = await parab1264(env, A); if (n64) { A.n64 = n64; try { await cntMais(env, 'b1264_nota'); } catch (e) {} } await aumPoe(env, A); if (n64) await aumLog(env, A, 'B1264: o \"Tudo certo\" da assinatura NÃO sai, pela nota do agente das ' + hm2(n64)); else if (dia || ag"])
a = "'). Etiqueta 05 D. A nuvem responde sozinha quem perguntar quando cai (previsão jan/fev).');"
B.append([a, "'). Etiqueta 05 D. ' + (n64 ? 'NÃO mandei mensagem ao cliente, pela nota do agente das ' + hm2(n64) + ' (B1264); quem fala deste aumento é o agente.' : 'A nuvem responde sozinha quem perguntar quando cai (previsão jan/fev).'));"])
a = "if (AUM_QUANDO.test(tx) && tx.length <= 160 && Date.now() - (+A.tQuando || 0) > 6 * 3600000) { A.tQuando"
B.append([a, a.replace("if (AUM_QUANDO.test(tx) &&", "if (!A.n64 && AUM_QUANDO.test(tx) &&")])
for nome, T in (('b1263', A), ('b1264', B)):
    for v, n in T:
        assert s.count(v) == 1, (nome, s.count(v), v[:80])
        s = s.replace(v, n)
    json.dump(T, open(os.path.join(P, nome + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(W, 'w', encoding='utf-8', newline='').write(s)
print('ok', len(A), len(B))
