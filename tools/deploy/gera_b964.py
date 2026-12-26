# Gera tools/deploy/publicar/b964.json e aplica em nuvem/worker.js. uso: python3 tools/deploy/gera_b964.py
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8',newline='').read()
A1="const AUM_TX827 = nm =>"
B1=r"""/* B964 (engenheiro 26/12, falha 4268): quem só recebeu o pedido do EXTRATO (B827) levava o toque 'Ficou alguma dúvida sobre a simulação?… responda SIM' sem nunca ter recebido simulação, e respondia 'Sim'. ext964 = hora do pedido do extrato quando não saiu nenhuma simulação nem oferta depois dele; 0 = não é o caso (erro de leitura = como era). Quem ajuda é o agente, como a B827 já faz. B964 = 0 desliga; contador b964_ext */
async function ext964(env, fone, ms, P) { try { if (String(env.B964 || '1') === '0') return 0; const T = m => Date.parse(m && m.createdAt) || 0; const nos = (ms || []).filter(m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(m.autor));
  let t = Math.max(+((await kvGet1438(env, 'ext964_' + f13(fone))) || 0) || 0, +((P && P.b827) || 0) || 0, ...nos.filter(m => /aumento do sal[áa]rio do INSS[\s\S]*preciso do seu \*?extrato/i.test(f2TxtMsg(m))).map(T)); if (!t || Date.now() - t > 3 * 864e5) return 0;
  if (P && (+P.tSim > t || +P.tLink > t || P.link)) return 0; if (await aumLe(env, fone)) return 0;
  if (nos.some(m => T(m) > t && /Valor na conta|Novo Cr[ée]dito|Valor liberado|cai na (sua )?conta|parcela de R\$|\d+x de \*?R\$|https?:\/\/(facta\.ly|web\.c6consig\.com\.br|dcy\.app)\//i.test(f2TxtMsg(m)))) return 0; return t; } catch (e) { return 0; } }
const AUM_TX827 = nm =>"""
A2="try { await kvPut1438(env, k, String(Date.now()), { expirationTtl: 86400 }); } catch (e) {}\n  try { if (await f2Db(env)) { const cpf9 = so2(x.cpf)"
B2="try { await kvPut1438(env, k, String(Date.now()), { expirationTtl: 86400 }); } catch (e) {} try { await kvPut1438(env, 'ext964_' + f13(x.fone), String(Date.now()), { expirationTtl: 3 * 86400 }); } catch (e) {}\n  try { if (await f2Db(env)) { const cpf9 = so2(x.cpf)"
A3="      if (acao === 'toqueLink') { let PL = null;"
B3="""      if (acao === 'toque' && await ext964(env, r.fone, ms, await f2Pega(env, r.fone))) { const p964 = S.prox; S[p964] = ag; delete S.prox; await grava(ag); if (modo === '1') { try { await chamaClaude(env, ag, r.fone, nmC9, String(c._id), 'FALTA O EXTRATO (B964): a nuvem pediu o EXTRATO DE EMPRÉSTIMO para calcular o aumento e o cliente ainda não mandou. Ele NÃO recebeu simulação: não falar em simulação nem pedir SIM. Mandar 1 mensagem curta ajudando a tirar o extrato no Meu INSS (passo a passo de sempre). Não prometer valor. Não mandar nada se já foi atendido, recusou ou adiou.', '', 'Zap Responder'); } catch (e) {} } try { await log(env, 'zel', r.fone.slice(-4) + ' toque da simulação NÃO sai: só recebeu o pedido do extrato → agente chamado para ajudar (B964, ' + p964 + ')'); await cntMais(env, 'b964_ext'); } catch (e) {} return 1; }   /* B964 */
      if (acao === 'toqueLink') { let PL = null;"""
A4="const F = fupmFase(ms, ag); if (['hoje', 'encerrada', 'sair', 'semcliente'].includes(F.f))"
B4="const F = fupmFase(ms, ag); if (F.f === 'sim' && await ext964(env, fone, ms, P)) { F.f = 'outra'; try { await cntMais(env, 'b964_ext'); } catch (e) {} }   /* B964: sem simulação → o agente faz o chamado */ if (['hoje', 'encerrada', 'sair', 'semcliente'].includes(F.f))"
T=[[A1,B1],[A2,B2],[A3,B3],[A4,B4]]
for a,b in T:
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
open(W,'w',encoding='utf-8',newline='').write(s)
json.dump(T,open('tools/deploy/publicar/b964.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
