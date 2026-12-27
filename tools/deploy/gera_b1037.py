# gera os trechos da B1037 (Stefany 27/12 09:14: "a etiqueta de sair não tem mais efeito no atendimento, pode mandar a mensagem e padronizar")
import json,sys
A='/home/claude/dinseguro-robo/nuvem/worker.js' if len(sys.argv)<2 else sys.argv[1]
S=open(A,encoding='utf-8',newline='').read(); P=[]
def t(v,n):
    assert S.count(v)==1,(S.count(v),v[:120]); P.append([v,n])
v="async function sair1013(env, fone) { const L = await etqs980(env, fone); return L.includes(ZEL_ET.sair) || L.includes(ZEL_ET.sair2); }"
t(v,"""/* B1037 (Stefany 27/12 09:14: 'a etiqueta de sair não tem mais efeito no atendimento, pode mandar a mensagem e padronizar'): quem tem a etiqueta SAIR recebe link, lembrete e resposta como qualquer cliente. Só continua calada quando a ÚLTIMA mensagem do cliente é o próprio pedido de parar ('sair', 'não quero receber mensagens'…). Erro de leitura = segue o atendimento. Os disparos não mudam. B1037 = 0 volta como era; contador b1037_segue */
const b1037On = env => String((env && env.B1037) || '1') !== '0';
const PAROU1037 = tx => /^(sair|nao reconheco|parar|pare|stop|cancelar|descadastrar|remover|nao tenho interesse|sem interesse|nao quero( mais)?( receber)?( mais)?( mensage(m|ns))?|nao me mande mais( mensage(m|ns))?|me tire da lista|nao conheco)$/.test(String(tx || '').trim().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().replace(/["'.!]+/g, '').trim());
const sairMs1037 = (env, us) => !b1037On(env) || PAROU1037(us && us.length ? f2TxtMsg(us[us.length - 1]) : '');
async function sairVale1037(env, c) { if (!b1037On(env)) return true; try { const g = await zrGet(env, '/api/v2/conversations/' + c._id + '/messages'); const us = ((g && g.j && g.j.messages) || []).filter(m => m && !m.isRemoved && m.autor === 'usuario').sort((a, b) => (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0)); if (sairMs1037(env, us)) return true; } catch (e) {} try { await cntMais(env, 'b1037_segue'); } catch (e) {} return false; }
async function sair1013(env, fone) { if (b1037On(env)) { try { const c = await nvConv(env, fone); return !!(c && temSair1013(c) && (await sairVale1037(env, c))); } catch (e) { return false; } } const L = await etqs980(env, fone); return L.includes(ZEL_ET.sair) || L.includes(ZEL_ET.sair2); }""")
t("' A do C6 fica, sem cancelar. Contato com a etiqueta SAIR: NÃO digitar nem mandar nada, só a Stefany libera. O banco escreveu: \"'","' A do C6 fica, sem cancelar. ' + (b1037On(env) ? '' : 'Contato com a etiqueta SAIR: NÃO digitar nem mandar nada, só a Stefany libera. ') + 'O banco escreveu: \"'")
t("/* o link está na conversa → a nota do robô é que está errada */ && !et.includes(ZEL_ET.sair) && !et.includes(ZEL_ET.sair2) && !et.includes(ZEL_ET.d)","/* o link está na conversa → a nota do robô é que está errada */ && !((et.includes(ZEL_ET.sair) || et.includes(ZEL_ET.sair2)) && sairMs1037(env, us)) && !et.includes(ZEL_ET.d)")
t("tNotaAg < tU && !et.includes(ZEL_ET.sair) && !et.includes(ZEL_ET.sair2) && !figu953(","tNotaAg < tU && !((et.includes(ZEL_ET.sair) || et.includes(ZEL_ET.sair2)) && sairMs1037(env, us)) && !figu953(")
t("else if ((tem(ZEL_ET.sair) || tem(ZEL_ET.sair2)) && !d01 &&","else if ((tem(ZEL_ET.sair) || tem(ZEL_ET.sair2)) && sairMs1037(env, us) && !d01 &&")
t("if (!b708 && b1013On(env) && temSair1013(c708)) {","if (!b708 && b1013On(env) && temSair1013(c708) && (await sairVale1037(env, c708))) {")
t("return nao('contato com a etiqueta SAIR não recebe link (Stefany 25/12 14:18): só ela libera')","return nao(b1037On(env) ? 'a última mensagem do cliente foi o pedido para parar de receber: não mandei o link' : 'contato com a etiqueta SAIR não recebe link (Stefany 25/12 14:18): só ela libera')")
t("function zjDecide(et, st, L, P) {","function zjDecide(et, st, L, P, on35) {")
t("  if (et.some(e => ZJ_SAIR.includes(e))) return so(","  if (et.some(e => ZJ_SAIR.includes(e)) && !(on35 && L && L.includes('awaiting_formalization'))) return so(")
t("const D = zjDecide(et, st, L, P);","const D = zjDecide(et, st, L, P, b1037On(env));")
t("return 0;   /* etiqueta SAIR não recebe link: só a Stefany libera */","return 0;   /* B1037: só quando a última mensagem do cliente é o pedido para parar */")
W=S
for v,n in P: W=W.replace(v,n)
json.dump(P,open('/tmp/b1037/b1037.json','w'),ensure_ascii=False,indent=1)
open('/tmp/b1037/worker.js','w',encoding='utf-8',newline='').write(W); open('/tmp/b1037/w.mjs','w',encoding='utf-8',newline='').write(W)
print(len(P),'trechos',len(S),'->',len(W))
