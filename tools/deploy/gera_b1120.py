# gera os trechos da B1120 (conserto, 28/12): quem recebeu a oferta da B1099 e responde pelo link não espera o bot
import json,sys
A=sys.argv[1] if len(sys.argv)>1 else 'nuvem/worker.js'; O=sys.argv[2] if len(sys.argv)>2 else '/tmp/b1120'
S=open(A,encoding='utf-8',newline='').read(); P=[]
def t(v,n):
    assert S.count(v)==1,(S.count(v),v[:120]); P.append([v,n])
t("async function primeiro627(env, ev, fone, conv) {","""/* B1120 (28/12, final 4372, 1º aceite da B1099): o SIM do link abre conversa NOVA no Zap; a espera do bot (B627) engoliu o "SIM" e o "vamos lá", e 4 min depois a nuvem pediu o CPF de quem já tinha aceitado. Telefone com a oferta da B1099 aberta não espera o bot: a mensagem segue na hora para o aumento (SIM digita, outra coisa chama o agente). Não leu o registro = como antes. B1120 = 0 desliga; contador b1120_link */
async function link1120(env, fone) { try { if (String((env && env.B1120) || '1') === '0' || !aumLigado(env, fone) || !(await aumDb(env))) return false; const A = await aumLe(env, fone); return !!(A && A.st === 'oferta' && A.v1099 && A.v1099.st === 'fila' && Date.now() - (+A.tOf || 0) < 5 * 86400000); } catch (e) { return false; } }
async function primeiro627(env, ev, fone, conv) {""")
t("const marca = async () => { try { await kvPut1438(env, kN, String(Date.now()), { expirationTtl: 3 * 86400 }); } catch (e) {} };\n","const marca = async () => { try { await kvPut1438(env, kN, String(Date.now()), { expirationTtl: 3 * 86400 }); } catch (e) {} };\n    if (await link1120(env, fone)) { await marca(); try { await kvDel1438(env, 'b627w:' + fone); } catch (e) {} try { await cntMais(env, 'b1120_link'); } catch (e) {} return false; }   /* B1120 */\n")
W=S
for v,n in P: W=W.replace(v,n)
json.dump(P,open(O+'/b1120.json','w'),ensure_ascii=False,indent=1); open(O+'/worker.js','w',encoding='utf-8',newline='').write(W); print(len(P),'trechos',len(S),'->',len(W))
