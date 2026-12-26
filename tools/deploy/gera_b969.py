# Gera tools/deploy/publicar/b969.json e aplica em nuvem/worker.js. uso: python3 tools/deploy/gera_b969.py
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8',newline='').read()
A1="const ex = (R.excl || []).filter(x => so.some(c => bate(x, c))); if (!ex.length) return; const vivos ="
B1="const at969 = String((env && env.B969) || '1') === '0' ? [] : ((R.tab || {}).emprestimos || []).filter(e => e && /^\\s*(ativo|suspenso)/i.test(String(e.sit || ''))); const n969 = v => String(v || '').replace(/\\D/g, '').replace(/^0+/, ''); const ex9 = (R.excl || []).filter(x => so.some(c => bate(x, c))); const ex = ex9.filter(x => !n969(x.contrato) || !at969.some(e => n969(e.contrato) === n969(x.contrato))); if (ex.length < ex9.length) { try { await cntMais(env, 'b969_cedido'); await log(env, 'f2', String(ref.fone).slice(-4) + ' B969 EXTRATO: contrato da troca aparece excluído, mas o mesmo número está ativo em outro banco (cessão) → a troca segue'); } catch (e) {} }   /* B969 (engenheiro 26/12): contrato cedido a outro banco com o mesmo número sai em 'excluídos' na linha antiga e segue ativo no banco novo; a guarda B657 parava a troca que a cliente tinha aceitado. B969 = 0 desliga */ if (!ex.length) return; const vivos ="
T=[[A1,B1]]
for a,b in T:
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
open(W,'w',encoding='utf-8',newline='').write(s)
json.dump(T,open('tools/deploy/publicar/b969.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
