# B1317, B1318 e B1319 (engenheiro 30/12, falhas 5888, 5894 e 5891): aplica no repositório e gera os trechos de cada publicação. uso: python3 tools/deploy/gera_b1317.py
import json, os
R = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(R, '../../nuvem/worker.js'); s = open(W, encoding='utf8').read()
T = {
 'b1317': [[
  "if (String((env && env.ZR_ARQ_FUNDO) || '1') === '0') return ''; try { const r = JSON",
  "if (String((env && env.ZR_ARQ_FUNDO) || '1') === '0') return ''; if (String((env && env.B1317) || '1') !== '0') { try { const r9 = JSON.stringify(m || {}).match(/\"(https:\\/\\/[^\"\\\\\\s]+\\/uploads\\/[^\"\\\\]+\\.[a-z0-9]{2,5})\"/i); if (r9) return r9[1].replace(/ /g, '%20'); } catch (e) {} }   /* B1317 (engenheiro 30/12, falha 5888, final 2748): arquivo com ESPAÇO no nome (\"… 1.pdf\") fora do campo url tinha o endereço cortado no espaço, perdia o .pdf e o extrato não era lido. Agora vale o endereço inteiro. B1317 = 0 desliga */ try { const r = JSON"]],
 'b1318': [[
  "&& String(env.AG_AUMOF || '1') !== '0') { if ((!P || !P.cpf) && b867On(env))",
  "&& String(env.AG_AUMOF || '1') !== '0') { const M1318 = await outro1318(env, P, fone, conv); if (M1318) P = M1318;   /* B1318 */ if ((!P || !P.cpf) && b867On(env))"],
 [
  "const b812On = env => String((env && env.B812) || '1') !== '0';\n",
  "/* B1318 (engenheiro 30/12, falhas 5894 e 5682, final 2247): casal no mesmo telefone. A nuvem consultou o CPF dela depois do dele, mas a OFERTA AUMENTO pedida pelo agente usava o pedido dele (CPF que o banco impede). Agora, se a consulta guardada (24 h) é de OUTRO CPF e mais nova que o pedido do telefone, e esse pedido já está parado, a oferta é da pessoa consultada por último. Sai sem os toques que encerram a conversa. B1318 = 0 desliga; contador b1318_outro */\nasync function outro1318(env, P, fone, conv) { try { if (String((env && env.B1318) || '1') === '0' || !b867On(env) || !P || !P.cpf || !['zelok', 'gente', 'erro', 'fim', 'feito', 'repassado'].includes(String(P.st))) return null; const M = await mem867Le(env, fone, conv); if (!M || so2(M.cpf).padStart(11, '0') === so2(P.cpf).padStart(11, '0') || !(+M.mem867 > Math.max(+P.tSim || 0, +P.tLink || 0, +P.tCons || 0))) return null; M.semMargem = 0; try { await cntMais(env, 'b1318_outro'); } catch (e) {} await log(env, 'f2', String(fone).slice(-4) + ' B1318: dois CPFs neste telefone → a OFERTA AUMENTO vale para o consultado por último (CPF final ' + String(M.cpf).slice(-4) + '), não para o do pedido antigo (final ' + so2(P.cpf).slice(-4) + ')'); return M; } catch (e) { return null; } }\nconst b812On = env => String((env && env.B812) || '1') !== '0';\n"]],
 'b1319': [[
  "u = N.filter(m => !/simula[çc][ãa]o\\?|na simula[çc][ãa]o que te mandei/i.test(f2TxtMsg(m))).sort(",
  "u = N.filter(m => !/simula[çc][ãa]o\\?|na simula[çc][ãa]o que te mandei/i.test(f2TxtMsg(m)) && !(String((env && env.B1319) || '1') !== '0' && m.autor === 'bot' && !f2TxtMsg(m).includes(MARCA) && /^\\W*(?:Qual benef[íi]cio voc[êe] recebe|Verifique a melhor op[çc][ãa]o|Escolha (?:seu cr[ée]dito|uma das op[çc][õo]es|uma op[çc][ãa]o v[áa]lida)|Clique em um dos bot)/i.test(f2TxtMsg(m)))   /* B1319 (engenheiro 30/12, falha 5891, final 8572): menu do bot do Zap DEPOIS do pedido do CPF escondia que o cliente só tinha o pedido do CPF, e saiu 'Ficou alguma dúvida sobre a simulação?' para quem não recebeu simulação. O menu não conta. B1319 = 0 desliga */).sort("]]
}
for k, L in T.items():
  for v, n in L:
    assert s.count(v) == 1, (k, s.count(v), v[:80]); s = s.replace(v, n)
  json.dump(L, open(os.path.join(R, 'publicar', k + '.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
open(W, 'w', encoding='utf8').write(s)
