# gera os trechos da B1375 e da B1377 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
# B1375
t("async function cltDoInss(env, x) {\n",
"""/* B1375 (engenheiro 30/12, falha 6233, final 9993): "Sou professora aposentada estado Minas Gerais" e, sem benefício do INSS, a nuvem pôs a cliente na consulta do CLT. Pela regra B135, servidor não passa por simulação: retorno curto + 07 + fecha, que é o caminho de sempre do 'não localizado'. Só vale a fala dela mesma, das últimas 24 h, sem "não" antes. Não leu a conversa = como antes. B1375 = 0 desliga; contador b1375_serv */
const SERV1375 = /(?<!n[ãa]o\\s)\\bsou\\s+(?:[^\\s.!?]+\\s+){0,3}?(?:servidora?|funcion[áa]ri[oa])\\s+(?:p[úu]blic[oa]|estadual|municipal|federal|(?:d[oae]\\s+)?(?:estado|prefeitura|munic[íi]pio))\\b|(?<!n[ãa]o\\s)(?<!n[ãa]o\\ssou\\s)\\baposentad[oa]\\s+(?:(?:pel[oa]|d[oae]|no|na)\\s+)?(?:estado(?!\\s+civil)|estadual|municipal|prefeitura|munic[íi]pio)\\b/i;
async function serv1375(env, x) { try { if (String((env && env.B1375) || '1') === '0') return false; const ms = await f2Conversa(env, { conv: x.conv || '', sid: x.sid || '' }), ag = Date.now(); if (!Array.isArray(ms) || !ms.some(m => m && !m.isRemoved && m.autor === 'usuario' && ag - (Date.parse(m.createdAt) || 0) < 24 * 3600000 && SERV1375.test(f2TxtMsg(m)))) return false; try { await cntMais(env, 'b1375_serv'); } catch (e) {} await log(env, 'f1', String(x.fone).slice(-4) + ' B1375: disse que é servidor público e não tem benefício do INSS → sem consulta CLT, segue para o 07 (B135)'); return true; } catch (e) { return false; } }
async function cltDoInss(env, x) {
""")
t("não cai no 07 */\n  const C = { fone: f13(x.fone)", "não cai no 07 */\n  if (await serv1375(env, x)) return false;   /* B1375 */\n  const C = { fone: f13(x.fone)")
# B1377
t("/* resposta do cliente durante o pós-pagamento. true = tratou aqui */\n",
"""/* resposta do cliente durante o pós-pagamento. true = tratou aqui */
/* B1377 (engenheiro 30/12, falha 6222, final 6785): "Já tinha caído" não era lido como confirmação (só "caiu") e o agente foi chamado 2 vezes para perguntar de novo. Pergunta ou frase com "não", "nem", "nada", "ainda" ou "se/quando" fica como antes. B1377 = 0 desliga */
const caido1377 = (env, u) => String((env && env.B1377) || '1') !== '0' && /\\b(?:tinha|havia|j[áa])\\s+(?:ca[íi]do|entrado|chegado)\\b/.test(u) && !/\\?|\\bn[ãa]o\\b|\\bnem\\b|\\bnada\\b|\\bainda\\b|\\bse\\b|\\bquando\\b/.test(u);
""")
t("if (n === '1' || /recebi|caiu|chegou|recebido|entrou|", "if (n === '1' || caido1377(env, u) /* B1377 */ || /recebi|caiu|chegou|recebido|entrou|")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
