# gera os trechos da B1381 e da B1382 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
t("async function concl1295(env, it) {",
r"""/* B1381 (engenheiro 30/12, falha 6245, final 4208): a leitura do C6 tinha 33 min, passou do prazo de 30 da B1295 e o agente foi chamado de novo para escolher documento com a formalização CONCLUÍDO. Agora, leitura de 30 min a 6 h que mostra CONCLUÍDO e nada pedindo documento só vale se o New Corban, lido na hora, também não pede documento. Dúvida ou erro = como antes. B1381 = 0 desliga; contador b1381_velha */ async function velha1381(env, it, E, e) { try { if (String((env && env.B1381) || '1') === '0' || Date.now() - (+E.tl || +E.t || 0) > 6 * 3600000) return false; if (!/^\s*(AND|PEN)\b/i.test(String(e.s || '')) || !/CONCLU/i.test(String(e.f || '')) || PEDE945.test(c6Txt(e))) return false; if ((await docResolvido(env, it)) !== true) return false; await cntMais(env, 'b1381_velha'); return true; } catch (e2) { return false; } } async function concl1295(env, it) {""")
t("if (!e || Date.now() - (+E.tl || +E.t || 0) > 30 * 60000) return false; return /^\\s*(AND|PEN)\\b/i.test(String(e.s || '')) && /CONCLU/i",
  "if (e && Date.now() - (+E.tl || +E.t || 0) > 30 * 60000) return await velha1381(env, it, E, e); if (!e) return false; return /^\\s*(AND|PEN)\\b/i.test(String(e.s || '')) && /CONCLU/i")
t("async function etqSombra(env, fone, texto) {",
r"""/* B1382 (engenheiro 30/12, falha 6243, final 3120): o crédito foi pago às 18:00 e o cliente confirmou, mas a /W40 foi barrada como 'avaliação sem pago': a ncTem1559 devolve UMA proposta do CPF (a primeira viva, que podia ser a troca em andamento) e pula o aumento. Agora, se ela não disser pago, a nuvem procura no New Corban qualquer proposta PAGA do mesmo CPF, no mesmo prazo (F2_59_PAGO, 20 dias). Erro ou nada pago = barra como antes. B1382 = 0 desliga; contador b1382_pago */
async function pago1382(env, cpf) { try { if (String((env && env.B1382) || '1') === '0') return false; const lim = x => String(x || '').replace(/\D/g, '').replace(/^0+/, ''), c = lim(cpf); if (c.length < 8) return false; const r = await ncReq2(env, 'GET', '/proposals?search=' + c + '&search_type=cpf&per_page=30'), ms = Math.max(1, Math.min(90, +(env.F2_59_PAGO || 20))) * 864e5; const ok = ((r && r.data) || []).some(x => { const t = Date.parse(String(((x || {}).dates || {}).payment_date || '').replace(' ', 'T')) || 0; return !!x && x.stage === 'paid' && lim((x.customer || {}).cpf) === c && t > 0 && Date.now() - t <= ms; }); if (ok) await cntMais(env, 'b1382_pago'); return ok; } catch (e) { return false; } }
async function etqSombra(env, fone, texto) {""")
t("pago = / paid$/.test(String(n || '')); } } catch (e) {} if (pago) { try { await etqMarca(env, fone, ['G'], ['T'],",
  "pago = / paid$/.test(String(n || '')); if (!pago) pago = await pago1382(env, P.cpf); } } catch (e) {} if (pago) { try { await etqMarca(env, fone, ['G'], ['T'],")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
