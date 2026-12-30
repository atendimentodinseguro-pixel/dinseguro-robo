# gera os trechos da B1355 e da B1356 e aplica no nuvem/worker.js
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read()
def faz(arq, tr):
    global s
    for v,n in tr:
        assert s.count(v)==1,(arq,s.count(v),v[:80]); s=s.replace(v,n)
    json.dump(tr,open('tools/deploy/publicar/'+arq,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
faz('b1355.json',[
 ["if (+parcPed > 0) { P.pPed = +parcPed; if (+parcPed < par0 * 0.97) {",
  "if (+parcPed > 0) { P.pPed = +parcPed; if (+parcPed < (String((env && env.B1355) || '1') === '0' ? par0 * 0.97 : par0 - 0.009)) { /* B1355 (engenheiro 30/12, falha 6121, final 4196): pedido SIMULAR PARCELA 552,28 com a máxima de 567,34 saiu com 567,34, porque parcela até 3% abaixo da máxima era tratada como a máxima. Agora toda parcela pedida abaixo da máxima vale como foi pedida e é conferida no banco. B1355 = 0 desliga */"],
])
faz('b1356.json',[
 ["async function troca644(env, P, fone, txt, porque) {",
  r"""/* B1356 (engenheiro 30/12, falha 6129, final 3120): cliente com dois benefícios; o pedido TROCA na nota não dizia de qual era o contrato e a nuvem procurava no principal. Agora aceita TROCA <contratos> NB <número inteiro do benefício> (a rota /ag/port já aceitava). O número do benefício não vira contrato. Só o final do benefício (4 números), ou nenhum contrato no pedido, fica como era. B1356 = 0 desliga; contador b1356_nb */
async function troca644(env, P, fone, txt, porque) { let nbP1356 = ''; if (String((env && env.B1356) || '1') !== '0') { const m = String(txt || '').match(/\b(?:NB|N[ºo°]?\s*DO\s+BENEF[IÍ]CIO|BENEF[IÍ]CIO)\b\s*[:=]?\s*(\d[\d.\-]*)/i), nb = m ? m[1].replace(/\D/g, '').replace(/^0+/, '') : '', tx = m ? String(txt).replace(m[0], ' ') : ''; if (nb.length >= 8 && nb.length <= 10 && /\d{6,}/.test(tx)) { nbP1356 = nb; txt = tx; } }"""],
 ["  const amp = !!(pj && pj.fone && !/^(novo|previa|sem_previa|fim|erro|cancelado|recusou)$/.test(est));",
  "  if (nbP1356) { nb690 = nbP1356; cs690 = cs; try { await cntMais(env, 'b1356_nb'); } catch (e) {} }   /* B1356 */\n  const amp = !!(pj && pj.fone && !/^(novo|previa|sem_previa|fim|erro|cancelado|recusou)$/.test(est));"],
])
open(W,'w',encoding='utf-8').write(s)
