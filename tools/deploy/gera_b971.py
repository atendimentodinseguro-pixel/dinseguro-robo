# Gera tools/deploy/publicar/b971.json e aplica em nuvem/worker.js. uso: python3 tools/deploy/gera_b971.py
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8',newline='').read()
A1="/* B964 (engenheiro 26/12, falha 4268): quem só recebeu"
B1=r"""/* B971 (engenheiro 26/12): (1) falha 4314: cliente com a etiqueta 00 K (quer cancelar) não entra no follow-up da manhã, nem para chamar o agente; o Zap já segurava a mensagem (B773), mas o agente era chamado. (2) falhas 4309 e 4315: a pendência NOSSA anotada (B967) valia 12 h, e a nota da manhã da véspera já não segurava o toque 'ainda tem interesse na simulação?' de quem tinha aceitado ou assinado; agora vale 36 h. (3) falha 4323: conversa que o agente fechou com 'DESFECHO: … sem margem/sem oferta/nenhum banco … conversa fechada', sem fala do cliente depois, conta como encerrada no follow-up da manhã. (4) falhas 4290, 4291 e 4294: troca do C6 recém-digitada, com o refin ainda em 'ANDAMENTO · ANALISE CREDITO' e SEM o link de assinatura, era lida como assinada: o card ia para 'Assinou - banco analisando' e a régua começava. Sem link não há assinatura: nas primeiras 24 h espera o link. B971 = 0 desliga; contadores b971_00k, b971_desfecho, b971_semlink */
const b971On = env => String((env && env.B971) || '1') !== '0';
const desf971 = (env, ms, tU) => { try { return b971On(env) && (ms || []).some(m => m && !m.isRemoved && m.autor === 'comentario' && (Date.parse(m.createdAt) || 0) > (+tU || 0) && /^[^\n]*AGENTE NUVEM[^\n]{0,20}DESFECHO\s*:[^\n]*(?:sem margem|sem oferta|nenhum banco)[^\n]*conversa fechada/i.test(f2TxtMsg(m))); } catch (e) { return false; } };
const semLink971 = (env, rf, ag) => { try { const br = (rf && rf.bank_reference) || {}; if (!b971On(env) || !('formalization_link' in br) || String(br.formalization_link || '').trim()) return false; const t = Date.parse(String((rf.dates || {}).created_at || '').replace(' ', 'T') + '-03:00') || 0; return t > 0 && ag - t < 24 * 3600000; } catch (e) { return false; } };
/* B964 (engenheiro 26/12, falha 4268): quem só recebeu"""
A2="const pend967 = (env, ms, ag) => { try { if (!b967On(env)) return 0; const T = m => Date.parse(m && m.createdAt) || 0, L = (ms || []).filter(m => m && !m.isRemoved), u = Math.max(0, ...L.filter(m => !['system', 'comentario'].includes(m.autor)).map(T)); return Math.max(0, ...L.filter(m => m.autor === 'comentario' && T(m) > u && ag - T(m) < 12 * 3600000"
B2=A2.replace('ag - T(m) < 12 *','ag - T(m) < (b971On(env) ? 36 : 12) *')
A3="try { if (await naoMexe(env, fone)) { res(fone, 'não mexer'); continue; }\n      let P = null;"
B3="try { if (await naoMexe(env, fone)) { res(fone, 'não mexer'); continue; } if (!bm && b971On(env) && String(env.B773 || '1') !== '0' && await cancel773(env, fone)) { res(fone, 'etiqueta 00 K (quer cancelar)'); try { await cntMais(env, 'b971_00k'); } catch (e) {} await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: não sai, o cliente pediu cancelamento (etiqueta 00 K) (B971)'); continue; }\n      let P = null;"
A4="const F = fupmFase(ms, ag); if (F.f === 'sim' && await ext964("
B4="const F = fupmFase(ms, ag); if (['sim', 'outra'].includes(F.f) && desf971(env, ms, F.tU)) { F.f = 'encerrada'; try { await cntMais(env, 'b971_desfecho'); } catch (e) {} await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: não sai, o agente já deu o desfecho e o cliente não escreveu depois (B971)'); }   /* B971 */ if (F.f === 'sim' && await ext964("
A5="REPROV|CANCEL/i.test(String((rf2.bank_reference || {}).bank_status || '')))) continue; c6Ass = 1; }"
B5="REPROV|CANCEL/i.test(String((rf2.bank_reference || {}).bank_status || '')))) continue; if (semLink971(env, rf2, ag)) { try { await cntMais(env, 'b971_semlink'); } catch (e) {} continue; }   /* B971: ainda sem o link → não há assinatura */ c6Ass = 1; }"
T=[[A1,B1],[A2,B2],[A3,B3],[A4,B4],[A5,B5]]
for a,b in T:
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
open(W,'w',encoding='utf-8',newline='').write(s)
json.dump(T,open('tools/deploy/publicar/b971.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
