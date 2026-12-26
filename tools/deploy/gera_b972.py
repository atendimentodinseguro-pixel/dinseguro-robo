# Gera tools/deploy/publicar/b972.json e aplica em nuvem/worker.js. uso: python3 tools/deploy/gera_b972.py
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8',newline='').read()
A1="/* cada proposta no banco: 'ass' assinada (New Corban ou esteira do C6)"
B1=r"""/* B972 (engenheiro 26/12, falhas 4310 e 4311): a B947 (extrato manda na troca) só via a assinatura do C6 pela esteira do Autorizador, lida pelo robô do Chrome. Com o computador parado, a leitura das 03:30 dizia 'AGUARDA SELFIE' e uma troca assinada às 06:50 e aprovada foi tratada como não assinada: podia ir para o cancelamento. Agora vale também o New Corban: refin da portabilidade do C6 com o link já emitido e fora de PENDENTE = assinou (mesmo critério da régua da portabilidade, B611/B971). B972 = 0 desliga; contador b972_ass */
const assNc972 = (env, p) => { try { if (String((env && env.B972) || '1') === '0' || !p) return false; const q = p.proposal || {}, br = p.bank_reference || {}, bs = String(br.bank_status || '').trim(); return +((q.product || {}).id) === 9 && /\bc6\b/i.test(String((q.bank || {}).name || '')) && !!String(br.formalization_link || '').trim() && !!bs && !/PENDENTE|REPROV|CANCEL|RECUS/i.test(bs + ' ' + String(br.bank_status_description || '')); } catch (e) { return false; } };
/* cada proposta no banco: 'ass' assinada (New Corban ou esteira do C6)"""
A2="est.includes(n) || f2AssDe([p], [n]) ? 'ass' : 'viva'; } return S; }"
B2="est.includes(n) || f2AssDe([p], [n]) ? 'ass' : assNc972(env, p) ? 'ass' : 'viva'; if (S[n] === 'ass' && !est.includes(n) && assNc972(env, p)) { try { await cntMais(env, 'b972_ass'); } catch (e) {} } } return S; }   /* B972 */"
T=[[A1,B1],[A2,B2]]
for a,b in T:
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
open(W,'w',encoding='utf-8',newline='').write(s)
json.dump(T,open('tools/deploy/publicar/b972.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
