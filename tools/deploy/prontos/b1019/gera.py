import json,sys
S=open('/home/claude/dinseguro-robo/nuvem/worker.js',encoding='utf-8',newline='').read()
P=[]
def r(v,n):
    assert S.count(v)==1,(S.count(v),v[:90]); P.append([v,n])
v="/* B799 — refaz fora do C6 a troca que o C6 reprovou (ver portLinks)."
r(v,"""/* B1019 (Stefany 25/12 14:18 e 26/12 22:31 'sem comissão e Não Me Perturbe, só o Quali por enquanto, já deveria ter padronizado para refazer automático'; caso real de 26/12, final 9808): a troca do C6 que caía em SEM COMISSAO (Não Me Perturbe) só parava e chamava o agente (B973). Agora a nuvem refaz sozinha, uma vez, SÓ no Quali, que não consulta o cadastro, e o link novo sai pelo caminho de sempre. O cadastro é do CPF: se as outras trocas do mesmo pedido também são do C6 e estão sem link, vão juntas. O Quali não faz (invalidez, contrato que não compra, taxa) → o agente é chamado como antes, já com o motivo do Quali. Troca com link de outro banco no mesmo pedido = como era (agente). B1019 = 0 desliga; contadores b1019_refaz, b1019_naofaz */
const b1019On = env => String(env.B1019 || '1') !== '0';
async function redo1019(D, job, p, ag) { if (!D.b1019 || job.foraC6 || ag - (+job.r1019 || 0) < 12 * 3600000) return 0; const v = (job.ops || []).filter(o => o && !o.erro && !p.includes(o)); if (v.some(o => o.link || !/C6/i.test(String(o.banco || '')))) return 0; const L = p.concat(v); if (L.some(o => o.comMargem || o.comAum)) return 0; const cs = [...new Set(L.flatMap(o => (o.contratos || []).map(String)))].filter(c => c && c !== 'NOVO' && c !== 'AUMENTO'); if (!cs.length) return 0; if (D.sair1019 && await D.sair1019(job.foneP || job.fone).catch(() => false)) return 0;   /* etiqueta SAIR não recebe link: só a Stefany libera */
  job.np1019 = { contratos: cs, propostas: [...new Set(L.flatMap(o => (o.propostas || []).map(String)).filter(Boolean))] }; job.r1019 = ag; job.soQ1019 = ag; job.so = cs.slice(0, 26); job.foraC6 = 1; job.semC6 = 1; job.ops = []; job.estado = 'extrato'; job.tExtrato = ag; job.extratoOk = 1; job.enviados = 0; job.textos = []; for (const k of ['erro', 'tEnviou', 'v775', 'pacote', 'foraSo', 'b532', 'mot1019']) delete job[k]; await D.jobPoe(job);
  const tx = 'TROCA DO C6 SEM COMISSÃO (NÃO ME PERTURBE) → QUALI (B1019): a troca do(s) contrato(s) ' + cs.join(', ') + ' (C6 ' + job.np1019.propostas.join(', ') + ') não terá link. A nuvem está REFAZENDO agora no Quali, que não consulta esse cadastro; o link novo sai sozinho para o cliente. Não mande a mensagem do Não Me Perturbe e não peça TROCA de novo. Se o Quali não fizer, você é chamado com o motivo. A proposta do C6 não se cancela.';
  try { if (D.notaFone) await D.notaFone(job.foneP || job.fone, tx); } catch (e) {} try { if (D.conta948) await D.conta948('b1019_refaz'); } catch (e) {} try { await D.log('PORT …' + String(job.cpf).slice(-4) + ': ' + tx.slice(0, 260)); } catch (e) {} return 1; }
/* o Quali também não fez → agente, com o motivo; o C6 volta a valer para uma troca nova (o cliente pode tirar o cadastro) */
async function nao1019(D, job) { if (!D.b1019 || job.estado !== 'erro' || !+job.soQ1019 || !job.np1019 || !D.np973) return 0; const q = job.np1019; job.mot1019 = String(((job.ops || []).length ? job.erro : '') || (job.foraSo || []).map(x => x.motivo).filter(Boolean).join(' · ') || (job.recusas || []).map(x => x.banco + ': ' + x.motivo).join(' · ') || job.erro || 'sem oferta').slice(0, 260); delete job.soQ1019; delete job.foraC6; job.semC6 = 0; await D.jobPoe(job); try { await D.np973(job, [q]); } catch (e) {} try { if (D.conta948) await D.conta948('b1019_naofaz'); } catch (e) {} return 1; }
"""+v)
v="{ bancos: Object.keys(PORT_BANCOS).filter(b => b !== 'C6') } : {}));   /* B754: foraC6"
r(v,"{ bancos: Object.keys(PORT_BANCOS).filter(b => b !== 'C6') } : {}, D.b1019 && +job.soQ1019 ? { bancos: ['QUALIBANK'] } : {}));   /* B1019 */   /* B754: foraC6")
v="const p973 = D.np973 ? job.ops.filter(o => o && o.np973 && !o.av973) : []; if (p973.length) {"
r(v,"const p973 = D.np973 ? job.ops.filter(o => o && o.np973 && !o.av973) : []; if (p973.length && await redo1019(D, job, p973, ag)) { n++; continue; }   /* B1019 */ if (p973.length) {")
v="      await D.jobPoe(job); n++;   /* 13/12 01:10"
r(v,"      if (await nao1019(D, job)) { n++; continue; }   /* B1019 */\n"+v)
v="Avise o cliente AGORA: outro banco nosso compra este contrato mesmo com o cadastro (Quali) → refaça por ele; nenhum compra → mensagem padrão"
r(v,"Avise o cliente AGORA: ' + (job.mot1019 ? 'a nuvem já tentou refazer no Quali e não deu (' + job.mot1019 + '). O motivo tem conserto (dado, conta, extrato) → conserte e peça a TROCA de novo; não tem → mensagem padrão' : 'outro banco nosso compra este contrato mesmo com o cadastro (Quali) → refaça por ele; nenhum compra → mensagem padrão') + '")
v="b799: String(env.B799 || '1') !== '0',"
r(v,v+" b1019: b1019On(env), sair1019: f => sair1013(env, f),")
out=S
for a,b in P: out=out.replace(a,b)
open('/tmp/b1019/worker.js','w',encoding='utf-8',newline='').write(out)
json.dump(P,open('/tmp/b1019/b1019.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(S),len(out))
