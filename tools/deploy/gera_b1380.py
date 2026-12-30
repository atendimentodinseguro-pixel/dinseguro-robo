# gera os trechos da B1380 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
t("async function ext964(env, fone, ms, P) {",
r"""/* B1380 (engenheiro 30/12, falha 6239, final 0574): o agente já tinha dispensado o extrato em nota ('⛔ NUVEM: não cobrar o extrato', a base estava no extrato antigo) e, horas depois, o zelador o chamou com 'FALTA O EXTRATO… ajudar a tirar'. Nota do agente depois do pedido e da última fala do cliente = o chamado diz que o extrato está dispensado e manda seguir a nota. 'agora', 'hoje', 'antes de', 'até' e 'enquanto' não dispensam. B1380 = 0 desliga; contador b1380_disp */
function disp1380(env, ms, t0) { try { if (String((env && env.B1380) || '1') === '0' || !(+t0 > 0)) return 0; const T = m => Date.parse(m && m.createdAt) || 0, L = (ms || []).filter(m => m && !m.isRemoved), u = Math.max(+t0, ...L.filter(m => m.autor === 'usuario').map(T)); return Math.max(0, ...L.filter(m => m.autor === 'comentario' && T(m) > u && /AGENTE NUVEM/.test(f2TxtMsg(m)) && f2TxtMsg(m).split('\n').some(ln => { const i = ln.search(/⛔\s*NUVEM\b[^:\n]{0,24}:/i); if (i < 0) return false; const x = /\bn[ãa]o\s+(?:cobrar|pedir)\s+(?:de novo\s+)?(?:o\s+|outro\s+|novo\s+)?extrato\b([^,;.\n]*)/i.exec(ln.slice(i)); return !!x && !/\b(?:agora|hoje|antes|at[ée]|enquanto)(?![a-zà-ú])/i.test(x[1]); })).map(T)); } catch (e) { return 0; } }
async function ext964(env, fone, ms, P) {""")
t("if (acao === 'toque' && await ext964(env, r.fone, ms, await f2Pega(env, r.fone))) { const p964 = S.prox;",
  "const t964 = acao === 'toque' ? await ext964(env, r.fone, ms, await f2Pega(env, r.fone)) : 0; if (t964) { const d1380 = disp1380(env, ms, t964); if (d1380) { try { await cntMais(env, 'b1380_disp'); } catch (e) {} } const p964 = S.prox;")
t("await extrVeio1007(env, r.fone) ? 'EXTRATO JÁ RECEBIDO",
  "d1380 ? 'EXTRATO DISPENSADO, FALTA A RESPOSTA DO CLIENTE (B1380): a nuvem tinha pedido o EXTRATO DE EMPRÉSTIMO, mas a nota do agente das ' + hm2(d1380) + ' já dispensou. NÃO pedir nem cobrar o extrato. Siga o próximo passo dessa nota. Não mandar nada se já foi atendido, recusou, adiou ou se a nota manda esperar.' : await extrVeio1007(env, r.fone) ? 'EXTRATO JÁ RECEBIDO")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
