# Gera tools/deploy/publicar/b963.json e aplica em nuvem/worker.js. uso: python3 tools/deploy/gera_b963.py
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8',newline='').read()
A="if (nos) continue; const P9 = await f2Pega(env, fo);"
B=r"""if (nos) continue; /* B963 (engenheiro 26/12, falha 4262): a conversa da promessa foi encerrada pelo bot e o cliente já tinha sido respondido na conversa NOVA; o agente era chamado para a encerrada. Agora olha também a conversa aberta: respondido lá → não chama; não respondido → chama na conversa aberta. Sem outra conversa ou leitura com erro = fica como era. B963 = 0 desliga; contador b963_outra */ let cv963 = j.conv; if (String(env.B963 || '1') !== '0') { try { const y = await nvConv(env, fo), yi = String((y && y._id) || ''); if (yi && yi !== String(j.conv) && !y.isFechado) { const g3 = await zrGet(env, '/api/v2/conversations/' + yi + '/messages'); if (g3 && g3.http === 200 && g3.j) { cv963 = yi; if ((g3.j.messages || []).some(m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(m.autor) && !fluxoBot623(env, m) && (Date.parse(m.createdAt) || 0) > +j.t + 2000 && !/estou vendo|um instante|te respondo|Recebi sua|Vi sua|s[óo] um minutinho|em instantes/i.test(f2TxtMsg(m)))) { await cntMais(env, 'b963_outra'); await log(env, 'f2', fo.slice(-4) + ' B963: promessa do valor já respondida na conversa nova do cliente → agente não chamado'); continue; } } } } catch (e) { cv963 = j.conv; } } const P9 = await f2Pega(env, fo);"""
C="await chamaClaude(env, ag, fo, j.nome || '', j.conv, 'PROMETEMOS O VALOR E NÃO SAIU (B598)"
T=[[A,B],[C,C.replace("j.conv","cv963")]]
for a,b in T:
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
open(W,'w',encoding='utf-8',newline='').write(s)
json.dump(T,open('tools/deploy/publicar/b963.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
