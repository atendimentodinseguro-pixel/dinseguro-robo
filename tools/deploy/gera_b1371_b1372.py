# gera os trechos da B1371 e da B1372 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
t("/* a ficha do cliente com o banco certo nos contratos vendidos: vale para a oferta, a simulação e a digitação */",
"""/* B1371 (engenheiro 30/12, falhas 6214 e 6216, final 5404): o extrato do dia mostrava os dois contratos ativos no 753 (NBC) e excluídos da Facta "por troca de titularidade", e a troca foi digitada com a Facta de origem. A B1215 só aprendia quem comprou depois que a câmara devolvia. Agora o extrato também ensina: mesmo número excluído num banco por troca de titularidade e ativo em outro → fica guardado como na B1215 e vale para a oferta, a simulação e a digitação. B1371 = 0 desliga; contador b1371_extrato */
async function cedExt1371(env, R) { if (String((env && env.B1371) || '1') === '0' || !b1215On(env) || !env.DB || !R || !R.ok) return 0; const n = v => +String(v || '').replace(/\\D/g, '') || 0, dia = x => { const m = /(\\d{2})\\/(\\d{2})\\/(\\d{2,4})/.exec(String((x && x.excl) || '')); return m ? +((m[3].length === 2 ? '20' + m[3] : m[3]) + m[2] + m[1]) : 0; }; let q = 0; for (const c of (R.ctr || [])) { const k = portCtK(c && c.contrato), para = n(c && c.banco); if (!k || !para) continue; const x = (R.excl || []).filter(e => e && portCtK(e.contrato) === k && n(e.banco) && n(e.banco) !== para && /trocadeti/i.test(String(e.por || '').replace(/\\s+/g, ''))).sort((a, b) => dia(b) - dia(a))[0]; if (!x) continue; q += await cedPoe1215(env, { number: c.contrato, origin_bank_code: x.banco }, { cod: para, nome: nome1215(para) }); } if (q) { try { await cntMais(env, 'b1371_extrato', q); } catch (e) {} } return q; }
/* a ficha do cliente com o banco certo nos contratos vendidos: vale para a oferta, a simulação e a digitação */""")
t("try { await guarda968(env, ref.fone, R, A.t); } catch (e) {}   /* B968 */",
"try { await guarda968(env, ref.fone, R, A.t); } catch (e) {}   /* B968 */ try { await cedExt1371(env, R); } catch (e) {}   /* B1371 */")
t("b1178: b1178On(env), b1056:", "b1178: b1178On(env), b1372: b1178On(env) && String(env.B1372 || '1') !== '0', b1056:")
t("não está mais entre os ativos do extrato do cliente → fora da oferta (B947)'); continue; }",
"""não está mais entre os ativos do extrato do cliente → fora da oferta (B947)'); continue; } if (D.b1372 && !e47 && EX47 && EX47.__todos && !inss1178(EX47, c)) { R.avisos.push('contrato ' + c.contrato + ': este número não está entre os ativos do extrato do cliente (a parcela de R$ ' + portBrl(c.parcela) + ' é de outro contrato) → fora da oferta (B1372)'); if (D.cnt947) { try { await D.cnt947('b1372_fora'); } catch (e) {} } continue; }   /* B1372 (engenheiro 30/12, falha 6220, final 2427): contrato já trocado, com o novo de mesma parcela, passava pela B947 e entrava na oferta; a digitação já o recusava pela B1178. B1372 = 0 desliga; contador b1372_fora */""")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
