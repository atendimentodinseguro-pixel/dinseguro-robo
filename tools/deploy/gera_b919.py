#!/usr/bin/env python3
# Gera o arquivo de trechos da B919 e aplica em nuvem/worker.js
# B919 (plantão do engenheiro 24/12, rodada das 20:53; caso real das 20:48, Zap, cliente com 2 benefícios):
#   o cliente respondeu "1" (quero os 2 benefícios), recebeu "Já estou fazendo a sua proposta. Em poucos minutos te mando
#   o link" e, 2 segundos depois, escreveu "Ok". A digitação saiu para o banco às 20:49:03 (pedido em 'dig', operação
#   gravada). O "Ok" foi atendido em paralelo: o estado da conversa (KV est:) estava sem a marca das boas-vindas e da
#   consulta, a nuvem recomeçou do zero — boas-vindas (barrada como repetida do dia), consulta pelo CPF guardado e
#   SIMULAÇÃO NOVA —, e a simulação nova GRAVOU POR CIMA do pedido que estava sendo digitado (INSERT OR REPLACE em f2Sim).
#   Resultado: a proposta ficou pronta no banco às 20:49:27 com link, e o pedido da nuvem voltou a "simulação enviada,
#   esperando o cliente": o link não saiu (a conferência da digitação achou o pedido em outro estado e largou), a escolha
#   "os 2 benefícios" sumiu (o 2º benefício não foi digitado) e em 30 min a nuvem tentaria digitar de novo. O link só
#   saiu 9 min depois, pela rede de segurança do AG_LINK (B536), como "proposta digitada fora da nuvem".
#   A mesma coisa acontece SEM perda de estado quando o cliente aceita mais de 12 h depois da simulação (as marcas
#   acolheu/ordem valem 12 h; a simulação vale 23 h) e escreve de novo enquanto a proposta é feita.
#   Agora: pedido da nuvem em 'digitando', 'dig' ou 'link' há menos de 10 min =
#   (a) no atendimento da mensagem: não recomeça (sem boas-vindas, sem consulta); mensagem que não é só cortesia vai ao
#       agente como "escreveu depois do pedido"; a marca da consulta volta para o estado da conversa;
#   (b) em f2Sim (rede de baixo, para qualquer caminho que chegue lá com o MESMO CPF, menos o pedido do agente):
#       não simula nem grava por cima.
#   Nenhum texto novo a cliente; ninguém novo recebe mensagem. Chave B919 = 0 volta ao que era.
#   Contadores b919_segurou (atendimento) e b919_sim (f2Sim).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

A1 = "async function f2Sim(env, x, f) { if (!(x.teste || String(env.F2_TODOS || '0') === '1')) return false; if (!(await f2Db(env))) return false;   "
N1 = (
"/* B919 (plantão do engenheiro 24/12, caso das 20:48): o cliente aceitou, a digitação saiu e ele escreveu \"Ok\" 2 s depois; essa mensagem recomeçou o atendimento do zero (o estado da conversa estava sem a marca da consulta) e a simulação nova GRAVOU POR CIMA do pedido que estava em digitação — o link não saiu (só 9 min depois, pelo AG_LINK), a escolha \"os 2 benefícios\" sumiu e em 30 min a nuvem digitaria de novo. Pedido em 'digitando', 'dig' ou 'link' há menos de 10 min: a mensagem nova não recomeça o atendimento e nenhuma simulação do mesmo CPF grava por cima. B919 = 0 volta ao que era; contadores b919_segurou e b919_sim. */\n"
"const b919On = env => String((env && env.B919) || '1') !== '0';\n"
"function b919Viva(P, ag) { if (!P || !['digitando', 'dig', 'link'].includes(String(P.st))) return 0; const t = Math.max(+P.tSt || 0, +P.tDig || 0, +P.tEnv || 0); const d = (+ag || Date.now()) - t; return t > 0 && d > -60000 && d < 10 * 60000 ? Math.max(1, Math.round(d / 1000)) : 0; }\n"
)
N1b = (
"if (b919On(env) && !x.agenteCpf) { let P919 = null; try { P919 = await f2Pega(env, x.fone); } catch (e919) {} const s919 = b919Viva(P919, Date.now()); if (s919 && so2(P919.cpf).padStart(11, '0') === so2(x.cpf).padStart(11, '0')) { try { await cntMais(env, 'b919_sim'); await log(env, 'f2', String(x.fone).slice(-4) + ' B919: consulta nova com a proposta deste cliente sendo feita (' + P919.st + ' há ' + s919 + ' s) → NÃO simulo por cima; o pedido em andamento continua e o link sai por ele'); } catch (e919) {} try { await x.L('F2: B919 pedido em digitação → sem simulação nova'); } catch (e919) {} if (x.E) { x.E.ordem = x.ag; x.E.cpf = '***' + so2(x.cpf).slice(-5); } return true; } }   /* B919 */ "
)
A2 = "if (!(E.acolheu && ag - E.acolheu < 12 * 3600000)) {\n  const v866 = "
N2 = (
"if (b919On(env) && !ev.agenteCpf) { const s919 = b919Viva(P2, ag); if (s919) { try { await cntMais(env, 'b919_segurou'); await log(env, 'f2', fone.slice(-4) + ' B919: o cliente escreveu com a proposta dele sendo feita (' + P2.st + ' há ' + s919 + ' s) → a nuvem NÃO recomeça o atendimento (sem boas-vindas e sem consulta nova); o link sai pelo pedido em andamento'); } catch (e919) {} if (P2.cpf && !(E.ordem && ag - E.ordem < 12 * 3600000)) { E.ordem = ag; E.cpf = '***' + so2(P2.cpf).slice(-5); } if (!cortesia(txt)) await gente('escreveu depois do pedido' + f2Mot()); await grava(); return; } }   /* B919 */\n"
)
T = [
 [A1, N1 + A1 + N1b],
 [A2, N2 + A2],
]
s = W.read_text(encoding='utf-8')
assert 'B919' not in s and 'b919' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b919.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b919.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
