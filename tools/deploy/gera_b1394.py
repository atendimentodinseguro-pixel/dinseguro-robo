# B1394 (de quem é a autorização da troca) e B1395 (posse do cliente num comando só). Gera tools/deploy/publicar/b1394.json e aplica no worker.
import json
P='nuvem/worker.js'; s=open(P,encoding='utf-8').read(); T=[]
def troca(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); T.append([v,n])
troca("const ela1161 = (o, t) => /^(nota|zj|mao)$/.test(o) && !SE952.test(t) && (",
"""/* B1394 (engenheiro 30/12, falha 6295, final 5404): 'STEFANY: PENDENTE — autorizar digitar de novo as duas trocas… e dizer o que fazer com as 4 propostas sem assinatura' voltava ao agente como 'não é da Stefany', e ele não pode decidir: com outra troca viva do mesmo contrato a regra é pendência dela (B1215). Só vale para nota que começa com AUTORIZAR, fala de troca ou portabilidade e cita proposta sem assinatura ou aberta. B1394 = 0 desliga */
const aut1394 = t => String(((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1394 || '1') !== '0' && /^\\W*(?:PENDENTE\\W+)?AUTORIZAR\\b/.test(t) && /\\bTROCAS?\\b|\\bPORTABILIDADES?\\b/.test(t) && /\\bSEM ASSINATURA\\b|\\b(?:PROPOSTAS?|TROCAS?) (?:JA )?(?:ABERTAS?|VIVAS?)\\b/.test(t);
const ela1161 = (o, t) => /^(nota|zj|mao)$/.test(o) && !SE952.test(t) && (aut1394(t) || """)
troca("await env.DB.prepare('UPDATE agp SET tc = ?2, n = n + 1, cli = ?3 WHERE id = ?1').bind(id, ag, JSON.stringify([String(it.fone)])).run(); await agMarca(",
"""if (!(await pega1395(env, id, it, ag))) continue; await agMarca(""")
troca("async function agEspera(env, b) {",
"""/* B1395 (engenheiro 30/12, falha 6293, final 8414): duas sessões responderam a mesma cliente com 2 s de diferença. A B1007 conferia quem atende e só depois gravava a posse, em dois comandos; duas entregas juntas passavam as duas. Agora a posse é gravada num comando só, que falha se outra sessão já tem o cliente (os mesmos 6 min): aí a chamada fica guardada como na B1007. true = pode entregar. B1395 = 0 desliga; contador b1395_junto */
async function pega1395(env, id, it, ag) { const f = String(it.fone), cli = JSON.stringify([f]), velho = () => env.DB.prepare('UPDATE agp SET tc = ?2, n = n + 1, cli = ?3 WHERE id = ?1').bind(id, ag, cli).run(); if (!b1007On(env) || String((env && env.B1395) || '1') === '0') { await velho(); return true; }
  const u = await env.DB.prepare('UPDATE agp SET tc = ?2, n = n + 1, cli = ?3 WHERE id = ?1 AND NOT EXISTS (SELECT 1 FROM agp o WHERE o.id <> ?1 AND o.tc > ?4 AND instr(o.cli, ?5) > 0)').bind(id, ag, cli, ag - 6 * 60000, '"' + f + '"').run(); if (u && u.meta && +u.meta.changes === 1) return true;
  if (await guarda1007(env, id, it)) { try { await cntMais(env, 'b1395_junto'); } catch (e) {} return false; } await velho(); return true; }   /* não deu para guardar → entrega como antes, para não perder a chamada */
async function agEspera(env, b) {""")
open(P,'w',encoding='utf-8').write(s); json.dump(T,open('tools/deploy/publicar/b1394.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
