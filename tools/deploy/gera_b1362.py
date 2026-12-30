# gera os trechos da B1362 e aplica no nuvem/worker.js
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read()
v="if (!semBen && String(env.B863 || '1') !== '0') { let viv863 = '';"
n="""if (String(env.B1362 || '1') !== '0') { const tU = Date.parse(u.createdAt) || 0, n62 = ((g && g.j && g.j.messages) || []).filter(q => q && !q.isRemoved && q.autor === 'comentario' && (Date.parse(q.createdAt) || 0) > tU - 60000 && /AGENTE NUVEM/.test(f2TxtMsg(q))).sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))[0]; if (n62 && /(?:^|[^\\p{L}])N[ÃA]O (?:FECHAR|ENCERRAR)(?!\\p{L})/iu.test(f2TxtMsg(n62))) { await kvPut1438(env, 'agdesf_' + cv, String(ag), { expirationTtl: 3600 }); await log(env, 'f2', String(r.fone).slice(-4) + ' B1362: a mensagem fala em ' + (semBen ? 'benefício não encontrado' : 'margem usada') + ', mas a nota do agente diz NÃO fechar → conversa fica aberta, sem etiqueta de encerramento e sem 00 T'); try { await cntMais(env, 'b1362_aberta'); } catch (e) {} continue; } }   /* B1362 (engenheiro 30/12, final 0190): o agente explicou que a margem de hoje está toda usada, prometeu a conta do aumento e escreveu NÃO fechar na nota; 4 min depois a nuvem leu 'sem margem', pôs 01 I e 00 T e encerrou. Vale a nota do agente escrita junto com a mensagem ou depois dela. B1362 = 0 desliga */ """+v
assert s.count(v)==1; s=s.replace(v,n)
json.dump([[v,n]],open(os.environ.get('SAIDA','tools/deploy/publicar/b1362.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
