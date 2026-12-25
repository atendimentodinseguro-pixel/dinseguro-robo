#!/usr/bin/env python3
# Gera o arquivo de trechos da B926 e aplica em nuvem/worker.js
# B926 (plantão do engenheiro 25/12, rodada das 09:53; nota do agente "ENGENHEIRO: a digitação do aumento seguiu depois da
#   etiqueta 00 K", cliente final 2746):
#   09:53:00 o agente escreveu o pedido AUMENTO; 09:53:37 o cliente escreveu que queria cancelar; 09:54:03 o agente pôs a
#   etiqueta "00 K - Quer cancelar" (B773); 09:54:43 a nuvem leu o pedido de antes e DIGITOU o aumento no banco. As duas
#   mensagens (a do "já estou preparando" e a do link) foram barradas pela etiqueta, como manda a B773, mas a proposta
#   nasceu no banco e o agente recebeu "o link não saiu (janela fechada ou erro de envio)" — motivo errado.
#   (1) pedido AUMENTO do agente: antes de digitar, a nuvem lê a etiqueta NA HORA (sem a memória de 2 min); cliente com a
#       00 K → não digita e devolve o pedido ao agente dizendo o porquê e o que fazer (tirar a 00 K e pedir de novo).
#   (2) link do aumento barrado pela 00 K: o chamado do agente diz que foi a etiqueta (não "janela fechada").
#   Chaves: B926 = 0 volta ao que era na parte 1; B926_MOT = 0 na parte 2. Contadores b926_k e b926_mot.
#   Nenhuma mensagem a cliente; nada é cancelado nem alterado em proposta que já existe.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
# 1) a leitura da etiqueta na hora (logo depois da cancel773)
A1 = "async function zrEnvia(env, sid, fone, texto) { if (await naoMexe(env, fone)) return { ok: false, http: 0, naoMexer: 1 }; if (String(env.B773 || '1') !== '0') {"
N1 = (
"async function cancel926(env, fone) { const f = String(fone || '').replace(/\\D/g, ''); if (!/^55\\d{10,11}$/.test(f)) return false; let tem = false; try { const c = await nvConv(env, f); if (!c) return false; const ids = v => (Array.isArray(v) ? v : []).map(e => String((e && (e._id || e.id)) || e)); let L = ids(c.etiquetas || c.labels); const ct = c.contato; if (ct && typeof ct === 'object') L = L.concat(ids(ct.etiquetas || ct.labels)); tem = L.includes(ETQ_K773); } catch (e) { return false; } try { await kvPut1438(env, 'k773_' + f, tem ? '1' : '0', { expirationTtl: 120 }); } catch (e) {} return tem; }   /* B926 (plantão do engenheiro 25/12, cliente final 2746): a mesma leitura da cancel773, mas SEM a memória de 2 min — para a hora de digitar a pedido do agente (a etiqueta tinha sido posta 40 s antes). Sem conversa ou sem leitura = false (segue como antes) */\n"
)
# 2) pedido AUMENTO do agente
A2 = "await aumLog(env, A9, 'B650: pedido do agente → digita o aumento aceito (estado era ' + A9.st + ')'); A9.of = null; await aumAceita(env, A9); return 1; }   /* B650 */"
N2 = (
"if (String(env.B926 || '1') !== '0' && String(env.B773 || '1') !== '0' && !/^bm:/.test(String(A9.sid || ''))) { let k926 = false; try { k926 = await cancel926(env, A9.fEnvio || fone); } catch (e926) {} if (k926) { try { await cntMais(env, 'b926_k'); } catch (e926) {} await aumLog(env, A9, 'B926: pedido AUMENTO do agente com a etiqueta 00 K (quer cancelar) na conversa → NÃO digitei (estado continua ' + A9.st + ')'); return await nao('o cliente está com a etiqueta 00 K - Quer cancelar (B773): não digitei o aumento e não mando link. Se ele voltou a querer, tire a 00 K e escreva o pedido AUMENTO de novo; se pediu para cancelar, não há proposta nova no banco (B926)'); } }   /* B926: o pedido escrito ANTES de o cliente pedir o cancelamento era digitado depois da etiqueta (a proposta nascia no banco e o link ficava barrado). B926 = 0 volta ao que era */ "
)
# 3) motivo certo quando o link do aumento é barrado pela etiqueta
A3 = "  if (!ok) await aumAgente(env, A, 'O link do aumento não saiu para o cliente (janela fechada ou erro de envio): ' + A.link); }"
N3 = (
"  if (!ok) { let k926 = false; if (String(env.B926_MOT || '1') !== '0' && String(env.B773 || '1') !== '0' && !/^bm:/.test(String(A.sid || ''))) { try { k926 = await cancel773(env, A.fEnvio || A.fone); } catch (e926) {} } if (k926) { try { await cntMais(env, 'b926_mot'); } catch (e926) {} await aumAgente(env, A, 'O link do aumento NÃO foi mandado ao cliente: a conversa está com a etiqueta 00 K - Quer cancelar (B773), que segura toda mensagem automática. Se ele pediu para cancelar, NÃO mande o link (sem assinatura a proposta vence sozinha). Se voltou a querer, tire a 00 K e mande você o link: ' + A.link); } else await aumAgente(env, A, 'O link do aumento não saiu para o cliente (janela fechada ou erro de envio): ' + A.link); } }   /* B926: o motivo dizia 'janela fechada ou erro de envio' quando quem segurou foi a etiqueta 00 K. B926_MOT = 0 volta ao texto antigo */"
)
T = [[A1, N1 + A1], [A2, N2 + A2], [A3, N3]]
s = W.read_text(encoding='utf-8')
assert 'B926' not in s and 'b926' not in s and 'cancel926' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b926.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b926.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
