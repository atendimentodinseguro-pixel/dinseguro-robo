# B1252: OFERTA AUMENTO CPF <número>. uso: python3 tools/deploy/reserva/b1252/gera_b1252.py -> grava b1252.json aqui na reserva e aplica no nuvem/worker.js
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..')
W = os.path.join(R, 'nuvem', 'worker.js')
s = open(W, encoding='utf-8', newline='').read()
T = []
a = "const junto1230 = (env, A) =>"
T.append([a, r"""/* B1252 (engenheiro 29/12, falhas 5682, 5662 e 5615, finais 2247 e 6992): dois CPFs no mesmo telefone → a OFERTA AUMENTO usava o CPF errado (o do pedido aberto); e quem não tinha consulta guardada ficava sem caminho ("não tenho este cliente na memória"). Agora o agente pode escrever OFERTA AUMENTO CPF <número>: a nuvem lê a ficha desse CPF no FullConsig e simula para ele, com a conta dele. Extrato guardado só vale se for do mesmo benefício. Sem CPF no pedido e com dois CPFs no telefone → não adivinha, pede o CPF. Nenhum texto a cliente muda. B1252 = 0 desliga; contadores b1252_cpf e b1252_dois */
const b1252On = env => String((env && env.B1252) || '1') !== '0';
const c1252 = v => so2(v).padStart(11, '0');
const le1252 = (env, cmd) => { if (!b1252On(env)) return ''; const m = /^OFERTA\s+(?:DO\s+)?AUMENTO(?:\s+DE\s+SAL[ÁA]RIO)?\s*[:\-–—]?\s*(?:PARA\s+O\s+)?CPF\b\s*:?\s*([\d.\-\/ ]{9,20})\s*$/i.exec(String(cmd || '').trim()); return m ? so2(m[1]) : ''; };
async function dois1252(env, P, fone, conv) { try { if (!b1252On(env) || !P || !so2(P.cpf) || !b867On(env)) return ''; const M = await mem867Le(env, fone, conv); if (!M || c1252(M.cpf) === c1252(P.cpf)) return ''; await cntMais(env, 'b1252_dois'); return 'há DOIS CPFs neste telefone (final ' + c1252(P.cpf).slice(-4) + ', do pedido aberto, e final ' + c1252(M.cpf).slice(-4) + ', consultado depois) e não sei para qual é → escreva OFERTA AUMENTO CPF e o número inteiro da pessoa certa'; } catch (e) { return ''; } }
async function monta1252(env, P, fone, conv, n) { const c = c1252(n), ruim = motivo => ({ motivo }); if (n.length > 11 || !cpfOk(c)) return ruim('o número do pedido OFERTA AUMENTO CPF não é um CPF válido (confira os 11 números na conversa)');
  if (await loasMarcado(env, fone)) return ruim('é ' + LOAS_RECADO); if (!/^[0-9a-f]{24}$/.test(String(conv || ''))) return ruim('OFERTA AUMENTO CPF só vale em conversa do Zap');
  if (P && ['digitando', 'dig'].includes(String(P.st))) return ruim('a nuvem está digitando agora uma proposta neste telefone: espere o link sair e peça de novo');
  const v = await viva1131(env, c); if (v) return ruim('esse CPF já tem proposta de aumento no ' + v.banco + ' nº ' + v.num + (v.ass ? ', em andamento no banco' : ', sem assinar') + ' → não ofereço outra');
  let f = null; try { f = await fcFicha(c, x => fcPost(env, x)); } catch (e) {} if (!f || f.erro || !f.beneficio) return ruim('não consegui ler a ficha desse CPF no FullConsig agora (' + String((f && f.erro) || 'sem resposta').slice(0, 60) + ') → peça de novo em alguns minutos');
  let sid = ''; try { const k = await nvConv(env, fone); if (k && String(k._id) === String(conv)) sid = zrSidDe(k); } catch (e) {} if (!sid && P && String(P.conv || '') === String(conv)) sid = String(P.sid || ''); if (!sid || /^bm:/.test(sid)) return ruim('não achei o departamento desta conversa no Zap → escreva o pedido na conversa aberta do cliente');
  const k = f.conta; await cntMais(env, 'b1252_cpf'); await log(env, 'f2', String(fone).slice(-4) + ' B1252: OFERTA AUMENTO para o CPF final ' + c.slice(-4) + ' → ficha lida no FullConsig');
  return { P: { b1252: 1, mem867: Date.now(), st: 'sim', fone: String(fone), fEnvio: String((P && P.fEnvio) || fone), sid, conv: String(conv), nome: f.nome || '', nm: nmPref(f.nome, ''), cpf: c, marg: +f.margem || 0, esp: f.especie || f.esp || '', idade: f.idade || '', semMargem: 0, nb: f.beneficio, ficha: f2FichaDe(env, f), conta: k ? { banco: k.banco || '', agencia: k.agencia || '', conta: k.conta || '', tipo: k.tipo || '', completa: k.completa ? 1 : 0, corrente: k.corrente ? 1 : 0 } : null, contaOutro: f2ContaOutroDe(env, f) } }; }
async function ext1252(env, P, X) { const c = await extCache807(env, P), a = nb1687((P.ficha || {}).beneficio); return a && c && nb1687(c.nb) === a ? X : { base: 0, mg: null, com: X.com }; }
const junto1230 = (env, A) =>"""])
a = r"if (/^OFERTA\s+(?:DO\s+)?AUMENTO(?:\s+DE\s+SAL[ÁA]RIO)?\s*$/i.test(cmd) && String(env.AG_AUMOF || '1') !== '0') { if ((!P || !P.cpf) && b867On(env)) {"
T.append([a, r"const n1252 = le1252(env, cmd); if ((n1252 || /^OFERTA\s+(?:DO\s+)?AUMENTO(?:\s+DE\s+SAL[ÁA]RIO)?\s*$/i.test(cmd)) && String(env.AG_AUMOF || '1') !== '0') { if (n1252) { cmd = 'OFERTA AUMENTO CPF final ' + c1252(n1252).slice(-4); const r52 = await monta1252(env, P, fone, conv, n1252); if (r52.motivo) return await nao(r52.motivo); P = r52.P; } else { const d52 = await dois1252(env, P, fone, conv); if (d52) return await nao(d52); }   /* B1252 */ if ((!P || !P.cpf) && b867On(env)) {"])
a = "return await nao('não tenho este cliente na memória (sem CPF consultado pela nuvem) → não dá para oferecer o aumento');"
T.append([a, "return await nao('não tenho este cliente na memória (sem CPF consultado pela nuvem) → não dá para oferecer o aumento' + (b1252On(env) ? '. Tem o CPF dele? Escreva OFERTA AUMENTO CPF e o número inteiro' : ''));"])
a = "{ try { X8 = await ext825De(env, P); } catch (e) {} }"
T.append([a, a + " if (P.b1252) X8 = await ext1252(env, P, X8);   /* B1252 */"])
for v, n in T:
    assert s.count(v) == 1, (s.count(v), v[:80])
    s = s.replace(v, n)
open(W, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open(os.path.join(R, 'tools/deploy/reserva/b1252/b1252.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok', len(T))
